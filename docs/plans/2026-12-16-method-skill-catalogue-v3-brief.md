# Build brief: method-skill catalogue, V3

For: method-specs#58. Read first: [the slices](2026-12-14-method-skill-catalogue-slices.md) (V3) and [the V1–V2 brief](2026-12-14-method-skill-catalogue-v1-v2-brief.md). V1 and V2 shipped in #59.

## Goal

When a spec changes on `main`, the catalogue in [`Open-Facilitation-Library/method-skills`](https://github.com/Open-Facilitation-Library/method-skills) updates itself. Anyone can then add that repository as a Claude Code marketplace and install one method's plugin.

Nobody edits method-skills by hand except its own `.github/` folder and `LICENSE`. Everything else in it is generated here and replaced on each publish.

## Scope

**In, in this repo:**
- `scripts/lib/skills.mjs`: `renderMarketplace(specs)`, `renderCatalogueReadme(specs, excluded)` and `renderSource(commit)`
- `scripts/generate-skills.mjs` writes those three files beside `plugins/`. It reads the source commit from `--source-commit <sha>`, falling back to `git rev-parse HEAD`. `--check` still writes nothing outside a temporary folder
- `.github/workflows/publish-skills.yml`
- Tests in `tests/skills.test.mjs`
- One line in the README's "Generated skills" section saying where the catalogue is published and how to install from it

**In, in method-skills:** `.github/workflows/verify.yml` and its script, plus a root `LICENSE` (CC0-1.0, for the repository's own scaffolding only; each plugin keeps its spec's licence). Deliver these as a separate PR on method-skills.

**Out:** V4 (listing the catalogue anywhere beyond the repository itself), composition support, and any change to the specs.

## Output layout

```
build/method-skills/
  .claude-plugin/marketplace.json
  README.md
  SOURCE.json
  plugins/ofl-<id>/...            unchanged from V1/V2
```

The plugin folders are `plugins/ofl-<id>/`, as V1/V2 build them.

## `marketplace.json`

Follow the format the existing `impact-to-funding` marketplace uses, which passes `claude plugin validate`:

- `name`: `method-skills`. Installing then reads `/plugin install ofl-delphi@method-skills`.
- `description`: one sentence saying these are Open Facilitation Library method specs packaged as Claude Code plugins.
- `owner`: `{ "name": "Open Facilitation Library" }`.
- `plugins`: one entry per generated plugin, sorted by id, each with `name` (`ofl-<id>`), `description` (the spec's `summary`), `version` (the spec's `version`) and `source` (`./plugins/ofl-<id>`).

No timestamps and no source commit in this file, so an unchanged registry gives a byte-identical file.

## `README.md`

Generated, written for a person browsing the repository:

1. One paragraph: what this is, that every method is a draft spec, and that the specs are maintained in method-specs (link).
2. How to install: `/plugin marketplace add Open-Facilitation-Library/method-skills`, then `/plugin install ofl-<id>@method-skills`.
3. A table, one row per plugin, sorted by title: method title (linking to its spec folder in method-specs), plugin name, licence, status, and which stages have evals.
4. A short "Not packaged yet" list naming each excluded spec and why (today: Governance Meeting (S3), because it composes other methods).
5. One line: generated from method-specs; don't edit here, and open issues on method-specs.

## `SOURCE.json`

`{ "registry": "Open-Facilitation-Library/method-specs", "commit": "<40-character sha>" }`. Nothing else: the commit pins every input, and no timestamp keeps unchanged inputs byte-identical apart from this one value.

## Publish workflow (`publish-skills.yml`)

- **Triggers:** push to `main` touching `methods/**`, `scripts/**`, `package.json` or `package-lock.json`, and `workflow_dispatch`.
- **Concurrency:** one group, `cancel-in-progress: false`, so two merges never push over each other.
- **Steps:** check out method-specs, Node 20, `npm ci`, `npm run validate`, `npm run guard`, then `node scripts/generate-skills.mjs --source-commit "$GITHUB_SHA"`. Check out method-skills into a separate folder over SSH with `secrets.METHOD_SKILLS_DEPLOY_KEY`. Replace its contents with `build/method-skills/`, keeping only `.git/`, `.github/` and `LICENSE`. If nothing changed apart from `SOURCE.json`, stop without committing. Otherwise commit as `github-actions[bot]` with the message `Publish from method-specs <short sha>` and the full sha in the body, and push to `main`.
- **Summary (U2):** write to `$GITHUB_STEP_SUMMARY` how many plugins were published, which specs were excluded and why, and the method-skills commit, or "no changes".
- **Permissions:** `contents: read` for the method-specs token. The deploy key is the only write credential.
- **Failure:** a failed build or push fails the run; nothing partial is pushed.

The deploy key and secret already exist (key "method-specs publish" on method-skills, with write access; secret `METHOD_SKILLS_DEPLOY_KEY` on method-specs). Both were registered through the CLI and are due to be re-registered through the web UI. The workflow doesn't change when that happens.

## Verify workflow on method-skills (`verify.yml`)

Runs on push and pull request. Fails when:

- a `plugins/*` folder has no marketplace entry, or an entry points at a missing folder
- a plugin's `plugin.json` has no `license`, or its name doesn't match its folder
- `SOURCE.json` is missing, or its `commit` isn't on method-specs `main` (check with the public GitHub API)

Keep the script under `.github/`, so publishing never replaces it.

## Rules

Carried over from the V1–V2 brief: generated output is never edited by hand; output is deterministic and LF-only; no new dependencies unless unavoidable; no Harmonica tracker ticket IDs in tracked files.

## Tests

- `renderMarketplace`: entries sorted by id, sources point at `./plugins/ofl-<id>`, versions match the specs, no excluded spec appears.
- `renderCatalogueReadme`: one row per plugin, the excluded list names Governance Meeting (S3) and the reason, and the install commands name `method-skills`.
- `renderSource`: refuses anything that isn't a 40-character lowercase hex sha.
- The generator with `--source-commit` writes all three files; two runs with the same inputs are byte-identical.
- The marketplace and every plugin pass `claude plugin validate --strict` where the CLI is available. Skip, don't fail, when it isn't.

Run `npm test`, `npm run validate`, `npm run check`, `npm run guard` and `npm run skills:check` before pushing.

## Acceptance

5. After the PR merges, the publish run on `main` succeeds. Its summary shows 11 plugins and Governance Meeting (S3) excluded, and method-skills has a commit whose body names the merge commit.
6. On method-skills, `verify.yml` passes on that commit, and the README table shows 11 methods.
7. In a Claude Code session, `/plugin marketplace add Open-Facilitation-Library/method-skills`, then `/plugin install ofl-delphi@method-skills`: the plugin installs and the `delphi` skill loads on a Delphi request.
8. A push to `main` that changes no spec content produces "no changes" and no method-skills commit.

Items 5, 6 and 8 can be run by the builder. Item 7 needs a signed-in Claude Code session; record it as pending if none is available. Record all results on method-specs#58.

## Delivery

Two PRs: one on method-specs (generator, workflow, tests, README line) and one on method-skills (`verify.yml`, its script, `LICENSE`). Merge the method-skills PR first, so the first publish is verified. List each acceptance item and its evidence in the method-specs PR.
