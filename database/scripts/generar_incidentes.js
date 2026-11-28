// [Majo · T08 · Genera 04_seed_incidentes.sql (reproducible)]
// Uso, desde la raíz del repo: node database/scripts/generar_incidentes.js

import { writeFileSync } from 'node:fs';

const SEMILLA = 20261128;
const INICIO = Date.UTC(2026, 8, 1);
const FIN = Date.UTC(2026, 10, 27);
const CORTE = Date.UTC(2026, 10, 28); // ninguna resolución puede quedar en el futuro
const MINUTO = 60_000;
const DIA = 24 * 60 * MINUTO;
const ABIERTOS = 45; // 30 % de 150

const CATEGORIAS = [
  {
    id: 3,
    cantidad: 45, // categoría dominante, para que el análisis tenga un hallazgo
    titulos: [
      'Wi-Fi conectado pero sin navegación',
      'Sin acceso a internet',
      'Internet muy lento',
      'La VPN no conecta',
      'La red Wi-Fi se desconecta constantemente',
      'Sin acceso a la red cableada',
      'Los sitios web no resuelven por nombre',
      'Señal inalámbrica débil',
      'No aparece la red corporativa',
      'Videollamadas entrecortadas',
      'Conflicto de dirección IP',
      'No se puede acceder al servidor interno',
    ],
  },
  {
    id: 4,
    cantidad: 35,
    titulos: [
      'El ERP se cierra en el módulo de facturación',
      'El CRM no permite iniciar sesión',
      'El portal interno muestra error 500',
      'La nómina no genera el reporte en PDF',
      'La aplicación no inicia por un componente faltante',
      'El ERP está muy lento',
      'Error al guardar un pedido en el CRM',
      'El sistema de inventario no actualiza existencias',
      'La factura electrónica no se envía',
      'Error de permisos dentro del ERP',
      'El reporte de ventas muestra datos incompletos',
      'La aplicación se congela al exportar a Excel',
    ],
  },
  {
    id: 1,
    cantidad: 28,
    titulos: [
      'Windows no termina de actualizarse',
      'Excel se cierra al abrir un archivo',
      'Office muestra producto sin licencia',
      'El equipo tarda demasiado en iniciar',
      'El antivirus muestra alerta',
      'No se puede instalar un programa',
      'El navegador se cierra solo',
      'Un archivo PDF no abre',
      'Pantalla azul al trabajar',
      'Outlook no inicia',
      'El idioma del teclado cambia solo',
      'Se solicita instalar una licencia',
    ],
  },
  {
    id: 2,
    cantidad: 25,
    titulos: [
      'La impresora no imprime',
      'El equipo no enciende',
      'El monitor no muestra imagen',
      'El teclado no responde',
      'El mouse deja de funcionar',
      'El equipo se apaga por calentamiento',
      'La batería de la laptop dura poco',
      'El proyector de la sala no detecta el equipo',
      'La impresora atasca el papel',
      'La cámara no es reconocida',
      'Los audífonos no tienen sonido',
      'Disco duro casi lleno',
    ],
  },
  {
    id: 5,
    cantidad: 17,
    titulos: [
      'Cuenta de usuario bloqueada',
      'El correo no envía mensajes',
      'Sin acceso a la carpeta compartida',
      'Restablecer contraseña',
      'Buzón de correo lleno',
      'Alta de usuario nuevo',
      'Recuperar un archivo borrado',
      'Falta permiso a un sistema',
      'El respaldo programado falló',
      'No llega el código de verificación',
      'Calendario compartido sin sincronizar',
      'La firma de correo no aparece',
    ],
  },
];

const PRIORIDADES = [
  { nombre: 'Baja', peso: 20, horas: [24, 120] },
  { nombre: 'Media', peso: 40, horas: [8, 72] },
  { nombre: 'Alta', peso: 28, horas: [4, 24] },
  { nombre: 'Crítica', peso: 12, horas: [1, 8] },
];

const LUGARES = [
  'en el piso 1',
  'en el piso 2',
  'en el piso 3',
  'en Contabilidad',
  'en Recursos Humanos',
  'en Ventas',
  'en Operaciones',
  'en la sala de reuniones',
  'en recepción',
];

const CONTEXTOS = [
  'Ocurre desde que inició la jornada.',
  'Comenzó después de reiniciar el equipo.',
  'Pasa de forma intermitente desde ayer.',
  'El usuario no puede continuar su trabajo.',
  'Ya se reinició el equipo y el problema sigue.',
  'Afecta también a un compañero del área.',
];

