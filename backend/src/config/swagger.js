// [Evelyn · T37 · Sirve src/docs/openapi.yaml con Swagger UI en /api/docs]
import { readFileSync } from 'node:fs';
import { Router } from 'express';

const rutaOpenApi = new URL('../docs/openapi.yaml', import.meta.url);
const especificacionYaml = readFileSync(rutaOpenApi, 'utf8');

const swaggerHtml = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>API Gestión de Incidentes TI + RAG · Swagger</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body style="margin:0;background:#f8fafc">
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.ui = SwaggerUIBundle({
      url: '/api/docs/openapi.yaml',
      dom_id: '#swagger-ui',
      deepLinking: true,
      persistAuthorization: true
    });
  </script>
</body>
</html>`;

const swaggerRouter = Router();

swaggerRouter.get('/openapi.yaml', (_req, res) => {
  res.type('text/yaml; charset=utf-8').send(especificacionYaml);
});

swaggerRouter.get('/', (_req, res) => {
  res.type('text/html; charset=utf-8').send(swaggerHtml);
});

export default swaggerRouter;
