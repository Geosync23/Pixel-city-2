#!/bin/bash
# Maple Bay -> Android APK (owner msg 296). Wraps dist/index.html in a one-WebView app, built with Google's own tools only (no Gradle).
#   SDK=<dir with build-tools (android-15/) and platform (android-35/) unpacked>  KEYSTORE=<file OUTSIDE the repo>  KS_PASS=<password>  tools/apk/build.sh <versionCode> "<versionName>"
# Tools: https://dl.google.com/android/repository/build-tools_r35.0.1_linux.zip and platform-35_r02.zip (dl.google.com must be allowed in the environment).
# THE SIGNING KEY IS NEVER IN THE REPO (owner: "do not put any key on GitHub"): this script refuses a keystore inside the repository, and .gitignore
# blocks *.jks / *.keystore / *.apk. An update only installs over the old app if it is signed with the SAME key, so the owner keeps the keystore file.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; A="$ROOT/tools/apk"; VC="${1:?versionCode}"; VN="${2:?versionName}"
BT="$SDK/android-15"; JAR="$SDK/android-35/android.jar"; W="${WORK:-$(mktemp -d)}"; OUT="${OUT:-$ROOT/out/apk}"
case "$(realpath "$KEYSTORE")" in "$ROOT"/*) echo "refusing: the keystore must live outside the repository"; exit 1;; esac
rm -rf "$W/b"; mkdir -p "$W/b/assets" "$W/b/classes" "$W/b/gen" "$OUT"
cp "$ROOT/dist/index.html" "$W/b/assets/index.html"
sed "s/@VERSION_CODE@/$VC/; s/@VERSION_NAME@/$VN/" "$A/AndroidManifest.xml" > "$W/b/AndroidManifest.xml"
"$BT/aapt2" compile --dir "$A/res" -o "$W/b/res.zip"
"$BT/aapt2" link -o "$W/b/base.apk" -I "$JAR" --manifest "$W/b/AndroidManifest.xml" -A "$W/b/assets" --java "$W/b/gen" "$W/b/res.zip"
javac -nowarn --release 11 -cp "$JAR" -d "$W/b/classes" $(find "$A/src" "$W/b/gen" -name '*.java')
"$BT/d8" --release --min-api 24 --lib "$JAR" --output "$W/b" $(find "$W/b/classes" -name '*.class')
(cd "$W/b" && zip -q -j base.apk classes.dex)
"$BT/zipalign" -f -p 4 "$W/b/base.apk" "$W/b/aligned.apk"
NAME="MapleBay-$(echo "$VN" | tr ' ' '-' | tr -cd 'A-Za-z0-9.-').apk"
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass env:KS_PASS --key-pass env:KS_PASS --out "$OUT/$NAME" "$W/b/aligned.apk"
rm -f "$OUT/$NAME.idsig"; "$BT/apksigner" verify --verbose "$OUT/$NAME" | head -6; "$BT/aapt2" dump badging "$OUT/$NAME" | head -4; ls -la "$OUT/$NAME"
