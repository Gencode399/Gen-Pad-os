/* ============================================================================
   Gen Pad OS 27 — icons.js
   Every icon is vector art drawn here (no third-party artwork).
   iOS 26/27 language: saturated gradient plate, bold white glyph, soft top sheen.
   ========================================================================= */
(function(){
'use strict';

let uid = 0;
const G = (stops, angle) => {
  const a = angle == null ? 160 : angle;
  return `<linearGradient id="g${++uid}" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(${a - 135} .5 .5)">
    ${stops.map((c,i)=>`<stop offset="${(i/(stops.length-1)).toFixed(3)}" stop-color="${c}"/>`).join('')}
  </linearGradient>`;
};

/* small builders ---------------------------------------------------------- */
function gear(cx, cy, r, teeth, color, sw){
  let s = `<circle cx="${cx}" cy="${cy}" r="${r*.62}" fill="none" stroke="${color}" stroke-width="${sw}"/>`;
  for(let i=0;i<teeth;i++){
    const a = (i/teeth)*360;
    s += `<rect x="${cx-r*.13}" y="${cy-r*1.06}" width="${r*.26}" height="${r*.42}" rx="${r*.10}" fill="${color}" transform="rotate(${a} ${cx} ${cy})"/>`;
  }
  return `<g>${s}</g>`;
}
function pinwheel(cx, cy, colors){
  const n = colors.length;
  return `<g transform="translate(${cx} ${cy})">${colors.map((c,i)=>{
    return `<g transform="rotate(${(i/n)*360})"><rect x="-3.6" y="-30" width="7.2" height="21" rx="3.6" fill="${c}"/></g>`;
  }).join('')}<circle r="4.6" fill="#fff" opacity=".95"/></g>`;
}

/* icon definitions -------------------------------------------------------- */
const I = {};

I.siri = {
  raw: () => `<defs>
      <radialGradient id="siriBg" cx=".35" cy=".28" r=".95">
        <stop offset="0" stop-color="#2b3a67"/><stop offset=".55" stop-color="#141726"/><stop offset="1" stop-color="#08090f"/>
      </radialGradient>
      <linearGradient id="siriOrb" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#5ac8fa"/><stop offset=".3" stop-color="#7b6cff"/>
        <stop offset=".55" stop-color="#bf5af2"/><stop offset=".78" stop-color="#ff375f"/><stop offset="1" stop-color="#ffd60a"/>
      </linearGradient>
      <filter id="siriBlur"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <rect width="100" height="100" fill="url(#siriBg)"/>
    <circle cx="50" cy="50" r="29" fill="url(#siriOrb)" opacity=".55" filter="url(#siriBlur)"/>
    <circle cx="50" cy="50" r="25" fill="url(#siriOrb)"/>
    <circle cx="50" cy="50" r="25" fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".8"/>
    <ellipse cx="42" cy="40" rx="12" ry="7" fill="#fff" opacity=".34" transform="rotate(-24 42 40)"/>`
};

I.browser = {
  bg:['#3ea8ff','#0b64d8'],
  glyph:`<circle cx="50" cy="50" r="31" fill="none" stroke="#fff" stroke-width="3.6" opacity=".96"/>
   <path d="M50 15.5v5M50 79.5v5M15.5 50h5M79.5 50h5" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
   <path d="M65 35 55.8 52.2 48.4 44.8Z" fill="#ff453a"/>
   <path d="M35 65 44.2 47.8 51.6 55.2Z" fill="#fff" opacity=".95"/>`
};

I.messages = {
  bg:['#6ee86b','#12b01f'], angle:150,
  glyph:`<path d="M50 21c-16.9 0-30.5 10.9-30.5 24.3 0 7.7 4.4 14.5 11.3 19-1 4.3-3.2 7.8-6.8 10.9 6.1.2 11.5-1.6 16-4.8 3.2.9 6.6 1.4 10 1.4 16.9 0 30.5-10.9 30.5-24.3S66.9 21 50 21Z" fill="#fff"/>`
};

I.mail = {
  bg:['#3fb0ff','#0a72e8'],
  glyph:`<rect x="20" y="30" width="60" height="40" rx="7" fill="none" stroke="#fff" stroke-width="3.6"/>
   <path d="M22 34.5 50 55 78 34.5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`
};

I.music = {
  bg:['#ff5f6d','#f5333f'], angle:150,
  glyph:`<path d="M65 24.4v30.2a10.4 10.4 0 1 1-4.4-8.6V34.2l-16.4 3.5v22.9a10.4 10.4 0 1 1-4.4-8.6V31.6a3.4 3.4 0 0 1 2.7-3.3L60.6 21a3.4 3.4 0 0 1 4.4 3.4Z" fill="#fff"/>`
};

I.photos = {
  raw: () => `<defs><linearGradient id="phB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f1f2f6"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#phB)"/>
    ${pinwheel(50,50,['#ffd60a','#ff9f0a','#ff453a','#ff375f','#bf5af2','#5e5ce6','#0a84ff','#32d74b'])}`
};

I.camera = {
  bg:['#5c6270','#23262d'], angle:150,
  glyph:`<path d="M34.5 29h10.2l3.2-4.6h10.2L61.3 29H70a6 6 0 0 1 6 6v29a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V35a6 6 0 0 1 6-6Z" fill="none" stroke="#fff" stroke-width="3.2"/>
   <circle cx="50" cy="51" r="13.2" fill="none" stroke="#fff" stroke-width="3.2"/>
   <circle cx="70.5" cy="37" r="2.6" fill="#fff" opacity=".9"/>`
};

I.calendar = {
  raw: () => {
    const d = new Date();
    const day = d.getDate();
    const wd = ['PAZ','PZT','SAL','ÇAR','PER','CUM','CMT'][d.getDay()];
    return `<defs><linearGradient id="calB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eceef3"/></linearGradient></defs>
      <rect width="100" height="100" fill="url(#calB)"/>
      <text x="50" y="27" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="13" font-weight="700" fill="#ff3b30" letter-spacing="1">${wd}</text>
      <text x="50" y="76" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="46" font-weight="500" fill="#111" letter-spacing="-2">${day}</text>`;
  }
};

I.weather = {
  bg:['#4aa8ff','#0a63d8'], angle:165,
  glyph:`<circle cx="66" cy="34" r="12.5" fill="#ffd60a"/>
   <path d="M33 68a13 13 0 0 1 1-25.9A17.5 17.5 0 0 1 67 46.6 12 12 0 0 1 65.4 70H33Z" fill="#fff"/>`
};

I.clock = {
  raw: () => {
    const d = new Date();
    const h = d.getHours()%12, m = d.getMinutes();
    const ha = (h + m/60) * 30, ma = m * 6;
    return `<defs><linearGradient id="clkB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9ebf0"/></linearGradient></defs>
      <rect width="100" height="100" fill="url(#clkB)"/>
      ${Array.from({length:12},(_,i)=>`<rect x="49.1" y="11" width="1.8" height="${i%3===0?5:3.2}" rx=".9" fill="#1c1c1e" opacity="${i%3===0?.85:.5}" transform="rotate(${i*30} 50 50)"/>`).join('')}
      <g transform="rotate(${ha} 50 50)"><rect x="48.4" y="27" width="3.2" height="25" rx="1.6" fill="#1c1c1e"/></g>
      <g transform="rotate(${ma} 50 50)"><rect x="48.9" y="17" width="2.2" height="35" rx="1.1" fill="#1c1c1e" opacity=".9"/></g>
      <rect x="49.2" y="16" width="1.6" height="14" rx=".8" fill="#ff9f0a" transform="rotate(${ma} 50 50)"/>
      <circle cx="50" cy="50" r="2.6" fill="#1c1c1e"/>`;
  }
};

I.maps = {
  raw: () => `<defs>
      <linearGradient id="mpB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9f0d4"/><stop offset=".5" stop-color="#bfe4c6"/><stop offset="1" stop-color="#a8d5e8"/></linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#mpB)"/>
    <path d="M-4 78 Q26 62 52 70 T104 58" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M30 -4 Q40 34 26 104" stroke="#ffd60a" stroke-width="5.4" fill="none"/>
    <path d="M68 -4 Q58 30 74 104" stroke="#fff" stroke-width="4" fill="none" opacity=".85"/>
    <circle cx="70" cy="34" r="8.6" fill="#0a84ff" stroke="#fff" stroke-width="3"/>`
};

I.notes = {
  raw: () => `<defs><linearGradient id="ntB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#fdf3d2"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#ntB)"/>
    <rect x="0" y="0" width="100" height="17" fill="#fdd948"/>
    <rect x="0" y="15" width="100" height="1.4" fill="#e9c53f"/>
    <g stroke="#c9ccd4" stroke-width="2.4" stroke-linecap="round">
      <path d="M18 33h64"/><path d="M18 45h64"/><path d="M18 57h64"/><path d="M18 69h40"/></g>`
};

I.reminders = {
  raw: () => `<defs><linearGradient id="rmB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f0f1f5"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#rmB)"/>
    <circle cx="26" cy="30" r="5" fill="#ff453a"/><rect x="38" y="26.5" width="42" height="2.6" rx="1.3" fill="#c7cad2"/>
    <circle cx="26" cy="50" r="5" fill="#ff9f0a"/><rect x="38" y="46.5" width="42" height="2.6" rx="1.3" fill="#c7cad2"/>
    <circle cx="26" cy="70" r="5" fill="#0a84ff"/><rect x="38" y="66.5" width="30" height="2.6" rx="1.3" fill="#c7cad2"/>`
};

I.files = {
  bg:['#4bb8ff','#1273e6'], angle:155,
  glyph:`<path d="M23 34.5h19.6l4.6 6H76a4.6 4.6 0 0 1 4.6 4.6v25.4A4.6 4.6 0 0 1 76 75H24a4.6 4.6 0 0 1-4.6-4.6V39.1A4.6 4.6 0 0 1 24 34.5Z" fill="#fff" opacity=".97"/>`
};

I.settings = {
  bg:['#8d919c','#3a3d46'], angle:160,
  glyph:`${gear(50,50,30,8,'#fff',6.4)}<circle cx="50" cy="50" r="8.4" fill="none" stroke="#fff" stroke-width="6.4"/>`
};

I.store = {
  bg:['#3ba9ff','#0a63e8'], angle:150,
  glyph:`<path d="M50 25 77 76M50 25 23 76M32 61h36" fill="none" stroke="#fff" stroke-width="6.2" stroke-linecap="round"/>`
};

I.terminal = {
  bg:['#2f3238','#0d0f13'], angle:150,
  glyph:`<path d="M24 33 40 50 24 67" fill="none" stroke="#30d158" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>
   <rect x="47" y="63" width="28" height="5" rx="2.5" fill="#fff" opacity=".9"/>`
};

I.calculator = {
  raw: () => `<defs><linearGradient id="ccB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3d44"/><stop offset="1" stop-color="#1b1d21"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#ccB)"/>
    <rect x="18" y="17" width="64" height="16" rx="4" fill="#0c0d10" opacity=".8"/>
    <text x="76" y="30" text-anchor="end" font-family="Inter,system-ui,sans-serif" font-size="13" font-weight="600" fill="#fff">0</text>
    ${[0,1,2].map(r=>[0,1,2].map(c=>`<rect x="${18+c*15}" y="${41+r*15}" width="12" height="12" rx="3.4" fill="#5c6069"/>`).join('')).join('')}
    ${[0,1,2].map(r=>`<rect x="${66}" y="${41+r*15}" width="16" height="12" rx="3.4" fill="#ff9f0a"/>`).join('')}
    <rect x="18" y="86" width="42" height="0" fill="#fff"/>`
};

I.cinema = {
  raw: () => `<defs><linearGradient id="cnB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a1d5c"/><stop offset=".55" stop-color="#1a1030"/><stop offset="1" stop-color="#08060f"/></linearGradient>
      <linearGradient id="cnP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd60a"/><stop offset="1" stop-color="#ff9f0a"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#cnB)"/>
    <rect x="14" y="22" width="72" height="56" rx="8" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
    <path d="M43 39.5 62 50 43 60.5Z" fill="url(#cnP)"/>
    ${[0,1,2,3].map(i=>`<rect x="${15}" y="${28+i*13}" width="6" height="8" rx="1.4" fill="rgba(255,255,255,.45)"/>
      <rect x="${79}" y="${28+i*13}" width="6" height="8" rx="1.4" fill="rgba(255,255,255,.45)"/>`).join('')}`
};

I.freeform = {
  raw: () => `<rect width="100" height="100" fill="#fff"/>
    <rect x="16" y="20" width="34" height="34" rx="7" fill="#ffd60a"/>
    <circle cx="66" cy="36" r="17" fill="#ff375f"/>
    <path d="M18 82 44 56l14 14 12-12 12 12v6a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6Z" fill="#0a84ff" opacity=".92"/>`
};

I.books = {
  bg:['#ff9f0a','#e57300'], angle:150,
  glyph:`<path d="M50 32.5c-6-4.6-13.6-6.6-22-6.6v42c8.4 0 16 2 22 6.6 6-4.6 13.6-6.6 22-6.6v-42c-8.4 0-16 2-22 6.6Z" fill="#fff" opacity=".96"/>
   <path d="M50 32.5v42" stroke="#e57300" stroke-width="2.2"/>`
};

I.shortcuts = {
  raw: () => `<defs><linearGradient id="scB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eceef4"/></linearGradient>
      <linearGradient id="scA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff375f"/><stop offset="1" stop-color="#bf5af2"/></linearGradient>
      <linearGradient id="scC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a84ff"/><stop offset="1" stop-color="#5ac8fa"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#scB)"/>
    <rect x="16" y="16" width="34" height="34" rx="9" fill="url(#scA)" transform="rotate(-8 33 33)"/>
    <rect x="50" y="50" width="34" height="34" rx="9" fill="url(#scC)" transform="rotate(-8 67 67)"/>
    <rect x="50" y="16" width="34" height="34" rx="9" fill="none" stroke="#c9ccd6" stroke-width="3"/>`
};

I.translate = {
  bg:['#3aa0ff','#0a5fd8'], angle:155,
  glyph:`<text x="34" y="60" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="34" font-weight="600" fill="#fff">A</text>
   <text x="68" y="58" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="24" font-weight="600" fill="#fff" opacity=".92">文</text>
   <path d="M28 74h44" stroke="#fff" stroke-width="2" opacity=".5"/>`
};

I.passwords = {
  bg:['#9096a1','#3c3f47'], angle:150,
  glyph:`<circle cx="42" cy="42" r="12" fill="none" stroke="#fff" stroke-width="5.4"/>
   <path d="M51 51 70 70M62 62l-6 6M68 68l-6 6" stroke="#fff" stroke-width="5.4" stroke-linecap="round"/>`
};

I.home = {
  bg:['#ffb340','#ff8a00'], angle:155,
  glyph:`<path d="M50 22 78 46v30a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5V46Z" fill="#fff" opacity=".97"/>
   <path d="M50 42a9 9 0 0 0-9 9v14h18V51a9 9 0 0 0-9-9Z" fill="#ff8a00"/>`
};

I.health = {
  raw: () => `<rect width="100" height="100" fill="#fff"/>
    <path d="M50 78S22 61.6 22 44.5A14.5 14.5 0 0 1 50 38a14.5 14.5 0 0 1 28 6.5C78 61.6 50 78 50 78Z" fill="#ff375f"/>`
};

I.podcasts = {
  bg:['#c58cf0','#7b2fd0'], angle:150,
  glyph:`<circle cx="50" cy="50" r="6.4" fill="#fff"/>
   <path d="M35.5 35.5a20.5 20.5 0 0 0 0 29M64.5 35.5a20.5 20.5 0 0 1 0 29" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round" opacity=".92"/>
   <path d="M27 27a33 33 0 0 0 0 46M73 27a33 33 0 0 1 0 46" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" opacity=".6"/>
   <path d="M45 62h10l-2 14a3 3 0 0 1-6 0Z" fill="#fff" opacity=".9"/>`
};

I.playground = {
  bg:['#ffd60a','#ff375f'], angle:130,
  glyph:`<path d="M50 20c4 12 8 16 20 20-12 4-16 8-20 20-4-12-8-16-20-20 12-4 16-8 20-20Z" fill="#fff"/>
   <path d="M70 60c2 6 4 8 10 10-6 2-8 4-10 10-2-6-4-8-10-10 6-2 8-4 10-10Z" fill="#fff" opacity=".8"/>`
};

I.genstore = {
  bg:['#8b5cf6','#4f46e5'], angle:150,
  glyph:`<path d="M32 36h36l4 34a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6Z" fill="#fff" opacity=".96"/>
   <path d="M40 42V34a10 10 0 0 1 20 0v8" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/>`
};

I.genpad = { img: 'assets/img/genpad.png' };

I.info = {
  bg:['#334155','#0f172a'], angle:150,
  glyph:`<circle cx="50" cy="50" r="29" fill="none" stroke="#fff" stroke-width="3.4"/>
   <circle cx="50" cy="34.5" r="3.2" fill="#fff"/>
   <rect x="47.4" y="43" width="5.2" height="26" rx="2.6" fill="#fff"/>`
};

I.folder = {
  bg:['rgba(255,255,255,.30)','rgba(255,255,255,.16)'],
  glyph:`<path d="M22 34h20l4 6h32a5 5 0 0 1 5 5v27a5 5 0 0 1-5 5H22a5 5 0 0 1-5-5V39a5 5 0 0 1 5-5Z" fill="rgba(255,255,255,.55)"/>`
};

I.fallback = {
  bg:['#8e8e93','#48484a'],
  glyph:`<rect x="30" y="30" width="40" height="40" rx="10" fill="#fff" opacity=".9"/>`
};

/* public ------------------------------------------------------------------ */
function svg(key){
  const d = I[key] || I.fallback;
  if(d.raw) return `<svg viewBox="0 0 100 100" aria-hidden="true">${d.raw()}</svg>`;
  const grad = G(d.bg, d.angle);
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <defs>${grad}</defs>
    <rect width="100" height="100" fill="url(#g${uid})"/>
    ${d.glyph}
  </svg>`;
}
function iconEl(key, extraClass){
  const d = I[key] || I.fallback;
  const wrap = document.createElement('div');
  wrap.className = 'app-icon' + (extraClass ? ' ' + extraClass : '');
  if(d.img){
    const img = document.createElement('img');
    img.src = d.img; img.alt = ''; img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
    wrap.appendChild(img);
  } else {
    wrap.innerHTML = svg(key);
  }
  return wrap;
}
window.GenIcons = { svg, el: iconEl, has: k => !!I[k], keys: () => Object.keys(I) };
})();
