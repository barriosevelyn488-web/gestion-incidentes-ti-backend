#!/usr/bin/env bash
# Crea las credenciales, importa y publica los dos flujos. Las claves no se muestran.
# Los identificadores son los que ya usan los JSON de n8n/workflows.
set -euo pipefail
cd "$(dirname "$0")"

secreto="$(grep '^N8N_WEBHOOK_SECRET=' .env | cut -d= -f2- | tr -d '\r')"
read -rsp "Clave de Gemini (no se ve al pegar) y Enter: " gemini; echo
read -rsp "Clave de OpenAI (no se ve al pegar) y Enter: " openai; echo
[ -n "$gemini" ] && [ -n "$openai" ] || { echo "Falta una clave" >&2; exit 1; }
probar() { printf '%s' "$2" | curl -s -m 20 -o /dev/null -w '%{http_code}' -H @- "$1"; }
c="$(probar https://generativelanguage.googleapis.com/v1beta/models "x-goog-api-key: $gemini")"
[ "$c" = 200 ] || { echo "La clave de GEMINI no sirve (HTTP $c). No se cambio nada." >&2; exit 1; }
c="$(probar https://api.openai.com/v1/models "Authorization: Bearer $openai")"
[ "$c" = 200 ] || { echo "La clave de OPENAI no sirve (HTTP $c). No se cambio nada." >&2; exit 1; }
echo "claves validas"

n8n() { docker compose exec -T n8n "$@"; }

credencial() {
  printf '{"id":"%s","name":"%s","type":"httpHeaderAuth","data":{"name":"%s","value":"%s"}}' "$@"
}
{
  printf '['
  credencial LikYGLIoiTWeO9V8 "Webhook Secret" x-webhook-secret "$secreto"; printf ','
  credencial F9Cr5rvtAfnx29nO "Gemini API Key" x-goog-api-key "$gemini"; printf ','
  credencial BklA4uy6YoeSPPwv "OpenAI API Key" Authorization "Bearer $openai"
  printf ']'
} | n8n sh -c 'umask 077; cat > /tmp/c.json'
unset gemini openai secreto

estado=0
n8n n8n import:credentials --input=/tmp/c.json || estado=1
n8n rm -f /tmp/c.json
[ "$estado" = 0 ] || { echo "No se importaron las credenciales" >&2; exit 1; }

for f in 01_indexacion_kb 02_asistente_rag; do
  n8n n8n import:workflow --input=/files/workflows/$f.json
done
for id in kbIndexFlujo0001 ragAssistFlujo02; do
  n8n n8n publish:workflow --id=$id
done
docker compose restart n8n

puerto="$(grep '^N8N_PORT=' .env | cut -d= -f2 | tr -d '\r')"
for ruta in kb-index rag-assist; do
  codigo=000
  for _ in $(seq 1 45); do
    codigo="$(curl -s -o /dev/null -w '%{http_code}' -X POST "http://127.0.0.1:${puerto}/webhook/$ruta" || true)"
    [ "$codigo" = 403 ] && break
    sleep 2
  done
  echo "$ruta sin secreto: $codigo (se espera 403)"
done
