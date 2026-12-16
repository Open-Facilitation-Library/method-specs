---
shaping: true
---

# Method-skill catalogue — slices

Slices of Detail B in [the shaping doc](2026-12-14-method-skill-catalogue-shaping.md). Affordance IDs (U, N, S) refer to its tables. Each slice ends in something you can show.

| # | Slice | Parts | Demo |
|---|-------|-------|------|
| V1 | One skill works locally | N1, N2, N3, N4, N7, N12, S1, S2, U1, U6, U7, U8, U9 | `npm run skills`, load the Delphi plugin in Claude Code, ask for help running a Delphi panel: the skill loads and shows its status line, guidance and licence |
| V2 | Install on Harmonica from the skill | N10, N11, S6, U10, U11, U12 | In the same chat, with the Harmonica connector: ask to install, see the dry-run preview, confirm, and find the template in Harmonica |
| V3 | The catalogue publishes itself | N5, N6, N8, S3, S4, U2, U3 | Merge a spec change to method-specs `main`: the publish run pushes all public specs to method-skills, and its README and marketplace list them |
| V4 | Install one method at a time, everywhere | N9, S5, U4, U5 | Add method-skills as a marketplace in Claude Code and in claude.ai, and with the skills CLI, and install one method only. method-skills' own check passes |

## V1: One skill works locally

| # | Component | Affordance | Control | Wires Out | Returns To |
|---|-----------|------------|---------|-----------|------------|
| N1 | `scripts/lib` | `listPublishableSpecs()` | call | → N12 | → N7 |
| N12 | generator and `scripts/lib` | Exclude composed specs from the catalogue, naming them; refuse direct rendering | conditional | — | → U1 |
| N2 | `scripts/lib` | `renderSkill(spec)` | call | → S2 | → N7 |
| N3 | `scripts/lib` | `evalCoverage(spec)` | call | — | → N2 |
| N4 | `scripts/lib` | `renderPlugin(spec)` | call | → S2 | → N7 |
| N7 | `scripts/` | `generate-skills.mjs` and `--check` | call | → N1, → N2, → N4 | → U1 |
| U1 | registry CI | `skills` check on every pull request | render | — | — |
| U6 | generated skill | Loads when the method or its purpose is named | trigger | → N10 | — |
| U7 | generated skill | Status line | render | — | — |
| U8 | generated skill | Run or adapt guidance, stage by stage | render | — | — |
| U9 | generated skill | Licence and attribution | render | — | — |

`renderMarketplace`, the catalogue README and `SOURCE.json` wait for V3. Nothing is pushed anywhere in V1.

Artem amended V1/V2 on 14 December 2026: generate 11 plugins from the 12 publishable specs, explicitly excluding Governance Meeting because it uses three other protocols. The component methods remain available individually. No composition expansion or bundling is included.

## V2: Install on Harmonica from the skill

| # | Component | Affordance | Control | Wires Out | Returns To |
|---|-----------|------------|---------|-----------|------------|
| N10 | generated skill | Agent reads the bundled `method.md` | call | → N11 | → U8 |
| N11 | Harmonica MCP | `install_method_spec` (existing): `dry_run`, then install | call | → S6 | → U10, → U12 |
| U10 | generated skill | Dry-run preview | render | — | — |
| U11 | generated skill | Person confirms | confirm | → N11 | — |
| U12 | Harmonica | Chain template in the person's account (existing) | render | — | — |

V2 is instructions in the generated `SKILL.md` plus a real install check. It needs no new code beyond V1.

## V3: The catalogue publishes itself

| # | Component | Affordance | Control | Wires Out | Returns To |
|---|-----------|------------|---------|-----------|------------|
| N5 | `scripts/lib` | `renderMarketplace(specs)` | call | → S2 | → N7 |
| N6 | `scripts/lib` | `renderCatalogueReadme(specs)` and `SOURCE.json` | call | → S2 | → N7 |
| N8 | workflow | `publish-skills.yml` | observe | → N7, → S3 | → U2 |
| S4 | secrets | Deploy key on method-skills, `METHOD_SKILLS_DEPLOY_KEY` on method-specs | — | — | → N8 |
| N9 | method-skills workflow | `verify.yml`: every plugin folder has a marketplace entry and a licence, and `SOURCE.json` names a commit on method-specs `main` | observe | — | → U3 |
| U2 | Actions | Publish run summary | render | — | — |
| U3 | method-skills | README table | render | — | — |

Needs the deploy key, which exists since 14 December 2026. Build brief: [V3](2026-12-16-method-skill-catalogue-v3-brief.md). The plugin folders stay `plugins/ofl-<id>/`, as V1/V2 build them.

## V4: Install one method at a time, everywhere

| # | Component | Affordance | Control | Wires Out | Returns To |
|---|-----------|------------|---------|-----------|------------|
| N9 | method-skills workflow | `verify.yml` | observe | — | → U3 |
| U4 | agent host | One listing per method | render | — | — |
| U5 | agent host | Install one method | command | → S5 | — |
| S5 | agent host | Installed plugin | — | — | → U6 |

Checks on three routes: Claude Code `/plugin marketplace add`, claude.ai "Add from a repository", and `npx skills add Open-Facilitation-Library/method-skills -s <id>`.
