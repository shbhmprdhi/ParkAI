package com.parkai.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.Alignment
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.platform.LocalContext
import kotlinx.coroutines.CancellationException

private val darkPalette = darkColorScheme(
    background = Color(0xFF0B1018), surface = Color(0xFF171F2B),
    primary = Color(0xFF91B9FF), onBackground = Color(0xFFF1F5FF),
    onSurface = Color(0xFFF1F5FF), onSurfaceVariant = Color(0xFFA8B7CA),
    outline = Color(0xFF303C4D), onPrimary = Color(0xFF0B1018),
    secondaryContainer = Color(0xFF202B3B), onSecondaryContainer = Color(0xFF91B9FF)
)
private val lightPalette = lightColorScheme(
    background = Color(0xFFE1EAF0), surface = Color(0xFFF7FAFC),
    primary = Color(0xFF2456A6), onBackground = Color(0xFF152435),
    onSurface = Color(0xFF152435), onSurfaceVariant = Color(0xFF465C70),
    outline = Color(0xFFB5C7D5), onPrimary = Color.White,
    secondaryContainer = Color(0xFFD3E0EA), onSecondaryContainer = Color(0xFF2456A6)
)
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            var light by rememberSaveable { mutableStateOf(false) }
            MaterialTheme(colorScheme = if (light) lightPalette else darkPalette) {
                ParkAiShell(light) { light = it }
            }
        }
    }
}

@Composable
private fun NavGlyph(name: String) {
    val color = LocalContentColor.current
    Canvas(Modifier.size(23.dp)) {
        val u = size.width / 24f
        fun line(x: Int, y: Int, x2: Int, y2: Int) =
            drawLine(color, Offset(x*u,y*u), Offset(x2*u,y2*u), 1.8f*u)
        fun rect(x:Int,y:Int,w:Int,h:Int) =
            drawRect(color,Offset(x*u,y*u),Size(w*u,h*u),style=Stroke(1.6f*u))
        when(name) {
            "Home" -> { rect(3,3,7,7); rect(14,3,7,7); rect(3,14,7,7); rect(14,14,7,7) }
            "Operations" -> { line(3,7,21,7); line(15,2,21,7); line(21,7,15,12); line(21,17,3,17); line(9,12,3,17); line(3,17,9,22) }
            "Review" -> { rect(3,6,18,15); line(7,6,9,3); line(9,3,15,3); line(15,3,17,6); drawCircle(color,4*u,Offset(12*u,13*u),style=Stroke(1.6f*u)) }
            else -> { line(3,6,21,6); line(3,12,21,12); line(3,18,21,18); line(8,3,8,9); line(16,9,16,15); line(10,15,10,21) }
        }
    }
}

