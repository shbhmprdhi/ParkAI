package com.parkai.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

private val palette = darkColorScheme(
    background = Color(0xFF0B1220), surface = Color(0xFF152238),
    primary = Color(0xFF78A9FF), onBackground = Color(0xFFF1F5FF),
    onSurface = Color(0xFFF1F5FF), onSurfaceVariant = Color(0xFFA7B7CE),
    outline = Color(0xFF354761), onPrimary = Color(0xFF0B1220)
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent { MaterialTheme(colorScheme = palette) { ParkAiShell() } }
    }
}

@Composable
private fun ParkAiShell() {
    val (updateStatus, openUpdate) = rememberUpdatePanel()
    var screen by rememberSaveable { mutableStateOf("Home") }
    val screens = listOf("Home", "Operations", "Review", "Settings")
    Scaffold(bottomBar = {
        NavigationBar {
            screens.forEach { name ->
                NavigationBarItem(selected = screen == name,
                    onClick = { screen = name },
                    icon = { Text(name.take(1)) }, label = { Text(name) })
            }
        }
    }) { padding ->
        Column(Modifier.padding(padding).fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Text("ParkAI", style = MaterialTheme.typography.headlineMedium, color = MaterialTheme.colorScheme.primary)
            Text("All-in-one · Offline foundation", style = MaterialTheme.typography.labelLarge)
            Text(screen, style = MaterialTheme.typography.headlineLarge)
            when (screen) {
                "Home" -> {
                    InfoCard("Your parking workspace", "No operational database configured. Occupancy and earnings are unavailable, not zero.")
                    Button(onClick = { screen = "Operations" }, modifier = Modifier.fillMaxWidth()) { Text("Open operations") }
                    OutlinedButton(onClick = { screen = "Settings" }, modifier = Modifier.fillMaxWidth()) { Text("Device & updates") }
                }
                "Operations" -> {
                    InfoCard("Entry & exit", "Manual sessions, camera scanning, POS and tickets will be enabled after local storage and business rules are implemented.")
                    InfoCard("Standalone first", "No account or network is required to open this foundation.")
                }
                "Review" -> InfoCard("Evidence & review", "No evidence store or AI model configured. Recognition is not running.")
                "Settings" -> {
                    InfoCard("Device role", "All-in-one (default). Role configuration is not yet implemented.")
                    InfoCard("App updates", BuildConfig.VERSION_NAME + " · " + updateStatus)
                    OutlinedButton(onClick = openUpdate, enabled = BuildConfig.UPDATE_PUBLIC_KEY.isNotBlank() && !BuildConfig.DEBUG,
                        modifier = Modifier.fillMaxWidth()) { Text("Check for updates") }
                    InfoCard("Connectivity", "Cloud not configured. No sync or remote commands are enabled.")
                }
            }
        }
    }
}

@Composable
private fun InfoCard(title: String, detail: String) {
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(title, style = MaterialTheme.typography.titleLarge)
            Text(detail, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}
