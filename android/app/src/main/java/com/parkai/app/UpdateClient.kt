package com.parkai.app

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.ConnectivityManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.util.Base64
import androidx.core.content.FileProvider
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import kotlin.coroutines.coroutineContext

internal data class AvailableUpdate(
    val versionCode: Long, val versionName: String, val sizeBytes: Long,
    val sha256: String, val url: String, val notes: List<String>
)

internal class UpdateClient(private val context: Context) {
    private val directory get() = File(context.cacheDir, "verified-updates")
    val configured: Boolean get() = context.packageName == "com.parkai.app" && BuildConfig.UPDATE_PUBLIC_KEY.isNotBlank()
    val metered: Boolean get() = (context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager).isActiveNetworkMetered
    private val channelUrl = "https://github.com/shbhmprdhi/ParkAI/releases/download/android-channel-beta/update.json"

    private fun open(address: String): HttpURLConnection {
        var url = URL(address)
        repeat(6) {
            require(url.protocol == "https" && url.port in listOf(-1,443) && url.userInfo == null &&
                url.host in setOf("github.com", "release-assets.githubusercontent.com", "objects.githubusercontent.com"))
            val connection = (url.openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = false
                connectTimeout = 15000
                readTimeout = 20000
                setRequestProperty("Accept-Encoding", "identity")
            }
            try {
                when (val status = connection.responseCode) {
                    200 -> return connection
                    301, 302, 303, 307, 308 -> {
                        val location = connection.getHeaderField("Location") ?: throw IOException("Missing redirect")
                        url = URL(url, location)
                    }
                    else -> throw IOException("Update server returned HTTP " + status)
                }
            } catch (e: Exception) {
                connection.disconnect()
                throw e
            }
            connection.disconnect()
        }
        throw IOException("Too many redirects")
    }

    private fun bounded(input: InputStream, maximum: Int): ByteArray {
        val out = java.io.ByteArrayOutputStream()
        val buffer = ByteArray(8192)
        while (true) {
            val n = input.read(buffer)
            if (n < 0) break
            require(out.size() + n <= maximum) { "Update metadata is too large" }
            out.write(buffer, 0, n)
        }
        return out.toByteArray()
    }

    suspend fun check(): AvailableUpdate? = withContext(Dispatchers.IO) {
        check(configured) { "Trusted beta channel is not configured for this build" }
        val connection = open(channelUrl)
        val envelope = try { connection.inputStream.use { JSONObject(String(bounded(it, 100000), Charsets.UTF_8)) } }
            finally { connection.disconnect() }
        require(envelope.keys().asSequence().toSet() == setOf("payload", "signature"))
        val payload = Base64.decode(envelope.getString("payload"), Base64.DEFAULT)
        val signature = Base64.decode(envelope.getString("signature"), Base64.DEFAULT)
        val key = Base64.decode(BuildConfig.UPDATE_PUBLIC_KEY, Base64.DEFAULT)
        require(ManifestSignature.verify(payload, signature, key)) { "Release signature verification failed" }
        val signed = JSONObject(String(payload, Charsets.UTF_8))
        require(signed.keys().asSequence().toSet() == setOf("metadata", "notes"))
        val metadata = signed.getJSONObject("metadata")
        val map = metadata.keys().asSequence().associateWith { metadata.get(it) }
        val installed = context.packageManager.getPackageInfo(context.packageName, 0).longVersionCode
        val abi = metadata.optString("abi")
        val deviceAbi = Build.SUPPORTED_ABIS.firstOrNull { it == abi } ?: Build.SUPPORTED_ABIS.first()
        when (UpdateMetadata.check(map, UpdateMetadata.Device("beta", Build.VERSION.SDK_INT, deviceAbi, installed))) {
            UpdateMetadata.Result.NOT_NEWER -> return@withContext null
            UpdateMetadata.Result.METADATA_ONLY -> Unit
            else -> throw IOException("Release metadata is incompatible or invalid")
        }
        val notes = signed.getJSONArray("notes")
        require(notes.length() <= 30)
        val list = (0 until notes.length()).map { notes.getString(it).also { n -> require(n.length <= 500) } }
        AvailableUpdate(metadata.getLong("versionCode"), metadata.getString("versionName"),
            metadata.getLong("sizeBytes"), metadata.getString("sha256"), metadata.getString("url"), list)
    }

