#!/bin/bash
set -e

BIN=/Users/sam.kirby/Documents/Projects/secretary-app/src-tauri/bin/audiotapmanager-aarch64-apple-darwin
ZIP=/Users/sam.kirby/Documents/Projects/secretary-app/src-tauri/bin/audiotapmanager.zip

echo "🗂️ Permissioning $BIN..."
chmod +x $BIN
echo "🔏 Code signing $BIN..."
# Codesigning with `AudioTap.entitlements`
codesign --force --timestamp --options runtime \
  --entitlements /Users/sam.kirby/Documents/Projects/secretary-app/src-tauri/bin/AudioTap.entitlements \
  --sign "Developer ID Application: Secretary Corporation (DCU3FRZ7A4)" \
  /Users/sam.kirby/Documents/Projects/secretary-app/src-tauri/bin/audiotapmanager-aarch64-apple-darwin
codesign -dvvv $BIN
echo "✅ Successfully code signed $BIN with entitlements."


ditto -c -k --keepParent $BIN $ZIP

echo "✍️ Notarizing $BIN..."
xcrun notarytool submit $ZIP \
  --apple-id "nick@secretary.so" \
  --team-id "DCU3FRZ7A4" \
  --password odib-dodu-eloy-orrs"" \
  --wait
echo "✅ Successfully notarized $BIN."

echo "📌 Stapling notarization ticket..."
xcrun stapler staple $BIN

echo "Done"
