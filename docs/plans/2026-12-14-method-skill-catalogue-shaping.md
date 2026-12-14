---
shaping: true
---

# Method-skill catalogue and Navigator's library — shaping

Shapes two decisions together:

- [method-specs#58](https://github.com/Open-Facilitation-Library/method-specs/issues/58): publish each public method spec as its own installable agent skill.
- [navigator#16](https://github.com/Open-Facilitation-Library/navigator/issues/16): decide how Navigator's library relates to the method-spec registry.

Status: requirements set 2026-12-14. Catalogue shape B selected 2026-12-14. Navigator's source (N2 leaning) still to confirm.

## What we found

- **The two catalogues don't overlap today.** Navigator's library has 7 hand-written entries: 3 draft activities and 4 tool references (1-2-4-All, Harmonica, Cerne, SessionLab). None is one of the 12 public method specs. Nothing is drifting yet. The real question in navigator#16 is whether Navigator gains the 12 methods, and from which source.
- **The two formats differ.** A Navigator library card carries selection and delegation fields: `purposes`, `format`, `durationMinutes`, `owner`, `audience`, `ai`, `people`, `authority`, `reviewPoint`. A method spec carries `stages`, `roles`, prompts and evals, and has none of those fields.
- **All 12 public specs pass the publish gate, and all are `status: draft`.** Nine are CC0. `business-model-canvas` and `collective-narrative-harvest` are CC-BY-SA-4.0, and `mosaiclab-deliberation` is CC-BY-NC-4.0. Anything generated from those three inherits share-alike or non-commercial terms, including a Navigator card.
- **The Harmonica install route exists.** The Harmonica MCP server exposes `install_method_spec`. It takes the full `method.md` text, has a `dry_run` preview, and installs a chain template. Chain templates need a paid Harmonica account. `docs/runtime-adapter-handoff.md` still describes the tool as "designed", which is out of date.
- **No public spec composes another (`uses:`).** A generated skill can bundle only its own spec for now. The generator must handle `uses:` before the first composed spec goes public, because `install_method_spec` fails without the components.

## Requirements (R)

| ID | Requirement | Status |
|----|-------------|--------|
| R0 | Someone searching where agent skills are listed for a named method ("Delphi", "appreciative inquiry") finds a usable skill for it, and through it the registry | Core goal |
| R1 | Each method has one source: anything published or fed to Navigator is generated from `method.md`, and nobody edits a second copy | Must-have |
| R2 | Only specs that pass the public gate (allowed licence, no `hold`, rights not `proprietary`) are published or used by Navigator, never staging. Generated output carries the spec's licence and attribution, including share-alike and non-commercial terms | Must-have |
| R3 | People install one method at a time, from where they already install skills (Claude Code marketplace, claude.ai plugins, the skills CLI), without pulling in every method | Must-have |
| R4 | Each skill states plainly that it is a draft spec, which evals cover it, and that an adaptation is untested unless evals say otherwise | Must-have |
| R5 | The skill guides an agent to run or adapt the method in conversation, and to install it on Harmonica when the person has the Harmonica connector | Must-have |
| R6 | Navigator stays private and conversation-first: no catalogue listing, no shared hosted reasoning, methods used only as library data | Must-have |
| R7 | When Navigator recommends a method that has a published skill, it names that skill so the organizer can install it | Nice-to-have |
| R8 | Navigator's method entries keep the card fields its search filters and delegation guidance depend on | Must-have |

## Shapes — the catalogue (#58)

### A: Generated `skills/` folder in method-specs

| Part | Mechanism |
|------|-----------|
| A1 | A generator script reads every spec that passes `publish-guard` and writes `skills/<id>/SKILL.md` with the spec bundled beside it, plus that spec's `LICENSE` and `NOTICE` |
| A2 | `.claude-plugin/marketplace.json` in this repo lists one plugin per method |
| A3 | `npm run check` fails CI when a generated skill drifts from its spec, as it already does for the README table |

### B: Separate catalogue repo

| Part | Mechanism |
|------|-----------|
| B1 | The same generator runs in this repo's CI |
| B2 | CI pushes the output to a separate public catalogue repo, using a deploy key and an Actions secret. Impact to Funding publishes its plugins this way |
| B3 | The catalogue repo holds the marketplace listing and a drift check against the spec commit it was built from |

### C: One core skill plus a library connector

| Part | Mechanism |
|------|-----------|
| C1 | One skill that searches and fetches specs on demand through a connector, as Navigator does, with no per-method skills |

### What every generated skill contains (A or B)

- A description in the words someone would search with: the method's name, what it is for, and when to use it.
- The status line from R4: draft spec, which stages have evals, adaptation untested.
- How to run or adapt the method in conversation, from the spec's stages and prompts.
- How to install it on Harmonica: pass the bundled `method.md` to `install_method_spec`, run `dry_run` first, and say that chain templates need a paid account.
- The spec's licence, attribution and a link back to the registry.

## Shapes — Navigator's source (#16)

| Shape | Mechanism |
|-------|-----------|
| N1 | Add an optional selection block to the spec format (`purposes`, `format`, `durationMinutes`). Navigator generates its method cards from the specs |
| N2 | Navigator keeps a small hand-written overlay file per spec id holding only the card fields. Its build merges the overlay with the spec's summary, attribution, source link and eval status |
| N3 | Status quo: Navigator keeps hand-written references and links to the spec |

## Fit check

| Req | Requirement | Status | A | B | C | N1 | N2 | N3 |
|-----|-------------|--------|---|---|---|----|----|----|
| R0 | Someone searching where agent skills are listed for a named method finds a usable skill for it, and through it the registry | Core goal | ✅ | ✅ | ❌ | — | — | — |
| R1 | Each method has one source: anything published or fed to Navigator is generated from `method.md`, and nobody edits a second copy | Must-have | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| R2 | Only specs that pass the public gate are published or used by Navigator, never staging. Generated output carries the spec's licence and attribution | Must-have | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| R3 | People install one method at a time, from where they already install skills, without pulling in every method | Must-have | ✅ | ✅ | ❌ | — | — | — |
| R4 | Each skill states plainly that it is a draft spec, which evals cover it, and that an adaptation is untested unless evals say otherwise | Must-have | ✅ | ✅ | ✅ | — | — | — |
| R5 | The skill guides an agent to run or adapt the method in conversation, and to install it on Harmonica when the person has the Harmonica connector | Must-have | ✅ | ✅ | ✅ | — | — | — |
| R6 | Navigator stays private and conversation-first | Must-have | — | — | — | ✅ | ✅ | ✅ |
| R7 | When Navigator recommends a method that has a published skill, it names that skill | Nice-to-have | — | — | — | ✅ | ✅ | ✅ |
| R8 | Navigator's method entries keep the card fields its search filters and delegation guidance depend on | Must-have | — | — | — | ❌ | ✅ | ✅ |

**Notes:**

- C fails R0 and R3: there is no per-method listing to find or install.
- N1 fails R8: `purposes`, `format` and `durationMinutes` could live in a spec, but `owner`, `ai`, `people`, `authority` and `reviewPoint` are Navigator's delegation judgement about a card, not facts about a method. They don't belong in a registry spec. This reading comes from Navigator's project guidance and hasn't been confirmed with the Navigator team.
- N3 fails R1: it would add 12 hand-written copies.

## Decisions

**Catalogue: B, a separate catalogue repo (selected 2026-12-14).** A and B both passed the fit check. B keeps generated folders out of a repo whose contributors fork and edit specs, so nobody edits a skill that will be overwritten. It costs a second repo and a deploy key, a setup Impact to Funding already runs. The catalogue repo is [`Open-Facilitation-Library/method-skills`](https://github.com/Open-Facilitation-Library/method-skills), created 2026-12-14 with only a README, so the name and deploy key can be set up before the generator exists.

**Navigator: N2 is the lean, not yet confirmed.** The overlay is the only hand-written part, and it holds only Navigator's own judgement. It needs confirming that the delegation fields stay in Navigator rather than in the spec format.

## Next

- Breadboard B: the generator, the skill template, the CI push, and the catalogue's marketplace and drift check.
- Slice it and write the build brief.
