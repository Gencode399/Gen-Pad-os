/* ============================================================================
   Gen Pad OS 27 — springboard.js
   Home pages, icon grid, dock, App Library entry, drag & jiggle editing.
   ========================================================================= */
(function(){
'use strict';
const {el, $, $$, toast, toast:say} = GenOS;
const S = GenOS.state;

/* fixed widget skeleton per page (widgets are not draggable in this build) */
const LAYOUT = [
  { widgets:[['weather','wide'],['clock','small'],['suggestions','small'],['notes','small'],['battery','small']] },
  { widgets:[['photos','wide'],['music','small'],['calendar','small'],['siri','small']] }
];

const DEFAULT_PAGES = [
  ['files','notes','settings','store','terminal','cinema','freeform','books','shortcuts','translate','passwords','about'],
  ['siri','weather','clock','calendar','maps','reminders','health','podcasts','playground','camera','home','calculator']
];

function ensureLayout(){
  if(!Array.isArray(S.pages) || S.pages.length !== LAYOUT.length){
    S.pages = DEFAULT_PAGES.map(p => p.slice());
    GenOS.save();
  }
  if(!Array.isArray(S.dock) || !S.dock.length){
    S.dock = ['messages','browser','mail','music','photos','notes','files','calendar','settings','store'];
    GenOS.save();
  }
}

/* ── cells ─────────────────────────────────────────────────────────────── */
function cell(id, inDock){
  const meta = GenOS.APP[id];
  if(!meta) return el('div');
  const c = el('div', {class:'app-cell', data:{app:id}, role:'button', tabindex:'0', 'aria-label':meta.name});
  c.appendChild(GenIcons.el(meta.icon));
  if(!inDock){
    c.appendChild(el('div', {class:'app-label', text:meta.name}));
    if(meta.badge) c.appendChild(el('div', {class:'badge', text:String(meta.badge)}));
    const rm = el('button', {class:'jiggle-remove', 'aria-label':'Kaldır', onClick:(e)=>{e.stopPropagation(); removeApp(id);}}, '−');
    c.appendChild(rm);
    attachDrag(c, inDock);
  }
  const open = (e) => {
    if(document.body.classList.contains('jiggle')) return;
    if(c._dragged) return;
    e.preventDefault();
    GenOS.openApp(id);
  };
  c.addEventListener('click', open);
  c.addEventListener('keydown', (e) => { if(e.key === 'Enter' || e.key === ' ') open(e); });
  if(!inDock){
    GenOS.longPress(c, 460, () => {
      if(document.body.classList.contains('jiggle')) return;
      startJiggle(c);
    });
  }
  return c;
}

/* ── render ────────────────────────────────────────────────────────────── */
let pagesHost, dotsHost;
function render(){
  ensureLayout();
  pagesHost = $('#pages');
  dotsHost = $('#page-dots');
  pagesHost.innerHTML = '';
  LAYOUT.forEach((meta, i) => {
    const page = el('div', {class:'page', data:{page:i}});
    meta.widgets.forEach(([kind, size]) => {
      const fn = window.Widgets[kind];
      if(fn) page.appendChild(fn(size));
    });
    (S.pages[i] || []).forEach(id => { if(!S.hidden.includes(id)) page.appendChild(cell(id)); });
    pagesHost.appendChild(page);
  });
  renderDock();
  renderDots();
  syncPage();
}
function renderDock(){
  const dock = $('#dock');
  dock.innerHTML = '';
  S.dock.forEach(id => dock.appendChild(cell(id, true)));
  dock.appendChild(el('div', {class:'dock-sep'}));
  const lib = el('button', {class:'app-cell dock-lib', 'aria-label':'Uygulama Arşivi', style:{width:'var(--dock-icon)'}});
  const ic = el('div', {class:'app-icon', style:{width:'var(--dock-icon)',height:'var(--dock-icon)',background:'rgba(255,255,255,.18)',backdropFilter:'blur(20px)',WebkitBackdropFilter:'blur(20px)'}});
  const grid = el('div', {style:{position:'absolute',inset:'14%',display:'grid',gridTemplateColumns:'1fr 1fr',gridTemplateRows:'1fr 1fr',gap:'9%'}});
  ['files','music','photos','settings'].forEach(k => {
    const mini = GenIcons.el(GenOS.APP[k].icon);
    mini.style.width = '100%'; mini.style.height = '100%'; mini.style.borderRadius = '28%'; mini.style.boxShadow = 'none';
    grid.appendChild(mini);
  });
  ic.appendChild(grid);
  lib.appendChild(ic);
  lib.addEventListener('click', () => window.Library && window.Library.open());
  dock.appendChild(lib);
}
function renderDots(){
  dotsHost.innerHTML = '';
  LAYOUT.forEach((_, i) => {
    dotsHost.appendChild(el('span', {class: i === (S.page||0) ? 'on' : '', onClick:() => goToPage(i)}));
  });
}
function pageWidth(){
  const p = pagesHost.firstElementChild;
  return p ? p.getBoundingClientRect().width : pagesHost.clientWidth;
}
function goToPage(i, instant){
  const p = pagesHost.children[i];
  if(!p) return;
  const left = i * pageWidth();
  if(instant){ pagesHost.style.scrollBehavior = 'auto'; pagesHost.scrollLeft = left; pagesHost.style.scrollBehavior = ''; }
  else if(typeof pagesHost.scrollTo === 'function') pagesHost.scrollTo({left, behavior:'smooth'});
  else pagesHost.scrollLeft = left;
  S.page = i; GenOS.save();
  $$('#page-dots span').forEach((sp, k) => sp.classList.toggle('on', k === i));
}
function syncPage(){
  const i = Math.round(pagesHost.scrollLeft / pageWidth()) || 0;
  if(S.page !== i){
    S.page = i; GenOS.save();
    $$('#page-dots span').forEach((s, k) => s.classList.toggle('on', k === i));
  }
}

/* ── jiggle / edit mode ────────────────────────────────────────────────── */
let doneBtn = null;
function startJiggle(focusCell){
  document.body.classList.add('jiggle');
  if(!doneBtn){
    doneBtn = el('button', {class:'glass glass-thin', style:{position:'fixed',top:'calc(clamp(30px,4.6vmin,46px) + env(safe-area-inset-top,0px))',right:'clamp(14px,2.4vw,28px)',zIndex:'120',padding:'.5em 1.1em',fontSize:'clamp(11px,1.4vmin,13.5px)',fontWeight:'600'}, onClick: endJiggle}, 'Bitti');
    document.body.appendChild(doneBtn);
  }
  doneBtn.style.display = 'block';
  if(focusCell) focusCell.querySelector('.app-icon').style.transform = 'scale(1.06)';
  toast('Simgeleri sürükleyerek düzenleyin · “−” ile gizleyin', 2600);
  if(!GenOS.state.siriSeen) {}
}
function endJiggle(){
  document.body.classList.remove('jiggle');
  if(doneBtn) doneBtn.style.display = 'none';
  GenOS.save();
}
function removeApp(id){
  if(!S.hidden.includes(id)) S.hidden.push(id);
  GenOS.save();
  render();
  toast(`“${GenOS.appName(id)}” Ana Ekran’dan kaldırıldı · Uygulama Arşivi’nde`);
}

/* ── drag to reorder ───────────────────────────────────────────────────── */
let drag = null;
function attachDrag(node){
  node.addEventListener('pointerdown', (e) => {
    if(!document.body.classList.contains('jiggle')) return;
    if(e.button && e.button !== 0) return;
    e.preventDefault();
    const r = node.getBoundingClientRect();
    drag = {
      node, id:node.dataset.app,
      dx:e.clientX - r.left, dy:e.clientY - r.top,
      x0:e.clientX, y0:e.clientY, moved:false,
      ghost:null, fromPage:Number(node.parentElement.dataset.page)
    };
    node.setPointerCapture && node.setPointerCapture(e.pointerId);
    window.addEventListener('pointermove', onDragMove);
    window.addEventListener('pointerup', onDragEnd);
  });
}
function onDragMove(e){
  if(!drag) return;
  const d = drag;
  if(!d.moved && Math.hypot(e.clientX-d.x0, e.clientY-d.y0) < 6) return;
  if(!d.moved){
    d.moved = true;
    const r = d.node.getBoundingClientRect();
    const g = d.node.cloneNode(true);
    g.classList.add('app-cell','dragging');
    g.style.cssText += `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;z-index:200;pointer-events:none;transition:none`;
    document.body.appendChild(g);
    d.ghost = g;
    d.node.style.opacity = '.24';
  }
  d.ghost.style.left = (e.clientX - d.dx) + 'px';
  d.ghost.style.top = (e.clientY - d.dy) + 'px';
  d.ghost.style.pointerEvents = 'none';
  const under = document.elementFromPoint(e.clientX, e.clientY);
  const target = under && under.closest('.app-cell');
  $$('.app-cell.over').forEach(n => n.classList.remove('over'));
  if(target && target !== d.node && target.dataset.app){
    target.classList.add('over');
    if(target.style.transform !== 'scale(1.08)'){
      target.style.transform = 'scale(1.08)';
      setTimeout(() => { target.style.transform = ''; }, 190);
    }
  }
}
function swap(a, b){
  const pa = Number(a.parentElement.dataset.page), pb = Number(b.parentElement.dataset.page);
  if(isNaN(pa) || isNaN(pb) || pa !== pb) return;
  const list = S.pages[pa];
  if(!list) return;
  const i = list.indexOf(a.dataset.app), j = list.indexOf(b.dataset.app);
  if(i < 0 || j < 0) return;
  [list[i], list[j]] = [list[j], list[i]];
  GenOS.save();
}
function onDragEnd(e){
  window.removeEventListener('pointermove', onDragMove);
  window.removeEventListener('pointerup', onDragEnd);
  if(!drag) return;
  const d = drag;
  if(d.ghost){
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const target = under && under.closest('.app-cell');
    if(target && target.dataset.app && target !== d.node){
      if(target.parentElement.id === 'dock'){
        if(!S.dock.includes(d.id)){ S.dock.push(d.id); GenOS.save(); }
      } else {
        swap(d.node, target);
      }
    }
    d.ghost.remove();
    d.node.style.opacity = '';
    if(d.moved){
      d.node._dragged = true;
      setTimeout(() => d.node._dragged = false, 120);
      render();
    }
  }
  $$('.app-cell.over').forEach(n => n.classList.remove('over'));
  drag = null;
}

/* ── wiring ────────────────────────────────────────────────────────────── */
function mount(){
  render();
  pagesHost.addEventListener('scroll', () => {
    if(pagesHost._t) return;
    pagesHost._t = raf(() => { pagesHost._t = null; syncPage(); });
  }, {passive:true});
  window.addEventListener('resize', () => raf(render));
  setTimeout(() => goToPage(S.page || 0, true), 60);
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && document.body.classList.contains('jiggle')) endJiggle();
    if((e.metaKey || e.ctrlKey) && e.key === 'ArrowRight') goToPage(Math.min(LAYOUT.length-1, (S.page||0)+1));
    if((e.metaKey || e.ctrlKey) && e.key === 'ArrowLeft') goToPage(Math.max(0, (S.page||0)-1));
  });
}
window.Springboard = {mount, render, startJiggle, endJiggle, goToPage, LAYOUT};
})();
