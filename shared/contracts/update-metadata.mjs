/** Preflight only. Never authorizes download or installation. */
export function checkMetadata(m, device) {
  if (!m || typeof m !== "object" || Array.isArray(m)) return "invalid";
  const keys = ["schemaVersion","channel","packageName","versionCode","versionName","minSdk","abi","sizeBytes","sha256","url"];
  if (Object.keys(m).length !== keys.length || !keys.every(k=>Object.hasOwn(m,k))) return "invalid";
  if (m.schemaVersion!==1 || m.packageName!=="com.parkai.app" || !["stable","beta","nightly"].includes(m.channel)) return "invalid";
  if (!Number.isSafeInteger(m.versionCode)||m.versionCode<1||m.versionCode>2100000000||typeof m.versionName!=="string"||!/^\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?$/.test(m.versionName)) return "invalid";
  if (!Number.isSafeInteger(m.minSdk)||m.minSdk<29||!["arm64-v8a","x86_64","universal"].includes(m.abi)||!Number.isSafeInteger(m.sizeBytes)||m.sizeBytes<1||m.sizeBytes>2147483648||typeof m.sha256!=="string"||!/^[a-f0-9]{64}$/.test(m.sha256)) return "invalid";
  if (typeof m.url!=="string"||m.url!=="https://github.com/shbhmprdhi/ParkAI/releases/download/android-v"+m.versionName+"/ParkAI-"+m.versionName+"-"+m.abi+".apk") return "invalid";
  if (device.channel!==m.channel || device.sdk<m.minSdk || (m.abi!=="universal"&&device.abi!==m.abi)) return "incompatible";
  if (m.versionCode<=device.versionCode) return "not-newer";
  return "metadata-only";
}
