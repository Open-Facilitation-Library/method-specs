# Build brief: method-skill catalogue, V1 and V2

For: method-specs#58. Read first: [the shaping doc](2026-12-14-method-skill-catalogue-shaping.md) (Detail B) and [the slices](2026-12-14-method-skill-catalogue-slices.md).

## Goal

A generator in this repo turns every supported, publishable method spec into an installable Claude Code plugin containing one skill. The skill guides an agent to run or adapt the method in conversation, and to install it on Harmonica through the existing `install_method_spec` MCP tool.

Decision amended by Artem on 14 December 2026: V1/V2 explicitly excludes composed methods rather than blocking the whole build. There are 12 publishable specs and 11 supported plugins; Governance Meeting is excluded because three of its stages use other method specs. Composition support remains out of scope.

V1 and V2 build and check this locally. Publishing to `Open-Facilitation-Library/method-skills` is V3 and out of scope here.

## Scope

**In:**
- `scripts/lib/skills.mjs`: `listPublishableSpecs`, `evalCoverage`, `renderSkill`, `renderPlugin`
- `scripts/generate-skills.mjs`: writes `build/method-skills/plugins/ofl-<id>/`. `--check` builds in a temporary directory, writes nothing, and exits non-zero on any error
- `npm run skills` and `npm run skills:check` in `package.json`
- `build/` added to `.gitignore`
- A `npm run skills:check` step in `.github/workflows/registry.yml`, after `guard`
- Tests in `tests/skills.test.mjs`
- A short "Generated skills" section in `README.md`, outside the generated `METHODS` markers

**Out:** the marketplace listing, the catalogue README, `SOURCE.json`, the publish workflow, and anything in method-skills (all V3). Running or packaging composition (`uses:`) beyond explicitly excluding it from the catalogue and refusing direct rendering.

## Output layout

```
build/method-skills/plugins/ofl-<id>/
  .claude-plugin/plugin.json
  skills/<id>/SKILL.md
  skills/<id>/method.md          source text, normalized to LF
  skills/<id>/SOURCES.md         source text, normalized to LF
  skills/<id>/LICENSE            only if the spec has one
  skills/<id>/NOTICE             only if the spec has one
```

`plugin.json`: `name` `ofl-<id>`, `version` from the spec's `version`, `description` from `summary`, `license` from `license`, `author` `{ "name": "Open Facilitation Library", "url": "https://openfac.org" }`, `homepage` the spec's folder on GitHub (`https://github.com/Open-Facilitation-Library/method-specs/tree/main/methods/<id>`).

## Which specs

`listPublishableSpecs()` walks `methods/`, parses each spec with the existing `parseFrontmatter`, and keeps only those the existing `publishGuard` passes. Reuse those functions. Don't reimplement the gate.

A spec whose stages use `uses:` is excluded from the catalogue, with a message naming the spec and saying composition isn't supported yet. Governance Meeting currently uses Navigate via Tension, Proposal Forming and Consent Decision-Making. Keep it publishable in the registry, but do not generate an incomplete standalone plugin for it. Direct `renderSkill` calls on composed specs still fail. Test both behaviors with a fixture.

## SKILL.md content

Generated from the spec. Write it for an agent reading it, in plain sentences.

**Frontmatter:**
- `name`: the spec `id`
- `description`: in the words someone would use to ask for it. The method's title, what it is for (from `summary`), and when to use it. Under 1,024 characters. Example shape: "Run or adapt a Delphi panel: experts answer the same question in independent rounds and see only an anonymised summary between rounds. Use when someone wants a forecast or expert judgement that converges on merit, or names the Delphi method. Can install it as a Harmonica session."

Use the optional `when_to_use` frontmatter string for the use-case guidance; all 11 supported specs declare it. Older specs remain valid without it and fall back to discovery by method name and summary. This field was added following review of the first V1/V2 implementation.

**Body, in this order:**

