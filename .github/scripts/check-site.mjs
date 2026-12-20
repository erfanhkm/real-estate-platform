// check-site.mjs — CI port of the portal Maintenance suite's page checks
// (advisor-api POST /api/admin/maintenance, checks 1-11): every public page
// must carry a <title>, a meta description, a canonical link and exactly
// one <h1>. Also syntax-checks every shipped .js bundle with the same
// parser `node --check` uses. Fails the run on any violation.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const root = process.cwd();
const files = readdirSync(root).filter(f => f.endsWith('.html') && f !== '404.html'); // 404 carries no canonical by design
let bad = 0;
for (const f of files.sort()) {
  const html = readFileSync(f, 'utf8');
  const kb = Math.round(statSync(f).size / 1024);
  const problems = [];
  if (!/<title>[^<]{3,}<\/title>/i.test(html)) problems.push('missing <title>');
  if (!/<meta[^>]+name=["']description["'][^>]+content=["'][^"']{10,}["']/i.test(html)) problems.push('missing meta description');
  if (!/<link[^>]+rel=["']canonical["']/i.test(html)) problems.push('missing canonical');
  const h1 = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1 !== 1) problems.push(`h1 count = ${h1} (want 1)`);
  if (problems.length) { bad++; console.log(`FAIL ${f} (${kb} KB): ${problems.join('; ')}`); }
}
console.log(`pages checked: ${files.length}, failures: ${bad}`);
const js = readdirSync(root).filter(f => f.endsWith('.js'));
let jsbad = 0;
for (const f of js.sort()) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch { jsbad++; console.log(`FAIL JS syntax: ${f}`); }
}
console.log(`js files checked: ${js.length}, failures: ${jsbad}`);
if (bad || jsbad) process.exit(1);
console.log('SITE CHECKS PASSED');
