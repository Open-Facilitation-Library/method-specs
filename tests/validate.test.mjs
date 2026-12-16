import { describe, it, expect } from 'vitest';
import { validateSpec } from '../scripts/lib/validate.mjs';
import { parseFrontmatter } from '../scripts/lib/parseFrontmatter.mjs';

function good(overrides = {}) {
  return {
    fm: {
      id: 'demo',
      title: 'Demo',
      version: '1.0.0',
      status: 'draft',
      summary: 'A demo method.',
      license: 'CC0-1.0',
      runtime: { artifact: 'chain' },
      stages: [{ id: 'one' }, { id: 'two' }],
      ...overrides,
    },
    body: ['one', 'two'],
    ctx: { dirName: 'demo', evalsPresent: false, presentEvalStages: new Set() },
  };
}

const run = (g) => validateSpec(g.fm, g.body, g.ctx);

describe('validateSpec', () => {
  it('flags comma fragments in inline stage titles and outputs, but accepts quoted text', () => {
    const stages = (fields) => parseFrontmatter(
      `---\nstages:\n  - { id: one, ${fields} }\n  - { id: two }\n---\n`,
    ).frontmatter.stages;
    const broken = stages('title: Adopt, record concerns, output: decision, with review date');
    const errors = run(good({ stages: broken })).errors;
    expect(errors).toContainEqual(expect.stringMatching(/one.*record concerns.*comma/));
    expect(errors).toContainEqual(expect.stringMatching(/one.*with review date.*comma/));
    const quoted = stages('title: "Adopt, record concerns", output: "decision, with review date"');
    expect(run(good({ stages: quoted })).errors).toEqual([]);
  });

  it('rejects an unrecognised source-rights class', () => {
    const { errors } = run(good({ source_rights: { class: 'free-ish' } }));
    expect(errors).toContainEqual(expect.stringMatching(/source_rights.class must be one of/));
  });

  it('requires a source licence when the class says open-licensed', () => {
    const { errors } = run(good({ source_rights: { class: 'open-licensed' } }));
    expect(errors).toContainEqual(expect.stringMatching(/source_licence is required/));
  });

  it('accepts a well-formed source-rights block', () => {
    const { errors } = run(
      good({ source_rights: { class: 'open-licensed', source_licence: 'CC-BY-SA-4.0' } }),
    );
    expect(errors).toEqual([]);
  });

  it('warns when a spec names a source method but not its rights', () => {
    const { warnings } = run(good({ source_method: 'Some method (Someone, 1970)', attribution: 'Someone' }));
    expect(warnings).toContainEqual(expect.stringMatching(/source_rights is missing/));
  });

  it('accepts a well-formed spec', () => {
    const { errors } = run(good());
    expect(errors).toEqual([]);
  });

  it('accepts optional when_to_use guidance', () => {
    expect(run(good({ when_to_use: 'a team wants to learn from a completed activity.' })).errors).toEqual([]);
  });

  it.each(['', '   ', null, 42, [], {}].map((value) => [value]))('rejects empty or non-text when_to_use: %j', (when_to_use) => {
    expect(run(good({ when_to_use })).errors).toContain('when_to_use, if present, must be a non-empty string');
  });

  it('flags a missing required field', () => {
    const g = good();
    delete g.fm.summary;
    expect(run(g).errors).toContainEqual(expect.stringMatching(/summary/));
  });

  it('flags id not matching folder', () => {
    const g = good();
    g.ctx.dirName = 'other';
    expect(run(g).errors).toContainEqual(expect.stringMatching(/must equal folder name/));
  });

  it('flags a non-semver version', () => {
    expect(run(good({ version: 'v1' })).errors).toContainEqual(expect.stringMatching(/semver/));
  });

  it('flags a bad status enum', () => {
    expect(run(good({ status: 'wip' })).errors).toContainEqual(expect.stringMatching(/status/));
  });

  it('flags an unrecognized licence', () => {
    expect(run(good({ license: 'MIT' })).errors).toContainEqual(expect.stringMatching(/not a recognized/));
  });

  it('requires attribution for CC-BY licences', () => {
    expect(run(good({ license: 'CC-BY-4.0' })).errors).toContainEqual(expect.stringMatching(/attribution/));
  });

  it('flags a stage with no body section', () => {
    const g = good({ stages: [{ id: 'one' }, { id: 'three' }] });
    expect(run(g).errors).toContainEqual(expect.stringMatching(/no matching "## Stage: three"/));
  });

  it('flags an orphan body section', () => {
    const g = good();
    g.body = ['one', 'two', 'extra'];
    expect(run(g).errors).toContainEqual(expect.stringMatching(/no matching frontmatter stage/));
  });

  it('rejects an empty hold flag but accepts a non-empty one', () => {
    expect(run(good({ hold: '' })).errors).toContainEqual(expect.stringMatching(/hold/));
    expect(run(good({ hold: 'awaiting X' })).errors).toEqual([]);
  });

  it('warns (not errors) on a stage missing its eval file', () => {
    const g = good({ evals: './evals' });
    g.ctx = { dirName: 'demo', evalsPresent: true, presentEvalStages: new Set(['one']) };
    const { errors, warnings } = run(g);
    expect(errors).toEqual([]);
    expect(warnings).toContainEqual(expect.stringMatching(/no eval for stage "two"/));
  });

  it('accepts a valid composes list', () => {
    expect(run(good({ composes: ['orid', 'five-l@1.0.0'] })).errors).toEqual([]);
  });

  it('rejects a malformed composes ref', () => {
    expect(run(good({ composes: ['Bad_Ref'] })).errors).toContainEqual(
      expect.stringMatching(/not a valid spec reference/),
    );
  });

  it('rejects self-composition', () => {
    expect(run(good({ composes: ['demo'] })).errors).toContainEqual(
      expect.stringMatching(/cannot compose itself/),
    );
  });

  it('rejects duplicate composes entries', () => {
    expect(run(good({ composes: ['orid', 'orid'] })).errors).toContainEqual(
      expect.stringMatching(/duplicate composes/),
    );
  });

  it('requires a stage `uses` target to be listed in composes', () => {
    const g = good({ composes: ['orid'], stages: [{ id: 'one', uses: 'clustering' }, { id: 'two' }] });
    expect(run(g).errors).toContainEqual(expect.stringMatching(/not listed in composes/));
  });

  it('accepts a stage `uses` that is in composes', () => {
    const g = good({ composes: ['orid'], stages: [{ id: 'one', uses: 'orid' }, { id: 'two' }] });
    expect(run(g).errors).toEqual([]);
  });

  it('accepts individual_memory when no earlier stage promises its output is not carried', () => {
    const g = good({ stages: [{ id: 'one', output: 'each answer' }, { id: 'two', individual_memory: true }] });
    expect(run(g).errors).toEqual([]);
  });

  it('rejects a non-boolean individual_memory', () => {
    const g = good({ stages: [{ id: 'one' }, { id: 'two', individual_memory: 'yes' }] });
    expect(run(g).errors).toContainEqual(expect.stringMatching(/individual_memory must be true or false/));
  });

  it('rejects individual_memory after a stage that says its output is not carried', () => {
    const g = good({
      stages: [{ id: 'one', output: 'Not carried into later stages; visible to the host only' }, { id: 'two', individual_memory: true }],
    });
    expect(run(g).errors).toContainEqual(expect.stringMatching(/earlier stage "one" says its output is not carried/));
  });

  it('rejects individual_memory on a stage that uses a building block', () => {
    const g = good({ composes: ['orid'], stages: [{ id: 'one', uses: 'orid', individual_memory: true }, { id: 'two' }] });
    expect(run(g).errors).toContainEqual(expect.stringMatching(/uses a building block, so it cannot set individual_memory/));
  });

  it('ignores a "not carried" output that comes after the memory stage, or when memory is off', () => {
    const later = good({ stages: [{ id: 'one', individual_memory: true }, { id: 'two', output: 'not carried' }] });
    const off = good({ stages: [{ id: 'one', output: 'not carried' }, { id: 'two', individual_memory: false }] });
    expect(run(later).errors).toEqual([]);
    expect(run(off).errors).toEqual([]);
  });
});
