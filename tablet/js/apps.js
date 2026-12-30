/* ============================================================================
   Gen Pad OS 27 — apps.js
   In-window applications. Everything runs locally; state lives in core.js.
   ========================================================================= */
(function(){
'use strict';
const {el, $, toast} = GenOS;
const S = GenOS.state;
const B = {};
const def = (id, fn) => { B[id] = (body, rec) => { body.innerHTML = ''; body.appendChild(fn(rec)); }; };

/* shared bits ------------------------------------------------------------ */
const iconBtn = (path, label, onClick) => el('button', {class:'lr-ic', 'aria-label':label, title:label, html:path, onClick});
const chev = () => el('i', {class:'chev'});
const row = (o) => el('button', {class:'list-row', onClick:o.onClick},
  o.icon ? el('div', {class:`lr-ic${o.round ? ' round' : ''}`, style:o.color ? {background:o.color} : null, html:o.icon}) : null,
  el('div', {class:'lr-t'}, el('b', {text:o.title}), o.sub ? el('small', {text:o.sub}) : null),
  o.value != null ? el('span', {class:'lr-v', text:o.value}) : null,
  o.switch != null ? el('div', {class:'switch' + (o.switch ? ' on' : '')}) : null,
  o.chev !== false && o.switch == null ? chev() : null
);
const group = (...rows) => el('div', {class:'list'}, rows.filter(Boolean));
const secTitle = (t) => el('div', {class:'list-sec', text:t});
const SVGI = {
  wifi:`<svg viewBox="0 0 24 24"><path d="M12 18.6 8.6 14.7a5.2 5.2 0 0 1 6.8 0L12 18.6Z"/><path d="M5.6 11a9.6 9.6 0 0 1 12.8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M2.4 7.3a14 14 0 0 1 19.2 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".7"/></svg>`,
  bt:`<svg viewBox="0 0 24 24"><path d="M8 7.5 16 16l-4 4V4l4 4L8 16.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
  battery:`<svg viewBox="0 0 24 24"><rect x="2" y="7" width="17" height="10" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4.2" y="9.2" width="12" height="5.6" rx="1.4"/><path d="M21 10.4v3.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  bell:`<svg viewBox="0 0 24 24"><path d="M12 3a5.6 5.6 0 0 0-5.6 5.6v4.2L4.6 17h14.8l-1.8-4.2V8.6A5.6 5.6 0 0 0 12 3Zm0 18a2.4 2.4 0 0 0 2.4-2.4H9.6A2.4 2.4 0 0 0 12 21Z"/></svg>`,
  moon:`<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9 7 7 0 1 1-9-9Z"/></svg>`,
  sun:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.4"/><path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  gear:`<svg viewBox="0 0 24 24"><path d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.6 13.5 5h2.9l.8 2.7 2.4 1.5-.9 2.8 1 2.7-2.4 1.5-.9 2.8-2.9.1L12 21.4 10.5 19H7.6l-.8-2.7-2.4-1.4.9-2.8-1-2.7 2.4-1.5.9-2.8h2.9Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  key:`<svg viewBox="0 0 24 24"><circle cx="8.4" cy="8.4" r="4.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M11.4 11.4 20 20M16.4 16.4 14 18.8M18.8 18.8 16.4 21" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
  doc:`<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 3v4h4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
  folder:`<svg viewBox="0 0 24 24"><path d="M3 6.6h6.2l1.8 2.2H21v10.6H3Z"/></svg>`,
  play:`<svg viewBox="0 0 24 24"><path d="M8 5.4 19 12 8 18.6Z"/></svg>`,
  plus:`<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  search:`<svg viewBox="0 0 24 24"><circle cx="10.6" cy="10.6" r="6.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.4 15.4 21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  cpu:`<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 2v3M14 2v3M10 19v3M14 19v3M2 10h3M2 14h3M19 10h3M19 14h3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  globe:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`,
  heart:`<svg viewBox="0 0 24 24"><path d="M12 20S4 15 4 9.6A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.6C20 15 12 20 12 20Z"/></svg>`,
  person:`<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0Z"/></svg>`
};

/* ══ Settings ════════════════════════════════════════════════════════════ */
def('settings', () => {
  const split = el('div', {class:'app-split'});
  const side = el('div', {class:'app-side'});
  const main = el('div', {class:'app-main'});
  const panes = {};
  const tabs = [
    ['genel','Genel',SVGI.gear], ['gorunum','Görünüm',SVGI.sun],
    ['duvar','Duvar Kağıdı',SVGI.globe], ['cam','Liquid Glass',SVGI.cpu],
    ['siri','Siri AI',SVGI.heart], ['gizlilik','Gizlilik',SVGI.key],
    ['hakkinda','Hakkında',SVGI.person]
  ];
  let cur = 'genel';
  function show(k){
    cur = k;
    side.querySelectorAll('.side-row').forEach(n => n.classList.toggle('on', n.dataset.k === k));
    main.innerHTML = '';
    main.appendChild(panes[k]());
  }

  /* Genel */
  panes.genel = () => {
    const box = el('div', {class:'app-scroll'});
    box.append(
      el('div', {class:'set-title', text:'Aygıt'}),
      group(
        row({icon:SVGI.person, color:'#4a8cff', round:true, title:'Apple Hesabı / Gen Hesabı', sub:'gen@genpad.os · Profil', value:'1', chev:true}),
        row({icon:SVGI.wifi, color:'#0a84ff', title:'Wi-Fi', sub:'Bosphorus-5G', value:S.wifi ? 'Bağlı' : 'Kapalı', chev:true,
          onClick:() => { S.wifi = !S.wifi; GenOS.apply(); show('genel'); }}),
        row({icon:SVGI.bt, color:'#0a84ff', title:'Bluetooth', value:S.bluetooth ? 'Açık' : 'Kapalı', chev:true,
          onClick:() => { S.bluetooth = !S.bluetooth; GenOS.apply(); show('genel'); }}),
        row({icon:SVGI.battery, color:'#30d158', title:'Pil', sub:'Sağlık %98 · 87', value:'Düşük Güç', chev:true,
          onClick:() => { S.lowPower = !S.lowPower; GenOS.apply(); show('genel'); }})
      ),
      secTitle('Sistem'),
      group(
        row({icon:SVGI.bell, color:'#ff9f0a', title:'Bildirimler', sub:'Siri önerileri açık', chev:true, onClick:() => GenOS.openOverlay('notification-center')}),
        row({icon:SVGI.moon, color:'#5e5ce6', title:'Odak', sub:S.focus || 'Kapalı', chev:true, onClick:() => { window.ControlCenter && window.ControlCenter.toggleFocus(); }}),
        row({icon:SVGI.gear, title:'Gen OS Core', sub:'Rust çekirdek · tüm servisler uygun', value:'12/12', chev:true,
          onClick:() => GenOS.sheet({title:'Gen OS Core', text:'Gen TV OS çekirdeği (core/Core.kt + kernel.rs) tablet için yeniden sıralandı. İlk kare için gereken servisler hemen, geri kalanı arka planda başlar. Bu web katmanı aynı durum modelini kullanır.'})})
      ),
      secTitle('Tablet'),
      group(
        row({icon:SVGI.cpu, title:'Pencereli Uygulamalar', sub:'Trafik ışıkları ve sürüklenebilir pencereler', value:'Açık', chev:true,
          onClick:() => { window.expose(); }}),
        row({icon:SVGI.doc, title:'Sıfırla', sub:'Tüm ayarları ve yerleşimi varsayılana döndür', chev:true, onClick:() => {
          GenOS.sheet({title:'Sıfırlansın mı?', text:'Duvar kağıdı, cam tonu, dock ve yerleşim varsayılana döner.', actions:[
            {label:'Vazgeç'}, {label:'Sıfırla', primary:true, onClick:() => { GenOS.reset(); window.Springboard.render(); toast('Ayarlar sıfırlandı'); show('genel'); }}
          ]});
        }})
      )
    );
    return box;
  };

  /* Görünüm */
  panes.gorunum = () => {
    const box = el('div', {class:'app-scroll'});
    const chips = (opts, value, onPick) => {
      const host = el('div', {class:'chip-row', style:{padding:'0 0 .6em'}});
      opts.forEach(([k, label]) => host.appendChild(el('button', {class:'chip' + (value === k ? ' on' : ''), onClick:() => onPick(k)}, label)));
      return host;
    };
    const wrap = (title, node) => el('div', {class:'set-group', style:{padding:'10px 12px'}}, el('div', {class:'set-title', text:title}), node);
    box.append(
      wrap('Tema', chips([['auto','Otomatik'],['light','Açık'],['dark','Koyu']], S.theme, v => { S.theme = v; GenOS.save(); show('gorunum'); toast('Tema: ' + v); })),
      wrap('Hareket', chips([['full','Tam'],['fluid','Akıcı'],['calm','Sakin']], S.motion, v => { S.motion = v; GenOS.apply(); show('gorunum'); })),
      wrap('Simgeler', chips([['labels','Etiketler'],['nolabels','Sadece simge']], S.labels ? 'labels' : 'nolabels', v => {
        S.labels = v === 'labels'; GenOS.apply(); window.Springboard.render(); show('gorunum');
      })),
      wrap('Dock', chips([['dock','Görünür'],['nodock','Gizli']], S.dockHidden ? 'nodock' : 'dock', v => {
        S.dockHidden = v === 'nodock'; GenOS.apply(); show('gorunum');
      }))
    );
    return box;
  };

  /* Duvar kağıdı */
  panes.duvar = () => {
    const box = el('div', {class:'app-scroll'});
    let target = 'home';
    const grid = el('div', {class:'wall-grid'});
    const tabs = el('div', {class:'chip-row', style:{padding:'0 0 .8em'}});
    const paint = () => {
      tabs.innerHTML = '';
      [['home','Ana Ekran'],['lock','Kilit Ekranı']].forEach(([k,l]) => {
        tabs.appendChild(el('button', {class:'chip' + (target === k ? ' on' : ''), onClick:() => { target = k; paint(); }}, l));
      });
      grid.innerHTML = '';
      GenOS.WALLS.forEach(w => {
        const cur = (target === 'home' ? S.wallpaperHome : S.wallpaperLock) === w.id;
        const tile = el('button', {class:'wall-tile' + (cur ? ' on' : ''), style:{backgroundImage:`url('${GenOS.wallURL(w.id)}')`}}, el('span', {text:w.name}));
        tile.addEventListener('click', () => {
          if(target === 'home') S.wallpaperHome = w.id; else S.wallpaperLock = w.id;
          GenOS.apply(); paint();
          toast(`${w.name} · ${target === 'home' ? 'Ana Ekran' : 'Kilit Ekranı'} duvar kağıdı`);
        });
        grid.appendChild(tile);
      });
    };
    paint();
    box.append(el('div', {class:'set-pane'}, el('h2', {text:'Duvar Kağıdı'}), el('p', {class:'lead', text:'Gen TV OS için üretilen 12 sahne, tablet oranına göre kırpılıyor. Kilit ve ana ekran ayrı seçilebilir.'})), tabs, grid);
    box.style.padding = '0 14px 14px';
    return box;
  };

  /* Liquid Glass */
  panes.cam = () => {
    const box = el('div', {class:'app-scroll'});
    const slider = (label, value, min, max, onChange) => {
      const wrap = el('div', {class:'slider'});
      const track = el('div', {class:'track'});
      const knob = el('i');
      const num = el('b');
      track.appendChild(knob);
      const set = (v, fire) => {
        v = GenOS.clamp(v, min, max);
        knob.style.left = ((v - min) / (max - min) * 100) + '%';
        num.textContent = Math.round(v * 100);
        if(fire) onChange(v);
      };
      set(value, false);
      const drag = (e) => {
        const r = track.getBoundingClientRect();
        set(min + (e.clientX - r.left) / r.width * (max - min), true);
      };
      track.addEventListener('pointerdown', (e) => { track.setPointerCapture(e.pointerId); drag(e); track.onpointermove = drag; });
      track.addEventListener('pointerup', () => { track.onpointermove = null; });
      wrap.append(el('label', {text:label}), track, num);
      wrap._set = set;
      return wrap;
    };
    const tint = slider('Cam tonu', S.tint, 0, 1, v => { S.tint = v; GenOS.apply(); });
    const bright = slider('Parlaklık', S.brightness, .3, 1, v => { S.brightness = v; GenOS.apply(); });
    box.append(
      el('div', {class:'set-pane'},
        el('h2', {text:'Liquid Glass'}),
        el('p', {class:'lead', text:'iPadOS 27’nin yeni ayar çubuğu: camı ultra şeffaftan tamamen renkliye kadar kaydırın. Kırılma, kenar ışığı ve kontrast aynı malzemeden geliyor.'})
      ),
      tint, bright,
      secTitle('Malzeme'),
      group(
        row({title:'Premium cam', sub:'Kırılma + kenar ışığı + doygunluk', switch:S.premiumGlass, onClick:() => { S.premiumGlass = !S.premiumGlass; GenOS.apply(); show('cam'); }}),
        row({title:'Cam yoğunluğu', sub:'Tablet GPU’sunu rahatlatmak için bulanıklığı azalt', value:S.premiumGlass ? '34px' : '16px'}),
        row({title:'Kenar ışığı', sub:'Speküler halka', switch:true, onClick:() => toast('Kenar ışığı her zaman açık')})
      ),
      secTitle('Ön ayarlar'),
      group(
        row({title:'Ultra şeffaf', sub:'Sadece duvar kağıdı, minimum ton', onClick:() => { S.tint = .06; S.premiumGlass = true; GenOS.apply(); show('cam'); }}),
        row({title:'Dengeli (önerilen)', sub:'Varsayılan iPadOS 27 görünümü', onClick:() => { S.tint = .32; S.premiumGlass = true; GenOS.apply(); show('cam'); }}),
        row({title:'Tamamen renkli', sub:'Duvar kağıdı rengi cama işler', onClick:() => { S.tint = .9; GenOS.apply(); show('cam'); }})
      )
    );
    return box;
  };

  panes.siri = () => el('div', {class:'app-scroll'},
    el('div', {class:'set-pane'},
      el('h2', {text:'Siri AI'}),
      el('p', {class:'lead', text:'iPadOS 27’nin yeni Siri’si: günlük dilde sohbet, kişisel içerik araması, uygulamalar arası eylemler ve ekran kenarı ışıması.'})
    ),
    group(
      row({icon:SVGI.heart, color:'#bf5af2', title:'Siri AI’yı aç', sub:'Ekran kenarında ışıma ile', onClick:() => window.Siri.open()}),
      row({title:'Ses', value:'Türkçe · Ses 3', chev:true, onClick:() => toast('Ses seçimi: Türkçe (Ses 3)')}),
      row({title:'Ekran kenarı ışıması', switch:true}),
      row({title:'Siri için yaz', sub:'Klavyeyle günlük dilde istek', switch:true}),
      row({title:'Uygulama eylemleri', sub:'Mesajlar, Müzik, Anımsatıcılar', switch:true})
    ),
    secTitle('Görsel Zekâ'),
    group(row({icon:SVGI.search, color:'#0a84ff', title:'Ekranı tara', sub:'Ekrandaki öğeler hakkında soru sor', chev:true, onClick:() => { GenOS.closeAllOverlays(); window.Siri.open('Ekranımda ne var?'); }}))
  );

  panes.gizlilik = () => el('div', {class:'app-scroll'},
    el('div', {class:'set-pane'}, el('h2', {text:'Gizlilik'}), el('p', {class:'lead', text:'Bu önizleme hiçbir veriyi cihazdan çıkarmaz. Notlar, duvar kağıdı seçimi ve yerleşim yalnızca localStorage’da tutulur.'})),
    group(
      row({icon:SVGI.key, color:'#8e8e93', title:'Parolalar', value:'24', chev:true, onClick:() => GenOS.openApp('passwords')}),
      row({title:'Analiz', value:'Kapalı'}),
      row({title:'Konum', value:'Yalnızca uygulama'}),
      row({title:'Reklam tanımlayıcısı', value:'Sıfırlandı'})
    )
  );

  panes.hakkinda = () => {
    const box = el('div', {class:'app-scroll'});
    box.append(
      el('div', {class:'set-pane', style:{textAlign:'center'}},
        el('img', {src:'assets/img/genpad.png', alt:'Gen Pad OS', style:{width:'min(190px,52%)',borderRadius:'22px',boxShadow:'0 18px 44px rgba(0,0,0,.5)'}}),
        el('h2', {style:{marginTop:'.8em'}, text:'Gen Pad OS 27'}),
        el('p', {class:'lead', text:'iPadOS 27 görünümünde, Gen TV OS çekirdeği üzerine kurulmuş tablet işletim sistemi. Liquid Glass, Siri AI ve pencereli uygulamalar.'})
      ),
      group(
        row({title:'Sürüm', value:'27.0 (1)'}),
        row({title:'Yapı', value:'Gen Pad 27A341'}),
        row({title:'Çekirdek', value:'Gen OS Core · Rust'}),
        row({title:'Cam motoru', value:'Shader · Mesh · CPU'}),
        row({title:'Model', value:'Gen Pad Pro 11”'}),
        row({title:'Duvar kağıtları', value:'12 sahne', chev:true, onClick:() => GenOS.openApp('photos')}),
        row({title:'Gen TV OS kaynağı', sub:'Tüm Kotlin/Java/Rust/C++ kod tabanı depoda', chev:true, onClick:() => GenOS.sheet({title:'Kod tabanı', text:'reference/ altında Gen TV OS’in tamamı (app/, native/, tools/), tablet/ altında bu arayüz bulunuyor. README kurulumu anlatıyor.'})})
      ),
      el('p', {style:{color:'var(--ink-3)',fontSize:'11px',lineHeight:'1.5',marginTop:'1em'}, text:'Apple, iPadOS, Siri ve Liquid Glass Apple Inc. ticari markalarıdır. Bu proje Apple ile bağlantılı değildir; bir tasarım çalışmasıdır.'})
    );
    return box;
  };

  tabs.forEach(([k, label, ic]) => {
    const b = el('button', {class:'side-row', data:{k}, onClick:() => show(k)},
      el('div', {class:'lr-ic', style:{background:'rgba(255,255,255,.16)'}, html:ic}), label);
    side.appendChild(b);
  });
  split.append(side, main);
  requestAnimationFrame(() => show('genel'));
  return split;
});

/* ══ Notes ═══════════════════════════════════════════════════════════════ */
def('notes', () => {
  const split = el('div', {class:'app-split'});
  const list = el('div', {class:'notes-list'});
  const editor = el('div', {class:'note-editor'});
  let cur = S.notes[0] ? S.notes[0].id : null;

  function paintList(){
    list.innerHTML = '';
    list.appendChild(el('div', {class:'list-sec', style:{display:'flex',justifyContent:'space-between',alignItems:'center'}},
      'Notlar',
      el('button', {style:{color:'var(--accent)',fontWeight:'600',fontSize:'11px'}, onClick:newNote}, '+ Yeni')));
    S.notes.forEach(n => {
      const it = el('div', {class:'note-item' + (n.id === cur ? ' on' : '')},
        el('b', {text:n.title || 'Yeni Not'}),
        el('span', {text:(n.body || '').split('\n')[0].slice(0, 40) || 'Boş not'}));
      it.addEventListener('click', () => { cur = n.id; paintList(); paintEditor(); });
      list.appendChild(it);
    });
  }
  function paintEditor(){
    const n = S.notes.find(x => x.id === cur);
    editor.innerHTML = '';
    if(!n){ editor.appendChild(el('div', {class:'app-empty'}, el('h2', {text:'Not yok'}), el('p', {text:'Yeni bir not oluşturun.'}))); return; }
    const title = el('div', {class:'ne-title', contenteditable:'true', spellcheck:'false'});
    title.textContent = n.title;
    const body = el('div', {class:'ne-body', contenteditable:'true', spellcheck:'false'});
    body.textContent = n.body;
    const saveNow = () => {
      n.title = title.textContent.trim();
      n.body = body.textContent;
      n.ts = Date.now();
      GenOS.save(); paintList();
    };
    title.addEventListener('blur', saveNow);
    body.addEventListener('blur', saveNow);
    editor.append(
      el('div', {class:'ne-head', text:L.dateLong(new Date(n.ts)) + ' · ' + L.time(new Date(n.ts))}),
      title, body,
      el('div', {class:'ne-tools'},
        el('button', {onClick:() => { window.Siri.open(`“${n.title}” notumu özetle`); }}, 'Siri ile özetle'),
        el('button', {style:{marginLeft:'auto',color:'#ff453a'}, onClick:() => {
          S.notes = S.notes.filter(x => x.id !== n.id); cur = S.notes[0] ? S.notes[0].id : null;
          GenOS.save(); paintList(); paintEditor(); toast('Not silindi');
        }}, 'Sil')
      )
    );
  }
  function newNote(){
    const n = {id:'n' + Date.now(), title:'Yeni Not', body:'', ts:Date.now()};
    S.notes.unshift(n); cur = n.id; GenOS.save(); paintList(); paintEditor();
    setTimeout(() => editor.querySelector('.ne-title').focus(), 60);
  }
  paintList(); paintEditor();
  split.append(list, editor);
  return split;
});

/* ══ Files ═══════════════════════════════════════════════════════════════ */
def('files', () => {
  const FS = {
    'Gen Pad OS': [
      ['tasarim', 'Tasarım Referansları', 'folder', '9 öğe'],
      ['duvar', 'Duvar Kağıtları', 'folder', '12 webp'],
      ['ikon', 'İkon Konseptleri', 'folder', '4 png'],
      ['surum', 'Sürüm Notları.md', 'doc', '2 KB']
    ],
    'Gen TV OS': [
      ['kotlin', 'app/src/main/java', 'folder', '104 .kt'],
      ['native', 'native (Rust + C++)', 'folder', 'çekirdek'],
      ['tools', 'tools (Python)', 'folder', '18 dosya'],
      ['readme', 'README.md', 'doc', '18 KB']
    ],
    'iCloud Drive': [
      ['cinema', 'Gen Cinema', 'folder', 'kitaplık'],
      ['muzik', 'Müzik', 'folder', '4 çalma listesi'],
      ['arsiv', 'Arşiv.zip', 'doc', '128 MB']
    ]
  };
  const wrap = el('div', {class:'app'});
  const head = el('div', {class:'app-head'});
  const scroll = el('div', {class:'app-scroll'});
  let at = 'Gen Pad OS';
  function paint(){
    head.innerHTML = '';
    head.append(
      el('h1', {text:at}),
      el('button', {class:'btn-ghost', onClick:() => { at = 'Gen Pad OS'; paint(); }}, 'Gözat'),
      el('button', {class:'btn-primary', onClick:() => toast('Yeni klasör (önizleme)')}, 'Yeni')
    );
    scroll.innerHTML = '';
    const grid = el('div', {class:'files-grid'});
    (FS[at] || []).forEach(([id, name, kind, meta]) => {
      const t = el('button', {class:'file-tile'},
        el('div', {class:'ft-ic' + (kind === 'folder' ? ' folder' : ''), html:kind === 'folder' ? SVGI.folder : SVGI.doc}),
        el('b', {text:name}), el('small', {text:meta}));
      t.addEventListener('click', () => {
        if(kind === 'folder' && FS[name]) { at = name; paint(); }
        else if(kind === 'folder') { toast(name + ' · bu önizlemede salt okunur'); }
        else if(name.endsWith('.md')) { window.openWindow('notes'); }
        else toast(name);
      });
      grid.appendChild(t);
    });
    scroll.appendChild(grid);
    scroll.appendChild(el('p', {style:{color:'var(--ink-3)',fontSize:'11px',marginTop:'1em',lineHeight:'1.45'},
      text:'Dosyalar uygulaması, depodaki gerçek klasörleri gösterir: tablet/ (bu arayüz), design/ (referanslar ve ikonlar), app/ + native/ (Gen TV OS çekirdeği).'}));
  }
  paint();
  wrap.append(head, scroll);
  return wrap;
});

/* ══ Calculator ══════════════════════════════════════════════════════════ */
def('calculator', () => {
  const wrap = el('div', {class:'calc'});
  const display = el('div', {class:'calc-display'}, '0');
  const keys = el('div', {class:'calc-keys'});
  let acc = null, op = null, fresh = true;
  const show = (v) => { display.textContent = v; };
  const num = (n) => {
    let cur = display.textContent === '0' || fresh ? '' : display.textContent;
    if(n === '.' && cur.includes('.')) return;
    cur = (cur + n).replace(/^0(?=\d)/, '');
    fresh = false; show(cur || '0');
  };
  const apply = (a, b, o) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : o === '÷' ? (b === 0 ? NaN : a / b) : b;
  const press = (k) => {
    if(/^[0-9.]$/.test(k)) return num(k);
    if(k === 'AC'){ acc = null; op = null; fresh = true; return show('0'); }
    if(k === '±'){ return show(String(Number(display.textContent) * -1)); }
    if(k === '%'){ return show(String(Number(display.textContent) / 100)); }
    if('+−×÷'.includes(k)){
      if(acc != null && op && !fresh) acc = apply(acc, Number(display.textContent), op);
      else if(acc == null) acc = Number(display.textContent);
      op = k; fresh = true;
      show(String(acc));
      wrap.querySelectorAll('.op').forEach(b => b.classList.toggle('on', b.dataset.k === k));
      return;
    }
    if(k === '='){
      if(acc != null && op){ const r = apply(acc, Number(display.textContent), op); acc = null; op = null; fresh = true; show(String(Math.round(r * 1e10) / 1e10)); }
      wrap.querySelectorAll('.op').forEach(b => b.classList.remove('on'));
    }
  };
  const layout = [
    ['AC','fn'],['±','fn'],['%','fn'],['÷','op'],
    ['7'],['8'],['9'],['×','op'],
    ['4'],['5'],['6'],['−','op'],
    ['1'],['2'],['3'],['+','op'],
    ['0','wide'],['.'],['=','op']
  ];
  layout.forEach(([k, cls]) => {
    const b = el('button', {class:cls || '', data:{k}}, k === '=' ? '' : k);
    if(k === '=') b.innerHTML = '=';
    b.addEventListener('click', () => press(k));
    keys.appendChild(b);
  });
  wrap.append(display, keys);
  return wrap;
});

/* ══ Weather ═════════════════════════════════════════════════════════════ */
def('weather', () => {
  const wrap = el('div', {class:'wx-app'});
  let cityId = 'istanbul';
  function paint(){
    const c = Weather.CITIES.find(x => x.id === cityId);
    const kind = c.cond.includes('Yağmur') ? 'rain' : c.cond.includes('Kar') ? 'snow' : c.cond.includes('Sis') ? 'fog' : c.cond.includes('Güneş') ? 'sun' : 'cloud';
    wrap.style.setProperty('--wx-bg', Weather.GRAD[kind]);
    const days = [['Bugün',c.lo,c.hi],['Yarın',c.lo-1,c.hi-1],['Perşembe',c.lo-2,c.hi-2],['Cuma',c.lo-1,c.hi+1],['Cumartesi',c.lo,c.hi+2],['Pazar',c.lo+1,c.hi+1]];
    const min = Math.min(...days.map(d => d[1])), max = Math.max(...days.map(d => d[2]));
    wrap.innerHTML = `
      <div class="wx-hero">
        <div class="city">${c.city}</div>
        <div class="deg">${c.temp}°</div>
        <div class="cond">${c.cond}</div>
        <div class="hilo">Y:${c.hi}°  D:${c.lo}°</div>
      </div>
      <div class="wx-card"><h4>Saatlik tahmin</h4>
        <div class="wx-hourly">${c.hours.map(h => `<div class="h">${Weather.wxSVG(h[1])}<b>${h[2]}°</b><span>${h[0]}</span></div>`).join('')}</div>
      </div>
      <div class="wx-card"><h4>6 günlük</h4>
        ${days.map(d => `<div class="wx-day"><span class="dn">${d[0]}</span><span class="lo">${d[1]}°</span>
          <span class="bar"><i style="left:${(d[1]-min)/(max-min)*100}%;right:${100-(d[2]-min)/(max-min)*100}%"></i></span>
          <span class="hi">${d[2]}°</span></div>`).join('')}
      </div>
      <div class="wx-card"><h4>Şehirler</h4>
        <div class="chip-row" style="padding:0">${Weather.CITIES.map(x => `<button class="chip${x.id===cityId?' on':''}" data-city="${x.id}">${x.city}</button>`).join('')}</div>
      </div>`;
    wrap.querySelectorAll('[data-city]').forEach(b => b.addEventListener('click', () => { cityId = b.dataset.city; paint(); }));
  }
  paint();
  return wrap;
});

/* ══ Photos ══════════════════════════════════════════════════════════════ */
def('photos', () => {
  const wrap = el('div', {class:'app'});
  const head = el('div', {class:'app-head'}, el('h1', {text:'Fotoğraflar'}), el('span', {class:'sub', text:'12 öğe · Duvar kağıdı koleksiyonu'}));
  const scroll = el('div', {class:'app-scroll tight'});
  const grid = el('div', {class:'photos-grid'});
  GenOS.WALLS.forEach(w => {
    const t = el('button', {class:'photo-tile', style:{backgroundImage:`url('${GenOS.wallURL(w.id)}')`}, 'aria-label':w.name});
    t.addEventListener('click', () => {
      const view = el('div', {class:'photo-view'},
        el('div', {class:'pv-img', style:{backgroundImage:`url('${GenOS.wallURL(w.id)}')`}}),
        el('div', {class:'pv-bar'}, el('span', {text:w.name}),
          el('button', {class:'btn-ghost', onClick:() => { S.wallpaperHome = w.id; GenOS.apply(); toast('Ana Ekran duvar kağıdı yapıldı'); }}, 'Ana Ekran'),
          el('button', {class:'btn-ghost', onClick:() => { S.wallpaperLock = w.id; GenOS.apply(); toast('Kilit Ekranı duvar kağıdı yapıldı'); }}, 'Kilit'),
          el('button', {class:'btn-primary', onClick:() => view.remove()}, 'Kapat'))
      );
      wrap.appendChild(view);
    });
    grid.appendChild(t);
  });
  scroll.appendChild(grid);
  wrap.append(head, scroll);
  return wrap;
});

/* ══ Music ═══════════════════════════════════════════════════════════════ */
def('music', () => {
  const wrap = el('div', {class:'music-app'});
  const side = el('div', {class:'music-side'});
  const main = el('div', {class:'music-main'});
  ['Dinle', 'Radyo', 'Kitaplık', 'Çalma Listeleri'].forEach((t, i) => {
    side.appendChild(el('button', {class:'side-row' + (i === 0 ? ' on' : ''), onClick:() => {
      side.querySelectorAll('.side-row').forEach(n => n.classList.remove('on'));
      side.querySelectorAll('.side-row')[i].classList.add('on');
    }}, t));
  });
  side.appendChild(el('div', {class:'list-sec', text:'Çalma listesi'}));
  ['Liquid Sessions', 'Boğaz Akşamı', 'Odak · Cam', 'Gece Yarısı'].forEach(t => side.appendChild(el('button', {class:'side-row'}, t)));
  const art = el('div', {class:'music-art'});
  const meta = el('div', {class:'music-meta'}, el('div', {class:'t'}), el('div', {class:'a'}));
  const rail = el('div', {class:'rail'}, el('i'));
  const times = el('div', {class:'times'}, el('span'), el('span'));
  const bar = el('div', {class:'music-bar'}, rail, times);
  const ctl = el('div', {class:'music-ctl'});
  const mk = (svg, cls, fn, label) => { const b = el('button', {class:cls, 'aria-label':label, html:svg, onClick:fn}); ctl.appendChild(b); return b; };
  mk('<svg viewBox="0 0 24 24"><path d="M7 6h2v12H7zM19 6v12l-9-6z"/></svg>', 'small', () => Player.prev(), 'Önceki');
  const playBtn = mk('<svg viewBox="0 0 24 24"></svg>', 'big', () => Player.toggle(), 'Çal');
  mk('<svg viewBox="0 0 24 24"><path d="M15 6h2v12h-2zM5 6l9 6-9 6z"/></svg>', 'small', () => Player.next(), 'Sonraki');
  rail.addEventListener('click', (e) => {
    const r = rail.getBoundingClientRect();
    Player.seek((e.clientX - r.left) / r.width * Player.duration);
  });
  const fmt = (s) => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
  const paint = () => {
    art.style.setProperty('--wm-art', Player.art);
    meta.querySelector('.t').textContent = Player.track;
    meta.querySelector('.a').textContent = Player.artist + ' · ' + Player.album;
    rail.querySelector('i').style.width = (Player.position / Player.duration * 100) + '%';
    times.children[0].textContent = fmt(Player.position);
    times.children[1].textContent = '-' + fmt(Player.duration - Player.position);
    playBtn.innerHTML = Player.playing
      ? '<svg viewBox="0 0 24 24"><path d="M8 5h3v14H8zM13 5h3v14h-3z"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>';
  };
  paint(); Player.on(paint);
  main.append(art, meta, bar, ctl);
  wrap.append(side, main);
  return wrap;
});

/* ══ Clock ═══════════════════════════════════════════════════════════════ */
def('clock', () => {
  const wrap = el('div', {class:'app'});
  const scroll = el('div', {class:'clock-app'});
  const analog = () => {
    const d = new Date();
    const h = d.getHours() % 12, m = d.getMinutes(), s = d.getSeconds();
    return `<svg class="analog" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="46" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.28)" stroke-width="1.6"/>
      ${Array.from({length:12},(_,i)=>`<rect x="49.3" y="8" width="1.4" height="${i%3===0?4.6:3}" rx=".7" fill="rgba(255,255,255,${i%3===0?.9:.5})" transform="rotate(${i*30} 50 50)"/>`).join('')}
      <g transform="rotate(${(h+m/60)*30} 50 50)"><rect x="48.6" y="26" width="2.8" height="26" rx="1.4" fill="#fff"/></g>
      <g transform="rotate(${m*6} 50 50)"><rect x="49.1" y="16" width="1.8" height="36" rx=".9" fill="#fff" opacity=".9"/></g>
      <g transform="rotate(${s*6} 50 50)"><rect x="49.6" y="14" width="0.9" height="38" rx=".45" fill="#ff9f0a"/></g>
      <circle cx="50" cy="50" r="2.4" fill="#ff9f0a"/>
    </svg>`;
  };
  const cities = [['İstanbul',0],['Londra',-3],['New York',-8],['Tokyo',6]];
  const card = (title, value, sub) => el('div', {class:'clock-card'},
    el('div', {class:'cc-t', text:title}),
    el('div', {class:'cc-v', text:value}),
    sub ? el('div', {class:'cc-s', text:sub}) : null);
  const paint = () => {
    const d = new Date();
    scroll.innerHTML = '';
    const analogCard = el('div', {class:'clock-card', style:{flex:'1 1 clamp(170px,26vw,280px)',textAlign:'center'}}, el('div', {class:'cc-t', text:'Dünya Saati'}), el('div',{html:analog()}));
    scroll.appendChild(analogCard);
    cities.forEach(([c, off]) => {
      const t = new Date(d.getTime() + off * 3600e3);
      scroll.appendChild(card(c, `${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}`, off === 0 ? 'Bugün · konum' : `UTC${off >= 0 ? '+' : ''}${off}`));
    });
    scroll.appendChild(card('Kronometre', '00:00.00', 'Başlatmak için dokun'));
    scroll.appendChild(card('Zamanlayıcı', '25:00', 'Odak · Cam'));
    scroll.appendChild(card('Alarm', '07:30', 'Hafta içi'));
  };
  paint();
  setInterval(() => { if(document.body.contains(wrap)) paint(); }, 1000);
  wrap.appendChild(scroll);
  return wrap;
});

/* ══ Calendar ════════════════════════════════════════════════════════════ */
def('calendar', () => {
  const wrap = el('div', {class:'cal-app'});
  const head = el('div', {class:'cal-head'});
  const grid = el('div', {class:'cal-grid'});
  const d = new Date();
  let view = new Date(d.getFullYear(), d.getMonth(), 1);
  const events = {[d.getDate()]: ['10:30 Tasarım incelemesi', '14:00 Siri AI demosu']};
  function paint(){
    head.innerHTML = '';
    head.append(
      el('b', {text:`${L.month(view)} ${view.getFullYear()}`}),
      el('div', {style:{display:'flex',gap:'6px'}},
        el('button', {class:'btn-ghost', onClick:() => { view = new Date(view.getFullYear(), view.getMonth()-1, 1); paint(); }}, '‹'),
        el('button', {class:'btn-ghost', onClick:() => { view = new Date(d.getFullYear(), d.getMonth(), 1); paint(); }}, 'Bugün'),
        el('button', {class:'btn-ghost', onClick:() => { view = new Date(view.getFullYear(), view.getMonth()+1, 1); paint(); }}, '›'))
    );
    grid.innerHTML = '';
    ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].forEach(x => grid.appendChild(el('div', {class:'cal-dow', text:x})));
    const first = new Date(view.getFullYear(), view.getMonth(), 1);
    const startPad = (first.getDay() + 6) % 7;
    const days = new Date(view.getFullYear(), view.getMonth()+1, 0).getDate();
    for(let i=0;i<startPad;i++) grid.appendChild(el('div'));
    for(let day=1; day<=days; day++){
      const isToday = day === d.getDate() && view.getMonth() === d.getMonth() && view.getFullYear() === d.getFullYear();
      const c = el('div', {class:'cal-cell' + (isToday ? ' today' : '')}, String(day));
      (events[day] || []).forEach(ev => c.appendChild(el('div', {class:'ev', text:ev})));
      grid.appendChild(c);
    }
  }
  paint();
  wrap.append(head, grid);
  return wrap;
});

/* ══ Terminal ════════════════════════════════════════════════════════════ */
def('terminal', () => {
  const wrap = el('div', {class:'app'});
  const out = el('div', {class:'term'});
  const input = el('input', {type:'text', spellcheck:'false', autocomplete:'off', 'aria-label':'Komut'});
  const lineIn = el('div', {class:'term-input'}, el('span', {text:'gen@pad ~ %'}), input);
  const write = (t, cls) => { const l = el('div', {class:'line ' + (cls || '')}); l.textContent = t; out.appendChild(l); out.scrollTop = out.scrollHeight; };
  write('Gen Pad OS 27 · gen shell 1.0');
  write('Yardım için: help', 'dim');
  const cmds = {
    help: () => write('help · apps · open <uygulama> · wall <ad> · glass <0-100> · theme <auto|dark|light>\nclear · date · siri <metin> · about · reset', 'ok'),
    apps: () => write(GenOS.APPS.map(a => a.id).join('  ')),
    open: (arg) => {
      const id = arg.trim();
      if(GenOS.APP[id]){ write('açılıyor: ' + id, 'ok'); GenOS.openApp(id); }
      else write('bulunamadı: ' + id, 'err');
    },
    wall: (arg) => {
      const w = GenOS.WALLS.find(x => x.id === arg.trim() || x.name.toLowerCase() === arg.trim().toLowerCase());
      if(w){ S.wallpaperHome = w.id; GenOS.apply(); write('duvar kağıdı: ' + w.name, 'ok'); }
      else write('duvar kağıtları: ' + GenOS.WALLS.map(w => w.id).join(', '), 'err');
    },
    glass: (arg) => {
      const v = parseFloat(arg);
      if(isNaN(v)) return write('glass <0-100>', 'err');
      S.tint = GenOS.clamp(v / 100, 0, 1); GenOS.apply(); write('cam tonu: ' + Math.round(S.tint * 100) + '%', 'ok');
    },
    theme: (arg) => { S.theme = (arg || 'auto').trim(); GenOS.save(); write('tema: ' + S.theme, 'ok'); },
    date: () => write(L.dateLong() + ' · ' + L.time(new Date(), true)),
    siri: (arg) => { write('Siri AI: ' + (arg || 'dinliyor…'), 'dim'); window.Siri.open(arg); },
    about: () => write('Gen Pad OS 27 · Gen TV OS çekirdeği · Liquid Glass · Rust/C++/Kotlin mirası\nWeb katmanı: tablet/ · referans kaynak: app/, native/, tools/'),
    clear: () => { out.innerHTML = ''; },
    reset: () => { GenOS.reset(); window.Springboard.render(); write('sıfırlandı', 'ok'); },
    ls: () => write('tablet/  design/  app/  native/  tools/  film/  third_party/')
  };
  input.addEventListener('keydown', (e) => {
    if(e.key !== 'Enter') return;
    const raw = input.value.trim();
    input.value = '';
    write('gen@pad ~ % ' + raw, 'cmd');
    if(!raw) return;
    const [cmd, ...rest] = raw.split(' ');
    const fn = cmds[cmd.toLowerCase()];
    if(fn) { try{ fn(rest.join(' ')); }catch(err){ write(String(err), 'err'); } }
    else write(`komut bulunamadı: ${cmd}. “help” yazın.`, 'err');
  });
  wrap.append(out, lineIn);
  setTimeout(() => input.focus(), 120);
  return wrap;
});

/* ══ Store ═══════════════════════════════════════════════════════════════ */
def('store', () => {
  const wrap = el('div', {class:'app'});
  const head = el('div', {class:'app-head'}, el('h1', {text:'Gen Store'}), el('span', {class:'sub', text:'Tablet için seçkiler'}));
  const scroll = el('div', {class:'app-scroll'});
  const picks = ['cinema', 'notes', 'terminal', 'playground', 'freeform', 'siri'];
  const grid = el('div', {class:'store-grid'});
  picks.forEach(id => {
    const m = GenOS.APP[id];
    const card = el('div', {class:'store-card'},
      el('div', {class:'sc-top'}, GenIcons.el(m.icon),
        el('div', {}, el('b', {text:m.name}), el('small', {text:m.cat + ' · Gen Pad OS'}))),
      el('p', {text:{
        cinema:'Kendi hesaplarınız ve eklentileriniz için oynatıcı. Stremio, Nuvio, Plex, Jellyfin, Emby.',
        notes:'El yazısı notları düzenleyin, Siri AI ile özetleyin.',
        terminal:'Gen shell: uygulama açın, duvar kağıdı ve cam tonunu değiştirin.',
        playground:'Yazdığınız cümleyi görsele çeviren stüdyo.',
        freeform:'Sonsuz tuval; Apple Pencil ve parmakla çizim.',
        siri:'Günlük dilde sohbet, uygulama eylemleri, kişisel içerik.'
      }[id]}),
      el('div', {class:'sc-foot'},
        el('span', {class:'sc-tag', text:'Ücretsiz'}),
        el('button', {class:'btn-primary', onClick:() => GenOS.openApp(id)}, 'Aç'))
    );
    grid.appendChild(card);
  });
  scroll.append(el('div', {class:'set-title', text:'Bu ayın seçkileri'}), grid);
  scroll.append(el('div', {class:'set-title', style:{marginTop:'1.2em'}, text:'Kurulu uygulamalar'}),
    el('div', {class:'list'}, GenOS.APPS.slice(0, 8).map(a => row({icon:'', title:a.name, sub:a.cat, value:'Açık', chev:false, onClick:() => GenOS.openApp(a.id)}))));
  wrap.append(head, scroll);
  return wrap;
});

/* ══ Cinema ══════════════════════════════════════════════════════════════ */
def('cinema', () => {
  const wrap = el('div', {class:'app'});
  const head = el('div', {class:'app-head'}, el('h1', {text:'Gen Cinema'}), el('span', {class:'sub', text:'Kendi kitaplığınız'}));
  const scroll = el('div', {class:'app-scroll'});
  const rows = [
    ['Devam edenler', ['linear-gradient(160deg,#1b2a4a,#0b1220)', 'linear-gradient(160deg,#3a1d5c,#120a1e)', 'linear-gradient(160deg,#123b2f,#07130f)']],
    ['Kitaplığınız', ['linear-gradient(160deg,#4a1b1b,#180808)', 'linear-gradient(160deg,#1b3a4a,#081218)', 'linear-gradient(160deg,#40321b,#161006)', 'linear-gradient(160deg,#2b1b4a,#0d0818)']],
    ['Sunucudan', ['linear-gradient(160deg,#0f2b3a,#050f14)', 'linear-gradient(160deg,#3a2b0f,#140e05)']]
  ];
  rows.forEach(([title, arts]) => {
    scroll.appendChild(el('div', {class:'set-title', style:{marginTop:'1em'}, text:title}));
    const rowEl = el('div', {class:'poster-row'});
    arts.forEach((art, i) => {
      const p = el('div', {class:'poster', style:{background:art}}, el('span', {text:['Cam Kenarı','Liquid','Boğaz','Gece Yarısı','Kuzey','Sis','Dalga','Resif','Kum'][i] || 'Film'}));
      p.addEventListener('click', () => toast('Oynatıcı · doğrudan bağlantı gerekli (önizleme)'));
      rowEl.appendChild(p);
    });
    scroll.appendChild(rowEl);
  });
  scroll.appendChild(el('p', {style:{color:'var(--ink-3)',fontSize:'11px',marginTop:'1.2em',lineHeight:'1.45'},
    text:'Gen Cinema video kaynağı içermez: yalnızca kendi Stremio/Nuvio eklentilerinizi ve Plex, Jellyfin, Emby sunucularınızı oynatır. Oynatıcı tvOS 27 düzenini izler.'}));
  wrap.append(head, scroll);
  return wrap;
});

/* ══ Browser ═════════════════════════════════════════════════════════════ */
def('browser', () => {
  const wrap = el('div', {class:'br-app'});
  const url = el('input', {type:'text', placeholder:'Ara veya adres yazın', spellcheck:'false'});
  const bar = el('div', {class:'br-bar'},
    el('button', {class:'btn-ghost', onClick:() => { url.value = ''; url.focus(); }}, '‹'),
    el('div', {class:'br-url'}, el('span', {html:SVGI.globe}), url),
    el('button', {class:'btn-ghost', onClick:() => toast('Sekmeler: 1')}, '▤')
  );
  const start = el('div', {class:'br-start'});
  const favs = [
    ['Apple', '#1c1c1e', 'A', 'https://www.apple.com/tr/'],
    ['Wikipedia', '#3a3a3c', 'W', 'https://tr.wikipedia.org/'],
    ['GitHub', '#24292f', 'G', 'https://github.com/Gencode399'],
    ['Gen TV OS', '#0b3d2e', 'GT', 'https://github.com/Gencode399/Gen-Tv-os-Lahuncher-'],
    ['Hava', '#0a84ff', '☀', ''],
    ['Notlar', '#ffd60a', 'N', '']
  ];
  const favGrid = el('div', {class:'br-fav'});
  favs.forEach(([name, bg, letter, link]) => {
    const t = el('button', {class:'br-tile'}, el('div', {class:'br-ic', style:{background:bg, color: name === 'Notlar' ? '#111' : '#fff'}}, letter), name);
    t.addEventListener('click', () => {
      if(!link){ GenOS.openApp(letter === 'N' ? 'notes' : 'weather'); return; }
      window.open(link, '_blank', 'noopener');
      toast('Yeni sekmede açıldı: ' + name);
    });
    favGrid.appendChild(t);
  });
  start.append(el('div', {class:'set-title', text:'Sık Kullanılanlar'}), favGrid,
    el('div', {class:'br-note', text:'Gen Browser, siteleri gerçek bir sekmede açar; tarayıcı güvenliği nedeniyle sayfalar pencere içine gömülemez. Adres çubuğu arama yapar.'}));
  url.addEventListener('keydown', (e) => {
    if(e.key !== 'Enter') return;
    const v = url.value.trim();
    if(!v) return;
    const target = /^https?:\/\//.test(v) ? v : `https://duckduckgo.com/?q=${encodeURIComponent(v)}`;
    window.open(target, '_blank', 'noopener');
    toast('Açıldı: ' + v);
  });
  wrap.append(bar, start);
  return wrap;
});

/* ══ Maps ════════════════════════════════════════════════════════════════ */
def('maps', () => {
  const wrap = el('div', {class:'app'});
  const head = el('div', {class:'app-head'}, el('h1', {text:'Haritalar'}), el('span', {class:'sub', text:'İstanbul'}));
  const body = el('div', {style:{flex:'1',position:'relative',minHeight:'0',overflow:'hidden'}});
  body.innerHTML = `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">
    <defs>
      <linearGradient id="mapSea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d2b3e"/><stop offset="1" stop-color="#071824"/></linearGradient>
      <linearGradient id="mapLand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d2b23"/><stop offset="1" stop-color="#131c18"/></linearGradient>
    </defs>
    <rect width="400" height="260" fill="url(#mapLand)"/>
    <path d="M-10 190 Q80 150 150 176 T280 168 Q340 164 410 196 L410 270 L-10 270Z" fill="url(#mapSea)"/>
    <path d="M250 0 Q230 60 268 96 T236 180" stroke="url(#mapSea)" stroke-width="16" fill="none" opacity=".9"/>
    <g stroke="#3a4a3f" stroke-width="2.2" fill="none" opacity=".8">
      <path d="M20 40h150l40 30-30 50H60Z"/><path d="M240 40h120v60H240Z"/><path d="M40 210h140"/><path d="M300 210h90"/>
    </g>
    <path d="M0 110 Q120 96 200 118 T400 104" stroke="#ffd60a" stroke-width="3" fill="none" opacity=".8"/>
    <g fill="#0a84ff"><circle cx="150" cy="150" r="6" stroke="#fff" stroke-width="2.5"/></g>
    <g fill="#ff453a"><circle cx="286" cy="72" r="6" stroke="#fff" stroke-width="2.5"/></g>
    <g fill="#30d158"><circle cx="86" cy="196" r="5" stroke="#fff" stroke-width="2"/></g>
  </svg>
  <div style="position:absolute;left:12px;right:12px;bottom:12px" class="wx-card">
    <h4>Yakında</h4>
    <div class="list-row" style="padding:0;border:0"><b style="flex:1">Boğaz Köprüsü</b><span class="lr-v">12 dk</span></div>
    <div class="list-row" style="padding:0;border:0"><b style="flex:1">Galata Kulesi</b><span class="lr-v">24 dk</span></div>
    <div class="list-row" style="padding:0;border:0"><b style="flex:1">Gen Pad Laboratuvarı</b><span class="lr-v">6 dk</span></div>
  </div>`;
  wrap.append(head, body);
  return wrap;
});

/* ══ Health / battery rings ══════════════════════════════════════════════ */
def('health', () => {
  const wrap = el('div', {class:'app'});
  const head = el('div', {class:'app-head'}, el('h1', {text:'Sağlık'}), el('span', {class:'sub', text:'Bugün'}));
  const scroll = el('div', {class:'app-scroll'});
  const rings = [['Hareket', 74, '#ff375f'], ['Egzersiz', 48, '#a3f74a'], ['Ayakta', 92, '#5ac8fa']];
  const card = el('div', {class:'wx-card', style:{margin:'0 0 12px',background:'rgba(255,255,255,.07)'}});
  rings.forEach(([name, pct, color]) => {
    card.appendChild(el('div', {class:'list-row', style:{border:0,padding:'.4em 0'}},
      el('div', {style:{width:'34px',height:'34px',borderRadius:'50%',background:`conic-gradient(${color} ${pct}%, rgba(255,255,255,.14) 0)`,display:'grid',placeItems:'center',flex:'0 0 auto'}},
        el('div', {style:{width:'24px',height:'24px',borderRadius:'50%',background:'#1a1c22'}})),
      el('div', {class:'lr-t'}, el('b', {text:name}), el('small', {text:pct + '% tamamlandı'}))));
  });
  scroll.append(el('div', {class:'set-title', text:'Hareket halkaları'}), card,
    el('div', {class:'set-title', text:'Ölçümler'}),
    group(
      row({title:'Adım', value:'6.284', chev:false}),
      row({title:'Uyku', value:'7 sa 12 dk', chev:false}),
      row({title:'Dinlenme kalp atışı', value:'58 at/dk', chev:false}),
      row({title:'Zihin sağlığı', value:'Sakin', chev:false}),
      row({title:'Ekran süresi', value:'2 sa 41 dk', chev:false})
    ));
  wrap.append(head, scroll);
  return wrap;
});

/* ══ Freeform (real canvas) ══════════════════════════════════════════════ */
def('freeform', () => {
  const wrap = el('div', {class:'app'});
  const head = el('div', {class:'app-head'}, el('h1', {text:'Serbest Form'}));
  const canvas = el('canvas', {style:{flex:'1',width:'100%',minHeight:'0',touchAction:'none',cursor:'crosshair'}});
  const colors = ['#ff453a', '#ffd60a', '#30d158', '#0a84ff', '#bf5af2', '#fff'];
  let color = colors[3], size = 4, drawing = false;
  colors.forEach(c => {
    const b = el('button', {style:{width:'20px',height:'20px',borderRadius:'50%',background:c,boxShadow:'inset 0 0 0 .5px rgba(255,255,255,.4)',outline:c === color ? '2px solid #fff' : 'none'}});
    b.addEventListener('click', () => {
      color = c;
      head.querySelectorAll('button').forEach(x => x.style.outline = 'none');
      b.style.outline = '2px solid #fff';
    });
    if(c === color) b.style.outline = '2px solid #fff';
    head.appendChild(b);
  });
  head.appendChild(el('button', {class:'btn-ghost', onClick:() => {
    const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, canvas.width, canvas.height);
  }}, 'Temizle'));
  const ctx = () => canvas.getContext('2d');
  function fit(){
    if(!canvas.getContext) return;
    const r = canvas.getBoundingClientRect();
    if(!r.width || !r.height) return;
    let img = null;
    try{ img = canvas.width ? ctx().getImageData(0, 0, canvas.width, canvas.height) : null; }catch(e){}
    canvas.width = r.width * devicePixelRatio; canvas.height = r.height * devicePixelRatio;
    const c = ctx(); c.scale(devicePixelRatio, devicePixelRatio);
    if(img) try{ ctx().putImageData(img, 0, 0); }catch(e){}
  }
  canvas.addEventListener('pointerdown', (e) => {
    drawing = true; const c = ctx(); const r = canvas.getBoundingClientRect();
    c.beginPath(); c.moveTo(e.clientX - r.left, e.clientY - r.top);
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if(!drawing) return;
    const c = ctx(); const r = canvas.getBoundingClientRect();
    c.lineTo(e.clientX - r.left, e.clientY - r.top);
    c.strokeStyle = color; c.lineWidth = size; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  });
  canvas.addEventListener('pointerup', () => drawing = false);
  setTimeout(fit, 60);
  wrap.append(head, canvas);
  return wrap;
});

