#!/bin/sh
# Minify src/ into dist/ (needs Node). Usage: sh build.sh
npx -y esbuild@0.28 src/teenyslider.js --minify --target=es2020 --legal-comments=inline --outfile=dist/teenyslider.min.js
npx -y esbuild@0.28 src/teenyslider.css --minify --legal-comments=inline --outfile=dist/teenyslider.min.css
for f in dist/*; do echo "$f: $(gzip -9c "$f" | wc -c) bytes gzipped"; done
