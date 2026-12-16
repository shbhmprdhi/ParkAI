package com.parkai.app

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import java.io.File
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
internal fun rememberUpdatePanel(): Pair<String, () -> Unit> {
    val context = LocalContext.current
    val client = remember(context.applicationContext) { UpdateClient(context.applicationContext) }
    val preferences = remember { context.getSharedPreferences("update-preferences", 0) }
    val scope = rememberCoroutineScope()
    var status by remember { mutableStateOf(if (client.configured) "Beta · Ready to check" else "Trusted beta channel not configured in this build") }
    var available by remember { mutableStateOf<AvailableUpdate?>(null) }
    var show by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var progress by remember { mutableFloatStateOf(0f) }
    var downloading by remember { mutableStateOf(false) }
    var file by remember { mutableStateOf<File?>(null) }
    var task by remember { mutableStateOf<Job?>(null) }
    fun checkNow(manual: Boolean) {
        if (!client.configured || busy) return
        busy = true
        status = "Checking for signed updates…"
        task = scope.launch {
            try {
                available = client.check()
                file = null
                status = if (available == null) "You're up to date" else "Update available · " + available!!.versionName
                show = available?.let { manual || preferences.getLong("dismissed-version", -1) != it.versionCode } ?: false
            } catch (e: CancellationException) { throw e }
            catch (_: Exception) { status = "Unable to check updates. Retry when connected." }
            finally { busy = false }
        }
    }
    LaunchedEffect(client) { checkNow(false) }
    if (show) available?.let { update ->
        ModalBottomSheet(onDismissRequest = { if (!busy) show = false }) {
            Column(Modifier.fillMaxWidth().padding(horizontal = 24.dp).padding(bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text("Update available", style = MaterialTheme.typography.headlineSmall)
                Text("ParkAI " + update.versionName + " · " + String.format(Locale.ROOT, "%.1f MB", update.sizeBytes / 1000000.0),
                    color = MaterialTheme.colorScheme.onSurfaceVariant)
                if (client.metered) Text("You're on a metered connection. Download only if you want to use mobile data.",
                    color = MaterialTheme.colorScheme.tertiary)
                Column(Modifier.heightIn(max = 230.dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("What's new", style = MaterialTheme.typography.titleMedium)
                    if (update.notes.isEmpty()) Text("No release notes supplied.")
                    update.notes.forEach { Text("• " + it) }
                }
                Text("Your existing app data stays in place when Android accepts an update signed with the same key. Android will ask you to confirm installation.")
                if (downloading) {
                    LinearProgressIndicator(progress = { progress }, modifier = Modifier.fillMaxWidth())
                    Text("Downloading · " + (progress * 100).toInt() + "%")
                }
                Text(status, color = MaterialTheme.colorScheme.onSurfaceVariant)
                if (busy) OutlinedButton(onClick = { task?.cancel() }, modifier = Modifier.fillMaxWidth()) { Text("Cancel") }
                else {
                    Button(modifier = Modifier.fillMaxWidth(), onClick = {
                        busy = true
                        val retained = file
                        task = scope.launch {
                            try {
                                if (retained == null) {
                                    downloading = true
                                    progress = 0f
                                    status = "Downloading signed APK…"
                                    file = client.download(update) { value -> progress = value }
                                    status = "Download verified. Ready to install."
                                } else if (!client.canInstall()) {
                                    status = "Allow installation from ParkAI in Android settings, then tap Install again."
                                    client.requestPermission()
                                } else {
                                    status = "Verifying APK…"
                                    client.verifyForInstall(retained, update)
                                    client.install(retained)
                                    status = "Confirm the update in Android's installer."
                                }
                            } catch (e: CancellationException) { status = "Update cancelled"; throw e }
                            catch (_: Exception) { file = null; status = "Update could not be verified or installed. Retry safely." }
                            finally { downloading = false; busy = false }
                        }
                    }) { Text(if (file == null) "Download update" else "Install update") }
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        TextButton(onClick = { preferences.edit().putLong("dismissed-version", update.versionCode).apply(); show = false }) { Text("Skip this version") }
                        TextButton(onClick = { show = false }) { Text("Later") }
                    }
                }
            }
        }
    }
    return status to { if (available != null) show = true else checkNow(true) }
}
