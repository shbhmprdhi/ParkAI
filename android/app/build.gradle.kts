plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
}
val releaseCode = providers.environmentVariable("PARKAI_VERSION_CODE").orElse("1").get().toInt()
val releaseName = providers.environmentVariable("PARKAI_VERSION_NAME").orElse("0.1.0-alpha.1").get()
val updateKey = providers.environmentVariable("PARKAI_UPDATE_PUBLIC_KEY").orElse("").get()
require(updateKey.matches(Regex("[A-Za-z0-9+/=]*")))
require(releaseName.matches(Regex("[0-9]+\\.[0-9]+\\.[0-9]+(?:-[A-Za-z0-9.-]+)?")))
android {
    namespace = "com.parkai.app"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.parkai.app"
        minSdk = 29
        targetSdk = 36
        versionCode = releaseCode
        versionName = releaseName
        javaCompileOptions { annotationProcessorOptions { arguments["room.schemaLocation"] = "$projectDir/schemas" } }
        buildConfigField("String", "UPDATE_PUBLIC_KEY", "\"$updateKey\"")
    }
    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
            versionNameSuffix = "-debug"
        }
    }
    buildFeatures { compose = true; buildConfig = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
dependencies {
    implementation(platform(libs.compose.bom))
    implementation(libs.activity.compose)
    implementation(libs.compose.material3)
    implementation(libs.compose.ui)
    implementation(libs.room.runtime)
    implementation(libs.zxing.core)
    implementation(libs.camera.camera2)
    implementation(libs.camera.lifecycle)
    implementation(libs.camera.view)
    annotationProcessor(libs.room.compiler)
    testImplementation(libs.junit)
}

// Use the same canonical fee fixtures in Android and Web CI.
tasks.withType<org.gradle.api.tasks.testing.Test>().configureEach {
    val fixtures = rootProject.file("../shared/parking/fee-cases.tsv")
    inputs.file(fixtures)
    systemProperty("parkai.feeFixtures", fixtures.absolutePath)
    val tickets = rootProject.file("../shared/parking/ticket-cases.tsv")
    inputs.file(tickets)
    systemProperty("parkai.ticketFixtures", tickets.absolutePath)
}
