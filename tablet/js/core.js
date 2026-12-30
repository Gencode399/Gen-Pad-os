/* ============================================================================
   Gen Pad OS 27 — core.js
   Helpers, persisted state, app catalogue, overlays, toast/banner/sheet.
   ========================================================================= */
(function(){
'use strict';

/* ── tiny DOM helpers ───────────────────────────────────────────────────── */
const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
function el(tag, props, ...kids){
  const n = document.createElement(tag);
  if(props) for(const k in props){
    const v = props[k];
    if(v == null || v === false) continue;
    if(k === 'class') n.className = v;
    else if(k === 'html') n.innerHTML = v;
    else if(k === 'text') n.textContent = v;
    else if(k === 'style' && typeof v === 'object') Object.assign(n.style, v);
    else if(k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2).toLowerCase(), v);
    else if(k === 'data') for(const d in v) n.dataset[d] = v[d];
    else n.setAttribute(k, v);
  }
  for(const kid of kids.flat()){
    if(kid == null || kid === false) continue;
    n.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
  }
  return n;
}
const clamp = (v,a,b) => Math.min(b, Math.max(a, v));
const raf = (fn) => requestAnimationFrame(fn);

/* ── app catalogue ──────────────────────────────────────────────────────── */
const APPS = [
  {id:'siri',       name:'Siri AI',        icon:'siri',       cat:'Yardımcılar'},
  {id:'browser',    name:'Gen Browser',    icon:'browser',    cat:'Bilgi'},
  {id:'messages',   name:'Mesajlar',       icon:'messages',   cat:'İletişim', badge:2},
  {id:'mail',       name:'Mail',           icon:'mail',       cat:'İletişim', badge:12},
  {id:'music',      name:'Müzik',          icon:'music',      cat:'Eğlence'},
  {id:'photos',     name:'Fotoğraflar',    icon:'photos',     cat:'Yaratıcılık'},
  {id:'camera',     name:'Kamera',         icon:'camera',     cat:'Yaratıcılık'},
  {id:'calendar',   name:'Takvim',         icon:'calendar',   cat:'Üretkenlik'},
  {id:'weather',    name:'Hava Durumu',    icon:'weather',    cat:'Bilgi'},
  {id:'clock',      name:'Saat',           icon:'clock',      cat:'Yardımcılar'},
  {id:'maps',       name:'Haritalar',      icon:'maps',       cat:'Bilgi'},
  {id:'notes',      name:'Notlar',         icon:'notes',      cat:'Üretkenlik'},
  {id:'reminders',  name:'Anımsatıcılar',  icon:'reminders',  cat:'Üretkenlik'},
  {id:'files',      name:'Dosyalar',       icon:'files',      cat:'Üretkenlik'},
  {id:'settings',   name:'Ayarlar',        icon:'settings',   cat:'Yardımcılar'},
  {id:'store',      name:'Gen Store',      icon:'genstore',   cat:'Yardımcılar', badge:3},
  {id:'terminal',   name:'Terminal',       icon:'terminal',   cat:'Yardımcılar'},
  {id:'calculator', name:'Hesap Makinesi', icon:'calculator', cat:'Yardımcılar'},
  {id:'cinema',     name:'Gen Cinema',     icon:'cinema',     cat:'Eğlence'},
  {id:'freeform',   name:'Serbest Form',   icon:'freeform',   cat:'Yaratıcılık'},
  {id:'books',      name:'Kitaplar',       icon:'books',      cat:'Eğlence'},
  {id:'shortcuts',  name:'Kestirmeler',    icon:'shortcuts',  cat:'Yardımcılar'},
  {id:'translate',  name:'Çeviri',         icon:'translate',  cat:'Yardımcılar'},
  {id:'passwords',  name:'Parolalar',      icon:'passwords',  cat:'Yardımcılar'},
  {id:'home',       name:'Ev',             icon:'home',       cat:'Yardımcılar'},
  {id:'health',     name:'Sağlık',         icon:'health',     cat:'Yardımcılar'},
  {id:'podcasts',   name:'Podcast\'ler',   icon:'podcasts',   cat:'Eğlence'},
  {id:'playground', name:'Görsel Stüdyo',  icon:'playground', cat:'Yaratıcılık'},
  {id:'about',      name:'Gen Pad OS 27',  icon:'genpad',     cat:'Yardımcılar'}
];
const APP = Object.fromEntries(APPS.map(a => [a.id, a]));
const appName = id => (APP[id] || {name:id}).name;

/* ── wallpapers (from the Gen TV OS collection) ─────────────────────────── */
const WALLS = [
  {id:'liquid',     name:'Liquid Glass',  tone:'dark'},
  {id:'aurora',     name:'Kuzey Işıkları',tone:'dark'},
  {id:'silk',       name:'İpek',          tone:'light'},
  {id:'alpine',     name:'Alpler',        tone:'light'},
  {id:'bosphorus',  name:'Boğaz',         tone:'dark'},
  {id:'cappadocia', name:'Kapadokya',     tone:'light'},
  {id:'city',       name:'Şehir',         tone:'dark'},
  {id:'dunes',      name:'Kumullar',      tone:'light'},
  {id:'earth',      name:'Dünya',         tone:'dark'},
  {id:'forest',     name:'Orman',         tone:'dark'},
  {id:'jelly',      name:'Jöle',          tone:'dark'},
  {id:'reef',       name:'Resif',         tone:'dark'}
];
const wallURL = id => `assets/wallpapers/${id}.webp`;

/* ── persisted state ────────────────────────────────────────────────────── */
const KEY = 'genpad.state.v1';
const DEFAULTS = {
  wallpaperHome:'liquid',
  wallpaperLock:'aurora',
  tint:.32,
  brightness:.92,
  volume:.62,
  theme:'auto',           /* auto | light | dark */
  motion:'fluid',         /* full | fluid | calm */
  labels:true,
  dockHidden:false,
  premiumGlass:true,
  page:0,
  siriSeen:false,
  focus:null,             /* null | 'Rahatsız Etme' | 'İş' | 'Uyku' */
  wifi:true, bluetooth:true, airplane:false, lowPower:false, rotationLock:false,
  darkMode:false,
  dock:['messages','browser','mail','music','photos','notes','files','terminal','settings','store'],
  hidden:[],
  notes:[
    {id:'n1', title:'Gen Pad OS 27', body:'Liquid Glass yeniden çizildi.\n\n• Yeni Siri AI paneli\n• Pencereli uygulamalar (trafik ışıkları)\n• Glass tint kaydırıcısı: ultra şeffaf ↔ tamamen renkli\n• 12 Gen duvar kağıdı', ts: Date.now()-1000*60*42},
    {id:'n2', title:'Yapılacaklar', body:'— Dock camına kenar ışığı ekle\n— Hava durumu saatlik grafiği\n— Stage Manager şeridi', ts: Date.now()-1000*60*60*26}
  ],
  addedApps:[],
  widgetLayout:null
};
let S = JSON.parse(JSON.stringify(DEFAULTS));
const clone = (o) => JSON.parse(JSON.stringify(o));
/* State is hydrated **in place**: every module holds the same object reference, so a
   restore or a reset never leaves a module looking at a stale copy. */
function load(){
  const defaults = clone(DEFAULTS);
  let saved = {};
  try{
    const raw = localStorage.getItem(KEY);
    if(raw) saved = JSON.parse(raw) || {};
  }catch(e){ /* ignore corrupt state */ }
  for(const k in defaults) S[k] = (saved[k] !== undefined) ? saved[k] : defaults[k];
  for(const k in saved) if(!(k in defaults)) S[k] = saved[k];
  return S;
}
let saveTimer = null;
function save(){
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){}
  }, 180);
}
function reset(){
  const d = clone(DEFAULTS);
  for(const k in d) S[k] = d[k];
  for(const k in S) if(!(k in d)) delete S[k];
  save(); apply();
}

