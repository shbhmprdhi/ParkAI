package com.parkai.app

import org.junit.Assert.assertEquals
import org.junit.Test
import com.parkai.app.UpdateMetadata.Result.*

class UpdateMetadataTest {
    private val sample = mapOf(
        "schemaVersion" to 1, "channel" to "stable", "packageName" to "com.parkai.app",
        "versionCode" to 2, "versionName" to "0.1.0", "minSdk" to 29, "abi" to "arm64-v8a",
        "sizeBytes" to 1000, "sha256" to "a".repeat(64),
        "url" to "https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0/ParkAI-0.1.0-arm64-v8a.apk"
    )
    private val device = UpdateMetadata.Device("stable", 35, "arm64-v8a", 1)
    private fun check(expected: UpdateMetadata.Result, metadata: Map<String, Any?>? = sample,
                      target: UpdateMetadata.Device = device) =
        assertEquals(expected, UpdateMetadata.check(metadata, target))

    @Test fun validIsMetadataOnly() = check(METADATA_ONLY)
    @Test fun wrongPackage() = check(INVALID, sample + ("packageName" to "other"))
    @Test fun archiveUrl() = check(INVALID, sample + ("url" to "https://github.com/shbhmprdhi/ParkAI/releases/download/archive-0.1.0/ParkAI-0.1.0-arm64-v8a.apk"))
    @Test fun untrustedHost() = check(INVALID, sample + ("url" to "https://example.com/app.apk"))
    @Test fun downgrade() = check(NOT_NEWER, target = device.copy(versionCode = 3))
    @Test fun sameVersion() = check(NOT_NEWER, target = device.copy(versionCode = 2))
    @Test fun wrongAbi() = check(INCOMPATIBLE, target = device.copy(abi = "x86_64"))
    @Test fun wrongSdk() = check(INCOMPATIBLE, target = device.copy(sdk = 28))
    @Test fun wrongChannel() = check(INCOMPATIBLE, target = device.copy(channel = "beta"))
    @Test fun missingHash() = check(INVALID, sample + ("sha256" to ""))
    @Test fun invalidSize() = check(INVALID, sample + ("sizeBytes" to 0))
    @Test fun extraField() = check(INVALID, sample + ("extra" to true))
    @Test fun invalidObject() = check(INVALID, null)
    @Test fun fractionalVersion() = check(INVALID, sample + ("versionCode" to 1.5))
}
