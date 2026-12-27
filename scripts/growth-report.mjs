import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// --file would perform a D1 import. Use the query endpoint for read-only reports.
const sql = readFileSync(new URL('growth-report.sql', import.meta.url), 'utf8');
const results = JSON.parse(execFileSync('wrangler', [
  'd1', 'execute', 'shelldex-engagement', '--remote', '--json', '--command=' + sql,
], {encoding: 'utf8', maxBuffer: 4_000_000}));
if (results.length !== 3 || results.some(r => !r.success)) throw Error('Incomplete D1 report');
const [span, pages, targets] = results;
console.log('Shelldex interaction counts · 14 complete UTC days · per page load');
console.table(span.results);
if (span.results[0].window_start <= '2026-12-27') {
  console.log('Partial coverage. Counts begin Dec 28 UTC. The first full 14-day report is available Jan 11 UTC.');
}
if (!pages.results.length) console.log('No counts yet for completed days.');
else {
  console.table(pages.results);
  console.table(targets.results);
}
