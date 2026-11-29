// [Evelyn · T09 · Arma Express: seguridad, CORS, JSON, rutas, Swagger, 404 y errores]
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import apiRouter from './routes/index.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

// Necesario detrás del proxy de Vercel / Nginx para identificar origen real
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false, // Permite cargar los assets CDN de Swagger UI en /api/docs
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

app.use(
  cors({
    origin(origin, callback) {
      // Permitir herramientas sin Origin (Bruno, Postman, curl, healthchecks) y orígenes configurados
      if (!origin || env.corsOrigins.includes('*') || env.corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

app.use(express.json({ limit: '1mb' }));

// Raíz informativa rápida
app.get('/', (_req, res) => {
  res.json({
    ok: true,
    data: {
      servicio: 'API Gestión de Incidentes TI + Analítica + RAG',
      documentacion: '/api/docs',
      salud: '/api/health',
    },
  });
});

app.use('/api', apiRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
