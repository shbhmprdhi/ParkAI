package com.parkai.app

import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.fail
import org.junit.Test

class ParkingFeeTest {
    @Test fun sharedFeeFixtures() {
        val path = requireNotNull(System.getProperty("parkai.feeFixtures"))
        val lines = File(path).readLines().drop(1).filter { it.isNotBlank() }
        require(lines.size >= 17)
        for (line in lines) {
            val cols = line.split('\t')
            val (entry,exit,rate,grace,cap) = cols.drop(1).take(5).map { it.toLong() }
            val expected = cols.last().toLong()
            if (expected == -1L) {
                try {
                    ParkingFee.calculate(entry,exit,rate,grace,cap)
                    fail(cols[0] + ": invalid input accepted")
                } catch (_: IllegalArgumentException) { }
            } else assertEquals(cols[0], expected, ParkingFee.calculate(entry,exit,rate,grace,cap))
        }
    }
}
