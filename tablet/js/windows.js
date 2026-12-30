/* ============================================================================
   Gen Pad OS 27 — windows.js
   Windowed apps: traffic lights, drag, resize, fullscreen, Exposé, z-order.
   ========================================================================= */
(function(){
'use strict';
const {el, $, $$} = GenOS;

const open = new Map();      /* appId -> window record */
let z = 200;
let cascade = 0;

const LIGHTS = {
  close:`<svg viewBox="0 0 10 10"><path d="M2.4 2.4 7.6 7.6M7.6 2.4 2.4 7.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>`,
  min:  `<svg viewBox="0 0 10 10"><path d="M2.4 5h5.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  max:  `<svg viewBox="0 0 10 10"><path d="M2.6 7.4V2.6h4.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>`
};

function viewport(){
  const sb = $('#statusbar').getBoundingClientRect().height;
  return {w: innerWidth, h: innerHeight, top: sb};
}

function defaultSize(){
  const v = viewport();
  const w = Math.min(v.w * .80, 1080);
  const h = Math.min(v.h * .74, 760);
  return {w, h};
}

function placeholder(id){
  const meta = GenOS.APP[id] || {name:id, icon:'info'};
  return (body) => {
    body.appendChild(el('div', {class:'app-empty'},
      GenIcons.el(meta.icon),
      el('h2', {text: meta.name}),
      el('p', {text:'Bu uygulama Gen Pad OS 27 önizlemesinde yer tutucu olarak duruyor. Çekirdek pencereler, Liquid Glass malzemesi ve Siri AI hazır.'}),
      el('div', {class:'app-empty-actions'},
        el('button', {class:'btn-primary', onClick:() => window.Siri.open(`“${meta.name}” uygulamasında neler yapabilirim?`)}, 'Siri AI’ya sor'),
        el('button', {class:'btn-ghost', onClick:() => window.openWindow('settings')}, 'Ayarlar')
      )
    ));
  };
}

function openWindow(appId, opts){
  const meta = GenOS.APP[appId];
  if(!meta){ GenOS.toast('Bilinmeyen uygulama: ' + appId); return; }
  if(appId === 'siri'){ window.Siri.open(); return; }

  const existing = open.get(appId);
  if(existing && !(opts && opts.fresh)){
    focusWin(existing);
    if(existing.minimized) restoreWin(existing);
    return existing;
  }

  const v = viewport();
  const {w, h} = defaultSize();
  const step = (cascade++ % 5);
  const left = Math.max(12, Math.min(v.w - w - 12, (v.w - w)/2 + step*26 - 52));
  const top  = Math.max(v.top + 8, Math.min(v.h - h - 24, v.top + (v.h - v.top - h)/2 + step*22 - 44));

  const win = el('section', {class:'window focus', role:'dialog', 'aria-label':meta.name, style:{
    left: left+'px', top: top+'px', width: w+'px', height: h+'px', zIndex: ++z
  }});
  win.style.setProperty('--origin', '50% 60%');

  const bar = el('header', {class:'win-bar'},
    el('div', {class:'lights'},
      el('button', {class:'l-close', 'aria-label':'Kapat', onClick:(e)=>{e.stopPropagation(); closeWin(appId);}}, el('i',{html:LIGHTS.close})),
      el('button', {class:'l-min', 'aria-label':'Küçült', onClick:(e)=>{e.stopPropagation(); minimizeWin(appId);}}, el('i',{html:LIGHTS.min})),
      el('button', {class:'l-max', 'aria-label':'Tam ekran', onClick:(e)=>{e.stopPropagation(); toggleFull(appId);}}, el('i',{html:LIGHTS.max}))
    ),
    el('div', {class:'win-title', text: meta.name}),
    el('div', {class:'win-tools'},
      el('button', {title:'Uygulama menüsü', html:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>', onClick:() => appMenu(appId)})
    )
  );

  const body = el('div', {class:'win-body', id:'wb-'+appId});
  const grip = el('div', {class:'win-resize'});
  win.append(bar, body, grip);
  $('#windows').appendChild(win);

  const rec = {id:appId, node:win, body, meta, full:false, minimized:false};
  open.set(appId, rec);

  /* content */
  const build = (window.AppBuilders && window.AppBuilders[appId]) || placeholder(appId);
  try{ build(body, rec); }
  catch(err){ console.error('app build failed', appId, err); placeholder(appId)(body, rec); }

  /* interaction */
  win.addEventListener('pointerdown', () => focusWin(rec), true);
  makeDraggable(rec, bar);
  makeResizable(rec, grip);
  document.body.classList.add('window-open');
  document.body.classList.toggle('dark-app', ['terminal','cinema','camera','photos'].includes(appId));
  /* keep it on screen */
  requestAnimationFrame(() => placeDock(true));
  return rec;
}

function focusWin(rec){
  if(!rec) return;
  open.forEach(r => r.node.classList.remove('focus'));
  rec.node.classList.add('focus');
  rec.node.style.zIndex = ++z;
  document.body.classList.toggle('dark-app', ['terminal','cinema','camera','photos'].includes(rec.id));
}

function closeWin(appId){
  const r = open.get(appId);
  if(!r) return;
  r.node.classList.add('closing');
  setTimeout(() => {
    r.node.remove();
    open.delete(appId);
    if(!open.size){ document.body.classList.remove('window-open','dark-app'); }
    else focusWin([...open.values()].pop());
  }, 250);
}
function closeAllWindows(silent){
  [...open.keys()].forEach(id => {
    const r = open.get(id);
    r.node.remove();
    open.delete(id);
  });
  document.body.classList.remove('window-open','dark-app');
  if(!silent) GenOS.toast('Tüm pencereler kapandı');
}
function minimizeWin(appId){
  const r = open.get(appId);
  if(!r) return;
  r.minimized = true;
  r.node.classList.add('min');
  setTimeout(() => { r.node.style.display = 'none'; r.node.classList.remove('min'); }, 280);
  if(![...open.values()].some(x => !x.minimized)) document.body.classList.remove('window-open');
}
function restoreWin(rec){
  rec.minimized = false;
  rec.node.style.display = 'flex';
  document.body.classList.add('window-open');
  focusWin(rec);
}
function toggleFull(appId){
  const r = open.get(appId);
  if(!r) return;
  r.full = !r.full;
  r.node.classList.toggle('fullscreen', r.full);
  if(r.full){
    r._restore = {left:r.node.style.left, top:r.node.style.top, width:r.node.style.width, height:r.node.style.height};
    Object.assign(r.node.style, {left:'0px', top:null, width:'100%', height:''});
    r.node.style.inset = 'calc(clamp(28px,4.4vmin,44px)) 0 0 0';
    r.node.style.width = 'auto'; r.node.style.height = 'auto';
  } else {
    r.node.style.inset = '';
    if(r._restore) Object.assign(r.node.style, r._restore);
  }
}

function makeDraggable(rec, bar){
  let st = null;
  bar.addEventListener('pointerdown', (e) => {
    if(e.target.closest('button')) return;
    if(rec.full) return;
    const r = rec.node.getBoundingClientRect();
    st = {x:e.clientX, y:e.clientY, left:r.left, top:r.top};
    bar.setPointerCapture(e.pointerId);
    rec.node.style.transition = 'none';
    const move = (ev) => {
      if(!st) return;
      const v = viewport();
      const nx = Math.max(-20, Math.min(v.w - 80, st.left + ev.clientX - st.x));
      const ny = Math.max(v.top - 6, Math.min(v.h - 60, st.top + ev.clientY - st.y));
      rec.node.style.left = nx + 'px';
      rec.node.style.top = ny + 'px';
    };
    const up = () => {
      st = null;
      rec.node.style.transition = '';
      bar.removeEventListener('pointermove', move);
      bar.removeEventListener('pointerup', up);
    };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', up);
  });
}

function makeResizable(rec, grip){
  let st = null;
  grip.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    const r = rec.node.getBoundingClientRect();
    st = {x:e.clientX, y:e.clientY, w:r.width, h:r.height};
    grip.setPointerCapture(e.pointerId);
    const move = (ev) => {
      if(!st) return;
      const nw = Math.max(320, st.w + ev.clientX - st.x);
      const nh = Math.max(240, st.h + ev.clientY - st.y);
      rec.node.style.width = nw + 'px';
      rec.node.style.height = nh + 'px';
    };
    const up = () => {
      st = null;
      grip.removeEventListener('pointermove', move);
      grip.removeEventListener('pointerup', up);
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up);
  });
}

function appMenu(appId){
  GenOS.sheet({
    title: GenOS.appName(appId),
    text: 'Pencereyi taşı, boyutlandır ya da tam ekrana al. Yeşil düğme tam ekran, sarı düğme Dock’a küçültür.',
    actions:[
      {label:'Tam ekran', onClick:() => toggleFull(appId)},
      {label:'Kapat', primary:true, onClick:() => closeWin(appId)}
    ]
  });
}

/* Exposé ---------------------------------------------------------------- */
function expose(){
  const host = $('#expose');
  if(host.classList.contains('open')){ GenOS.closeOverlay('expose'); return; }
  const list = [...open.values()].filter(r => !r.minimized);
  host.innerHTML = '';
  const wrap = el('div', {class:'ex-wrap'});
  if(!list.length){
    wrap.appendChild(el('div', {style:{color:'var(--ink-2)',fontSize:'15px',textAlign:'center',padding:'2em 0'}}, 'Açık pencere yok. Dock’tan bir uygulama açın.'));
  } else {
    const grid = el('div', {class:'ex-grid'});
    list.forEach(r => {
      const card = el('div', {class:'ex-card', onClick:() => { GenOS.closeOverlay('expose'); focusWin(r); }},
        el('div', {class:'ex-head'}, el('i',{class:'dot'}), el('i',{class:'dot'}), el('i',{class:'dot'}), el('span', {text:r.meta.name})),
        el('div', {class:'ex-body'},
          el('div', {style:{display:'flex',gap:'10px',alignItems:'center',marginBottom:'8px'}},
            GenIcons.el(r.meta.icon),
            el('div', {}, el('div',{style:{color:'#fff',fontWeight:'600',fontSize:'12px'}}, r.meta.name))
          ),
          el('div', {text: r.full ? 'Tam ekran · ' + Math.round(r.node.offsetWidth) + '×' + Math.round(r.node.offsetHeight) : 'Pencere · ' + Math.round(r.node.offsetWidth) + '×' + Math.round(r.node.offsetHeight)})
        )
      );
      card.querySelector('.app-icon').style.width = '34px';
      card.querySelector('.app-icon').style.height = '34px';
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
  }
  wrap.appendChild(el('button', {class:'btn-ghost', style:{marginTop:'6px'}, onClick:() => { closeAllWindows(); GenOS.closeOverlay('expose'); }}, 'Tümünü kapat'));
  host.appendChild(el('div', {class:'scrim'}));
  host.appendChild(wrap);
  GenOS.openOverlay('expose');
}

/* keep the dock clear of full-screen windows ---------------------------- */
function placeDock(){ /* reserved for stage-manager style docking */ }

/* global keys ----------------------------------------------------------- */
document.addEventListener('keydown', (e) => {
  const meta = e.metaKey || e.ctrlKey;
  if(meta && e.key.toLowerCase() === 'w'){ const r = [...open.values()].pop(); if(r){ e.preventDefault(); closeWin(r.id); } }
  if(meta && e.key === 'Tab'){ e.preventDefault(); cycle(); }
  if(meta && e.key.toLowerCase() === 'q'){ if(open.size){ e.preventDefault(); closeAllWindows(); } }
  if(e.key === 'Escape'){
    if(open.size && !GenOS.isOverlayOpen()){ const r = [...open.values()].pop(); closeWin(r.id); }
  }
  if(e.key === 'F3' || (meta && e.key === 'ArrowUp')){ e.preventDefault(); expose(); }
});
function cycle(){
  const list = [...open.values()].filter(r => !r.minimized);
  if(list.length < 1) return;
  const front = list[list.length-1];
  const next = list[0] === front ? list[1] || list[0] : list[0];
  focusWin(next);
}

/* app switcher via swipe up on the home indicator ----------------------- */
window.openWindow = openWindow;
window.closeAllWindows = closeAllWindows;
window.closeWindow = closeWin;
window.minimizeWindow = minimizeWin;
window.expose = expose;
window.Windows = {open, focusWin, closeWin, closeAllWindows, minimizeWin, toggleFull, expose};
})();
