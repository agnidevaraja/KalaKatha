# Keep JavascriptInterface bridge methods exposed to the trusted WebView
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
-keepattributes *Annotation*
-keep class com.kalakatha.app.MainActivity$KalaKathaJsBridge { *; }
