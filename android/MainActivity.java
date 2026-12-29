package jp.tkwebse.quickquiz;

import android.app.Activity;
import android.os.Bundle;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.webkit.*;
import android.widget.FrameLayout;

public final class MainActivity extends Activity {
    private WebView web;
    private SQLiteDatabase db;

    public final class Scores {
        @JavascriptInterface public String read(String quiz) {
            StringBuilder rows = new StringBuilder("[");
            try (Cursor c = db.rawQuery("SELECT result FROM scores WHERE quiz=? ORDER BY id DESC", new String[]{quiz})) {
                while (c.moveToNext()) {
                    if (rows.length() > 1) rows.append(',');
                    rows.append(c.getString(0));
                }
            }
            return rows.append(']').toString();
        }

        @JavascriptInterface public boolean save(String quiz, String result) {
            try {
                db.execSQL("INSERT INTO scores(quiz,result) VALUES(?,?)", new Object[]{quiz,result});
                return true;
            } catch (android.database.SQLException ex) {
                return false;
            }
        }
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        db = openOrCreateDatabase("quiz.db", MODE_PRIVATE, null);
        db.execSQL("CREATE TABLE IF NOT EXISTS scores(id INTEGER PRIMARY KEY,quiz TEXT NOT NULL,result TEXT NOT NULL)");
        FrameLayout frame = new FrameLayout(this);
        frame.setFitsSystemWindows(true);
        web = new WebView(this);
        frame.addView(web);
        setContentView(frame);
        WebSettings settings = web.getSettings();
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Scores(), "AndroidScores");
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("typeof quizBack === 'function' && quizBack()", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    @Override protected void onDestroy() {
        web.destroy();
        db.close();
        super.onDestroy();
    }
}