1. **What this is.** Title, `summary`, and `source_method`. Then the status line (R4): "This is a draft method spec (`status: <status>`). Evals cover these stages: <list>, or none. An adaptation of it is untested unless its evals say otherwise." Take the stage list from `evalCoverage`: a stage counts as covered when `evals/<stage-id>.yaml` exists.
2. **Run or adapt it in this chat.** One short block per stage, from frontmatter: title, roles, what it produces (`output`) and what carries into it (`context_mode`, in plain words). Where a spec does not declare stage-specific roles or context, list its spec-level roles as such and tell the agent to follow the bundled protocol; do not invent runtime defaults. Then tell the agent to read that stage's `## Stage: <id>` section in the bundled `method.md` for the facilitation prompt before running it. Say that adapting a stage changes what its evals measured.
3. **Install it on Harmonica.** Use the Harmonica MCP tool `install_method_spec` with the full text of the bundled `method.md` as `method_md`:
   - Call it with `dry_run: true` first and show the person the preview.
   - Install only after the person confirms. Leave `is_public` at its default (private).
   - Chain templates need a paid Harmonica account.
   - If the tool isn't available, say the Harmonica connector is needed, and stop. Don't call any other route.
4. **Licence and attribution.** The `license` id and the `attribution` text, quoted. For CC-BY-SA, add that anything adapted from it must be shared under the same licence. For CC-BY-NC, add that it may not be used commercially. Link to the spec's folder on GitHub. Mention the bundled `LICENSE` and `NOTICE` only when they exist (only 4 of 12 specs have them).

Don't copy the stage prompts into `SKILL.md`. They stay in the bundled `method.md`, which the agent reads when it needs them.

## Rules

- Output is generated. Nobody edits it, and the build overwrites it.
- Deterministic output: the same specs give byte-identical files. No timestamps in generated files.
- Write every bundled file with LF line endings, including source/provenance/licence/notice text read from CRLF checkouts. Preserve all other text and leave source files unchanged.
- Don't put a Harmonica tracker ticket ID in any tracked file. The `docs-branch-links` CI rejects it.
- Plain ESM, Node 20, `js-yaml` (already a dependency). No new dependencies unless unavoidable.

## Tests (`tests/skills.test.mjs`, vitest)

- `listPublishableSpecs` returns every spec in `methods/` that `publishGuard` passes (12 today), and drops fixtures that fail the guard (a `-ND` licence, a `hold`).
- A fixture with `uses:` is explicitly excluded, with the spec's id in the message; supported fixtures still build. Direct rendering of the composed fixture fails.
- `evalCoverage` lists exactly the stages that have eval files.
- `renderSkill` for `delphi`: frontmatter `name` is `delphi`, the description is under 1,024 characters, the status line names all three Delphi stages as covered, the Harmonica section says `dry_run` comes first, and the licence section quotes the attribution.
- `renderSkill` for `business-model-canvas` includes the share-alike sentence. For `mosaiclab-deliberation` it includes the non-commercial sentence.
- Specs with `LICENSE` and `NOTICE` get them copied. Specs without them get no empty files.
- CRLF source files produce the same LF bundles as LF source files; input files are unchanged. The symlink-refusal test skips only when the host cannot create symlinks, rather than requiring Windows Developer Mode or admin privileges.
- Optional `when_to_use` is validated as a non-empty string, appears in the index when declared, and supplies skill discovery guidance. Older specs still render; the complete description stays under 1,024 characters.
- Running the generator twice gives identical output.

Run `npm test`, `npm run validate`, `npm run check`, `npm run guard` and `npm run skills:check` before pushing.

## Acceptance

**V1:**
1. `npm run skills` writes 11 plugins under `build/method-skills/plugins/` and reports Governance Meeting's exclusion. The three component methods are included individually.
2. `claude --plugin-dir build/method-skills/plugins/ofl-delphi`, then "help me run a Delphi panel on whether we should change our pricing": the `delphi` skill loads. It states the draft status and eval coverage, guides round 1, and gives the licence and attribution.
3. Registry CI runs `skills:check` and passes.

**V2:**
4. In the same session with the Harmonica connector, "install this as a Harmonica session": the agent calls `install_method_spec` with `dry_run: true`, shows the preview, and installs only after confirmation. The template appears in the Harmonica account.

Record the V1 and V2 results, including any failure, on method-specs#58.

## Delivery

One PR against `main`. List in its description each acceptance item and the evidence for it. Leave item 4, the Harmonica install, for a person to run: it needs a Harmonica account with the connector.
