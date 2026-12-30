package tv.gen.os.pad

import android.app.Application

/**
 * Gen Pad OS 27 — application entry point for the tablet product.
 *
 * The TV build boots the whole Gen OS Core (glass engines, services, pairing server) from
 * `GenApp`. The tablet shell draws its window with the WebView layer in `tablet/`, so it
 * deliberately keeps start-up empty: the core stays available in the APK for the screens
 * that want it, but nothing has to wake up before the first frame is on screen.
 */
class PadApp : Application()
