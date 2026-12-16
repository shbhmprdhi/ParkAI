package com.parkai.app

/** Integer paise, started-hour tariff v1. No floating-point money. */
internal object ParkingFee {
    fun calculate(entry: Long, exit: Long, rate: Long, grace: Long, cap: Long): Long {
        require(entry >= 0 && exit >= entry && exit <= 9007199254740991L &&
            exit-entry <= 31536000000L && rate in 0L..10000000L &&
            grace in 0L..1440L && cap in -1L..10000000000L)
        val elapsed = exit-entry
        if (elapsed == 0L || elapsed <= grace*60000 || rate == 0L) return 0L
        val fee = ((elapsed-1)/3600000+1)*rate
        return if (cap == -1L) fee else minOf(fee,cap)
    }
}