/* ══ simple, tailored panes ══════════════════════════════════════════════ */
const Simple = (id, title, lead, rows, cta) => def(id, () => {
  const wrap = el('div', {class:'app'});
  const head = el('div', {class:'app-head'}, el('h1', {text:title}));
  const scroll = el('div', {class:'app-scroll'});
  scroll.append(el('p', {class:'lead', text:lead}));
  if(rows) scroll.appendChild(group(...rows));
  if(cta) scroll.appendChild(el('div', {style:{marginTop:'1em',display:'flex',gap:'.5em'}},
    el('button', {class:'btn-primary', onClick:() => window.Siri.open(cta.prompt)}, cta.label)));
  wrap.append(head, scroll);
  return wrap;
});

Simple('messages', 'Mesajlar', 'iPadOS 27 Mesajlar düzeni: solda sohbetler, sağda balonlar. Siri AI, mesaj tonunuza uyum sağlayarak yanıt önerir.',
  [
    row({icon:SVGI.person, color:'#30d158', round:true, title:'Aylin', sub:'Yarın cam panel demosu var mı?', value:'2 dk'}),
    row({icon:SVGI.person, color:'#0a84ff', round:true, title:'Mert', sub:'Duvar kağıtlarını gönderdim', value:'18 dk'}),
    row({icon:SVGI.person, color:'#bf5af2', round:true, title:'Gen Ekibi', sub:'Sürüm 27.0 hazır 🎉', value:'1 sa'})
  ], {label:'Siri ile yanıtla', prompt:'Aylin’e yarın demo olduğunu yaz'});

