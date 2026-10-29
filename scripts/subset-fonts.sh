#!/bin/sh
# Przycina fonty (Newsreader, Hanken Grotesk, licencja OFL 1.1, bez zastrzeżonej nazwy) do znaków używanych na stronie:
# podstawowa łacina, polskie litery, cudzysłowy „ ”, myślniki, kropka środkowa. Zostaje oś wagi (i optyczna w Newsreader).
# Wymaga fonttools i brotli (np. w venv: pip install fonttools brotli) oraz `npm install` (źródła w node_modules).
# Użycie: PYTHON=/ścieżka/do/venv/bin/python sh scripts/subset-fonts.sh
set -e
PY=${PYTHON:-python3}
NR=node_modules/@fontsource-variable/newsreader/files
HG=node_modules/@fontsource-variable/hanken-grotesk/files
OUT=src/assets/fonts
LATIN="U+0020-007E,U+00A0,U+00B7,U+00D3,U+00F3,U+00D7,U+2013,U+2014,U+2018-201E,U+2026"
EXT="U+0104-0107,U+0118-0119,U+0141-0144,U+015A-015B,U+0179-017C"
sub() { # źródło, zakres, wyjście, osie
  $PY -m fontTools.varLib.instancer "$1" $4 --output /tmp/_inst.woff2 --quiet 2>/dev/null || cp "$1" /tmp/_inst.woff2
  $PY -m fontTools.subset /tmp/_inst.woff2 --unicodes="$2" --flavor=woff2 --layout-features='kern,liga,ccmp,locl,mark,mkmk' --no-hinting --desubroutinize --output-file="$3"
}
mkdir -p $OUT
sub $NR/newsreader-latin-opsz-normal.woff2     "$LATIN" $OUT/newsreader-latin.woff2        "wght=400:500 opsz=20:72"
sub $NR/newsreader-latin-ext-opsz-normal.woff2 "$EXT"   $OUT/newsreader-ext.woff2          "wght=400:500 opsz=20:72"
sub $NR/newsreader-latin-opsz-italic.woff2     "$LATIN" $OUT/newsreader-italic-latin.woff2 "wght=400:500 opsz=20:72"
sub $NR/newsreader-latin-ext-opsz-italic.woff2 "$EXT"   $OUT/newsreader-italic-ext.woff2   "wght=400:500 opsz=20:72"
sub $HG/hanken-grotesk-latin-wght-normal.woff2     "$LATIN" $OUT/hanken-latin.woff2 "wght=400:600"
sub $HG/hanken-grotesk-latin-ext-wght-normal.woff2 "$EXT"   $OUT/hanken-ext.woff2   "wght=400:600"
ls -la $OUT
