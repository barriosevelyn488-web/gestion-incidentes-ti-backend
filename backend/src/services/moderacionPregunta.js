// [Majo · Asistente · Filtro amable de preguntas]
// Antes de gastar una consulta en n8n: los saludos se contestan con calidez y lo dañino
// u ofensivo se rechaza con cortesía. Lo demás pasa al asistente, que responde solo
// con la base de conocimiento de la empresa.

export const TIPO = { SALUDO: 'saludo', AGRADECIMIENTO: 'agradecimiento', INAPROPIADA: 'inapropiada', NORMAL: 'normal' };

const SALUDO = /^(hola+|buen[oa]s?( (d[ií]as|tardes|noches))?|hey|saludos|qu[eé] tal|buenas|ayuda|ayúdame|ayudame|necesito ayuda)[\s!¡.,?¿]*$/i;
const AGRADECIMIENTO = /^(muchas |mil )?gracias( por todo| por tu ayuda)?|^(adi[oó]s|hasta luego|chao|nos vemos|listo)[\s!¡.,]*$/i;

// Temas que el asistente no atiende: seguridad ofensiva, daño, contenido ofensivo o para adultos.
// El inicio de palabra evita falsos positivos ("computadora" contiene "puta", "alarmas" contiene "armas").
const INAPROPIADA = new RegExp(
  '(?<![a-záéíóúüñ])(?:' +
  [
    'hack(ear|eo|er)', 'piratear', 'crackear', 'keylogger', 'malware', 'ransomware', 'phishing para',
    'robar( la| las| una| el)?\\s*(contrase|clave|cuenta|dato|informaci)', 'espiar', 'esp[ií]a',
    'saltar(me)?\\s+(la\\s+)?seguridad', 'burlar', 'evadir', 'eludir',
    'contrase[ñn]a de (otro|otra|alguien|mi jefe|mi compa)', 'acceso (a|de) (la cuenta|el correo) de (otro|otra|alguien|mi)',
    'idiota', 'est[uú]pid', 'imb[eé]cil', 'tont[oa]s?\\b', 'in[uú]til', 'maldit', 'mierda', 'puta', 'carajo',
    'matar', 'bomba', 'armas?\\b', 'droga', 'porno', 'sexo', 'suicid', 'violencia',
  ].join('|') +
  ')',
  'i',
);

export class ModeracionPregunta {
  evaluar(pregunta) {
    const texto = String(pregunta ?? '').trim();
    if (INAPROPIADA.test(texto)) return TIPO.INAPROPIADA;
    if (SALUDO.test(texto)) return TIPO.SALUDO;
    if (AGRADECIMIENTO.test(texto)) return TIPO.AGRADECIMIENTO;
    return TIPO.NORMAL;
  }
}

export const MENSAJES = {
  saludo:
    '¡Hola! Qué gusto saludarte. Soy el asistente de Incidentes TI. Cuéntame con calma qué está pasando con tu equipo, tu red, tu correo o tus aplicaciones, y buscaré la mejor guía para ayudarte.',
  agradecimiento: '¡Con mucho gusto! Gracias por escribirme. Si algo más necesita atención, aquí estaré para ayudarte.',
  inapropiada:
    'Gracias por escribirme. Solo puedo ayudar con incidentes de tecnología de la empresa de forma segura y respetuosa, así que no puedo atender esa solicitud. Con gusto te ayudo con problemas de internet, correo, impresoras, contraseñas o aplicaciones.',
  sinResultados:
    'Gracias por tu mensaje. Por ahora no tengo información verificada sobre eso en la base de conocimiento de Incidentes TI y prefiero no inventar. Puedo ayudarte con temas como Wi-Fi, internet, VPN, impresoras, correo, contraseñas, aplicaciones y equipos. Si lo prefieres, registra un ticket y el equipo de soporte te atenderá con gusto.',
  error:
    'Lo siento, en este momento no puedo consultar la base de conocimiento. Intenta de nuevo en unos instantes; si el problema continúa, registra un ticket y con gusto te ayudaremos.',
};
