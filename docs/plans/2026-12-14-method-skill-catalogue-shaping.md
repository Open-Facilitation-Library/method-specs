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
- **The Harmonica install route exists.** The Harmonica MCP server exposes `install_method_spec`. It takes the full `method.md` text, has a `dry_run` preview, and installs a chain template. Chain templates need a paid Harmonica account. It shipped in harmonica-mcp in June 2026, and `docs/runtime-adapter-handoff.md` now says so.
- **Governance Meeting composes three other specs (`uses:`).** The original review missed this. A standalone skill would need its component protocols too. On 14 December 2026 Artem selected explicit exclusion of composed methods for V1/V2: generate the other 11 plugins, report Governance Meeting's exclusion, and keep direct rendering of composed specs refused. The 12-spec public registry and its rights gate are unchanged; composition support remains future work.

## Requirements (R)

| ID | Requirement | Status |
|----|-------------|--------|
| R0 | Someone searching where agent skills are listed for a named method ("Delphi", "appreciative inquiry") finds a usable skill for it, and through it the registry | Core goal |
| R1 | Each method has one source: anything published or fed to Navigator is generated from `method.md`, and nobody edits a second copy | Must-have |
| R2 | Only specs that pass the public gate (allowed licence, no `hold`, rights not `proprietary`) are published or used by Navigator, never staging. Generated output carries the spec's licence and attribution, including share-alike and non-commercial terms | Must-have |
| R3 | People install one method at a time, from where they already install skills (Claude Code marketplace, claude.ai plugins, the skills CLI), without pulling in every method | Must-have |
| R4 | Each skill states plainly that it is a draft spec, which evals cover it, and that an adaptation is untested unless evals say otherwise | Must-have |
| R5 | The skill guides an agent to run or adapt the method in conversation, and to install it on Harmonica when the person has the Harmonica connector. The spec is the source. The skill and the Harmonica template are two outputs with different jobs: the skill helps one person in their own AI chat, and the template runs the multi-participant session in Harmonica | Must-have |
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
| R5 | The skill guides an agent to run or adapt the method in conversation, and to install it on Harmonica when the person has the Harmonica connector. The spec is the source. The skill and the Harmonica template are two outputs with different jobs: the skill helps one person in their own AI chat, and the template runs the multi-participant session in Harmonica | Must-have | ✅ | ✅ | ✅ | — | — | — |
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

## Detail B: concrete affordances

The tables are the source of truth. Existing pieces are marked "existing"; everything else is new.

### Places

| # | Place | Description |
|---|-------|-------------|
| P1 | method-specs pull request | A contributor changes a spec and sees CI checks |
| P2 | method-specs publish run | GitHub Actions run after a merge to `main` |
| P3 | method-skills on GitHub | The public catalogue repo: README and marketplace listing |
| P4 | Agent host, installing | Claude Code `/plugin`, claude.ai "Add from a repository", or the skills CLI |
| P5 | Agent conversation | A person uses one installed method skill in their own chat |
| P6 | Harmonica | The installed chain template, ready to run a session (existing) |

### UI affordances

| # | Place | Affordance | Control | Wires Out | Returns To |
|---|-------|------------|---------|-----------|------------|
| U1 | P1 | `skills` check on the PR: the generator builds every publishable spec without error | render | — | — |
| U2 | P2 | Publish run summary: specs built, commit pushed to method-skills | render | — | — |
| U3 | P3 | README table: one row per method with its licence and status | render | — | — |
| U4 | P4 | One plugin listing per method (`ofl-<id>`) | render | — | — |
| U5 | P4 | Install one method | click / command | → S5 | — |
| U6 | P5 | Skill loads when the person names the method or its purpose | trigger | → N10 | — |
| U7 | P5 | Status line: draft spec, which stages have evals, adaptation untested | render | — | — |
| U8 | P5 | Guidance to run or adapt the method in the chat, stage by stage | render | — | — |
| U9 | P5 | Licence and attribution, with a link to the spec in the registry | render | — | — |
| U10 | P5 | Harmonica dry-run preview of the chain template | render | — | — |
| U11 | P5 | Person confirms the install | confirm | → N11 | — |
| U12 | P6 | The chain template in the person's Harmonica account (existing) | render | — | — |

### Code affordances

