package com.parkai.app
import com.google.zxing.BarcodeFormat
import com.google.zxing.EncodeHintType
import com.google.zxing.common.BitMatrix
import com.google.zxing.qrcode.QRCodeWriter
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel

internal object ParkingTicket {
    private val uuid = Regex("[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}")
    fun payload(id:String,test:Boolean):String {
        require(uuid.matches(id)) {"Invalid ticket identifier."}
        return "PARKAI:1:"+(if(test)"D" else "A")+":"+id
    }
    fun parse(text:String,test:Boolean):String {
        val p=text.trim().split(":")
        require(p.size==4&&p[0]=="PARKAI"&&p[1]=="1"&&p[2]==(if(test)"D" else "A")&&uuid.matches(p[3])) {"Invalid ticket or wrong workspace."}
        return p[3]
    }
    fun matrix(id:String,test:Boolean):BitMatrix = QRCodeWriter().encode(payload(id,test),BarcodeFormat.QR_CODE,1,1,mapOf(EncodeHintType.MARGIN to 4,EncodeHintType.ERROR_CORRECTION to ErrorCorrectionLevel.M))
}
