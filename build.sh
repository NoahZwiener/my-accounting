#!/bin/bash
# Manual APK build without Gradle: javac + d8 + aapt2 + zipalign + apksigner.
# Requires: JDK 17, Android SDK build-tools 34.0.0 and platform android-34.
# Env vars:
#   ANDROID_SDK   path to Android SDK (default: $HOME/Android/Sdk)
#   JAVA_HOME     path to JDK (default: system java)
#   KEYSTORE      path to your signing keystore (default: ./myaccounting.keystore,
#                 generated on first run if missing; keep it private, never commit it)
#   KEYSTORE_PASS keystore/key password (default: change-me)
set -e
cd "$(dirname "$0")"
SDK=${ANDROID_SDK:-$HOME/Android/Sdk}
BT=$SDK/build-tools/34.0.0
AJAR=$SDK/platforms/android-34/android.jar
PROJ=project
OUT=out
KS=${KEYSTORE:-./myaccounting.keystore}
KS_PASS=${KEYSTORE_PASS:-change-me}
rm -rf $OUT && mkdir -p $OUT/classes $OUT/dex $OUT/res-compiled
(cd $PROJ && $BT/aapt2 compile --dir res -o ../$OUT/res-compiled)
$BT/aapt2 link -o $OUT/base.apk -I $AJAR --manifest $PROJ/AndroidManifest.xml -A $PROJ/assets $OUT/res-compiled/*.flat
javac -encoding UTF-8 -source 11 -target 11 -cp $AJAR -d $OUT/classes $(find $PROJ/src -name '*.java')
$BT/d8 --lib $AJAR --min-api 26 --output $OUT/dex $(find $OUT/classes -name '*.class')
cp $OUT/base.apk $OUT/unsigned.apk
(cd $OUT/dex && zip -q ../unsigned.apk classes.dex)
$BT/zipalign -f -p 4 $OUT/unsigned.apk $OUT/aligned.apk
if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -alias myaccounting -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$KS_PASS" -keypass "$KS_PASS" -dname "CN=MyAccounting, O=Personal, C=CN"
  echo "keystore created at $KS - back it up, upgrades must use the same key"
fi
$BT/apksigner sign --ks "$KS" --ks-pass pass:"$KS_PASS" --key-pass pass:"$KS_PASS" --out zhangfangxiansheng.apk $OUT/aligned.apk
$BT/apksigner verify --verbose zhangfangxiansheng.apk | head -8
$BT/aapt2 dump badging zhangfangxiansheng.apk | head -6
ls -la zhangfangxiansheng.apk
