#!/bin/sh
# Lets Lean check content/lean/Essays.lean and writes down what it said. The build stops if the file was changed after that.
set -e
cd "$(dirname "$0")/../content/lean"
V=v4.34.1
out=$(lean +leanprover/lean4:$V Essays.lean)
case "$out" in *sorry*|*error*) echo "$out"; exit 1;; esac
{ echo "sha256 $(sha256sum Essays.lean | cut -d' ' -f1)"; echo "lean ${V#v}"; echo "$out"; } > checked.txt
cat checked.txt