    suspend fun download(update: AvailableUpdate, onProgress: (Float) -> Unit): File = withContext(Dispatchers.IO) {
        check(configured)
        directory.mkdirs()
        require(directory.usableSpace > update.sizeBytes + 16L * 1024 * 1024) { "Not enough free storage" }
        val partial = File.createTempFile("update-", ".apk", directory)
        val target = File(directory, "ParkAI-" + update.versionCode + ".apk")
        try {
            val digest = MessageDigest.getInstance("SHA-256")
            var bytes = 0L
            var reported = -1
            val connection = open(update.url)
            try {
                val declared = connection.contentLengthLong
                require(declared < 0 || declared == update.sizeBytes) { "Download size mismatch" }
                connection.inputStream.use { input ->
                    partial.outputStream().use { out ->
                        val buffer = ByteArray(65536)
                        while (true) {
                            coroutineContext.ensureActive()
                            val n = input.read(buffer)
                            if (n < 0) break
                            bytes += n
                            require(bytes <= update.sizeBytes) { "APK exceeds signed size" }
                            digest.update(buffer, 0, n)
                            out.write(buffer, 0, n)
                            val percent = (bytes * 100 / update.sizeBytes).toInt()
                            if (percent != reported) {
                                reported = percent
                                onProgress(percent / 100f)
                            }
                        }
                    }
                }
            } finally { connection.disconnect() }
            require(bytes == update.sizeBytes && hex(digest.digest()) == update.sha256) { "APK integrity check failed" }
            verifyPackage(partial, update)
            coroutineContext.ensureActive()
            require(partial.renameTo(target)) { "Could not retain verified APK" }
            target
        } finally { partial.delete() }
    }

    private fun hex(bytes: ByteArray) = bytes.joinToString("") { "%02x".format(it.toInt() and 255) }

    @Suppress("DEPRECATION")
    private fun verifyPackage(file: File, update: AvailableUpdate) {
        val pm = context.packageManager
        val flags = PackageManager.GET_SIGNING_CERTIFICATES
        val installed = pm.getPackageInfo(context.packageName, flags)
        val incoming = pm.getPackageArchiveInfo(file.absolutePath, flags) ?: error("APK package cannot be read")
        require(incoming.packageName == installed.packageName && incoming.longVersionCode == update.versionCode &&
            incoming.longVersionCode > installed.longVersionCode && incoming.versionName == update.versionName) { "APK identity or version mismatch" }
        val current = installed.signingInfo?.apkContentsSigners?.map { hex(MessageDigest.getInstance("SHA-256").digest(it.toByteArray())) }?.toSet()
        val next = incoming.signingInfo?.apkContentsSigners?.map { hex(MessageDigest.getInstance("SHA-256").digest(it.toByteArray())) }?.toSet()
        require(!current.isNullOrEmpty() && current == next) { "APK signing certificate mismatch" }
    }

    suspend fun verifyForInstall(file: File, update: AvailableUpdate) = withContext(Dispatchers.IO) {
        require(file.parentFile == directory && file.length() == update.sizeBytes)
        val digest = MessageDigest.getInstance("SHA-256")
        file.inputStream().use { input ->
            val buffer = ByteArray(65536)
            while (true) {
                coroutineContext.ensureActive()
                val n = input.read(buffer)
                if (n < 0) break
                digest.update(buffer, 0, n)
            }
        }
        require(hex(digest.digest()) == update.sha256) { "APK integrity check failed" }
        verifyPackage(file, update)
    }

    fun canInstall() = context.packageManager.canRequestPackageInstalls()
    fun requestPermission() = context.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
        Uri.parse("package:" + context.packageName)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    fun install(file: File) {
        check(canInstall())
        val uri = FileProvider.getUriForFile(context, context.packageName + ".updates", file)
        context.startActivity(Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive")
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK))
    }
}
