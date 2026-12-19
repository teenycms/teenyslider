#!/bin/sh
# Build dist/ from src/ (needs Node). Usage: sh build.sh
#   teenyslider.min.js/css       every style
#   teenyslider.core.min.js/css  Core: the 20 styles from v1.0
# A bundle is core + the chosen style modules + boot, minified inside one closure.
set -e
cd "$(dirname "$0")"
CORE="slide fade carousel filmstrip thumbs thumbs-vertical autoplay zoom product feature coverflow stack compare ticker gallery flap stories cube accordion polaroid"
ALL=$(ls src/styles/*.js | sed 's|.*/||; s|\.js$||')
tmp=$(mktemp -d)

bundle() { # bundle <name> <styles...>
  name=$1; shift
  { cat src/core.js; for s in "$@"; do cat "src/styles/$s.js"; done; cat src/boot.js; } > "$tmp/$name.js"
  { cat src/core.css; for s in "$@"; do [ -f "src/styles/$s.css" ] && cat "src/styles/$s.css"; done; true; } > "$tmp/$name.css"
  npx -y esbuild@0.28 "$tmp/$name.js" --minify --format=iife --target=es2020 --legal-comments=inline --log-level=warning --outfile="dist/$name.min.js"
  npx -y esbuild@0.28 "$tmp/$name.css" --minify --legal-comments=inline --log-level=warning --outfile="dist/$name.min.css"
}

# shellcheck disable=SC2086
bundle teenyslider $ALL
# shellcheck disable=SC2086
bundle teenyslider.core $CORE
rm -rf "$tmp"

for f in dist/*; do echo "$f: $(gzip -9c "$f" | wc -c) bytes gzipped"; done
