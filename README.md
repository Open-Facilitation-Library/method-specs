# OFL Method Specs

Forkable, runnable **facilitation method specs** — an open registry by the [Open Facilitation Library](https://wiki.openfac.org). A method spec is a portable description of a facilitation method (its stages, roles, prompts, and what carries between them) paired with the evals that say whether it ran well. Fork it, adapt it to your context, and run it on any capable runtime. **Harmonica** is the reference runtime.

> Status: early. Public registry; the format (v0.2) is still stabilising. See [`FORMAT.md`](./FORMAT.md).

## What a method spec is

One folder per method under [`methods/`](./methods):

- `method.md` — the readable protocol. YAML frontmatter carries the machine-readable wiring (stages, roles, completion); the body is the human-readable protocol, with each stage's facilitation prompt as prose.
- `evals/` — [weval](https://weval.org)-style blueprints (`should` / `should_not`), one per stage: the criteria for whether the method ran well.
- `LICENSE` / `NOTICE` / `SOURCES.md` — each spec carries its own licence, attribution, and provenance.

Full format: [`FORMAT.md`](./FORMAT.md).

## Licensing

- **This repo's scaffolding and the format itself are CC0** (see [`LICENSE`](./LICENSE)) — take them freely.
- **Each method spec carries its own licence**, declared in its frontmatter and `LICENSE` file. A spec adapted from someone else's work keeps that work's licence and attribution.

## Methods

<!-- METHODS:START -->
| Method | Status | Licence | Tags | Stages | Source |
|---|---|---|---|---|---|
| [`after-action-review`](./methods/after-action-review) | draft | CC0-1.0 | after-action-review, reflection, learning, continuous-improvement, team, event-based | 6 | After-action review (AAR), developed in the U.S. Army and subsequently adapted for civilian organizational learning |
| [`appreciative-inquiry`](./methods/appreciative-inquiry) | draft | CC0-1.0 | appreciative-inquiry, strengths-based, generative, divergent, multi-session, organizational-change | 5 | Appreciative Inquiry (David Cooperrider & Suresh Srivastva, Case Western Reserve University, 1987) |
| [`business-model-canvas`](./methods/business-model-canvas) | draft | CC-BY-SA-4.0 | business-model, strategy, value-creation, assumptions, innovation, canvas | 3 | Business Model Canvas, Strategyzer; Alexander Osterwalder and Yves Pigneur |
| [`collective-narrative-harvest`](./methods/collective-narrative-harvest) | draft | CC-BY-SA-4.0 | harvest, collective-narrative, facilitation | 6 | Collective Narrative Methodology (Evolutionary Futures Lab) |
| [`community-deliberation`](./methods/community-deliberation) | draft | CC0-1.0 | deliberation, opinion-mapping, public-participation, divergent, individual-input, asynchronous | 5 | An OFL composition; the idea of voting on short statements comes from Polis (The Computational Democracy Project) |
| [`consent-decision-making`](./methods/consent-decision-making) | draft | CC0-1.0 | decision-making, consent, convergent, governance, objections, small-group | 5 | Sociocracy 3.0 (Bernhard Bockelbrink, Liliana David, James Priest) |
| [`delphi`](./methods/delphi) | draft | CC0-1.0 | expert-panel, forecasting, anonymous, asynchronous, convergence, rounds | 3 | The Delphi method, developed at the RAND Corporation in the 1950s (Norman Dalkey and Olaf Helmer) |
| [`dynamic-facilitation`](./methods/dynamic-facilitation) | draft | CC0-1.0 | choice-creating, divergent, emergent, complex-questions, small-group | 4 | Dynamic Facilitation (Jim Rough, Center for Wise Democracy) |
| [`governance-meeting`](./methods/governance-meeting) | draft | CC0-1.0 | governance, meeting, decision-making, consent, composed, recurring | 6 | Sociocracy 3.0 (Bernhard Bockelbrink, Liliana David, James Priest) |
| [`impact-assessment`](./methods/impact-assessment) | draft | CC0-1.0 | impact, change, decision-preparation, individual-input, perspectives, asynchronous | 5 | Impact assessment, a generic practice that gained formal status with the US National Environmental Policy Act of 1969 |
| [`mosaiclab-deliberation`](./methods/mosaiclab-deliberation) | draft | CC-BY-NC-4.0 | deliberation, citizens-assembly, convergent, multi-session, supermajority | 6 | Facilitating Deliberation — A Practical Guide (Kimbra White, Nicole Hunter & Keith Greaves; MosaicLab, 2022) |
| [`navigate-via-tension`](./methods/navigate-via-tension) | draft | CC0-1.0 | sense-making, drivers, surfacing, divergent, governance, small-group | 4 | Sociocracy 3.0 (Bernhard Bockelbrink, Liliana David, James Priest) |
| [`proposal-forming`](./methods/proposal-forming) | draft | CC0-1.0 | proposal-design, divergent, convergent, co-creation, governance, small-group | 5 | Sociocracy 3.0 (Bernhard Bockelbrink, Liliana David, James Priest) |
| [`retrospective`](./methods/retrospective) | draft | CC0-1.0 | retrospective, reflection, continuous-improvement, learning, team, recurring | 5 | Sociocracy 3.0 (Bernhard Bockelbrink, Liliana David, James Priest), adopting the five-phase structure of Agile Retrospectives (Esther Derby & Diana Larsen) |
| [`risk-assessment`](./methods/risk-assessment) | draft | CC0-1.0 | risk, planning, decision-preparation, individual-input, perspectives, asynchronous | 5 | Qualitative risk assessment, a generic practice described in public standards and government guidance |
| [`stakeholder-analysis`](./methods/stakeholder-analysis) | draft | CC0-1.0 | stakeholders, planning, engagement, individual-input, perspectives, asynchronous | 5 | Stakeholder analysis, a generic planning practice with several authors since the 1980s |
| [`swot-analysis`](./methods/swot-analysis) | draft | CC0-1.0 | swot, strategy, decision-preparation, individual-input, perspectives, asynchronous | 6 | SWOT analysis, from the SOFT approach of Robert F. Stewart and colleagues at the Stanford Research Institute in the 1960s |
<!-- METHODS:END -->

> Generated by `npm run build-index`. Do not edit between the markers by hand.

## Checking protocol conformance

The [conformance model v0.3](./docs/conformance/architecture.md) separates method essentials,
interaction choices, runtime conventions and participant outcomes. The
[record contract](./docs/conformance/record-contract-v0.3.md) defines subjects, bindings, typed
results and scoped execution evidence; it supplies no evaluator implementation. The
[protocol mapping guide](./docs/conformance/protocol-mapping.md) connects requirements to
stage/session design, roles, tools, artifacts, context and progression. The
[Delphi worked mapping](./docs/conformance/examples/delphi/protocol-mapping.md) distinguishes
spec declarations, historical evidence and proposed runtime checks. A prompt check alone does
not establish that the whole protocol ran faithfully.

## Running a method

The reference runtime is Harmonica. Its connector provides `install_method_spec` to preview and install the full `method.md` protocol. The generated skills below describe the dry-run, confirmation and private-install workflow; chain templates need a paid Harmonica account.

## Generated skills

Run `npm run skills` to generate one Claude Code plugin per supported method that passes the public gate, under `build/method-skills/plugins/ofl-<id>/`. Each contains one skill plus the protocol, provenance and any per-spec licence/notice files, with line endings normalized to LF and all other text preserved. Edit the source spec, never generated output: rebuilding replaces the generated catalogue. V1/V2 excludes composed `uses:` methods and reports each excluded id; direct rendering refuses them until composition is supported. Currently 17 specs pass the public gate and 16 plugins are generated: Governance Meeting is excluded because it uses three other protocols. Its component methods remain available individually.

The optional [`when_to_use`](./FORMAT.md#frontmatter) field supplies discovery guidance for requests that describe a need without naming the method. All 16 supported specs declare it. Older specs remain valid without it; their skills fall back to the method name and summary.

For example, load Delphi locally with `claude --plugin-dir build/method-skills/plugins/ofl-delphi`. The skill describes the spec's status and eval coverage, guides its stages, and carries its licence and attribution. Its Harmonica instructions require an `install_method_spec` dry-run preview and the person's confirmation before a private install; chain templates need a paid account and the Harmonica connector.

`npm run skills:check` builds in a temporary directory and leaves repository output untouched. Registry CI runs it after the publication guard. These commands build and check locally; they do not publish a marketplace or write to the separate catalogue repository.

---
Part of the [Open Facilitation Library](https://wiki.openfac.org). Methods are open in the sense of *not designed for one platform* — portable in principle to any capable runtime.
