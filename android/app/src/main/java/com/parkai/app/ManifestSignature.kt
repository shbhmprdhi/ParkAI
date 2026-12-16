package com.parkai.app

import java.security.AlgorithmParameters
import java.security.GeneralSecurityException
import java.security.KeyFactory
import java.security.Signature
import java.security.interfaces.ECPublicKey
import java.security.spec.ECGenParameterSpec
import java.security.spec.ECParameterSpec
import java.security.spec.X509EncodedKeySpec

/** Cryptographic preflight only. The key MUST come from trusted app configuration, never a release. */
internal object ManifestSignature {
    private const val MAX_MANIFEST_BYTES = 65536
    fun verify(exactBytes: ByteArray, detachedDerSignature: ByteArray, pinnedSpki: ByteArray?): Boolean {
        if (exactBytes.isEmpty() || exactBytes.size > MAX_MANIFEST_BYTES ||
            detachedDerSignature.size !in 8..80 || pinnedSpki == null ||
            pinnedSpki.size !in 64..256) return false
        return try {
            val key = KeyFactory.getInstance("EC")
                .generatePublic(X509EncodedKeySpec(pinnedSpki)) as? ECPublicKey ?: return false
            val expected = AlgorithmParameters.getInstance("EC").apply {
                init(ECGenParameterSpec("secp256r1"))
            }.getParameterSpec(ECParameterSpec::class.java)
            val actual = key.params
            if (actual.curve != expected.curve || actual.generator != expected.generator ||
                actual.order != expected.order || actual.cofactor != expected.cofactor) return false
            Signature.getInstance("SHA256withECDSA").run {
                initVerify(key)
                update(exactBytes)
                verify(detachedDerSignature)
            }
        } catch (_: GeneralSecurityException) {
            false
        } catch (_: IllegalArgumentException) {
            false
        }
    }
}
