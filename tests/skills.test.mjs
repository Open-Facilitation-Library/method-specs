import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
import { afterEach, describe, expect, it } from 'vitest';
import { parseFrontmatter } from '../scripts/lib/parseFrontmatter.mjs';
import { publishGuard } from '../scripts/lib/publishGuard.mjs';
import { validateSpec } from '../scripts/lib/validate.mjs';
import { listMethodDirs } from '../scripts/lib/walk.mjs';
import { listPublishableSpecs, evalCoverage, renderSkill, renderPlugin } from '../scripts/lib/skills.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GENERATOR = path.join(ROOT, 'scripts/generate-skills.mjs');
const roots = [];
afterEach(() => roots.splice(0).forEach((root) => fs.rmSync(root, { recursive: true, force: true })));

function registry() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ofl-skills-test-'));
  roots.push(root);
  return root;
}

function fixture(root, id, extra = {}) {
  const dir = path.join(root, 'methods', id);
  fs.mkdirSync(dir, { recursive: true });
  const fm = {
    id, title: 'Example method', version: '0.2.0', status: 'draft', summary: 'Review a shared question.',
    source_method: 'An example method', license: 'CC0-1.0', attribution: 'Example credit.',
    roles: [{ slug: 'participant', label: 'Participant' }],
    stages: [{ id: 'one', title: 'First stage', roles: ['participant'], context_mode: 'none', output: 'A contribution' }],
    ...extra,
  };
  fs.writeFileSync(path.join(dir, 'method.md'), `---\n${yaml.dump(fm)}---\n\n## Stage: one\nRead the full prompt here.\n`);
  fs.writeFileSync(path.join(dir, 'SOURCES.md'), '# Sources\n\nExample source.\n');
  return dir;
}

function run(root, ...args) {
  return spawnSync(process.execPath, [GENERATOR, ...args], {
    env: { ...process.env, REGISTRY_ROOT: root }, encoding: 'utf8',
  });
}

function snapshot(dir) {
  if (!fs.existsSync(dir)) return {};
  const result = {};
  function walk(current, prefix = '') {
    for (const name of fs.readdirSync(current).sort()) {
      const file = path.join(current, name), key = prefix + name;
      if (fs.statSync(file).isDirectory()) walk(file, key + '/');
      else result[key] = fs.readFileSync(file).toString('base64');
    }
  }
  walk(dir);
  return result;
}

