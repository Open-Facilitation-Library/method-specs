import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { parseFrontmatter } from './parseFrontmatter.mjs';
import { publishGuard } from './publishGuard.mjs';
import { stageFieldErrors } from './validate.mjs';
import { listMethodDirs, registryRoot } from './walk.mjs';

const specUrl = (id) => `https://github.com/Open-Facilitation-Library/method-specs/tree/main/methods/${id}`;

export function listPublishableSpecs(methodsRoot = path.join(registryRoot(), 'methods')) {
  const specs = [];
  for (const method of listMethodDirs(methodsRoot)) {
    if (!fs.lstatSync(method.mdPath).isFile()) throw new Error(`${method.dirName}: method.md must be a regular file`);
    const raw = fs.readFileSync(method.mdPath, 'utf8');
    let fm;
    try { fm = parseFrontmatter(raw).frontmatter; }
    catch (error) { throw new Error(`${method.dirName}: ${error.message}`); }
    if (publishGuard(fm).errors.length) continue;
    if (fm.id !== method.dirName || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fm.id)) {
      throw new Error(`${method.dirName}: spec id must match its method directory and use lowercase hyphenated words`);
    }
    specs.push({ ...method, fm, raw });
  }
  return specs;
}

export function evalCoverage(spec) {
  return spec.fm.stages.filter((stage) => {
    const file = path.join(spec.dir, 'evals', stage.id + '.yaml');
    return fs.existsSync(file) && fs.lstatSync(file).isFile();
  }).map((stage) => stage.id);
}

export function renderSkill(spec) {
  const { fm } = spec;
  if (fm.stages?.some((stage) => stage && Object.hasOwn(stage, 'uses'))) {
    throw new Error(`${fm.id}: composition (uses:) is not supported yet`);
  }
  const useCase = fm.when_to_use
    ? `Use when ${fm.when_to_use.trim()}`
    : `Use when someone asks for ${fm.title}.`;
  const description = `Run or adapt ${fm.title}: ${fm.summary} ${useCase} Can guide the method in this chat or install it as a Harmonica session.`;
  if (description.length >= 1024) throw new Error(`${fm.id}: skill description must be under 1,024 characters`);
  const frontmatter = yaml.dump({ name: fm.id, description }, { lineWidth: -1, noRefs: true });
  const contexts = {
    none: 'No prior-stage summary is carried into this stage.',
    previous_summary: "Carry in the previous stage's summary.",
    all_summaries: 'Carry in summaries from all earlier stages.',
  };
  const stages = fm.stages.map((stage) => {
    const errors = stageFieldErrors(stage);
    if (errors.length) throw new Error(`${fm.id}: ${errors.join(' ')}`);
    const context = stage.context_mode === undefined
      ? 'No per-stage summary handoff is declared in the frontmatter; follow the bundled protocol for the context this stage needs.'
      : contexts[stage.context_mode];
    if (!context) throw new Error(`${fm.id}/${stage.id}: unsupported context_mode "${stage.context_mode}"`);
    const roles = (stage.roles || (fm.roles || []).map((role) => role.slug)).map((slug) => {
      const role = (fm.roles || []).find((role) => role.slug === slug);
      return role?.label ? `${role.label} (\`${slug}\`)` : slug;
    }).join(', ');
    const rolesText = stage.roles ? `Roles: ${roles}.`
      : `Spec roles: ${roles || 'not declared'}. Stage-specific assignments are described in the bundled protocol.`;
    const memory = stage.individual_memory
      ? " Also carry each participant's own earlier answers for that participant only." : '';
    const output = stage.output ?? 'not declared in the frontmatter; follow the bundled stage protocol for its intended result';
    return `### ${stage.title ?? stage.id}

${rolesText} Produces: ${output}.

${context}${memory}

Before running this stage, read its \`## Stage: ${stage.id}\` section in the bundled [method.md](method.md) for the facilitation prompt.`;
  }).join('\n\n');
  const coverage = evalCoverage(spec);
  const conditions = [];
  if (fm.license.includes('-SA-')) conditions.push('Anything adapted from this spec must be shared under the same licence.');
  if (fm.license.startsWith('CC-BY-NC-')) conditions.push('This spec and anything adapted from it may not be used commercially.');
  for (const file of ['LICENSE', 'NOTICE']) {
    if (fs.existsSync(path.join(spec.dir, file))) conditions.push(`Keep the bundled [\`${file}\`](${file}) with the method.`);
  }
  const attribution = typeof fm.attribution === 'string' && fm.attribution.trim()
    ? fm.attribution.replace(/\r\n/g, '\n').split('\n').map((line) => '> ' + line).join('\n')
    : 'No attribution is declared in this spec.';
  return `---
${frontmatter}---

## What this is

${fm.title}. ${fm.summary}

Source method: ${fm.source_method || 'No originating method declared in the spec.'}

Before beginning, tell the person the status and eval coverage below.

This is a ${fm.status} method spec (\`status: ${fm.status}\`). Evals cover these stages: ${coverage.length ? coverage.join(', ') : 'none'}. An adaptation of it is untested unless its evals say otherwise.

## Run or adapt it in this chat

${stages}

Adapting a stage changes what its evals measured. Read the bundled protocol rather than inventing or substituting stage prompts.

## Install it on Harmonica

Use the Harmonica MCP tool \`install_method_spec\` with the full text of the bundled \`method.md\` as \`method_md\`.

1. Call it with \`dry_run: true\` first and show the person the preview.
2. Install only after the person confirms. Leave \`is_public\` at its default (private).

Chain templates need a paid Harmonica account. If the tool isn't available, say the Harmonica connector is needed, and stop the installation. Don't call any other route.

## Licence and attribution

Licence: \`${fm.license}\`. Give the person this licence and attribution when introducing the method or sharing an adaptation:

${attribution}

${conditions.join('\n\n')}${conditions.length ? '\n\n' : ''}[Source spec and provenance](${specUrl(fm.id)}); the bundled [SOURCES.md](SOURCES.md) records the sources.
`;
}

export function renderPlugin(spec) {
  const { fm } = spec;
  return {
    name: `ofl-${fm.id}`, version: fm.version, description: fm.summary, license: fm.license,
    author: { name: 'Open Facilitation Library', url: 'https://openfac.org' },
    homepage: specUrl(fm.id),
  };
}
