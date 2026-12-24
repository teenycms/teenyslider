#!/bin/sh
# Build dist/ from src/ (needs Node). Usage: sh build.sh
#   teenyslider.min.js/css          every style
#   teenyslider.core.min.js/css     Core: the engine and the 20 styles from v1.0
#   teenyslider.<pack>.min.js/css   add-on packs, loaded after Core
# A bundle is core + the chosen style modules + boot, minified inside one closure.
# A pack is only its style modules, handed to teenyslider.use().
#   builder/pieces.json             every style on its own, for the website's bundle builder
set -e
cd "$(dirname "$0")"
VERSION=$(sed -n 's/.*TeenySlider v\([0-9.]*\).*/\1/p' src/core.js | head -1)
CORE="slide fade carousel filmstrip thumbs thumbs-vertical autoplay zoom product feature coverflow stack compare ticker gallery flap stories cube accordion polaroid"
SHOP="product-overlay product-swatch product-card product-hotspot product-thumbs device menu countdown coupon gift-box comparison stores"
TEXT="quote typewriter stats headline news timeline pricing steps faq picker chat team schedule hover-list"
PHOTO="pinboard contact-sheet postcard projector magnifier scrapbook museum-wall compare-vertical vertical rows video parallax drift honeycomb split-screen bento photo-album iris clock"
FUN="page-flip slot-machine retro-tv scratch-card card-hand bookshelf ring curtain blinds swipe-cards panorama dissolve particles prize-wheel boarding-pass instant-camera memory"
ALL="$CORE $SHOP $TEXT $PHOTO $FUN"

# Every module must be in exactly one list.
listed=$(printf '%s\n' $ALL | sort)
found=$(ls src/styles/*.js | sed 's|.*/||; s|\.js$||' | sort)
[ "$listed" = "$found" ] || { echo "Style lists in build.sh do not match src/styles/" >&2; exit 1; }

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

js() { for s in "$@"; do cat "src/styles/$s.js"; done; }
css() { for s in "$@"; do [ ! -f "src/styles/$s.css" ] || cat "src/styles/$s.css"; done; }
bundle() { # bundle <name> <styles...>
  name=$1; shift
  { cat src/core.js; js "$@"; cat src/boot.js; } > "$tmp/$name.js"
  { cat src/core.css; css "$@"; } > "$tmp/$name.css"
}
# Styles that can run before or after the core: they queue up until it is there.
QUEUE='if (!window.teenyslider?.use) window.teenyslider = { q: [], use(pack) { this.q.push(pack); } };'
use() { # use <styles...>: the modules inside teenyslider.use(), asking only for the helpers they need
  need=""
  for h in add el button twin reduce ICON Slider; do if js "$@" | grep -v '^//' | grep -qw "$h"; then need="$need $h,"; fi; done
  echo "teenyslider.use(({$need }) => {"; js "$@"; echo '});'
}
pack() { # pack <name> <styles...>
  name=teenyslider.$1; head="/*! TeenySlider $1 pack v$VERSION | Needs teenyslider.core | License: Apache-2.0 */"; shift
  { echo "$head"; echo "$QUEUE"; use "$@"; } > "$tmp/$name.js"
  { echo "$head"; css "$@"; } > "$tmp/$name.css"
}

bundle teenyslider $ALL
bundle teenyslider.core $CORE
pack shop $SHOP
pack text $TEXT
pack photo $PHOTO
pack fun $FUN

# Pieces for the bundle builder on the website: the engine alone, then each style alone.
mkdir "$tmp/parts"
bundle parts/_engine
echo "$QUEUE" > "$tmp/parts/_queue.js"
for s in $ALL; do use "$s" > "$tmp/parts/$s.js"; css "$s" > "$tmp/parts/$s.css"; done

# Short relative names in groups of 100: Windows has a limit on how long a command can be.
(cd "$tmp" && printf '%s\n' *.js *.css parts/*.js parts/*.css | xargs -n 100 npx -y esbuild@0.28.2 --minify --format=iife --target=es2020 \
  --legal-comments=inline --log-level=warning --outbase=. --outdir=out --out-extension:.js=.min.js --out-extension:.css=.min.css)
cp "$tmp"/out/*.min.js "$tmp"/out/*.min.css dist/
node builder/pieces.mjs "$tmp/out" "$VERSION" "$CORE" "$ALL"

for f in dist/* builder/pieces.json; do echo "$f: $(gzip -9c "$f" | wc -c) bytes gzipped"; done
