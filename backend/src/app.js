// Autora: Evelyn Barrios
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/config.js';
import apiRouter from './routes/index.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { apiRateLimit } from './middlewares/rateLimit.js';

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || config.corsOrigins.includes('*') || config.corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.json({
    ok: true,
    data: {
      servicio: 'API Gestión de Incidentes TI + Analítica + RAG',
      documentacion: '/api/docs',
      salud: '/api/health',
    },
  });
});

app.use('/api', apiRateLimit, apiRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
