/* مَرجِع — دليل الكرياتيف العربي (v1) */
const L = {
  markets:{all:'كل الأسواق',sa:'السعودية',eg:'مصر'},
  categories:{all:'كل الفئات',coffee:'قهوة',restaurants:'مطاعم',real_estate:'عقارات',clinics:'عيادات وصحة',fashion:'أزياء'},
  types:{all:'كل الأنواع',post:'بوست',story:'ستوري',video:'فيديو',ad:'إعلان ممول'},
  occasions:{all:'كل المناسبات',ramadan:'رمضان',national_day:'اليوم الوطني',black_friday:'وايت فرايدي',opening:'افتتاح',offer:'عروض',none:'محتوى يومي'},
  tiers:{curated:'✦ المنتقى',all:'كل حاجة'},
  grades:{all:'الكل',A:'A · قادة السوق',B:'B · أداء قوي',C:'C · صاعدة'}
};
const FREE_DAILY = 3;
const state = {brands:[],creatives:[],collections:[],f:{market:'all',category:'all',type:'all',occasion:'all',tier:'curated',grade:'all'}};
/* media mode: 'hosted' shows in-repo creative copies; 'link' shows metadata + source link only (no republished images) */
const MEDIA_MODE = 'hosted';
const $ = s => document.querySelector(s);
const app = $('#app');

async function boot(){
  const [brands,creatives,collections] = await Promise.all([
    fetch('data/brands.json').then(r=>r.json()),
    fetch('data/creatives.json').then(r=>r.json()),
    fetch('data/collections.json').then(r=>r.json())
  ]);
  state.brands=brands; state.creatives=creatives.filter(c=>c.status!=='archived'); state.archived=creatives.filter(c=>c.status==='archived'); state.collections=collections;
  window.addEventListener('hashchange',route);
  route();
  bindChrome();
}

/* ── b64 image pipeline (binaries live as base64 text in the repo) ── */
const imgCache = {};
async function b64ToURL(path){
  if(imgCache[path]) return imgCache[path];
  const txt = await fetch(path).then(r=>r.text());
  const bin = atob(txt.trim());
  const bytes = new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
  imgCache[path]=url; return url;
}
function hydrate(scope){
  (scope||document).querySelectorAll('img[data-b64]').forEach(img=>{
    b64ToURL(img.dataset.b64).then(u=>{img.src=u;});
  });
}

const brandById = id => state.brands.find(b=>b.id===id);
const marketName = m => L.markets[m]||m;
const catName = c => L.categories[c]||c;
const typeName = t => L.types[t]||t;
const occName = o => L.occasions[o]||o;
const srcName = u => (u||'').includes('facebook.com')?'ميتا Ad Library':(u||'').includes('tiktok')?'TikTok Creative Center':(u||'').includes('google')?'Google Ads Transparency':'المصدر';

/* ── free-tier gate ── */
function gateKey(){const d=new Date();return 'marja_visits_'+d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function visited(){try{return JSON.parse(localStorage.getItem(gateKey())||'[]');}catch(e){return[];}}
function canOpenBrand(id){return visited().includes(id)||visited().length<FREE_DAILY;}
function markOpenBrand(id){const v=visited();if(!v.includes(id)){v.push(id);localStorage.setItem(gateKey(),JSON.stringify(v));}}
function openPaywall(){$('#paywall').hidden=false;}
function closePaywall(){$('#paywall').hidden=true;}

/* ── routing ── */
function route(){
  const h = location.hash||'#/';
  const parts = h.replace('#/','').split('/');
  document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('active',
    (parts[0]===''&&a.dataset.nav==='home')||a.dataset.nav===parts[0]));
  if(parts[0]==='brand'&&parts[1]) return renderBrand(parts[1]);
  if(parts[0]==='brands') return renderBrands();
  if(parts[0]==='collections') return renderCollections();
  if(parts[0]==='collection'&&parts[1]) return renderCollection(parts[1]);
  return renderHome();
}

/* ── filter bar ── */
function chipRow(label,dict,key){
  return `<div class="filter-row"><span class="filter-label">${label}</span>`+
    Object.entries(dict).map(([v,n])=>
      `<button class="chip ${key==='tier'?'gold':''} ${state.f[key]===v?'on':''}" data-fkey="${key}" data-fval="${v}">${n}</button>`
    ).join('')+'</div>';
}
function filterBar(){
  return `<div class="filterbar">${
    chipRow('السوق',L.markets,'market')+
    chipRow('الفئة',L.categories,'category')+
    chipRow('النوع',L.types,'type')+
    chipRow('المناسبة',L.occasions,'occasion')+
    chipRow('التصنيف',L.grades,'grade')+
    chipRow('المستوى',L.tiers,'tier')
  }</div>`;
}
function bindFilters(){
  app.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{
    state.f[c.dataset.fkey]=c.dataset.fval;
    const h=location.hash||'#/';
    h.startsWith('#/collection')?route():renderHome(true);
  });
}
function applyFilters(list){
  return list.filter(c=>{
    const b=brandById(c.brand_id); if(!b) return false;
    const f=state.f;
    if(f.market!=='all'&&b.market!==f.market) return false;
    if(f.category!=='all'&&b.category!==f.category) return false;
    if(f.type!=='all'&&c.type!==f.type) return false;
    if(f.occasion!=='all'&&c.occasion!==f.occasion) return false;
    if(f.tier==='curated'&&c.tier!=='curated') return false;
    if(f.grade!=='all'&&b.grade!==f.grade) return false;
    return true;
  });
}

