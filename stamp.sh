#!/bin/sh
# Run before committing: ties index.html to the exact art/data/lang/game files, so browsers never mix old and new ones.
cd "$(dirname "$0")" || exit 1
for f in art data lang comic game; do
  v=$(shasum "$f.js" | cut -c1-8)
  sed -i.bak -E "s#src=\"$f\.js(\?v=[0-9a-f]*)?\"#src=\"$f.js?v=$v\"#" index.html
done
v=$(shasum ui.css | cut -c1-8); sed -i.bak -E "s#href=\"ui\.css(\?v=[0-9a-f]*)?\"#href=\"ui.css?v=$v\"#" index.html
rm -f index.html.bak
grep -oE '(src|href)="[a-z]*\.(js|css)\?v=[0-9a-f]*"' index.html