/* ── apply state to the document ───────────────────────────────────────── */
function apply(){
  const r = document.documentElement.style;
  r.setProperty('--gt', S.tint);
  r.setProperty('--brightness', S.brightness);
  const dim = $('#dim');
  if(dim) dim.style.opacity = String(Math.max(0, 1 - S.brightness) * .92);
  $('#wp-home').style.backgroundImage = `url("${wallURL(S.wallpaperHome)}")`;
  $('#wp-lock').style.backgroundImage = `url("${wallURL(S.wallpaperLock)}")`;
  document.body.classList.toggle('hide-labels', !S.labels);
  document.body.classList.toggle('dock-hidden', !!S.dockHidden);
  document.body.classList.toggle('ultra-clear', !S.premiumGlass);
  document.body.classList.toggle('reduced-glass', !S.premiumGlass);
  document.body.classList.toggle('reduce-motion', S.motion === 'calm');
  document.body.classList.toggle('light-wallpaper', (WALLS.find(w=>w.id===S.wallpaperHome)||{}).tone === 'light');
  $('#sb-focus').hidden = !S.focus;
  if(S.focus) $('#sb-focus').title = S.focus;
  const fill = $('#sb-batt-fill');
  if(fill) fill.style.transform = `scaleX(${S.lowPower ? .22 : .87})`;
  $('#sb-batt-num').textContent = S.lowPower ? '22' : '87';
  document.documentElement.style.setProperty('--cc-wifi', S.wifi ? '#0a84ff' : 'rgba(255,255,255,.16)');
  save();
}

