const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const ignored = new Set(['.git', 'node_modules', '.vercel']);
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.endsWith('.js')) files.push(full);
  }
}
walk(root);
for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
  process.stdout.write('✓ syntax ' + path.relative(root, file) + '\\n');
}
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const adapter = fs.readFileSync(path.join(root, 'pw-supabase.js'), 'utf8');
const ai = fs.readFileSync(path.join(root, 'api/ai.js'), 'utf8');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const contracts = [
  ['Gemini is the only configured AI provider', ai.includes('const GEMINI_API_KEY') && !/ANTHROPIC_API_KEY|callClaudeWebsite|CLAUDE_WEBSITE_SYSTEM|claude-fallback/.test(ai)],
  ['AI system prompt requests standard responsive sites only', ai.includes('reliable standard website') && ai.includes('do not create 3D scenes') && ai.includes('ordinary browser scrolling')],
  ['server sanitizer sets standard animation flags', ai.includes('animation: { level: "standard", scroll: false, floatingImages: false, threeD: false, animatedText: true }')],
  ['server removes 3D and legacy garage blocks', ai.includes('block.type !== "threeD" && block.type !== "garage3D"')],
  ['subpages are independently sanitized', ai.includes('out.pages = (Array.isArray(site.pages)') && ai.includes('blocks: pageBlocks')],
  ['client removes 3D from existing saved projects', app.includes("b.type!=='threeD'&&b.type!=='garage3D'") && app.includes('function fixP(value)')],
  ['client forces standard animation flags', app.includes("level:'standard',scroll:false,floatingImages:false,threeD:false,animatedText:true")],
  ['client standard invariant is applied after generation and edits', app.includes('function enforceStandardSiteInvariants(site)') && app.includes('enforceStandardSiteInvariants(site)') && app.includes('enforceStandardSiteInvariants(r.site)')],
  ['renderer defaults to standard browser scrolling', app.includes("const animLevel='standard';")],
  ['no old forced immersive invariant remains', !app.includes('enforceImmersiveInvariants(')],
  ['stable UUID validator', adapter.includes('const isUuid = v => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test')],
  ['local/cloud project reconciliation', adapter.includes('cloudProjectsById')],
  ['generated project opens without waiting for cloud sync', app.includes('const cloudSave=Projects.save([p,...Projects.all()])') && app.includes('Promise.resolve(cloudSave)') && app.includes("S.busy=false;S.view='builder'")],
  ['AI editor renders response before cloud flush completes', app.includes("S.busy=false;S.chatStatus='';render();") && app.includes("Promise.resolve().then(()=>window.PWDB.flush())")],
  ['optional Openverse image searches have a hard timeout', app.includes('setTimeout(()=>controller.abort(),6500)') && app.includes('finally{clearTimeout(timer);}')],
  ['visible visual section editor remains available', app.includes('pw-section-editor')],
  ['Studio design, media and history panels remain available', ['themePanel','mediaPanel','historyPanel'].every(x => app.includes(x))],
  ['Supabase Storage uploads remain available', adapter.includes("storage.from('primewebs-media').upload") && app.includes('data-media-upload')],
  ['Supabase browser SDK is pinned to one exact v2 release', index.includes('@2.119.2/dist/umd/supabase.min.js') && app.includes('@2.119.2/dist/umd/supabase.min.js') && !index.includes('@supabase/supabase-js@2/dist') && !app.includes('@supabase/supabase-js@2/dist')],
  ['Storage migration remains tracked', fs.existsSync(path.join(root, 'supabase/migrations/20261126230521_create_primewebs_media_bucket.sql'))],
  ['unused local demo website generator remains removed', !app.includes('DemoAI') && !app.includes('smartSite') && !app.includes('const mk=') && !app.includes('const STYLES=')],
  ['Supabase server-side session verification has a hard timeout', ai.includes('signal: AbortSignal.timeout(5000)')],
  ['AI browser requests have bounded deadline and auth refresh', app.includes('const deadline=Date.now()+58000') && app.includes('signal:controller.signal') && app.includes('Math.min(8000,remaining)')],
  ['Gemini has a bounded timeout and explicit output limit', ai.includes('AbortSignal.timeout(25000)') && ai.includes('maxOutputTokens: 8192')],
  ['old generated 3D scenes are not restored by project migration', !app.includes("blocks.some(b=>b&&b.type==='garage3D')") && !app.includes("blocks.filter(b=>!b||b.type!=='garage3D')")]
];
let failed = false;
for (const [name, ok] of contracts) {
  process.stdout.write((ok ? '✓ ' : '✗ ') + name + '\\n');
  if (!ok) failed = true;
}
if (failed) process.exitCode = 1;
else process.stdout.write('All standard-builder source checks passed.\\n');
