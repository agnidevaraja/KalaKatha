import java.security.KeyStore

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

val ciVersionCode = System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull()?.coerceAtLeast(1) ?: 1

val resolvedKeyAlias: String = run {
    val envAlias = System.getenv("KALAKATHA_KEY_ALIAS")
    if (!envAlias.isNullOrBlank()) {
        return@run envAlias
    }

    val ksFile = rootProject.file("kala-katha.keystore")
    val storePwd = System.getenv("KALAKATHA_KEYSTORE_PASSWORD")
    if (ksFile.exists() && !storePwd.isNullOrBlank()) {
        try {
            val ks = KeyStore.getInstance("PKCS12")
            ksFile.inputStream().use { stream ->
                ks.load(stream, storePwd.toCharArray())
            }
            val aliases = ks.aliases().asSequence().toList()
            aliases.firstOrNull { it.equals("kalakatha", ignoreCase = true) }
                ?: aliases.firstOrNull { it.equals("kala-katha", ignoreCase = true) }
                ?: aliases.firstOrNull()
                ?: "kalakatha"
        } catch (_: Exception) {
            "kalakatha"
        }
    } else {
        "kalakatha"
    }
}

android {
    namespace = "com.kalakatha.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.kalakatha.app"
        minSdk = 24
        targetSdk = 35
        versionCode = ciVersionCode
        versionName = "1.0"
    }

    signingConfigs {
        create("stableDebug") {
            val ksFile = rootProject.file("kala-katha.keystore")
            val storePwd = System.getenv("KALAKATHA_KEYSTORE_PASSWORD")
            if (ksFile.exists() && !storePwd.isNullOrBlank()) {
                storeFile = ksFile
                storePassword = storePwd
                keyAlias = resolvedKeyAlias
                keyPassword = System.getenv("KALAKATHA_KEY_PASSWORD") ?: storePwd
                storeType = "PKCS12"
            }
        }
    }

    buildTypes {
        getByName("debug") {
            // This is the file that visitors download, so nobody may attach a debugger to it
            isDebuggable = false
            val stableSigning = signingConfigs.getByName("stableDebug")
            if (stableSigning.storeFile != null) {
                signingConfig = stableSigning
            }
        }

        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    applicationVariants.all {
        outputs.all {
            val output = this as? com.android.build.gradle.internal.api.BaseVariantOutputImpl
            output?.outputFileName = "kala-katha.apk"
        }
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2024.12.01"))
    implementation("androidx.activity:activity-compose:1.10.0")
    implementation("androidx.browser:browser:1.8.0")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-ktx:1.10.0")
    implementation("androidx.core:core-ktx:1.15.0")
    debugImplementation("androidx.compose.ui:ui-tooling")
}
