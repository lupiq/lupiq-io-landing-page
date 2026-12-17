#!/bin/sh
set -eu

# The checkout is mounted in relwolf's container. Use the installed tools with its Node runtime.
node node_modules/prettier/bin/prettier.cjs --write CHANGELOG.md package.json src/app-version.ts
node scripts/check-version.mjs
