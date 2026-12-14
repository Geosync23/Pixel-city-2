package com.maplebay.game;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

/** Maple Bay: the single-file web build (assets/index.html) in a full-screen WebView. Saves are the page's localStorage, kept in the app's data. */
public class MainActivity extends Activity {
    private WebView web;
    private long backAt;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);                    // localStorage = the save games
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);    // music and ambience start without a tap
        s.setTextZoom(100);                              // the phone's font size setting must not stretch the game's panels
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setAllowFileAccess(true);                      // the game is a file inside the app
        s.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {       // nothing in the game leaves the app
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !url.startsWith("file:///android_asset/"); }
        });
        web.setWebChromeClient(new WebChromeClient());
        setContentView(web);
        if (saved == null) web.loadUrl("file:///android_asset/index.html"); else web.restoreState(saved);
        immersive();
    }

    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean has) { super.onWindowFocusChanged(has); if (has) immersive(); }
    @Override protected void onPause() { web.onPause(); web.pauseTimers(); super.onPause(); }          // the game stops (and goes quiet) in the background
    @Override protected void onResume() { super.onResume(); web.resumeTimers(); web.onResume(); immersive(); }
    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    /** Back: first to the game as Escape (closes a panel); twice within two seconds leaves the app. */
    @Override public void onBackPressed() {
        long now = System.currentTimeMillis();
        if (now - backAt < 2000) { finish(); return; }
        backAt = now;
        web.evaluateJavascript("(function(){var o={key:'Escape',code:'Escape',keyCode:27,which:27,bubbles:true};window.dispatchEvent(new KeyboardEvent('keydown',o));window.dispatchEvent(new KeyboardEvent('keyup',o));})()", null);
        Toast.makeText(this, "Press back again to leave Maple Bay", Toast.LENGTH_SHORT).show();
    }
}
