/* ============================================================================
   Gen Pad OS 27 — i18n.js
   Turkish-first locale helpers (the shell ships in Turkish, tr-TR formatting).
   ========================================================================= */
(function(){
'use strict';
const LOCALE = 'tr-TR';
const WD  = ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
const WDS = ['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
const MO  = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const MOS = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];

window.L = {
  locale: LOCALE,
  weekday: (d=new Date()) => WD[d.getDay()],
  weekdayShort: (d=new Date()) => WDS[d.getDay()],
  month: (d=new Date()) => MO[d.getMonth()],
  monthShort: (d=new Date()) => MOS[d.getMonth()],
  dateLong: (d=new Date()) => `${WD[d.getDay()]}, ${d.getDate()} ${MO[d.getMonth()]}`,
  dateShort: (d=new Date()) => `${WDS[d.getDay()]} ${d.getDate()} ${MOS[d.getMonth()]}`,
  time: (d=new Date(), secs=false) => `${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}${secs?':'+String(d.getSeconds()).padStart(2,'0'):''}`,
  hour: (h) => `${String(h).padStart(2,'0')}:00`,
  ago: (ts) => {
    const s = (Date.now()-ts)/1000;
    if(s < 60) return 'şimdi';
    if(s < 3600) return `${Math.round(s/60)} dk`;
    if(s < 86400) return `${Math.round(s/3600)} sa`;
    return `${Math.round(s/86400)} g`;
  },
  num: (n) => new Intl.NumberFormat(LOCALE).format(n)
};
})();
