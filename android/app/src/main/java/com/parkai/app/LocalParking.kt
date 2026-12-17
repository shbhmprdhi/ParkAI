package com.parkai.app

import android.content.Context
import androidx.room.Room
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.time.Instant
import java.time.ZoneId
import java.util.Locale
import java.util.UUID
import java.util.concurrent.Callable

internal data class LocalTariff(val rate: Long, val grace: Long, val cap: Long)
internal data class LocalQuote(val id: String, val revision: Long, val at: Long, val fee: Long)
internal data class LocalSummary(val open: Long, val pending: Long, val entries: Long, val cash: Long, val unread: Long)
internal data class LocalSnapshot(val summary: LocalSummary, val rows: List<LocalSession>)

internal object SessionRules {
    fun normalize(raw: String): String {
        val plate = raw.trim().uppercase(Locale.ROOT).replace(" ", "").replace("-", "")
        require(plate.isEmpty() || plate.matches(Regex("[A-Z0-9]{3,15}"))) { "Use 3–15 letters/numbers, or leave blank for a no-read ticket." }
        return plate
    }
    fun workspacePlate(test: Boolean, raw: String): String {
        val plate=normalize(raw)
        require(!test || plate.isEmpty() || plate.matches(Regex("DEMO[0-9]{3}"))) { "Demo mode accepts DEMO-001 style IDs or blank only." }
        require(test || !plate.matches(Regex("DEMO[0-9]{3}"))) { "Use demo mode for synthetic IDs." }
        return plate
    }
    fun quote(row: LocalSession, at: Long): LocalQuote {
        require(row.status == "active") { "Only active sessions can be quoted." }
        return LocalQuote(row.id,row.revision,at,ParkingFee.calculate(row.entryMs,at,row.ratePaise,row.graceMinutes,row.capPaise))
    }
    fun validateSettlement(row: LocalSession, q: LocalQuote, at: Long) {
        require(q.id == row.id && q.revision == row.revision && at >= q.at && at-q.at <= 300000) { "Quote expired or session changed. Calculate again." }
        require(quote(row,q.at).fee == q.fee) { "Fee mismatch." }
    }
    fun validateExit(row: LocalSession, at: Long) {
        require(row.status == "exit_pending" && row.paidAt?.let { at >= it } == true) { "Settlement or valid exit time required." }
    }
}
internal class LocalParking private constructor(private val db: ParkingDatabase, private val prefs: android.content.SharedPreferences) {
    companion object {
        @Volatile private var instance: LocalParking? = null
        fun get(context: Context): LocalParking = instance ?: synchronized(this) {
            instance ?: LocalParking(Room.databaseBuilder(context.applicationContext,ParkingDatabase::class.java,"parkai-local.db")
                .addMigrations(ParkingDatabase.FROM_1).build(),
                context.applicationContext.getSharedPreferences("site-limits",Context.MODE_PRIVATE)).also { instance = it }
        }
    }
    private val dao get() = db.sessions()
    private fun workspace(test: Boolean) = if(test) "local-demo" else "local-actual"
    fun capacity(test: Boolean) = prefs.getInt(workspace(test), 0).takeIf { it > 0 }

    suspend fun setCapacity(test: Boolean, limit: Int?) = withContext(Dispatchers.IO) {
        require(limit == null || limit in 1..100000)
        db.runInTransaction(Callable {
            require(limit == null || limit >= dao.openCount(workspace(test))) { "Limit is below current occupancy." }
            check(prefs.edit().putInt(workspace(test), limit ?: 0).commit()) { "Could not save capacity." }
        })
    }

    suspend fun queue(test: Boolean, page: Int) = withContext(Dispatchers.IO) {
        dao.unresolved(workspace(test), page * 30)
    }

    suspend fun resolve(test: Boolean, row: LocalSession, raw: String) = withContext(Dispatchers.IO) {
        val plate = SessionRules.workspacePlate(test, raw)
        require(plate.isNotEmpty()) { "Enter the verified plate." }
        val w = workspace(test)
        db.runInTransaction(Callable {
            if (row.status != "closed") {
                require(dao.openPlate(w, plate) == null) { "This vehicle already has an open ticket." }
            }
            check(dao.resolve(w, row.id, row.revision, plate, System.currentTimeMillis()) == 1) {
                "Ticket changed. Refresh and try again."
            }
        })
    }

    suspend fun snapshot(test: Boolean, query: String, page: Int): LocalSnapshot = withContext(Dispatchers.IO) {
        val w=workspace(test)
        val zone=ZoneId.of("Asia/Kolkata")
        val date=Instant.now().atZone(zone).toLocalDate()
        val start=date.atStartOfDay(zone).toInstant().toEpochMilli()
        val end=date.plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli()
        db.runInTransaction(Callable {
            LocalSnapshot(LocalSummary(dao.openCount(w),dao.pendingCount(w),dao.entries(w,start,end),dao.cash(w,start,end),dao.unread(w)),
                dao.search(w,query.trim().uppercase(Locale.ROOT).take(64),page.coerceIn(0,10000)*100))
        })
    }
    suspend fun entry(test: Boolean, raw: String, tariff: LocalTariff): String = withContext(Dispatchers.IO) {
        val w=workspace(test)
        val plate = SessionRules.workspacePlate(test, raw)
        val now=System.currentTimeMillis()
        ParkingFee.calculate(now,now,tariff.rate,tariff.grace,tariff.cap)
        db.runInTransaction(Callable {
            require(plate.isEmpty() || dao.openPlate(w,plate)==null) { "An open session already exists for this plate." }
            capacity(test)?.let { require(dao.openCount(w) < it) { "Capacity reached. Confirm exits before admitting another vehicle." } }
            val id=UUID.randomUUID().toString()
            dao.insert(LocalSession().apply {
                this.id=id;workspace=w;this.plate=plate;openKey=plate.ifEmpty { null }
                entryMs=now;ratePaise=tariff.rate;graceMinutes=tariff.grace;capPaise=tariff.cap
            })
            id
        })
    }
    suspend fun find(test:Boolean,id:String):LocalSession?=withContext(Dispatchers.IO){dao.find(workspace(test),id)}
    suspend fun quote(test:Boolean,id:String):LocalQuote=withContext(Dispatchers.IO){
        SessionRules.quote(requireNotNull(dao.find(workspace(test),id)){"Ticket not found."},System.currentTimeMillis())
    }
    suspend fun settle(test:Boolean,q:LocalQuote)=withContext(Dispatchers.IO){
        val w=workspace(test)
        db.runInTransaction(Callable {
            val row=requireNotNull(dao.find(w,q.id)){"Ticket not found."}
            val now=System.currentTimeMillis()
            SessionRules.validateSettlement(row,q,now)
            check(dao.settle(w,q.id,q.revision,q.fee,q.at,now,if(q.fee==0L)"not_required" else "cash_recorded")==1){"Session changed."}
        })
    }
    suspend fun close(test:Boolean,id:String)=withContext(Dispatchers.IO){
        val w=workspace(test)
        db.runInTransaction(Callable {
            val row=requireNotNull(dao.find(w,id)){"Ticket not found."}
            val now=System.currentTimeMillis()
            SessionRules.validateExit(row,now)
            check(dao.close(w,id,row.revision,now)==1){"Session changed."}
        })
    }
}
