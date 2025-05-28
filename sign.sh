#!/bin/bash
set -euo pipefail

# === Configuration ===
TEAM_ID="DCU3FRZ7A4"

# Check if app path is provided as argument
if [ $# -eq 0 ]; then
    echo "Error: No application path provided."
    echo "Usage: $0 <path/to/app>"
    exit 1
fi

APP_PATH="$1"

echo "🗂️  [1/2] Setting binary permissions..."
chmod +x "$APP_PATH"

echo "🔏 [2/2] Code signing binary with hardened runtime and entitlements..."
codesign --deep --force --options runtime --timestamp --sign "Developer ID Application: Secretary Corporation ($TEAM_ID)" "$APP_PATH"

echo "🧪 Verifying code signature..."
codesign --verify --deep --strict --verbose=2 "$APP_PATH"
