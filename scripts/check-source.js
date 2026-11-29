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
  process.stdout.write('✓ ' + path.relative(root, file) + '\n');
}

const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const adapter = fs.readFileSync(path.join(root, 'pw-supabase.js'), 'utf8');
const ai = fs.readFileSync(path.join(root, 'api/ai.js'), 'utf8');
const images = fs.readFileSync(path.join(root, 'api/images.js'), 'utf8');
const ownerFunction = fs.readFileSync(path.join(root, 'supabase/functions/owner-session/index.ts'), 'utf8');
const supabaseConfig = fs.readFileSync(path.join(root, 'supabase/config.toml'), 'utf8');
const vercelConfig = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const { classifyBusinessJourney } = require(path.join(root, 'api/ai.js'));
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

const contracts = [
  ['generator has one homepage walkthrough and no subpage 3D contradiction', ai.includes('Subpages must contain ZERO threeD blocks') && !ai.includes('Every new homepage and every generated subpage') && ai.includes('pageBlocks = clean.blocks.filter(block => block.type !== "threeD")')],
  ['carpenter and woodworking businesses map to trade scenes, not automotive', classifyBusinessJourney('Build a homepage for a carpenter and woodworking workshop') === 'trade'],
  ['car repair businesses map to automotive scenes', classifyBusinessJourney('Build a website for a car repair garage') === 'automotive'],
  ['Spanish peluquería and barbería businesses map to barber scenes', classifyBusinessJourney('Peluquería y barbería en Málaga') === 'barber'],
  ['Spanish painter and plumber businesses map to trade scenes', classifyBusinessJourney('Pintor y fontanero') === 'trade'],
  ['Spanish restaurant and gym businesses map to their own scenes', classifyBusinessJourney('Restaurante') === 'restaurant' && classifyBusinessJourney('Gimnasio') === 'gym'],
  ['client scene variants recognize Spanish trade specialties', app.includes('pintor|pintura') && app.includes('fontanero|fontaner') && app.includes('electricista') && app.includes('carpintero') && app.includes('albañil')],
  ['homepage wording alone never maps an unrelated business to home scenes', classifyBusinessJourney('Build a homepage for a dog groomer') === 'generic'],
  ['property businesses still map to home scenes', classifyBusinessJourney('Build a website for a real estate agency') === 'home'],
  ['stable UUID validator', /\[89ab\]\[0-9a-f\]\{3\}-\[0-9a-f\]\{12\}/i.test(adapter)],
  ['local/cloud project reconciliation', adapter.includes('cloudProjectsById')],
  ['generated project opens without waiting for cloud sync', app.includes('const cloudSave=Projects.save([p,...Projects.all()])') && app.includes('Promise.resolve(cloudSave)') && app.includes("S.busy=false;S.view='builder'" )],
  ['AI editor renders its response before cloud flush completes', app.includes("S.busy=false;S.chatStatus='';render();") && app.includes("Promise.resolve().then(()=>window.PWDB.flush())")],
  ['optional Openverse image searches have a hard timeout', app.includes('setTimeout(()=>controller.abort(),6500)') && app.includes('finally{clearTimeout(timer);}')],
  ['visible visual section editor', app.includes('pw-section-editor')],
  ['walkthrough uses the built-in procedural 3D scene instead of external model upload', !app.includes('data-three-model') && app.includes('Eksterne GLB/GLTF-modeller bruges ikke')],
  ['Studio design/media/history panels', ['themePanel','mediaPanel','historyPanel'].every(x => app.includes(x))],
  ['service-card media management', app.includes("key:'itemImage'") && app.includes("d.mediaKey==='itemImage'")],
  ['Supabase Storage uploads', adapter.includes("storage.from('primewebs-media').upload") && app.includes('data-media-upload')],
  ['Supabase browser SDK is pinned to one exact v2 release', index.includes('@2.119.2/dist/umd/supabase.min.js') && app.includes('@2.119.2/dist/umd/supabase.min.js') && !index.includes('@supabase/supabase-js@2/dist') && !app.includes('@supabase/supabase-js@2/dist')],
  ['Storage migration tracked', fs.existsSync(path.join(root, 'supabase/migrations/20261126230521_create_primewebs_media_bucket.sql'))],
  ['no automatic gallery by default', app.includes('const needsGallery=explicitImageRequest||!!(gallery&&')],
  ['automotive keeps immersive scroll animation enabled', app.includes("level:'immersive',scroll:true,floatingImages:true,threeD:true,animatedText:true") && !app.includes("level:'none',scroll:false,floatingImages:false,threeD:false,animatedText:false")],
  ['scroll-driven 3D renderer', app.includes('data-pw-scroll3d') && app.includes('scrollJourney')],
  ['AI preserves scroll-driven 3D mode', ai.includes('scrollMode:true') && ai.includes('Subpages must contain ZERO threeD blocks')],
  ['Lenis smooth-scroll runtime with native fallback', app.includes('lenis@1.3.29') && app.includes('pw-native-scroll-fallback') && app.includes('syncTouch:false')],
  ['GSAP ScrollTrigger syncs scroll scenes', app.includes('gsap@3.15.0/ScrollTrigger') && app.includes('ScrollTrigger.update') && app.includes('pw-scroll3d')],
  ['scroll motion respects reduced-motion preference', app.includes("matchMedia('(prefers-reduced-motion: reduce)')") && app.includes('if(reduced||(!level&&!cinematic))return;')],
  ['3D-first generator rule is mandatory', ai.includes('CORE PRODUCT RULE — ONE IMMERSIVE 3D WALKTHROUGH') && ai.includes('exactly ONE continuous, scroll-driven Three.js walkthrough') && ai.includes('Subpages must contain ZERO threeD blocks')],
  ['sanitizer inserts one scroll-driven 3D scene when AI omits one', ai.includes('let firstThreeD = out.blocks.find') && ai.includes('if (!firstThreeD)') && ai.includes('journey: defaultJourney') && ai.includes('out.blocks.splice') && ai.includes('out.blocks = out.blocks.filter(block => block.type !== "threeD" || block === firstThreeD)')],
  ['immersive animation flags cannot be disabled by AI output', ai.includes('animation: { level: "immersive", scroll: true, floatingImages: true, threeD: true, animatedText: true }')],
  ['renderer always applies immersive motion, including garage sites', app.includes("const animLevel='immersive';")],
  ['scroll parallax targets content images across all pages', app.includes("main#pw-home img:not([data-no-parallax]),.pw-page-view img:not([data-no-parallax])")],
  ['3D shape library includes painters and lighting trades', ai.includes('"paint-roller", "paint-bucket", "work-lamp", "ceiling-lamp"')],
  ['industry-specific 3D model selection is mapped', ai.includes('const defaultJourney') && ai.includes('businessContext') && ai.includes('tøjshop|tøjbutik|modebutik') && ai.includes('"barber"') && ai.includes('"home"') && ai.includes('"clothing"') && ai.includes('"gym"') && ai.includes('"restaurant"') && ai.includes('"automotive"') && ai.includes('"trade"')],
  ['automotive enrichment never deletes galleries or image fields', !app.includes("site.blocks=site.blocks.filter(b=>b&&b.type!=='gallery')") && !app.includes("['image','images','imageAttribution','imageCreditUrl','imageAlt'].forEach(k=>delete q[k])")],
  ['immersive invariant guard exists and is applied after generation and edits', app.includes("function enforceImmersiveInvariants(site, promptContext='')") && app.includes('enforceImmersiveInvariants(site,promptText)') && app.includes("enforceImmersiveInvariants(r.site,[p.name,t].join(' '))")],
  ['industry walkthroughs include scroll-linked moving props', app.includes('let journeyMotionUpdate=null') && app.includes('journeyMotionUpdate(scrollTarget,frame)') && ['barber','clothing','gym','home','restaurant','automotive','trade'].every(x => app.includes("journey==='"+x+"'"))],
  ['reduced-motion users retain scroll-scrubbed walkthrough updates', app.includes('if(!reduced||journeyScene)raf=requestAnimationFrame(draw)')],
  ['original business prompt selects the correct 3D journey', app.includes('const context=[promptContext,site.meta.title') && app.includes('tøjshop|tøjbutik|modebutik') && app.includes('hussalg|boligsalg|ejendomsmægler') && app.includes('fitnesscenter|fitness centre')],
  ['distinct visual blueprint prevents generic template repetition', ai.includes('VISUAL ART DIRECTION') && ai.includes('The 3D walkthrough must feel integrated into the brand')],
  ['versioned production assets', ['app.js','pw-supabase.js','styles.css'].every(x => index.includes(x + '?v='))],
  ['Gemini is primary while Claude can generate when Gemini is unavailable', ai.includes('if (!GEMINI_API_KEY && !ANTHROPIC_API_KEY)') && ai.includes('websiteProvider = "claude-fallback"') && ai.includes('conversationProvider = websiteProvider') && ai.includes('Gemini is preferred when configured')],
  ['Claude fallback handles unavailable Gemini model endpoints but not invalid credentials', ai.includes('return !status || [400, 404, 408, 429, 500, 502, 503, 504].includes(status)') && !ai.includes('[401, 403, 404, 408')],
  ['3D walkthrough has one canonical client-side invariant pass per generate/edit flow', !app.includes('function ensureIndustry3D(') && !app.includes('enrichIndustryModels(') && app.includes('enforceImmersiveInvariants(site,promptText)') && app.includes("enforceImmersiveInvariants(r.site,[p.name,t].join(' '))")],
  ['Gemini timeout leaves time for Claude fallback inside the AI function budget', ai.includes('AbortSignal.timeout(20000)') && ai.includes('AbortSignal.timeout(23000)')],
  ['Supabase server-side session verification has a hard timeout before provider calls', ai.includes('signal: AbortSignal.timeout(4000)')],
  ['AI browser requests have a bounded total deadline and bounded auth refresh', app.includes('const deadline=Date.now()+58000') && app.includes('signal:controller.signal') && app.includes('Math.min(8000,remaining)') && app.includes('AI-generatoren brugte for lang tid')],
  ['unused local demo website generator and mock templates are removed', !app.includes('DemoAI') && !app.includes('smartSite') && !app.includes('const mk=') && !app.includes('const STYLES=')],
  ['Gemini concurrency limit falls through to the configured Claude fallback', ai.includes('activeGeminiRequests < MAX_GEMINI_CONCURRENCY') && ai.includes('else if (GEMINI_API_KEY)') && ai.includes('primaryError.status = 429') && ai.includes('websiteProvider = "claude-fallback"')],
  ['website provider metadata reports when Claude handled generation and chat', ai.includes('website: websiteProvider, conversation: conversationProvider') && !ai.includes('sceneDirector')],
  ['procedural walkthrough has no external GLB loader or public model proxy', !app.includes('GLTFLoader') && !app.includes('/api/models?asset=') && !app.includes('data-model-src') && !app.includes('data-three-model')],
  ['one global smooth-scroll controller is used', app.split('new Lenis(').length === 2 && app.includes('lenis.on(\'scroll\',ScrollTrigger.update)')],
  ['one shared walkthrough renderer supports all industry journeys', app.includes("const makeWalkthrough=()=>") && app.includes('const cameraWaypoints=journey===') && app.includes('sampleCameraPath(p,0)') && app.includes('sampleCameraPath(p,1)') && app.includes("journey==='barber'") && app.includes("journey==='home'") && app.includes("journey==='clothing'") && app.includes("journey==='gym'") && app.includes("journey==='restaurant'") && app.includes("journey==='automotive'")],
  ['legacy flat split-hero design instruction removed', !ai.includes('For every new website, use the supplied PRIME WEBS visual reference')],
  ['3D-only contract governs website generation and chat rebuild requests', ai.includes('CORE PRODUCT RULE — ONE IMMERSIVE 3D WALKTHROUGH') && ai.includes('Subpages must contain ZERO threeD blocks')],
  ['sanitizer defaults unknown 3D shapes to walkthrough', ai.includes(' ? b.shape : "walkthrough"')],
  ['editor cannot add decorative standalone 3D blocks', app.includes("const addTypes=['features','services','about','steps','faq','cta','gallery','booking','pricing','team','reviews','map'];")],
  ['3D editor only exposes the walkthrough mode', app.includes('Scrollstyret 3D-gennemgang') && !app.includes('3D-kugle') && !app.includes('3D-ring')],
  ['house walkthrough opens a hinged cutaway roof on scroll', app.includes('roofOpen=1.02*reveal') && app.includes('homeRoofLeft.rotation.z=roofOpen') && app.includes('homeRoofRight.rotation.z=-roofOpen')],
  ['house walkthrough includes distinct living, bedroom, kitchen, terrace and pool areas', app.includes('Bedroom: bed, mattress, headboard') && app.includes('Kitchen: cabinets, worktop, island') && app.includes('waterMat') && app.includes('journey===\'home\'?[')],
  ['walkthrough camera path is scrubbed by the existing single Lenis scroll runtime', app.includes('const cameraWaypoints=journey===') && app.includes("lenis.on('scroll',ScrollTrigger.update)") && app.split('new Lenis(').length === 2]
,
  ['Claude cinematic walkthrough is pinned for six viewport heights inside generated websites', app.includes('.pw-scroll3d{position:relative;display:block;width:100%;height:600vh') && app.includes('.pw-scroll3d-sticky{position:sticky;top:0') && app.includes('height:100vh') && styles.includes('height:600vh')],
  ['all industry camera paths contain nine cinematic beats', app.includes('if(cameraWaypoints.length!==9)') && app.includes('Nine cinematic camera beats')],
  ['house roof panels lift and fade during the walkthrough', app.includes('roofLift=3.4*MathUtils.smoothstep') && app.includes('roofMat.opacity=roofFade') && app.includes('homeRoofLeft.position.y=3.62+roofLift')],
  ['walkthrough stages are normalized to six captions for every industry', ai.includes('function normalizeWalkthroughStages') && ai.includes('Array.from({ length: 6 }') && ai.includes('stages, modelData')],
  ['walkthrough scenes do not load external GLB or texture assets', ai.includes('const isWalkthrough = shape === "walkthrough"') && ai.includes('!isWalkthrough && typeof b.modelData') && app.includes("if(b.shape==='walkthrough')b={...b,modelAsset:'',modelData:'',modelUrl:''}") && app.includes("first.modelData='';") && app.includes("first.modelUrl='';")],
  ['PrimeWebs workspace restores its previous light blue and white palette', styles.includes('--bg:#f5f7fb!important') && styles.includes('--sf:#ffffff!important') && styles.includes('--ac:#5689d7!important') && styles.includes('.sd-dashboard .sd-welcome{background:#fff!important')],
  ['cinematic CSS and JavaScript assets use fresh cache versions', index.includes('styles.css?v=20261129-foundation-audit-v9') && index.includes('app.js?v=20261129-foundation-audit-v9') && index.includes('pw-supabase.js?v=20261129-foundation-audit-v9')]
];

