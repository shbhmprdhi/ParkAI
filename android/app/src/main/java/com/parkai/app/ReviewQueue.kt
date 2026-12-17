package com.parkai.app

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter

@Composable
internal fun ReviewQueue(store: LocalParking, test: Boolean) {
    var rows by remember { mutableStateOf<List<LocalSession>?>(null) }
    var page by remember { mutableIntStateOf(0) }
    var version by remember { mutableIntStateOf(0) }
    var target by remember { mutableStateOf<LocalSession?>(null) }
    var message by remember { mutableStateOf("") }
    val scope = rememberCoroutineScope()
    val formatter = remember { DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm").withZone(ZoneId.of("Asia/Kolkata")) }
    LaunchedEffect(page, version) {
        rows = null
        try {
            rows = store.queue(test, page)
            if (rows.isNullOrEmpty() && page > 0) page--
        } catch (e: CancellationException) { throw e }
        catch (_: Exception) { message = "Queue unavailable. Retry refresh." }
    }
    InfoCard("No-read tickets", "Verify the vehicle manually. No images or automated recognition are available.") {
        if (message.isNotBlank()) Text(message)
        TextButton(onClick = { version++ }) { Text("Refresh queue") }
        if (rows?.isEmpty() == true) Text("No unresolved tickets.")
        rows?.forEach { row ->
            OutlinedButton(onClick = { target = row }, modifier = Modifier.fillMaxWidth()) {
                Text(row.id.take(8) + " · " + row.status.replace('_', ' ') + "\n" +
                    formatter.format(Instant.ofEpochMilli(row.entryMs)) + " IST")
            }
        }
        Row {
            TextButton(enabled = page > 0, onClick = { page-- }) { Text("Previous") }
            TextButton(enabled = rows?.size == 30, onClick = { page++ }) { Text("Next") }
        }
    }
    target?.let { row ->
        var plate by remember { mutableStateOf("") }
        var busy by remember { mutableStateOf(false) }
        AlertDialog(onDismissRequest = { if (!busy) target = null }, title = { Text("Resolve no-read") },
            text = {
                Column {
                    Text(row.id)
                    Text("Confirm once. This keeps the original fee and passage state.")
                    OutlinedTextField(value = plate, onValueChange = { plate = it.take(24) }, singleLine = true,
                        label = { Text(if (test) "DEMO-001 style ID" else "Verified plate") })
                }
            }, confirmButton = {
                TextButton(enabled = !busy && plate.isNotBlank(), onClick = {
                    busy = true
                    scope.launch {
                        try {
                            store.resolve(test, row, plate)
                            message = "Ticket updated locally."
                        } catch (e: CancellationException) { throw e }
                        catch (e: IllegalArgumentException) { message = e.message ?: "Invalid plate." }
                        catch (_: Exception) { message = "Update not confirmed. Check the queue." }
                        target = null
                        version++
                    }
                }) { Text("Confirm plate") }
            }, dismissButton = { TextButton(enabled = !busy, onClick = { target = null }) { Text("Cancel") } })
    }
}

@Composable
internal fun CapacityEditor(store: LocalParking, test: Boolean, limit: Int?, saved: (Int?) -> Unit) {
    var input by remember { mutableStateOf(limit?.toString().orEmpty()) }
    var message by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    InfoCard("Parking capacity", "Applies only to this workspace. Leave blank for no limit.") {
        OutlinedTextField(value = input, onValueChange = { input = it.take(6); message = "" },
            enabled = !busy, label = { Text("Spaces") }, singleLine = true)
        if (message.isNotBlank()) Text(message)
        Button(enabled = !busy, onClick = {
            val value = input.toIntOrNull()
            if (input.isNotEmpty() && (value == null || value !in 1..100000)) {
                message = "Enter 1 to 100000 spaces."
            } else {
                busy = true
                scope.launch {
                    try {
                        store.setCapacity(test, value)
                        saved(value)
                        message = "Saved on this phone."
                    } catch (e: CancellationException) { throw e }
                    catch (e: IllegalArgumentException) { message = "Capacity cannot be below current occupancy." }
                    catch (_: Exception) { message = "Could not confirm the new capacity." }
                    finally { busy = false }
                }
            }
        }) { Text("Save capacity") }
    }
}