/* ── clock ──────────────────────────────────────────────────────────────── */
function tick(){
  const d = new Date();
  const t = L.time(d);
  const sbT = $('#sb-time'); if(sbT) sbT.textContent = t;
  const sbD = $('#sb-date'); if(sbD) sbD.textContent = L.dateShort(d);
  const lt = $('#lock-time'); if(lt) lt.textContent = t;
  const ld = $('#lock-date'); if(ld) ld.textContent = L.dateLong(d);
  const ncT = $('#nc-time'); if(ncT) ncT.textContent = t;
  const ncD = $('#nc-date'); if(ncD) ncD.textContent = L.dateLong(d);
  document.querySelectorAll('[data-clock-hm]').forEach(n => n.textContent = t);
  document.querySelectorAll('[data-clock-h]').forEach(n => n.textContent = String(d.getHours()).padStart(2,'0'));
  document.querySelectorAll('[data-clock-m]').forEach(n => n.textContent = String(d.getMinutes()).padStart(2,'0'));
  const cal = document.querySelector('.w-cal .wc-num');
  if(cal) cal.textContent = d.getDate();
  const calDay = document.querySelector('.w-cal .wc-day');
  if(calDay) calDay.textContent = L.weekday(d);
}
function startClock(){ tick(); setInterval(tick, 1000); }

/* ── overlays ───────────────────────────────────────────────────────────── */
let openStack = [];
function openOverlay(id){
  const o = $('#'+id);
  if(!o) return;
  if(openStack.includes(id)) return;
  openStack.push(id);
  o.classList.add('open');
  document.body.classList.add('overlay-open');
  if(id === 'spotlight') document.body.classList.add('spotlight-open');
  if(typeof window.onOverlayOpen === 'function') window.onOverlayOpen(id);
}
function closeOverlay(id){
  const o = id ? $('#'+id) : null;
  openStack = openStack.filter(x => x !== id);
  if(o) o.classList.remove('open');
  if(id === 'spotlight') document.body.classList.remove('spotlight-open');
  if(!openStack.length) document.body.classList.remove('overlay-open');
  if(typeof window.onOverlayClose === 'function') window.onOverlayClose(id);
}
function closeAllOverlays(){
  [...openStack].forEach(closeOverlay);
}
function isOverlayOpen(){ return openStack.length > 0; }
function topOverlay(){ return openStack[openStack.length-1]; }