Simple('mail', 'Mail', 'Gelen kutusu, Liquid Glass okuma paneli ve Siri AI yazım desteği. (Önizleme verisi)',
  [
    row({icon:SVGI.doc, color:'#0a84ff', title:'Apple Developer', sub:'iPadOS 27 SDK notları', value:'09:12'}),
    row({icon:SVGI.doc, color:'#ff9f0a', title:'Gen Tasarım', sub:'Cam ton kaydırıcısı — son hâl', value:'Dün'}),
    row({icon:SVGI.doc, color:'#30d158', title:'F-Droid', sub:'Gen Store imza doğrulaması', value:'Dün'}),
    row({icon:SVGI.doc, color:'#8e8e93', title:'Fatura', sub:'Aralık · Gen Lab', value:'Pzt'})
  ]);

Simple('reminders', 'Anımsatıcılar', 'Liste ve zaman planları; Siri AI günlük dilde ekler.',
  [
    row({icon:SVGI.doc, color:'#ff9f0a', title:'Bugün', sub:'3 öğe', value:'', chev:true}),
    row({icon:SVGI.doc, color:'#0a84ff', title:'Tablet sürümü', sub:'Dock camı · Stage Manager şeridi', value:'2'}),
    row({icon:SVGI.doc, color:'#30d158', title:'Alışveriş', sub:'Kalem ucu, ekran bezi', value:'4'})
  ], {label:'Siri ile ekle', prompt:'Yarın 10’da tasarım incelemesi ekle'});

