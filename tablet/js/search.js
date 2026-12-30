/* ============================================================================
   Gen Pad OS 27 — search.js
   Spotlight (aplikasyon + eylem arama) and App Library.
   ========================================================================= */
(function(){
'use strict';
const {el, $, $$} = GenOS;

const ACTIONS = [
  {id:'a-wall', label:'Duvar kağıdını değiştir', sub:'Ayarlar · Gorünüm', icon:'photos', run:() => GenOS.openApp('settings')},
  {id:'a-glass', label:'Cam tonunu ayarla', sub:'Liquid Glass', icon:'settings', run:() => { GenOS.closeAllOverlays(); ControlCenter.open(); }},
  {id:'a-cc', label:'Denetim Merkezi', sub:'Kontrol merkezi', icon:'settings', run:() => { GenOS.closeAllOverlays(); ControlCenter.open(); }},
  {id:'a-siri', label:'Siri AI’ya sor', sub:'Günlük dilde asistan', icon:'siri', run:() => { GenOS.closeAllOverlays(); Siri.open(); }},
  {id:'a-exp', label:'Açık pencereler', sub:'Exposé', icon:'terminal', run:() => { GenOS.closeAllOverlays(); window.expose(); }},
  {id:'a-note', label:'Yeni not', sub:'Notlar', icon:'notes', run:() => { GenOS.openApp('notes'); }},
  {id:'a-focus', label:'Odağı değiştir', sub:'Rahatsız Etme, İş, Uyku', icon:'settings', run:() => ControlCenter.toggleFocus()},
  {id:'a-reset', label:'Ayarları sıfırla', sub:'Tüm kişiselleştirme', icon:'settings', run:() => { GenOS.reset(); Springboard.render(); GenOS.toast('Sıfırlandı'); }}
];

const Spotlight = {
  open(prefill){
    const host = $('#spotlight');
    if(host.classList.contains('open')){ GenOS.closeOverlay('spotlight'); return; }
    host.innerHTML = '';
    host.appendChild(el('div', {class:'scrim', onClick:() => GenOS.closeOverlay('spotlight')}));
    const wrap = el('div', {class:'sp-wrap'});
    const input = el('input', {type:'text', placeholder:'Ara', spellcheck:'false', autocomplete:'off', 'aria-label':'Ara'});
    const field = el('div', {class:'sp-field glass'},
      el('span', {class:'mag', html:'<svg class="mag" viewBox="0 0 24 24"><circle cx="10.6" cy="10.6" r="6.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.4 15.4 21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'}),
      input,
      el('button', {class:'sp-cancel', onClick:() => GenOS.closeOverlay('spotlight')}, 'Vazgeç'));
    const results = el('div', {class:'sp-results glass'});
    const siriRow = el('div', {class:'sp-siri'},
      el('div', {class:'siri-orb', style:{width:'22px',height:'22px',flex:'0 0 auto'}}),
      el('span', {}, el('b', {}, 'Siri AI'), ' ile sor'));
    siriRow.addEventListener('click', () => {
      const q = input.value.trim();
      GenOS.closeOverlay('spotlight');
      Siri.open(q || undefined);
    });

    let sel = -1, rows = [];
    const paint = () => {
      const q = input.value.trim().toLowerCase();
      results.innerHTML = '';
      rows = [];
      if(!q){
        results.appendChild(el('div', {class:'sp-sec', text:'Siri Önerileri'}));
        ['notes','weather','music','files'].forEach(id => rows.push({type:'app', id}));
        results.appendChild(el('div', {class:'sp-sec', text:'Hızlı Eylemler'}));
        ACTIONS.slice(0, 4).forEach(a => rows.push({type:'action', a}));
      } else {
        const apps = GenOS.APPS.filter(a => a.name.toLowerCase().includes(q) || a.id.includes(q));
        if(apps.length){
          results.appendChild(el('div', {class:'sp-sec', text:'Uygulamalar'}));
          apps.forEach(a => rows.push({type:'app', id:a.id}));
        }
        const acts = ACTIONS.filter(a => a.label.toLowerCase().includes(q));
        if(acts.length){
          results.appendChild(el('div', {class:'sp-sec', text:'Eylemler'}));
          acts.forEach(a => rows.push({type:'action', a}));
        }
        if(!apps.length && !acts.length){
          results.appendChild(el('div', {class:'sp-empty', text:'Sonuç yok. Siri AI’ya sormayı deneyin.'}));
        }
      }
      rows.forEach((r, i) => {
        let node;
        if(r.type === 'app'){
          const m = GenOS.APP[r.id];
          node = el('div', {class:'sp-row'}, GenIcons.el(m.icon),
            el('div', {class:'sp-txt'}, el('div', {class:'sp-t', text:m.name}), el('div', {class:'sp-s', text:m.cat})),
            el('span', {class:'sp-k', text:'aç'}));
        } else {
          node = el('div', {class:'sp-row'},
            el('div', {class:'sp-ic', html:'<svg viewBox="0 0 24 24"><path d="M13 2 4 14h6l-1 8 9-12h-6Z"/></svg>'}),
            el('div', {class:'sp-txt'}, el('div', {class:'sp-t', text:r.a.label}), el('div', {class:'sp-s', text:r.a.sub})),
            el('span', {class:'sp-k', text:'eylem'}));
        }
        node.addEventListener('click', () => run(r));
        node.addEventListener('pointerenter', () => { sel = i; mark(); });
        results.appendChild(node);
      });
      mark();
    };
    const mark = () => {
      results.querySelectorAll('.sp-row').forEach((n, i) => n.classList.toggle('sel', i === sel));
      const n = results.querySelectorAll('.sp-row')[sel];
      if(n) n.scrollIntoView({block:'nearest'});
    };
    const run = (r) => {
      GenOS.closeOverlay('spotlight');
      if(r.type === 'app') GenOS.openApp(r.id);
      else r.a.run();
    };
    input.addEventListener('input', () => { sel = -1; paint(); });
    input.addEventListener('keydown', (e) => {
      if(e.key === 'ArrowDown'){ e.preventDefault(); sel = Math.min(rows.length-1, sel+1); mark(); }
      else if(e.key === 'ArrowUp'){ e.preventDefault(); sel = Math.max(0, sel-1); mark(); }
      else if(e.key === 'Enter'){
        if(sel >= 0 && rows[sel]) run(rows[sel]);
        else { const q = input.value.trim(); if(q){ GenOS.closeOverlay('spotlight'); Siri.open(q); } }
      }
    });
    wrap.append(field, results, siriRow);
    host.appendChild(wrap);
    GenOS.openOverlay('spotlight');
    paint();
    if(prefill){ input.value = prefill; paint(); }
    setTimeout(() => input.focus(), 120);
  }
};

/* ── App Library ───────────────────────────────────────────────────────── */
const ORDER = ['Yardımcılar','Üretkenlik','Yaratıcılık','Bilgi','İletişim','Eğlence'];
const Library = {
  open(){
    const host = $('#app-library');
    if(host.classList.contains('open')){ GenOS.closeOverlay('app-library'); return; }
    host.innerHTML = '';
    host.appendChild(el('div', {class:'scrim', onClick:() => GenOS.closeOverlay('app-library')}));
    const wrap = el('div', {class:'al-wrap'});
    wrap.appendChild(el('div', {class:'al-head'},
      el('div', {class:'al-title', text:'Uygulama Arşivi'}),
      el('div', {style:{display:'flex',gap:'.5em'}},
        el('button', {class:'btn-ghost', onClick:() => { GenOS.closeOverlay('app-library'); Spotlight.open(); }}, 'Ara'),
        el('button', {class:'al-close glass', onClick:() => GenOS.closeOverlay('app-library'), html:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/></svg>'}))));
    const cats = el('div', {class:'al-cats'});
    ORDER.forEach(cat => {
      const list = GenOS.APPS.filter(a => a.cat === cat);
      if(!list.length) return;
      const card = el('div', {class:'al-cat glass'});
      const mini = el('div', {class:'al-mini'});
      list.slice(0, 4).forEach(a => mini.appendChild(GenIcons.el(a.icon)));
      card.append(el('h4', {text:cat}), mini,
        el('div', {class:'al-sub', text:list.length + ' uygulama'}));
      card.addEventListener('click', () => {
        GenOS.sheet({
          title: cat,
          text: list.map(a => a.name).join(' · '),
          actions:[{label:'İlkini aç', primary:true, onClick:() => { GenOS.closeOverlay('app-library'); GenOS.openApp(list[0].id); }}, {label:'Kapat'}]
        });
      });
      cats.appendChild(card);
    });
    wrap.appendChild(cats);
    host.appendChild(wrap);
    GenOS.openOverlay('app-library');
  }
};

window.Spotlight = Spotlight;
window.Library = Library;
})();