| # | Place | Component | Affordance | Control | Wires Out | Returns To |
|---|-------|-----------|------------|---------|-----------|------------|
| N1 | P1, P2 | method-specs `scripts/lib` | `listPublishableSpecs()`: walk `methods/`, `parseFrontmatter` and `publishGuard` (both existing) | call | → N12 | → N7 |
| N2 | P1, P2 | method-specs `scripts/lib` | `renderSkill(spec)`: write `SKILL.md` from the template and bundle `method.md`, `LICENSE`, `NOTICE`, `SOURCES.md` | call | → S2 | → N7 |
| N3 | P1, P2 | method-specs `scripts/lib` | `evalCoverage(spec)`: which stages have an `evals/<stage>.yaml` | call | — | → N2 |
| N4 | P1, P2 | method-specs `scripts/lib` | `renderPlugin(spec)`: `plugin.json` with name `ofl-<id>`, the spec's version and licence | call | → S2 | → N7 |
| N5 | P1, P2 | method-specs `scripts/lib` | `renderMarketplace(specs)`: one relative-path entry per plugin | call | → S2 | → N7 |
| N6 | P1, P2 | method-specs `scripts/lib` | `renderCatalogueReadme(specs)`: the README table | call | → S2 | → N7 |
| N7 | P1, P2 | method-specs `scripts/` | `generate-skills.mjs`: runs N1–N6 and writes `SOURCE.json` (registry commit). `--check` builds without writing | call | → N1, → N2, → N4, → N5, → N6 | → U1, → N8 |
| N8 | P2 | method-specs workflow | `publish-skills.yml` on push to `main`: runs N7, checks out method-skills with the deploy key, replaces its contents, commits with the source commit in the message, pushes | observe | → N7, → S3 | → U2 |
| N9 | P3 | method-skills workflow | `verify.yml`: every plugin folder has a marketplace entry and a licence, and `SOURCE.json` names a commit on method-specs `main` | observe | — | → U3 |
| N10 | P5 | generated skill | Agent reads the bundled `method.md` when guiding or installing | call | → N11 | → U7, → U8, → U9 |
| N11 | P5 | Harmonica MCP | `install_method_spec` (existing): `dry_run` first, then install | call | → S6 | → U10, → U12 |
| N12 | P1, P2 | generator and method-specs `scripts/lib` | Exclude composed specs from the catalogue, naming them; refuse direct rendering until composition is supported | conditional | — | → U1, → U2 |

### Data stores

| # | Place | Store | Description |
|---|-------|-------|-------------|
| S1 | P1 | `methods/<id>/` | Spec, evals, `LICENSE`, `NOTICE`, `SOURCES.md` (existing). Read by N1–N4 |
| S2 | P2 | `build/method-skills/` | Generated catalogue, built in CI and not committed to method-specs. Read by N8 |
| S3 | P3 | method-skills repo | `plugins/ofl-<id>/` (plugin.json and `skills/<id>/` with the bundled files), `.claude-plugin/marketplace.json`, `README.md`, `SOURCE.json`. Read by U3, U4, N9 |
| S4 | P2 | Deploy key | Write deploy key on method-skills, private half in the method-specs Actions secret `METHOD_SKILLS_DEPLOY_KEY`. Read by N8 |
| S5 | P4 | Installed plugin | One method's plugin in the person's host. Read by U6 |
| S6 | P6 | Harmonica chain template | Created by N11 (existing). Read by U12 |

### Notes

- Each plugin uses a relative-path source inside method-skills. claude.ai's GitHub-synced marketplaces reject npm and archive sources, which Impact to Funding found in December 2026.
- The plugin name `ofl-<id>` keeps method skills apart from other plugins in a person's list. The skill itself is named after the method, so people find it by the method's name.
- N8 replaces the whole catalogue on each run, so a spec that stops passing the gate disappears from the catalogue at the next publish.
- The registry CI (`registry.yml`) runs `generate-skills.mjs --check` on every pull request, so a spec that would break generation fails before merge.

## Next

- Slices: [2026-12-14-method-skill-catalogue-slices.md](2026-12-14-method-skill-catalogue-slices.md).
- Build brief for V1 and V2: [2026-12-14-method-skill-catalogue-v1-v2-brief.md](2026-12-14-method-skill-catalogue-v1-v2-brief.md).
