import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { registryRoot } from './lib/walk.mjs';
import { listPublishableSpecs, renderSkill, renderPlugin } from './lib/skills.mjs';

const root = registryRoot();
const check = process.argv.includes('--check');

function bundle(spec) {
  const prefix = `skills/${spec.fm.id}/`;
  const files = {
    '.claude-plugin/plugin.json': JSON.stringify(renderPlugin(spec), null, 2) + '\n',
    [prefix + 'SKILL.md']: renderSkill(spec),
    [prefix + 'method.md']: spec.raw,
  };
  for (const file of ['SOURCES.md', 'LICENSE', 'NOTICE']) {
    const source = path.join(spec.dir, file);
    if (file !== 'SOURCES.md' && !fs.existsSync(source)) continue;
    if (!fs.existsSync(source) || !fs.lstatSync(source).isFile()) {
      throw new Error(`${spec.fm.id}: ${file} must exist as a regular file`);
    }
    files[prefix + file] = fs.readFileSync(source, 'utf8');
  }
  return { name: `ofl-${spec.fm.id}`, files };
}

let temporary;
try {
  // Prepare all bundles before replacing any previous generated output.
  const supported = listPublishableSpecs().filter((spec) => {
    if (!spec.fm.stages.some((stage) => Object.hasOwn(stage, 'uses'))) return true;
    console.warn(`excluding ${spec.fm.id}: composition (uses:) is not supported yet`);
    return false;
  });
  const plugins = supported.map(bundle);
  let output;
  if (check) {
    temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'ofl-method-skills-'));
    output = temporary;
  } else {
    output = path.join(root, 'build', 'method-skills');
    for (const dir of [path.join(root, 'build'), output]) {
      if (fs.existsSync(dir) && fs.lstatSync(dir).isSymbolicLink()) {
        throw new Error(`refusing to replace generated output through a symlink: ${dir}`);
      }
    }
    fs.rmSync(output, { recursive: true, force: true });
  }
  for (const plugin of plugins) {
    for (const [name, content] of Object.entries(plugin.files)) {
      const file = path.join(output, 'plugins', plugin.name, name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      // Keep source text intact apart from checkout-dependent line endings.
      fs.writeFileSync(file, content.replace(/\r\n?/g, '\n'));
    }
  }
  console.log(`${check ? 'checked' : 'generated'} ${plugins.length} method plugins${check ? ' (temporary build; repository output unchanged)' : ' in build/method-skills/plugins/'}`);
} catch (error) {
  console.error(`cannot generate method skills: ${error.message}`);
  process.exitCode = 1;
} finally {
  if (temporary) fs.rmSync(temporary, { recursive: true, force: true });
}
