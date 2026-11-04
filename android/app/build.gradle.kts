plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

val ciVersionCode = System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull()?.coerceAtLeast(1) ?: 1
val keystorePassword = System.getenv("KALAKATHA_KEYSTORE_PASSWORD")
val keyPassword = System.getenv("KALAKATHA_KEY_PASSWORD")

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
            storeFile = rootProject.file("kala-katha.keystore")
            storePassword = keystorePassword
            keyAlias = "kala-katha"
            keyPassword = keyPassword
            storeType = "PKCS12"
        }
    }

    buildTypes {
        getByName("debug") {
            signingConfig = signingConfigs.getByName("stableDebug")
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
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-ktx:1.10.0")
    implementation("androidx.core:core-ktx:1.15.0")
    debugImplementation("androidx.compose.ui:ui-tooling")
}
