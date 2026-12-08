# WCAG 3 upstream change report

**Range:** `2f611d4` (2026-11-20) → `0fa4031` (2026-12-07)  
**Upstream:** https://github.com/w3c/wcag3  
**Commits touching tracked spec content:** 2  
**Generated:** 2026-12-08

> Automated diff of the W3C WCAG 3 editors' draft. Everything below is draft
> material and can change again before Candidate Recommendation.

## Summary

| Area | Added | Removed | Renamed | Modified |
| --- | ---: | ---: | ---: | ---: |
| provision | 3 | 2 | 0 | 1 |
| guideline | 0 | 0 | 0 | 2 |
| term | 2 | 0 | 0 | 0 |
| informative-doc | 2 | 1 | 1 | 1 |
| act-rule | 6 | 0 | 0 | 0 |

## Provisions

### Added (3)

- **Current Step Position Indicated** `layout/user-orientation/current-step-position-indicated` — `developing` / `foundational` — [#701](https://github.com/w3c/wcag3/pull/701)
  > The position of the current :term[step] within the :term[multi-step process] is visually and :term[programmatically] available.
- **Multi Step Process Review** `layout/user-orientation/multi-step-process-review` — `developing` / `assertion` — [#701](https://github.com/w3c/wcag3/pull/701)
  > [Title, role, or organization] asserts that:
- **Steps Indicated** `layout/user-orientation/steps-indicated` — `developing` / `foundational` — [#701](https://github.com/w3c/wcag3/pull/701)
  > Each :term[step] in a :term[multi-step process] is identified as part of that process.

### Removed (2)

- **All Steps Listed** `layout/user-orientation/all-steps-listed` — [#701](https://github.com/w3c/wcag3/pull/701)
  > ~~A list of all steps in a multi-step :term[process] is visually and :term[programmatically] available at each step.~~
- **Virtual Cursor Supported** `user-control/assistive-technology-control/virtual-cursor-supported` — [#969](https://github.com/w3c/wcag3/pull/969)
  > ~~:term[Assistive technologies] can access :term[content] and interactions when using :term[mechanisms] that convey alternative :term[points of regard] or focus.~~

### Normative wording changes (1)

Wording that changed in substance, after normalizing away `:term[]` markup and punctuation.

- **Current Step Indicated** `layout/user-orientation/current-step-indicated` — [#701](https://github.com/w3c/wcag3/pull/701)
  - − The current step within a multi-step :term[process] is visually and :term[programmatically] indicated.
  - + Within a :term[multi-step process], there is a visual and :term[programmatic] indication of which :term[step] is current.

## Structure (groups, guidelines, tags)

- **modified** `guidelines/groups/layout/user-orientation.md` — [#701](https://github.com/w3c/wcag3/pull/701)
- **modified** `guidelines/groups/user-control/assistive-technology-control.md` — [#969](https://github.com/w3c/wcag3/pull/969)

## Glossary terms

Definition changes ripple into every provision that uses `:term[...]`.

- **added** `multi-step-process` — [#701](https://github.com/w3c/wcag3/pull/701)
  > pre-defined set of two or more :term[steps] designed to achieve an outcome
- **added** `step` — [#701](https://github.com/w3c/wcag3/pull/701)
  > distinct part of a :term[process] that the user interface presents as a distinct stage in the user’s progress toward completing the process, rather than as an individual interaction within a stage.

## Informative materials (11 files)

- **act-rule**: 6 added, 0 removed, 0 renamed, 0 modified
- **informative-doc**: 2 added, 1 removed, 1 renamed, 1 modified

## Draft shape right now

Upstream publishes **246** provisions.

- **By type:** foundational 114 · supplemental 86 · assertion 37 · none 8 · recommended practice 1
- **By maturity status:** developing 217 · exploratory 29
- **Flagged `needsAdditionalResearch`:** 13
- **Tagged for reporting tiers:** 0 of 246

No provision carries a tag yet. Reporting tiers are described in the conformance
section but the harm / barrier / friction tagging that drives them has not been
applied, so tier placement can't be predicted per provision. Watch this number.

## Impact on your WCAG 2.2 → 3 mapping

No broken provision references. ✔

### Upstream provisions missing from your catalog (3)

Merge upstream, run `npm run sync:plain-english`, then write annotations for:

`current-step-position-indicated`, `multi-step-process-review`, `steps-indicated`

### In your catalog but no longer upstream (2)

`all-steps-listed`, `virtual-cursor-supported`

## Commits touching tracked content

- `0fa4031` 2026-12-07 — Multi-step process provisions [#701](https://github.com/w3c/wcag3/pull/701)
- `7d06c8a` 2026-12-07 — Removing provision - Virtual cursor supported [#969](https://github.com/w3c/wcag3/pull/969)
