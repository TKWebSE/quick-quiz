#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
dest=${1:?Provide a destination for the Quiz resources}
assets=mascot/hoshiguga
mkdir -p "$dest/$assets/assets"
cp index.html app.js quiz.js "$dest/"
cp "$assets/guga-motion.css" "$dest/$assets/"
cp "$assets"/assets/*.png "$dest/$assets/assets/"
