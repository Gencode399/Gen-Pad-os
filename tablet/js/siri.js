/* ============================================================================
   Gen Pad OS 27 — siri.js
   Siri AI sheet: screen-edge glow, conversation, local intents, app actions.
   ========================================================================= */
(function(){
'use strict';
const {el, $, $$} = GenOS;
const S = GenOS.state;
let built = false, thread, input, typingEl, glowTimer;

const CAPS = 'Şunları yapabilirim: uygulama açmak, hava durumu, saat, duvar kağıdı ve cam tonu değiştirmek, not almak, odak modunu açmak, pencere düzenlemek.';

function bubble(html, who){
  const b = el('div', {class:'msg ' + who}, el('div', {class:'bubble', html}));
  thread.appendChild(b);
  thread.scrollTop = thread.scrollHeight;
  return b;
}
function chipRow(items){
  const host = $('.siri-suggest');
  if(!host) return;
  host.innerHTML = '';
  items.forEach(t => {
    const c = el('button', {class:'siri-chip', text:t});
    c.addEventListener('click', () => ask(t));
    host.appendChild(c);
  });
}

/* ── local intent engine ───────────────────────────────────────────────── */
function respond(q){
  const s = q.toLowerCase().trim();
  const has = (...w) => w.some(x => s.includes(x));

  if(!s) return `Dinliyorum. Bir şey söyleyin ya da yazın.<br><span style="opacity:.7">${CAPS}</span>`;

  if(has('merhaba','selam','günaydın','iyi akşam','naber'))
    return `Merhaba! Bugün ${L.dateLong()} · saat ${L.time()}. Hava İstanbul’da 9° ve hafif yağmurlu. Ne yapmamı istersin?`;

  if(has('hava','sıcaklık','yağmur','derece')){
    const c = Weather.CITIES[0];
    return `**${c.city}** şu an **${c.temp}°**, ${c.cond.toLowerCase()}. En yüksek ${c.hi}°, en düşük ${c.lo}°. Öğleden sonra yağmur devam ediyor; şemsiye almanı öneririm.`;
  }

  if(has('saat','tarih','günlerden'))
    return `Saat **${L.time()}**. Bugün **${L.dateLong()}** ${new Date().getFullYear()}.`;

  if(has('duvar kağıdı','duvar kagidi','arka plan')){
    const i = GenOS.WALLS.findIndex(w => w.id === S.wallpaperHome);
    const next = GenOS.WALLS[(i + 1) % GenOS.WALLS.length];
    S.wallpaperHome = next.id; GenOS.apply();
    return `Ana ekran duvar kağıdını **${next.name}** yaptım. Beğenmezsen “başka” de.`;
  }

  if(has('cam','glass','şeffaf','seffaf','tint','renkli')){
    if(has('şeffaf','seffaf','clear','az')){ S.tint = .08; GenOS.apply(); return 'Camı **ultra şeffaf** yaptım. Duvar kağıdı neredeyse olduğu gibi görünüyor.'; }
    S.tint = .88; GenOS.apply();
    return 'Camı **tamamen renkli** yaptım; duvar kağıdının rengi artık camda yaşıyor.';
  }

  if(has('not al','not ekle','not oluştur')){
    const body = q.replace(/.*?(not al|not ekle|not oluştur)[:\s]*/i, '').trim() || 'Siri ile oluşturuldu';
    S.notes.unshift({id:'n' + Date.now(), title: body.split(/[.\n]/)[0].slice(0, 40) || 'Siri Notu', body, ts:Date.now()});
    GenOS.save();
    window.Springboard.render();
    return `Notu kaydettim:<br><b>${body}</b><div class="mini-card">${GenIcons.svg('notes').replace('<svg','<svg style="width:18px;height:18px;border-radius:4px;overflow:hidden"')}<span>Notlar</span></div>`;
  }

  if(has('özet','ozet') && has('not'))
    return `En son notun: **${(S.notes[0] || {}).title}** — ${((S.notes[0] || {}).body || '').slice(0, 90)}… Özet: iki tema var; Liquid Glass ayarları ve sürüm kontrol listesi.`;

  if(has('odak','rahatsız','dnd','focus')){
    ControlCenter.toggleFocus();
    return `Odak: **${S.focus || 'kapalı'}**. Bildirimler bu sırada sessize alınıyor.`;
  }

  if(has('pencere','exposé','expose','stage')){
    window.expose();
    return 'Açık pencereleri gösteriyorum. Yeşil trafik ışığı tam ekran, sarı olan Dock’a küçültür.';
  }

  if(has('ekranımda','ekranimda','ne var','görsel zek','visual')){
    const openWins = window.Windows ? [...window.Windows.open.values()] : [];
    return `Ekranı taradım: ${openWins.length ? openWins.length + ' açık pencere var (' + openWins.map(w => w.meta.name).join(', ') + ')' : 'Ana ekran açık'}. 
      <div class="mini-card">${GenIcons.svg('playground').replace('<svg','<svg style="width:18px;height:18px;border-radius:4px;overflow:hidden"')}<span>Görsel Zekâ · 3 nesne bulundu</span></div>
      İstersen “bunları açıkla” ya da “görsel ara” diyebilirsin.`;
  }

  if(has('nezaman','zamanlanmış') ) return 'Henüz takvim bağlantısı yok. “Yeni not” diyerek planını kaydedebilirim.';

  /* open <app> */
  const openMatch = GenOS.APPS.find(a => s.includes(a.name.toLowerCase()) || s.includes(a.id));
  if(has('aç','ac','başlat','baslat','göster','goster') && openMatch){
    setTimeout(() => GenOS.openApp(openMatch.id), 420);
    return `**${openMatch.name}** açılıyor.<div class="mini-card">${GenIcons.svg(openMatch.icon).replace('<svg','<svg style="width:20px;height:20px;border-radius:5px;overflow:hidden"')}<span>${openMatch.name}</span></div>`;
  }

  if(has('müzik','muzik','çal','cal')){
    Player.playing = true; Player.emit();
    return `Müzik devam ediyor: **${Player.track}** — ${Player.artist}. Ses seviyesi %${Math.round(S.volume * 100)}.`;
  }

  if(has('kendini','kimsin','ne yapabilir','yardım','yardim','özellik','ozellik'))
    return `Ben **Siri AI** — Gen Pad OS 27’nin asistanı. ${CAPS} Ayrıca Apple Intelligence tarzı özetleme ve ekran okuma demosu var.`;

  if(has('teşekkür','tesekkur','sağol','sagol')) return 'Ne demek! Başka bir şey istersen buradayım.';

  return `Bunu henüz yapamıyorum (önizleme sürümü). ${CAPS}
    <div class="mini-card"><span>Örnek: “Hava nasıl?”, “Not al: yarın demo var”, “Camı şeffaf yap”</span></div>`;
}

/* ── panel ─────────────────────────────────────────────────────────────── */
function build(){
  const host = $('#siri-panel');
  host.innerHTML = '';
  host.appendChild(el('div', {class:'scrim', onClick:() => close()}));
  const wrap = el('div', {class:'siri-wrap glass glass-dark'});
  const head = el('div', {class:'siri-head'},
    el('div', {class:'siri-orb'}),
    el('div', {class:'siri-title', text:'Siri AI'}),
    el('span', {class:'siri-tag', text:'Türkçe'}),
    el('button', {class:'btn-ghost', onClick:() => close()}, 'Kapat'));
  thread = el('div', {class:'siri-thread'});
  const suggest = el('div', {class:'siri-suggest'});
  input = el('input', {type:'text', placeholder:'Siri’ye yaz…', autocomplete:'off'});
  const mic = el('button', {class:'siri-mic', 'aria-label':'Dinle', html:'<svg viewBox="0 0 24 24"><path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Zm7 9a7 7 0 0 1-6 6.9V21h-2v-2.1A7 7 0 0 1 5 12h2a5 5 0 0 0 10 0Z"/></svg>'});
  const inputRow = el('div', {class:'siri-input'}, input, mic);
  wrap.append(head, thread, suggest, inputRow);
  host.appendChild(wrap);
  mic.addEventListener('click', () => {
    mic.classList.add('listening');
    el('div', {class:'siri-typing'}).remove();
    input.placeholder = 'Dinliyorum…';
    setTimeout(() => {
      mic.classList.remove('listening');
      input.placeholder = 'Siri’ye yaz…';
      ask('hava nasıl');
    }, 1500);
  });
  input.addEventListener('keydown', (e) => { if(e.key === 'Enter'){ ask(input.value); input.value = ''; } });
  built = true;
}

function ask(q){
  if(!built) build();
  const question = (q || '').trim();
  bubble(question || 'Dinleme testi', 'user');
  chipRow([]);
  const t = el('div', {class:'msg siri'}, el('div', {class:'siri-typing'}, el('i'), el('i'), el('i')));
  thread.appendChild(t);
  thread.scrollTop = thread.scrollHeight;
  const delay = 420 + Math.min(900, question.length * 14);
  setTimeout(() => {
    t.remove();
    bubble(respond(question).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'), 'siri');
    chipRow(['Hava nasıl?', 'Not al: yarın demo', 'Camı şeffaf yap', 'Ekranımda ne var?', 'Pencere düzenle']);
  }, delay);
}

function open(prefill){
  if(!built) build();
  GenOS.openOverlay('siri-panel');
  document.body.classList.add('siri-open');
  const glow = $('#edge-glow');
  glow.classList.add('on');
  clearTimeout(glowTimer);
  glowTimer = setTimeout(() => glow.classList.remove('on'), 3200);
  if(!thread.children.length){
    bubble(`Merhaba. Ben <b>Siri AI</b>. Günlük dilde sorabilirsin.<br><span style="opacity:.72">${CAPS}</span>`, 'siri');
    chipRow(['Hava nasıl?', 'Not al: yarın tasarım demosu', 'Camı şeffaf yap', 'Ekranımda ne var?', 'Müzik çal']);
  }
  if(prefill){ setTimeout(() => ask(prefill), 360); }
  setTimeout(() => input && input.focus(), 200);
}

function close(){
  GenOS.closeOverlay('siri-panel');
  document.body.classList.remove('siri-open');
  $('#edge-glow').classList.remove('on');
}

document.addEventListener('keydown', (e) => {
  if((e.metaKey || e.ctrlKey) && e.key === ' ') { e.preventDefault(); Spotlight ? (GenOS.isOverlayOpen() ? GenOS.closeAllOverlays() : Spotlight.open()) : open(); }
  if(e.key === 'Escape' && $('#siri-panel').classList.contains('open')) close();
});

window.Siri = {open, close, ask};
})();