Simple('books', 'Kitaplar', 'Kitaplık, okuma hedefi ve gece modu. Önizlemede üç örnek kitap var.',
  [
    row({icon:SVGI.doc, color:'#ff9f0a', title:'Liquid Glass Üzerine', sub:'Bölüm 4 · %62', value:'Oku', chev:false}),
    row({icon:SVGI.doc, color:'#ff9f0a', title:'Arayüz Fiziği', sub:'Bölüm 1 · %18', value:'Oku', chev:false}),
    row({icon:SVGI.doc, color:'#ff9f0a', title:'Rust ile Çekirdek', sub:'Bölüm 9 · %84', value:'Oku', chev:false})
  ]);

Simple('podcasts', 'Podcast’ler', 'Takip ettiğiniz programlar ve bölüm kuyruğu.',
  [
    row({icon:SVGI.play, color:'#bf5af2', title:'Cam ve Işık', sub:'Bölüm 27 · 42 dk', value:'Çal', chev:false}),
    row({icon:SVGI.play, color:'#bf5af2', title:'Tablet Tasarımı', sub:'Bölüm 12 · 35 dk', value:'Çal', chev:false}),
    row({icon:SVGI.play, color:'#bf5af2', title:'Gen Radyo', sub:'Canlı yayın', value:'Canlı', chev:false})
  ]);

