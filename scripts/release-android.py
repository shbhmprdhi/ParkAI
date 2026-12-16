"""Build a signed update envelope for the owner-authorized beta APK."""
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

apk, key, pub = map(Path, sys.argv[1:])
version = os.environ["PARKAI_VERSION_NAME"]
code = int(os.environ["PARKAI_VERSION_CODE"])
assert re.fullmatch(r"0\.1\.0-alpha\.[0-9]+", version)
assert 1 <= code <= 2100000000
assert apk.name == f"ParkAI-{version}-universal.apk"
size = apk.stat().st_size
assert 0 < size <= 2147483648
with apk.open("rb") as stream:
    digest = hashlib.file_digest(stream, "sha256").hexdigest()
metadata = {
    "schemaVersion": 1, "channel": "beta", "packageName": "com.parkai.app",
    "versionCode": code, "versionName": version, "minSdk": 29, "abi": "universal",
    "sizeBytes": size, "sha256": digest,
    "url": f"https://github.com/shbhmprdhi/ParkAI/releases/download/android-v{version}/{apk.name}",
}
notes = []
heading_seen = False
for line in Path("CHANGELOG.md").read_text(encoding="utf-8").splitlines():
    if line.startswith("## "):
        if heading_seen:
            break
        heading_seen = True
    elif heading_seen and line.startswith("- "):
        notes.append(line[2:][:500])
payload = json.dumps({"metadata": metadata, "notes": notes[:30]}, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
assert 0 < len(payload) <= 65536
with tempfile.TemporaryDirectory() as tmp:
    source, sig, pem = (Path(tmp) / x for x in ("payload.json", "signature.der", "public.pem"))
    source.write_bytes(payload)
    subprocess.run(["openssl", "pkey", "-pubin", "-inform", "DER", "-in", str(pub), "-out", str(pem)], check=True)
    subprocess.run(["openssl", "dgst", "-sha256", "-sign", str(key), "-out", str(sig), str(source)], check=True)
    subprocess.run(["openssl", "dgst", "-sha256", "-verify", str(pem), "-signature", str(sig), str(source)], check=True)
    signature = sig.read_bytes()
assert 8 <= len(signature) <= 80
envelope = {"payload": base64.b64encode(payload).decode("ascii"), "signature": base64.b64encode(signature).decode("ascii")}
(apk.parent / "update.json").write_text(json.dumps(envelope, separators=(",", ":")), encoding="utf-8")