describe('method-skill catalogue', () => {
  it('uses the existing public gate for the entire registry', () => {
    const expected = listMethodDirs(path.join(ROOT, 'methods')).filter((m) =>
      publishGuard(parseFrontmatter(fs.readFileSync(m.mdPath, 'utf8')).frontmatter).errors.length === 0,
    ).map((m) => m.dirName);
    expect(listPublishableSpecs().map((s) => s.fm.id)).toEqual(expected);
  });

  it('excludes held, ND-licensed and proprietary fixtures', () => {
    const root = registry();
    fixture(root, 'good');
    fixture(root, 'held', { hold: 'Awaiting review' });
    fixture(root, 'nd', { license: 'CC-BY-ND-4.0' });
    fixture(root, 'proprietary', { source_rights: { class: 'proprietary' } });
    expect(listPublishableSpecs(path.join(root, 'methods')).map((s) => s.fm.id)).toEqual(['good']);
  });

  it('excludes composition explicitly while building the supported methods', () => {
    const root = registry();
    fixture(root, 'composed', { stages: [{ id: 'one', uses: 'other-method' }] });
    fixture(root, 'plain');
    const out = path.join(root, 'build/method-skills');
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, 'sentinel'), 'previous build');
    const result = run(root);
    expect(result.status).toBe(0);
    expect(result.stderr).toMatch(/composed.*composition.*not supported/i);
    expect(fs.existsSync(path.join(out, 'plugins/ofl-composed'))).toBe(false);
    expect(fs.existsSync(path.join(out, 'plugins/ofl-plain/skills/plain/SKILL.md'))).toBe(true);
    expect(fs.existsSync(path.join(out, 'sentinel'))).toBe(false);
  });

  it('counts only stage ids with an eval file, in stage order', () => {
    const root = registry();
    const dir = fixture(root, 'partial', { stages: [{ id: 'two' }, { id: 'one' }, { id: 'three' }] });
    fs.mkdirSync(path.join(dir, 'evals'));
    fs.writeFileSync(path.join(dir, 'evals/one.yaml'), '');
    fs.writeFileSync(path.join(dir, 'evals/three.yaml'), '');
    fs.writeFileSync(path.join(dir, 'evals/unrelated.yaml'), '');
    fs.mkdirSync(path.join(dir, 'evals/two.yaml'));
    expect(evalCoverage(listPublishableSpecs(path.join(root, 'methods'))[0])).toEqual(['one', 'three']);
  });

  it('keeps publishable composed specs discoverable but refuses to render them', () => {
    const spec = listPublishableSpecs().find((s) => s.fm.id === 'governance-meeting');
    expect(spec).toBeDefined();
    expect(() => renderSkill(spec)).toThrow(/governance-meeting.*composition.*not supported/i);
  });

  it('preserves empty coverage and rejects an overlong discovery description', () => {
    const root = registry();
    fixture(root, 'uncovered');
    const [spec] = listPublishableSpecs(path.join(root, 'methods'));
    expect(renderSkill(spec)).toContain('Evals cover these stages: none.');
    expect(() => renderSkill({ ...spec, fm: { ...spec.fm, summary: 'Long description. '.repeat(100) } })).toThrow(/under 1,024/);
    expect(() => renderSkill({ ...spec, fm: { ...spec.fm, when_to_use: 'A long use case. '.repeat(100) } })).toThrow(/under 1,024/);
  });

  it('uses explicit selection guidance in discovery and keeps older specs usable', () => {
    const root = registry();
    fixture(root, 'with-guidance', { when_to_use: 'a team needs to compare experience before choosing its next experiment.' });
    fixture(root, 'without-guidance');
    const specs = listPublishableSpecs(path.join(root, 'methods'));
    const guided = specs.find((spec) => spec.fm.id === 'with-guidance');
    const legacy = specs.find((spec) => spec.fm.id === 'without-guidance');
    const description = parseFrontmatter(renderSkill(guided)).frontmatter.description;
    expect(description).toContain(`Use when ${guided.fm.when_to_use}`);
    expect(description).toContain(guided.fm.title);
    expect(description).toContain(guided.fm.summary);
    const fallback = parseFrontmatter(renderSkill(legacy)).frontmatter.description;
    expect(fallback).toContain(`Use when someone asks for ${legacy.fm.title}`);
    expect(fallback).not.toContain('undefined');
  });

  it('renders every non-composed public spec, including single-session phase specs', () => {
    for (const spec of listPublishableSpecs().filter((s) => !s.fm.stages.some((stage) => 'uses' in stage))) {
      const skill = renderSkill(spec);
      const { name, description } = parseFrontmatter(skill).frontmatter;
      expect(skill).not.toContain('undefined');
      expect(name).toBe(spec.fm.id);
      expect(description).toContain(spec.fm.title);
      expect(description).toContain(spec.fm.summary);
      if (spec.fm.when_to_use !== undefined) {
        expect(description).toContain(spec.fm.when_to_use.trim());
      }
      expect(skill).toContain(spec.fm.license);
    }
    const aar = listPublishableSpecs().find((s) => s.fm.id === 'after-action-review');
    expect(renderSkill(aar)).toContain('Spec roles: Human facilitator');
    expect(renderSkill(aar)).toContain('No per-stage summary handoff is declared');
  });

  it('describes valid sparse declarations honestly instead of rendering undefined', () => {
    const root = registry();
    fixture(root, 'sparse', {
      runtime: { artifact: 'single' }, stages: [{ id: 'one' }],
      roles: undefined, source_method: undefined, attribution: undefined,
    });
    const [spec] = listPublishableSpecs(path.join(root, 'methods'));
    expect(validateSpec(spec.fm, ['one'], { dirName: 'sparse' }).errors).toEqual([]);
    const skill = renderSkill(spec);
    expect(skill).not.toContain('undefined');
    expect(skill).toContain('### one');
    expect(skill).toContain('Produces: not declared in the frontmatter');
    expect(skill).toContain('No attribution is declared in this spec.');
    const unlabelledRole = renderSkill({ ...spec, fm: { ...spec.fm, roles: [{ slug: 'participant' }] } });
    expect(unlabelledRole).not.toContain('undefined');
    expect(unlabelledRole).toContain('Spec roles: participant.');
  });

  it('refuses a bundled symlink instead of copying another file', ({ skip }) => {
    const root = registry(), dir = fixture(root, 'linked-source');
    fs.writeFileSync(path.join(root, 'outside-source'), 'Outside the method folder');
    fs.unlinkSync(path.join(dir, 'SOURCES.md'));
    try {
      fs.symlinkSync(path.join(root, 'outside-source'), path.join(dir, 'SOURCES.md'));
    } catch (error) {
      if (['EPERM', 'EACCES', 'ENOSYS', 'ENOTSUP'].includes(error.code)) {
        return skip(`Symlink creation is unavailable on this system (${error.code})`);
      }
      throw error;
    }
    expect(run(root).status).not.toBe(0);
    expect(fs.existsSync(path.join(root, 'build'))).toBe(false);
  });

  it('renders the Delphi trigger, status, coverage, stage guidance and install gate', () => {
    const spec = listPublishableSpecs().find((s) => s.fm.id === 'delphi');
    const skill = renderSkill(spec);
    const { frontmatter } = parseFrontmatter(skill);
    expect(frontmatter.name).toBe('delphi');
    expect(frontmatter.description).toContain('Delphi');
    expect(frontmatter.description).toContain(spec.fm.summary);
    expect(frontmatter.description.length).toBeLessThan(1024);
    expect(skill).toContain('draft method spec (`status: draft`)');
    expect(skill).toContain('round-1-elicit, round-2-reconsider, round-3-converge');
    expect(skill).toContain('An adaptation of it is untested unless its evals say otherwise.');
    expect(skill).toContain('## Stage: round-1-elicit');
    expect(skill).toContain('Panelist');
    expect(skill).toContain(spec.fm.stages[0].output);
    expect(skill).toContain("Produces: the panel's convergence, with residual disagreement recorded rather than resolved.");
    expect(skill).toContain('own earlier answers');
    expect(skill.indexOf('dry_run: true')).toBeLessThan(skill.indexOf('person confirms'));
    expect(skill).toContain('default (private)');
    expect(skill).toContain('paid Harmonica account');
    expect(skill).toContain("Don't call any other route");
    expect(skill).toContain(`> ${spec.fm.attribution}`);
    expect(skill).not.toContain('Read the full prompt here.');
  });

  it('carries share-alike and non-commercial conditions', () => {
    const specs = listPublishableSpecs();
    expect(renderSkill(specs.find((s) => s.fm.id === 'business-model-canvas'))).toMatch(/adapted.*same licence/i);
    expect(renderSkill(specs.find((s) => s.fm.id === 'mosaiclab-deliberation'))).toContain('may not be used commercially');
  });

  it('renders all required plugin metadata from the source spec', () => {
    const spec = listPublishableSpecs().find((s) => s.fm.id === 'delphi');
    expect(renderPlugin(spec)).toEqual({
      name: 'ofl-delphi', version: spec.fm.version, description: spec.fm.summary, license: spec.fm.license,
      author: { name: 'Open Facilitation Library', url: 'https://openfac.org' },
      homepage: 'https://github.com/Open-Facilitation-Library/method-specs/tree/main/methods/delphi',
    });
  });

  it('preserves LF source and optional rights files and removes stale output', () => {
    const root = registry(), licensed = fixture(root, 'licensed'), plain = fixture(root, 'plain');
    fs.writeFileSync(path.join(licensed, 'LICENSE'), 'Licence text\n');
    fs.writeFileSync(path.join(licensed, 'NOTICE'), 'Attribution notice\n');
    expect(run(root).status).toBe(0);
    for (const [id, dir] of [['licensed', licensed], ['plain', plain]]) {
      const out = path.join(root, 'build/method-skills/plugins', 'ofl-' + id, 'skills', id);
      for (const file of ['method.md', 'SOURCES.md', 'LICENSE', 'NOTICE']) {
        const source = path.join(dir, file), target = path.join(out, file);
        if (fs.existsSync(source)) expect(fs.readFileSync(target)).toEqual(fs.readFileSync(source));
        else expect(fs.existsSync(target)).toBe(false);
      }
      const skill = fs.readFileSync(path.join(out, 'SKILL.md'), 'utf8');
      expect(skill.includes('`LICENSE`')).toBe(id === 'licensed');
      expect(skill.includes('`NOTICE`')).toBe(id === 'licensed');
    }
    fixture(root, 'licensed', { hold: 'Now held' });
    expect(run(root).status).toBe(0);
    expect(fs.existsSync(path.join(root, 'build/method-skills/plugins/ofl-licensed'))).toBe(false);
  });

  it('normalizes CRLF bundle sources to the same LF output without changing inputs', () => {
    const root = registry(), dir = fixture(root, 'line-endings');
    fs.writeFileSync(path.join(dir, 'LICENSE'), 'Licence text\nSecond line\n');
    fs.writeFileSync(path.join(dir, 'NOTICE'), 'Attribution notice\nSecond line\n');
    const files = ['method.md', 'SOURCES.md', 'LICENSE', 'NOTICE'];
    const original = Object.fromEntries(files.map((file) => [file, fs.readFileSync(path.join(dir, file), 'utf8')]));
    expect(run(root).status).toBe(0);
    const out = path.join(root, 'build');
    const lfBuild = snapshot(out);
    for (const file of files) {
      fs.writeFileSync(path.join(dir, file), original[file].replace(/\n/g, '\r\n'));
    }
    expect(run(root).status).toBe(0);
    expect(snapshot(out)).toEqual(lfBuild);
    expect(run(root, '--check').status).toBe(0);
    expect(snapshot(out)).toEqual(lfBuild);
    for (const file of files) {
      expect(fs.readFileSync(path.join(dir, file), 'utf8')).toBe(original[file].replace(/\n/g, '\r\n'));
    }
  });

  it('is deterministic, emits LF and makes --check leave the registry untouched', () => {
    const root = registry();
    fixture(root, 'demo');
    const out = path.join(root, 'build');
    expect(run(root, '--check').status).toBe(0);
    expect(fs.existsSync(out)).toBe(false);
    expect(run(root).status).toBe(0);
    const first = snapshot(out);
    expect(run(root).status).toBe(0);
    expect(snapshot(out)).toEqual(first);
    expect(run(root, '--check').status).toBe(0);
    expect(snapshot(out)).toEqual(first);
    for (const content of Object.values(first)) expect(Buffer.from(content, 'base64').toString()).not.toContain('\r');
  });

  it('refuses to build a truncated output even when validation is run separately', () => {
    const root = registry();
    fixture(root, 'broken', { stages: [{ id: 'one', output: 'a decision', 'with review date': null }] });
    const result = run(root);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/broken.*one.*with review date.*comma/);
    expect(fs.existsSync(path.join(root, 'build'))).toBe(false);
  });

  it('fails check on a missing required bundle file without creating output', () => {
    const root = registry(), dir = fixture(root, 'missing-source');
    fs.unlinkSync(path.join(dir, 'SOURCES.md'));
    const result = run(root, '--check');
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('SOURCES.md');
    expect(fs.existsSync(path.join(root, 'build'))).toBe(false);
  });
});
