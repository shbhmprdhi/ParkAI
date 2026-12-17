package com.parkai.app

import com.google.zxing.BinaryBitmap
import com.google.zxing.PlanarYUVLuminanceSource
import com.google.zxing.ReaderException
import com.google.zxing.common.HybridBinarizer
import com.google.zxing.qrcode.QRCodeReader
import java.nio.ByteBuffer

// CameraX Y planes can contain row padding, including a truncated final row.
internal fun decodeFrame(buffer: ByteBuffer, width: Int, height: Int, stride: Int, pixel: Int): String? {
    val src = buffer.duplicate()
    val start = src.position()
    val bytes = ByteArray(width * height)
    for (y in 0 until height) {
        val offset = start + y * stride
        if (pixel == 1) {
            src.position(offset)
            src.get(bytes, y * width, width)
        } else for (x in 0 until width) bytes[y * width + x] = src.get(offset + x * pixel)
    }
    val source = PlanarYUVLuminanceSource(bytes, width, height, 0, 0, width, height, false)
    return try {
        QRCodeReader().decode(BinaryBitmap(HybridBinarizer(source))).text
    } catch (_: ReaderException) { null }
}
