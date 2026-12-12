#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
# dist is the generated Cloudflare Pages output. Rebuild it so removed QR images disappear.
rm -rf dist
mkdir -p dist/src-tauri
cp index.html dist/
cp src-tauri/sheet.js src-tauri/board.js src-tauri/subscriptions.js \
   src-tauri/subscriptions.css src-tauri/interface-text.csv dist/src-tauri/
cp -R qr dist/