const mediaMigration = fs.readFileSync(path.join(root, 'supabase/migrations/20261126230521_create_primewebs_media_bucket.sql'), 'utf8');
const envExample = fs.readFileSync(path.join(root, '.env.example'), 'utf8');
contracts.push(
  ['media migration contains valid quoted GLB MIME types', mediaMigration.includes("'image/jpeg'") && mediaMigration.includes("'image/png'") && mediaMigration.includes("'image/webp'") && mediaMigration.includes("'image/gif'") && !mediaMigration.includes('model/gltf') && !mediaMigration.includes('application/octet-stream')],
  ['environment example documents active Supabase and owner-login variables', ['SUPABASE_URL=', 'SUPABASE_PUBLISHABLE_KEY=', 'ADMIN_CODE=', 'EDGE_INTERNAL_SECRET='].every(x => envExample.includes(x))],
  ['owner-session Edge Function is source-controlled with internal-secret verification and JWT verification disabled', ownerFunction.includes('x-edge-internal-secret') && ownerFunction.includes('admin_login_attempts') && ownerFunction.includes('SUPABASE_SERVICE_ROLE_KEY') && supabaseConfig.includes('[functions.owner-session]') && supabaseConfig.includes('verify_jwt = false')],
  ['image uploads are restricted to supported formats and a 20 MB maximum', adapter.includes("allowedTypes=new Set(['image/jpeg','image/png','image/webp','image/gif'])") && adapter.includes('20*1024*1024') && fs.existsSync(path.join(root, 'supabase/migrations/20261129170000_restrict_primewebs_media_to_images.sql'))],
  ['legacy GitHub cookie-auth endpoints and their secrets are removed', !fs.existsSync(path.join(root, 'api/_auth.js')) && !fs.existsSync(path.join(root, 'api/auth/login.js')) && !fs.existsSync(path.join(root, 'api/auth/callback.js')) && !fs.existsSync(path.join(root, 'api/auth/logout.js')) && !fs.existsSync(path.join(root, 'api/auth/me.js')) && !envExample.includes('GITHUB_CLIENT_ID') && adapter.includes('/api/auth/admin-code')],
  ['legacy dashboard and CRM prototypes cannot shadow the active app routes', vercelConfig.redirects.some(r => r.source === '/dashboard/:path*' && r.destination === '/') && vercelConfig.redirects.some(r => r.source === '/crm/:path*' && r.destination === '/')],
  ['old Vercel and www hosts redirect to the canonical PrimeWebs.site domain', vercelConfig.redirects.some(r => r.has && r.has.some(h => h.type === 'host' && h.value === 'primewebsai.vercel.app') && r.destination === 'https://primewebs.site/:path*') && vercelConfig.redirects.some(r => r.has && r.has.some(h => h.type === 'host' && h.value === 'www.primewebs.site') && r.destination === 'https://primewebs.site/:path*')],
  ['light theme covers secondary workspace heroes and AI editor surfaces', ['.main .settings-hero', '.main .pricing-hero', '.main .domain-store-hero', '.main .ed .chat', '.main .builder-ai-chat'].every(x => styles.includes(x))],
  ['builder idle preview does not show invented sample business metrics', !app.includes('10+</b>Years experience') && !app.includes('5★</b>Client service') && app.includes('Your website preview will appear here')],
  ['walkthrough editor does not offer incompatible GLB uploads', !app.includes('data-three-model') && app.includes('Eksterne GLB/GLTF-modeller bruges ikke')],
  ['frontend walkthrough invariant clears external model assets', app.includes("first.modelAsset='';") && app.includes("first.modelName='';") && !app.includes("modelAsset:'car',modelName:'Sport Sedan'")],
  ['server sanitizer clears external model assets from walkthroughs', ai.includes('firstThreeD.modelAsset = "";') && ai.includes('firstThreeD.modelName = "";')],
  ['browser has no direct credit-spend path; the server owns all deductions', !app.includes('spend(a){') && !app.includes("Credits.spend('generate')") && !app.includes("Credits.spend('edit')") && !adapter.includes('spendCredits(amount')],
  ['AI endpoint checks credit balance before calling a model and deducts through the secure RPC', ai.includes('/rest/v1/credit_accounts?select=balance,unlimited') && ai.includes('/rest/v1/rpc/spend_credits') && ai.includes('creditCost')],
  ['owner and admin roles receive server-side unlimited credits', ai.includes('["owner", "admin"]') && ai.includes('creditAccount.unlimited === true')],
  ['Gemini builds edited sites while Claude writes the editor chat reply', ai.includes('callClaudeConversation') && ai.includes('action === "edit" && websiteProvider === "gemini"') && ai.includes('conversationProvider = "claude"')],
  ['new websites require at least two subpages and a dedicated booking page when booking is requested', ai.includes('pages.length < 2') && ai.includes('hasBookingPage') && ai.includes('slug || ""') && ai.includes('=== "booking"')],
  ['page slugs strip diacritics before URL normalization', ai.includes('normalize("NFD").replace') && ai.includes('u0300') && ai.includes('u036f')],
  ['AI response updates the local credit display from the server result', app.includes('window.PWDB.updateCredits(data.credits)') && adapter.includes('updateCredits(value)')],
  ['new customer websites never inherit PrimeWebs support contact details', !app.includes("||Settings.get().phone") && !app.includes("||Settings.get().email")],
  ['browser never performs a second credit deduction after the API charge', !app.includes("Credits.spend('generate')") && !app.includes("Credits.spend('edit')")],
  ['identical project content is deduplicated without ignoring distinct website versions', app.includes('function projectContentKey(p){') && !app.includes('p.history||[],p.future||[],p.chat||[]') && app.includes('canonical.history=chooseArray') && app.includes('canonical.chat=chooseArray')],
  ['project cards expose a red delete action with an explicit confirmation', app.includes('class="sd-delete-project"') && app.includes("window.confirm('Delete") && styles.includes('.main .sd-project-actions .sd-delete-project')],
  ['startup loading state cannot be replaced by a premature failure banner', index.includes('window.__pwMounted') && index.includes('}},12000)</script>') && app.includes('window.__pwMounted=true') && !index.includes('debug-delete.js') && !fs.existsSync(path.join(root, 'debug-delete.js'))]
);