/* ── cards ── */
function creativeCard(c){
  const b=brandById(c.brand_id);
  return `<div class="creative-card" data-cid="${c.id}">
    <div class="creative-thumb">${MEDIA_MODE==='hosted'
      ? `<img loading="lazy" data-b64="${c.img}" src="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 4 5%27%3E%3Crect width=%274%27 height=%275%27 fill=%27%23E9E4D8%27/%3E%3C/svg%3E" alt="${b?b.name_ar:''}">`
      : `<a class="thumb-link" href="${c.source_url}" target="_blank" rel="noopener">شاهد الإعلان على المصدر ↗</a>`}
      ${c.tier==='curated'?'<span class="tier-badge">منتقى ✦</span>':''}</div>
    <div class="creative-body">
      <div class="creative-brand">${b?b.name_ar:''}</div>
      <div class="creative-src">المصدر: ${srcName(c.source_url)} · الحقوق لأصحابها</div>
      <div class="creative-tags">
        <span class="tag">${marketName(b?b.market:'')}</span>
        <span class="tag">${typeName(c.type)}</span>
        ${c.occasion&&c.occasion!=='none'?`<span class="tag">${occName(c.occasion)}</span>`:''}
      </div>
    </div></div>`;
}
function bindCreativeCards(){
  app.querySelectorAll('.creative-card').forEach(el=>el.onclick=()=>{
    const c=state.creatives.find(x=>x.id===el.dataset.cid);
    if(c) openLightbox(c);
  });
}
function openLightbox(c){
  const b=brandById(c.brand_id);
  $('#lightboxImg').src=''; b64ToURL(c.img).then(u=>{$('#lightboxImg').src=u;});
  $('#lightboxMeta').innerHTML=`<b>${b?b.name_ar:''}</b> — ${marketName(b?b.market:'')} · ${catName(b?b.category:'')}<br>
    النوع: ${typeName(c.type)} · المناسبة: ${occName(c.occasion||'none')} · المستوى: ${c.tier==='curated'?'منتقى ✦':'عادي'}<br>
    ${c.source_url?`<a class="plink" href="${c.source_url}" target="_blank" rel="noopener">المصدر ↗</a>`:''}
    <a class="plink" href="#/brand/${c.brand_id}" id="lbBrand">ملف البراند</a>`;
  $('#lightbox').hidden=false;
  const lb=$('#lbBrand'); if(lb) lb.onclick=()=>{$('#lightbox').hidden=true;};
}
function closeLightbox(){$('#lightbox').hidden=true;}

/* ── views ── */
function renderHome(keepScroll){
  const list=applyFilters(state.creatives);
  const curatedN=state.creatives.filter(c=>c.tier==='curated').length;
  app.innerHTML=`
  <section class="hero">
    <span class="hero-kicker">✦ رصد حي للكرياتيف العربي</span>
    <h1>كل ما تنزله براندات <em>السعودية ومصر</em>، منتقى بعين كرياتيف دايركتر.</h1>
    <p>اختار السوق والفئة، وشوف التصاميم والإعلانات الحقيقية الشغالة دلوقتي — مرتبة بالمناسبة والنوع، ومفلترة بالذوق، مش بالخوارزمية.</p>
    <div class="hero-stats">
      <div class="stat"><b>${state.brands.length}</b><span>براند مرصود</span></div>
      <div class="stat"><b>${curatedN}</b><span>عمل منتقى</span></div>
      <div class="stat"><b>2</b><span>أسواق</span></div>
      <div class="stat"><b>5</b><span>فئات</span></div>
    </div>
  </section>
  ${filterBar()}
  <div class="section-head"><h2>الأعمال</h2><span class="count">${list.length} عمل</span></div>
  <div class="grid" id="grid">${
    list.length? list.map(creativeCard).join('')
    : `<div class="empty"><b>الرصد بدأ للتو</b>جاري ملء ${state.f.tier==='curated'?'المنتقى':'الأرشيف'} في هذا القسم — جرّب مستوى «كل حاجة» أو فئة تانية.</div>`
  }</div>`;
  bindFilters(); bindCreativeCards(); hydrate(app);
  if(keepScroll) window.scrollTo({top:window.scrollY});
}

