#!/bin/sh
# Renders the PNG icons from public/icon.svg with headless Chrome (full-bleed; iOS rounds the corners itself).
set -e
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP="$(mktemp -d)"
sed 's/rx="104"/rx="0"/' public/icon.svg > "$TMP/icon.svg"
for size in 180 192 512; do
  printf '<html><body style="margin:0"><img src="icon.svg" width="%s" height="%s"></body></html>' "$size" "$size" > "$TMP/i.html"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size="$size,$size" --screenshot="$TMP/$size.png" "file://$TMP/i.html" >/dev/null 2>&1
done
cp "$TMP/180.png" public/apple-touch-icon.png
cp "$TMP/192.png" public/icon-192.png
cp "$TMP/512.png" public/icon-512.png
rm -rf "$TMP"
echo "Icons written."
