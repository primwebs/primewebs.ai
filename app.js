  if(a==='leadCallStart'){const leads=Storage.get('pw.leads',[]),next=leads.find(x=>x&&x.callStatus!=='attempted'&&x.callStatus!=='discarded');if(!next){banner('Ingen leads venter på et opkald.');return 1}S.callLeadId=next.id;S.view='leadcall';return 1}
  if(a==='leadCallNext'){const leads=Storage.get('pw.leads',[]),current=leads.find(x=>String(x.id)===String(d.id));if(current){current.callStatus='attempted';current.lastCallAt=Date.now();Storage.set('pw.leads',leads)}const next=leads.find(x=>x&&x.callStatus!=='attempted'&&x.callStatus!=='discarded');S.callLeadId=next?next.id:null;if(!next)banner('Du har gennemgået alle leads i opkaldskøen.');return 1}
  if(a==='leadCallDiscard'){const leads=Storage.get('pw.leads',[]).filter(x=>String(x.id)!==String(d.id));Storage.set('pw.leads',leads);const next=leads.find(x=>x&&x.callStatus!=='attempted'&&x.callStatus!=='discarded');S.callLeadId=next?next.id:null;if(!next)banner('Lead fjernet. Opkaldskøen er tom.');return 1}
  if(a==='leadCallBack'){S.view='leads';S.callLeadId=null;return 1}
  if(a==='leadSearch'){const category=String(document.querySelector('[data-lead="category"]')?.value||'').trim(),city=String(document.querySelector('[data-lead="city"]')?.value||'').trim();if(!category||!city){banner('Skriv både virksomhedstype og by.');return 1}window.open('https://www.google.com/maps/search/'+encodeURIComponent(category+' in '+city),'_blank','noopener');return 1}
  if(a==='leadSave'){const get=k=>String(document.querySelector('[data-lead="'+k+'"]')?.value||'').trim();const company=get('company');if(!company){banner('Skriv virksomhedens navn før du gemmer.');return 1}const leads=Storage.get('pw.leads',[]);leads.unshift({id:uid(),company,city:get('leadCity'),category:get('leadCategory'),website:get('website'),phone:get('phone'),email:get('email'),createdAt:Date.now(),source:'manual'});Storage.set('pw.leads',leads.slice(0,5000));banner('Lead gemt i din pipeline.');return 1}
  if(a==='leadDelete'){const leads=Storage.get('pw.leads',[]);Storage.set('pw.leads',leads.filter(x=>String(x.id)!==String(d.id)));banner('Lead slettet.');return 1}
  if(a==='domSearch'){S.domainQuery=String(document.querySelector('[data-dom-query]')?.value||'').trim();S.domSearched=true;return 1}

  if(a==='grp'){const n=Storage.get('pw.nav',{});n[d.g]=n[d.g]===0?1:0;Storage.set('pw.nav',n);return 1}
  if(a==='miniTab'){S.view='builder';S.miniTab=d.tab;S.err='';S.out=null;return 1}
  if(a==='billing'){S.pricingPeriod=['monthly','sixmonth','annual'].includes(d.p)?d.p:'monthly';return 1}
  if(a==='fp'){S.fp=d.p;return 1}
  if(a==='fadd'){const f=S.ff,amt=parseFloat(String(f.amount).replace(',','.'));
    if(!(amt>0)){S.err='Skriv et beløb større end 0.';return 1}
    if(!/^\d{4}-\d{2}-\d{2}$/.test(f.date)){S.err='Vælg en dato.';return 1}
    Fin.save([{id:uid(),type:f.type,amount:Math.round(amt*100)/100,date:f.date,cat:f.cat,cust:f.cust||null,note:f.note.trim().slice(0,200)},...Fin.all()]);S.ff={...f,amount:'',note:''};S.err='';return 1}
  if(a==='fdel'){if(S.fdel===d.id){Fin.save(Fin.all().filter(e=>e.id!==d.id));S.fdel=null}else S.fdel=d.id;return 1}
  return 0}


