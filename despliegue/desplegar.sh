#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

servicio="${1:?Uso: ./desplegar.sh <api|web>}"
case "$servicio" in
  api|web) ;;
  *) echo "Servicio no valido: $servicio" >&2; exit 1 ;;
esac

if [ "$servicio" = "api" ]; then
  docker compose up -d mysql qdrant n8n
  docker compose up -d --build api
else
  docker compose up -d --no-deps web
fi

id="$(docker compose ps -q "$servicio")"
estado="desconocido"
for _ in $(seq 1 60); do
  estado="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$id")"
  if [ "$estado" = "healthy" ]; then
    echo "$servicio esta sano"
    exit 0
  fi
  [ "$estado" = "unhealthy" ] && break
  sleep 2
done

echo "El servicio $servicio no quedo sano (estado: $estado)" >&2
docker compose logs --tail=50 "$servicio" >&2
exit 1
