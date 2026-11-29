// [Evelyn · T09 · app.listen: arranca el servidor HTTP en desarrollo y contenedor Docker]
import app from './app.js';
import { env } from './config/env.js';

app.listen(env.port, () => {
  console.log(
    `[API] Servidor Express listo en http://localhost:${env.port}/api (Swagger: http://localhost:${env.port}/api/docs)`,
  );
});
