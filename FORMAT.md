# Method-spec format v0.2

A method spec is **one `method.md`**: YAML frontmatter (machine-readable wiring) plus a markdown body (the human-readable protocol). Field names track Harmonica's `chain_config` so a spec maps onto the runtime with no translation, while staying portable in principle.

## File layout

```
methods/<method-id>/
  method.md      frontmatter wiring + readable protocol (prompts as prose)
  evals/         weval-style blueprints, one per stage (<stage-id>.yaml)
  LICENSE        the spec's own licence
  NOTICE         attribution (if adapted from another work)
  SOURCES.md     provenance
```

## Frontmatter

| Field | Meaning |
|---|---|
| `id`, `title`, `version`, `status` | identity + `draft` / `tested` / `stable` |
| `summary` | one-line description |
| `when_to_use` | optional non-empty string describing the situation or need the method fits, in the words someone would use to ask for help; selection guidance rather than a second summary |
| `source_method` | the originating method/framework, if adapted |
| `license`, `attribution` | per-spec licence + required credit |
| `runtime.reference`, `runtime.artifact` | reference runtime (`harmonica`) + artifact type (`chain` / `single`) |
| `roles[]` | `slug` + `label` (map to runtime roles) |
| `lenses[]` | optional cross-cutting lenses applied at every stage |
| `stages[]` | `id`, `title`, `roles`, `assignment_strategy`, `context_mode`, `completion`, `output`, optional `individual_memory` (see below), optional `uses` (compose a building block into the stage) |
| `evals` | path to the `evals/` folder |
| `tags[]` | optional free tags for catalog filtering (group size, divergent/convergent, time-box, domain) |
| `composes[]` | optional; building-block specs this one is built from (`id` or `id@version`). See [Composition](#composition). |
| `source_rights` | optional but expected wherever `source_method` is set; the rights position of the **method**, not of this spec's text. See [Source rights](#source-rights). |
| `hold` | optional; a non-empty reason string. Presence keeps the spec out of the public repo (it lives in the private staging repo until cleared). |

`when_to_use` completes the phrase "Use when …". Describe the task or situation, including material boundaries, without promising outcomes or implying the draft has been tested. For example:

```yaml
when_to_use: >-
  a team wants to learn from a completed event by comparing what it intended
  with what happened and agreeing improvements for next time.
```

Omitting it remains valid. The index includes it when declared; generated skills use it in their discovery description, falling back to the method name and summary for older specs. It does not change runtime wiring, maturity, or evaluation evidence.

A spec rendered from a Sociocracy 3.0 pattern ends its `title` with `(S3)`, for example `Consent Decision-Making (S3)`, and its body heading matches. The suffix credits the source; it does not claim the spec is published or endorsed by the S3 authors, and the `attribution` must still say it is an independent rendering. The `id` stays unsuffixed.

`context_mode` is one of `none` / `previous_summary` / `all_summaries` — how much prior-stage context carries into a stage (Harmonica's terms). It describes context *within* one run; there is no value for reading a previous run of the same method.

`custom` is **not** a valid value. It was documented here previously, but the reference runtime rejects it outright (`context_mode "custom" is not supported`), so a spec using it will not run.

`context_mode: none` has one more consequence: the stage uses no one else's output, so a runtime **may** let each participant start it as soon as they finish the previous stage, without waiting for the rest of the group. Stages that declare `previous_summary` or `all_summaries` must still wait, because they need the earlier stage summarised first. This is a permission, not a requirement, and the reference runtime does not do it yet.

`individual_memory: true` (optional; default `false`) means that in this stage each participant's facilitator also sees **that participant's own** answers from earlier stages of the same run. It adds to `context_mode` rather than replacing it, and it is per participant: nobody sees anyone else's earlier answers through it. Use it where a stage asks people to revisit their own position, as Delphi's later rounds do.

Memory can make an earlier stage's promise untrue. A stage that tells participants their answers stay with them ("not carried into later stages") is broken by any later stage with memory on, even though nothing reaches other participants. So:

- If any stage sets `individual_memory: true`, no earlier stage's `output` may say `not carried`. The validator rejects the spec.
- The earlier stage should say instead what actually happens: its answers are carried into the participant's own later stages and never shown to other participants. Its participant-facing disclosure in the body should say the same.
- A shared building block keeps its own wording for methods without memory. The method that turns memory on overrides the disclosure in its own stage text.
- A stage that `uses` a building block may not set `individual_memory` itself; set it on the block's own stage. A composing stage expands into several runtime steps, and the field would be ambiguous across them. The validator rejects it.

### Commas in stage text

In an inline YAML mapping (`{ ... }`), quote any title or output containing a comma.
Otherwise YAML can silently turn the rest of the sentence into a separate field.
Validation and skill generation reject null-valued stage fields. Omit unused optional fields.

```yaml
stages:
  - { id: close, title: "Decide, then review", output: "an agreement, with a review date" }
```

## Body

One `## Stage: <id>` section per stage; the id matches a frontmatter `stages[].id`. Each section carries:

- **Goal** — what the stage is for.
- the **facilitation prompt** as prose (not quoted YAML). This is the part people fork and adapt.
- optional participant guidance.
- **Output** — what the stage produces.

## Eval layer

`evals/<stage-id>.yaml` in [weval](https://github.com/weval-org/app/blob/main/docs/BLUEPRINT_FORMAT.md) blueprint grammar — `should` / `should_not` (LLM-judged) and optional `functions` (deterministic). Runnable on weval-shaped infra, not tied to one runtime.

## Running it

The frontmatter `stages[]` plus the matching body sections map onto a Harmonica chain template (the reference runtime). An adapter generates the machine form from this single source; a derived `method.yaml` may be emitted for a pure-YAML runtime, but is never hand-maintained in parallel.

## Composition

A spec can be built from other specs (reusable building blocks), so a larger method is assembled from smaller, independently forkable ones.

- **`composes: [<ref>, ...]`** (spec level): the building-block specs this one is built from. Each `<ref>` is a spec `id`, optionally version-pinned as `id@version`.
- **`uses: <ref>`** (stage level, optional): marks a stage as running one of the composed sub-methods. The referenced id must appear in the spec's `composes`.

Validation:

- Each ref must be well-formed (a kebab `id`, optional `@semver`); a spec cannot compose itself; no duplicate entries.
- Every composed id must exist in the registry; a pinned version that differs from the registry's current version is a warning.
- The composition graph must be acyclic (a cycle is an error).

The index records both directions: a consuming spec carries `composes`, and each building block carries `used_by` (the specs that compose it), so the catalog shows what builds on what. Expanding a composed spec into a runnable runtime template is the adapter's job, not part of this format.

## Versioning

`version` is semver. One version per method folder (latest-in-folder); git history is the version log. Bump patch/minor for prompt-wording refinements, major for stage restructuring (adding, removing, or reordering stages, or changing roles/completion). There is no multi-version coexistence — pinning an old version means checking out an earlier commit.

## Source rights

`license` says what may be done with **this spec's text**. `source_rights` says what may be done with **the method it renders**, which is a different question and the one that decides whether a spec can be public at all. A method can be freely describable while our rendering is CC0 (Delphi); another can carry a registered name and a policy against explaining how it works, in which case no licence we choose for our own words makes it publishable.

```yaml
source_rights:
  class: open-licensed          # public-domain | open-licensed | proprietary | unknown
  source_licence: CC-BY-SA-4.0  # required when class is open-licensed
  name_status: no trademark claim found
  note: Conditions that carry into anything derived from it.
```

| Class | Meaning | Public repo? |
|---|---|---|
| `public-domain` | No owner. The method predates or sits outside any proprietary framework | Yes |
| `open-licensed` | Published under an open licence, named in `source_licence`. Its conditions — attribution, share-alike, non-commercial — carry into anything derived from it | Yes |
| `proprietary` | A registered name, an all-rights-reserved source, or a policy restricting descriptions of how the method works | **No.** Staging repo |
| `unknown` | Not yet established | Yes, but see below |

`publish-guard` blocks `proprietary` from the public repo regardless of what licence the spec gives its own text. `unknown` passes, because an unasked question is not a restriction — but it is not a basis for publishing a named conformance profile either, and should be resolved rather than left.

**Open methods first.** The registry's initial work goes to public-domain and openly licensed methods. That is a choice about where effort is best spent, not a judgement about proprietary methods: a spec for one of those can be developed in the staging repo, and moves to the public repo only if its owner licenses that use.

Two traps worth naming:

- **A CC0 rendering does not launder a restricted method.** Writing the description in our own words changes the copyright position of our text, not the trademark position of the name, and not a policy that restricts explaining the method.
- **Share-alike is inherited, not reset.** A spec derived from CC BY-SA material carries that condition even where the spec's own `license` field says otherwise; record it in `source_rights.note`.

## Publishing

The registry is two repos: the public `method-specs` and a private `method-specs-staging`. A spec may live in the public repo only if its `license` is in the publishable allowlist and it has no `hold` flag.

- **Publishable licences:** `CC0-1.0`, `CC-BY-4.0`, `CC-BY-SA-4.0`, `CC-BY-NC-4.0`, `CC-BY-NC-SA-4.0`. Public-domain methods use `CC0-1.0`.
- **Excluded:** any `-ND` (NoDerivatives) variant — a forkable registry cannot host no-derivatives works — and proprietary/unknown licences.
- **`hold`** keeps a spec back for provenance/relationship reasons (e.g. a third party must sign off) even when its licence is fine.

`status` (`draft | tested | stable`) is maturity, not a publish gate: a new method may be public as `draft`.

## Tooling

- `npm run validate` — format-correctness across all specs.
- `npm run build-index` — regenerate `index.json` + the README table.
- `npm run check` — verify both are in sync (CI).
- `npm run guard` — publish-guard (public repo only).
