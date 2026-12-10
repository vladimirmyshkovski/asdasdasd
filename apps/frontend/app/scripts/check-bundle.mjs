import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

// Analytics/RUM chunks load after idle, so they get a larger allowance.
const lazyPrefixes = ['posthog', 'observability'];
const initialBudget = 40 * 1024;
const lazyBudget = 100 * 1024;

const dir = new URL('../dist/client/_astro/', import.meta.url);
const files = readdirSync(dir).filter((file) => file.endsWith('.js'));

let failed = false;
for (const file of files) {
  const source = readFileSync(new URL(file, dir));
  const size = gzipSync(source).length;
  // shortcut: posthog-js ships as dist/module.js, so its lazy chunk has no
  // useful name; detect it by content until the import is renamed.
  const lazy =
    lazyPrefixes.some((prefix) => file.startsWith(prefix)) ||
    source.includes('posthog');
  const budget = lazy ? lazyBudget : initialBudget;
  if (size > budget) {
    failed = true;
    console.error(
      `✗ ${file}: ${(size / 1024).toFixed(1)} kB gzip > ${(budget / 1024).toFixed(0)} kB`,
    );
  }
}

if (failed) process.exit(1);
console.log(`✓ bundle budget ok (${files.length} js chunks)`);
