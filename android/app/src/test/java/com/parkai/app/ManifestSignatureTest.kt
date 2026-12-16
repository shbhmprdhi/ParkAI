package com.parkai.app

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.security.KeyPairGenerator
import java.security.Signature
import java.security.spec.ECGenParameterSpec

class ManifestSignatureTest {
    private fun key(curve: String = "secp256r1") =
        KeyPairGenerator.getInstance("EC").apply { initialize(ECGenParameterSpec(curve)) }.generateKeyPair()
    private val signer = key()
    private val bytes = "{\"schemaVersion\":1}".toByteArray(Charsets.UTF_8)
    private val signature = Signature.getInstance("SHA256withECDSA").run {
        initSign(signer.private)
        update(bytes)
        sign()
    }
    @Test fun exactBytes() = assertTrue(ManifestSignature.verify(bytes, signature, signer.public.encoded))
    @Test fun tamperedBytes() = assertFalse(ManifestSignature.verify(bytes + 32.toByte(), signature, signer.public.encoded))
    @Test fun wrongKey() = assertFalse(ManifestSignature.verify(bytes, signature, key().public.encoded))
    @Test fun missingKey() = assertFalse(ManifestSignature.verify(bytes, signature, null))
    @Test fun malformedSignature() = assertFalse(ManifestSignature.verify(bytes, ByteArray(20), signer.public.encoded))
    @Test fun oversizedPayload() = assertFalse(ManifestSignature.verify(ByteArray(65537), signature, signer.public.encoded))
    @Test fun wrongCurve() = assertFalse(ManifestSignature.verify(bytes, signature, key("secp384r1").public.encoded))
}