let failed = false;
const architectureContracts = [
  ['generator creates exactly one homepage walkthrough and no subpage 3D scenes', ai.includes('exactly ONE continuous, scroll-driven Three.js walkthrough on the HOMEPAGE') && ai.includes('pageBlocks = clean.blocks.filter(block => block.type !== "threeD")') && app.includes('if(!isHome)return list.filter(b=>!b||b.type!==\'threeD\')')],
  ['legacy garage blocks are migrated into the single automotive walkthrough', app.includes("blocks.some(b=>b&&b.type==='garage3D')") && app.includes("blocks.filter(b=>!b||b.type!=='garage3D')") && !app.includes('data-pw-garage')],
  ['industry enrichment does not download external 3D model sets', !app.includes('curatedAsset=') && !app.includes('loader.load(modelUrl') && !app.includes('loadedAssetRoot=model')],
  ['one shared walkthrough renderer supports the business journeys', app.includes('const makeWalkthrough=()=>') && app.includes('const cameraWaypoints=journey===') && app.includes('sampleCameraPath(p,0)') && app.includes('sampleCameraPath(p,1)')],
  ['redundant Claude 3D director has been removed', !app.includes('requestAnimationDirection(') && !app.includes('AI.animate(') && !fs.existsSync(path.join(root, 'api/animation.js'))],
  ['legacy garage markup, styling and runtime have been removed', !app.includes('garage3D:b=>') && !app.includes('data-pw-garage') && !app.includes('.pw-garage-experience{')],
];
for (const [name, ok] of architectureContracts) {
  process.stdout.write((ok ? '✓ ' : '✗ ') + name + '\\n');
  if (!ok) failed = true;
}

for (const [name, ok] of contracts) {
  process.stdout.write((ok ? '✓ ' : '✗ ') + name + '\n');
  if (!ok) failed = true;
}
if (failed) process.exitCode = 1;
else process.stdout.write('All source checks passed.\n');
