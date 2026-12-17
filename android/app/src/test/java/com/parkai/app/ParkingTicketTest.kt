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
    @Test fun paddedCameraFrame() {
        val id = "00000000-0000-4000-8000-000000000001"
        val code = ParkingTicket.matrix(id, true)
        val width = code.width * 6
        val stride = width + 13
        val frame = java.nio.ByteBuffer.allocate(stride * (width - 1) + width)
        for (y in 0 until width) for (x in 0 until width) {
            frame.put(y * stride + x, if (code[x / 6, y / 6]) 0.toByte() else (-1).toByte())
        }
        assertEquals(ParkingTicket.payload(id, true), decodeFrame(frame, width, width, stride, 1))
        assertEquals(0, frame.position())
    }
    @Test fun noCodeInFrame() {
        assertNull(decodeFrame(java.nio.ByteBuffer.allocate(6400), 80, 80, 80, 1))
    }
}