V.whatsnew=()=>`<section class="sd-page-hero"><div><span class="sd-eyebrow">PRIME WEBS AI · UPDATES</span><h1>What's new</h1><p>New features and improvements in your workspace.</p></div></section><div class="sd-help-grid"><article class="sd-help-card"><h2>Website Studio</h2><p>Build, edit and preview your websites from one workspace.</p><button class="btn" data-act="go" data-v="new">Open Builder</button></article><article class="sd-help-card"><h2>Dashboard refresh</h2><p>A cleaner project workspace inspired by modern AI website builders.</p><button class="btn ghost" data-act="go" data-v="dash">Open Dashboard</button></article></div>`;
V.university=()=>`<section class="sd-page-hero"><div><span class="sd-eyebrow">PRIME WEBS AI · LEARN</span><h1>University</h1><p>Practical guides to building, improving and launching better websites.</p></div><div class="sd-hero-symbol">✦</div></section><div class="sd-learning-grid"><a class="sd-learning-card" href="https://sitedrop.ai/tutorials" target="_blank" rel="noopener"><span>01 · GETTING STARTED</span><h2>Your first website</h2><p>Plan a website, choose a direction and turn a brief into a working first draft.</p><b>Explore learning resources ↗</b></a><a class="sd-learning-card" href="https://sitedrop.ai/tutorials" target="_blank" rel="noopener"><span>02 · DESIGN & EDITING</span><h2>Design and refine</h2><p>Learn how to structure sections, improve copy, work with images and polish responsive layouts.</p><b>Explore learning resources ↗</b></a><a class="sd-learning-card" href="https://sitedrop.ai/tutorials" target="_blank" rel="noopener"><span>03 · PUBLISHING</span><h2>Prepare to launch</h2><p>Understand domains, hosting, forms, quality checks and what a live website needs.</p><b>Explore learning resources ↗</b></a></div><p class="mu">Learning links open external resources. PRIME WEBS AI's own course library is not yet connected.</p>`;
V.help=()=>`<section class="sd-page-hero"><div><span class="sd-eyebrow">PRIME WEBS AI · SUPPORT</span><h1>Help Center</h1><p>Find your way around the workspace and get help with the most common tasks.</p></div><div class="sd-hero-symbol">?</div></section><div class="sd-help-grid"><article class="sd-help-card"><h2>Building a website</h2><p>Start in Builder, describe the business and its goals, then generate a first draft. Open the project in Website Studio to edit it.</p><button class="btn" data-act="go" data-v="new">Open Builder</button></article><article class="sd-help-card"><h2>Editing a website</h2><p>Use AI Chat Editor for prompt-based changes, Visual Editor for sections, and Live Preview to check the result.</p><button class="btn ghost" data-act="go" data-v="edit">Open Website Studio</button></article><article class="sd-help-card"><h2>Projects and customers</h2><p>Keep customer details and website projects organised in the workspace. Check project ownership before sharing anything.</p><button class="btn ghost" data-act="go" data-v="customers">Open Clients</button></article><article class="sd-help-card"><h2>Domains and publishing</h2><p>Review the domain workspace for current project settings. Live domain purchasing and automated publishing are not connected yet.</p><button class="btn ghost" data-act="go" data-v="domains">Open Domains</button></article></div><section class="sd-help-contact"><div><h2>Need a hand?</h2><p>Contact the PRIME WEBS AI team for assistance with your workspace.</p></div><a class="btn" href="mailto:primewebssupport@gmail.com">Contact support ↗</a></section>`;
function render0(){
  const searchWasFocused=!!document.querySelector('[data-q]:focus');
  const th=Settings.get().theme;if(th==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=th;
  {const ac=Settings.get().accent,rs=document.documentElement.style;if(/^#[0-9a-fA-F]{6}$/.test(ac||'')){rs.setProperty('--ac',ac);rs.setProperty('--ai',lum(ac)>150?'#0E1320':'#fff');rs.setProperty('--so',ac+'26')}else['--ac','--ai','--so'].forEach(k=>rs.removeProperty(k))}
  const u=Session.user();
  const nav=`<aside class="side sd-sidebar"><a class="sd-brand" href="#" data-act="go" data-v="dash"><span class="sd-brand-mark" aria-hidden="true"><svg viewBox="0 0 48 48" role="img" aria-label="Build a Buddy spiky-haired cartoon mascot"><path d="M7 19 3 11l9 4 1-11 8 8 4-10 5 10 9-7-1 12 8-2-5 10 2 9-8-2-5 9-7-7-8 4 1-10-8-3z" fill="#FFD43B" stroke="#D99A16" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 26q-2 7 3 12l8 3 3-5 3 5 9-3q5-5 2-13" fill="#FFD43B" stroke="#D99A16" stroke-width="1.4"/><ellipse cx="19" cy="24" rx="4.2" ry="5.4" fill="#fff"/><ellipse cx="30" cy="24" rx="4.2" ry="5.4" fill="#fff"/><circle cx="20" cy="25" r="1.8" fill="#24344B"/><circle cx="29" cy="25" r="1.8" fill="#24344B"/><path d="M23 29q2 1 4 0" fill="none" stroke="#B86A28" stroke-width="1.5" stroke-linecap="round"/><path d="M17 34q7 5 14-1" fill="none" stroke="#9A4D26" stroke-width="2.2" stroke-linecap="round"/><path d="M14 41q10-5 20 0v5H14z" fill="#3478F6" stroke="#2459A6" stroke-width="1.2"/></svg></span><span>Build a Buddy</span></a><div class="sd-sidebar-nav">${navHtml()}</div><div class="sd-sidebar-bottom"><button class="sd-mode-card" data-act="workMode" data-mode="${Storage.get('pw.workMode','clients')==='own'?'clients':'own'}"><span class="sd-mode-icon">◉</span><span><strong>${Storage.get('pw.workMode','clients')==='own'?'For yourself':'For Clients'}</strong><small>${Storage.get('pw.workMode','clients')==='own'?'Build your own app':'Build & sell to businesses'}</small></span><b>⌄</b></button><button class="sd-credit-card" type="button" data-act="go" data-v="credits" aria-label="Open credits, usage and subscription"><span class="sd-credit-icon">✣</span><span><strong>${Credits.unlimited()?'∞':Credits.balance()} credits</strong><small>Remaining · View plan & billing</small></span><b>→</b></button><button class="sd-user-card" data-act="go" data-v="settings"><span class="sd-avatar">${esc((u.name||'U').trim().charAt(0).toUpperCase())}</span><span><strong>${esc(u.name||'Account')}</strong><small>Pro · Monthly</small></span><b>↗</b></button><div class="sd-sidebar-weather"><span>☼</span><span>PRIME WEBS AI</span><small>${AI.mode==='api'?'AI connected':'Workspace'}</small></div></div></aside>`;
  $('#app').innerHTML=`<div class="shell">${nav}<main class="main">${safeView()}</main></div>`;
  // Dashboard preview and edit actions use the same delegated handler.
  // This keeps one click path for every project card and avoids competing listeners.
  const c=$('.msgs');if(c)c.scrollTop=c.scrollHeight;
  const i=$('#chatin');if(i&&!S.busy)i.focus();
  const mq=$('[data-q]');if(searchWasFocused&&mq){mq.focus();mq.setSelectionRange(mq.value.length,mq.value.length)}
}

// Industry-aware, openly licensed image enrichment. Images are searched on the server;
// only commercial-use licenses are requested and each image keeps visible attribution.
function ensureIndustryImages(site, prompt) {
  if (!site || !Array.isArray(site.blocks)) return site;
  const validImage = value => typeof value === 'string' &&
    (/^https?:\/\//i.test(value.trim()) || /^data:image\/(?:jpeg|png|webp|gif);base64,/i.test(value.trim()) || value.trim().startsWith('/'));
  const cleanBlocks = blocks => (Array.isArray(blocks)?blocks:[]).map(block => {
    if (!block || typeof block !== 'object') return block;
    const copy = { ...block };
    if (typeof copy.image === 'string' && !validImage(copy.image)) delete copy.image;
    if (Array.isArray(copy.images)) copy.images = copy.images.filter(x => validImage(typeof x === 'string' ? x : x && x.url));
    if(Array.isArray(copy.items))copy.items=copy.items.map(item=>{if(!item||typeof item!=='object')return item;const next={...item};if(next.image&&!validImage(next.image))delete next.image;return next});
    return copy;
  });
  site.blocks=cleanBlocks(site.blocks);
  if(Array.isArray(site.pages))site.pages=site.pages.map(page=>page&&typeof page==='object'?{...page,blocks:cleanBlocks(page.blocks)}:page);
  return site;
}
function imageSearchTerms(prompt) {
  const p=String(prompt||'').toLowerCase();
  const groups=[
    [/massør|massoer|massage|massage therapist|masseur|masseuse|massageklinik|sportsmassage|wellness massage/,'authentic real photograph of a professional massage therapist giving a back massage in a calm premium treatment room, natural light, real human therapist and client'],
    [/fysioterapeut|physiotherapist|physiotherapy|fysioterapi|physical therapy/,'real photograph of a physiotherapist working with a patient in a modern rehabilitation clinic, authentic professional treatment'],
    [/barber|barbershop|frisør|frisørsalon|hairdresser|hair salon/,'barber shop barber cutting hair'],
    [/mekaniker|autoværksted|bilværksted|garage|car repair|auto repair|mechanic/,'mechanic repairing vehicle'],
    [/dæk|bildæk|tire|tyre/,'real close-up photograph of premium car tyre and alloy wheel'],
    [/maler|painting|painter|decorator/,'house painting contractor'],
    [/lampe|lamper|belysning|lighting|light fixtures|lamp shop/,'lighting showroom lamp'],
    [/tømrer|carpenter|snedker|woodwork/,'professional carpenter woodworking custom joinery workshop'],
    [/elektriker|electrician|el-installatør/,'licensed electrician installing electrical equipment'],
    [/vvs|blikkenslager|plumber|plumbing/,'professional plumber pipe installation bathroom'],
    [/bygge|construction|entreprenør|contractor|murer|bricklayer/,'professional construction team building renovation'],
    [/restaurant|café|cafe|bistro|pizza|sushi|catering/,'restaurant chef preparing food modern restaurant interior'],
    [/frisør|salon|skønhed|beauty|spa|nail/,'professional beauty salon hair styling manicure'],
    [/fitness|gym|træning|yoga|pilates|personal trainer/,'modern fitness studio personal training'],
    [/tandlæge|dentist|klinik|fysioterapi|clinic|læge|doctor/,'modern dental medical clinic professional'],
    [/advokat|lawyer|jurist|accountant|revisor|consultant/,'professional law office business consulting workspace'],
    [/ejendom|estate|realtor|bolig|property/,'modern real estate home interior property agent'],
    [/hotel|overnatning|bed and breakfast|bnb/,'boutique hotel room interior hospitality'],
    [/fotograf|photographer|photo studio/,'professional photographer camera photo studio'],
    [/webshop|butik|shop|fashion|tøj|clothing|jewelry|smykker/,'modern retail boutique product display'],
    [/have|landskab|gardener|landscaping|gartner/,'professional gardener landscaping garden maintenance'],
    [/rengøring|cleaning|cleaner/,'professional cleaning service modern home'],
    [/hund|dog|dyrlæge|veterinarian|pet/,'veterinary clinic pet care dog grooming'],
    [/transport|logistik|delivery|flyttefirma|moving/,'professional logistics delivery van warehouse'],
    [/software|saas|technology|tech|it company|gaming/,'modern technology software team workstation'],
    [/accountant|bogholder|revisor|regnskab|accounting/,'professional accountant working with financial reports in modern office'],
    [/advokat|lawyer|law firm|jurist/,'professional lawyer in contemporary law office'],
    [/autoværksted|bilforhandler|car dealer|used cars|biludlejning|car rental/,'modern car showroom and professional automotive service workshop'],
    [/blomster|florist|flower shop/,'florist arranging fresh flowers in a flower studio'],
    [/event|bryllup|wedding|fest|party|venue/,'elegant event venue decorated for a celebration'],
    [/skole|kursus|undervisning|education|tutor|school/,'modern classroom and professional teacher helping students'],
    [/arkitekt|architecture|interior design|indretningsarkitekt/,'architectural interior design studio with material samples'],
    [/tattoo|tatovering/,'professional tattoo artist working in a clean tattoo studio'],
    [/dyrehandel|pet shop|grooming|hundesalon/,'professional dog grooming salon and pet care'],
    [/flytning|moving company|storage|opbevaring/,'professional moving team carrying furniture into a home'],
    [/autoværksted|mechanic|car repair/,'professional mechanic inspecting a vehicle on a workshop lift']
  ];
  const match=groups.find(([re])=>re.test(p));
  const brand=String(prompt||'').slice(0,120);
  return match?[match[1],brand+' authentic professional workplace photography',brand+' customer-facing service photography']:['professional small business team workplace',brand+' business services'];
}
async function enrichIndustryImages(site,prompt,replaceGeneratedImages=false) {
  if(!site||!Array.isArray(site.blocks))return site;
  // Industry-specific enrichment must never delete user/AI images or galleries.
  ensureIndustryImages(site,prompt);
  // On a brand-new website, replace AI-supplied/legacy remote stock images with
  // fresh industry-matched, attributed Openverse photos. Keep embedded user uploads.
  if(replaceGeneratedImages){
    const clearGeneratedImages=blocks=>(Array.isArray(blocks)?blocks:[]).map(block=>{
      if(!block||typeof block!=='object')return block;
      const copy={...block};
      if(typeof copy.image==='string'&&(copy.image.startsWith('http://')||copy.image.startsWith('https://'))){
        delete copy.image;delete copy.imageAttribution;delete copy.imageCreditUrl;delete copy.imageAlt;
      }
      if(Array.isArray(copy.images))copy.images=copy.images.filter(item=>{
        const url=typeof item==='string'?item:item&&item.url;
        return typeof url==='string'&&!(url.startsWith('http://')||url.startsWith('https://'));
      });
      if(Array.isArray(copy.items))copy.items=copy.items.map(item=>{
        if(!item||typeof item!=='object')return item;
        const next={...item};
        if(typeof next.image==='string'&&(next.image.startsWith('http://')||next.image.startsWith('https://'))){
          delete next.image;delete next.imageAttribution;delete next.imageCreditUrl;delete next.imageAlt;
        }
        return next;
      });
      return copy;
    });
    site.blocks=clearGeneratedImages(site.blocks);
    if(Array.isArray(site.pages))site.pages=site.pages.map(page=>page&&typeof page==='object'?{...page,blocks:clearGeneratedImages(page.blocks)}:page);
  }
  const heroBlock=site.blocks.find(b=>b&&b.type==='hero');
  const explicitHeroImage=/hero|forside|baggrund|background|cover|banner/i.test(String(prompt||''));
  const needsHero=!!heroBlock&&(!heroBlock.image||explicitHeroImage);
  const gallery=site.blocks.find(b=>b&&b.type==='gallery');
  const explicitImageRequest=/billede|billeder|foto|photos|images|image|gallery|galleri|picture|visuals/i.test(String(prompt||''));
  const needsGallery=explicitImageRequest||!!(gallery&&(!Array.isArray(gallery.images)||gallery.images.length<3));
  if(!needsHero&&!needsGallery)return site;
  try{
    const terms=imageSearchTerms(prompt);
    const responses=await Promise.all(terms.slice(0,explicitImageRequest?3:2).map(async query=>{const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),6500);try{const r=await fetch('/api/images',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,limit:explicitImageRequest?8:4}),signal:controller.signal});return r.ok?await r.json():null;}catch(_){return null;}finally{clearTimeout(timer);}}));
    const media=responses.flatMap(r=>r&&Array.isArray(r.images)?r.images:[]);
    const unique=Array.from(new Map(media.filter(x=>x&&x.url).map(x=>[x.url,x])).values());
    if(!unique.length)return site;
    const hero=site.blocks.find(b=>b&&b.type==='hero');
    if(hero&&needsHero){const x=unique.shift();hero.image=x.url;hero.imageAttribution=x.attribution;hero.imageCreditUrl=x.creditUrl;}
    const about=site.blocks.find(b=>b&&b.type==='about');
    if(about&&!about.image&&unique.length){const x=unique.shift();about.image=x.url;about.imageAttribution=x.attribution;about.imageCreditUrl=x.creditUrl;}
    // Keep the image count deliberate: one hero, one supporting about image,
    // and one service-card image by default. More are added only on explicit request.
    let serviceImages=0;const serviceImageLimit=explicitImageRequest?3:1;
    for(const section of site.blocks.filter(b=>b&&['services','features'].includes(b.type))){
      for(const item of (Array.isArray(section.items)?section.items:[])){
        if(serviceImages>=serviceImageLimit)break;
        if(!item.image&&unique.length){const x=unique.shift();item.image=x.url;item.imageAlt=item.t||section.title||'Business service';item.imageAttribution=x.attribution;item.imageCreditUrl=x.creditUrl;serviceImages++;}
      }
      if(serviceImages>=serviceImageLimit)break;
    }
    // A small number of sub-page hero images is enough; avoid decorating every page with another photo.
    let subPageImages=0;const subPageImageLimit=explicitImageRequest?2:1;
    for(const page of (Array.isArray(site.pages)?site.pages:[])){
      if(!page||!Array.isArray(page.blocks)||subPageImages>=subPageImageLimit)continue;
      const pageHero=page.blocks.find(b=>b&&b.type==='hero');
      if(pageHero&&!pageHero.image&&unique.length){const x=unique.shift();pageHero.image=x.url;pageHero.imageAttribution=x.attribution;pageHero.imageCreditUrl=x.creditUrl;subPageImages++;}
    }
    if(needsGallery){
      const images=unique.slice(0,explicitImageRequest?4:3).map(x=>({url:x.url,attribution:x.attribution,creditUrl:x.creditUrl}));
      if(images.length){
        if(!gallery)site.blocks.push({id:'gallery-'+Math.random().toString(36).slice(2,9),type:'gallery',title:'Galleri',images});
        else gallery.images=images;
      }
    }
  }catch(error){console.warn('Industry image search unavailable:',error&&error.message||error)}
  return site;
}
function enforceImmersiveInvariants(site, promptContext='') {
  if(!site||typeof site!=='object')return site;
  site.meta=site.meta&&typeof site.meta==='object'?site.meta:{};
  site.meta.animation={...(site.meta.animation||{}),level:'immersive',scroll:true,floatingImages:true,threeD:true,animatedText:true};
  const homeBlocks=Array.isArray(site.blocks)?site.blocks:[];
  const homeTemplate=homeBlocks.find(b=>b&&b.type==='threeD')||null;
  const context=[promptContext,site.meta.title,site.meta.description,...homeBlocks.flatMap(b=>[b&&b.title,b&&b.text])].join(' ').toLowerCase();
  const industryJourney=/barber|barbershop|barber shop|barber[ií]a|barbero|peluquer[ií]a|peluquero|frisør|frisørsalon|hairdresser|hair salon|hårsalon/.test(context)?'barber':
    /hussalg|boligsalg|ejendomsmægler|inmobiliaria|agente inmobiliario|bienes raíces|venta de casas|bolig|ejendom|property|real estate|architect|arquitecto|arquitectura|arkitekt|house sale|homes for sale|home builder|byggefirma/.test(context)?'home':
    /clothing|fashion|tøjshop|tøjbutik|modebutik|tienda de ropa|ropa|moda|boutique|apparel|garment|fashion store|clothing store|retail brand/.test(context)?'clothing':
    /gym|fitness|fitnesscenter|fitness centre|gimnasio|entrenamiento|entrenador personal|yoga|pilates|sportsklub|sports club|træningscenter|personlig træner|personal trainer/.test(context)?'gym':
    /restaurant|restaurante|cafe|café|cafeter[ií]a|hotel|hospitality|food|comida|bistro|bistr[oó]|takeaway/.test(context)?'restaurant':
    /autoværksted|automekaniker|bilværksted|bilmekaniker|mekaniker|taller mec[aá]nico|mec[aá]nico|concesionario|coche|coches|autom[oó]vil|mechanic|automotive|garage|car dealer|auto repair|car repair/.test(context)?'automotive':
    /maler|painting|painter|decorator|pintor|pintura|elektriker|electrician|electricista|plumber|fontanero|fontaner[ií]a|tømrer|snedker|carpenter|carpintero|carpinter[ií]a|albañil|albañiler[ií]a|reformas|contractor|håndværker|handyman/.test(context)?'trade':'generic';
  const industryScene=/automekaniker|autoværksted|bilværksted|bilmekaniker|mekaniker|taller mec[aá]nico|mec[aá]nico|concesionario|coche|coches|autom[oó]vil|mechanic|automotive|garage|car repair/.test(context)?'mechanic':
    /barber|barbershop|barber shop|barber[ií]a|barbero/.test(context)?'barber':
    /peluquer[ií]a|peluquero|frisør|frisørsalon|hairdresser|hair salon|beauty salon|skønhedssalon/.test(context)?'salon':
    /maler|painting|painter|decorator|pintor|pintura/.test(context)?'painter':
    /tømrer|snedker|carpenter|carpintero|carpinter[ií]a|woodwork|joinery/.test(context)?'carpenter':
    /vvs|blikkenslager|plumber|plumbing|fontanero|fontaner[ií]a/.test(context)?'plumber':
    /elektriker|electrician|electricista|el-installatør/.test(context)?'electrician':
    /murer|bricklayer|masonry|construction|bygge|entreprenør|albañil|albañiler[ií]a|reformas/.test(context)?'construction':
    /ejendomsmægler|boligsalg|hussalg|inmobiliaria|agente inmobiliario|bienes raíces|real estate|realtor|property/.test(context)?'property':industryJourney;
  const industryShape='walkthrough';
  const ensurePage=(blocks,label,isHome)=>{
    let list=Array.isArray(blocks)?blocks.filter(b=>!b||b.type!=='garage3D'):[];
    if(!isHome)return list.filter(b=>!b||b.type!=='threeD');
    let first=list.find(b=>b&&b.type==='threeD'&&b.shape==='walkthrough')||list.find(b=>b&&b.type==='threeD');
    list=list.filter(b=>!b||b.type!=='threeD'||b===first);
    if(!first){
      if(homeTemplate){
        first={...structuredClone(homeTemplate),id:uid(),scrollMode:true};
      }else{
        const english=String(site.meta.language||'da').toLowerCase().startsWith('en');
        const automotive=industryJourney==='automotive';
        first={id:uid(),type:'threeD',title:automotive?(english?'Explore the vehicle in 3D':'Oplev bilen i 3D'):(english?'Explore in 3D':'Oplev det i 3D'),
          text:automotive?(english?'Explore the vehicle from every angle.':'Udforsk bilen fra alle vinkler.'):(english?'A scroll-responsive 3D scene created for this business.':'En scrollstyret 3D-scene skabt til denne virksomhed.'),
          shape:industryShape,journey:industryJourney,color:(site.meta.theme&&site.meta.theme.accent)||'#6D7CFF',scrollMode:true,modelData:'',modelFormat:'glb',
          ...(automotive?{modelAsset:'car',modelName:'Sport Sedan'}:{})};
      }
      const heroIndex=list.findIndex(b=>b&&b.type==='hero');
      list.splice(heroIndex>=0?heroIndex+1:0,0,first);
    }
    // The first 3D scene is the single industry-specific exterior-to-interior journey.
    first.shape='walkthrough';
    first.modelData='';
    first.modelUrl='';
    first.modelAsset=industryJourney==='barber'?'barber-chair':industryJourney==='automotive'?'car':'';
    first.modelProvider=first.modelAsset?'vinish.dev':'';
    first.modelLicense='';
    first.journey=industryJourney;
    first.sceneVariant=industryScene;
    first.scrollMode=true;
    return list;
  };
  site.blocks=ensurePage(site.blocks,'home',true);
  if(Array.isArray(site.pages))site.pages=site.pages.map(page=>{
    if(!page||typeof page!=='object')return page;
    return {...page,blocks:ensurePage(page.blocks,page.slug||page.title||'page',false)};
  });
  return site;
}
function keepImages(previousSite, nextSite) {
  if (!nextSite || !Array.isArray(nextSite.blocks)) return nextSite;
  const previous = new Map(((previousSite && previousSite.blocks) || [])
    .filter(block => block && block.id).map(block => [String(block.id), block]));
  nextSite.blocks = nextSite.blocks.map(block => {
    if (!block || typeof block !== 'object') return block;
    const old = previous.get(String(block.id));
    if (!old) return block;
    const copy = { ...block };
    if (!copy.image && old.image) copy.image = old.image;
    if ((!Array.isArray(copy.images) || !copy.images.length) && Array.isArray(old.images)) copy.images = old.images;
    return copy;
  });
  return nextSite;
}
async function generate(){
  // One build at a time. Never let optional image or cloud services hold the UI open.
  if(S.busy)return;
  const f=S.form;
  if(!f.name.trim()){S.err='Skriv et navn til projektet.';return render()}
  if(!String(f.desc||'').trim()){S.err='Beskriv først hjemmesiden, du vil bygge.';return render()}
  if(Credits.balance()<Credits.cost.generate){S.err='Du har ikke nok credits.';return render()}
  S.err='';S.busy=true;render();
  try {
    const result=await AI.generate({
      name:f.name.trim(),description:f.desc.trim(),style:f.style,industry:f.ind||'',
      city:(f.city||'').trim(),services:(f.svc||'').trim(),tone:f.tone||'Professionel',
      language:f.lang||'Dansk',color:f.color||'',background:f.background||'',
      phone:(f.phone||'').trim()||(f.desc.match(RX_TEL)||[''])[0].trim()||Settings.get().phone,
      email:(f.email||'').trim()||(f.desc.match(RX_MAIL)||[''])[0]||Settings.get().email
    });
    if(!result||!result.site||!Array.isArray(result.site.blocks)){
      throw new Error('Generatoren returnerede ikke en gyldig hjemmeside. Prøv igen.');
    }
    const site=result.site;
    site.meta=site.meta&&typeof site.meta==='object'?site.meta:{};
    site.meta.language=({Dansk:'da',English:'en',Español:'es',Deutsch:'de',Français:'fr'})[f.lang||'Dansk']||'da';
    const promptText=[f.name,f.desc,f.ind,f.svc].filter(Boolean).join(' ');

    // Keep the 3D/business structure valid before optional media enrichment.
    enforceImmersiveInvariants(site,promptText);
    // Image enrichment is optional. Its own requests are time-bounded below.
    await enrichIndustryImages(site,promptText,true);
    enforceImmersiveInvariants(site,promptText);

    const now=Date.now();
    const p={
      v:1,id:newProjectId(),ownerId:Session.user().id,
      workspaceMode:Storage.get('pw.workMode','clients')==='own'?'own':'clients',
      name:f.name.trim(),status:'draft',domain:null,plan:'free',
      createdAt:now,updatedAt:now,site,history:[],future:[],
      chat:[{r:'u',t:f.desc.trim()},{r:'ai',t:(result.reply||'Din hjemmeside er klar. Skriv, hvad du vil ændre.')}]
    };
    if(result.reply)p.chat=[{r:'u',t:f.desc.trim()},{r:'ai',t:result.reply}];

    // Projects.save writes localStorage synchronously. Do not await its Supabase
    // queue here: the editor must open even if the cloud is slow or unavailable.
    const cloudSave=Projects.save([p,...Projects.all()]);
    Credits.spend('generate');
    S.id=p.id;Storage.set('pw.activeProject',p.id);
    S.form={name:'',desc:'',style:'Moderne'};
    S.busy=false;S.view='builder';S.miniTab='edit';render();

    Promise.resolve(cloudSave)
      .then(async()=>{
        if(window.PWDB&&window.PWDB.flush)await window.PWDB.flush();
        window.__pwCloudError=null;
      })
      .catch(saveError=>{
        console.error('New project cloud save failed:',saveError);
        window.__pwCloudError=saveError.message||'Projektet kunne ikke synkroniseres til skyen.';
        banner('Hjemmesiden er oprettet og gemt lokalt. Cloud-gemningen prøver igen senere.');
      });
  } catch(error) {
    console.error('Website generation failed:',error);
    S.busy=false;
    S.err=error&&error.message?error.message:'AI-generatoren kunne ikke færdiggøre hjemmesiden. Prøv igen.';
    render();
  }
}
async function send(t){
  t=String(t||'').trim();if(!t||S.busy)return;
  const p=getP();
  if(!p||!p.id){S.busy=false;S.err='Den valgte hjemmeside kunne ikke genfindes. Din besked er ikke sendt. Gå til Dashboard, og åbn projektet igen.';banner(S.err);render();return}
  if(Credits.balance()<Credits.cost.edit){upd(p.id,q=>{q.chat=Array.isArray(q.chat)?q.chat:[];q.chat.push({r:'u',t},{r:'ai',t:'Du har ikke flere credits til at udføre ændringen. Din besked er gemt.'})});return render()}
  const conversation=[...(p.chat||[]).slice(-13),{r:'u',t}];
  upd(p.id,q=>{q.chat=Array.isArray(q.chat)?q.chat:[];q.chat.push({r:'u',t})});
  S.busy=true;S.chatStatus='Jeg har modtaget din besked. Jeg arbejder på hjemmesiden nu…';render();
  try {
    const r=await AI.edit(p.site,t,conversation);
    if(!r||!r.site||!Array.isArray(r.site.blocks)){
      const reply=String(r&&r.reply||'Jeg kunne ikke bekræfte, at ændringen blev gennemført. Prøv at formulere ønsket lidt anderledes.');
      upd(p.id,q=>{q.chat=Array.isArray(q.chat)?q.chat:[];q.chat.push({r:'ai',t:reply})});
    } else {
      keepImages(p.site,r.site);r.site=await enrichIndustryImages(r.site,[p.name,t].join(' '));
      enforceImmersiveInvariants(r.site,[p.name,t].join(' '));

      const reply=String(r.reply||'Færdigt — jeg har opdateret hjemmesiden efter din besked. Kig i previewet, og fortæl mig, hvis du vil have flere ændringer.');
      upd(p.id,q=>{q.chat=Array.isArray(q.chat)?q.chat:[];q.history=[...(q.history||[]),q.site].slice(-30);q.future=[];q.site=r.site;q.chat.push({r:'ai',t:reply});Credits.spend('edit')});
    }
  } catch(error) {
    upd(p.id,q=>{q.chat=Array.isArray(q.chat)?q.chat:[];q.chat.push({r:'ai',t:'Jeg kunne ikke gennemføre ændringen: '+(error.message||'AI-forbindelsen svarede ikke. Din hjemmeside er ikke ændret.')})});
  }
  S.busy=false;S.chatStatus='';render();
  if(window.PWDB&&window.PWDB.flush){Promise.resolve().then(()=>window.PWDB.flush()).then(()=>{window.__pwCloudError=null;}).catch(syncError=>{window.__pwCloudError=syncError.message||'Cloud sync failed';banner('Ændringen er gemt lokalt, men cloud-sync er forsinket. Den prøver igen senere.');});}
}
async function hist(a){upd(S.id,q=>{const from=a==='undo'?q.history:q.future,to=a==='undo'?q.future:q.history;if(!from.length)return;to.push(q.site);q.site=from.pop()});if(window.PWDB&&window.PWDB.flush){try{await window.PWDB.flush()}catch(e){banner('Versionen er ændret lokalt, men cloud-sync fejlede.')}}}

