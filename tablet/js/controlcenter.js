/* ============================================================================
   Gen Pad OS 27 — controlcenter.js
   Liquid Glass Control Center, connectivity cluster, sliders, tint slider,
   Focus sheet and Notification Center.
   ========================================================================= */
(function(){
'use strict';
const {el, $, $$} = GenOS;
const S = GenOS.state;
let built = false;

const I = {
  plane:`<svg viewBox="0 0 24 24"><path d="M21 15.5 13.4 12V6.4a1.6 1.6 0 0 0-3.2 0V12L2.6 15.5v2.1l7.6-2.2v3.3l-2.3 1.7v1.6l3.9-1 3.9 1v-1.6l-2.3-1.7v-3.3l7.6 2.2Z"/></svg>`,
  cell:`<svg viewBox="0 0 24 24"><rect x="4" y="13" width="3.4" height="7" rx="1"/><rect x="10.3" y="9" width="3.4" height="11" rx="1"/><rect x="16.6" y="5" width="3.4" height="15" rx="1" opacity=".35"/></svg>`,
  wifi:`<svg viewBox="0 0 24 24"><path d="M12 18.6 8.4 14.4a5.4 5.4 0 0 1 7.2 0L12 18.6Z"/><path d="M5.4 10.6a10 10 0 0 1 13.2 0" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><path d="M2.2 6.9a14.6 14.6 0 0 1 19.6 0" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" opacity=".65"/></svg>`,
  bt:`<svg viewBox="0 0 24 24"><path d="M8 7.5 16 16l-4 4V4l4 4L8 16.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
  moon:`<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9 7 7 0 1 1-9-9Z"/></svg>`,
  mirror:`<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="12" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M8 21h8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
  rotate:`<svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M9 20h6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
  dark:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 3.6a8.4 8.4 0 0 1 0 16.8Z"/></svg>`,
  battery:`<svg viewBox="0 0 24 24"><rect x="2.4" y="7.6" width="16" height="8.8" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4.6" y="9.8" width="6" height="4.4" rx="1.2"/></svg>`,
  stage:`<svg viewBox="0 0 24 24"><rect x="3" y="5" width="11" height="8" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="9" y="11" width="12" height="8" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
  siri:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.4" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="2.6"/></svg>`,
  bell:`<svg viewBox="0 0 24 24"><path d="M12 3a5.6 5.6 0 0 0-5.6 5.6v4.2L4.6 17h14.8l-1.8-4.2V8.6A5.6 5.6 0 0 0 12 3Zm0 18a2.4 2.4 0 0 0 2.4-2.4H9.6A2.4 2.4 0 0 0 12 21Z"/></svg>`,
  lock:`<svg viewBox="0 0 24 24"><rect x="5" y="10.4" width="14" height="10" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M8.4 10.4V7.8a3.6 3.6 0 0 1 7.2 0v2.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
  glass:`<svg viewBox="0 0 24 24"><path d="M4 6h16l-6 7.4V19l-4 2v-7.6Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  sun:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  vol:`<svg viewBox="0 0 24 24"><path d="M4 9.6h3.6L13 5.4v13.2L7.6 14.4H4Z"/><path d="M16.4 8.6a4.8 4.8 0 0 1 0 6.8M19 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`
};

function circle(key, label, on, onClick){
  const b = el('button', {class:'cc-circle' + (on ? ' on' : ''), 'aria-label':label, html:I[key], onClick});
  b.dataset.on = on ? '1' : '';
  return b;
}

function vertSlider(kind){
  const mod = el('div', {class:'cc-mod glass cc-vert' + (kind === 'volume' ? ' vol' : '')});
  const track = el('div', {class:'vs-track'});
  const fill = el('div', {class:'vs-fill'});
  const glyph = el('div', {class:'vs-glyph', html: kind === 'volume' ? I.vol : I.sun});
  track.append(fill, glyph);
  mod.appendChild(track);
  const valueOf = () => kind === 'volume' ? S.volume : S.brightness;
  const setValue = (v) => {
    v = GenOS.clamp(v, .05, 1);
    if(kind === 'volume') S.volume = v; else S.brightness = v;
    fill.style.height = (v * 100) + '%';
    GenOS.apply();
  };
  fill.style.height = (valueOf() * 100) + '%';
  let active = false;
  const move = (e) => {
    if(!active) return;
    const r = track.getBoundingClientRect();
    setValue(1 - (e.clientY - r.top) / r.height);
  };
  track.addEventListener('pointerdown', (e) => {
    active = true; track.setPointerCapture(e.pointerId); move(e);
  });
  track.addEventListener('pointermove', move);
  track.addEventListener('pointerup', () => active = false);
  track.addEventListener('pointercancel', () => active = false);
  return mod;
}

function build(){
  const cc = $('#control-center');
  cc.innerHTML = '';
  cc.appendChild(el('div', {class:'scrim', onClick:() => GenOS.closeOverlay('control-center')}));
  const wrap = el('div', {class:'cc-wrap'});
  const grid = el('div', {class:'cc-grid'});

  /* connectivity */
  const conn = el('div', {class:'cc-mod glass cc-conn'});
  const plane = circle('plane', 'Uçak Modu', S.airplane, () => {
    S.airplane = !S.airplane;
    plane.classList.toggle('on', S.airplane);
    if(S.airplane){ S.wifi = false; S.bluetooth = false; wifi.classList.remove('on'); bt.classList.remove('on'); }
    GenOS.apply(); GenOS.toast(S.airplane ? 'Uçak Modu açık' : 'Uçak Modu kapalı');
  });
  const cellBtn = circle('cell', 'Hücresel Veri', false, () => { cellBtn.classList.toggle('on'); GenOS.toast('Hücresel veri: yalnızca Wi-Fi modeli'); });
  const wifi = circle('wifi', 'Wi-Fi', S.wifi, () => {
    S.wifi = !S.wifi; wifi.classList.toggle('on', S.wifi); GenOS.apply();
    GenOS.toast(S.wifi ? 'Wi-Fi: Bosphorus-5G' : 'Wi-Fi kapalı');
  });
  const bt = circle('bt', 'Bluetooth', S.bluetooth, () => {
    S.bluetooth = !S.bluetooth; bt.classList.toggle('on', S.bluetooth); GenOS.apply();
    GenOS.toast(S.bluetooth ? 'Bluetooth açık' : 'Bluetooth kapalı');
  });
  conn.append(plane, cellBtn, wifi, bt);

  /* now playing */
  const now = el('div', {class:'cc-mod glass cc-now'});
  const paintNow = () => {
    now.innerHTML = `
      <div class="now-row">
        <div class="now-art" style="background:${Player.art}"></div>
        <div class="now-meta">
          <div class="now-title">${Player.track}</div>
          <div class="now-artist">${Player.artist}</div>
        </div>
      </div>
      <div class="now-ctl">
        <button data-np="prev" aria-label="Önceki"><svg viewBox="0 0 24 24"><path d="M7 6h2v12H7zM19 6v12l-9-6z"/></svg></button>
        <button data-np="toggle" aria-label="Çal"><svg viewBox="0 0 24 24">${Player.playing ? '<path d="M8 5h3v14H8zM13 5h3v14h-3z"/>' : '<path d="M8 5l11 7-11 7z"/>'}</svg></button>
        <button data-np="next" aria-label="Sonraki"><svg viewBox="0 0 24 24"><path d="M15 6h2v12h-2zM5 6l9 6-9 6z"/></svg></button>
        <button data-np="open" aria-label="Müzik" style="margin-left:auto"><svg viewBox="0 0 24 24"><path d="M9 18a3 3 0 1 1-2-2.8V8l10-2v9.2a3 3 0 1 1-2-2.8V8.6L9 10Z"/></svg></button>
      </div>`;
    now.querySelectorAll('[data-np]').forEach(b => b.addEventListener('click', () => {
      const a = b.dataset.np;
      if(a === 'prev') Player.prev(); else if(a === 'next') Player.next();
      else if(a === 'toggle') Player.toggle(); else { GenOS.closeOverlay('control-center'); GenOS.openApp('music'); }
    }));
  };
  paintNow();
  Player.on(paintNow);

  /* toggles */
  const togs = el('div', {class:'cc-mod glass cc-tog'});
  const tile = (key, label, on, fn) => {
    const b = el('button', {class:'cc-tile' + (on ? ' on' : '')}, el('span', {html:I[key]}), el('span', {text:label}));
    b.addEventListener('click', () => { fn(b); });
    return b;
  };
  togs.append(
    tile('moon', S.focus || 'Odak', !!S.focus, () => toggleFocus()),
    tile('mirror', 'Ekran Yansıtma', false, (b) => { b.classList.toggle('on'); GenOS.toast('Ekran yansıtma aranıyor…'); }),
    tile('rotate', 'Döndürme Kilidi', S.rotationLock, (b) => { S.rotationLock = !S.rotationLock; b.classList.toggle('on', S.rotationLock); GenOS.apply(); }),
    tile('dark', 'Karanlık Mod', S.darkMode, (b) => { S.darkMode = !S.darkMode; S.theme = S.darkMode ? 'dark' : 'light'; b.classList.toggle('on', S.darkMode); GenOS.apply(); document.body.classList.toggle('dark-mode', S.darkMode); }),
    tile('battery', 'Düşük Güç', S.lowPower, (b) => { S.lowPower = !S.lowPower; b.classList.toggle('on', S.lowPower); GenOS.apply(); GenOS.toast(S.lowPower ? 'Düşük Güç Modu açık' : 'Düşük Güç Modu kapalı'); }),
    tile('stage', 'Pencereler', false, () => { GenOS.closeOverlay('control-center'); window.expose(); }),
    tile('siri', 'Siri AI', false, () => { GenOS.closeOverlay('control-center'); window.Siri.open(); }),
    tile('glass', 'Cam Tonu', false, () => { GenOS.closeOverlay('control-center'); GenOS.openApp('settings'); })
  );

  /* liquid glass tint slider — the iPadOS 27 addition */
  const tint = el('div', {class:'cc-mod glass cc-tint'});
  tint.append(
    el('div', {class:'tint-head'},
      el('b', {html:I.glass + '<span>Liquid Glass</span>'}),
      el('span', {text:'ultra şeffaf ↔ tamamen renkli'}))
  );
  const range = el('div', {class:'cc-range'}, el('i'));
  const knob = range.querySelector('i');
  const setTint = (v) => {
    S.tint = GenOS.clamp(v, 0, 1);
    knob.style.left = (S.tint * 100) + '%';
    GenOS.apply();
  };
  setTint(S.tint);
  let dragging = false;
  const move = (e) => {
    if(!dragging) return;
    const r = range.getBoundingClientRect();
    setTint((e.clientX - r.left) / r.width);
  };
  range.addEventListener('pointerdown', (e) => { dragging = true; range.setPointerCapture(e.pointerId); move(e); });
  range.addEventListener('pointermove', move);
  range.addEventListener('pointerup', () => dragging = false);
  tint.appendChild(range);

  grid.append(conn, now, vertSlider('brightness'), vertSlider('volume'), togs, tint);
  wrap.appendChild(grid);

  const foot = el('div', {class:'cc-foot'});
  foot.append(
    el('button', {class:'cc-mod glass cc-tile', onClick: () => toggleFocus()}, el('span', {html:I.moon}), el('span', {text: S.focus || 'Odak'})),
    el('button', {class:'cc-mod glass cc-tile', onClick: () => { GenOS.closeOverlay('control-center'); NotificationCenter.open(); }}, el('span', {html:I.bell}), el('span', {text:'Bildirimler'})),
    el('button', {class:'cc-mod glass cc-tile', onClick: () => { GenOS.closeAllOverlays(); window.GenPad && window.GenPad.lock(); }}, el('span', {html:I.lock}), el('span', {text:'Kilitle'}))
  );
  wrap.appendChild(foot);
  cc.appendChild(wrap);

  cc.addEventListener('click', (e) => { if(e.target === cc) GenOS.closeOverlay('control-center'); });
  built = true;
}

function toggleFocus(){
  const options = [null, 'Rahatsız Etme', 'İş', 'Uyku'];
  const i = options.indexOf(S.focus);
  S.focus = options[(i + 1) % options.length];
  GenOS.apply();
  GenOS.toast(S.focus ? `Odak: ${S.focus}` : 'Odak kapalı');
  if(built) build();
}

function open(){
  if(!built) build();
  build();
  GenOS.openOverlay('control-center');
}

/* ── Notification Center ───────────────────────────────────────────────── */
const SEED = [
  {app:'siri', title:'Siri AI', text:'Bugün 14:00’teki demoyu hatırlatmamı ister misin?', when:0},
  {app:'mail', title:'Gen Tasarım', text:'Cam ton kaydırıcısı son hâli hazır.', when:1000*60*14},
  {app:'calendar', title:'Takvim', text:'10:30 Tasarım incelemesi · 45 dk', when:1000*60*52},
  {app:'messages', title:'Aylin', text:'Yarın cam panel demosu var mı?', when:1000*60*90},
  {app:'store', title:'Gen Store', text:'3 uygulama güncellenmeyi bekliyor.', when:1000*60*60*5}
];
const NotificationCenter = {
  items: SEED.slice(),
  open(){
    const nc = $('#notification-center');
    nc.innerHTML = '';
    nc.appendChild(el('div', {class:'scrim', onClick:() => GenOS.closeOverlay('notification-center')}));
    const wrap = el('div', {class:'nc-wrap'});
    const d = new Date();
    wrap.append(el('div', {class:'nc-head'},
      el('div', {class:'nc-time', id:'nc-time', text:L.time(d)}),
      el('div', {class:'nc-date', id:'nc-date', text:L.dateLong(d)})));
    const list = el('div', {class:'nc-list'});
    if(!this.items.length) list.appendChild(el('div', {style:{textAlign:'center',color:'var(--ink-3)',padding:'2em 0',fontSize:'12px'}}, 'Bildirim yok'));
    this.items.forEach((n, i) => {
      const card = el('div', {class:'notif'},
        GenIcons.el(GenOS.APP[n.app] ? GenOS.APP[n.app].icon : 'info'),
        el('div', {class:'notif-body'},
          el('div', {class:'notif-head'}, el('span', {text:n.title}), el('span', {text:L.ago(Date.now() - n.when)})),
          el('div', {class:'notif-text', text:n.text})));
      card.style.animationDelay = (i * 40) + 'ms';
      card.addEventListener('click', () => { GenOS.closeOverlay('notification-center'); GenOS.openApp(n.app); });
      list.appendChild(card);
    });
    wrap.appendChild(list);
    wrap.appendChild(el('div', {style:{display:'flex',gap:'.5em',justifyContent:'center'}},
      el('button', {class:'btn-ghost', onClick:() => { this.items = []; this.open(); GenOS.toast('Bildirimler temizlendi'); }}, 'Tümünü temizle'),
      el('button', {class:'btn-primary', onClick:() => { GenOS.closeOverlay('notification-center'); window.GenPad && window.GenPad.lock(); }}, 'Kilitle')));
    nc.appendChild(wrap);
    nc.addEventListener('click', (e) => { if(e.target === nc) GenOS.closeOverlay('notification-center'); });
    GenOS.openOverlay('notification-center');
  },
  push(n){
    this.items.unshift(Object.assign({when:0}, n));
    GenOS.banner({icon:n.app, title:n.title, text:n.text});
  }
};

window.ControlCenter = {open, toggleFocus, build};
window.NotificationCenter = NotificationCenter;
})();