function renderBrands(){
  const f=state.f;
  const list=state.brands.filter(b=>
    (f.market==='all'||b.market===f.market)&&(f.category==='all'||b.category===f.category)&&(f.grade==='all'||b.grade===f.grade));
  app.innerHTML=`
  <div class="section-head" style="margin-top:36px"><h2>دليل البراندات</h2><span class="count">${list.length} براند</span></div>
  ${filterBar()}
  <div class="brands-grid" style="margin-top:22px">${list.map(b=>{
    const n=state.creatives.filter(c=>c.brand_id===b.id).length;
    return `<div class="brand-card" data-bid="${b.id}">
      <div class="brand-card-top">
        <div class="brand-logo">${b.logo?`<img src="${b.logo}" alt="">`:b.name_ar[0]}</div>
        <div><h3>${b.name_ar}</h3><div class="en">${b.name_en}</div></div>
      </div>
      <div class="note">${b.note||''}</div>
      <div class="meta"><span class="tag">${marketName(b.market)}</span><span class="tag">${catName(b.category)}</span>
        <span class="tag">${n} عمل</span><span class="tag" style="background:var(--gold-soft);color:var(--gold)">${b.grade}</span></div>
    </div>`;}).join('')}</div>`;
  bindFilters();
  app.querySelectorAll('.brand-card').forEach(el=>el.onclick=()=>{location.hash='#/brand/'+el.dataset.bid;});
}

function renderBrand(id){
  const b=brandById(id);
  if(!b){location.hash='#/brands';return;}
  if(!canOpenBrand(id)){openPaywall();return renderBrands();}
  markOpenBrand(id);
  const list=state.creatives.filter(c=>c.brand_id===id);
  const adUrl='https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country='+(b.market==='sa'?'SA':'EG')+'&q='+encodeURIComponent(b.name_en)+'&search_type=keyword_unordered&media_type=all';
  app.innerHTML=`
  <a class="back-link" href="#/brands">→ كل البراندات</a>
  <div class="profile-hero">
    <div class="profile-top">
      <div class="profile-logo">${b.logo?`<img src="${b.logo}" alt="">`:b.name_ar[0]}</div>
      <div>
        <h1>${b.name_ar}</h1>
        <div class="en">${b.name_en} · ${marketName(b.market)} · ${catName(b.category)} · تصنيف ${b.grade}</div>
      </div>
    </div>
    ${b.note?`<p class="profile-note"><b>ملاحظة الكيوريتر:</b> ${b.note}</p>`:''}
    <div class="profile-links">
      ${b.ig?`<a class="plink" href="https://instagram.com/${b.ig}" target="_blank" rel="noopener">انستجرام ↗</a>`:''}
      ${b.tiktok?`<a class="plink" href="https://www.tiktok.com/@${b.tiktok}" target="_blank" rel="noopener">تيك توك ↗</a>`:''}
      <a class="plink" href="${adUrl}" target="_blank" rel="noopener">إعلاناته الشغالة (مكتبة ميتا) ↗</a>
      <a class="plink" href="https://ads.tiktok.com/business/creativecenter/inspiration/popular/ads/pc/ar" target="_blank" rel="noopener">أفضل إعلانات تيك توك ↗</a>
    </div>
  </div>
  <div class="section-head"><h2>الأعمال المرصودة</h2><span class="count">${list.length} عمل</span></div>
  <div class="grid">${list.length?list.map(creativeCard).join(''):
    `<div class="empty"><b>قيد الرصد</b>بنجهز أعمال ${b.name_ar} حاليا — تفحص يدوي بعين الكيوريتر، مش سكرابينج عشوائي.</div>`}</div>`;
  bindCreativeCards(); hydrate(app);
}

function renderCollections(){
  app.innerHTML=`
  <div class="section-head" style="margin-top:36px"><h2>المختارات</h2><span class="count">منتقاة بإيد الكيوريتر</span></div>
  <div class="brands-grid">${state.collections.map(c=>`
    <div class="collection-card" data-cid="${c.id}">
      <span class="cc-count">${c.creative_ids.length} عمل</span>
      <h3>${c.title}</h3><p>${c.desc||''}</p>
    </div>`).join('')}</div>`;
  app.querySelectorAll('.collection-card').forEach(el=>el.onclick=()=>{location.hash='#/collection/'+el.dataset.cid;});
}

function renderCollection(id){
  const c=state.collections.find(x=>x.id===id);
  if(!c){location.hash='#/collections';return;}
  const list=c.creative_ids.map(i=>state.creatives.find(x=>x.id===i)).filter(Boolean);
  app.innerHTML=`
  <a class="back-link" href="#/collections">→ كل المختارات</a>
  <div class="section-head"><h2>${c.title}</h2><span class="count">${list.length} عمل</span></div>
  <div class="grid">${list.length?list.map(creativeCard).join(''):
    `<div class="empty"><b>قريبا</b>المجموعة دي بتتملي مع أول رصد كامل.</div>`}</div>`;
  bindCreativeCards(); hydrate(app);
}

/* ── chrome ── */
function bindChrome(){
  $('#lightboxClose').onclick=closeLightbox;
  $('#lightboxBack').onclick=closeLightbox;
  $('#paywallClose').onclick=closePaywall;
  $('#paywallBack').onclick=closePaywall;
  $('#proBtn').onclick=openPaywall;
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeLightbox();closePaywall();}});
}
boot();
