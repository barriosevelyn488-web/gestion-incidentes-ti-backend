#!/usr/bin/env bash
# Una sola vez, con qdrant arriba: crea la coleccion de 768 dimensiones y el indice 'activo'.
set -euo pipefail
red="gestion-incidentes-ti_default"
pedir() {
  docker run --rm --network "$red" curlimages/curl:8.11.1 -sS --fail-with-body \
    -X PUT "http://qdrant:6333/$1" -H 'Content-Type: application/json' -d "$2"
  echo
}
pedir "collections/kb_articulos" '{"vectors":{"size":768,"distance":"Cosine"}}'
pedir "collections/kb_articulos/index" '{"field_name":"activo","field_schema":"bool"}'
