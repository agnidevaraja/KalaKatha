package com.kalakatha.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.app.DownloadManager
import android.content.ActivityNotFoundException
import android.content.BroadcastReceiver
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.graphics.Color
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.os.Message
import android.print.PrintAttributes
import android.print.PrintManager
import android.provider.MediaStore
import android.util.Base64
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.MimeTypeMap
import android.webkit.RenderProcessGoneDetail
import android.webkit.URLUtil
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.browser.customtabs.CustomTabColorSchemeParams
import androidx.browser.customtabs.CustomTabsIntent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color as ComposeColor
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.core.util.Consumer
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsControllerCompat
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

class MainActivity : ComponentActivity() {
    companion object {
        private const val APP_HOME_URL = "https://kalaa-kathaa.vercel.app/"
        private const val JS_BRIDGE_NAME = "KalaKathaAndroid"
        private const val BRIDGE_VERSION = 4
        private const val OAUTH_CALLBACK_SCHEME = "kalakatha"
        private const val OAUTH_CALLBACK_HOST = "oauth-callback"
        private const val MAX_BASE64_PAYLOAD_CHARS = 35_000_000 // ~25 MB decoded ceiling

        private val RELEASE_INTERNAL_HOSTS = setOf(
            "kalaa-kathaa.vercel.app",
        )

        private val DEBUG_INTERNAL_HOSTS = setOf(
            "localhost",
            "127.0.0.1",
        )

        private val ALLOWED_EXPORT_MIME_BY_EXT = mapOf(
            "png" to "image/png",
            "jpg" to "image/jpeg",
            "jpeg" to "image/jpeg",
            "webp" to "image/webp",
            "pdf" to "application/pdf",
            "csv" to "text/csv",
            "txt" to "text/plain",
            "json" to "application/json",
            "doc" to "application/msword",
            "md" to "text/markdown",
        )

        private val PREFERRED_BROWSER_PACKAGES = listOf(
            "com.android.chrome",
            "com.chrome.beta",
            "com.chrome.dev",
            "com.sec.android.app.sbrowser",
            "com.brave.browser",
            "com.microsoft.emmx",
            "org.mozilla.firefox",
            "com.opera.browser",
        )
    }

    private var primaryWebView: WebView? = null
    private var isPageLoaded: Boolean = false
    private var isWebAuthListenerReady: Boolean = false
    private var pendingOAuthCallbackUri: String? = null
    private var pendingLegacyStorageAction: (() -> Unit)? = null
    private var fileChooserCallback: ValueCallback<Array<Uri>>? = null
    private var isDarkChromeState = mutableStateOf(false)
    private var hasLoadErrorState = mutableStateOf(false)
    private var loadErrorMessageState = mutableStateOf("Could not reach KalāKathā. Check your internet connection and try again.")
    private var webViewReloadKeyState = mutableIntStateOf(0)

    private val trackedDownloads = ConcurrentHashMap<Long, String>()
    private val ioExecutor: ExecutorService = Executors.newSingleThreadExecutor()
    private val mainHandler = Handler(Looper.getMainLooper())

