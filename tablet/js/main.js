/* ============================================================================
   Gen Pad OS 27 — main.js
   Boot sequence, lock screen, gestures (Spotlight, Control Center, Exposé).
   ========================================================================= */
(function(){
'use strict';
const {el, $, $$} = GenOS;
const S = GenOS.state;

/* ── lock screen content ───────────────────────────────────────────────── */
function paintLock(){
  const wl = $('#lock-widgets');
  wl.innerHTML = '';
  wl.append(Widgets.weather('small'), Widgets.calendar('small'));

  const notifs = $('#lock-notifs');
  notifs.innerHTML = '';
  [
    {app:'siri', title:'Siri AI', text:'Bugün 14:00’teki demoyu hatırlatmamı ister misin?', time:'şimdi'},
    {app:'mail', title:'Gen Tasarım', text:'Cam ton kaydırıcısı son hâli hazır.', time:'14 dk'},
    {app:'calendar', title:'Takvim', text:'10:30 Tasarım incelemesi · 45 dk', time:'52 dk'}
  ].forEach((n, i) => {
    const card = el('div', {class:'notif', style:{animationDelay:(i*70)+'ms'}},
      GenIcons.el(GenOS.APP[n.app].icon),
      el('div', {class:'notif-body'},
        el('div', {class:'notif-head'}, el('span', {text:n.title}), el('span', {text:n.time})),
        el('div', {class:'notif-text', text:n.text})));
    card.addEventListener('click', () => { unlock(); setTimeout(() => GenOS.openApp(n.app), 380); });
    notifs.appendChild(card);
  });
}

/* ── unlock / lock ─────────────────────────────────────────────────────── */
let unlocked = false;
function unlock(){
  if(unlocked) return;
  unlocked = true;
  document.body.classList.remove('locked');
  document.body.classList.add('unlocked');
  GenOS.tick();
  if(!S.welcome){
    S.welcome = true; GenOS.save();
    setTimeout(() => GenOS.banner({icon:'about', title:'Gen Pad OS 27', text:'Liquid Glass • Siri AI • pencereli uygulamalar'}), 900);
    setTimeout(() => GenOS.toast('İpucu: aşağı kaydır → Arama · sağ üstten aşağı → Denetim Merkezi', 4200), 1800);
  }
}
function lock(){
  unlocked = false;
  document.body.classList.add('locked');
  document.body.classList.remove('unlocked');
  GenOS.closeAllOverlays();
  if(window.closeAllWindows) window.closeAllWindows(true);
  document.body.classList.remove('jiggle');
  paintLock();
}

function wireLock(){
  const lockEl = $('#lock');
  let start = null;
  lockEl.addEventListener('pointerdown', (e) => {
    if(e.target.closest('.notif') || e.target.closest('.lock-btn')) return;
    start = {y:e.clientY, t:Date.now()};
  });
  lockEl.addEventListener('pointerup', (e) => {
    if(!start) return;
    const dy = start.y - e.clientY;
    start = null;
    if(dy > 46 || innerHeight - e.clientY < 90) unlock();
  });
  lockEl.addEventListener('click', (e) => {
    if(e.target.closest('.notif') || e.target.closest('.lock-btn')) return;
    unlock();
  });
  $$('.lock-btn').forEach(b => b.addEventListener('click', (e) => {
    e.stopPropagation();
    unlock();
    setTimeout(() => {
      if(b.dataset.lockAction === 'siri') Siri.open();
      else Siri.open('Ekranımda ne var?');
    }, 460);
  }));
  document.addEventListener('keydown', (e) => {
    if(!unlocked && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) { e.preventDefault(); unlock(); }
  });
  $('#lock-date').addEventListener('click', (e) => e.stopPropagation());
}

/* ── gestures ──────────────────────────────────────────────────────────── */
function wireGestures(){
  const screen = $('#screen');
  let g = null;

  screen.addEventListener('pointerdown', (e) => {
    if(!unlocked) return;
    if(e.target.closest('.window') || e.target.closest('.overlay') || e.target.closest('.app-cell') || e.target.closest('.lock')) return;
    g = {x:e.clientX, y:e.clientY, topEdge:e.clientY < 34, t:Date.now()};
  }, true);

  screen.addEventListener('pointerup', (e) => {
    if(!g) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y, dt = Date.now() - g.t;
    const wasTop = g.topEdge;
    g = null;
    if(dt > 900) return;
    if(wasTop && dy > 30){
      if(e.clientX > innerWidth * 0.5) ControlCenter.open();
      else NotificationCenter.open();
      return;
    }
    if(Math.abs(dy) > 54 && Math.abs(dy) > Math.abs(dx) * 1.4){
      if(dy > 0) Spotlight.open();
      else window.expose();
      return;
    }
    if(Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6){
      const cur = S.page || 0;
      Springboard.goToPage(GenOS.clamp(cur + (dx < 0 ? 1 : -1), 0, Springboard.LAYOUT.length - 1));
    }
  }, true);

  /* home indicator: tap = home, long press = lock, swipe up = exposé */
  const hi = $('#home-indicator');
  let hiStart = null;
  hi.addEventListener('pointerdown', (e) => {
    hiStart = {x:e.clientX, y:e.clientY, t:Date.now()};
    hi._timer = setTimeout(() => { hi._long = true; lock(); }, 620);
  });
  hi.addEventListener('pointerup', (e) => {
    clearTimeout(hi._timer);
    if(hi._long){ hi._long = false; hiStart = null; return; }
    if(!hiStart) return;
    const dy = hiStart.y - e.clientY;
    hiStart = null;
    if(dy > 40) window.expose(); else GenOS.goHome();
  });
  hi.addEventListener('pointercancel', () => clearTimeout(hi._timer));

  /* status bar: tap time = notifications, tap right = control center */
  $('#statusbar').addEventListener('click', (e) => {
    if(e.target.closest('#siri-orb')) return;
    if(e.target.closest('.sb-left')) NotificationCenter.open();
    else ControlCenter.open();
  });

  $('#siri-orb').addEventListener('click', (e) => { e.stopPropagation(); Siri.open(); });

  /* click on empty wallpaper closes overlays */
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && GenOS.isOverlayOpen() && !$('#siri-panel').classList.contains('open')) GenOS.closeAllOverlays();
    if((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ControlCenter.open(); }
    if((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'l') { e.preventDefault(); lock(); }
  });

  /* double click on wallpaper → lock (desktop convenience) */
  $('#springboard').addEventListener('dblclick', (e) => {
    if(e.target.closest('.app-cell') || e.target.closest('.widget') || e.target.closest('#dock')) return;
    lock();
  });
}

/* ── boot ──────────────────────────────────────────────────────────────── */
function boot(){
  GenOS.load();
  GenOS.apply();
  GenOS.startClock();
  paintLock();
  Springboard.mount();
  wireLock();
  wireGestures();
  document.body.classList.add('locked');
  requestAnimationFrame(() => {
    setTimeout(() => $('#screen').classList.remove('booting'), 120);
  });
  /* a gentle first notification after a while */
  setTimeout(() => {
    if(unlocked) NotificationCenter.push({app:'store', title:'Gen Store', text:'3 uygulama güncellenmeyi bekliyor.'});
  }, 26000);
  /* keep the lock clock and calendar icon fresh */
  setInterval(() => { if(!unlocked) GenOS.tick(); }, 20000);
}

document.addEventListener('DOMContentLoaded', boot);
if(document.readyState !== 'loading') boot();

window.GenPad = {unlock, lock};
})();
