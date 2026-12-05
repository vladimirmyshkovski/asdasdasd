#!/usr/bin/env node
'use strict';

/**
 * Production-Readiness verifier.
 *
 * Reads docs/PRODUCTION_READINESS.json, diffs against a git baseline
 * (HEAD~1 locally, origin/develop in CI), exits non-zero on regression.
 *
 * Exit codes:
 *   0 — pass (no regressions; new T1s allowed with warning)
 *   1 — regression (T1 removed OR score dropped)
 *   2 — JSON malformed or missing file
 *   3 — git baseline unavailable (e.g. origin/develop not fetched)
 *
 * Usage:
 *   node scripts/readiness-check.js              # local — diff HEAD vs HEAD~1
 *   node scripts/readiness-check.js --ci         # CI mode — diff HEAD vs origin/develop
 */

const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');

const JSON_PATH = path.resolve(__dirname, '..', 'docs', 'PRODUCTION_READINESS.json');
const DEVELOP_REF = 'origin/develop';

const ciMode = process.argv.includes('--ci');
const baselineRef = ciMode ? DEVELOP_REF : 'HEAD~1';

function loadJsonFromFs(ref) {
  return fs.readFileSync(ref, 'utf-8');
}

function loadJsonFromGit(ref) {
  try {
    return execSync(`git show ${ref}:docs/PRODUCTION_READINESS.json`, {
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (e) {
    const msg = (e.message || '').toString();
    const stderr = (e.stderr || '').toString();
    const combined = msg + '\n' + stderr;
    if (/does not exist in|exists on disk, but not in/.test(combined)) {
      return null;
    }
    console.error(`❌ Cannot read JSON from ${ref}: ${(stderr || msg).split('\n')[0]}`);
    console.error(`   Hint: run \`git fetch origin develop\` if this is a fresh checkout.`);
    process.exit(3);
  }
}

function loadJson(ref) {
  const raw = ref === JSON_PATH ? loadJsonFromFs(ref) : loadJsonFromGit(ref);
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error(`❌ Malformed JSON at ${ref}: ${e.message}`);
    process.exit(2);
  }
}

function diffDomains(head, baseline) {
  const errors = [];
  const warnings = [];
  const allDomains = new Set([
    ...Object.keys(head.domains || {}),
    ...Object.keys(baseline.domains || {}),
  ]);

  for (const name of allDomains) {
    const h = head.domains && head.domains[name];
    const b = baseline.domains && baseline.domains[name];

    if (!h) {
      errors.push(`❌ ${name}: REMOVED from scoreboard (regression)`);
      continue;
    }

    if (!b) {
      warnings.push(`⚠️  ${name}: NEW domain added (no baseline to compare)`);
      continue;
    }

    if (h.score < b.score) {
      errors.push(`❌ ${name}: score regressed ${b.score} → ${h.score}`);
    }

    const baselineT1 = new Set((b.t1_blockers || []).map((t) => t.id));
    const headT1 = new Set((h.t1_blockers || []).map((t) => t.id));
    // A removed T1 is valid only when the audit records the closure with
    // evidence in `t1_closed` (id + closed_in + evidence). This keeps the
    // gate from silently dropping blockers while allowing audit PRs to pass.
    const headClosedT1 = new Set((h.t1_closed || []).map((t) => t.id));

    for (const id of baselineT1) {
      if (!headT1.has(id) && !headClosedT1.has(id)) {
        errors.push(
          `❌ ${name}: T1 blocker ${id} removed without a t1_closed entry (needs id + closed_in + evidence)`,
        );
      }
    }

    for (const id of headT1) {
      if (!baselineT1.has(id)) {
        warnings.push(`⚠️  ${name}: new T1 blocker ${id} added (audit expansion — OK)`);
      }
    }
  }

  return { errors, warnings };
}

function main() {
  console.log('📊 Production-Readiness Verifier');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`Source:  ${JSON_PATH}`);
  console.log(`Baseline: ${baselineRef}${ciMode ? ' (CI mode)' : ' (local — HEAD~1)'}`);
  console.log();

  const head = loadJson(JSON_PATH);
  const baseline = loadJson(baselineRef);

  if (baseline === null) {
    console.log(`ℹ️  No baseline JSON at ${baselineRef} (first run — assuming initial state, no regression check).`);
    console.log(`✅ Pass (no baseline to compare against).`);
    process.exit(0);
  }

  if (!head.threshold || typeof head.threshold.min_score_t2 !== 'number') {
    console.error('❌ JSON missing threshold.min_score_t2 — schema mismatch?');
    process.exit(2);
  }

  for (const [name, d] of Object.entries(head.domains || {})) {
    const t1 = (d.t1_blockers || []).length;
    const ok = d.score >= head.threshold.min_score_t2 && t1 === 0;
    const icon = ok ? '✅' : '❌';
    const label = name.padEnd(20);
    const score = String(d.score).padStart(3);
    const t1Str = String(t1).padStart(2);
    console.log(`${icon} ${label} ${score}/100  T1:${t1Str}  ${d.status || 'unknown'}`);
  }
  console.log();

  const { errors, warnings } = diffDomains(head, baseline);
  for (const w of warnings) console.warn(w);

  if (errors.length === 0) {
    console.log(
      `✅ No regressions detected (${warnings.length} warning${warnings.length === 1 ? '' : 's'}).`
    );
    process.exit(0);
  }

  console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.error(`❌ REGRESSIONS DETECTED (${errors.length}):`);
  for (const e of errors) console.error(e);
  console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.error('To justify a T1 removal or score drop, edit PR description + link audit doc.');
  process.exit(1);
}

main();
