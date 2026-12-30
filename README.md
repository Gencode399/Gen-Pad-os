# Gen Pad OS 27

iPadOS 27 görünümünde, **dokunmatik tablet** için Liquid Glass işletim sistemi.
Gen TV OS launcher'ının tüm kod tabanı bu depoda; tablet arayüzü onun üzerine kuruldu.

<p align="center">
  <img src="tablet/assets/img/genpad.png" width="240" alt="Gen Pad OS 27 ikonu — cam harflerle genpad">
</p>

---

## Ne var?

| | |
| --- | --- |
| **Kilit ekranı** | Cam saat, canlı widget'lar, bildirim yığını, Siri / Görsel Zekâ düğmeleri |
| **Ana ekran** | 6 sütun simge ızgarası, 2 sayfa, 11 widget, sürükle-bırak düzenleme, titreme modu |
| **Dock** | Liquid Glass dock + Uygulama Arşivi girişi |
| **Denetim Merkezi** | Bağlantı kümesi, şimdi çalan, dikey parlaklık/ses, 8 geçiş, **iPadOS 27 cam ton kaydırıcısı** |
| **Siri AI** | Ekran kenarı ışıması, günlük dilde sohbet, uygulama eylemleri, 20+ yerel niyet |
| **Pencereli uygulamalar** | Trafik ışıkları, sürükle, boyutlandır, tam ekran, Dock'a küçült, Exposé (⌘Tab) |
| **Arama / Arşiv** | Spotlight (uygulama + eylem), kategori bazlı Uygulama Arşivi |
| **29 uygulama** | Ayarlar, Notlar, Dosyalar, Hesap Makinesi, Hava Durumu, Fotoğraflar, Müzik, Saat, Takvim, Terminal, Gen Store, Gen Cinema, Serbest Form (gerçek tuval), Haritalar, Sağlık, Tarayıcı… |
| **Kişiselleştirme** | 12 duvar kağıdı (kilit/ana ekran ayrı), cam tonu, tema, hareket, etiketler, dock |

Her şey çevrimdışı çalışır. Sunucu, hesap, izleme yok; seçimler `localStorage`'da.

## Hemen çalıştır

```sh
cd gen-pad-os
python3 -m http.server 8080 --bind 0.0.0.0 --directory tablet
# tablet veya tarayıcıda: http://<bilgisayarın-ip>:8080
```

Tablete kurmak için:

- **iPad (Safari):** Paylaş → *Ana Ekrana Ekle* → tam ekran, adres çubuğu yok.
- **Android tablet (Chrome):** Menü → *Uygulamayı yükle* → bağımsız PWA.
- **APK olarak:** `pad` ürün çeşidi WebView kabuğunu paketler (aşağıya bakın).

## Hareketler

| Hareket | Sonuç |
| --- | --- |
| Kilit ekranında yukarı kaydır / dokun | Kilidi aç |
| Ana ekranda aşağı kaydır | Spotlight |
| Ekranın sağ üstünden aşağı | Denetim Merkezi |
| Ekranın sol üstünden aşağı | Bildirim Merkezi |
| Alt göstergeye dokun | Ana ekran |
| Alt göstergede yukarı kaydır | Exposé (açık pencereler) |
| Alt göstergede uzun bas | Kilitle |
| Ana ekranda yatay kaydır | Sayfa değiştir |
| Simgeye uzun bas | Titreme modu: sürükle, “−” ile gizle |
| Simgeye çift tık (masaüstü) | Duvar kağıdı alanında: kilitle |

Klavye: `⌘Space` arama · `⌘K` Denetim Merkezi · `⌘Tab` pencere değiştir · `⌘W` pencere kapat · `⌘Q` tümü · `⌘L` kilitle · `F3`/`⌘↑` Exposé.

## Depo yapısı

```
tablet/                  ← Gen Pad OS 27 arayüzü (bu ürün)
  index.html             kilit ekranı, ana ekran, katmanlar
  css/shell.css          tasarım jetonları, Liquid Glass malzemesi, ızgara, dock, widget'lar
  css/overlays.css       Denetim Merkezi, Spotlight, Arşiv, Siri, pencere kromu
  css/apps.css           uygulama iç yüzeyleri
  js/icons.js            30 simge, hepsi vektör (üçüncü taraf görsel yok)
  js/core.js             durum, uygulama kataloğu, katman yönetimi, toast/banner/sheet
  js/widgets.js          widget'lar + hava durumu ve şimdi çalan verisi
  js/springboard.js      sayfalar, ızgara, dock, sürükle-bırak, titreme modu
  js/windows.js          pencereli uygulamalar, trafik ışıkları, Exposé
  js/apps.js             29 uygulama
  js/controlcenter.js    Denetim Merkezi + Bildirim Merkezi
  js/search.js           Spotlight + Uygulama Arşivi
  js/siri.js             Siri AI paneli ve niyet motoru
  js/main.js             açılış, kilit, hareketler
  assets/                duvar kağıtları (Gen koleksiyonu), Inter, ikon

design/
  icon-concepts/         genpad.png (AI ile üretilen cam wordmark) + Gen TV konseptleri
  references/ipados-27/  iPadOS 26/27 arayüz referans görselleri
  SPEC-ipados-27.md      ölçüler, malzeme reçetesi, bileşen spesifikasyonu
  wallpapers/            duvar kağıdı kaynakları

app/ native/ tools/ film/ third_party/   ← Gen TV OS kod tabanının tamamı (aşağıya bakın)
```

