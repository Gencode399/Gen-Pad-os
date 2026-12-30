/* ============================================================================
   Gen Pad OS 27 — widgets.js
   Home screen & lock screen widgets + the shared weather / now-playing data.
   ========================================================================= */
(function(){
'use strict';
const {el, $} = GenOS;

/* ── weather data (offline sample for İstanbul, aralık) ────────────────── */
const CITIES = [
  {id:'istanbul', city:'İstanbul', temp:9, cond:'Hafif Yağmurlu', hi:11, lo:6,
   hours:[['Şimdi','rain',9],['14','rain',10],['15','cloud',10],['16','cloud',9],['17','rain',8],['18','rain',7],['19','cloud',6]]},
  {id:'ankara', city:'Ankara', temp:3, cond:'Parçalı Bulutlu', hi:5, lo:-2,
   hours:[['Şimdi','cloud',3],['14','cloud',4],['15','sun',5],['16','sun',4],['17','cloud',2],['18','cloud',0],['19','snow',-1]]},
  {id:'izmir', city:'İzmir', temp:14, cond:'Güneşli', hi:16, lo:9,
   hours:[['Şimdi','sun',14],['14','sun',16],['15','sun',16],['16','sun',15],['17','partly',13],['18','partly',12],['19','cloud',11]]},
  {id:'london', city:'Londra', temp:7, cond:'Sisli', hi:9, lo:5,
   hours:[['Şimdi','fog',7],['14','fog',8],['15','cloud',8],['16','cloud',7],['17','rain',7],['18','rain',6],['19','rain',6]]},
  {id:'newyork', city:'New York', temp:2, cond:'Kar', hi:3, lo:-3,
   hours:[['Şimdi','snow',2],['14','snow',3],['15','snow',2],['16','cloud',1],['17','cloud',0],['18','cloud',-1],['19','snow',-2]]}
];
const GRAD = {
  rain:'linear-gradient(160deg,#2a4a72,#1b2b45 55%,#141c2b)',
  cloud:'linear-gradient(160deg,#4a5a72,#2c3646 55%,#1d232e)',
  partly:'linear-gradient(160deg,#4b7fb5,#2b4a70 60%,#1b2b40)',
  sun:'linear-gradient(160deg,#4aa8ff,#1d6fd0 55%,#134a8f)',
  snow:'linear-gradient(160deg,#5d7793,#33455c 55%,#202b39)',
  fog:'linear-gradient(160deg,#59646f,#373f48 55%,#232830)'
};
function wxSVG(kind){
  switch(kind){
    case 'sun':  return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffd60a" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="#ffd60a" stroke="none"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/></svg>`;
    case 'partly':return `<svg viewBox="0 0 24 24"><circle cx="16" cy="8.2" r="3.6" fill="#ffd60a"/><path d="M6.6 18.6a4.2 4.2 0 0 1 .4-8.4 5.6 5.6 0 0 1 10.6 1.6 3.9 3.9 0 0 1-.6 7.8H6.6Z" fill="#fff" opacity=".92"/></svg>`;
    case 'cloud': return `<svg viewBox="0 0 24 24"><path d="M6.6 18a4 4 0 0 1 .4-8 5.6 5.6 0 0 1 10.6 1.6A3.7 3.7 0 0 1 17.4 18H6.6Z" fill="#e8eef7"/></svg>`;
    case 'rain':  return `<svg viewBox="0 0 24 24"><path d="M6.6 15.4a4 4 0 0 1 .4-8 5.6 5.6 0 0 1 10.6 1.6 3.7 3.7 0 0 1-.2 6.4H6.6Z" fill="#dbe6f4"/><path d="M8.4 18.2 7.6 20.4M12 18.2l-.8 2.2M15.6 18.2l-.8 2.2" stroke="#5ac8fa" stroke-width="1.6" stroke-linecap="round"/></svg>`;
    case 'snow':  return `<svg viewBox="0 0 24 24"><path d="M6.6 15a4 4 0 0 1 .4-8 5.6 5.6 0 0 1 10.6 1.6A3.7 3.7 0 0 1 17.4 15H6.6Z" fill="#e8eef7"/><g fill="#cfe6ff"><circle cx="8.6" cy="18.4" r="1.1"/><circle cx="12.4" cy="20" r="1.1"/><circle cx="15.8" cy="18.4" r="1.1"/></g></svg>`;
    case 'fog':   return `<svg viewBox="0 0 24 24"><path d="M6.6 14a4 4 0 0 1 .4-8 5.6 5.6 0 0 1 10.6 1.6A3.7 3.7 0 0 1 17.4 14H6.6Z" fill="#e2e8f0"/><path d="M5 17.4h14M7 20h10" stroke="#cfd8e3" stroke-width="1.6" stroke-linecap="round"/></svg>`;
    default:      return '';
  }
}

const Player = {
  track:'Gece Yarısı', artist:'Gen Studio', album:'Liquid Sessions',
  art:'linear-gradient(150deg,#5ac8fa,#7b6cff 48%,#ff375f)',
  duration:224, position:84, playing:true, shuffle:false, repeat:false,
  listeners:new Set(),
  emit(){ this.listeners.forEach(f => f(this)); },
  toggle(){ this.playing = !this.playing; this.emit(); },
  seek(p){ this.position = clamp(p, 0, this.duration); this.emit(); },
  next(){
    const q = [
      ['Gece Yarısı','Gen Studio','linear-gradient(150deg,#5ac8fa,#7b6cff 48%,#ff375f)'],
      ['Boğaz Rüzgârı','Aylin K.','linear-gradient(150deg,#30d158,#0a84ff)'],
      ['Cam Kenarı','Mono Pad','linear-gradient(150deg,#ffd60a,#ff9f0a 60%,#ff453a)'],
      ['Istanbul Nights','Ece D.','linear-gradient(150deg,#bf5af2,#5e5ce6)']
    ];
    const i = (q.findIndex(x => x[0] === this.track) + 1) % q.length;
    [this.track, this.artist, this.art] = q[i];
    this.position = 0; this.playing = true; this.emit();
  },
  prev(){ this.position = 0; this.emit(); },
  on(f){ this.listeners.add(f); return () => this.listeners.delete(f); }
};
function clamp(v,a,b){ return Math.min(b, Math.max(a, v)); }
setInterval(() => {
  if(!Player.playing) return;
  Player.position = Player.position >= Player.duration ? 0 : Player.position + 1;
  Player.emit();
}, 1000);

/* ── widget builders ───────────────────────────────────────────────────── */
const W = {};

W.weather = (size, city) => {
  const c = CITIES.find(x => x.id === (city || 'istanbul')) || CITIES[0];
  const node = el('div', {class:'widget glass w-weather ' + (size === 'large' ? 'w-4x4' : size === 'wide' ? 'w-4x2' : 'w-2x2')});
  node.style.setProperty('--wx-bg', GRAD[c.cond.indexOf('Yağmur') > -1 ? 'rain' : c.cond.indexOf('Kar') > -1 ? 'snow' : c.cond.indexOf('Sis') > -1 ? 'fog' : c.cond.indexOf('Güneş') > -1 ? 'sun' : 'cloud']);
  const hours = size === 'small' ? c.hours.slice(0, 3) : c.hours;
  node.innerHTML = `
    <div class="wx-top">
      <div>
        <div class="wx-city">${c.city}</div>
        <div class="wx-temp">${c.temp}°</div>
        <div class="wx-cond">${c.cond}</div>
      </div>
      <div class="wx-hilo">Y:${c.hi}° D:${c.lo}°</div>
    </div>
    <div class="wx-hours">${hours.map(h => `<div class="wx-hour">${wxSVG(h[1])}<b>${h[2]}°</b></div>`).join('')}</div>`;
  node.addEventListener('click', () => GenOS.openApp('weather'));
  return node;
};

W.clock = (size) => {
  const node = el('div', {class:'widget glass w-clock ' + (size === 'wide' ? 'w-4x2' : 'w-2x2')});
  node.innerHTML = `
    <div class="w-body" style="align-items:center;justify-content:center">
      <div class="w-time"><span data-clock-h>09</span><span style="opacity:.35">:</span><span data-clock-m>41</span></div>
      <div class="w-date">${L.dateLong()}</div>
    </div>`;
  node.addEventListener('click', () => GenOS.openApp('clock'));
  return node;
};

W.calendar = (size) => {
  const d = new Date();
  const node = el('div', {class:'widget glass w-cal ' + (size === 'wide' ? 'w-4x2' : 'w-2x2')});
  node.innerHTML = `
    <div class="wc-day">${L.weekday(d)}</div>
    <div class="wc-num">${d.getDate()}</div>
    <div class="wc-events">
      <div class="wc-event"><i style="background:#ff9f0a"></i><div><b>10:30</b> Tasarım incelemesi<br><span>Cam panel · 45 dk</span></div></div>
      <div class="wc-event"><i style="background:#0a84ff"></i><div><b>14:00</b> Siri AI demosu<br><span>Tablet · 30 dk</span></div></div>
      ${size === 'wide' ? '<div class="wc-event"><i style="background:#bf5af2"></i><div><b>18:15</b> Likit cam testi<br><span>Laboratuvar</span></div></div>' : ''}
    </div>`;
  node.addEventListener('click', () => GenOS.openApp('calendar'));
  return node;
};

W.notes = (size) => {
  const n = (GenOS.state.notes || [])[0] || {title:'Boş', body:''};
  const node = el('div', {class:'widget glass w-notes ' + (size === 'wide' ? 'w-4x2' : 'w-2x2')});
  node.innerHTML = `
    <div class="w-body">
      <div class="wn-title">${n.title}</div>
      <div class="wn-text">${(n.body || '').replace(/</g,'&lt;')}</div>
    </div>`;
  node.addEventListener('click', () => GenOS.openApp('notes'));
  return node;
};

W.photos = (size) => {
  const node = el('div', {class:'widget w-photos ' + (size === 'large' ? 'w-4x4' : 'w-2x2')});
  const pick = GenOS.WALLS[Math.floor(Math.random()*GenOS.WALLS.length)];
  node.innerHTML = `
    <div class="wp-img" style="background-image:url('${GenOS.wallURL(pick.id)}');opacity:.95"></div>
    <div class="wp-cap">${pick.name}</div>`;
  node.addEventListener('click', () => GenOS.openApp('photos'));
  return node;
};

W.music = (size) => {
  const node = el('div', {class:'widget glass w-music ' + (size === 'wide' ? 'w-4x2' : 'w-2x2')});
  const paint = () => {
    node.innerHTML = `
      <div class="wm-row">
        <div class="wm-art" style="background:${Player.art}"></div>
        <div class="wm-meta">
          <div class="wm-track">${Player.track}</div>
          <div class="wm-artist">${Player.artist}</div>
        </div>
      </div>
      <div class="wm-progress"><i style="width:${(Player.position/Player.duration*100).toFixed(1)}%"></i></div>
      <div class="wm-ctl">
        <button data-wm="prev" aria-label="Önceki"><svg viewBox="0 0 24 24"><path d="M7 6h2v12H7zM19 6v12l-9-6z"/></svg></button>
        <button data-wm="toggle" aria-label="Çal / Duraklat"><svg viewBox="0 0 24 24">${Player.playing ? '<path d="M8 5h3v14H8zM13 5h3v14h-3z"/>' : '<path d="M8 5l11 7-11 7z"/>'}</svg></button>
        <button data-wm="next" aria-label="Sonraki"><svg viewBox="0 0 24 24"><path d="M15 6h2v12h-2zM5 6l9 6-9 6z"/></svg></button>
      </div>`;
  };
  paint();
  node.addEventListener('click', (e) => {
    const b = e.target.closest('[data-wm]');
    if(!b){ GenOS.openApp('music'); return; }
    e.stopPropagation();
    const a = b.dataset.wm;
    if(a === 'toggle') Player.toggle();
    else if(a === 'next') Player.next();
    else Player.prev();
  });
  const off = Player.on(paint);
  node._cleanup = off;
  return node;
};

W.suggestions = (size) => {
  const node = el('div', {class:'widget glass w-sugg ' + (size === 'wide' ? 'w-4x2' : 'w-2x2')});
  const picks = ['notes','weather','music','files'];
  node.innerHTML = `<div class="w-title">Siri Önerileri</div>
    <div class="ws-grid">${picks.map(p => `<div class="ws-item" data-app="${p}"><div class="app-icon" data-icon="${p}"></div><span>${GenOS.appName(p)}</span></div>`).join('')}</div>`;
  node.querySelectorAll('[data-icon]').forEach(slot => {
    slot.replaceWith(GenIcons.el(GenOS.APP[slot.dataset.icon].icon));
  });
  node.addEventListener('click', (e) => {
    const it = e.target.closest('[data-app]');
    if(it) GenOS.openApp(it.dataset.app); else GenOS.openApp('siri');
  });
  return node;
};

W.battery = (size) => {
  const p = GenOS.state.lowPower ? 22 : 87;
  const node = el('div', {class:'widget glass w-batt ' + (size === 'wide' ? 'w-4x2' : 'w-2x2')});
  node.innerHTML = `
    <div class="w-title">Pil</div>
    <div class="wb-ring" style="--p:${p}">
      <div class="wb-dial"><b>${p}%</b></div>
      <div>
        <div class="wb-name" style="font-weight:640;color:#fff">iPad</div>
        <div class="wb-name">${GenOS.state.lowPower ? 'Düşük Güç' : 'Normal'}</div>
        <div class="wb-name">Bluetooth açık</div>
      </div>
    </div>`;
  node.addEventListener('click', () => GenOS.openApp('settings'));
  return node;
};

W.siri = (size) => {
  const node = el('div', {class:'widget glass w-sugg ' + (size === 'wide' ? 'w-4x2' : 'w-2x2')});
  node.innerHTML = `
    <div class="w-title" style="color:rgba(255,255,255,.8)">
      <svg viewBox="0 0 24 24" style="width:1.1em;height:1.1em"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>
      Siri AI
    </div>
    <div class="w-body" style="gap:.3em">
      <div style="font-size:calc(var(--label-size)*1.02);font-weight:600;line-height:1.25">“Bugün hava nasıl?”</div>
      <div style="font-size:calc(var(--label-size)*.86);color:var(--ink-2);line-height:1.25">İstanbul 9°, hafif yağmurlu. Şemsiye al.</div>
    </div>`;
  node.addEventListener('click', () => window.Siri && window.Siri.open());
  return node;
};

window.Widgets = W;
window.Player = Player;
window.Weather = { CITIES, wxSVG, GRAD };
})();