document.addEventListener('click',e=>{
  const target=e.target&&e.target.nodeType===1?e.target:e.target&&e.target.parentElement;
  const b=target&&target.closest&&target.closest('[data-act]');
  if(!b)return;
  const a=b.dataset.act,id=b.dataset.id;
  if(a==='bookRefresh'){window.PWDB.listBookings().then(x=>{S.bookings=x;render()}).catch(err=>banner('Kunne ikke hente bookinger: '+err.message));return}
  if(a==='bookStatus'){window.PWDB.updateBookingStatus(id,b.dataset.status).then(()=>window.PWDB.listBookings()).then(x=>{S.bookings=x;banner('Bookingstatus er opdateret.');render()}).catch(err=>banner('Kunne ikke opdatere booking: '+err.message));return}
  if(a==='grp'){const st=Storage.get('pw.nav',{});st[b.dataset.g]=st[b.dataset.g]===0?1:0;Storage.set('pw.nav',st);return render()}
  if(a==='sub'){const st=Storage.get('pw.nav',{}),k='s:'+b.dataset.k;st[k]=st[k]===1?0:1;Storage.set('pw.nav',st);return render()}
  if(ext2(a,b)||ext(a,b))return render();
  if(a==='renameStart'){const p=Projects.all().find(x=>x.id===id);if(p){S.renameId=id;S.renameValue=p.name||''}return render()}
  if(a==='renameCancel'){S.renameId=null;S.renameValue='';return render()}
  if(a==='renameSave'){const name=String(S.renameValue||'').trim().slice(0,80),all=Projects.all(),p=all.find(x=>x.id===id);if(!p||!name){banner('Skriv et projektnavn før du gemmer.');return render()}p.name=name;p.updatedAt=Date.now();Projects.save(all);S.renameId=null;S.renameValue='';banner('Projektnavnet er opdateret.');return render()}
  if(a==='duplicate'){duplicateProject(id);return render()}
  if(a==='gen')return generate();
  if(a==='dashGen'){const prompt=String(S.dashPrompt||'').trim();if(!prompt){S.err='Beskriv først, hvad du gerne vil bygge.';return render()}const words=prompt.replace(/^(build|create|make|lav|byg|opret)\s+(a|an|en|et)?\s*(website|site|hjemmeside|app|applikation)?\s*(for|til)?\s*/i,'').trim().split(/\s+/).slice(0,6).join(' ');S.form={...S.form,name:(words||'Nyt projekt').slice(0,48),desc:prompt,style:'Moderne'};S.err='';S.view='new';return generate()}

  if(a==='list'){S.view='dash';S.del=null}
  else if(a==='new'){S.view='new';S.err=''}
  else if(a==='del'){Projects.save(Projects.all().filter(p=>String(p.id)!==String(id)));if(window.PWDB&&window.PWDB.deleteProject)window.PWDB.deleteProject(id).catch(err=>banner('Projektet kunne ikke slettes i skyen: '+err.message));if(String(S.id)===String(id)){S.id=null;Storage.set('pw.activeProject',null)}S.del=null;banner('Project deleted from your workspace.')}
  else if(a==='undo'||a==='redo')hist(a);
  else if(a==='dev')S.device=b.dataset.d;
  render();
});
document.addEventListener('input',e=>{const d=e.target.dataset;if(d.renameInput!==undefined)S.renameValue=e.target.value;if(d.f)S.form[d.f]=e.target.value;if(e.target.matches('[data-dash-prompt]'))S.dashPrompt=e.target.value;if(e.target.matches('[data-dash-search]'))S.dashSearch=e.target.value;if(e.target.matches('[data-template-q]'))S.templateQuery=e.target.value;if(d.g)S.cf[d.g]=e.target.value;if(d.lf)S.leadForm[d.lf]=e.target.value;if(e.target.matches('[data-only-book-date]'))S.onlyCallBookingDate=e.target.value;if(e.target.matches('[data-only-book-time]'))S.onlyCallBookingTime=e.target.value;if(e.target.matches('[data-lead-query]'))S.leadQuery=e.target.value;if(e.target.id==='rs')S.rv=e.target.value});
document.addEventListener('input',e=>{if(e.target.matches('[data-dash-search],[data-template-q]')){const selector=e.target.matches('[data-dash-search]')?'[data-dash-search]':'[data-template-q]',value=e.target.value,at=e.target.selectionStart;render();const next=document.querySelector(selector);if(next){next.focus();try{next.setSelectionRange(at,at)}catch(_){}}}});
document.addEventListener('change',async e=>{
 const mediaInput=e.target&&e.target.closest&&e.target.closest('[data-media-upload]');
 if(mediaInput){const file=mediaInput.files&&mediaInput.files[0];if(!file)return;const type=file.type||'';if(!/^image\/(jpeg|png|webp|gif)$/i.test(type)){banner('Brug JPG, PNG, WebP eller GIF.');mediaInput.value='';return}if(file.size>20*1024*1024){banner('Billedet er for stort. Maksimum er 20 MB.');mediaInput.value='';return}try{if(!window.PWDB||!window.PWDB.uploadAsset)throw new Error('Cloud storage er ikke klar.');const url=await window.PWDB.uploadAsset(file,S.id);const pageIndex=Number(mediaInput.dataset.mediaPage),blockIndex=Number(mediaInput.dataset.mediaBlock);upd(S.id,q=>{q.history=[...(q.history||[]),structuredClone(q.site)].slice(-30);q.future=[];const list=pageIndex>=0?(q.site.pages||[])[pageIndex]?.blocks:q.site.blocks;const block=list&&list[blockIndex];if(!block)return;if(mediaInput.dataset.mediaKey==='images'){block.images=Array.isArray(block.images)?block.images:[];const imageIndex=Number(mediaInput.dataset.mediaIndex);if(imageIndex<0)block.images.push(url);else block.images[imageIndex]=url}else if(mediaInput.dataset.mediaKey==='itemImage'){const imageIndex=Number(mediaInput.dataset.mediaIndex);if(block.items&&block.items[imageIndex])block.items[imageIndex].image=url}else block.image=url});try{await window.PWDB.flush()}catch(syncError){banner('Billedet er uploadet, men projektændringen kunne ikke synkroniseres.');return}banner('Billedet er uploadet og gemt i Supabase Storage.')}catch(error){banner('Upload fejlede: '+(error.message||'Ukendt fejl'))}finally{mediaInput.value='';render()}return}
 const input=e.target&&e.target.closest&&e.target.closest('[data-three-model]');if(!input)return;const file=input.files&&input.files[0];if(!file)return;const index=Number(input.dataset.threeModel);if(file.size>20*1024*1024){banner('3D-modellen er for stor. Maksimum er 20 MB.');input.value='';return}if(!/\.(glb|gltf)$/i.test(file.name)){banner('Vælg en GLB- eller GLTF-fil.');input.value='';return}try{if(!window.PWDB||!window.PWDB.uploadAsset)throw new Error('Cloud storage er ikke klar.');const url=await window.PWDB.uploadAsset(file,S.id);upd(S.id,q=>{const block=q.site.blocks[index];if(!block||block.type!=='threeD')return;q.history=[...(q.history||[]),structuredClone(q.site)].slice(-30);q.future=[];block.modelData='';block.modelUrl=url;block.modelFormat=/\.gltf$/i.test(file.name)?'gltf':'glb';block.modelName=file.name});try{await window.PWDB.flush()}catch(syncError){banner('3D-modellen er uploadet, men projektændringen kunne ikke synkroniseres.');return}banner('3D-modellen er uploadet og gemt i Supabase Storage.')}catch(error){banner('Upload fejlede: '+(error.message||'Ukendt fejl'))}finally{input.value='';render()}
});
document.addEventListener('change',e=>{const d=e.target.dataset,v=e.target.value;
  if(d.dashSort!==undefined){S.dashSort=v;render();return}
  if(d.proj!==undefined){const p=Projects.all().find(x=>String(x.id)===String(v));S.id=p?p.id:null;Storage.set('pw.activeProject',S.id);if(p){S.view='builder';if(!['edit','builder','customize','media','preview','history'].includes(S.miniTab))S.miniTab='edit'}render();return}
  if(d.studioTheme){upd(S.id,q=>{q.history=[...q.history,structuredClone(q.site)].slice(-30);q.future=[];q.site.meta=q.site.meta||{};q.site.meta.theme=q.site.meta.theme||{};q.site.meta.theme[d.studioTheme]=v;if(d.studioTheme==='background')q.site.meta.theme.backgroundStyle=v;if(d.studioTheme==='mode'){const dark=v==='dark';q.site.meta.theme.background=dark?'#0E1320':'#FFFFFF';q.site.meta.theme.backgroundStyle=q.site.meta.theme.background;q.site.meta.theme.surface=dark?'#171E30':'#F5F7FB';q.site.meta.theme.text=dark?'#E8ECF5':'#101828'}})}
  else if(d.studioAnimation!==undefined){upd(S.id,q=>{q.history=[...q.history,structuredClone(q.site)].slice(-30);q.future=[];q.site.meta=q.site.meta||{};q.site.meta.animation=q.site.meta.animation||{};q.site.meta.animation.level=v})}
  else if(d.mediaBlock!==undefined){const pageIndex=Number(d.mediaPage),blockIndex=Number(d.mediaBlock);upd(S.id,q=>{q.history=[...q.history,structuredClone(q.site)].slice(-30);q.future=[];const list=pageIndex>=0?(q.site.pages||[])[pageIndex]?.blocks:q.site.blocks;const block=list&&list[blockIndex];if(!block)return;if(d.mediaKey==='images'){block.images=Array.isArray(block.images)?block.images:[];const index=Number(d.mediaIndex);if(index<0){if(v.trim())block.images.push(v.trim())}else block.images[index]=v.trim()}else if(d.mediaKey==='itemImage'){const index=Number(d.mediaIndex);if(block.items&&block.items[index])block.items[index].image=v.trim()}else block.image=v.trim()})}
  else if(d.b!==undefined){upd(S.id,q=>{q.history=[...q.history,structuredClone(q.site)].slice(-30);q.future=[];const b=q.site.blocks[+d.b];if(d.i!==undefined){const arr=Array.isArray(b[d.k])?b[d.k]:b.items;if(d.ik)arr[+d.i][d.ik]=v;else arr[+d.i]=v}else b[d.k]=v})}
  else if(d.dom)upd(d.dom,q=>{q.domain=v.trim()||null});
  else if(d.cp)upd(d.cp,q=>{q.customerId=v||null});
  else if(d.cu){const c=Customers.all(),u=c.find(x=>x.id===d.cu);if(u){u[d.cf]=v;Customers.save(c)}}
  else if(d.s)Settings.set(d.s,v);
  else if(e.target.matches('[data-lead-query]'))S.leadQuery=v;
  else return;
  render()});
