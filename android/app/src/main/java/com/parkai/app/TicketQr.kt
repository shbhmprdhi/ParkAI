package com.parkai.app

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import kotlin.math.floor

@Composable
internal fun TicketQr(id:String,test:Boolean){
    val matrix=remember(id,test){ParkingTicket.matrix(id,test)}
    Canvas(Modifier.size(208.dp).semantics{contentDescription="Parking ticket QR, not a payment code"}){
        drawRect(Color.White)
        val cell=floor(size.minDimension/matrix.width).coerceAtLeast(1f)
        val left=floor((size.width-cell*matrix.width)/2)
        val top=floor((size.height-cell*matrix.height)/2)
        for(y in 0 until matrix.height)for(x in 0 until matrix.width){
            if(matrix[x,y])drawRect(Color.Black,Offset(left+x*cell,top+y*cell),Size(cell,cell))
        }
    }
}
