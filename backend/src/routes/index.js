// Autora: Evelyn Barrios
import { Router } from 'express';
import swaggerRouter from '../config/swagger.js';
import { requireAuth } from '../middlewares/auth.js';
import { requireAdmin } from '../middlewares/roles.js';
import authRouter from './auth.routes.js';
import healthRouter from './health.routes.js';
import * as catalogosMod from './catalogos.routes.js';
import * as incidentesMod from './incidentes.routes.js';
import * as articulosMod from './articulos.routes.js';
import * as asistenciaMod from './asistencia.routes.js';
import * as historialMod from './historial.routes.js';
import * as analiticaMod from './analitica.routes.js';
import * as tendenciasMod from './tendencias.routes.js';
import * as adminMod from './admin.routes.js';
import * as asistenteGeneralMod from './asistenteGeneral.routes.js';

const apiRouter = Router();

// Salud, autenticación y documentación interactiva Swagger
apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/docs', swaggerRouter);

// Montaje progresivo: cada módulo se activa apenas exporta su Router por defecto
if (catalogosMod.default) apiRouter.use('/', catalogosMod.default);
if (incidentesMod.default) apiRouter.use('/incidentes', incidentesMod.default);
if (asistenciaMod.default) apiRouter.use('/', asistenciaMod.default);
if (historialMod.default) apiRouter.use('/', historialMod.default);
// Asistente del avatar: pregunta libre, sin incidente (n8n + Qdrant).
if (asistenteGeneralMod.default) apiRouter.use('/asistente', asistenteGeneralMod.default);
if (articulosMod.default) apiRouter.use('/articulos', requireAuth, requireAdmin, articulosMod.default);
// Analítica en solo lectura para cualquier sesión: la pestaña "Análisis" del usuario muestra totales globales.
if (analiticaMod.default) apiRouter.use('/analitica', requireAuth, analiticaMod.default);
if (tendenciasMod.default) apiRouter.use('/analitica', requireAuth, tendenciasMod.default);
if (adminMod.default) apiRouter.use('/admin', requireAuth, requireAdmin, adminMod.default);

export default apiRouter;