/* ===== Oprettelse: flere felter og bedre forståelse af beskrivelsen ===== */
const PAL={Blå:'#2540D9',Himmel:'#38A3F1',Turkis:'#0E9AA7',Mint:'#2BB48D',Grøn:'#1E8E5A',Gul:'#E3B505',Orange:'#E8730C',Rød:'#D12C3F',Pink:'#D6457F',Lilla:'#7B3FD1',Brun:'#8A5A3B',Guld:'#C9A24B',Navy:'#1E3A8A',Sort:'#111111'};
const INDS=['','Restaurant/café','Frisør/skønhed','Håndværker','Konsulent/rådgiver','Webshop/butik','Sundhed/træning'];
const TONES=['Professionel','Venlig','Eksklusiv','Energisk'];
const RX_MAIL=/[\w.+-]+@[\w-]+\.[\w.-]+/,RX_TEL=/(?:\+45\s?)?(?:\d{2}\s?){4}/;
document.addEventListener('click',e=>{const b=e.target.closest('[data-x="fcol"]');if(b){S.form={...S.form,color:b.dataset.c};render()}});
/* ===== Farver: hjemmesidens design og dashboardets accentfarve ===== */
const swatch=(x,n,h,on)=>`<button type="button" class="swb" data-x="${x}" data-c="${h}" title="${n}" aria-label="${n}" aria-pressed="${on}" style="background:${h}"></button>`;
function designCard(p){const t=p.site.meta.theme,ac=String(t.accent).toLowerCase();
  return `<div class="card" style="margin-bottom:.8rem"><strong>Design</strong>
  <div class="sw" style="margin:.6rem 0"><span>Accentfarve</span>${Object.entries(PAL).map(([n,h])=>swatch('acc',n,h,ac===h.toLowerCase())).join('')}<input type="color" data-th="accent" value="${esc(t.accent||'#2540D9')}" title="Egen accentfarve" aria-label="Egen accentfarve"></div>
  <div class="sw" style="margin:.6rem 0"><span>Baggrundsfarve</span><input type="color" data-th="background" value="${/^#[0-9a-fA-F]{6}$/.test(t.background||'')?t.background:'#FFFFFF'}" title="Vælg hjemmesidens baggrundsfarve" aria-label="Vælg hjemmesidens baggrundsfarve"></div>
  <div class="row"><button class="btn ${t.mode==='light'?'':'ghost'}" data-x="mode" data-v="light">Lys</button><button class="btn ${t.mode==='dark'?'':'ghost'}" data-x="mode" data-v="dark">Mørk</button><button class="btn ${t.font==='sans'?'':'ghost'}" data-x="font" data-v="sans">Sans</button><button class="btn ${t.font==='serif'?'':'ghost'}" data-x="font" data-v="serif">Serif</button></div></div>`}
function setTheme(k,v){upd(S.id,q=>{q.history=[...q.history,structuredClone(q.site)].slice(-30);q.future=[];q.site.meta.theme[k]=v})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b)return;const d=b.dataset;
  if(d.x==='uiacc'){Settings.set('accent',d.c);render()}
  else if(d.x==='uireset'){Settings.set('accent','');render()}
  else if(d.x==='acc'){setTheme('accent',d.c);render()}
  else if(d.x==='mode'||d.x==='font'){setTheme(d.x,d.v);render()}});