    private val fileChooserLauncher =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            val callback = fileChooserCallback
            fileChooserCallback = null
            if (callback == null) return@registerForActivityResult
            if (result.resultCode != Activity.RESULT_OK || result.data == null) {
                callback.onReceiveValue(null)
                return@registerForActivityResult
            }
            val data = result.data
            val uris = mutableListOf<Uri>()
            val clipData = data?.clipData
            if (clipData != null) {
                for (i in 0 until clipData.itemCount) {
                    clipData.getItemAt(i)?.uri?.let { uris.add(it) }
                }
            } else {
                data?.data?.let { uris.add(it) }
            }
            callback.onReceiveValue(if (uris.isEmpty()) null else uris.toTypedArray())
        }

    private val requestWritePermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
            val action = pendingLegacyStorageAction
            pendingLegacyStorageAction = null
            if (granted) {
                action?.invoke()
            } else {
                showToast("Storage permission is required to save downloads on this Android version.")
            }
        }

    private val downloadCompleteReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != DownloadManager.ACTION_DOWNLOAD_COMPLETE) return
            val downloadId = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1L)
            if (downloadId <= 0L) return
            val fileName = trackedDownloads.remove(downloadId) ?: return
            val dm = getSystemService(Context.DOWNLOAD_SERVICE) as? DownloadManager
            if (dm != null) {
                try {
                    dm.query(DownloadManager.Query().setFilterById(downloadId)).use { cursor ->
                        if (cursor != null && cursor.moveToFirst()) {
                            val statusIndex = cursor.getColumnIndex(DownloadManager.COLUMN_STATUS)
                            if (statusIndex >= 0 && cursor.getInt(statusIndex) == DownloadManager.STATUS_FAILED) {
                                showToast("Download failed: $fileName")
                                return
                            }
                        } else {
                            return
                        }
                    }
                } catch (_: Exception) {
                    // Fall through to generic toast
                }
            }
            showToast("Saved to Downloads: $fileName")
        }
    }

    private val newIntentListener = Consumer<Intent> { newIntent ->
        setIntent(newIntent)
        handleIncomingIntent(newIntent)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        WindowCompat.setDecorFitsSystemWindows(window, false)
        applySystemBarsAppearance(isDark = false)

        ContextCompat.registerReceiver(
            this,
            downloadCompleteReceiver,
            IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE),
            ContextCompat.RECEIVER_EXPORTED,
        )
        addOnNewIntentListener(newIntentListener)
        handleIncomingIntent(intent)

        setContent {
            KalaKathaWebApp()
        }
    }

    override fun onResume() {
        super.onResume()
        applySystemBarsAppearance(isDarkChromeState.value)
        val currentWebView = primaryWebView
        val loadedUrl = currentWebView?.url
        if (currentWebView != null && !loadedUrl.isNullOrBlank() && isTrustedInternalUri(Uri.parse(loadedUrl))) {
            currentWebView.evaluateJavascript(
                "window.dispatchEvent(new CustomEvent('kalakatha:app-resumed'));",
                null,
            )
        }
    }

    override fun onDestroy() {
        fileChooserCallback?.onReceiveValue(null)
        fileChooserCallback = null
        removeOnNewIntentListener(newIntentListener)
        try {
            unregisterReceiver(downloadCompleteReceiver)
        } catch (_: IllegalArgumentException) {
            // Receiver was already unregistered or never registered
        }
        ioExecutor.shutdownNow()
        primaryWebView = null
        super.onDestroy()
    }

    private fun applySystemBarsAppearance(isDark: Boolean) {
        isDarkChromeState.value = isDark
        WindowInsetsControllerCompat(window, window.decorView).apply {
            isAppearanceLightStatusBars = !isDark
            isAppearanceLightNavigationBars = !isDark
        }
    }

    private fun handleIncomingIntent(incomingIntent: Intent?) {
        val dataUri = incomingIntent?.data ?: return
        if (
            dataUri.scheme.equals(OAUTH_CALLBACK_SCHEME, ignoreCase = true) &&
            dataUri.host.equals(OAUTH_CALLBACK_HOST, ignoreCase = true)
        ) {
            val rawUri = dataUri.toString()
            // Clear consumed intent data so configuration changes do not replay stale tokens
            incomingIntent.data = null
            deliverOAuthCallbackToWebView(rawUri)
        }
    }

    private fun deliverOAuthCallbackToWebView(rawUri: String) {
        runOnUiThread {
            val webView = primaryWebView
            val currentUrl = webView?.url
            if (
                webView == null ||
                !isPageLoaded ||
                currentUrl.isNullOrBlank() ||
                !isTrustedInternalUri(Uri.parse(currentUrl))
            ) {
                pendingOAuthCallbackUri = rawUri
                return@runOnUiThread
            }
            val quotedUri = JSONObject.quote(rawUri)
            val script = """
                (function() {
                  window.__pendingKalaKathaOAuthCallbackUri = $quotedUri;
                  if (typeof window.__handleKalaKathaOAuthCallback === 'function') {
                    window.__handleKalaKathaOAuthCallback($quotedUri);
                  }
                })();
            """.trimIndent()
            if (isWebAuthListenerReady) {
                pendingOAuthCallbackUri = null
            } else {
                // Keep queued until React explicitly confirms listener readiness after process death
                pendingOAuthCallbackUri = rawUri
            }
            webView.evaluateJavascript(script, null)
        }
    }

    private fun flushPendingOAuthCallbackIfReady() {
        val pending = pendingOAuthCallbackUri ?: return
        if (isPageLoaded && primaryWebView != null) {
            deliverOAuthCallbackToWebView(pending)
        }
    }

    private fun showToast(message: String) {
        runOnUiThread {
            Toast.makeText(this@MainActivity, message, Toast.LENGTH_SHORT).show()
        }
    }

    private fun isInternalHost(host: String?): Boolean {
        val normalized = host?.lowercase() ?: return false
        if (normalized in RELEASE_INTERNAL_HOSTS) return true
        return BuildConfig.DEBUG && normalized in DEBUG_INTERNAL_HOSTS
    }

    private fun isTrustedInternalUri(uri: Uri?): Boolean {
        if (uri == null) return false
        val scheme = uri.scheme?.lowercase() ?: return false
        val host = uri.host?.lowercase() ?: return false
        if (scheme == "https" && host in RELEASE_INTERNAL_HOSTS) {
            return true
        }
        return BuildConfig.DEBUG && (scheme == "https" || scheme == "http") && host in DEBUG_INTERNAL_HOSTS
    }

    private fun runIfTrustedWebViewOrigin(block: (WebView) -> Unit) {
        runOnUiThread {
            val webView = primaryWebView ?: return@runOnUiThread
            val currentUrl = webView.url ?: return@runOnUiThread
            if (isTrustedInternalUri(Uri.parse(currentUrl))) {
                block(webView)
            }
        }
    }

    private fun isDirectDownloadPath(uri: Uri): Boolean {
        val path = uri.path?.lowercase() ?: return false
        return path.endsWith(".pdf") ||
            path.endsWith(".apk") ||
            path.endsWith(".csv") ||
            path.endsWith(".json") ||
            path.endsWith(".doc") ||
            path.endsWith(".docx")
    }

    private fun isPublicStaticDownload(uri: Uri): Boolean {
        val path = uri.path?.lowercase() ?: return false
        return path.endsWith(".apk") || path.startsWith("/magazines/")
    }

    private fun sanitizeFileName(rawName: String?, fallbackName: String): String {
        val candidate = (rawName ?: "").trim()
            .substringAfterLast('/')
            .substringAfterLast('\\')
            .replace(Regex("[\\\\/:*?\"<>|]"), "_")
            .trim('.')
        return if (candidate.isNotBlank()) candidate else fallbackName
    }

    private fun resolveExternalBrowserPackage(): String? {
        val probeIntent = Intent(Intent.ACTION_VIEW, Uri.parse("https://accounts.google.com")).apply {
            addCategory(Intent.CATEGORY_BROWSABLE)
        }

        val defaultResolved = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            packageManager.resolveActivity(
                probeIntent,
                PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_DEFAULT_ONLY.toLong()),
            )
        } else {
            @Suppress("DEPRECATION")
            packageManager.resolveActivity(probeIntent, PackageManager.MATCH_DEFAULT_ONLY)
        }
        val defaultPkg = defaultResolved?.activityInfo?.packageName
        if (
            !defaultPkg.isNullOrBlank() &&
            defaultPkg != "android" &&
            defaultPkg != "com.android.fallback" &&
            defaultPkg != packageName
        ) {
            return defaultPkg
        }

        val candidates = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            packageManager.queryIntentActivities(
                probeIntent,
                PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_DEFAULT_ONLY.toLong()),
            )
        } else {
            @Suppress("DEPRECATION")
            packageManager.queryIntentActivities(probeIntent, PackageManager.MATCH_DEFAULT_ONLY)
        }
        val availablePackages = candidates
            .mapNotNull { it.activityInfo?.packageName }
            .filter { it.isNotBlank() && it != packageName }

        for (preferred in PREFERRED_BROWSER_PACKAGES) {
            if (preferred in availablePackages) {
                return preferred
            }
        }
        return availablePackages.firstOrNull()
    }

    private fun openInSystemBrowser(uri: Uri) {
        val scheme = uri.scheme?.lowercase()
        if (scheme != "https" && !(BuildConfig.DEBUG && scheme == "http")) return
        val browserPackage = resolveExternalBrowserPackage()
        if (!browserPackage.isNullOrBlank()) {
            try {
                val browserIntent = Intent(Intent.ACTION_VIEW, uri).apply {
                    addCategory(Intent.CATEGORY_BROWSABLE)
                    setPackage(browserPackage)
                }
                startActivity(browserIntent)
                return
            } catch (_: ActivityNotFoundException) {
                // Fall back to Custom Tabs or generic VIEW chooser
            }
        }
        openInCustomTab(uri)
    }

    private fun openInCustomTab(uri: Uri) {
        val scheme = uri.scheme?.lowercase()
        if (scheme != "https" && !(BuildConfig.DEBUG && scheme == "http")) {
            launchExternalUri(uri)
            return
        }
        try {
            val darkColors = CustomTabColorSchemeParams.Builder()
                .setToolbarColor(Color.parseColor("#0D0C0B"))
                .setNavigationBarColor(Color.parseColor("#0D0C0B"))
                .build()
            val lightColors = CustomTabColorSchemeParams.Builder()
                .setToolbarColor(Color.parseColor("#FAF6EE"))
                .setNavigationBarColor(Color.parseColor("#FAF6EE"))
                .build()
            val customTabsIntent = CustomTabsIntent.Builder()
                .setDefaultColorSchemeParams(lightColors)
                .setColorSchemeParams(CustomTabsIntent.COLOR_SCHEME_DARK, darkColors)
                .setShowTitle(true)
                .setUrlBarHidingEnabled(true)
                .build()
            customTabsIntent.launchUrl(this, uri)
        } catch (_: Exception) {
            launchExternalUri(uri)
        }
    }

    private fun launchExternalUri(uri: Uri) {
        try {
            val viewIntent = Intent(Intent.ACTION_VIEW, uri).apply {
                addCategory(Intent.CATEGORY_BROWSABLE)
            }
            startActivity(viewIntent)
        } catch (_: ActivityNotFoundException) {
            showToast("No app found on this device to open this link.")
        }
    }

    private fun handleIntentSchemeUrl(rawUrl: String): Boolean {
        return try {
            val parsed = Intent.parseUri(rawUrl, Intent.URI_INTENT_SCHEME)
            parsed.addCategory(Intent.CATEGORY_BROWSABLE)
            parsed.component = null
            parsed.selector = null
            parsed.clipData = null
            parsed.flags = 0

            val dataScheme = parsed.data?.scheme?.lowercase()
            if (dataScheme == "file" || dataScheme == "content") {
                return true
            }
            // Never invoke OAuth callback handlers in-process from WebView/popup intent URLs.
            if (
                dataScheme == OAUTH_CALLBACK_SCHEME &&
                parsed.data?.host.equals(OAUTH_CALLBACK_HOST, ignoreCase = true)
            ) {
                return true
            }
            val resolve = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                packageManager.resolveActivity(
                    parsed,
                    PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_DEFAULT_ONLY.toLong()),
                )
            } else {
                @Suppress("DEPRECATION")
                packageManager.resolveActivity(parsed, PackageManager.MATCH_DEFAULT_ONLY)
            }
            if (resolve != null) {
                startActivity(parsed)
                true
            } else {
                val fallbackUrl = parsed.getStringExtra("browser_fallback_url")
                if (!fallbackUrl.isNullOrBlank()) {
                    val fallbackUri = Uri.parse(fallbackUrl)
                    if (fallbackUri.scheme.equals("https", ignoreCase = true)) {
                        openInCustomTab(fallbackUri)
                    }
                }
                true
            }
        } catch (_: Exception) {
            false
        }
    }

    private fun runWithLegacyStoragePermission(action: () -> Unit) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            action()
            return
        }
        val granted = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.WRITE_EXTERNAL_STORAGE,
        ) == PackageManager.PERMISSION_GRANTED
        if (granted) {
            action()
        } else {
            pendingLegacyStorageAction = action
            requestWritePermissionLauncher.launch(Manifest.permission.WRITE_EXTERNAL_STORAGE)
        }
    }

    private fun enqueueHttpDownload(
        rawUrl: String,
        userAgent: String?,
        contentDisposition: String?,
        suggestedFileName: String?,
        mimeType: String?,
    ) {
        val absoluteUrl = if (rawUrl.startsWith("/")) {
            APP_HOME_URL.trimEnd('/') + rawUrl
        } else {
            rawUrl
        }
        val uri = Uri.parse(absoluteUrl)
        val scheme = uri.scheme?.lowercase()
        if (scheme != "https" && !(BuildConfig.DEBUG && scheme == "http")) {
            openInCustomTab(uri)
            return
        }

        runWithLegacyStoragePermission {
            try {
                val guessedName = URLUtil.guessFileName(absoluteUrl, contentDisposition, mimeType)
                val fileName = sanitizeFileName(
                    suggestedFileName?.takeIf { it.isNotBlank() } ?: guessedName,
                    "KalaKatha_Download",
                )
                val resolvedMime = mimeType?.takeIf { it.isNotBlank() }
                    ?: MimeTypeMap.getSingleton()
                        .getMimeTypeFromExtension(fileName.substringAfterLast('.', "").lowercase())
                    ?: "application/octet-stream"

                val dm = getSystemService(Context.DOWNLOAD_SERVICE) as? DownloadManager
                if (dm == null) {
                    openInCustomTab(uri)
                    return@runWithLegacyStoragePermission
                }

                val request = DownloadManager.Request(uri).apply {
                    setTitle(fileName)
                    setDescription("Downloading from KalāKathā")
                    setMimeType(resolvedMime)
                    setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    setAllowedOverMetered(true)
                    setAllowedOverRoaming(true)
                    setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName)

                    if (isTrustedInternalUri(uri) && !isPublicStaticDownload(uri)) {
                        val cookies = CookieManager.getInstance().getCookie(absoluteUrl)
                        if (!cookies.isNullOrBlank()) {
                            addRequestHeader("Cookie", cookies)
                        }
                    }
                    val ua = userAgent ?: primaryWebView?.settings?.userAgentString
                    if (!ua.isNullOrBlank()) {
                        addRequestHeader("User-Agent", ua)
                    }
                }

                val downloadId = dm.enqueue(request)
                trackedDownloads[downloadId] = fileName
                showToast("Downloading $fileName…")
            } catch (_: Exception) {
                openInCustomTab(uri)
            }
        }
    }

    private fun saveBase64ToDownloads(base64Input: String, rawFileName: String, rawMimeType: String) {
        val requestedMime = rawMimeType.substringBefore(';').trim().lowercase()
        val payload = if (base64Input.startsWith("data:", ignoreCase = true)) {
            base64Input.substringAfter("base64,", "")
        } else {
            base64Input
        }.trim()
        if (payload.isBlank()) {
            showToast("Unable to save empty file.")
            return
        }
        if (payload.length > MAX_BASE64_PAYLOAD_CHARS) {
            showToast("File is too large to export.")
            return
        }

        val defaultExt = ALLOWED_EXPORT_MIME_BY_EXT.entries
            .firstOrNull { it.value == requestedMime }?.key
        var safeName = sanitizeFileName(rawFileName, "KalaKatha_Export")
        if (!safeName.contains('.') && !defaultExt.isNullOrBlank()) {
            safeName = "$safeName.$defaultExt"
        }
        val finalExt = safeName.substringAfterLast('.', "").lowercase()
        val canonicalMime = ALLOWED_EXPORT_MIME_BY_EXT[finalExt]
        if (canonicalMime == null) {
            showToast("Unsupported file format for export.")
            return
        }

        runWithLegacyStoragePermission {
            ioExecutor.execute {
                try {
                    val bytes = Base64.decode(payload, Base64.DEFAULT)
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        val values = ContentValues().apply {
                            put(MediaStore.Downloads.DISPLAY_NAME, safeName)
                            put(MediaStore.Downloads.MIME_TYPE, canonicalMime)
                            put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                            put(MediaStore.Downloads.IS_PENDING, 1)
                        }
                        val resolver = contentResolver
                        val itemUri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                            ?: throw IllegalStateException("Could not create MediaStore entry")
                        resolver.openOutputStream(itemUri)?.use { out ->
                            out.write(bytes)
                            out.flush()
                        } ?: throw IllegalStateException("Could not open MediaStore stream")
                        values.clear()
                        values.put(MediaStore.Downloads.IS_PENDING, 0)
                        resolver.update(itemUri, values, null, null)
                    } else {
                        @Suppress("DEPRECATION")
                        val downloadsDir = Environment.getExternalStoragePublicDirectory(
                            Environment.DIRECTORY_DOWNLOADS,
                        )
                        if (!downloadsDir.exists()) {
                            downloadsDir.mkdirs()
                        }
                        var targetFile = File(downloadsDir, safeName)
                        if (targetFile.exists()) {
                            val base = safeName.substringBeforeLast('.', safeName)
                            val ext = safeName.substringAfterLast('.', "")
                            val suffix = System.currentTimeMillis()
                            safeName = if (ext.isNotBlank()) "${base}_$suffix.$ext" else "${base}_$suffix"
                            targetFile = File(downloadsDir, safeName)
                        }
                        FileOutputStream(targetFile).use { out ->
                            out.write(bytes)
                            out.flush()
                        }
                        MediaScannerConnection.scanFile(
                            applicationContext,
                            arrayOf(targetFile.absolutePath),
                            arrayOf(canonicalMime),
                            null,
                        )
                    }
                    showToast("Saved to Downloads: $safeName")
                } catch (_: Exception) {
                    showToast("Could not save $safeName to Downloads.")
                }
            }
        }
    }

    private fun handleDataUriDownload(dataUri: String, contentDisposition: String?, mimeType: String?) {
        val header = dataUri.substringAfter("data:", "").substringBefore(",", "")
        val headerMime = header.substringBefore(';').trim().takeIf { it.isNotBlank() }
        val resolvedMime = headerMime ?: mimeType ?: "application/octet-stream"
        val isBase64 = header.split(';').any { it.equals("base64", ignoreCase = true) }
        val rawBody = dataUri.substringAfter(",", "")
        val base64Payload = if (isBase64) {
            rawBody
        } else {
            Base64.encodeToString(Uri.decode(rawBody).toByteArray(Charsets.UTF_8), Base64.NO_WRAP)
        }
        val ext = ALLOWED_EXPORT_MIME_BY_EXT.entries
            .firstOrNull { it.value == resolvedMime.lowercase() }?.key ?: "txt"
        val guessed = URLUtil.guessFileName("data:export.$ext", contentDisposition, resolvedMime)
        saveBase64ToDownloads(base64Payload, guessed, resolvedMime)
    }

    private fun handleBlobUriDownload(
        blobUrl: String,
        contentDisposition: String?,
        mimeType: String?,
    ) {
        val guessed = URLUtil.guessFileName(blobUrl, contentDisposition, mimeType)
        val safeName = sanitizeFileName(guessed, "KalaKatha_Export")
        val resolvedMime = mimeType ?: "application/octet-stream"
        val quotedUrl = JSONObject.quote(blobUrl)
        val quotedName = JSONObject.quote(safeName)
        val quotedMime = JSONObject.quote(resolvedMime)
        val script = """
            (function() {
              fetch($quotedUrl)
                .then(function(r) { return r.blob(); })
                .then(function(blob) {
                  var reader = new FileReader();
                  reader.onloadend = function() {
                    if (window.$JS_BRIDGE_NAME && typeof reader.result === 'string') {
                      window.$JS_BRIDGE_NAME.saveBase64File(reader.result, $quotedName, blob.type || $quotedMime);
                    }
                  };
                  reader.readAsDataURL(blob);
                })
                .catch(function() {
                  if (window.$JS_BRIDGE_NAME && typeof window.$JS_BRIDGE_NAME.notifyExportError === 'function') {
                    window.$JS_BRIDGE_NAME.notifyExportError('Could not save this file. Please try again.');
                  }
                });
            })();
        """.trimIndent()
        runIfTrustedWebViewOrigin { webView ->
            webView.evaluateJavascript(script, null)
        }
    }

    private fun handleMainFrameUrl(url: String): Boolean {
        if (url.isBlank() || url.equals("about:blank", ignoreCase = true)) {
            return false
        }
        val uri = Uri.parse(url)
        val scheme = uri.scheme?.lowercase() ?: return false

        if (scheme == OAUTH_CALLBACK_SCHEME && uri.host.equals(OAUTH_CALLBACK_HOST, ignoreCase = true)) {
            deliverOAuthCallbackToWebView(url)
            return true
        }
        if (scheme == "intent") {
            return handleIntentSchemeUrl(url)
        }
        if (scheme != "http" && scheme != "https") {
            launchExternalUri(uri)
            return true
        }
        if (isDirectDownloadPath(uri)) {
            enqueueHttpDownload(url, null, null, null, null)
            return true
        }
        if (!isInternalHost(uri.host)) {
            openInCustomTab(uri)
            return true
        }
        return false
    }

    @SuppressLint("JavascriptInterface")
    private inner class KalaKathaJsBridge {
        @JavascriptInterface
        fun getBridgeVersion(): Int = BRIDGE_VERSION

        @JavascriptInterface
        fun getAppVersionCode(): Int = BuildConfig.VERSION_CODE

        @JavascriptInterface
        fun getAppVersionName(): String = BuildConfig.VERSION_NAME

        @JavascriptInterface
        fun notifyAuthListenerReady() {
            runIfTrustedWebViewOrigin {
                isWebAuthListenerReady = true
                flushPendingOAuthCallbackIfReady()
            }
        }

        @JavascriptInterface
        fun setSystemBarsAppearance(isDark: Boolean) {
            runIfTrustedWebViewOrigin {
                applySystemBarsAppearance(isDark)
            }
        }

        @JavascriptInterface
        fun notifyExportError(message: String?) {
            runIfTrustedWebViewOrigin {
                showToast((message ?: "Could not save this file.").take(160))
            }
        }

        @JavascriptInterface
        fun launchGoogleAuth(bridgeUrl: String) {
            val uri = Uri.parse(bridgeUrl)
            if (isTrustedInternalUri(uri) && uri.path == "/auth/mobile-google") {
                runIfTrustedWebViewOrigin {
                    openInSystemBrowser(uri)
                }
            }
        }

        @JavascriptInterface
        fun openExternalUrl(url: String) {
            val uri = Uri.parse(url)
            val scheme = uri.scheme?.lowercase()
            if (scheme == "https" || (BuildConfig.DEBUG && scheme == "http")) {
                runIfTrustedWebViewOrigin {
                    openInCustomTab(uri)
                }
            }
        }

        @JavascriptInterface
        fun downloadFile(url: String, suggestedFileName: String?, mimeType: String?) {
            runIfTrustedWebViewOrigin {
                val resolved = if (url.startsWith("/")) APP_HOME_URL.trimEnd('/') + url else url
                val parsed = Uri.parse(resolved)
                val scheme = parsed.scheme?.lowercase()
                if (scheme == "https" || (BuildConfig.DEBUG && scheme == "http")) {
                    enqueueHttpDownload(resolved, null, null, suggestedFileName, mimeType)
                }
            }
        }

        @JavascriptInterface
        fun saveBase64File(base64Data: String, fileName: String, mimeType: String) {
            runIfTrustedWebViewOrigin {
                saveBase64ToDownloads(base64Data, fileName, mimeType)
            }
        }

        @JavascriptInterface
        fun printCurrentPage(jobTitle: String?) {
            runIfTrustedWebViewOrigin { webView ->
                val printManager = getSystemService(Context.PRINT_SERVICE) as? PrintManager ?: return@runIfTrustedWebViewOrigin
                val cleanTitle = (jobTitle ?: "").trim().ifBlank { "KalaKatha Document" }
                val adapter = webView.createPrintDocumentAdapter(cleanTitle)
                val attrs = PrintAttributes.Builder()
                    .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                    .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                    .build()
                printManager.print(cleanTitle, adapter, attrs)
            }
        }

        @JavascriptInterface
        fun shareLink(title: String?, text: String?, url: String?) {
            runIfTrustedWebViewOrigin {
                val safeUrl = url?.trim()?.takeIf { candidate ->
                    val scheme = Uri.parse(candidate).scheme?.lowercase()
                    scheme == "https" || (BuildConfig.DEBUG && scheme == "http")
                }
                val parts = listOfNotNull(text?.takeIf { it.isNotBlank() }, safeUrl)
                val shareBody = parts.joinToString("\n").ifBlank { APP_HOME_URL }
                val sendIntent = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    if (!title.isNullOrBlank()) {
                        putExtra(Intent.EXTRA_SUBJECT, title.take(120))
                    }
                    putExtra(Intent.EXTRA_TEXT, shareBody.take(2000))
                }
                startActivity(Intent.createChooser(sendIntent, (title ?: "Share KalāKathā").take(80)))
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebViewSettings(targetWebView: WebView) {
        val cookieManager = CookieManager.getInstance()
        cookieManager.setAcceptCookie(true)
        cookieManager.setAcceptThirdPartyCookies(targetWebView, false)

        targetWebView.setBackgroundColor(Color.parseColor("#FAF6EE"))
        targetWebView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            @Suppress("DEPRECATION")
            allowFileAccessFromFileURLs = false
            @Suppress("DEPRECATION")
            allowUniversalAccessFromFileURLs = false
            loadWithOverviewMode = true
            useWideViewPort = true
            javaScriptCanOpenWindowsAutomatically = true
            setSupportMultipleWindows(true)
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                safeBrowsingEnabled = true
            }

            val cleanUa = userAgentString
                .replace("; wv", "")
                .replace(Regex("Version/\\d+\\.\\d+\\s*"), "")
                .trim()
            userAgentString = "$cleanUa KalaKathaAndroid/4.0"
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Composable
    private fun KalaKathaWebApp() {
        var webView by remember { mutableStateOf<WebView?>(null) }
        var canGoBack by remember { mutableStateOf(false) }
        val isDark by isDarkChromeState
        val hasLoadError by hasLoadErrorState
        val loadErrorMessage by loadErrorMessageState
        val reloadKey by webViewReloadKeyState

        val bgColor = if (isDark) ComposeColor(0xFF0D0C0B) else ComposeColor(0xFFFAF6EE)
        val fgColor = if (isDark) ComposeColor(0xFFEDE5D8) else ComposeColor(0xFF181513)
        val accentColor = if (isDark) ComposeColor(0xFFEBB146) else ComposeColor(0xFFB33925)
        val accentTextColor = if (isDark) ComposeColor(0xFF0D0C0B) else ComposeColor(0xFFFAF6EE)

        BackHandler(enabled = canGoBack) {
            webView?.goBack()
            canGoBack = webView?.canGoBack() == true
        }

        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(bgColor)
                .windowInsetsPadding(WindowInsets.safeDrawing),
        ) {
            key(reloadKey) {
                AndroidView(
                    modifier = Modifier.fillMaxSize(),
                    factory = { context ->
                        val container = FrameLayout(context).apply {
                            layoutParams = ViewGroup.LayoutParams(
                                ViewGroup.LayoutParams.MATCH_PARENT,
                                ViewGroup.LayoutParams.MATCH_PARENT,
                            )
                            setBackgroundColor(if (isDark) Color.parseColor("#0D0C0B") else Color.parseColor("#FAF6EE"))
                        }

                        val mainView = WebView(context).apply {
                            layoutParams = FrameLayout.LayoutParams(
                                FrameLayout.LayoutParams.MATCH_PARENT,
                                FrameLayout.LayoutParams.MATCH_PARENT,
                            )
                            configureWebViewSettings(this)
                            addJavascriptInterface(KalaKathaJsBridge(), JS_BRIDGE_NAME)

                            setDownloadListener { url, userAgent, contentDisposition, mimeType, _ ->
                                when {
                                    url.startsWith("blob:", ignoreCase = true) -> {
                                        handleBlobUriDownload(url, contentDisposition, mimeType)
                                    }
                                    url.startsWith("data:", ignoreCase = true) -> {
                                        handleDataUriDownload(url, contentDisposition, mimeType)
                                    }
                                    else -> {
                                        enqueueHttpDownload(url, userAgent, contentDisposition, null, mimeType)
                                    }
                                }
                            }

                            webChromeClient = object : WebChromeClient() {
                                override fun onShowFileChooser(
                                    webView: WebView?,
                                    filePathCallback: ValueCallback<Array<Uri>>?,
                                    fileChooserParams: FileChooserParams?,
                                ): Boolean {
                                    if (filePathCallback == null) return false
                                    fileChooserCallback?.onReceiveValue(null)
                                    fileChooserCallback = filePathCallback
                                    return try {
                                        val chooserIntent = fileChooserParams?.createIntent()
                                            ?: Intent(Intent.ACTION_GET_CONTENT).apply {
                                                addCategory(Intent.CATEGORY_OPENABLE)
                                                type = "image/*"
                                            }
                                        fileChooserLauncher.launch(chooserIntent)
                                        true
                                    } catch (_: Exception) {
                                        fileChooserCallback = null
                                        filePathCallback.onReceiveValue(null)
                                        showToast("Could not open the file picker on this device.")
                                        false
                                    }
                                }

                                override fun onCreateWindow(
                                    view: WebView?,
                                    isDialog: Boolean,
                                    isUserGesture: Boolean,
                                    resultMsg: Message?,
                                ): Boolean {
                                    val transport = resultMsg?.obj as? WebView.WebViewTransport ?: return false
                                    val dispatched = AtomicBoolean(false)

                                    val routeAndDispose: (WebView, String) -> Unit = { popupView, targetUrl ->
                                        if (
                                            targetUrl.isNotBlank() &&
                                            !targetUrl.equals("about:blank", ignoreCase = true) &&
                                            dispatched.compareAndSet(false, true)
                                        ) {
                                            val targetUri = Uri.parse(targetUrl)
                                            val targetScheme = targetUri.scheme?.lowercase()
                                            if (targetScheme == "http" || targetScheme == "https") {
                                                if (isDirectDownloadPath(targetUri)) {
                                                    enqueueHttpDownload(targetUrl, null, null, null, null)
                                                } else if (isTrustedInternalUri(targetUri)) {
                                                    primaryWebView?.loadUrl(targetUrl)
                                                } else {
                                                    openInCustomTab(targetUri)
                                                }
                                            } else {
                                                handleMainFrameUrl(targetUrl)
                                            }
                                            mainHandler.post {
                                                popupView.stopLoading()
                                                popupView.destroy()
                                            }
                                        }
                                    }

                                    val dispatcherWebView = WebView(context).apply {
                                        settings.apply {
                                            javaScriptEnabled = true
                                            allowFileAccess = false
                                            allowContentAccess = false
                                            @Suppress("DEPRECATION")
                                            allowFileAccessFromFileURLs = false
                                            @Suppress("DEPRECATION")
                                            allowUniversalAccessFromFileURLs = false
                                            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                                safeBrowsingEnabled = true
                                            }
                                        }
                                        setDownloadListener { dlUrl, userAgent, contentDisposition, mimeType, _ ->
                                            if (dispatched.compareAndSet(false, true)) {
                                                when {
                                                    dlUrl.startsWith("blob:", ignoreCase = true) -> {
                                                        handleBlobUriDownload(dlUrl, contentDisposition, mimeType)
                                                    }
                                                    dlUrl.startsWith("data:", ignoreCase = true) -> {
                                                        handleDataUriDownload(dlUrl, contentDisposition, mimeType)
                                                    }
                                                    else -> {
                                                        enqueueHttpDownload(dlUrl, userAgent, contentDisposition, null, mimeType)
                                                    }
                                                }
                                                mainHandler.post {
                                                    stopLoading()
                                                    destroy()
                                                }
                                            }
                                        }
                                        webViewClient = object : WebViewClient() {
                                            override fun shouldOverrideUrlLoading(
                                                popupView: WebView,
                                                request: WebResourceRequest,
                                            ): Boolean {
                                                val targetUrl = request.url.toString()
                                                if (targetUrl.equals("about:blank", ignoreCase = true)) {
                                                    return false
                                                }
                                                routeAndDispose(popupView, targetUrl)
                                                return true
                                            }

                                            override fun onPageStarted(
                                                popupView: WebView,
                                                targetUrl: String?,
                                                favicon: android.graphics.Bitmap?,
                                            ) {
                                                if (!targetUrl.isNullOrBlank() && !targetUrl.equals("about:blank", ignoreCase = true)) {
                                                    routeAndDispose(popupView, targetUrl)
                                                }
                                            }
                                        }
                                    }

                                    transport.webView = dispatcherWebView
                                    resultMsg.sendToTarget()
                                    mainHandler.postDelayed({
                                        if (dispatched.compareAndSet(false, true)) {
                                            dispatcherWebView.stopLoading()
                                            dispatcherWebView.destroy()
                                        }
                                    }, 15_000L)
                                    return true
                                }
                            }

                            webViewClient = object : WebViewClient() {
                                override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) {
                                    super.doUpdateVisitedHistory(view, url, isReload)
                                    canGoBack = view?.canGoBack() == true
                                }

                                override fun onPageFinished(view: WebView, url: String) {
                                    super.onPageFinished(view, url)
                                    canGoBack = view.canGoBack()
                                    isPageLoaded = true
                                    CookieManager.getInstance().flush()
                                    if (isTrustedInternalUri(Uri.parse(url))) {
                                        view.evaluateJavascript(
                                            """
                                            (function() {
                                              if (!window.__kalaKathaPrintPatched && window.$JS_BRIDGE_NAME && typeof window.$JS_BRIDGE_NAME.printCurrentPage === 'function') {
                                                window.__kalaKathaPrintPatched = true;
                                                window.print = function() {
                                                  window.$JS_BRIDGE_NAME.printCurrentPage(document.title || 'KalaKatha');
                                                };
                                              }
                                            })();
                                            """.trimIndent(),
                                            null,
                                        )
                                        flushPendingOAuthCallbackIfReady()
                                    }
                                }

                                override fun onReceivedError(
                                    view: WebView,
                                    request: WebResourceRequest,
                                    error: WebResourceError,
                                ) {
                                    super.onReceivedError(view, request, error)
                                    if (request.isForMainFrame) {
                                        loadErrorMessageState.value =
                                            "Could not load KalāKathā. Check your internet connection and try again."
                                        hasLoadErrorState.value = true
                                    }
                                }

                                override fun onReceivedHttpError(
                                    view: WebView,
                                    request: WebResourceRequest,
                                    errorResponse: WebResourceResponse,
                                ) {
                                    super.onReceivedHttpError(view, request, errorResponse)
                                    if (request.isForMainFrame && errorResponse.statusCode >= 500) {
                                        loadErrorMessageState.value =
                                            "KalāKathā is temporarily unavailable. Please try again in a moment."
                                        hasLoadErrorState.value = true
                                    }
                                }

                                override fun onRenderProcessGone(
                                    view: WebView?,
                                    detail: RenderProcessGoneDetail?,
                                ): Boolean {
                                    primaryWebView = null
                                    webView = null
                                    view?.destroy()
                                    hasLoadErrorState.value = true
                                    loadErrorMessageState.value =
                                        "The page closed unexpectedly. Tap below to open it again."
                                    return true
                                }

                                override fun shouldOverrideUrlLoading(
                                    view: WebView,
                                    request: WebResourceRequest,
                                ): Boolean {
                                    if (!request.isForMainFrame) {
                                        return false
                                    }
                                    return handleMainFrameUrl(request.url.toString())
                                }
                            }

                            loadUrl(APP_HOME_URL)
                        }

                        container.addView(mainView)
                        primaryWebView = mainView
                        webView = mainView
                        container
                    },
                    update = { /* primaryWebView retained in Activity */ },
                )
            }

            if (hasLoadError) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(bgColor)
                        .padding(32.dp),
                    verticalArrangement = Arrangement.Center,
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(
                        text = "KalāKathā",
                        color = accentColor,
                        fontSize = 28.sp,
                        fontWeight = FontWeight.Bold,
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = loadErrorMessage,
                        color = fgColor,
                        fontSize = 16.sp,
                        textAlign = TextAlign.Center,
                    )
                    Spacer(modifier = Modifier.height(24.dp))
                    Button(
                        onClick = {
                            hasLoadErrorState.value = false
                            val current = primaryWebView
                            if (current != null) {
                                current.loadUrl(current.url ?: APP_HOME_URL)
                            } else {
                                webViewReloadKeyState.intValue += 1
                            }
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = accentColor,
                            contentColor = accentTextColor,
                        ),
                    ) {
                        Text("Try again", fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        DisposableEffect(reloadKey) {
            onDispose {
                primaryWebView = null
                webView?.destroy()
            }
        }
    }
}
