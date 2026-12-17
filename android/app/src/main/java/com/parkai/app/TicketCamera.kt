package com.parkai.app

import android.Manifest
import android.content.pm.PackageManager
import android.os.SystemClock
import androidx.activity.ComponentActivity
import androidx.activity.compose.LocalActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.view.CameraController
import androidx.camera.view.LifecycleCameraController
import androidx.camera.view.PreviewView
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

@Composable
internal fun TicketCamera(enabled: Boolean, onRead: (String) -> Unit) {
    val activity = LocalActivity.current as? ComponentActivity ?: return
    var scanning by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf("") }
    val request = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        scanning = granted
        if (!granted) error = "Camera permission denied. Paste a ticket code or search manually."
    }
    if (error.isNotEmpty()) Text(error)
    if (!scanning) {
        OutlinedButton(enabled = enabled, onClick = {
            error = ""
            if (activity.checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                scanning = true
            } else request.launch(Manifest.permission.CAMERA)
        }) { Text("Scan ticket QR") }
        return
    }
    val latestRead by rememberUpdatedState(onRead)
    val preview = remember(activity) { PreviewView(activity) }
    AndroidView(factory = { preview }, modifier = Modifier.fillMaxWidth().height(260.dp))
    Text("Center one ticket in view. Frames stay in memory on this phone.")
    TextButton(onClick = { scanning = false }) { Text("Stop camera") }
    DisposableEffect(activity, preview) {
        val executor = Executors.newSingleThreadExecutor()
        val running = AtomicBoolean(true)
        var controller: LifecycleCameraController? = null
        fun fail() {
            if (running.getAndSet(false)) {
                scanning = false
                error = "Rear camera unavailable. Paste a ticket code or search manually."
            }
        }
        try {
            val camera = LifecycleCameraController(activity)
            controller = camera
            camera.setEnabledUseCases(CameraController.IMAGE_ANALYSIS)
            var next = 0L
            camera.setImageAnalysisAnalyzer(executor) { frame ->
                try {
                    val now = SystemClock.elapsedRealtime()
                    if (running.get() && now >= next) {
                        next = now + 220
                        val plane = frame.planes[0]
                        val payload = decodeFrame(plane.buffer, frame.width, frame.height, plane.rowStride, plane.pixelStride)
                        if (payload != null) activity.runOnUiThread {
                            if (running.getAndSet(false)) {
                                scanning = false
                                latestRead(payload)
                            }
                        }
                    }
                } catch (_: RuntimeException) {
                    activity.runOnUiThread { fail() }
                } finally { frame.close() }
            }
            preview.controller = camera
            camera.bindToLifecycle(activity)
            val ready = camera.initializationFuture
            ready.addListener({ try { ready.get() } catch (_: Exception) { fail() } }, activity.mainExecutor)
        } catch (_: RuntimeException) { fail() }
        onDispose {
            running.set(false)
            controller?.clearImageAnalysisAnalyzer()
            preview.controller = null
            controller?.unbind()
            executor.shutdown()
        }
    }
}
