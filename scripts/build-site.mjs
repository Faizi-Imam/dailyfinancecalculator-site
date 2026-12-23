#!/usr/bin/env node
/**
 * Orchestrator: runs every idempotent injector in the right order.
 * Usage: node scripts/build-site.mjs
 *
 * Each sub-script is self-idempotent via sentinel markers, so this can be
 * re-run safely as many times as you like without producing duplicates.
 */
import { spawnSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const run = (f) => {
  const r = spawnSync(process.execPath, [resolve(HERE, f)], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status || 1);
};

run('inject-head.mjs');
run('inject-faq.mjs');
run('inject-breadcrumbs.mjs');
run('inject-author-byline.mjs');
console.log('\n✓ All build steps complete.');
