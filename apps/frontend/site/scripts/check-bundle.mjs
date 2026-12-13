import { readFileSync, readdirSync, statSync } from 'node:fs';

// Analytics/RUM chunks are loaded after idle, so they get a larger allowance.
const lazyPrefixes = ['posthog', 'observability'];
const initialBudget = 60 * 1024;
const lazyBudget = 350 * 1024;

const dir = new URL('../dist/client/_astro/', import.meta.url);
const files = readdirSync(dir).filter((file) => file.endsWith('.js'));

let failed = false;
for (const file of files) {
  const size = statSync(new URL(file, dir)).size;
  const lazy = lazyPrefixes.some((prefix) => file.startsWith(prefix));
  const budget = lazy ? lazyBudget : initialBudget;
  if (size > budget) {
    failed = true;
    console.error(`✗ ${file}: ${(size / 1024).toFixed(1)} kB > ${(budget / 1024).toFixed(0)} kB`);
  }
}

// The site once shipped without its Tailwind entry: every class in the
// markup was inert and no gate noticed. Require a real compiled stylesheet.
const cssFiles = readdirSync(dir).filter((file) => file.endsWith('.css'));
const cssOk = cssFiles.some((file) =>
  readFileSync(new URL(file, dir), 'utf8').includes('--rounded-btn'),
);
if (!cssOk) {
  failed = true;
  console.error('✗ no compiled Tailwind/DaisyUI stylesheet in dist/client/_astro');
}

if (failed) process.exit(1);
console.log(
  `✓ bundle budget ok (${files.length} js chunks, ${cssFiles.length} css)`,
);