Simple('passwords', 'Parolalar', '24 hesap, 3 zayıf parola uyarısı. Değerler bu önizlemede gizlenir.',
  [
    row({icon:SVGI.key, color:'#8e8e93', title:'genpad.os', sub:'Gen Hesabı', value:'••••••'}),
    row({icon:SVGI.key, color:'#ff453a', title:'f-droid.org', sub:'Zayıf parola · güncellenmeli', value:'••••••'}),
    row({icon:SVGI.key, color:'#8e8e93', title:'github.com', sub:'2 adımlı doğrulama açık', value:'••••••'})
  ]);

Simple('shortcuts', 'Kestirmeler', 'Günlük işleri tek dokunuşa indirin. Siri AI, tarif ettiğiniz kestirmeyi kurar.',
  [
    row({icon:SVGI.plus, color:'#0a84ff', title:'Odak modu başlat', sub:'Rahatsız Etme · 45 dk', value:'Çalıştır'}),
    row({icon:SVGI.plus, color:'#bf5af2', title:'Duvar kağıdını değiştir', sub:'Zamanlanmış · gün doğumu', value:'Çalıştır'}),
    row({icon:SVGI.plus, color:'#30d158', title:'Dock’u gizle', sub:'Video izlerken', value:'Çalıştır'})
  ], {label:'Siri ile kestirme oluştur', prompt:'Bir klavye bağladığımda pencereli uygulamaları aç'});

