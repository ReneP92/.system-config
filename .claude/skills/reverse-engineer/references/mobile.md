# Mobile apps

Static analysis reads the package and never launches it. Manifest entries and decompiled text are static observations, not proof of execution or policy enforcement. Reflection, dynamic class loading, server-driven configuration and native code you did not read stay unknown.

## Android APK

Tools: `apktool` and `jadx` (both `brew install`, both need Java). Hash the APK into `inputs/SHA256SUMS` first.

1. **Package identity and declarations**: `apktool d -o raw/apktool inputs/app.apk`. Read `raw/apktool/AndroidManifest.xml` for the package name, version, permissions, exported activities, services, receivers and providers, intent filters (deep links), `usesCleartextTraffic` and the `networkSecurityConfig` reference.
2. **Network security config**: `raw/apktool/res/xml/<name>.xml`. Record trusted CAs, cleartext exceptions and `<pin-set>` entries with their domains.
3. **Code**: `jadx -d raw/jadx --show-bad-code inputs/app.apk`, then search `raw/jadx/sources` with `rg` for base URLs, `Retrofit`/`OkHttp` builders and `@GET`/`@POST` annotations, `CertificatePinner`, API keys, analytics and ad SDK package names, and WebView `addJavascriptInterface`. Cite class and method (and file and line in the jadx output) for each finding. jadx output for obfuscated builds has renamed symbols; cite the names as they appear and note obfuscation as a boundary. With an R8/ProGuard `mapping.txt`, rerun jadx with `--mappings-path mapping.txt -Prename-mappings.invert=yes` (without `invert` jadx 1.5 loads the file but renames nothing), and note that the mapping's link to this build is unverified.
4. **Resources and assets**: `res/values/strings.xml`, `assets/` config files, bundled JSON, Firebase and Google services config (`google-services` values in `strings.xml`), and embedded certificates.
5. **Native libraries**: list `lib/<abi>/*.so`. Use `strings` and exported symbol names (`nm -D` or `objdump -T` when available) for hints, and record JNI methods as boundaries unless the user asks for native analysis.
6. **Signing**: `apksigner verify --print-certs` (Android SDK build-tools) when available. Without it, a `META-INF/*.RSA|EC|DSA` certificate shows only v1 signing; its absence does not mean unsigned, since v2+ signatures live in the APK Signing Block, so record the signer as unknown. Signing identity is identity and integrity information, not a trust verdict.
7. **Storage**: what the app can store is static evidence (SharedPreferences names, Room/SQLite schemas and migrations, files written, `allowBackup` and backup rules). What it has stored on a real device is unknown without device access.

Incoming references found with `rg` are static candidates. Calls through reflection, interfaces or generated code may be missed; say so before claiming a method is unused.

## iOS IPA

Tools: `unzip`, `plutil` and `codesign` ship with macOS; `otool` and `strings` need the Xcode Command Line Tools (`xcode-select -p`). Hash the IPA first.

1. `unzip -q inputs/app.ipa -d raw/ipa`, then find `Payload/<App>.app`.
2. `plutil -p Info.plist`: bundle ID, version, URL schemes (`CFBundleURLTypes`), `LSApplicationQueriesSchemes`, App Transport Security (`NSAppTransportSecurity` exceptions), background modes and usage description strings (which declare intended permissions).
3. Entitlements: `codesign -d --entitlements - <App>.app` for associated domains, app groups, keychain groups and push.
4. Executable: `otool -L` lists linked frameworks either way, since load commands are not encrypted. Then `otool -l <binary> | rg -A4 LC_ENCRYPTION_INFO`: a nonzero `cryptid` means App Store encryption still covers the code and string sections, so `strings` and code analysis see ciphertext; record that as a boundary and do not attempt decryption. If `cryptid` is 0, use `strings` for URLs and keys.
5. `Frameworks/` (each embedded framework binary has its own encryption state; check it the same way), embedded plists and bundled JSON or config files for SDKs and endpoints.
6. Storage: entitlements (app groups, keychain groups) and Core Data models (`*.momd`) show what the app can store. What it has stored on a device is unknown without device access.

## Runtime observation (only on request)

Run this only when the user asked for runtime evidence, on a device or emulator they control.

- Proxy the device through mitmproxy and install its CA as the user's setup allows. Apps targeting API 24 or higher (`targetSdkVersion` in `raw/apktool/apktool.yml`) ignore user CAs unless their network security config trusts them; that is a boundary, not a problem to work around.
- Certificate pinning that blocks interception is recorded as an unknown with the pinned domains from the static evidence. Do not bypass pinning (Frida hooks, patched APKs) unless the user explicitly asks and owns or is authorized to test the app.
- Record the device, OS version, app version, account used and flows exercised, then analyze the capture with [web-and-api.md](web-and-api.md).
