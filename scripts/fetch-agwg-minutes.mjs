#!/usr/bin/env node
/**
 * fetch-agwg-minutes.mjs
 * ------------------------------------------------------------------
 * Fetches public W3C Accessibility Guidelines Working Group (AGWG) meeting
 * minutes from https://www.w3.org/YYYY/MM/DD-ag-minutes.html, extracts agenda
 * topics and official resolutions, and merges hand-written plain-English
 * summaries from tracking/meeting-summaries.json.
 *
 * Imports ONLY Node built-ins so it can run in the weekly GitHub Actions
 * tracker without `npm ci`.
 *
 * Writes:
 *   public/data/wcag3-meetings.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_FILE = path.join(ROOT, 'public', 'data', 'wcag3-meetings.json');
const SUMMARIES_FILE = path.join(ROOT, 'tracking', 'meeting-summaries.json');
const LOOKBACK_DAYS = Number(process.env.AGWG_MINUTES_DAYS || 70);

const decodeEntities = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

const stripHtml = (s) =>
  decodeEntities(
    s
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();

const cleanTopic = (raw) =>
  stripHtml(raw)
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\b[A-Za-z]+\]$/g, '') // trailing scribe bracket like "Rachael]"
    .replace(/,\s*please review\s+w3c\/\s*wcag3#\d+/i, (m) => m.replace(/\s+/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/[\s,:-]+$/, '')
    .trim();

const ROUTINE_TOPIC = /^(introductions?|intros?( and announcements)?|announcements?|agenda|attendees?|contents?|meeting minutes|diagnostics)$/i;

function parseMinutesHtml(dateStr, url, html) {
  const titleRaw = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || ['', ''])[1];
  const title = stripHtml(titleRaw) || `AGWG Teleconference – ${dateStr}`;

  const main = (html.match(/<main[^>]*>([\s\S]*?)<\/main>/i) || ['', html])[1];
  const rawTopics = [...main.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi)]
    .map((m) => cleanTopic(m[1]))
    .filter((t) => t && !ROUTINE_TOPIC.test(t));

  // Deduplicate case-insensitively while preserving order
  const topics = [];
  const seen = new Set();
  for (const t of rawTopics) {
    const key = t.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      topics.push(t);
    }
  }

  // Extract official resolutions from ResolutionSummary or inline resolution paragraphs
  const resSet = new Set();
  const resSection = (html.match(/<section[^>]*id=["']?ResolutionSummary["']?[^>]*>([\s\S]*?)<\/section>/i) || ['', ''])[1];
  for (const m of resSection.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)) {
    const txt = stripHtml(m[1]).replace(/^RESOLUTION:\s*/i, '').trim();
    if (txt) resSet.add(txt);
  }
  if (!resSet.size) {
    for (const m of main.matchAll(/<p[^>]*class=["'][^"']*resolution[^"']*["'][^>]*>([\s\S]*?)<\/p>/gi)) {
      const txt = stripHtml(m[1]).replace(/^RESOLUTION:\s*/i, '').trim();
      if (txt) resSet.add(txt);
    }
  }
  if (!resSet.size) {
    const plain = stripHtml(main);
    for (const m of plain.matchAll(/\bresolution:\s*([^.\n]{12,260}\.?)/gi)) {
      const txt = m[1].trim();
      if (txt && !/^none\b/i.test(txt)) resSet.add(txt);
    }
  }

  return {
    date: dateStr,
    title,
    url,
    topics,
    resolutions: [...resSet],
  };
}

function fmtDate(d) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function fetchOne(dateStr) {
  const [y, m, d] = dateStr.split('-');
  const url = `https://www.w3.org/${y}/${m}/${d}-ag-minutes.html`;
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'wcag3-tracker' } });
    if (!r.ok) return null;
    const html = await r.text();
    if (!/<title/i.test(html)) return null;
    return parseMinutesHtml(dateStr, url, html);
  } catch {
    return null;
  }
}

async function main() {
  const existing = fs.existsSync(OUT_FILE)
    ? JSON.parse(fs.readFileSync(OUT_FILE, 'utf8'))
    : { meetings: [] };
  const summaries = fs.existsSync(SUMMARIES_FILE)
    ? JSON.parse(fs.readFileSync(SUMMARIES_FILE, 'utf8')).meetings || {}
    : {};

  const byDate = new Map();
  for (const m of existing.meetings || []) {
    if (m?.date) byDate.set(m.date, m);
  }

  // Probe all weekdays in the lookback window (catches regular Tuesdays plus TPAC / special sessions)
  const candidateDates = new Set(Object.keys(summaries));
  const now = new Date();
  for (let i = 0; i <= LOOKBACK_DAYS; i++) {
    const d = new Date(now.getTime() - i * 86400000);
    const dow = d.getUTCDay();
    if (dow === 0 || dow === 6) continue; // skip weekends
    candidateDates.add(fmtDate(d));
  }

  const dates = [...candidateDates].sort().reverse();
  const CONCURRENCY = 6;
  let idx = 0;
  let fetched = 0;

  async function worker() {
    while (idx < dates.length) {
      const dateStr = dates[idx++];
      const found = await fetchOne(dateStr);
      if (found) {
        byDate.set(dateStr, found);
        fetched++;
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  const meetings = [...byDate.values()]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((m) => {
      const s = summaries[m.date];
      return {
        date: m.date,
        title: m.title,
        url: m.url,
        topics: m.topics || [],
        resolutions: m.resolutions || [],
        ...(s
          ? {
              headline: s.headline,
              highlights: s.highlights || [],
              ...(s.tag ? { tag: s.tag } : {}),
            }
          : {}),
      };
    });

  const out = {
    generatedAt: new Date().toISOString(),
    source: 'https://www.w3.org/WAI/GL/minutes/',
    totalMeetings: meetings.length,
    meetings,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log(`✔ ${meetings.length} AGWG meeting minutes saved (${fetched} verified live, ${meetings.filter((m) => m.headline).length} summarized)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
