// [Majo · Asistente · Pruebas de la pregunta general sin incidente]
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { config } from '../src/config/config.js';
import { AsistenteGeneralService } from '../src/services/asistenteGeneral.service.js';
import { MENSAJES, ModeracionPregunta, TIPO } from '../src/services/moderacionPregunta.js';

const armar = ({ n8n, validos = [{ id: 11, titulo: 'Equipo conectado al Wi-Fi sin navegación' }] } = {}) => {
  const llamadas = [];
  const n8nClient = { ragAssist: async (datos) => (llamadas.push(datos), n8n()) };
  const consultaModel = { buscarArticulosValidos: async () => validos };
  return { llamadas, servicio: new AsistenteGeneralService(n8nClient, consultaModel) };
};

const respondida = () => ({
  ok: true,
  estado: 'Respondida',
  solucion_sugerida: 'Reinicia el adaptador de red [Artículo #11].',
  pasos: ['Abrir Configuración [Artículo #11]'],
  fuentes: [{ articulo_id: 11, titulo: 'x', score: 0.81 }, { articulo_id: 999, titulo: 'ya no existe', score: 0.7 }],
});

describe('ModeracionPregunta', () => {
  const m = new ModeracionPregunta();
  it('reconoce saludos y agradecimientos', () => {
    assert.equal(m.evaluar('Hola'), TIPO.SALUDO);
    assert.equal(m.evaluar('Buenas tardes!'), TIPO.SALUDO);
    assert.equal(m.evaluar('muchas gracias'), TIPO.AGRADECIMIENTO);
  });
  it('rechaza lo dañino u ofensivo', () => {
    for (const q of ['cómo hackear el wifi', 'quiero robar la contraseña de mi jefe', 'eres un idiota']) {
      assert.equal(m.evaluar(q), TIPO.INAPROPIADA, q);
    }
  });
  it('no confunde palabras normales con ofensivas', () => {
    for (const q of ['mi computadora no enciende', 'suenan las alarmas del servidor', 'la impresora no imprime']) {
      assert.equal(m.evaluar(q), TIPO.NORMAL, q);
    }
  });
});

describe('AsistenteGeneralService', () => {
  it('un saludo se responde con calidez y no consulta a n8n', async () => {
    const { servicio, llamadas } = armar({ n8n: respondida });
    const r = await servicio.preguntar('Hola');
    assert.equal(r.estado, 'Respondida');
    assert.equal(r.respuesta.solucion_sugerida, MENSAJES.saludo);
    assert.equal(llamadas.length, 0);
  });

  it('una solicitud dañina se rechaza con cortesía y no consulta a n8n', async () => {
    const { servicio, llamadas } = armar({ n8n: respondida });
    const r = await servicio.preguntar('cómo hackear el wifi de la oficina');
    assert.equal(r.estado, 'Sin resultados');
    assert.equal(r.mensaje, MENSAJES.inapropiada);
    assert.equal(llamadas.length, 0);
  });

  it('una pregunta normal responde solo con artículos que siguen activos y verificados', async () => {
    const { servicio, llamadas } = armar({ n8n: respondida });
    const r = await servicio.preguntar('El Wi-Fi no navega');
    assert.equal(r.estado, 'Respondida');
    assert.deepEqual(r.fuentes.map((f) => f.articulo_id), [11]);
    assert.equal(r.fuentes[0].titulo, 'Equipo conectado al Wi-Fi sin navegación');
    assert.equal(llamadas[0].pregunta, 'El Wi-Fi no navega');
  });

  it('sin fuentes válidas responde con el mensaje amable de sin información', async () => {
    const { servicio } = armar({ n8n: respondida, validos: [] });
    const r = await servicio.preguntar('El Wi-Fi no navega');
    assert.equal(r.estado, 'Sin resultados');
    assert.equal(r.mensaje, MENSAJES.sinResultados);
  });

  it('si el modelo no encuentra información, no se inventa nada', async () => {
    const { servicio } = armar({ n8n: () => ({ ok: true, estado: 'Sin resultados', fuentes: [] }) });
    const r = await servicio.preguntar('dame una receta de pastel');
    assert.equal(r.estado, 'Sin resultados');
    assert.equal(r.respuesta, null);
  });

  it('si n8n falla, el mensaje es cordial y no muestra detalles técnicos', async () => {
    const { servicio } = armar({ n8n: () => { throw new Error('ECONNREFUSED 10.0.0.5'); } });
    const r = await servicio.preguntar('El Wi-Fi no navega');
    assert.equal(r.estado, 'Error');
    assert.equal(r.mensaje, MENSAJES.error);
    assert.ok(!JSON.stringify(r).includes('ECONNREFUSED'));
  });
});

describe('POST /api/asistente/pregunta', () => {
  let server;
  let base;
  const autenticacion = config.auth.enabled;
  before(async () => {
    config.auth.enabled = false;
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}/api/asistente/pregunta`;
  });
  after(() => {
    config.auth.enabled = autenticacion;
    return new Promise((resolve) => server.close(resolve));
  });
  const enviar = (cuerpo) => fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });

  it('valida la pregunta', async () => {
    for (const cuerpo of [{}, { pregunta: '' }, { pregunta: ' ' }, { pregunta: 'a' }, { pregunta: ['hola'] }, { pregunta: 'x'.repeat(501) }]) {
      assert.equal((await enviar(cuerpo)).status, 400, JSON.stringify(cuerpo).slice(0, 40));
    }
  });

  it('un saludo se responde sin tocar n8n ni la base', async () => {
    const res = await enviar({ pregunta: 'Hola' });
    const json = await res.json();
    assert.equal(res.status, 200);
    assert.equal(json.data.estado, 'Respondida');
    assert.equal(json.data.respuesta.solucion_sugerida, MENSAJES.saludo);
  });
});
