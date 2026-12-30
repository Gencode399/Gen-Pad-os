# iPadOS 27 → tablet için tasarım spesifikasyonu

Bu dosya, arayüzün nereden türetildiğini ve hangi ölçülerle kurulduğunu kaydeder.
Amaç: Apple'ın iPadOS 27 sayfasındaki görsel dili **tablet oranına** uyarlamak,
birebir kopyalamak değil.

## 1. Referans envanteri

Kaynak sayfa: <https://www.apple.com/tr/os/ipados/>

| Referans | Nereden | Bu projede karşılığı |
| --- | --- | --- |
| Liquid Glass ana ekran, “Clear” widget modu | `references/ipados-27/ipados-26-home-screen-springboard-icons--*.png` | Widget'ların renkli-cam hâli, dock'un ince kenar çizgisi, simge etiketleri |
| Denetim Merkezi ızgarası | `references/ipados-27/ipados-26-control-center-liquid-glass-sc-*.jpg` | Bağlantı kümesi (4 daire), şimdi çalan kartı, dikey parlaklık/ses hapları, yuvarlak geçişler |
| Pencereli uygulamalar / Stage Manager | `references/ipados-27/ipados-26-windowed-apps-stage-manager-tr-*.jpg|png` | Trafik ışıkları, 20px pencere köşesi, 40px dokulu cam çubuk, altta geniş dock |
| Siri AI, Görsel Zekâ, Apple Intelligence bölümleri | Sayfa metni (chunk 0–2) | Siri paneli, kenar ışıması, “Ekranımda ne var?” |
| Cam ayar çubuğu, daha net simgeler | “OS iyileştirmeleri” bölümü | Denetim Merkezi'ndeki cam ton kaydırıcısı, simge parlaklık katmanı |

Referans görselleri telif nedeniyle yalnızca `design/references/` altında, kod içinde
kullanılmadan tutulur; arayüzde hiçbir Apple görseli yoktur.

## 2. Ölçek

Tüm arayüz `vmin/vw/vh` karışımı akışkan birimlerle kurulur; sabit bir çözünürlüğe
kilitlenmez.

| Jeton | Değer | Not |
| --- | --- | --- |
| `--icon` | `clamp(50px, min(7.4vw, 9.2vh), 86px)` | 11" iPad yatayda ≈ 77 px (iPad'in 76 pt simgesine denk) |
| `--gap` | `clamp(10px, 2.3vmin, 28px)` | Sütun aralığı; satır aralığı `.42 ×` |
| `--cell` | `icon + label + 12px` | Izgara satır yüksekliği |
| `--r-icon` | `22.4%` | Sürekli köşe oranı (squircle yaklaşımı) |
| `--r-widget` | `clamp(18px, 2.4vmin, 28px)` | Widget köşesi |
| Izgara | 6 sütun × 4 satır (yatay), 5 sütun (dikey iPad), 4 sütun (telefon) | Widget'lar 2×2 / 4×2 / 4×4 yer kaplar |
| Durum çubuğu | `clamp(28px, 4.4vmin, 44px)` | Solda saat + tarih, sağda Wi-Fi, pil, Siri küresi |

## 3. Liquid Glass malzeme reçetesi

```css
/* gövde */
background: linear-gradient(178deg, rgba(255,255,255,.17), rgba(255,255,255,.055) 46%, rgba(255,255,255,.09));
backdrop-filter: blur(34px) saturate(175%) brightness(1.06);
box-shadow: inset 0 1px 0 rgba(255,255,255,.42),   /* üst kenar ışığı  */
            inset 0 -1px 1px rgba(0,0,0,.16),      /* alt gölge       */
            0 14px 40px rgba(0,0,0,.30);           /* ortam gölgesi   */

/* speküler halka — 1px konik gradyan, mask ile sadece kenarda kalır */
background: conic-gradient(from 205deg, rgba(255,255,255,.62), rgba(255,255,255,.06) 22%,
                           rgba(255,255,255,.34) 46%, rgba(255,255,255,.03) 68%,
                           rgba(255,255,255,.5));

/* renk tonu (iPadOS 27 ayar çubuğu) */
opacity: calc(var(--gt) * .30); mix-blend-mode: soft-light;
```

- `--gt` (0…1) camın **tek** kişiselleştirme ekseni: 0 = ultra şeffaf, 1 = tamamen renkli.
- Duvar kağıdı katmanı `#wallpaper`, arayüz `#screen`'in arkasında durur; cam örneklemesi
  bu yüzden gerçek duvar kağıdını görür. (Ekran parlaklığı `filter` ile değil, siyah bir
  katmanın opaklığıyla yapılır — `filter` ata, `backdrop-filter`'ı öldürür.)
- Ağır efektler kapatılabilir: `body.reduced-glass` bulanıklığı 16 px'e indirir,
  `body.ultra-clear` tonu sıfırlar.

## 4. Tipografi

- Tek aile: **Inter** (değişken, `fvar/gvar` doğrulandı) — SF Pro'ya en yakın açık lisanslı eş.
- Saat: ağırlık 600, `letter-spacing: -.045em`, tabular sayılar.
- Widget başlıkları: 650, `.02em`, büyük harf.
- Gövde: 450–560 arası; sistem etiketleri 520.
- Tüm boyutlar `clamp()` ile `vmin`'e bağlı; 12 px'in altına inen yalnızca yardımcı metin var.

## 5. Hareket

| Ad | Eğri | Süre |
| --- | --- | --- |
| Açılma / katman | `cubic-bezier(.32,.72,0,1)` | 340–500 ms |
| Yay (pencere, düğme) | `cubic-bezier(.2,1.3,.36,1)` | 220–450 ms |
| Titreme modu | `rotate ±1.6deg`, alternatif | 280–360 ms, gecikmeli |
| Siri kenar ışıması | `glow-breathe` + konik küre dönüşü | 3.4 s / 6 s |

`prefers-reduced-motion` ve **Ayarlar → Hareket: Sakin** tüm animasyonları kısar.

## 6. Bileşen spesifikasyonları

| Bileşen | Kural |
| --- | --- |
| Simge | 22.4% köşe, gradyan plaka, beyaz glif, üstte %30 beyaz parlaklık, ortam gölgesi |
| Dock | Yatay cam hap, `--gt: .18`, 10 uygulama + ayraç + Arşiv düğmesi |
| Widget | Cam + renkli arka plan katmanı; hava durumu koşuluna göre 6 gradyan |
| Denetim Merkezi | 4 sütun + 2 dikey hap; bağlantı kümesi 2×2 daire; geçişler 4×2 |
| Pencere | 20 px köşe, 44 px cam çubuk, trafik ışıkları 12 px, odak dışı pencerede gri |
| Siri | Alt cam panel, konik küre, kenar ışıması, balonlar 16 px köşe |
| Bildirim | Açık/koyu cam kart, uygulama simgesi 30 px, 460 px genişlik sınırı |

## 7. İkon brief'i (`design/icon-concepts/genpad-wordmark.png`)

Gen TV OS'un `c-wordmark.png` konseptinin devamı: koyu deniz mavisi → gece siyahı
gradyan zemin, ortada küçük harf **“genpad”**, buzlu cam tüplerden harfler, üst-sol
kenarda speküler beyaz çizgi, alt-sağ kenarda hafif sıcak kromatik sapma, geniş boşluk.
Tek fark: `tv` → `pad`. 1024 × 1024, PWA ve APK simgesi olarak kullanılır.
