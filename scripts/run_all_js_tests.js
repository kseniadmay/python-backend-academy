const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');
const testDir = path.join(rootDir, 'tests');
const files = fs
  .readdirSync(testDir)
  .filter((f) => f.endsWith('.js') && f.startsWith('test_') && f !== 'test_helpers.js')
  .sort();

const suites = [...files.map((f) => path.join(testDir, f)), path.join(testDir, 'unit', 'run_unit_tests.mjs')];

let failures = 0;
for (const suitePath of suites) {
  const label = path.relative(rootDir, suitePath);
  console.log(`Running ${label}...`);
  const res = spawnSync(process.execPath, [suitePath], {
    cwd: rootDir,
    encoding: 'utf-8',
    stdio: 'pipe',
  });
  if (res.status === 0) {
    console.log(`  PASS: ${label}`);
  } else {
    failures += 1;
    const tail = `${res.stderr || ''}\n${res.stdout || ''}`.trim().slice(-400);
    console.error(`  FAIL: ${label} (exit=${res.status})\n${tail}`);
  }
}

if (failures > 0) {
  console.error(`\nTotal failed JS test suites: ${failures}`);
  process.exit(1);
}
console.log(`\nAll ${suites.length} JS test suites passed.`);
