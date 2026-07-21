#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

# Si votre point d'entrée est à la racine du module :
go run .

# Si votre point d'entrée est dans un sous-dossier, utilisez par exemple :
# go run ./cmd/server