// Generador pseudoaleatorio mulberry32: misma semilla, misma secuencia.
function crearAzar(semilla) {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const azar = crearAzar(SEMILLA);
const entero = (min, max) => min + Math.floor(azar() * (max - min + 1));
const elegir = (lista) => lista[entero(0, lista.length - 1)];

// Elige un índice según su peso: más peso, más probabilidad.
function indicePonderado(pesos) {
  let resto = azar() * pesos.reduce((suma, peso) => suma + peso, 0);
  const indice = pesos.findIndex((peso) => (resto -= peso) < 0);
  return indice === -1 ? pesos.length - 1 : indice;
}

// Días hábiles de lunes a sábado.
const diasHabiles = [];
for (let dia = INICIO; dia <= FIN; dia += DIA) {
  if (new Date(dia).getUTCDay() !== 0) diasHabiles.push(dia);
}

// Fecha entre las 07:00 y las 18:59.
const fechaCreacion = () => elegir(diasHabiles) + entero(7 * 60, 19 * 60 - 1) * MINUTO;

function crearIncidente(categoria) {
  // Las primeras plantillas pesan más: así aparecen los "problemas frecuentes".
  const pesos = categoria.titulos.map((_, i) => 1 / (i + 1));
  const titulo = categoria.titulos[indicePonderado(pesos)];
  const prioridad = PRIORIDADES[indicePonderado(PRIORIDADES.map((p) => p.peso))];
  const creado = fechaCreacion();
  const duracion = entero(prioridad.horas[0] * 60, prioridad.horas[1] * 60) * MINUTO;
  return {
    titulo,
    descripcion: `${titulo} ${elegir(LUGARES)}. ${elegir(CONTEXTOS)}`,
    categoriaId: categoria.id,
    prioridad: prioridad.nombre,
    creado,
    resuelto: creado + duracion,
    usuarioId: entero(1, 10),
  };
}

const incidentes = CATEGORIAS.flatMap((categoria) =>
  Array.from({ length: categoria.cantidad }, () => crearIncidente(categoria)),
).sort((a, b) => a.creado - b.creado);

// Quedan abiertos: los que no alcanzaban a resolverse antes del corte y, hasta
// completar el cupo, otros elegidos con más probabilidad cuanto más recientes.
const abiertos = new Set(incidentes.filter((i) => i.resuelto > CORTE));
while (abiertos.size < ABIERTOS) {
  const candidatos = incidentes.filter((i) => !abiertos.has(i));
  const pesos = candidatos.map((i) => ((i.creado - INICIO) / (FIN - INICIO)) ** 2 + 0.1);
  abiertos.add(candidatos[indicePonderado(pesos)]);
}

for (const incidente of incidentes) {
  if (abiertos.has(incidente)) {
    incidente.estado = azar() < 0.55 ? 'Abierto' : 'En proceso';
    incidente.resuelto = null;
  } else {
    incidente.estado = azar() < 0.6 ? 'Cerrado' : 'Resuelto';
  }
}

const texto = (valor) => `'${valor.replaceAll("'", "''")}'`;
const fecha = (ms) =>
  ms === null ? 'NULL' : `'${new Date(ms).toISOString().slice(0, 19).replace('T', ' ')}'`;

const filas = incidentes.map((i, indice) => {
  const valores = [
    indice + 1,
    texto(i.titulo),
    texto(i.descripcion),
    i.categoriaId,
    texto(i.prioridad),
    texto(i.estado),
    fecha(i.creado),
    fecha(i.resuelto),
    i.usuarioId,
  ];
  return `    (${valores.join(', ')})`;
});

const sql = `-- [Majo · T08 · ${incidentes.length} incidentes históricos]
-- Archivo generado por database/scripts/generar_incidentes.js (semilla ${SEMILLA}).
-- No editar a mano: cambiar el script y volver a generarlo.

SET NAMES utf8mb4;
USE gestion_incidentes_ti;

INSERT INTO incidentes
    (id, titulo, descripcion, categoria_id, prioridad, estado,
     fecha_creacion, fecha_resolucion, usuario_id)
VALUES
${filas.join(',\n')};
`;

writeFileSync(new URL('../04_seed_incidentes.sql', import.meta.url), sql);
process.stdout.write(`04_seed_incidentes.sql: ${incidentes.length} incidentes\n`);