Simple('home', 'Ev', 'Akıllı ev aksesuarları ve kamera özetleri.',
  [
    row({icon:SVGI.sun, color:'#ffd60a', title:'Salon', sub:'3 ışık açık', value:'%68', chev:false}),
    row({icon:SVGI.home || SVGI.folder, color:'#ff9f0a', title:'Mutfak', sub:'Kahve makinesi', value:'Kapalı', chev:false}),
    row({icon:SVGI.bell, color:'#0a84ff', title:'Kapı zili', sub:'Bugün 2 ziyaretçi', value:'', chev:true})
  ]);

Simple('camera', 'Kamera', 'Kare önizleme bu sürümde duvar kağıdı katmanını gösterir; gerçek kamera izni gerekmez.',
  null, {label:'Görsel Zekâ ile tara', prompt:'Ekranımda ne var?'});

Simple('playground', 'Görsel Stüdyo', 'Tarif edin, stil seçin; sonuç bu önizlemede vektör olarak üretilir.',
  null, {label:'Siri AI ile dene', prompt:'Likit cam dalgaları, gece mavisi'});

Simple('translate', 'Çeviri', 'Sohbet çevirisi ve yan yana görünüm. Önizleme sözlüğü: 12 dil.',
  [
    row({title:'Türkçe → İngilizce', value:'“Liquid Glass” = “Liquid Glass”', chev:false}),
    row({title:'Ses', value:'Otomatik algıla', chev:true}),
    row({title:'Favoriler', value:'4 ifade', chev:true})
  ]);

Simple('about', 'Gen Pad OS 27', 'iPadOS 27 görünümünde tablet işletim sistemi.', null);

/* ══ expose builders ═════════════════════════════════════════════════════ */
window.AppBuilders = B;
})();
