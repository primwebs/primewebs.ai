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
const models = fs.readFileSync(path.join(root, 'api/models.js'), 'utf8');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const contracts = [
  ['stable UUID validator', /\[89ab\]\[0-9a-f\]\{3\}-\[0-9a-f\]\{12\}/i.test(adapter)],
  ['local/cloud project reconciliation', adapter.includes('cloudProjectsById')],
  ['awaited generated project save', app.includes('await Projects.save([p,...Projects.all()])')],
  ['visible visual section editor', app.includes('pw-section-editor')],
  ['working 3D model upload handler', app.includes('uploadAsset(file,S.id)') && app.includes('data-three-model')],
  ['Studio design/media/history panels', ['themePanel','mediaPanel','historyPanel'].every(x => app.includes(x))],
  ['service-card media management', app.includes("key:'itemImage'") && app.includes("d.mediaKey==='itemImage'")],
  ['Supabase Storage uploads', adapter.includes("storage.from('primewebs-media').upload") && app.includes('data-media-upload')],
  ['Storage migration tracked', fs.existsSync(path.join(root, 'supabase/migrations/20261126230521_create_primewebs_media_bucket.sql'))],
  ['Claude model is configured in the dedicated animation endpoint', fs.readFileSync(path.join(root, 'api/animation.js'), 'utf8').includes('claude-sonnet-5')],
  ['no automatic gallery by default', app.includes('const needsGallery=explicitImageRequest||!!(gallery&&')],
  ['automotive keeps its dedicated 3D garage renderer', app.includes('data-pw-garage') && app.includes('pwGarageExperienceVersion')],
  ['automotive keeps immersive scroll animation enabled', app.includes("level:'immersive',scroll:true,floatingImages:true,threeD:true,animatedText:true") && !app.includes("level:'none',scroll:false,floatingImages:false,threeD:false,animatedText:false")],
  ['automotive preserves existing 3D scenes and galleries', app.includes("const rest=blocks.filter(b=>b&&b.type!=='garage3D');") && !app.includes("site.blocks=site.blocks.filter(x=>x&&x.type!=='threeD'&&x.type!=='garage3D'&&x.type!=='gallery')")],
  ['scroll-driven 3D renderer', app.includes('data-pw-scroll3d') && app.includes('scrollJourney')],
  ['AI preserves scroll-driven 3D mode', ai.includes('scrollMode: b.scrollMode === true') && ai.includes('scrollMode:boolean')],
  ['Lenis smooth-scroll runtime with native fallback', app.includes('lenis@1.3.29') && app.includes('pw-native-scroll-fallback') && app.includes('syncTouch:false')],
  ['GSAP ScrollTrigger syncs scroll scenes', app.includes('gsap@3.15.0/ScrollTrigger') && app.includes('ScrollTrigger.update') && app.includes('pw-scroll3d')],
  ['scroll motion respects reduced-motion preference', app.includes("matchMedia('(prefers-reduced-motion: reduce)')") && app.includes('if(reduced||(!level&&!cinematic))return;')],
  ['3D-first generator rule is mandatory', ai.includes('3D-FIRST DESIGN — NON-NEGOTIABLE PRODUCT RULE') && ai.includes('shape MUST be "walkthrough"') && ai.includes('scrollMode MUST be true') && ai.includes('Do not use an orb or a single floating object as a substitute')],
  ['sanitizer inserts a scroll-driven 3D scene when AI omits one', ai.includes('const defaultShape = "walkthrough"') && ai.includes('if (!firstThreeD)') && ai.includes('journey: defaultJourney') && ai.includes('out.blocks.splice')],
  ['immersive animation flags cannot be disabled by AI output', ai.includes('animation: { level: "immersive", scroll: true, floatingImages: true, threeD: true, animatedText: true }')],
  ['renderer always applies immersive motion, including garage sites', app.includes("const animLevel='immersive';")],
  ['scroll parallax targets content images across all pages', app.includes("main#pw-home img:not([data-no-parallax]),.pw-page-view img:not([data-no-parallax])")],
  ['3D shape library includes painters and lighting trades', ai.includes('"paint-roller", "paint-bucket", "work-lamp", "ceiling-lamp"')],
  ['industry-specific 3D model selection is mapped', ai.includes('const defaultJourney') && ai.includes('businessContext') && ai.includes('tøjshop|tøjbutik|modebutik') && ai.includes('"barber"') && ai.includes('"home"') && ai.includes('"clothing"') && ai.includes('"gym"') && ai.includes('"restaurant"') && ai.includes('"automotive"') && ai.includes('"trade"')],
  ['automotive enrichment never deletes galleries or image fields', !app.includes("site.blocks=site.blocks.filter(b=>b&&b.type!=='gallery')") && !app.includes("['image','images','imageAttribution','imageCreditUrl','imageAlt'].forEach(k=>delete q[k])")],
  ['industry enrichment keeps uploaded GLB assets but removes auto-added static 3D blocks', app.includes('(!b.modelData&&!b.modelUrl)') && app.includes('remember(previousSite&&previousSite.blocks)') && !app.includes('let wanted=[];') && !app.includes('if(barber)wanted=')],
  ['immersive invariant guard exists and is applied after generation and edits', app.includes("function enforceImmersiveInvariants(site, promptContext='')") && app.includes('enforceImmersiveInvariants(site,promptText)') && app.includes("enforceImmersiveInvariants(r.site,[p.name,t].join(' '))")],
  ['every homepage and subpage retains a scroll-driven 3D focal scene', app.includes("first.scrollMode=true") && app.includes("site.pages=site.pages.map(page=>") && app.includes("type==='threeD'")],
  ['Claude 3D plan is requested after both generation and edits', app.includes('await requestAnimationDirection(site,') && app.includes('await requestAnimationDirection(r.site,')],
  ['Claude scroll stages are rendered and synchronized to scroll progress', app.includes('data-pw-stages=') && app.includes('activeJourneyStage') && app.includes('data-pw-stage-current')],
  ['industry walkthroughs include scroll-linked moving props', app.includes('let journeyMotionUpdate=null') && app.includes('journeyMotionUpdate(scrollTarget,frame)') && ['barber','clothing','gym','home','restaurant','automotive','trade'].every(x => app.includes("journey==='"+x+"'"))],
  ['reduced-motion users retain scroll-scrubbed walkthrough updates', app.includes('if(!reduced||journeyScene)raf=requestAnimationFrame(draw)')],
  ['original business prompt selects the correct 3D journey', app.includes('const context=[promptContext,site.meta.title') && app.includes('tøjshop|tøjbutik|modebutik') && app.includes('hussalg|boligsalg|ejendomsmægler') && app.includes('fitnesscenter|fitness centre')],
  ['distinct visual blueprint prevents generic template repetition', ai.includes('DESIGN BLUEPRINT — make each site feel art-directed, not templated') && ai.includes('Do not make every business look like the same purple orb template')],
  ['versioned production assets', ['app.js','pw-supabase.js','styles.css'].every(x => index.includes(x + '?v='))],
  ['Gemini is preferred and Claude can take over website generation and chat', ai.includes('const GEMINI_API_KEY') && ai.includes('const ANTHROPIC_API_KEY') && ai.includes('websiteProvider = "claude-fallback"') && ai.includes('conversationProvider = websiteProvider')],
  ['Claude has a separate authenticated 3D scene director endpoint', fs.readFileSync(path.join(root, 'api/animation.js'), 'utf8').includes('api.anthropic.com/v1/messages') && fs.readFileSync(path.join(root, 'api/animation.js'), 'utf8').includes('ALLOWED_JOURNEYS')],
  ['Gemini quota and invalid JSON failures trigger the Claude website fallback', ai.includes('canUseClaudeFallback') && ai.includes('[401, 403, 404, 408, 429, 500, 502, 503, 504]') && ai.includes('validateWebsiteResponse(claudeRaw, "Claude")')],
  ['Claude fallback handles website JSON and the separate Claude endpoint still directs 3D scenes', ai.includes('sceneDirector: "claude"') && fs.readFileSync(path.join(root, 'api/animation.js'), 'utf8').includes('dedicated 3D experience director')],
  ['Claude fallback calls Anthropic Messages API with the server-side key', ai.includes('https://api.anthropic.com/v1/messages') && ai.includes('"x-api-key": ANTHROPIC_API_KEY') && ai.includes('ANTHROPIC_MODEL')],
  ['Gemini timeout leaves time for Claude fallback inside the AI function budget', ai.includes('AbortSignal.timeout(25000)') && ai.includes('AbortSignal.timeout(28000)')],
  ['website provider metadata reports when Claude handled generation and chat', ai.includes('website: websiteProvider, conversation: conversationProvider, sceneDirector: "claude"')],
  ['Gemini and Claude credentials remain server-side only', ai.includes('process.env.GEMINI_API_KEY') && fs.readFileSync(path.join(root, 'api/animation.js'), 'utf8').includes('process.env.ANTHROPIC_API_KEY') && !app.includes('ANTHROPIC_API_KEY') && !app.includes('GEMINI_API_KEY')],
  ['one global smooth-scroll controller is used', app.split('new Lenis(').length === 2 && app.includes('lenis.on(\'scroll\',ScrollTrigger.update)')],
  ['all automotive scene assets exist in the curated model catalogue', ['car','v12-grand-coupe','realistic-muscle-coupe','v8-engine','car-lift','tire-changer','rolling-tool-chest','garage-workbench','engine-hoist'].every(asset => models.includes('"'+asset+'"'))],
  ['one shared walkthrough renderer supports all industry journeys', app.includes("const makeWalkthrough=()=>") && app.includes('const cameraWaypoints=journey===') && app.includes('sampleCameraPath(p,0)') && app.includes('sampleCameraPath(p,1)') && app.includes("journey==='barber'") && app.includes("journey==='home'") && app.includes("journey==='clothing'") && app.includes("journey==='gym'") && app.includes("journey==='restaurant'") && app.includes("journey==='automotive'")],
  ['walkthrough is the mandatory primary 3D scene in generation', ai.includes('shape MUST be "walkthrough"') && ai.includes('block.shape = defaultShape') && ai.includes('block.journey = defaultJourney')],
  ['legacy flat split-hero design instruction removed', !ai.includes('For every new website, use the supplied PRIME WEBS visual reference')],
  ['3D-only contract governs website generation and chat rebuild requests', ai.includes('PRIME WEBS 3D-ONLY CONTRACT') && ai.includes('Create a complete PRIME WEBS 3D-FIRST BUSINESS WEBSITE') && ai.includes('Act as PRIME WEBS 3D website builder and chat')],
  ['sanitizer defaults unknown 3D shapes to walkthrough', ai.includes(' ? b.shape : "walkthrough"')],
  ['newly inserted editor 3D blocks default to scroll walkthrough', app.includes("shape:'walkthrough',journey:'generic',scrollMode:true") && !app.includes("shape:'orb'")],
  ['editor cannot add decorative standalone 3D blocks', app.includes("const addTypes=['features','services','about','steps','faq','cta','gallery','booking','pricing','team','reviews','map'];")],
  ['3D editor only exposes the walkthrough mode', app.includes('Scrollstyret 3D-gennemgang') && !app.includes('3D-kugle') && !app.includes('3D-ring')],
  ['Claude scene director has industry-specific walkthrough beats', ['roof lift or architectural cutaway','open the hood','barber stations','strength and cardio zones','fitting area','dining room','workshop or work site'].every(x => fs.readFileSync(path.join(root, 'api/animation.js'), 'utf8').includes(x))],
  ['house walkthrough opens a hinged cutaway roof on scroll', app.includes('const roofOpen=1.02*MathUtils.smoothstep') && app.includes('homeRoofLeft.rotation.z=roofOpen') && app.includes('homeRoofRight.rotation.z=-roofOpen')],
  ['house walkthrough includes distinct living, bedroom, kitchen, terrace and pool areas', app.includes('Bedroom: bed, mattress, headboard') && app.includes('Kitchen: cabinets, worktop, island') && app.includes('waterMat') && app.includes('journey===\'home\'?[')],
  ['automotive walkthrough opens the hood and reveals an engine bay on scroll', app.includes('Hinged hood opens on scroll') && app.includes('hood.rotation.x=-MathUtils.smoothstep')],
  ['walkthrough camera path is scrubbed by the existing single Lenis scroll runtime', app.includes('const cameraWaypoints=journey===') && app.includes("lenis.on('scroll',ScrollTrigger.update)") && app.split('new Lenis(').length === 2]
];

let failed = false;
for (const [name, ok] of contracts) {
  process.stdout.write((ok ? '✓ ' : '✗ ') + name + '\n');
  if (!ok) failed = true;
}
if (failed) process.exitCode = 1;
else process.stdout.write('All source checks passed.\n');
