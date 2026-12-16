package com.parkai.app

/** Metadata preflight only; this result must never authorize a download or install. */
internal object UpdateMetadata {
    enum class Result { INVALID, INCOMPATIBLE, NOT_NEWER, METADATA_ONLY }
    data class Device(val channel: String, val sdk: Int, val abi: String, val versionCode: Long)
    private val keys = setOf("schemaVersion", "channel", "packageName", "versionCode", "versionName",
        "minSdk", "abi", "sizeBytes", "sha256", "url")
    private val channels = setOf("stable", "beta", "nightly")
    private val abis = setOf("arm64-v8a", "x86_64", "universal")
    private fun integer(value: Any?): Long? = when (value) {
        is Int -> value.toLong()
        is Long -> value
        else -> null
    }

    fun check(m: Map<String, Any?>?, device: Device): Result {
        if (m == null || m.keys != keys || integer(m["schemaVersion"]) != 1L ||
            m["packageName"] != "com.parkai.app") return Result.INVALID
        val channel = m["channel"] as? String ?: return Result.INVALID
        val abi = m["abi"] as? String ?: return Result.INVALID
        val version = integer(m["versionCode"]) ?: return Result.INVALID
        val sdk = integer(m["minSdk"]) ?: return Result.INVALID
        val size = integer(m["sizeBytes"]) ?: return Result.INVALID
        val name = m["versionName"] as? String ?: return Result.INVALID
        val hash = m["sha256"] as? String ?: return Result.INVALID
        if (channel !in channels || abi !in abis || version !in 1L..2100000000L ||
            sdk < 29L || size !in 1L..2147483648L ||
            !name.matches(Regex("[0-9]+\\.[0-9]+\\.[0-9]+(?:-[A-Za-z0-9.-]+)?")) ||
            !hash.matches(Regex("[a-f0-9]{64}"))) return Result.INVALID
        val expectedUrl = "https://github.com/shbhmprdhi/ParkAI/releases/download/android-v" +
            name + "/ParkAI-" + name + "-" + abi + ".apk"
        if (m["url"] != expectedUrl) return Result.INVALID
        if (device.channel != channel || device.sdk.toLong() < sdk ||
            (abi != "universal" && abi != device.abi)) return Result.INCOMPATIBLE
        if (version <= device.versionCode) return Result.NOT_NEWER
        return Result.METADATA_ONLY
    }
}
