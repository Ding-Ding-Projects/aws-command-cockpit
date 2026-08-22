import fs from 'node:fs';
import path from 'node:path';

const distDir = path.join(import.meta.dirname, '..', 'dist');
const rendererDir = path.join(distDir, 'renderer');

const schema = fs.readFileSync(path.join(distDir, 'shared', 'aws-command-schema.js'), 'utf8');
const types = fs.readFileSync(path.join(distDir, 'shared', 'types.js'), 'utf8');
const renderer = fs.readFileSync(path.join(rendererDir, '..', '..', 'dist', 'renderer', 'renderer.js'), 'utf8');

// More aggressive CJS stripping
function clean(code) {
  let result = code;
  // Remove all require() calls for shared modules
  result = result.replace(/(?:const|var|let)\s+\w+\s*=\s*require\([^)]*\);?\s*/g, '');
  // Remove "use strict" 
  result = result.replace(/"use strict";/g, '');
  // Remove Object.defineProperty(exports...)
  result = result.replace(/Object\.defineProperty\(exports[^)]*\)[^;]*;/g, '');
  // Replace exports.X = with var X =
  result = result.replace(/^exports\.(\w+)\s*=/gm, 'var $1 =');
  // Also handle chained: var AWS_COMMAND_SPECS = exports.AWS_SERVICE_CATEGORIES = [
  result = result.replace(/var (\w+) = exports\.(\w+) = /g, 'var $1 = ');
  // Remove any remaining standalone exports references
  result = result.replace(/^exports\.\w+\s*=\s*\w+;\s*$/gm, '');
  return result.trim();
}

// Re-read the original renderer from tsc output (not our previous bundle attempt)
// Actually just re-run tsc first, then bundle
const bundledCode = [
  '// Browser-bundled AWS Command Cockpit renderer',
  clean(types),
  clean(schema),
  clean(renderer),
].join('\n\n');

fs.writeFileSync(path.join(rendererDir, 'renderer.js'), bundledCode);
console.log('Browser bundle written:', bundledCode.length, 'bytes');