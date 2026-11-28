# Frontend · Allison

HTML5 + CSS3 + JavaScript (módulos ES) sin frameworks. Única librería externa: **Chart.js** (CDN).

## Estructura (ver docs/ARQUITECTURA.md §6)

```
frontend/
├── index.html            Dashboard (RF07)
├── pages/                incidentes.html · incidente.html · conocimiento.html
├── css/                  variables · base · layout · components · dashboard
├── js/
│   ├── config.js         API_BASE_URL = 'http://localhost:3000/api' · USE_MOCKS
│   ├── api/              un archivo por recurso; NUNCA se llama a n8n/Qdrant/Gemini
│   ├── components/       toast, loader, badge, table, rating, charts
│   ├── pages/            lógica de cada página
│   └── utils/            format, validators, dom
├── mocks/                JSON idénticos a docs/CONTRATOS_API.md
├── nginx.conf
└── Dockerfile            nginx:alpine
```

## Reglas
- `<script type="module">` en cada página; nada de variables globales.
- Toda llamada pasa por `js/api/http.js`: si `ok === false` muestra `error.message` en un toast.
- Siempre 3 estados visuales: **cargando**, **vacío**, **error**.
- Panel del asistente renderiza según `data.estado`: `Respondida` · `Sin resultados` · `Error`.
- Escapar texto que viene de la API antes de insertarlo (usar `textContent`, no `innerHTML` con datos).
- Probar con `USE_MOCKS = true` hasta que el endpoint real esté en `dev`.

## Correr local
Abrir con Live Server (VS Code) o `docker compose up frontend` → http://localhost:8080
