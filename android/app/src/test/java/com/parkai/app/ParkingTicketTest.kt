package com.parkai.app

import java.io.File
import com.google.zxing.qrcode.decoder.Decoder
import org.junit.Assert.*
import org.junit.Test

class ParkingTicketTest {
    @Test fun sharedTicketFixtures(){
        val lines=File(requireNotNull(System.getProperty("parkai.ticketFixtures"))).readLines().drop(1)
        require(lines.size>=10)
        for(line in lines){
            val (payload,mode,expected)=line.split('\t')
            val test=mode=="D"
            if(expected=="INVALID"){
                try{ParkingTicket.parse(payload,test);fail(payload)}catch(_:IllegalArgumentException){}
            }else{
                assertEquals(expected,ParkingTicket.parse(payload,test))
                assertEquals(payload,ParkingTicket.payload(expected,test))
            }
        }
    }
    @Test fun generatedQrDecodes(){
        val id="00000000-0000-4000-8000-000000000001"
        val m=ParkingTicket.matrix(id,true)
        val bounds=m.enclosingRectangle
        val bits=Array(bounds[3]){y->BooleanArray(bounds[2]){x->m[x+bounds[0],y+bounds[1]]}}
        assertEquals(ParkingTicket.payload(id,true),Decoder().decode(bits).text)
    }
}
