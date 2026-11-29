// [Evelyn · T09 · Lee .env con dotenv, valida y exporta la configuración]
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// Carga ../.env (raíz del repositorio) o ./.env (dentro de backend/) si existen
const rutaEnvRaiz = fileURLToPath(new URL('../../../.env', import.meta.url));
const rutaEnvLocal = fileURLToPath(new URL('../../.env', import.meta.url));

if (existsSync(rutaEnvLocal)) {
  dotenv.config({ path: rutaEnvLocal });
} else if (existsSync(rutaEnvRaiz)) {
  dotenv.config({ path: rutaEnvRaiz });
}

const origenesRaw =
  process.env.CORS_ORIGIN ||
  'http://localhost:8080,http://127.0.0.1:5500,http://localhost:5500';

const dbSslActivo = String(process.env.DB_SSL || 'false').toLowerCase() === 'true';
const dbCaRaw = process.env.DB_CA ? process.env.DB_CA.replace(/\\n/g, '\n') : undefined;

export const env = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: origenesRaw
    .split(',')
    .map((origen) => origen.trim())
    .filter(Boolean),

  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3307),
    database: process.env.DB_NAME || 'gestion_incidentes_ti',
    user: process.env.DB_USER || 'incidentes_app',
    password: process.env.DB_PASSWORD || 'incidentes_local_123',
    ssl: dbSslActivo
      ? dbCaRaw
        ? { ca: dbCaRaw, rejectUnauthorized: true }
        : { rejectUnauthorized: false }
      : undefined,
  },

  n8n: {
    baseUrl: (process.env.N8N_BASE_URL || 'http://localhost:5678').replace(/\/+$/, ''),
    webhookKbIndex: process.env.N8N_WEBHOOK_KB_INDEX || '/webhook/kb-index',
    webhookRag: process.env.N8N_WEBHOOK_RAG || '/webhook/rag-assist',
    secret: process.env.N8N_WEBHOOK_SECRET || 'secreto_local_cambiar_en_env',
    timeoutMs: Number(process.env.N8N_TIMEOUT_MS || 30000),
  },

  rag: {
    topK: Number(process.env.RAG_TOP_K || 5),
    scoreThreshold: Number(process.env.RAG_SCORE_THRESHOLD || 0.60),
  },
};
