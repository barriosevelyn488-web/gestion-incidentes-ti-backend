// Autora: Evelyn Barrios
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config, revisarConfiguracion } from './config/config.js';
import apiRouter from './routes/index.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { apiRateLimit } from './middlewares/rateLimit.js';

const { errores, avisos } = revisarConfiguracion();
for (const aviso of avisos) console.warn(`[configuración] ${aviso}`);
if (errores.length > 0) {
  throw new Error(`Configuración insegura para producción: ${errores.join(' ')}`);
}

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
    credentials: true,
  })
);

app.use(cookieParser());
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