## Gen TV OS kod tabanı

Bu depo, `Gencode399/Gen-Tv-os-Lahuncher-` deposunun **tüm kaynaklarını** içerir:
Kotlin/Java arayüz ve sistem servisleri, Rust çekirdek (`native/rust`), C++ cam motoru
(`native/cpp`), AIDL Projectivy köprüsü, Python araçları, 81 dillik çeviri tabloları,
duvar kağıtları ve film varlıkları.

Tablet ürünü bu birikimin üzerine iki şekilde oturuyor:

1. **Görsel katman** (`tablet/`) — Liquid Glass'ın piksel davranışını, cam ton
   kaydırıcısını, Siri AI panelini ve pencereli uygulamaları en yüksek sadakatle
   gösterebilen katman. Tarayıcıda, iPad'de ve Android'de aynı çalışır.
2. **`pad` ürün çeşidi** (Android) — aynı APK iskeleti, aynı imzalama ve aynı
   çekirdek; WebView tam ekran bir HOME launcher olarak `tablet/` katmanını yükler.
   Bkz. `app/src/pad/README.md`. Gen TV OS'in TV ve telefon ürünleri etkilenmez;
   CI yalnızca `tv` ve `phone` çeşitlerini derler.

## iPadOS 27 sayfasındaki yeniliklerin karşılığı

| Apple'ın duyurduğu | Bu depoda |
| --- | --- |
| Yeni Siri AI, günlük dilde sohbet | `js/siri.js` — niyet motoru, kenar ışıması, sohbet geçmişi, eylem kartları |
| Siri uygulaması, sohbetleri tek yerde toplama | Siri paneli + Spotlight'tan “Siri AI'ya sor” |
| Görsel Zekâ (ekranı tarayıp soru sorma) | “Ekranımda ne var?” niyeti; açık pencereleri raporlar |
| Uygulamalarda Apple Intelligence | Notlar'da özetleme, Hava/Takvim bağlamı, Siri önerileri widget'ı |
| Liquid Glass iyileştirmeleri: homojen kırılma, kontrast | `css/shell.css` malzeme katmanı: konik speküler halka + `soft-light` ton + doygunluk |
| **Ultra şeffaftan tamamen renkliye cam ayar çubuğu** | Denetim Merkezi'ndeki cam ton kaydırıcısı ve Ayarlar → Liquid Glass |
| Daha net, ayrıntılı uygulama simgeleri | `js/icons.js`: gradyan plaka + parlak glif + üst parlaklık |
| Pencereli uygulamalar / trafik ışıkları | `js/windows.js`, Exposé, serbest boyutlandırma |
| Performans iyileştirmeleri | Tek dosya başına bağımsız modül, sanal liste yok, animasyonlar GPU dostu |

## Sınırlar

- Tarayıcı güvenliği: gerçek sistem uygulamalarını başlatmak, kamera/mikrofon,
  gerçek Wi-Fi/Bluetooth denetimi mümkün değil. Denetimler arayüz durumunu yönetir.
- Gerçek Siri/Apple Intelligence yok; niyet motoru yerel ve kural tabanlı.
- İkon, duvar kağıdı ve tipografi dışında hiçbir Apple varlığı kopyalanmadı.
- `pad` Android çeşidi bu ortamda derlenmedi (imajda JDK/Android SDK yok); kaynak
  ve manifest hazır, `./gradlew :app:assemblePadDebug` ile denenebilir.

## Lisans ve markalar

Apple, iPadOS, Siri, Liquid Glass ve ilgili adlar Apple Inc.'in ticari markalarıdır.
Bu proje Apple ile bağlantılı değildir, bir arayüz çalışmasıdır. Inter (SIL OFL 1.1),
Phosphor Icons esin kaynağı (MIT), Gen TV OS kendi lisansı. Duvar kağıtları bu proje
için AI ile üretildi; referans görseller yalnızca tasarım incelemesi amacıyla
`design/references/` altında tutulur.
