package tv.gen.os.pad

import android.annotation.SuppressLint
import android.os.Bundle
import android.view.View
import android.view.WindowManager
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.app.Activity

/**
 * Gen Pad OS 27 — the tablet home screen.
 *
 * Everything the user sees (lock screen, springboard, Control Center, Siri AI, windowed
 * apps) is the shell in `tablet/`, packaged as `assets/index.html`. This activity gives
 * that shell the things a home screen needs from Android:
 *
 *  - full screen, edge to edge, system bars hidden (the shell draws its own status bar);
 *  - landscape or portrait, whatever the tablet is held in;
 *  - a HOME intent filter, so it can be chosen as the launcher;
 *  - Back returns to the home screen instead of leaving the launcher (a HOME app must
 *    never fall out to an empty screen);
 *  - no address bar, no navigation gestures, no scrollbars.
 *
 * Nothing here reaches the network. The shell is a local file; its state is kept in
 * localStorage, which `domStorageEnabled` enables for the file origin.
 */
class PadShellActivity : Activity() {

    private lateinit var shell: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)

        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        window.setBackgroundDrawableResource(android.R.color.black)

        shell = WebView(this)
        shell.setBackgroundColor(0xFF05070E.toInt())
        shell.isVerticalScrollBarEnabled = false
        shell.isHorizontalScrollBarEnabled = false
        shell.overScrollMode = View.OVER_SCROLL_NEVER
        shell.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = true
            allowContentAccess = false
            mediaPlaybackRequiresUserGesture = true
            cacheMode = WebSettings.LOAD_DEFAULT
            textZoom = 100
        }
        shell.webViewClient = WebViewClient()
        setContentView(shell)

        if (state == null) shell.loadUrl(SHELL)
        immersive()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        // Coming back from another app must not leave the tablet with system bars on screen.
        if (hasFocus) immersive()
    }

    @Suppress("DEPRECATION", "OVERRIDE_DEPRECATION")
    @Deprecated("A home screen handles Back itself; the platform call still arrives on tablets.")
    override fun onBackPressed() {
        // Close windows and overlays first, then simply stay on the home screen.
        shell.evaluateJavascript("window.GenOS ? window.GenOS.goHome() : 0", null)
    }

    private fun immersive() {
        window.decorView.systemUiVisibility = (
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_FULLSCREEN
                or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            )
    }

    private companion object {
        const val SHELL = "file:///android_asset/index.html"
    }
}
