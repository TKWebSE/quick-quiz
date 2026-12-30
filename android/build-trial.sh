#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
sdk="${ANDROID_HOME:?Set ANDROID_HOME}"
tools="$sdk/build-tools/35.0.0"
jar="$sdk/platforms/android-35/android.jar"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work"/{assets,res/drawable-nodpi,classes,dex}
cp index.html app.js quiz.js "$work/assets/"
mkdir -p "$work/assets/mascot/hoshiguga"
cp -R mascot/hoshiguga/{assets,guga-motion.css} "$work/assets/mascot/hoshiguga/"
icon=art/icon.png
if [[ ! -f "$icon" ]]; then icon=mascot/hoshiguga/assets/icon.png; fi
cp "$icon" "$work/res/drawable-nodpi/icon.png"
python3 - "$work/AndroidManifest.xml" <<'PY'
import sys, xml.etree.ElementTree as ET
ns = 'http://schemas.android.com/apk/res/android'
ET.register_namespace('android', ns)
manifest = ET.parse('android/AndroidManifest.xml')
root = manifest.getroot()
if root.get('package') != 'jp.tkwebse.quickquiz.fe':
    sys.exit('Unexpected base package')
root.set('package', 'jp.tkwebse.quickquiz.fe.trial')
root.set('{%s}versionName' % ns, '2.0-trial')
app = root.find('application')
app.set('{%s}label' % ns, '基本情報クイズ 試用版')
app.set('{%s}debuggable' % ns, 'true')
manifest.write(sys.argv[1], encoding='UTF-8', xml_declaration=True)
PY
"$tools/aapt2" compile --dir "$work/res" -o "$work/res.zip"
"$tools/aapt2" link -o "$work/base.apk" -I "$jar" --manifest "$work/AndroidManifest.xml" -A "$work/assets" "$work/res.zip"
javac --release 8 -encoding UTF-8 -cp "$jar" -d "$work/classes" android/MainActivity.java
"$tools/d8" --lib "$jar" --min-api 28 --output "$work/dex" "$work"/classes/jp/tkwebse/quickquiz/*.class
(cd "$work/dex"; zip -q "$work/base.apk" classes.dex)
"$tools/zipalign" -f 4 "$work/base.apk" "$work/aligned.apk"
export TEMP_PASS=$(openssl rand -hex 24)
keytool -genkeypair -keystore "$work/trial.p12" -storepass:env TEMP_PASS -alias trial \
  -dname "CN=Android Debug,O=Android,C=US" -keyalg RSA -keysize 2048 -validity 3650
apk=QuickQuiz-FE-2.0-trial.apk
"$tools/apksigner" sign --ks "$work/trial.p12" --ks-pass env:TEMP_PASS --out "$apk" "$work/aligned.apk"
"$tools/apksigner" verify --verbose --print-certs "$apk"
"$tools/aapt2" dump badging "$apk" > "$work/info"
grep "^package: name='jp.tkwebse.quickquiz.fe.trial' versionCode='2' versionName='2.0-trial'" "$work/info"
grep '^application-debuggable' "$work/info"
if grep '^uses-permission' "$work/info"; then exit 1; fi
for f in index.html app.js quiz.js; do unzip -p "$apk" "assets/$f" | cmp - "$f"; done
sha256sum "$apk"