/* ── toast ──────────────────────────────────────────────────────────────── */
let toastTimer = null;
function toast(msg, ms=1900){
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

/* ── notification banner ───────────────────────────────────────────────── */
function banner({icon, title, text, time='şimdi', dark}){
  const host = $('#banners');
  const b = el('div', {class:'banner' + (dark !== false ? ' dark' : '')},
    GenIcons.el(icon || 'genpad'),
    el('div', {class:'bn-body'},
      el('div', {class:'bn-head'}, el('span', {text: appName(icon)}), el('span', {text: time})),
      el('div', {class:'bn-title', text: title || ''}),
      el('div', {class:'bn-text', text: text || ''})
    )
  );
  host.appendChild(b);
  setTimeout(() => { b.classList.add('out'); setTimeout(()=>b.remove(), 340); }, 4200);
  b.addEventListener('click', () => { b.classList.add('out'); setTimeout(()=>b.remove(), 320); });
  return b;
}

/* ── sheet / modal ─────────────────────────────────────────────────────── */
function sheet({title, text, actions}){
  const layer = $('#modal-layer');
  const btns = (actions && actions.length ? actions : [{label:'Tamam', primary:true}]).map(a =>
    el('button', {class: a.primary ? 'primary' : '', onClick: () => { close(); a.onClick && a.onClick(); }}, a.label)
  );
  const box = el('div', {class:'sheet'},
    el('h3', {text: title}),
    text ? el('p', {text}) : null,
    el('div', {class:'sheet-actions'}, btns)
  );
  layer.innerHTML = '';
  layer.appendChild(box);
  layer.classList.add('open');
  function close(){ layer.classList.remove('open'); layer.innerHTML = ''; }
  layer.onclick = (e) => { if(e.target === layer) close(); };
  return close;
}

/* ── long press helper ─────────────────────────────────────────────────── */
function longPress(node, ms, fn){
  let timer = null, moved = false;
  const start = (e) => {
    moved = false;
    const t = e.touches ? e.touches[0] : e;
    const x0 = t.clientX, y0 = t.clientY;
    timer = setTimeout(() => { if(!moved) fn(e); }, ms);
    const mv = (ev) => {
      const p = ev.touches ? ev.touches[0] : ev;
      if(Math.hypot(p.clientX-x0, p.clientY-y0) > 8){ moved = true; clearTimeout(timer); cleanup(); }
    };
    const cleanup = () => {
      clearTimeout(timer);
      document.removeEventListener('pointermove', mv);
      document.removeEventListener('pointerup', cleanup);
      document.removeEventListener('pointercancel', cleanup);
    };
    document.addEventListener('pointermove', mv);
    document.addEventListener('pointerup', cleanup);
    document.addEventListener('pointercancel', cleanup);
  };
  node.addEventListener('pointerdown', start);
}

/* ── navigation ────────────────────────────────────────────────────────── */
function goHome(){
  if(typeof window.closeAllWindows === 'function') window.closeAllWindows(true);
  closeAllOverlays();
  document.body.classList.remove('jiggle', 'window-open');
  if(typeof window.setSpringboardVisible === 'function') window.setSpringboardVisible(true);
}
function openApp(id){
  if(typeof window.openWindow === 'function') window.openWindow(id);
  else toast('Uygulama açılamadı: ' + id);
}

window.GenOS = {
  $, $$, el, clamp, raf, longPress,
  APPS, APP, appName, WALLS, wallURL,
  get state(){ return S; }, S, load, save, apply, reset,
  startClock, tick,
  openOverlay, closeOverlay, closeAllOverlays, isOverlayOpen, topOverlay,
  toast, banner, sheet, goHome, openApp
};
})();