document.addEventListener('change',e=>{const d=e.target.dataset;if(d.uiColor&&/^#[0-9a-fA-F]{6}$/.test(e.target.value)){Settings.set('accent',e.target.value);render()}else if(d.s){Settings.set(d.s,e.target.value);render()}else if(d.th&&/^#[0-9a-fA-F]{6}$/.test(e.target.value)){setTheme(d.th,e.target.value);if(d.th==='background'){const n=parseInt(e.target.value.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255,bright=(r*299+g*587+b*114)/1000;setTheme('surface',bright>155?'#FFFFFF':'#252A35');setTheme('text',bright>155?'#111111':'#FFFFFF');}render()}});
/* ===== Menu: farvegrupper, tællere og søgning ===== */
const GC={Dashboard:'#2540D9','Domæner og publicering':'#0E9AA7','Credits og abonnementer':'#E8730C',Finance:'#1E8E5A',System:'#6B7280','Lead værktøjer':'#7B3FD1'};
const NC={leads:'#8B6CFF',dash:'#2540D9',domains:'#0E9AA7',credits:'#E8730C',finance:'#1E8E5A',stats:'#38A3F1',settings:'#6B7280',colors:'#D6457F',contact:'#0E9AA7',adminp:'#7B3FD1',admin:'#7B3FD1',backup:'#8A5A3B'};
const CNT={list:()=>Projects.all().length,customers:()=>Customers.all().length,leads:()=>Storage.get('pw.leads',[]).length};
document.addEventListener('input',e=>{if(e.target.dataset.q!==undefined){S.q=e.target.value;render()}});
document.addEventListener('change',e=>{if(e.target.dataset.leadFilter!==undefined){S.leadFilter=e.target.value;render()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.q!==undefined){const f=$('.side .nv:not(.par)');if(f){S.q='';f.click()}}});
/* ===== Menu v2: undermenuer, hjemmeside-vælger og egne sider til redigering ===== */
const PT={edit:'AI Chat Editor',builder:'AI Website Builder',customize:'Tilpas design',media:'Billeder',preview:'Forhåndsvisning',history:'Versionshistorik'};
GC.Redigering='#0E9AA7';
function projPick(){return `<select class="ms" data-proj aria-label="Valgt hjemmeside"><option value="">Vælg hjemmeside…</option>${Projects.all().map(p=>`<option value="${p.id}" ${String(p.id)===String(S.id)?'selected':''}>${esc(p.name)}</option>`).join('')}</select>`}
const NAV_ICONS={
  dash:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  new:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 22h8M12 18v4M12 8v6M9 11h6"/>',
  mini:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 22h8M12 18v4M7 8h10"/>',
  customers:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  leads:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M8 10.5h5M10.5 8v5"/>',
  domains:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
  credits:'<circle cx="12" cy="12" r="9"/><path d="M16 8.5c-.7-.7-1.8-1.1-3.2-1.1-1.7 0-2.8.8-2.8 2s1 1.8 2.8 2.1 2.8.9 2.8 2.1-1.1 2-2.8 2c-1.4 0-2.5-.4-3.2-1.1M12.8 5.5v13"/>',
  stats:'<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 6-7"/>',
  finance:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
  settings:'<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z"/>',
  colors:'<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.7-3.1 1.8 1.8 0 0 1 1.5-2.9H18a3 3 0 0 0 3-3c0-5-4-9-9-9Z"/><circle cx="7.5" cy="10" r="1"/><circle cx="11" cy="6.5" r="1"/><circle cx="16" cy="8" r="1"/>',
  contact:'<path d="M4 13v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="12" width="4" height="7" rx="2"/><rect x="17" y="12" width="4" height="7" rx="2"/><path d="M17 19a5 5 0 0 1-5 3h-1"/>',
  adminp:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
  admin:'<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z"/>',

  group:'<path d="M4 5h16M4 12h16M4 19h16"/>'
};
function navIcon(k){return `<svg class="nav-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAV_ICONS[k]||NAV_ICONS.group}</svg>`}
function navHtml(){
 const mode=Storage.get('pw.workMode','clients')==='own'?'own':'clients';
 const item=(key,label)=>`<button class="sd-side-link ${(S.view===key||(key==='dash'&&S.view==='list')||(S.view==='mini'&&S.miniTab===key))?'active':''}" data-act="go" data-v="${key}"><span class="sd-side-icon">${navIcon(key)}</span><span>${label}</span>${key==='new'?'<em>NEW</em>':''}</button>`;
 return `<div class="sd-side-section-label">MENU</div>
 ${item('dash','Dashboard')}${item('new','Builder')}${item('leads','Lead Finder')}${item('domains','Domains')}${item('finance','Finance')}${item('whatsnew',"What's new")}${item('help','Help')}
 <div class="sd-side-account-label">ACCOUNT</div>${item('settings','Settings')}`;
}
const finMode=(m,title)=>{const h=vFin(),i=k=>h.indexOf('<!--'+k+'-->'),sl=(a,b)=>h.slice(i(a)+a.length+7,b?i(b):h.length);
  const head=h.slice(0,i('KPI')).replace('<h1>Finance</h1>','<h1>'+title+'</h1>');
  return head+(m==='o'?sl('KPI','FORM'):m==='l'?sl('FORM','CUST')+sl('LIST'):sl('CUST','LIST'))};
const PW_FIN_KEY='pw.financeProfile';function pwFinData(){var p=Storage.get(PW_FIN_KEY,{step:1,business:'',person:'',email:'',phone:'',method:'card'});if(p.method==='stripe'||p.method==='mastercard')p.method='card';if(p.version!==2){p.methods=Array.isArray(p.methods)?p.methods:(p.method==='paypal'?['paypal']:['card']);p.completed=false;p.step=1;p.version=2;Storage.set(PW_FIN_KEY,p)}return p}
V.finance=()=>vFin();V.finance=function(){
var css="<style>\n.pw-finance-page{max-width:900px;margin:0 auto;padding:28px 22px;color:#182230}\n.pw-finance-page .pw-page-head{margin:0 0 25px}\n.pw-finance-page .pw-eyebrow{font-size:11px;font-weight:800;letter-spacing:.13em;color:#667085}\n.pw-finance-page .pw-page-head h1{font-size:34px;line-height:1.15;letter-spacing:-.035em;margin:9px 0;color:#111827}\n.pw-finance-page .pw-page-head p,.pw-finance-page .pw-fin-card>p{color:#667085;line-height:1.6;margin:0}\n.pw-finance-page .pw-stepper{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 20px}\n.pw-finance-page .pw-step{display:flex;align-items:center;gap:10px;padding:12px;border:1px solid #e5eaf1;border-radius:12px;background:#fff;color:#667085}\n.pw-finance-page .pw-step>span{display:grid;place-items:center;width:28px;height:28px;flex:0 0 28px;border-radius:50%;background:#f1f4f9;font-weight:800}\n.pw-finance-page .pw-step b{font-size:13px}\n.pw-finance-page .pw-step.active{border-color:#4058d6;background:#f7f8ff;color:#24358c}\n.pw-finance-page .pw-step.active>span,.pw-finance-page .pw-step.done>span{background:#4058d6;color:#fff}\n.pw-finance-page .pw-fin-card{padding:28px;border:1px solid #e6eaf0;border-radius:17px;background:#fff;box-shadow:0 12px 34px #1720330a}\n.pw-finance-page .pw-fin-card h2{font-size:21px;margin:0 0 7px;color:#111827}\n.pw-finance-page .pw-fin-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:17px;margin-top:22px}\n.pw-finance-page .pw-fin-field{display:grid;gap:8px;font-size:13px;font-weight:700;color:#344054}\n.pw-finance-page .pw-fin-field input{box-sizing:border-box;width:100%;min-height:46px;padding:11px 13px;border:1px solid #d9e0e9;border-radius:10px;font:inherit;font-weight:400}\n.pw-finance-page .pw-method-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;margin-top:22px}\n.pw-finance-page .pw-method{display:flex;align-items:center;gap:12px;min-height:62px;padding:16px;border:1px solid #e0e6ef;border-radius:12px;cursor:pointer;font-weight:700}\n.pw-finance-page .pw-method:has(input:checked){border-color:#4058d6;background:#f7f8ff}\n.pw-finance-page .pw-method small{margin-left:auto;color:#667085;font-weight:500}\n.pw-finance-page .pw-info-note{margin-top:17px;padding:13px 15px;border-radius:10px;background:#f5f7fb;color:#667085;font-size:12px;line-height:1.55}\n.pw-finance-page .pw-review-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 22px;margin-top:20px}\n.pw-finance-page .pw-review-list>div{display:flex;justify-content:space-between;gap:12px;padding:13px 0;border-bottom:1px solid #edf0f4;font-size:13px}\n.pw-finance-page .pw-review-list>div span{color:#667085}.pw-finance-page .pw-review-list>div b{text-align:right;overflow-wrap:anywhere}\n.pw-finance-page .pw-fin-actions{display:flex;align-items:center;gap:12px;margin-top:25px;padding-top:19px;border-top:1px solid #edf0f4}\n.pw-finance-page .pw-fin-actions .sp{flex:1}\n.pw-finance-page .pw-fin-actions .btn{min-height:43px;padding:0 20px;border-radius:10px;font-weight:700}\n.pw-finance-page .pw-live-pill{display:inline-block;margin-bottom:12px;padding:6px 9px;border-radius:20px;background:#eaf8f0;color:#16804a;font-size:10px;font-weight:800}\n@media(max-width:640px){.pw-finance-page{padding:18px 12px}.pw-finance-page .pw-step{display:grid;justify-items:center;gap:6px;padding:10px 3px}.pw-finance-page .pw-step b{font-size:11px}.pw-finance-page .pw-fin-fields,.pw-finance-page .pw-review-list,.pw-finance-page .pw-method-list{grid-template-columns:1fr}.pw-finance-page .pw-fin-card{padding:20px}}\n</style>";
var p=pwFinData(),n=Math.max(1,Math.min(3,+p.step||1));
var methods=['paypal','card'];
var selected=Array.isArray(p.methods)?p.methods:(p.method==='paypal'?['paypal']:['card']);
var methodLabel=function(v){return v==='paypal'?'PayPal':'Credit or debit card (Visa / Mastercard)'};
var methodList=selected.map(methodLabel).join(', ');
var field=function(k,label,type){return '<label class="pw-fin-field"><span>'+label+' *</span><input data-pw-fin="'+k+'" type="'+type+'" value="'+esc(p[k]||'')+'" required autocomplete="'+(k==='business'?'organization':k==='person'?'name':k==='email'?'email':'tel')+'"></label>'};
var steps=['Business Info','Payment Method','Review'];
var stepper='<div class="pw-stepper" aria-label="Setup progress">'+steps.map(function(x,i){return '<div class="pw-step '+(n===i+1?'active':n>i+1?'done':'')+'"><span>'+(n>i+1?'✓':i+1)+'</span><b>'+x+'</b></div>'}).join('')+'</div>';
var head='<header class="pw-page-head"><span class="pw-eyebrow">PRIME WEBS AI · FINANCE</span><h1>Set Up Your Business Details</h1><p>Set up your invoice details in three simple steps.</p></header>';
var body='';
if(n===1){
 body='<h2>Business Info</h2><p>Enter the details that should appear on your invoices.</p><div class="pw-fin-fields">'+field('business','Business Name','text')+field('person','Your Name','text')+field('email','Email','email')+field('phone','Phone Number','tel')+'</div>';
}else if(n===2){
 body='<h2>Payment Method</h2><p>Choose how your customers can pay invoices you send from PRIME WEBS AI. You can select one or both.</p><div class="pw-method-list">'+methods.map(function(m){return '<label class="pw-method"><input type="checkbox" data-pw-fin-method="'+m+'" '+(selected.includes(m)?'checked':'')+'> <span>'+(m==='paypal'?'PayPal':'Credit or debit card')+'</span>'+(m==='card'?'<small>Visa · Mastercard</small>':'')+'</label>'}).join('')+'</div><div class="pw-info-note">Card payments require a connected payment provider such as Stripe. PayPal requires a connected PayPal business account. Saving your choices here does not activate payment processing.</div>';
}else{
 body='<h2>Review &amp; Save</h2><p>Check your business details and payment methods before saving.</p><div class="pw-review-list">'+[['Business Name',p.business],['Your Name',p.person],['Email',p.email],['Phone Number',p.phone],['Payment Methods',methodList||'None selected']].map(function(x){return '<div><span>'+x[0]+'</span><b>'+esc(x[1]||'—')+'</b></div>'}).join('')+'</div><div class="pw-info-note">When you save, these details will be stored as your invoice business profile. Payment collection will only work after the relevant provider connection is completed.</div>';
}
if(p.completed){
 return css+'<section class="pw-finance-page"><header class="pw-page-head"><span class="pw-eyebrow">PRIME WEBS AI · FINANCE</span><h1>Business Details Saved</h1><p>Your invoice business profile has been saved.</p></header><section class="pw-fin-card"><div class="pw-live-pill">SAVED</div><div class="pw-review-list">'+[['Business Name',p.business],['Your Name',p.person],['Email',p.email],['Phone Number',p.phone],['Payment Methods',methodList]].map(function(x){return '<div><span>'+x[0]+'</span><b>'+esc(x[1]||'—')+'</b></div>'}).join('')+'</div><div class="pw-info-note">Payment processing is not active until the selected providers are connected and configured.</div><div class="pw-fin-actions"><button class="btn ghost" data-act="pwFinEdit">Edit Details</button><span class="sp"></span><button class="btn" data-act="go" data-v="invoices">Open Invoices →</button></div></section></section>';
}
return '<section class="pw-finance-page">'+head+stepper+'<section class="pw-fin-card">'+body+'<div class="pw-fin-actions">'+(n>1?'<button class="btn ghost" data-act="pwFinBack">Back</button>':'')+'<span class="sp"></span><button class="btn" data-act="'+(n===3?'pwFinFinish':'pwFinNext')+'">'+(n===3?'Save Profile':'Next →')+'</button></div></section></section>';
};
document.addEventListener('input',function(e){var k=e.target.dataset.pwFin;if(k){var p=pwFinData();p[k]=e.target.value;Storage.set(PW_FIN_KEY,p)}});
document.addEventListener('change',function(e){var k=e.target.dataset.pwFin;if(k){var p=pwFinData();p[k]=e.target.value;Storage.set(PW_FIN_KEY,p)}var m=e.target.dataset.pwFinMethod;if(m){var p=pwFinData();var arr=Array.isArray(p.methods)?p.methods:(p.method==='paypal'?['paypal']:['card']);p.methods=e.target.checked?Array.from(new Set(arr.concat(m))):arr.filter(function(x){return x!==m});p.method=p.methods[0]||'';Storage.set(PW_FIN_KEY,p)}});
document.addEventListener('click',function(e){var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;if(a==='pwFinEdit'){var p=pwFinData();p.completed=false;p.step=1;Storage.set(PW_FIN_KEY,p);render()}if(a==='pwFinNext'){var p=pwFinData();if(+p.step===1&&(!p.business.trim()||!p.person.trim()||!p.email.trim()||!p.phone.trim())){banner('Complete all four Business Info fields first.');return}if(+p.step===2&&!(p.methods&&p.methods.length)){banner('Select PayPal, card, or both before continuing.');return}p.step=Math.min(3,(+p.step||1)+1);Storage.set(PW_FIN_KEY,p);render()}if(a==='pwFinBack'){var p=pwFinData();p.step=Math.max(1,(+p.step||1)-1);Storage.set(PW_FIN_KEY,p);render()}if(a==='pwFinFinish'){var p=pwFinData();if(!p.business.trim()||!p.person.trim()||!p.email.trim()||!p.phone.trim()||!(p.methods&&p.methods.length)){banner('Complete Business Info and select at least one payment method.');p.step=1;Storage.set(PW_FIN_KEY,p);render();return}p.completed=true;p.savedAt=new Date().toISOString();Storage.set(PW_FIN_KEY,p);banner('Business profile saved. Payment processing still needs provider setup.');render()}});
V.domains=function(){var ps=Projects.all(),ds=ps.filter(function(p){return String(p.domain||'').trim()}),un=ps.filter(function(p){return !String(p.domain||'').trim()});return '<section class="pw-domains-page"><header class="pw-page-head pw-domain-head"><div><span class="pw-eyebrow">PRIME WEBS AI · WORKSPACE</span><h1>Domains</h1><p>Every web address you have connected or saved, and which website it is intended for.</p></div><button class="btn" data-act="pwDomainFocus">＋ Connect a domain</button></header><div class="pw-domain-stats"><article><small>Live</small><b>0</b></article><article><small>Needs attention</small><b>'+ds.length+'</b></article><article><small>Not attached</small><b>'+un.length+'</b></article><article><small>Expiring soon</small><b>0</b></article></div><section class="pw-domain-list">'+(ds.length?ds.map(function(p){return '<article class="pw-domain-row"><span>◎</span><div class="pw-domain-main"><b>'+esc(p.domain)+'</b><small>Intended for '+esc(p.name)+' · Saved in workspace</small></div><span class="pw-domain-status">Needs DNS verification</span><button class="btn ghost" data-act="pwDomainRemove" data-id="'+esc(p.id)+'">Remove</button></article>'}).join(''):'<div class="pw-empty"><h2>No domains connected yet</h2><p>Connect a domain you already own, or save one to a project. Live registrar purchase and DNS checks are not available yet.</p></div>')+'</section><section class="pw-domain-add" id="pw-domain-connect"><div><h2>Connect a domain to a website</h2><p>Save the domain and project association. We will show the DNS setup instructions next; saving does not change DNS.</p></div><label>Domain name<input data-dom-query placeholder="example.com" autocomplete="url"></label><label>Website<select data-pw-domain-project><option value="">Choose a project</option>'+ps.map(function(p){return '<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>'}).join('')+'</select></label><button class="btn" data-act="pwDomainAttach">Save domain</button></section><p class="pw-inline-note">Status is not verified until DNS records are checked by a domain provider. PRIME WEBS AI does not currently purchase domains, change DNS, issue SSL certificates or publish sites to custom domains.</p></section>'};
V.leads=function(){var leads=Storage.get('pw.leads',[]).filter(function(x){return x&&typeof x==='object'}),q=String(S.leadFilter||'').toLowerCase(),rows=leads.filter(function(x){return [x.company,x.city,x.category,x.website,x.email,x.phone].join(' ').toLowerCase().includes(q)}),f=function(k,l,ph){return '<label class="pw-lead-field"><span>'+l+'</span><input data-lead="'+k+'" placeholder="'+ph+'"></label>'};return '<section class="pw-leads-page"><div class="pw-lead-topline"><span class="pw-eyebrow">PRIME WEBS AI · LEAD GENERATION</span><span class="pw-lead-usage">'+leads.length+' saved leads</span></div><header class="pw-lead-hero"><span class="pw-live-pill">LEAD FINDER</span><h1>Find your next <em>$1,000 client.</em></h1><p>Search a business category in any city. Review websites and contact details, then save qualified leads.</p><div class="pw-lead-search">'+f('category','BUSINESS TYPE','e.g. Painters, Barbershops, Dentists')+f('city','LOCATION','City, country or region')+'<button class="btn" data-act="leadSearch">⌕ Find Leads →</button></div><div class="pw-popular"><span>POPULAR</span>'+['Painters','Barbershops','Dental Practices','Restaurants','Auto Repair','Pet Groomers'].map(function(x){return '<button type="button" data-act="pwLeadPreset" data-value="'+x+'">'+x+'</button>'}).join('')+'</div></header><div class="pw-tip"><b>✦</b><span><strong>Tip: Target specific niches and smaller towns.</strong><small>Less saturated businesses can be easier to reach with a relevant offer.</small></span></div><section class="pw-lead-save"><h2>Save a business to your list</h2><div class="pw-lead-save-grid">'+f('company','BUSINESS NAME','Business name')+f('leadCity','CITY','City')+f('leadCategory','CATEGORY','Industry')+f('website','WEBSITE','https://')+f('phone','PHONE','Phone')+f('email','EMAIL','Email')+'</div><button class="btn" data-act="leadSave">＋ Save lead</button></section><section class="pw-lead-results"><div class="pw-section-head"><h2>My saved leads</h2><input type="search" data-lead-filter placeholder="Search saved leads" value="'+esc(S.leadFilter||'')+'"></div>'+(rows.length?'<div class="pw-lead-table-wrap"><table><thead><tr><th>Business</th><th>Category / city</th><th>Contact</th><th>Website</th><th></th></tr></thead><tbody>'+rows.map(function(x){return '<tr><td><b>'+esc(x.company||'Unknown')+'</b></td><td>'+esc([x.category,x.city].filter(Boolean).join(' · '))+'</td><td>'+esc(x.phone||'')+'<small>'+esc(x.email||'')+'</small></td><td>'+esc(x.website||'—')+'</td><td><button class="btn ghost" data-act="leadDelete" data-id="'+esc(x.id)+'">Delete</button></td></tr>'}).join('')+'</tbody></table></div>':'<div class="pw-empty"><h3>No saved leads yet</h3><p>Search for businesses and save the ones you want to contact.</p></div>')+'</section><p class="pw-inline-note">Live verified results, contact enrichment and search credits require a licensed business-data provider. The Find Leads action opens Google Maps; this page does not scrape or claim verified results.</p></section>'};
document.addEventListener('click',function(e){var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act,d=b.dataset;if(a==='pwDomainSearch'){banner('Domain purchasing and availability checks are not connected yet.')}if(a==='pwDomainFocus'){document.getElementById('pw-domain-connect')?.scrollIntoView({behavior:'smooth',block:'center'});document.querySelector('[data-dom-query]')?.focus()}if(a==='pwDomainRemove'){var removeId=d.id;upd(removeId,function(p){p.domain=null});banner('Domain association removed. The external domain itself is unchanged.');render()}if(a==='pwDomainAttach'){var domain=String(document.querySelector('[data-dom-query]')?.value||'').trim().toLowerCase().replaceAll('https://','').replaceAll('http://','').replaceAll('/',''),id=document.querySelector('[data-pw-domain-project]')?.value;if(!domain||!id){banner('Enter a domain and choose a project.');return}var labels=domain.split('.');if(labels.length<2||labels.some(function(part){return !part||part.length>63||!/^[a-z0-9-]+$/i.test(part)||part.startsWith('-')||part.endsWith('-')})){banner('Enter a valid domain, for example example.com.');return}if(Projects.all().some(function(p){return p.id!==id&&String(p.domain||'').toLowerCase()===domain})){banner('This domain is already assigned to another project.');return}upd(id,function(p){p.domain=domain});banner('Domain saved to project. DNS verification is still required.');render()}if(a==='pwFinEdit'){var p=pwFinData();p.completed=false;p.step=1;Storage.set(PW_FIN_KEY,p);render()}if(a==='pwLeadPreset'){var i=document.querySelector('[data-lead="category"]');if(i)i.value=d.value}});
V.new=function(){
 var f={name:'',desc:'',...S.form},ex=[['Restaurant or café','Menu, photo gallery and table reservations.'],['Salon or spa','Services, pricing and online booking.'],['Clinic or practice','Treatments, team and appointment requests.'],['Home services','Service areas and quote request form.']];
 var kind=String(f.ind||'Business'),name=String(f.name||'Your Business'),photo=kind==='Store'?'photo-1441986300917-64674bd600d8':kind==='Portfolio'?'photo-1497366754035-f200968a6e72':/restaurant|café/i.test(f.desc||'')?'photo-1517248135467-4c7edcad34c4':/salon|spa|beauty/i.test(f.desc||'')?'photo-1522337360788-8b13dee7a37e':/clinic|medical|dentist/i.test(f.desc||'')?'photo-1576091160399-112ba8d25d1d':'photo-1600585154340-be6161a56a0c';
 var site='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;font-family:Inter,Arial,sans-serif;color:#182238;background:#fff}.nav{height:58px;padding:0 6%;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #eee;font-size:12px}.brand{font-weight:800;letter-spacing:-.4px}.links{display:flex;gap:20px;color:#657087}.cta{background:#347ce5;color:white;padding:10px 16px;border-radius:7px;font-weight:700}.hero{display:grid;grid-template-columns:1fr 1fr;min-height:290px;align-items:center;gap:24px;padding:38px 7%}.eyebrow{color:#347ce5;font-size:9px;letter-spacing:2px;font-weight:800}.hero h1{font-size:clamp(26px,4vw,45px);line-height:1.05;letter-spacing:-1.8px;margin:14px 0}.hero p{font-size:12px;color:#667085;line-height:1.7;max-width:340px}.hero img{width:100%;height:235px;object-fit:cover;border-radius:12px}.stats{display:flex;gap:28px;margin-top:20px;font-size:10px;color:#718096}.stats b{display:block;color:#182238;font-size:17px}.section{padding:24px 7% 35px;background:#f7f8fb}.section h2{font-size:21px;letter-spacing:-.7px}.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}.tile{background:#fff;border:1px solid #edf0f5;border-radius:10px;overflow:hidden}.tile img{width:100%;height:95px;object-fit:cover}.tile b{display:block;padding:10px;font-size:11px}.foot{padding:18px 7%;font-size:10px;color:#8791a2}@media(max-width:540px){.links{display:none}.hero{grid-template-columns:1fr;padding:25px 6%}.hero img{height:145px}.tiles{grid-template-columns:1fr 1fr}.section{padding:20px 6%}}</style></head><body><header class="nav"><span class="brand">✦ '+name+'</span><span class="links">Home　 About　 Services　 Contact</span><span class="cta">Get in touch</span></header><main><section class="hero"><div><span class="eyebrow">WELCOME TO '+name.toUpperCase()+'</span><h1>Quality you can see.<br>Service you can trust.</h1><p>A modern, welcoming website built around your business, your services and the people you serve.</p><span class="cta">Discover more →</span><div class="stats"><span><b>10+</b>Years experience</span><span><b>5★</b>Client service</span><span><b>100%</b>Dedicated</span></div></div><img src="https://images.unsplash.com/'+photo+'?auto=format&fit=crop&w=1000&q=85" alt="Business preview"></section><section class="section"><span class="eyebrow">WHAT WE DO</span><h2>Designed around your needs</h2><div class="tiles"><article class="tile"><img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=500&q=80"><b>Professional service</b></article><article class="tile"><img src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=500&q=80"><b>Personal attention</b></article><article class="tile"><img src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=500&q=80"><b>Quality results</b></article></div></section></main><footer class="foot">Website concept preview · Built with PRIME WEBS AI</footer></body></html>';
 var frame=S.busy
 ? '<div class="pw-build-preview-state" role="status"><div class="pw-build-orbit"><i></i><i></i><i></i></div><span class="pw-build-kicker">PRIME WEBS AI · BUILD ENGINE</span><h2>Building your website</h2><p>Your live preview will appear here as soon as the AI has finished generating it.</p><div class="pw-build-progress"><i></i></div><small>Generating structure, content and design…</small></div>'
 : '<iframe class="pw-live-site-preview" title="Website design preview" sandbox="allow-same-origin" srcdoc="'+esc(site)+'"></iframe>';
 return '<section class="pw-builder-page"><header class="pw-builder-top"><button class="btn ghost" data-act="go" data-v="dash">←</button><b>PRIME WEBS AI · Website Builder</b><span class="sp"></span><span class="pw-save-indicator">'+(S.busy?'● AI is building':'● Ready to build')+'</span><button class="btn ghost" data-act="go" data-v="preview">Preview</button><button class="btn ghost" data-act="go" data-v="files">Code</button></header><div class="pw-builder-workspace"><aside class="pw-builder-controls"><div class="pw-builder-intro"><span class="pw-build-kicker">YOUR NEXT WEBSITE STARTS HERE</span><h1>Let’s build your website</h1><p>Tell PRIME WEBS AI what you need. Your request stays visible while the website is being created.</p></div><b class="pw-example-label">✧ Choose a starting point</b><div class="pw-builder-types">'+['Business','Startup','Portfolio','Store'].map(function(x){return '<button type="button" class="'+(kind===x?'selected':'')+'" data-act="pwBuilderType" data-value="'+x+'">'+x+'</button>'}).join('')+'</div><div class="pw-builder-examples">'+ex.map(function(x){return '<button type="button" data-x="ex" data-t="'+x[0]+'. '+x[1]+'"><b>'+x[0]+'</b><small>'+x[1]+'</small></button>'}).join('')+'</div><label class="pw-builder-prompt"><span class="pw-prompt-label">YOUR MESSAGE</span><textarea data-f="desc" placeholder="Describe the website you want to build…">'+esc(f.desc||'')+'</textarea><span class="pw-prompt-actions"><small>Be as detailed as you like</small><button class="btn" data-act="gen" '+(S.busy?'disabled':'')+'>'+(S.busy?'Building…':'↑ Build website')+'</button></span></label><label class="pw-builder-name">Business / project name<input data-f="name" value="'+esc(f.name||'')+'" placeholder="Your business name"></label>'+(S.busy?'<section class="pw-build-chat" aria-live="polite"><div class="pw-build-chat-head"><span class="pw-ai-avatar">✦</span><div><b>PRIME WEBS AI</b><small>Working on your website</small></div><span class="pw-live-dot"></span></div><div class="pw-build-user-message"><small>YOUR REQUEST</small><p>'+esc(f.desc||'')+'</p></div><div class="pw-build-thinking"><span class="pw-thinking-dots"><i></i><i></i><i></i></span><div><b>Creating your website</b><small>Planning the layout, writing content and preparing the live preview.</small></div></div></section>':'')+(S.err?'<p class="err">'+esc(S.err)+'</p>':'')+'</aside><section class="pw-builder-preview"><div class="pw-preview-browser"><span>● ● ●</span><b>'+esc((f.name||'yourbusiness')+'.com')+'</b><span class="pw-preview-label">'+(S.busy?'BUILDING · PREVIEW ON ITS WAY':'LIVE DESIGN PREVIEW')+'</span></div>'+frame+'</section></div></section>';
};
function errCard(e){
  const message=(e&&e.message)||String(e||'Ukendt fejl');
  const detail=e&&e.stack?String(e.stack):'';
  return '<section class="finance-panel" role="alert" style="max-width:760px;margin:3rem auto;padding:2rem"><span class="finance-section-kicker">PRIME WEBS AI · FEJL I VISNING</span><h1>Dette område kunne ikke indlæses</h1><p class="mu">Dine gemte data er bevaret. Fejlen er vist her, så den ikke bliver skjult af en ekstra opstartsfejl.</p><pre class="code" style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(message)+'</pre>'+(detail?'<details><summary>Tekniske detaljer</summary><pre class="code" style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(detail)+'</pre></details>':'')+'<div class="row" style="margin-top:1rem"><button class="btn" data-x="retry">Prøv igen</button><button class="btn ghost" data-act="go" data-v="dash">Til Dashboard</button></div></section>';
}
function safeView(){try{return(V[S.view]||vList)()}catch(e){console.error('PRIME WEBS AI view error:',e);pwProjectDiag('view-render-error',{view:S.view,selectedId:S.id||null,error:e&&e.message||String(e)});return errCard(e)}}
function fatal(e){console.error(e);let raw='';try{raw=Object.keys(localStorage).filter(k=>k.startsWith('pw.')).map(k=>k+' = '+localStorage.getItem(k)).join('\n\n')}catch(x){}
  $('#app').innerHTML=`<main class="main" style="max-width:720px;margin:6vh auto"><div class="card"><h1>Noget gik galt</h1><p class="err">${esc((e&&e.message)||e)}</p><p>Dine data er ikke slettet. Prøv igen, eller kopiér dem herfra til en fil som sikkerhed.</p><div class="row"><button class="btn" data-x="retry">Prøv igen</button><button class="btn ghost" data-x="home">Til Dashboard</button></div><label style="margin-top:1rem">Dine data (markér og kopiér)<textarea class="code" readonly>${esc(raw)}</textarea></label></div></main>`}
function render(){try{render0()}catch(e){fatal(e)}}
window.addEventListener('error',e=>banner('Der opstod en fejl: '+(e.message||'ukendt')));
window.addEventListener('unhandledrejection',e=>banner('Der opstod en fejl: '+((e.reason&&e.reason.message)||e.reason)));
{const _g=generate,_s=send;
 generate=async function(){try{await _g()}catch(e){S.busy=false;S.err='Kunne ikke oprette hjemmesiden: '+((e&&e.message)||e);render()}};
 send=async function(t){try{await _s(t)}catch(e){S.busy=false;banner('Kunne ikke gennemføre ændringen: '+((e&&e.message)||e));render()}}}
V.contact=()=>{const s=Settings.get();return '<div class="contact-page"><section class="settings-hero"><div><span class="settings-eyebrow">PRIME WEBS AI / VIRKSOMHED</span><h1>Kontakt</h1><p>Virksomhedens kontaktoplysninger og support samlet ét sted.</p></div><div class="settings-hero-icon">✉</div></section><div class="contact-layout"><section class="settings-card"><div class="contact-profile-top"><div class="settings-avatar">PW</div><div><span class="settings-overline">VIRKSOMHEDSPROFIL</span><h2>'+esc(s.company)+'</h2><p>Officielle kontaktoplysninger</p></div></div><a class="contact-detail" href="mailto:'+esc(s.email)+'"><span class="contact-detail-icon">✉</span><span><small>E-MAIL</small><strong>'+esc(s.email)+'</strong></span><b>↗</b></a><a class="contact-detail" href="tel:'+esc(s.phone.replace(/\s+/g,''))+'"><span class="contact-detail-icon">☎</span><span><small>TELEFON</small><strong>'+esc(s.phone)+'</strong></span><b>↗</b></a><a class="contact-detail" href="'+esc(s.web)+'" target="_blank" rel="noopener"><span class="contact-detail-icon">◎</span><span><small>HJEMMESIDE</small><strong>'+esc(s.web)+'</strong></span><b>↗</b></a><p class="settings-status-note">Du kan ændre oplysningerne under Indstillinger → Virksomhedsoplysninger.</p></section><section class="settings-card contact-message"><div class="settings-card-head"><span class="settings-card-icon violet">✉</span><div><h2>Send en besked</h2><p>Åbn en e-mail med din besked klar.</p></div></div><label class="settings-field"><span>Dit navn</span><input id="kn" placeholder="Skriv dit navn"></label><label class="settings-field"><span>Besked</span><textarea id="kb" rows="6" placeholder="Hvad kan vi hjælpe med?"></textarea></label><button class="btn contact-send" data-x="mail">Åbn i din mailapp <span>↗</span></button><p class="settings-status-note">Beskeden sendes først, når du selv trykker Send i din mailapp.</p></section></div></div>'};
document.addEventListener('click',e=>{const b=e.target.closest('[data-x="retry"],[data-x="home"],[data-x="closeerr"],[data-x="mail"]');if(!b)return;const x=b.dataset.x;
  if(x==='closeerr'){const r=document.getElementById('errbar');if(r)r.remove()}
  else if(x==='mail'){const n=($('#kn')||{}).value||'',m=($('#kb')||{}).value||'',a=document.createElement('a');a.href='mailto:'+Settings.get().email+'?subject='+encodeURIComponent('Henvendelse'+(n?' fra '+n:''))+'&body='+encodeURIComponent(m+(n?'\n\nMvh. '+n:''));a.click()}
  else{if(x==='home'){S.view='dash';S.err=''}render()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&e.target.id==='chatin'){e.preventDefault();const form=document.getElementById('chat-form');if(form&&form.requestSubmit)form.requestSubmit()}});
document.addEventListener('submit',e=>{if(e.target&&e.target.id==='chat-form'){e.preventDefault();const input=e.target.querySelector('#chatin'),value=String(input&&input.value||'').trim();if(!value||S.busy)return;if(input)input.value='';send(value);}});
async function boot(){
  try{
    await window.PWDB.ready;
    if(!window.PWDB.user) return loginScreen();
    // PWDB.ready already restores the Supabase session and loads cloud data.
    // Do not immediately run a second cloud refresh during startup: it duplicates
    // the same queries/migrations and can prevent the dashboard from rendering.
    S.bookings=await window.PWDB.listBookings();
    S.auth={enabled:true,authenticated:true,email:window.PWDB.user.email};
    if(!openProjectRoute())render();
  }catch(e){
    window.__pwInitError=e&&e.message||'Supabase kunne ikke indlæses';
    // A cloud refresh/load failure is not proof that the user is signed out.
    // Keep the current workspace visible and let the user retry instead of ejecting them.
    if(window.PWDB&&window.PWDB.user){
      S.auth={enabled:true,authenticated:true,email:window.PWDB.user.email||''};
      render();
      setTimeout(()=>banner('Forbindelsen til cloud-data fejlede: '+window.__pwInitError+'. Dine lokale projektdata er bevaret. Genindlæs siden eller prøv igen.'),0);
    }else loginScreen();
  }
}
function loginScreen(){
  S.auth={enabled:false,authenticated:false,email:''};
  $('#app').innerHTML='<main class="main" style="max-width:520px;margin:8vh auto;padding:0 16px"><div class="card"><h1>PRIME WEBS AI</h1><h2>Log ind</h2><p class="mu">Log ind med din e-mail, eller brug ejerens admin-kode.</p><form id="pwEmailLogin" style="display:grid;gap:10px;margin:18px 0"><label>E-mail<input id="pwLoginEmail" type="email" autocomplete="email" required placeholder="Din e-mailadresse" style="width:100%;padding:12px;border:1px solid #bbb;border-radius:8px"></label><button class="btn" type="submit">Send login-kode</button></form><form id="pwOtpLogin" style="display:none;gap:10px;margin:12px 0"><label>6-cifret kode<input id="pwLoginOtp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="Kode fra din e-mail" style="width:100%;padding:12px;border:1px solid #bbb;border-radius:8px"></label><button class="btn" type="submit">Bekræft e-mailkode</button></form><div style="border-top:1px solid #ddd;margin:22px 0;padding-top:18px"><h3>Ejerlogin</h3><form id="pwAdminLogin" style="display:grid;gap:10px"><label>Admin-kode<input id="pwAdminCode" type="password" inputmode="numeric" autocomplete="current-password" required placeholder="Indtast admin-kode" style="width:100%;padding:12px;border:1px solid #bbb;border-radius:8px"></label><button class="btn" type="submit">Log ind som ejer</button></form></div><p id="pwLoginMessage" class="mu" role="status" aria-live="polite"></p></div></main>';
  const msg=document.getElementById('pwLoginMessage');
  const busy=on=>document.querySelectorAll('#pwEmailLogin button,#pwOtpLogin button,#pwAdminLogin button').forEach(b=>b.disabled=on);
  const finish=async()=>{await window.PWDB.refresh();S.auth={enabled:true,authenticated:true,email:window.PWDB.user&&window.PWDB.user.email||''};if(!openProjectRoute())render();};
  document.getElementById('pwEmailLogin').addEventListener('submit',async e=>{
    e.preventDefault();busy(true);msg.textContent='Sender login-kode…';
    try{await window.PWDB.sendEmailOtp(document.getElementById('pwLoginEmail').value);document.getElementById('pwOtpLogin').style.display='grid';msg.textContent='Koden er sendt. Tjek din e-mail.';}
    catch(err){msg.textContent=err.message||'Kunne ikke sende login-koden.';}
    finally{busy(false);}
  });
  document.getElementById('pwOtpLogin').addEventListener('submit',async e=>{
    e.preventDefault();busy(true);msg.textContent='Bekræfter…';
    try{await window.PWDB.verifyEmailOtp(document.getElementById('pwLoginEmail').value,document.getElementById('pwLoginOtp').value);await finish();}
    catch(err){msg.textContent=err.message||'E-mailkoden kunne ikke bekræftes.';busy(false);}
  });
  document.getElementById('pwAdminLogin').addEventListener('submit',async e=>{
    e.preventDefault();busy(true);msg.textContent='Logger ejer ind…';
    try{await window.PWDB.adminCodeLogin(document.getElementById('pwAdminCode').value);await finish();}
    catch(err){msg.textContent=err.message||'Admin-login kunne ikke gennemføres.';busy(false);}
  });
}

boot();

document.addEventListener('click',function(e){var b=e.target.closest('[data-act="pwBuilderType"]');if(!b)return;S.form={...S.form,ind:b.dataset.value};render()});

/* ===== Invoice workspace: saved business profile, quick invoice drafts and printable invoices ===== */
const PW_INVOICES_KEY='pw.invoices';
const pwInvoices=()=>Storage.get(PW_INVOICES_KEY,[]).filter(x=>x&&typeof x==='object');
const pwInvMoney=(n,c)=>new Intl.NumberFormat('da-DK',{style:'currency',currency:c||'EUR'}).format(Number(n)||0);
function pwInvoiceHTML(inv){
 const escH=esc,lines=(inv.lines||[]).map(x=>'<tr><td>'+escH(x.description)+'</td><td class="num">'+Number(x.qty||0)+'</td><td class="num">'+pwInvMoney(x.price,inv.currency)+'</td><td class="num">'+pwInvMoney((+x.qty||0)*(+x.price||0),inv.currency)+'</td></tr>').join('');
 const sub=(inv.lines||[]).reduce((n,x)=>n+(+x.qty||0)*(+x.price||0),0),tax=sub*(+inv.tax||0)/100,total=sub+tax;
 return '<!doctype html><html><head><meta charset="utf-8"><title>Invoice '+escH(inv.number)+'</title><style>body{font:14px/1.5 Inter,Arial,sans-serif;color:#202b3b;margin:0;background:#f4f6f9}.sheet{max-width:850px;margin:32px auto;padding:54px;background:white;box-shadow:0 8px 36px #15233a12}header{display:flex;justify-content:space-between;gap:30px;border-bottom:1px solid #e5eaf0;padding-bottom:28px}h1{font-size:34px;letter-spacing:-1px;margin:0 0 8px}h2{font-size:14px;text-transform:uppercase;letter-spacing:1px;color:#7b8797}p{margin:3px 0}.meta{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin:28px 0}.meta section{padding:16px;background:#f7f9fc;border-radius:12px}table{width:100%;border-collapse:collapse;margin-top:28px}th,td{text-align:left;padding:13px 9px;border-bottom:1px solid #e9edf2}.num{text-align:right}.totals{margin:22px 0 0 auto;max-width:300px}.totals div{display:flex;justify-content:space-between;padding:6px 0}.grand{font-size:21px;font-weight:800;border-top:2px solid #243a59;margin-top:8px;padding-top:12px}.foot{margin-top:48px;padding-top:18px;border-top:1px solid #e9edf2;color:#7b8797;font-size:12px}.print{position:fixed;right:24px;top:20px;border:0;border-radius:9px;background:#345e9c;color:white;padding:12px 18px;font-weight:700;cursor:pointer}@media print{body{background:white}.sheet{margin:0 auto;box-shadow:none;padding:20mm}.print{display:none}}</style></head><body><button class="print" onclick="window.print()">Print / Save PDF</button><main class="sheet"><header><div><h1>INVOICE</h1><strong>'+escH(inv.number)+'</strong><p>Issue date: '+escH(inv.date)+'</p><p>Due date: '+escH(inv.due)+'</p></div><div style="text-align:right"><h2>From</h2><strong>'+escH(inv.business||'Your business')+'</strong><p>'+escH(inv.person||'')+'</p><p>'+escH(inv.email||'')+'</p><p>'+escH(inv.phone||'')+'</p><p>'+escH(inv.address||'')+'</p><p>'+escH(inv.taxId||'')+'</p></div></header><div class="meta"><section><h2>Bill to</h2><strong>'+escH(inv.client||'Client')+'</strong><p>'+escH(inv.clientEmail||'')+'</p><p>'+escH(inv.clientAddress||'')+'</p></section><section><h2>Payment details</h2><p>'+escH(inv.payment||'Please contact us for payment details')+'</p><p>'+escH(inv.reference||'')+'</p></section></div><table><thead><tr><th>Description</th><th class="num">Qty</th><th class="num">Unit price</th><th class="num">Total</th></tr></thead><tbody>'+lines+'</tbody></table><div class="totals"><div><span>Subtotal</span><b>'+pwInvMoney(sub,inv.currency)+'</b></div><div><span>VAT ('+Number(inv.tax||0)+'%)</span><b>'+pwInvMoney(tax,inv.currency)+'</b></div><div class="grand"><span>Total due</span><span>'+pwInvMoney(total,inv.currency)+'</span></div></div><p style="margin-top:34px">'+escH(inv.note||'Thank you for your business.')+'</p><div class="foot">'+escH(inv.business||'')+' · '+escH(inv.email||'')+' · '+escH(inv.phone||'')+'</div></main></body></html>';
}
function vInvoice(){
 const p=pwFinData(),items=Storage.get('pw.invoiceDraftLines',[{description:'Website design and development',qty:1,price:''}]),saved=pwInvoices(),d=Storage.get('pw.invoiceDraft',{}),total=items.reduce((n,x)=>n+(+x.qty||0)*(+x.price||0),0),tax=total*(+(d.tax||0))/100;
 const field=(key,label,type='text',placeholder='')=>'<label class="pw-inv-field"><span>'+label+'</span><input data-inv="'+key+'" type="'+type+'" value="'+esc(d[key]||'')+'" placeholder="'+placeholder+'"></label>';
 return '<section class="pw-invoice-page"><header class="pw-invoice-hero"><div><span class="pw-eyebrow">PRIME WEBS AI · CLIENT BILLING</span><h1>Invoices, made simple.</h1><p>Save your business details once. Prepare a polished invoice in minutes, then print it as PDF or open a ready-to-send email.</p></div><div class="pw-invoice-hero-mark">INV<span>01</span></div></header><div class="pw-invoice-layout"><section class="pw-invoice-compose"><div class="pw-invoice-section-head"><div><span class="pw-eyebrow">01 · YOUR BUSINESS</span><h2>Invoice profile</h2><p>These details are reused on every invoice.</p></div><span class="pw-invoice-status">'+(p.completed?'Saved profile':'Setup needed')+'</span></div><div class="pw-invoice-fields">'+[['business','Business name'],['person','Your name'],['email','Business email'],['phone','Phone'],['address','Business address'],['taxId','VAT / tax number']].map(x=>'<label class="pw-inv-field"><span>'+x[1]+'</span><input data-pw-inv-profile="'+x[0]+'" value="'+esc(p[x[0]]||'')+'" placeholder="'+x[1]+'"></label>').join('')+'</div><div class="pw-invoice-section-head"><div><span class="pw-eyebrow">02 · CLIENT DETAILS</span><h2>Who are you billing?</h2><p>Add the client information and invoice dates.</p></div></div><div class="pw-invoice-fields">'+field('client','Client / company')+field('clientEmail','Client email','email')+field('clientAddress','Client address')+field('number','Invoice number','text','INV-0001')+field('date','Issue date','date')+field('due','Due date','date')+'</div><div class="pw-invoice-section-head"><div><span class="pw-eyebrow">03 · LINE ITEMS</span><h2>What are you charging for?</h2><p>Add services, quantities and prices.</p></div><button class="btn ghost" data-act="pwInvAddLine">＋ Add line</button></div><div class="pw-invoice-lines">'+items.map((x,i)=>'<div class="pw-invoice-line"><label><span>Description</span><input data-inv-line="description" data-i="'+i+'" value="'+esc(x.description||'')+'" placeholder="Service or product"></label><label><span>Qty</span><input data-inv-line="qty" data-i="'+i+'" type="number" min="0" step="1" value="'+esc(x.qty??1)+'"></label><label><span>Unit price</span><input data-inv-line="price" data-i="'+i+'" type="number" min="0" step=".01" value="'+esc(x.price||'')+'" placeholder="0.00"></label><button class="pw-inv-remove" data-act="pwInvRemoveLine" data-i="'+i+'" aria-label="Remove line">×</button></div>').join('')+'</div><div class="pw-invoice-fields pw-invoice-bottom-fields">'+field('currency','Currency','text','EUR or DKK')+field('tax','VAT %','number','0')+field('payment','Payment details')+field('note','Note')+'</div><div class="pw-invoice-total"><span>Subtotal · '+(d.currency||'EUR')+'</span><strong>'+pwInvMoney(total,d.currency||'EUR')+'</strong><span>VAT · '+Number(d.tax||0)+'%</span><strong>'+pwInvMoney(tax,d.currency||'EUR')+'</strong><span>Total due</span><strong>'+pwInvMoney(total+tax,d.currency||'EUR')+'</strong></div><div class="pw-invoice-actions"><button class="btn ghost" data-act="pwInvSave">Save draft</button><button class="btn" data-act="pwInvPrint">Preview / Save PDF</button><button class="btn" data-act="pwInvEmail">Prepare email</button></div><p class="pw-inline-note">Invoices are saved in this browser workspace. PDF export uses your browser print dialog. Email opens a prefilled draft; the invoice PDF must be attached manually. Direct email delivery and tax compliance checks are not connected.</p></section><aside class="pw-invoice-side"><div class="pw-invoice-section-head"><div><span class="pw-eyebrow">YOUR WORKSPACE</span><h2>Saved invoices</h2><p>'+saved.length+' saved invoice'+(saved.length===1?'':'s')+'</p></div></div>'+(saved.length?saved.slice().reverse().map(x=>'<article class="pw-invoice-saved"><div><strong>'+esc(x.number)+'</strong><span>'+esc(x.client||'Client')+'</span><small>'+esc(x.date||'')+' · '+pwInvMoney((x.total||0),x.currency||'EUR')+'</small></div><div class="pw-invoice-saved-actions"><button class="btn ghost" data-act="pwInvLoad" data-id="'+esc(x.id)+'">Open</button><button class="btn ghost" data-act="pwInvPrintSaved" data-id="'+esc(x.id)+'">PDF</button></div></article>').join(''):'<div class="pw-empty"><h3>No invoices yet</h3><p>Your saved drafts will appear here.</p></div>')+'</aside></div></section>';
}
V.invoices=vInvoice;
function pwInvCurrent(){
 const p=pwFinData(),d=Storage.get('pw.invoiceDraft',{}),lines=Storage.get('pw.invoiceDraftLines',[{description:'Website design and development',qty:1,price:''}]),number=d.number||('INV-'+new Date().getFullYear()+'-'+String(pwInvoices().length+1).padStart(4,'0'));
 const sub=lines.reduce((n,x)=>n+(+x.qty||0)*(+x.price||0),0),tax=sub*(+d.tax||0)/100;
 return {...p,...d,id:d.id||uid(),number,person:p.person,email:p.email,phone:p.phone,lines:lines.filter(x=>x.description||+x.price),total:sub+tax};
}
document.addEventListener('input',function(e){
 const d=e.target.dataset;
 // Keep typing responsive; persist the draft on change/blur rather than
 // issuing a Supabase write for every keystroke.
 if(d.inv||d.invLine!==undefined||d.pwInvProfile)return;
});
document.addEventListener('change',function(e){const d=e.target.dataset,k=d.pwInvProfile;if(k){const p=pwFinData();p[k]=e.target.value;Storage.set(PW_FIN_KEY,p);return}if(d.inv){const v=Storage.get('pw.invoiceDraft',{});v[d.inv]=e.target.value;Storage.set('pw.invoiceDraft',v)}if(d.invLine!==undefined){const a=Storage.get('pw.invoiceDraftLines',[{description:'',qty:1,price:''}]);a[+d.i][d.invLine]=e.target.value;Storage.set('pw.invoiceDraftLines',a)}});
document.addEventListener('click',function(e){
 const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='pwCreditBilling'){Storage.set('pw.creditBilling',b.dataset.billing||'monthly');render();return}
 if(a==='pwInvAddLine'){const x=Storage.get('pw.invoiceDraftLines',[{description:'',qty:1,price:''}]);x.push({description:'',qty:1,price:''});Storage.set('pw.invoiceDraftLines',x);render()}
 if(a==='pwInvRemoveLine'){const x=Storage.get('pw.invoiceDraftLines',[]);x.splice(+b.dataset.i,1);Storage.set('pw.invoiceDraftLines',x.length?x:[{description:'',qty:1,price:''}]);render()}
 if(a==='pwInvSave'){const inv=pwInvCurrent();if(!inv.client||!inv.email){const d=Storage.get('pw.invoiceDraft',{});if(!d.client||!d.clientEmail){banner('Add the client name and email before saving the invoice.');return}}const list=pwInvoices(),at=list.findIndex(x=>x.id===inv.id);if(at>=0)list[at]=inv;else list.push(inv);Storage.set(PW_INVOICES_KEY,list);Storage.set('pw.invoiceDraft',{...Storage.get('pw.invoiceDraft',{}),id:inv.id,number:inv.number});banner('Invoice draft saved.');render()}
 if(a==='pwInvPrint'||a==='pwInvPrintSaved'){let inv;if(a==='pwInvPrintSaved')inv=pwInvoices().find(x=>x.id===b.dataset.id);else inv=pwInvCurrent();if(!inv){banner('Invoice not found.');return}const w=window.open('','_blank');if(!w){banner('Allow pop-ups to open the printable invoice.');return}w.document.open();w.document.write(pwInvoiceHTML(inv));w.document.close()}
 if(a==='pwInvEmail'){const inv=pwInvCurrent();if(!inv.clientEmail){banner('Add the client email first.');return}const body='Hello '+(inv.client||'')+',\n\nPlease find your invoice '+inv.number+' for '+pwInvMoney(inv.total,inv.currency||'EUR')+'.\nDue date: '+(inv.due||'Please contact us')+'.\n\nThank you,\n'+(inv.business||inv.person||'');window.location.href='mailto:'+encodeURIComponent(inv.clientEmail)+'?subject='+encodeURIComponent('Invoice '+inv.number)+'&body='+encodeURIComponent(body)}
 if(a==='pwInvLoad'){const inv=pwInvoices().find(x=>x.id===b.dataset.id);if(inv){const {id,number,client,clientEmail,clientAddress,date,due,currency,tax,payment,note}=inv;Storage.set('pw.invoiceDraft',{id,number,client,clientEmail,clientAddress,date,due,currency,tax,payment,note});Storage.set('pw.invoiceDraftLines',inv.lines||[]);render()}}
});
