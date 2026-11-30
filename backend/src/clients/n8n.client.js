// Autora: Evelyn Barrios
import { config } from '../config/config.js';

export class N8nClient {
  constructor(configN8n = config.n8n) {
    this.config = configN8n;
  }

  async enviarPost(rutaWebhook, datosEnvio) {
    const url = `${this.config.baseUrl}${rutaWebhook}`;
    const controladorAborto = new AbortController();
    const temporizador = setTimeout(() => controladorAborto.abort(), this.config.timeoutMs);

    try {
      const respuesta = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-webhook-secret': this.config.secret,
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(datosEnvio),
        signal: controladorAborto.signal,
      });

      const texto = await respuesta.text();
      let datos = null;

      if (texto) {
        try {
          datos = JSON.parse(texto);
        } catch {
          const errorJson = new Error(`Respuesta no JSON de n8n (HTTP ${respuesta.status})`);
          errorJson.code = 'N8N_INVALID_JSON';
          throw errorJson;
        }
      }

      if (!respuesta.ok) {
        const errorHttp = new Error(datos?.mensaje || `n8n respondió HTTP ${respuesta.status}`);
        errorHttp.code = 'N8N_HTTP_ERROR';
        throw errorHttp;
      }

      return datos;
    } catch (error) {
      if (error.name === 'AbortError') {
        const errorTiempo = new Error(`Tiempo de espera agotado en n8n (${this.config.timeoutMs} ms)`);
        errorTiempo.code = 'N8N_TIMEOUT';
        throw errorTiempo;
      }
      if (!error.code) {
        error.code = 'N8N_NETWORK_ERROR';
      }
      throw error;
    } finally {
      clearTimeout(temporizador);
    }
  }

  async syncArticulos(articulos = []) {
    return this.enviarPost(this.config.webhookKbIndex, {
      operacion: 'sync',
      articulos,
    });
  }

  async syncArticulo(articulo) {
    return this.syncArticulos([articulo]);
  }

  async ragAssist(datosConsulta) {
    return this.enviarPost(this.config.webhookRag, datosConsulta);
  }
}

export const n8nClient = new N8nClient();
export const syncArticulos = (articulos) => n8nClient.syncArticulos(articulos);
export const syncArticulo = (articulo) => n8nClient.syncArticulo(articulo);
export const ragAssist = (datosConsulta) => n8nClient.ragAssist(datosConsulta);
export default N8nClient;
