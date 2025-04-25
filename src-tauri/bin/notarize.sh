#!/bin/bash
set -e

BIN=./audiotapmanager
ZIP=./audiotapmanager.zip

codesign --force --timestamp --options=runtime \
  --sign "Developer ID Application: Secretary Corporation (DCU3FRZ7A4)" $BIN

ditto -c -k --keepParent $BIN $ZIP

xcrun notarytool submit $ZIP \
  --apple-id "nick@secretary.so" \
  --team-id "DCU3FRZ7A4" \
  --password "odib-dodu-eloy-orrs" \
  --wait

xcrun stapler staple $BIN

