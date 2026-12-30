import java.security.KeyStore

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

val ciVersionCode = System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull()?.coerceAtLeast(1) ?: 1
val envKeystorePath = System.getenv("KALAKATHA_KEYSTORE_PATH")
val resolvedKeystoreFile = if (!envKeystorePath.isNullOrBlank()) {
    file(envKeystorePath)
} else {
    rootProject.file("kala-katha.keystore")
}
val storePasswordEnv = System.getenv("KALAKATHA_KEYSTORE_PASSWORD")
val keyPasswordEnv = System.getenv("KALAKATHA_KEY_PASSWORD")

val resolvedKeyAlias: String? = run {
    val envAlias = System.getenv("KALAKATHA_KEY_ALIAS")
    if (!envAlias.isNullOrBlank()) {
        return@run envAlias
    }
    if (resolvedKeystoreFile.exists() && !storePasswordEnv.isNullOrBlank()) {
        val ks = KeyStore.getInstance("PKCS12")
        resolvedKeystoreFile.inputStream().use { stream ->
            ks.load(stream, storePasswordEnv.toCharArray())
        }
        val aliases = ks.aliases().asSequence().toList()
        aliases.firstOrNull { it.equals("kalakatha", ignoreCase = true) }
            ?: aliases.firstOrNull { it.equals("kala-katha", ignoreCase = true) }
            ?: aliases.firstOrNull()
            ?: error("No signing key alias found in keystore.")
    } else {
        null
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
        versionName = "1.0.$ciVersionCode"
    }

    signingConfigs {
        create("releaseSigning") {
            if (resolvedKeystoreFile.exists() && !storePasswordEnv.isNullOrBlank() && !resolvedKeyAlias.isNullOrBlank()) {
                storeFile = resolvedKeystoreFile
                storePassword = storePasswordEnv
                keyAlias = resolvedKeyAlias
                keyPassword = keyPasswordEnv?.takeIf { it.isNotBlank() } ?: storePasswordEnv
                storeType = "PKCS12"
            }
        }
    }

    buildTypes {
        getByName("debug") {
            isDebuggable = true
        }

        release {
            isDebuggable = false
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
            val releaseSigning = signingConfigs.getByName("releaseSigning")
            if (releaseSigning.storeFile != null) {
                signingConfig = releaseSigning
            }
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
