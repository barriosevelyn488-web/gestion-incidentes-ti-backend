// [Evelyn · T09 · Junta todas las rutas bajo /api sin romper módulos aún en desarrollo]
import { Router } from 'express';
import swaggerRouter from '../config/swagger.js';
import healthRouter from './health.routes.js';
import * as catalogosMod from './catalogos.routes.js';
import * as incidentesMod from './incidentes.routes.js';
import * as articulosMod from './articulos.routes.js';
import * as asistenciaMod from './asistencia.routes.js';
import * as historialMod from './historial.routes.js';
import * as analiticaMod from './analitica.routes.js';
import * as tendenciasMod from './tendencias.routes.js';

const apiRouter = Router();

// Salud y documentación interactiva Swagger
apiRouter.use('/health', healthRouter);
apiRouter.use('/docs', swaggerRouter);

// Montaje progresivo: cada módulo se activa apenas exporta su Router por defecto
if (catalogosMod.default) apiRouter.use('/', catalogosMod.default);
if (incidentesMod.default) apiRouter.use('/incidentes', incidentesMod.default);
if (asistenciaMod.default) apiRouter.use('/', asistenciaMod.default);
if (historialMod.default) apiRouter.use('/', historialMod.default);
if (articulosMod.default) apiRouter.use('/articulos', articulosMod.default);
if (analiticaMod.default) apiRouter.use('/analitica', analiticaMod.default);
if (tendenciasMod.default) apiRouter.use('/analitica', tendenciasMod.default);

export default apiRouter;
