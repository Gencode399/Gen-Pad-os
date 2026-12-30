# `pad` ürün çeşidi — tablet kabuğu

Bu klasör, Gen TV OS'in Android iskeletini **tablet** ürününe bağlar.

```
app/src/pad/
  AndroidManifest.xml                 HOME + LAUNCHER niyetleri, tam ekran pencere
  java/tv/gen/os/pad/PadApp.kt        boş Application (TV çekirdeği açılışta uyanmaz)
  java/tv/gen/os/pad/PadShellActivity.kt  WebView kabuğu, immersive, Back davranışı
  res/drawable-nodpi/genpad_icon.png  launcher simgesi (AI ile üretilen cam wordmark)
```

## Nasıl paketleniyor?

`app/build.gradle.kts` içindeki `pad` çeşidi, depodaki `tablet/` klasörünü doğrudan
varlık (asset) olarak ekler — kopya yok, tek kaynak var:

```kotlin
create("pad") { dimension = "device"; applicationId = "pad.gen.os" }
sourceSets { getByName("pad") { assets.srcDir(rootProject.file("tablet")) } }
```

Böylece `tablet/index.html` cihazda `file:///android_asset/index.html` olur.

## Derleme

```sh
./gradlew :app:assemblePadDebug
adb install -r app/build/outputs/apk/pad/debug/app-pad-debug.apk
```

Kurulduktan sonra **Ayarlar → Uygulamalar → Varsayılan uygulamalar → Ana ekran** yolundan
Gen Pad OS seçilir. APK, `pad.gen.os` paket adıyla kurulur; TV (`tv.gen.os`) ve telefon
(`tv.gen.os.phone`) ürünlerinin yerini almaz.

Sürüm imzalama TV ile aynıdır (`GEN_KEYSTORE*`), çünkü aynı depo ve aynı çekirdek
kullanılır; yeni bir paket adı olduğu için imza çakışması olmaz.

## Notlar ve sınırlar

- Bu kabuk **bu ortamda derlenmedi** (imajda JDK/Android SDK yok). Kaynak ve manifest
  Android 9+ için yazıldı; `configChanges="@integer/kept_changes"` ve tema TV ürününden
  geliyor.
- WebView'de `localStorage` açık: kilit ekranı/duvar kağıdı/yerleşim seçimleri cihazda
  kalır. Ağ erişimi yok; kabuk tamamen yerel dosyadan çalışır.
- Gerçek sistem uygulamalarını başlatmak, Wi-Fi/Bluetooth denetimi gibi işler WebView'den
  yapılamaz. Bunlar için `core/Os.kt` ve `home/Apps.kt` içindeki mevcut köprüler
  kullanılabilir: `PadShellActivity`'e bir `JavascriptInterface` eklenip
  `GenOS.APPS` çağrıları Android `Intent`'lerine bağlanabilir (yol haritası).
- TV ve telefon ürünleri etkilenmez; CI yalnızca `assembleTvDebug` / `assemblePhoneDebug`
  çalıştırır.