@Composable
private fun ParkAiShell(light: Boolean, changeTheme: (Boolean) -> Unit) {
    val (updateStatus, openUpdate) = rememberUpdatePanel()
    var screen by rememberSaveable { mutableStateOf("Home") }
    var test by rememberSaveable { mutableStateOf(true) }
    var confirmActual by remember { mutableStateOf(false) }
    var summary by remember { mutableStateOf<LocalSummary?>(null) }
    val context = LocalContext.current
    LaunchedEffect(test, screen) {
        summary = null
        try { summary = LocalParking.get(context).snapshot(test,"",0).summary }
        catch (e: CancellationException) { throw e } catch (_: Exception) { }
    }
    val parking = remember { LocalParking.get(context) }
    var capacity by remember(test) { mutableStateOf(parking.capacity(test)) }
    val screens = listOf("Home", "Operations", "Review", "Settings")
    if(confirmActual) AlertDialog(onDismissRequest={confirmActual=false},title={Text("Use actual local records?")},text={Text("This is an early beta. Data remains on this phone; backup and sync are not implemented. Test with demo first.")},confirmButton={TextButton(onClick={test=false;confirmActual=false}){Text("Switch to actual")}},dismissButton={TextButton(onClick={confirmActual=false}){Text("Cancel")}})
    val scroll = rememberScrollState()
    LaunchedEffect(screen) { scroll.scrollTo(0) }
    Scaffold(bottomBar = {
        Surface(color = MaterialTheme.colorScheme.background) {
            NavigationBar(modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
                containerColor = MaterialTheme.colorScheme.surface) {
                screens.forEach { name ->
                    NavigationBarItem(selected = screen == name, onClick = { screen = name },
                        icon = { NavGlyph(name) }, label = { Text(name, fontSize = 11.sp) })
                }
            }
        }
    }) { padding ->
        Column(Modifier.padding(padding).fillMaxSize().verticalScroll(scroll).padding(horizontal = 20.dp, vertical = 18.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column {
                    Text("PARKAI", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
                    Text("All-in-one", style = MaterialTheme.typography.titleMedium)
                }
                Surface(shape = RoundedCornerShape(50), color = MaterialTheme.colorScheme.secondaryContainer) {
                    Text(if(test) "Local demo" else "Local actual", Modifier.padding(horizontal = 12.dp, vertical = 8.dp), style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSecondaryContainer)
                }
            }
            Text(if (screen == "Home") "Your parking\nworkspace" else screen, style = MaterialTheme.typography.headlineLarge)
            when (screen) {
                "Home" -> {
                    InfoCard("Parking overview", if(test) "Synthetic local demo · No cloud sync" else "Actual local workspace · No cloud sync") {
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.Bottom) {
                            Text(summary?.open?.toString() ?: "—", style = MaterialTheme.typography.displayLarge, color = MaterialTheme.colorScheme.primary)
                            Spacer(Modifier.width(10.dp))
                            Text("Active vehicles", Modifier.padding(bottom = 12.dp), color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        Text(summary?.let { "${it.pending} awaiting confirmed exit · ${capacity?.let { limit -> "${(limit - it.open).coerceAtLeast(0L)} of $limit available" } ?: "Capacity not configured"}" } ?: "Local database unavailable.", style = MaterialTheme.typography.bodySmall)
                    }
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        MetricCard("Today’s entries · IST", Modifier.weight(1f), summary?.entries?.toString())
                        MetricCard("Cash today · INR", Modifier.weight(1f), summary?.cash?.let(::rupees))
                    }
                    OutlinedButton(onClick = { screen = "Review" }, modifier = Modifier.fillMaxWidth()) {
                        Text("Review no-read tickets · " + (summary?.unread?.toString() ?: "—"))
                    }
                    Button(onClick = { screen = "Operations" }, modifier = Modifier.fillMaxWidth().heightIn(min=54.dp),
                        shape = RoundedCornerShape(18.dp)) { Text("Open operations  →") }
                    InfoCard("Device & updates", updateStatus) {
                        TextButton(onClick = { screen = "Settings" }) { Text("Open settings →") }
                    }
                }
                "Operations" -> {
                    key(test) { LocalParkingPanel(test, onTicket = { scroll.scrollTo(0) }) { summary = it } }
                }
                "Review" -> key(test) { ReviewQueue(parking, test) }
                "Settings" -> {
                    InfoCard("Appearance", if (light) "Soft blue · Light" else "Deep blue · Dark") {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text("Light theme")
                            Switch(checked = light, onCheckedChange = changeTheme)
                        }
                    }
                    InfoCard("Workspace", if(test) "Demo workspace · separate synthetic records" else "Actual workspace · private records on this phone") {
                        OutlinedButton(onClick = { if(test) confirmActual = true else test = true }) { Text(if(test) "Switch to actual workspace" else "Switch to demo workspace") }
                    }
                    key(test) {
                        CapacityEditor(parking, test, capacity) { capacity = it }
                    }
                    InfoCard("Device role", "All-in-one (default). Role configuration is not yet implemented.")
                    InfoCard("App updates", BuildConfig.VERSION_NAME + " · " + updateStatus) {
                        OutlinedButton(onClick = openUpdate, enabled = BuildConfig.UPDATE_PUBLIC_KEY.isNotBlank() && !BuildConfig.DEBUG,
                            modifier = Modifier.fillMaxWidth()) { Text("Check for updates") }
                    }
                    InfoCard("Connectivity", "Cloud not configured. No sync or remote commands are enabled.")
                }
            }
        }
    }
}
@Composable
private fun MetricCard(title: String, modifier: Modifier = Modifier, value: String? = null) {
    Card(modifier = modifier, shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(title, style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value ?: "—", style = MaterialTheme.typography.headlineLarge)
            Text(if(value==null) "Unavailable" else "Local records", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}
@Composable
internal fun InfoCard(title: String, detail: String, content: @Composable ColumnScope.() -> Unit = {}) {
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = RoundedCornerShape(24.dp), modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(title, style = MaterialTheme.typography.titleLarge)
            Text(detail, color = MaterialTheme.colorScheme.onSurfaceVariant)
            content()
        }
    }
}
