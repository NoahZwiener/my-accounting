package com.noah.tiequanzhangben;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private WebView webView;
    private ValueCallback<Uri[]> fileCallback;
    private static final int REQ_FILE = 1001;
    private static final String ASSET_PREFIX = "file:///android_asset/";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Window w = getWindow();
        w.setStatusBarColor(Color.parseColor("#f6e8cf"));
        w.setNavigationBarColor(Color.parseColor("#f5f0e6"));
        w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);

        webView = new WebView(this);
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        // Disable direct access to arbitrary device files while still serving android_asset.
        s.setAllowFileAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        // Kept enabled on file:// origin so bundled SPA preserves existing localStorage on
        // upgrade while fetching HTTPS live FX rates and user-configured OpenAI-compatible APIs.
        s.setAllowUniversalAccessFromFileURLs(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setBuiltInZoomControls(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                String url = uri != null ? uri.toString() : "";
                return !url.startsWith(ASSET_PREFIX);
            }

            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return url == null || !url.startsWith(ASSET_PREFIX);
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri != null && "file".equalsIgnoreCase(uri.getScheme())) {
                    String url = uri.toString();
                    if (!url.startsWith(ASSET_PREFIX)) {
                        return new WebResourceResponse(
                                "text/plain", "UTF-8", 403, "Forbidden",
                                null, new ByteArrayInputStream(new byte[0]));
                    }
                }
                return super.shouldInterceptRequest(view, request);
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                intent.putExtra(Intent.EXTRA_MIME_TYPES,
                        new String[]{"application/json", "text/csv", "text/plain", "*/*"});
                try {
                    startActivityForResult(intent, REQ_FILE);
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }
        });
        NotifyReceiver.ensureChannel(this);
        webView.addJavascriptInterface(new Bridge(), "Android");
        setContentView(webView);
        webView.loadUrl(ASSET_PREFIX + "index.html");
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_FILE && fileCallback != null) {
            Uri[] result = null;
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                result = new Uri[]{data.getData()};
            }
            fileCallback.onReceiveValue(result);
            fileCallback = null;
        }
    }

    @Override
    public void onBackPressed() {
        // JS maintains the page stack / sheet state and the double-press-to-exit
        // prompt; it returns 'handled' when it consumed the back press.
        webView.evaluateJavascript(
                "(window.__onBack?window.__onBack():'exit')",
                value -> {
                    if (value == null || value.contains("exit")) {
                        finish();
                    }
                });
    }

    public class Bridge {
        @JavascriptInterface
        public void notifyNow(final int id, final String title, final String body) {
            runOnUiThread(() -> NotifyReceiver.show(MainActivity.this, id, title, body));
        }

        @JavascriptInterface
        public void scheduleReminder(final int id, final String title,
                                     final String body, final long triggerAtMillis) {
            ReminderStore.schedule(MainActivity.this, id, title, body, triggerAtMillis);
        }

        @JavascriptInterface
        public void cancelReminder(final int id) {
            ReminderStore.cancel(MainActivity.this, id);
        }

        @JavascriptInterface
        public boolean hasNotifyPermission() {
            if (Build.VERSION.SDK_INT < 33) return true;
            return checkSelfPermission("android.permission.POST_NOTIFICATIONS")
                    == PackageManager.PERMISSION_GRANTED;
        }

        @JavascriptInterface
        public void requestNotifyPermission() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33
                        && checkSelfPermission("android.permission.POST_NOTIFICATIONS")
                                != PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(
                            new String[]{"android.permission.POST_NOTIFICATIONS"}, 1002);
                }
            });
        }

        @JavascriptInterface
        public void openUrl(final String url) {
            if (url == null || !(url.startsWith("https://") || url.startsWith("http://"))) return;
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "无法打开链接", Toast.LENGTH_LONG).show();
                }
            });
        }

        @JavascriptInterface
        public void saveFile(final String name, final String content, final String mime) {
            final String stripped = new File(name == null ? "" : name).getName();
            final String safeName = (stripped.isEmpty() || ".".equals(stripped) || "..".equals(stripped))
                    ? "export.txt" : stripped;
            final String safeContent = content == null ? "" : content;
            final String safeMime = (mime == null || mime.isEmpty()) ? "application/octet-stream" : mime;
            new Thread(() -> {
                try {
                    byte[] bytes = safeContent.getBytes(StandardCharsets.UTF_8);
                    if (Build.VERSION.SDK_INT >= 29) {
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                        cv.put(MediaStore.Downloads.MIME_TYPE, safeMime);
                        cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                        Uri uri = getContentResolver().insert(
                                MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                        if (uri == null) throw new Exception("无法创建文件");
                        try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                            if (os == null) throw new Exception("无法写入文件");
                            os.write(bytes);
                        }
                    } else {
                        File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                        if (dir != null && !dir.exists()) dir.mkdirs();
                        File f = new File(dir, safeName);
                        try (FileOutputStream fos = new FileOutputStream(f)) {
                            fos.write(bytes);
                        }
                    }
                    runOnUiThread(() -> Toast.makeText(MainActivity.this,
                            "已保存到下载目录：" + safeName, Toast.LENGTH_LONG).show());
                } catch (Exception e) {
                    final String msg = e.getMessage();
                    runOnUiThread(() -> Toast.makeText(MainActivity.this,
                            "保存失败：" + msg, Toast.LENGTH_LONG).show());
                }
            }).start();
        }
    }
}
