import fs from 'node:fs';
import path from 'node:path';
const srcDir = path.join(import.meta.dirname, '..', 'src', 'renderer');
const destDir = path.join(import.meta.dirname, '..', 'dist', 'renderer');
fs.mkdirSync(destDir, { recursive: true });
for (const f of ['index.html', 'styles.css']) {
  const src = path.join(srcDir, f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(destDir, f));
}
console.log('Renderer assets copied to dist/renderer/');