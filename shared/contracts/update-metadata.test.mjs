import {test} from "node:test";
import assert from "node:assert/strict";
import {checkMetadata} from "./update-metadata.mjs";
const cases = [
  [
    "valid metadata is not trusted",
    {
      "schemaVersion": 1,
      "channel": "stable",
      "packageName": "com.parkai.app",
      "versionCode": 2,
      "versionName": "0.1.0",
      "minSdk": 29,
      "abi": "arm64-v8a",
      "sizeBytes": 1000,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "url": "https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0/ParkAI-0.1.0-arm64-v8a.apk"
    },
    {
      "channel": "stable",
      "sdk": 35,
      "abi": "arm64-v8a",
      "versionCode": 1
    },
    "metadata-only"
  ],
  [
    "wrong package",
    {
      "schemaVersion": 1,
      "channel": "stable",
      "packageName": "other",
      "versionCode": 2,
      "versionName": "0.1.0",
      "minSdk": 29,
      "abi": "arm64-v8a",
      "sizeBytes": 1000,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "url": "https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0/ParkAI-0.1.0-arm64-v8a.apk"
    },
    {
      "channel": "stable",
      "sdk": 35,
      "abi": "arm64-v8a",
      "versionCode": 1
    },
    "invalid"
  ],
  [
    "archive URL",
    {
      "schemaVersion": 1,
      "channel": "stable",
      "packageName": "com.parkai.app",
      "versionCode": 2,
      "versionName": "0.1.0",
      "minSdk": 29,
      "abi": "arm64-v8a",
      "sizeBytes": 1000,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "url": "https://github.com/shbhmprdhi/ParkAI/releases/download/archive-0.1.0/ParkAI-0.1.0-arm64-v8a.apk"
    },
    {
      "channel": "stable",
      "sdk": 35,
      "abi": "arm64-v8a",
      "versionCode": 1
    },
    "invalid"
  ],
  [
    "untrusted host",
    {
      "schemaVersion": 1,
      "channel": "stable",
      "packageName": "com.parkai.app",
      "versionCode": 2,
      "versionName": "0.1.0",
      "minSdk": 29,
      "abi": "arm64-v8a",
      "sizeBytes": 1000,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "url": "https://example.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0/ParkAI-0.1.0-arm64-v8a.apk"
    },
    {
      "channel": "stable",
      "sdk": 35,
      "abi": "arm64-v8a",
      "versionCode": 1
    },
    "invalid"
  ],
  [
    "downgrade",
    {
      "schemaVersion": 1,
      "channel": "stable",
      "packageName": "com.parkai.app",
      "versionCode": 2,
      "versionName": "0.1.0",
      "minSdk": 29,
      "abi": "arm64-v8a",
      "sizeBytes": 1000,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "url": "https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0/ParkAI-0.1.0-arm64-v8a.apk"
    },
    {
      "channel": "stable",
      "sdk": 35,
      "abi": "arm64-v8a",
      "versionCode": 3
    },
    "not-newer"
  ],
  [
    "same version",
    {
      "schemaVersion": 1,
      "channel": "stable",
      "packageName": "com.parkai.app",
      "versionCode": 2,
      "versionName": "0.1.0",
      "minSdk": 29,
      "abi": "arm64-v8a",
      "sizeBytes": 1000,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "url": "https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0/ParkAI-0.1.0-arm64-v8a.apk"
    },
    {
      "channel": "stable",
      "sdk": 35,
      "abi": "arm64-v8a",
      "versionCode": 2
    },
    "not-newer"
  ],
  [
    "wrong ABI",
    {
      "schemaVersion": 1,
      "channel": "stable",
      "packageName": "com.parkai.app",
      "versionCode": 2,
      "versionName": "0.1.0",
      "minSdk": 29,
      "abi": "arm64-v8a",
      "sizeBytes": 1000,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "url": "https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0/ParkAI-0.1.0-arm64-v8a.apk"
    },
    {
      "channel": "stable",
      "sdk": 35,
      "abi": "x86_64",
      "versionCode": 1
    },
    "incompatible"
  ],
  [
    "wrong SDK",
    {
      "schemaVersion": 1,
      "channel": "stable",
      "packageName": "com.parkai.app",
      "versionCode": 2,
      "versionName": "0.1.0",
      "minSdk": 29,
      "abi": "arm64-v8a",
      "sizeBytes": 1000,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "url": "https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0/ParkAI-0.1.0-arm64-v8a.apk"
    },
    {
      "channel": "stable",
      "sdk": 28,
      "abi": "arm64-v8a",
      "versionCode": 1
    },
    "incompatible"
  ],
  [
    "wrong channel",
    {
      "schemaVersion": 1,
      "channel": "stable",
      "packageName": "com.parkai.app",
      "versionCode": 2,
      "versionName": "0.1.0",
      "minSdk": 29,
      "abi": "arm64-v8a",
      "sizeBytes": 1000,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "url": "https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0/ParkAI-0.1.0-arm64-v8a.apk"
    },
    {
      "channel": "beta",
      "sdk": 35,
      "abi": "arm64-v8a",
      "versionCode": 1
    },
    "incompatible"
  ],
  [
    "missing hash",
    {
      "schemaVersion": 1,
      "channel": "stable",
      "packageName": "com.parkai.app",
      "versionCode": 2,
      "versionName": "0.1.0",
      "minSdk": 29,
      "abi": "arm64-v8a",
      "sizeBytes": 1000,
      "sha256": "",
      "url": "https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0/ParkAI-0.1.0-arm64-v8a.apk"
    },
    {
      "channel": "stable",
      "sdk": 35,
      "abi": "arm64-v8a",
      "versionCode": 1
    },
    "invalid"
  ],
  [
    "invalid size",
    {
      "schemaVersion": 1,
      "channel": "stable",
      "packageName": "com.parkai.app",
      "versionCode": 2,
      "versionName": "0.1.0",
      "minSdk": 29,
      "abi": "arm64-v8a",
      "sizeBytes": 0,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "url": "https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0/ParkAI-0.1.0-arm64-v8a.apk"
    },
    {
      "channel": "stable",
      "sdk": 35,
      "abi": "arm64-v8a",
      "versionCode": 1
    },
    "invalid"
  ],
  [
    "unknown field",
    {
      "schemaVersion": 1,
      "channel": "stable",
      "packageName": "com.parkai.app",
      "versionCode": 2,
      "versionName": "0.1.0",
      "minSdk": 29,
      "abi": "arm64-v8a",
      "sizeBytes": 1000,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "url": "https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0/ParkAI-0.1.0-arm64-v8a.apk",
      "extra": true
    },
    {
      "channel": "stable",
      "sdk": 35,
      "abi": "arm64-v8a",
      "versionCode": 1
    },
    "invalid"
  ],
  [
    "invalid object",
    null,
    {
      "channel": "stable",
      "sdk": 35,
      "abi": "arm64-v8a",
      "versionCode": 1
    },
    "invalid"
  ],
  [
    "invalid version",
    {
      "schemaVersion": 1,
      "channel": "stable",
      "packageName": "com.parkai.app",
      "versionCode": 1.5,
      "versionName": "0.1.0",
      "minSdk": 29,
      "abi": "arm64-v8a",
      "sizeBytes": 1000,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "url": "https://github.com/shbhmprdhi/ParkAI/releases/download/android-v0.1.0/ParkAI-0.1.0-arm64-v8a.apk"
    },
    {
      "channel": "stable",
      "sdk": 35,
      "abi": "arm64-v8a",
      "versionCode": 1
    },
    "invalid"
  ]
];
for (const [name, manifest, device, expected] of cases) test(name, () => assert.equal(checkMetadata(manifest, device), expected));
