/* Create a zip of the core Momm starter files */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(__dirname, 'momm-starter.zip');

const include = [
  'styles/momm.css',
  'scripts/nav.js',
  'assets/images/favicon.svg',
  'README.md',
  'CHANGELOG.md',
  'LICENSE',
  'serve.js'
];

function walk(dir) {
  let files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files = files.concat(walk(full));
    else files.push(full);
  }
  return files;
}

// Use JSZip if available, otherwise just log the file list.
try {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  for (const file of include) {
    const full = path.join(__dirname, file);
    if (!fs.existsSync(full)) continue;
    if (fs.statSync(full).isDirectory()) {
      for (const f of walk(full)) {
        const relative = path.relative(__dirname, f).replace(/\\/g, '/');
        zip.file(relative, fs.readFileSync(f));
      }
    } else {
      zip.file(file.replace(/\\/g, '/'), fs.readFileSync(full));
    }
  }
  const buffer = await zip.generateAsync({ type: 'nodebuffer' });
  fs.writeFileSync(output, buffer);
  console.log(`Created ${output} (${(buffer.length / 1024).toFixed(1)} KB)`);
} catch (err) {
  console.log('Could not create zip automatically. Install jszip (`npm install jszip`) and run again.');
  console.log('Files that would be included:');
  for (const file of include) {
    const full = path.join(__dirname, file);
    console.log(fs.existsSync(full) ? `  ✓ ${file}` : `  ✗ ${file} (missing)`);
  }
}
