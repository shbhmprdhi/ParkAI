package com.parkai.app

import org.junit.Assert.*
import org.junit.Test

class SessionRulesTest {
    private fun row() = LocalSession().apply { id="ticket";entryMs=1000;ratePaise=3000;capPaise=-1;revision=1 }
    @Test fun normalizedPlate(){assertEquals("MH12AB1234",SessionRules.normalize(" mh12-ab 1234 "));assertEquals("",SessionRules.normalize(""))}
    @Test(expected=IllegalArgumentException::class) fun invalidPlate(){SessionRules.normalize("A!")}
    @Test fun frozenFee(){val r=row();val q=SessionRules.quote(r,9001000);assertEquals(9000L,q.fee);SessionRules.validateSettlement(r,q,9001001)}
    @Test(expected=IllegalArgumentException::class) fun staleQuote(){val r=row();val q=SessionRules.quote(r,2000);SessionRules.validateSettlement(r,q,302001)}
    @Test(expected=IllegalArgumentException::class) fun modifiedFee(){val r=row();SessionRules.validateSettlement(r,SessionRules.quote(r,2000).copy(fee=1),2000)}
    @Test(expected=IllegalArgumentException::class) fun changedRevision(){val r=row();val q=SessionRules.quote(r,2000);r.revision=2;SessionRules.validateSettlement(r,q,2000)}
    @Test(expected=IllegalArgumentException::class) fun unsettledExit(){SessionRules.validateExit(row(),2000)}
    @Test fun settledExit(){val r=row().apply{status="exit_pending";paidAt=2000};SessionRules.validateExit(r,2000)}
    @Test(expected=IllegalArgumentException::class) fun repeatedExit(){val r=row().apply{status="closed";paidAt=2000};SessionRules.validateExit(r,3000)}
    @Test fun workspacePlateNormalization() {
        assertEquals("DEMO001", SessionRules.workspacePlate(true, "demo-001"))
        assertEquals("", SessionRules.workspacePlate(false, ""))
    }
    @Test(expected=IllegalArgumentException::class) fun rejectRealInDemo() { SessionRules.workspacePlate(true, "AB123") }
    @Test(expected=IllegalArgumentException::class) fun rejectDemoInReal() { SessionRules.workspacePlate(false, "DEMO-002") }
}
