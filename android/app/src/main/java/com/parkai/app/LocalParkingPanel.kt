package com.parkai.app

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

internal fun rupees(p:Long):String = "₹"+String.format(Locale.ROOT,"%d.%02d",p/100,p%100)
private fun date(ms:Long):String=DateTimeFormatter.ofPattern("dd MMM, HH:mm",Locale.ENGLISH).withZone(ZoneId.of("Asia/Kolkata")).format(Instant.ofEpochMilli(ms))
@Composable
internal fun LocalParkingPanel(test:Boolean, onTicket:suspend ()->Unit, onSummary:(LocalSummary?)->Unit) {
    val context=LocalContext.current
    val store=remember(context.applicationContext){LocalParking.get(context.applicationContext)}
    val scope=rememberCoroutineScope()
    var snapshot by remember { mutableStateOf<LocalSnapshot?>(null) }
    var selected by remember { mutableStateOf<LocalSession?>(null) }
    var quote by remember { mutableStateOf<LocalQuote?>(null) }
    var plate by rememberSaveable(test){mutableStateOf(if(test)"DEMO-001" else "")}
    var rate by rememberSaveable(test){mutableLongStateOf(3000)}
    var grace by rememberSaveable(test){mutableLongStateOf(0)}
    var cap by rememberSaveable(test){mutableLongStateOf(-1)}
    var ticketInput by rememberSaveable(test){mutableStateOf("")}
    var query by rememberSaveable(test){mutableStateOf("")}
    var page by rememberSaveable(test){mutableIntStateOf(0)}
    var busy by remember{mutableStateOf(false)}
    var message by remember{mutableStateOf("")}
    suspend fun reload(){
        snapshot=store.snapshot(test,query,page)
        onSummary(snapshot?.summary)
        selected=selected?.let{store.find(test,it.id)}
    }
    fun act(block:suspend ()->Unit){
        if(busy)return
        busy=true
        scope.launch{
            try{block();reload()}
            catch(e:CancellationException){throw e}
            catch(e:Exception){message=e.message?.takeIf { e is IllegalArgumentException || e is IllegalStateException } ?: "Local operation failed. Records were not reset."}
            finally{busy=false}
        }
    }
    fun lookup(payload: String) {
        selected = null
        quote = null
        act {
            val id = ParkingTicket.parse(payload, test)
            selected = requireNotNull(store.find(test, id)) { "Ticket not found on this device." }
            message = "Ticket located. Review before settlement."
        }
    }
    LaunchedEffect(test,query,page){
        try{reload()}catch(e:CancellationException){throw e}catch(_:Exception){snapshot=null;onSummary(null);message="Local database unavailable."}
    }
    Text(if(test)"DEMO · Synthetic records stored separately" else "LOCAL · Actual records stay on this phone. No cloud sync.",color=MaterialTheme.colorScheme.primary)
    if(message.isNotEmpty()) Text(message,style=MaterialTheme.typography.bodyMedium)
    selected?.let { row ->
        key(row.id) { LaunchedEffect(Unit) { onTicket() } }
        InfoCard("Parking ticket",row.plate.ifBlank{"No-read vehicle"}) {
            TicketQr(row.id,test)
            Text("Parking lookup code · Not payment",style=MaterialTheme.typography.bodySmall)
            Text(ParkingTicket.payload(row.id,test),style=MaterialTheme.typography.bodySmall)
            Text("Entry · "+date(row.entryMs)+" IST")
            row.reviewedAt?.let { Text("No-read resolved locally · " + date(it) + " IST") }
            row.closedAt?.let { Text("Exit · " + date(it) + " IST") }
            Text("Rate "+rupees(row.ratePaise)+" / started hour · Grace "+row.graceMinutes+" min")
            Text("Status · "+row.status.replace('_',' '))
            row.feePaise?.let{Text("Recorded settlement · "+rupees(it))}
            when(row.status){
                "active"->{
                    OutlinedButton(enabled=!busy,onClick={act{quote=store.quote(test,row.id);message="Quote valid for five minutes."}},modifier=Modifier.fillMaxWidth()){Text("Calculate fee")}
                    quote?.takeIf{it.id==row.id}?.let{q->
                        Text(rupees(q.fee),style=MaterialTheme.typography.headlineMedium)
                        Button(enabled=!busy,onClick={act{store.settle(test,q);quote=null;message="Settlement saved. Confirm actual exit separately."}},modifier=Modifier.fillMaxWidth()){Text(if(q.fee==0L)"Record free settlement" else "Confirm cash received")}
                    }
                }
                "exit_pending"->Button(enabled=!busy,onClick={act{store.close(test,row.id);message="Exit saved. Session closed."}},modifier=Modifier.fillMaxWidth()){Text("Confirm vehicle exit")}
            }
            TextButton(onClick={selected=null;quote=null}){Text("Close ticket view")}
        }
    }
    InfoCard("Manual entry","Confirm passage to open a session. Blank plate creates a no-read ticket.") {
        OutlinedTextField(value=plate,onValueChange={plate=it.take(24)},label={Text(if(test)"Demo vehicle (DEMO-001)" else "Verified vehicle plate")},singleLine=true,modifier=Modifier.fillMaxWidth(),enabled=!busy)
        Text("Started-hour tariff")
        Row(horizontalArrangement=Arrangement.spacedBy(6.dp)){listOf(0L,3000L,5000L).forEach{v->FilterChip(selected=rate==v,onClick={rate=v},label={Text(if(v==0L)"Free" else "₹"+v/100+"/h")})}}
        Text("Grace (full fee applies after grace)")
        Row(horizontalArrangement=Arrangement.spacedBy(6.dp)){listOf(0L,10L,15L).forEach{v->FilterChip(selected=grace==v,onClick={grace=v},label={Text("$v min")})}}
        Text("Maximum charge")
        Row(horizontalArrangement=Arrangement.spacedBy(6.dp)){listOf(-1L,10000L,20000L).forEach{v->FilterChip(selected=cap==v,onClick={cap=v},label={Text(if(v<0)"None" else "₹"+v/100)})}}
        Button(enabled=!busy&&snapshot!=null,onClick={act{
            val id=store.entry(test,plate,LocalTariff(rate,grace,cap));selected=store.find(test,id);quote=null
            message="Entry saved locally.";plate=""
        }},modifier=Modifier.fillMaxWidth()){Text("Confirm entry")}
    }
    InfoCard("Ticket lookup","Paste or enter a scanned ParkAI QR payload. Only the selected local workspace is searched.") {
        OutlinedTextField(value=ticketInput,onValueChange={ticketInput=it.take(100)},label={Text("Ticket QR payload")},singleLine=true,modifier=Modifier.fillMaxWidth(),enabled=!busy)
        TicketCamera(enabled = !busy) { payload -> ticketInput = ""; lookup(payload) }
        OutlinedButton(enabled = !busy && ticketInput.isNotBlank(), onClick = { lookup(ticketInput) },
            modifier = Modifier.fillMaxWidth()) { Text("Find ticket") }
    }
    InfoCard("Session history","Search by plate or ticket ID. Up to 100 records per page.") {
        OutlinedTextField(value=query,onValueChange={query=it.take(64);page=0},label={Text("Find session")},singleLine=true,modifier=Modifier.fillMaxWidth(),enabled=!busy)
        val rows=snapshot?.rows.orEmpty()
        if(snapshot==null) Text("Database loading or unavailable.")
        else if(rows.isEmpty()) Text("No matching sessions.")
        rows.forEach{row->
            OutlinedButton(enabled=!busy,onClick={selected=row;quote=null},modifier=Modifier.fillMaxWidth()){
                Column(Modifier.fillMaxWidth()){
                    Text(row.plate.ifBlank{"No-read"}+" · "+row.status.replace('_',' '))
                    Text(date(row.entryMs)+" · "+row.id.take(8),style=MaterialTheme.typography.bodySmall)
                }
            }
        }
        Row(horizontalArrangement=Arrangement.spacedBy(8.dp)){
            TextButton(enabled=!busy&&page>0,onClick={page--}){Text("Previous")}
            Text("Page "+(page+1),Modifier.padding(top=12.dp))
            TextButton(enabled=!busy&&rows.size==100,onClick={page++}){Text("Next")}
        }
    }
}
