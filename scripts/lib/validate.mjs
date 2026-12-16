import { KNOWN_LICENSES, ATTRIBUTION_LICENSES } from './licenses.mjs';
import { parseRef } from './composition.mjs';
import { validateSourceRights } from './rights.mjs';

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$/;
const STATUSES = new Set(['draft', 'tested', 'stable']);
const ARTIFACTS = new Set(['chain', 'single']);

// In a YAML flow mapping, an unquoted comma can turn prose into a null-valued key.
export function stageFieldErrors(stage) {
  return Object.keys(stage).filter((key) => stage[key] === null).map((key) =>
    `stage "${stage.id}" has a field with no value ("${key}"). Quote inline text containing commas or omit unused fields.`,
  );
}

// Pure format-correctness check. fs work is done by the caller and passed via ctx:
//   ctx = { dirName, evalsPresent: bool, presentEvalStages: Set<string> }
// Cross-method id uniqueness is the caller's job (it sees all specs).
export function validateSpec(fm, bodyStageIds, ctx) {
  const errors = [];
  const warnings = [];

  for (const f of ['id', 'title', 'version', 'status', 'summary', 'license']) {
    if (typeof fm[f] !== 'string' || fm[f].trim() === '') {
      errors.push(`missing or empty required field: ${f}`);
    }
  }

  if ('when_to_use' in fm && (typeof fm.when_to_use !== 'string' || fm.when_to_use.trim() === '')) {
    errors.push('when_to_use, if present, must be a non-empty string');
  }

  const artifact = fm.runtime && fm.runtime.artifact;
  if (typeof artifact !== 'string' || artifact.trim() === '') {
    errors.push('missing required field: runtime.artifact');
  } else if (!ARTIFACTS.has(artifact)) {
    errors.push(`runtime.artifact must be chain|single (got "${artifact}")`);
  }

  if (typeof fm.id === 'string') {
    if (!KEBAB.test(fm.id)) errors.push(`id must be kebab-case (got "${fm.id}")`);
    if (ctx.dirName && fm.id !== ctx.dirName) {
      errors.push(`id "${fm.id}" must equal folder name "${ctx.dirName}"`);
    }
  }

  if (typeof fm.version === 'string' && !SEMVER.test(fm.version)) {
    errors.push(`version must be semver (got "${fm.version}")`);
  }
  if (typeof fm.status === 'string' && !STATUSES.has(fm.status)) {
    errors.push(`status must be draft|tested|stable (got "${fm.status}")`);
  }
  if (typeof fm.license === 'string' && !KNOWN_LICENSES.has(fm.license)) {
    errors.push(`license "${fm.license}" is not a recognized identifier`);
  }

  const needsAttr =
    (typeof fm.license === 'string' && ATTRIBUTION_LICENSES.has(fm.license)) || fm.source_method != null;
  if (needsAttr && (typeof fm.attribution !== 'string' || fm.attribution.trim() === '')) {
    errors.push('attribution is required when the licence requires it or source_method is set');
  }

  if (!Array.isArray(fm.stages) || fm.stages.length === 0) {
    errors.push('stages must be a non-empty array');
  } else {
    const seen = new Set();
    fm.stages.forEach((s, i) => {
      const sid = s && s.id;
      if (typeof sid !== 'string' || sid.trim() === '') {
        errors.push(`stages[${i}] missing id`);
        return;
      }
      if (!KEBAB.test(sid)) errors.push(`stage id must be kebab-case (got "${sid}")`);
      errors.push(...stageFieldErrors(s));
      if (seen.has(sid)) errors.push(`duplicate stage id: ${sid}`);
      seen.add(sid);
      if (!bodyStageIds.includes(sid)) {
        errors.push(`stage "${sid}" has no matching "## Stage: ${sid}" body section`);
      }
    });
    for (const bid of bodyStageIds) {
      if (!seen.has(bid)) errors.push(`body section "## Stage: ${bid}" has no matching frontmatter stage`);
    }

    // individual_memory: optional boolean. A stage with memory on carries each
    // participant's own earlier answers forward, so no earlier stage may still
    // promise its output is "not carried" (FORMAT.md, context_mode section).
    fm.stages.forEach((s, i) => {
      if (!s || !('individual_memory' in s)) return;
      if (typeof s.individual_memory !== 'boolean') {
        errors.push(`stage "${s.id ?? i}" individual_memory must be true or false`);
        return;
      }
      if (!s.individual_memory) return;
      if ('uses' in s) {
        errors.push(
          `stage "${s.id ?? i}" uses a building block, so it cannot set individual_memory; ` +
            `set it on the block's own stage instead`,
        );
      }
      for (const earlier of fm.stages.slice(0, i)) {
        if (earlier && typeof earlier.output === 'string' && /not carried/i.test(earlier.output)) {
          errors.push(
            `stage "${s.id}" sets individual_memory, but earlier stage "${earlier.id}" says its output is not carried; ` +
              `say it is carried into the participant's own later stages instead`,
          );
        }
      }
    });
  }

  errors.push(...validateSourceRights(fm.source_rights).errors);
  if (fm.source_rights === undefined && fm.source_method != null) {
    warnings.push('source_method is set but source_rights is missing (see FORMAT.md, Source rights)');
  }

  if ('hold' in fm && (typeof fm.hold !== 'string' || fm.hold.trim() === '')) {
    errors.push('hold, if present, must be a non-empty string');
  }
  if ('tags' in fm && (!Array.isArray(fm.tags) || !fm.tags.every((t) => typeof t === 'string'))) {
    errors.push('tags, if present, must be an array of strings');
  }

  if (fm.evals != null) {
    if (!ctx.evalsPresent) {
      errors.push('evals declared but the evals/ folder is missing');
    } else if (Array.isArray(fm.stages)) {
      for (const s of fm.stages) {
        if (s && typeof s.id === 'string' && !ctx.presentEvalStages.has(s.id)) {
          warnings.push(`no eval for stage "${s.id}" (evals/${s.id}.yaml)`);
        }
      }
    }
  }

  // composition: spec-level `composes` + stage-level `uses`. Format only here
  // (each ref well-formed, no self-reference, no duplicates, every `uses` is
  // listed in `composes`). Existence + cycles are a cross-spec check, in
  // composition.validateComposition.
  const composedIds = new Set();
  if ('composes' in fm) {
    if (!Array.isArray(fm.composes)) {
      errors.push('composes, if present, must be an array of spec references');
    } else {
      for (const ref of fm.composes) {
        const parsed = parseRef(ref);
        if (!parsed) {
          errors.push(`composes entry "${ref}" is not a valid spec reference (id or id@version)`);
          continue;
        }
        if (parsed.id === fm.id) errors.push(`a spec cannot compose itself ("${ref}")`);
        if (composedIds.has(parsed.id)) errors.push(`duplicate composes entry for "${parsed.id}"`);
        composedIds.add(parsed.id);
      }
    }
  }
  if (Array.isArray(fm.stages)) {
    fm.stages.forEach((s, i) => {
      if (!s || !('uses' in s)) return;
      const parsed = parseRef(s.uses);
      if (!parsed) {
        errors.push(`stages[${i}].uses "${s.uses}" is not a valid spec reference`);
      } else if (!composedIds.has(parsed.id)) {
        errors.push(`stage "${s.id ?? i}" uses "${parsed.id}", which is not listed in composes`);
      }
    });
  }

  return { errors, warnings };
}
