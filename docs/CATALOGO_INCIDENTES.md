# Catálogo de incidentes de TI que pueden ocurrir

Documento con los incidentes más comunes de la mesa de ayuda de **Incidentes TI** y la guía para resolverlos.
Es la base con la que responde el asistente: cada guía se carga como artículo verificado en MySQL y se indexa en Qdrant por medio de n8n (Flujo 1).
Incluye también las guías del proceso de soporte: cómo registrar, enviar y seguir un ticket.
El asistente solo contesta con esta información y con los artículos de la base de conocimiento.

Total: **80 guías** en 5 categorías.

> Fuente única: `database/scripts/lib/datosCatalogo.js`. Este documento y `database/07_articulos_catalogo.sql` se generan con `node database/scripts/generar_catalogo.js`.

## Software

### Pantalla azul o reinicio inesperado de Windows

- **Qué ocurre:** El equipo muestra una pantalla azul con un código de error o se reinicia sin avisar.
- **Cómo se nota:** Mensaje de que Windows encontró un problema, reinicios repetidos o pérdida del trabajo no guardado.
- **Causa habitual:** Controladores desactualizados, una actualización incompleta o un componente que necesita revisión.
- **Qué hacer:** 1. Anotar el código de error que aparece en la pantalla. 2. Reiniciar el equipo y comprobar si vuelve a ocurrir. 3. Instalar las actualizaciones pendientes desde Configuración, Windows Update. 4. Desconectar los dispositivos USB que no se estén usando. 5. Si continúa, registrar un ticket con el código de error para que soporte revise los controladores.

### Disco duro lleno por archivos temporales

- **Qué ocurre:** El equipo avisa que queda poco espacio en el disco y se vuelve lento.
- **Cómo se nota:** Mensaje de almacenamiento casi lleno, programas que tardan en abrir y actualizaciones que no terminan.
- **Causa habitual:** Acumulación de archivos temporales, descargas antiguas y papelera sin vaciar.
- **Qué hacer:** 1. Abrir Configuración, Sistema, Almacenamiento. 2. Activar Sensor de almacenamiento o pulsar Archivos temporales y eliminar los marcados. 3. Vaciar la papelera de reciclaje. 4. Revisar la carpeta Descargas y mover lo importante a la carpeta compartida de la empresa. 5. Reiniciar el equipo y comprobar el espacio libre.

### Un programa instalado no abre o se cierra al iniciar

- **Qué ocurre:** Una aplicación instalada se cierra enseguida o no muestra su ventana al abrirla.
- **Cómo se nota:** El icono se queda cargando, la ventana aparece y desaparece o se muestra un error genérico.
- **Causa habitual:** Archivos de configuración dañados o una actualización a medias del programa.
- **Qué hacer:** 1. Cerrar completamente el programa desde el Administrador de tareas. 2. Volver a abrirlo con clic derecho y Ejecutar como administrador. 3. Si funciona, pedir a soporte que ajuste los permisos. 4. Si no, ir a Configuración, Aplicaciones, elegir el programa y pulsar Reparar. 5. Si continúa, registrar un ticket indicando el nombre y la versión del programa.

### El navegador va lento o abre ventanas no deseadas

- **Qué ocurre:** El navegador tarda en cargar las páginas o aparecen pestañas y anuncios que nadie abrió.
- **Cómo se nota:** Páginas que cargan despacio, ventanas emergentes y una página de inicio que cambió sola.
- **Causa habitual:** Extensiones no deseadas o memoria caché acumulada.
- **Qué hacer:** 1. Abrir el menú del navegador y entrar a Extensiones. 2. Quitar las extensiones que no se reconozcan. 3. Borrar el historial de navegación, las cookies y las imágenes en caché. 4. Restablecer la página de inicio. 5. Reiniciar el navegador. Si persiste, solicitar a soporte una revisión de seguridad del equipo.

### No se puede instalar un programa por falta de permisos

- **Qué ocurre:** Al instalar un programa aparece un aviso que pide permisos de administrador.
- **Cómo se nota:** Mensaje de que se necesitan privilegios o el instalador se detiene al inicio.
- **Causa habitual:** Los equipos de la empresa limitan la instalación para proteger la seguridad.
- **Qué hacer:** 1. Confirmar que el programa esté en la lista de software autorizado de la empresa. 2. Registrar un ticket de Servicios informáticos con el nombre del programa y para qué se necesita. 3. Esperar la aprobación del responsable. 4. Soporte realizará la instalación de forma remota o presencial. 5. Verificar que el programa abra correctamente al terminar.

### Word se cierra al guardar o pierde el documento

- **Qué ocurre:** Microsoft Word se cierra o deja de responder al guardar y el documento parece perdido.
- **Cómo se nota:** La ventana queda congelada, se cierra sin aviso y al reabrir falta el último cambio.
- **Causa habitual:** Archivo muy pesado, una carpeta de red con la conexión inestable o un complemento defectuoso.
- **Qué hacer:** 1. Abrir Word y revisar el panel Recuperación de documentos que aparece a la izquierda. 2. Buscar en Archivo, Información, Administrar documento, Recuperar documentos sin guardar. 3. Guardar una copia local en el Escritorio con otro nombre. 4. Abrir Word en modo seguro con winword /safe para descartar complementos. 5. Registrar un ticket si el problema se repite.

### El equipo muestra una alerta de virus o amenaza

- **Qué ocurre:** Aparece un aviso del antivirus o una ventana que indica que el equipo está infectado.
- **Cómo se nota:** Mensaje del antivirus, ventanas que piden llamar a un número o descargar un programa.
- **Causa habitual:** Un archivo descargado o un enlace sospechoso activó la protección del equipo.
- **Qué hacer:** 1. Mantener la calma y no llamar a números ni descargar nada que pida la ventana. 2. Cerrar la ventana sin hacer clic en sus botones. 3. Abrir el antivirus corporativo y ejecutar un análisis completo. 4. Desconectar el equipo de la red si el antivirus lo recomienda. 5. Registrar un ticket de inmediato para que soporte confirme que el equipo está limpio.

### Windows no muestra la fecha y hora correctas

- **Qué ocurre:** El reloj del equipo muestra una hora o una fecha equivocadas, y algunos sitios fallan por eso.
- **Cómo se nota:** Hora desfasada, avisos de certificado no válido y errores de sincronización.
- **Causa habitual:** La sincronización automática con el servidor de hora está desactivada o la zona horaria es incorrecta.
- **Qué hacer:** 1. Hacer clic derecho en el reloj y elegir Ajustar fecha y hora. 2. Activar Establecer la hora automáticamente. 3. Elegir la zona horaria correcta de Guatemala. 4. Pulsar Sincronizar ahora. 5. Reiniciar el navegador y comprobar que los sitios abren con normalidad.

### Windows reinicia el equipo por actualizaciones en mal momento

- **Qué ocurre:** El equipo se reinicia para instalar actualizaciones mientras se está trabajando.
- **Cómo se nota:** Aviso de reinicio programado o reinicios inesperados en horario de trabajo.
- **Causa habitual:** Las actualizaciones automáticas no tienen configurado un horario de actividad.
- **Qué hacer:** 1. Abrir Configuración, Windows Update. 2. Entrar a Opciones avanzadas y elegir Horas activas. 3. Definir el horario de trabajo para que Windows no reinicie en ese rango. 4. Guardar el trabajo antes de apagar el equipo al terminar el día. 5. Si el reinicio ocurre igual, registrar un ticket para que soporte revise la política de actualizaciones.

### El antivirus corporativo no se actualiza

- **Qué ocurre:** El antivirus muestra que sus definiciones están desactualizadas.
- **Cómo se nota:** Mensaje de protección desactualizada o icono con una advertencia.
- **Causa habitual:** Falta de conexión a internet o a la red corporativa en el momento de actualizar.
- **Qué hacer:** 1. Confirmar que el equipo tenga conexión a internet o esté en la red de la empresa. 2. Abrir el antivirus y pulsar Actualizar ahora. 3. Esperar a que termine y reiniciar el equipo. 4. Si el aviso continúa, no desinstalar el antivirus. 5. Registrar un ticket para que soporte revise la protección del equipo.

### No se puede abrir un archivo PDF

- **Qué ocurre:** Un documento PDF no abre o muestra un error.
- **Cómo se nota:** Mensaje de archivo dañado, pantalla en blanco o el lector se cierra.
- **Causa habitual:** El archivo se descargó incompleto o el lector de PDF necesita actualización.
- **Qué hacer:** 1. Volver a descargar el archivo y abrirlo de nuevo. 2. Probar abrirlo con el navegador, arrastrándolo a una pestaña. 3. Si se recibió por correo, pedir al remitente que lo reenvíe. 4. Actualizar el lector de PDF o solicitar su instalación. 5. Registrar un ticket con el nombre del archivo si ninguno de los pasos funciona.

### El teclado escribe símbolos distintos a las teclas

- **Qué ocurre:** Al escribir aparecen caracteres que no corresponden con lo que dice la tecla.
- **Cómo se nota:** Las comillas, la arroba o la ñ salen en otra posición.
- **Causa habitual:** La distribución del teclado está configurada en otro idioma.
- **Qué hacer:** 1. Pulsar la tecla de Windows y la barra espaciadora para cambiar de idioma de teclado. 2. Confirmar en la barra de tareas que diga ESP, para español. 3. Abrir Configuración, Hora e idioma, Idioma y región. 4. Agregar el teclado Español y quitar el que no se use. 5. Probar escribir en el bloc de notas para comprobar el resultado.

### Un archivo de Office se abre en modo protegido o de solo lectura

- **Qué ocurre:** Un documento de Word, Excel o PowerPoint se abre con una barra amarilla y no deja editar.
- **Cómo se nota:** Mensaje de vista protegida o de archivo de solo lectura.
- **Causa habitual:** El archivo viene de internet o de un correo, o está abierto por otra persona.
- **Qué hacer:** 1. Confirmar que el archivo venga de una fuente conocida. 2. Pulsar Habilitar edición en la barra amarilla. 3. Si dice que está en uso, esperar a que la otra persona lo cierre o guardar una copia con otro nombre. 4. Revisar que el archivo no tenga el atributo de solo lectura en sus propiedades. 5. Registrar un ticket si el documento es importante y no se logra editar.

### El escritorio o la barra de tareas de Windows no responde

- **Qué ocurre:** Los iconos o la barra de tareas se quedan congelados.
- **Cómo se nota:** No se puede hacer clic en el menú de inicio o en los iconos del escritorio.
- **Causa habitual:** El Explorador de Windows se detuvo y necesita reiniciarse.
- **Qué hacer:** 1. Pulsar Ctrl, Mayús y Esc para abrir el Administrador de tareas. 2. Buscar Explorador de Windows en la lista. 3. Hacer clic derecho y elegir Reiniciar. 4. Esperar unos segundos a que reaparezcan la barra y los iconos. 5. Si se repite seguido, registrar un ticket para que soporte revise el equipo.

## Hardware

### La batería del portátil dura muy poco

- **Qué ocurre:** El portátil se descarga mucho más rápido que antes.
- **Cómo se nota:** La carga baja de prisa, aparece el aviso de batería baja pronto o el equipo se apaga solo.
- **Causa habitual:** Desgaste normal de la batería o programas que consumen mucha energía en segundo plano.
- **Qué hacer:** 1. Abrir Configuración, Sistema, Batería y revisar qué aplicaciones consumen más. 2. Activar el modo Ahorro de batería. 3. Bajar el brillo de la pantalla. 4. Cerrar las aplicaciones que no se usen. 5. Si la duración sigue siendo corta, registrar un ticket para evaluar el cambio de batería.

### El portátil no carga con el cargador conectado

- **Qué ocurre:** El portátil indica que está conectado pero el porcentaje de carga no sube.
- **Cómo se nota:** Mensaje conectado sin cargar, luz del cargador apagada o carga que sube y baja.
- **Causa habitual:** Cable o conector flojo, toma eléctrica sin energía o un cargador con desgaste.
- **Qué hacer:** 1. Revisar que el cargador esté firme en el portátil y en la toma. 2. Probar otra toma eléctrica y evitar regletas dañadas. 3. Comprobar que el cable no tenga dobleces ni daños visibles. 4. Apagar el equipo y volver a conectarlo. 5. Si no carga, pedir a soporte un cargador de reemplazo.

### La pantalla del portátil parpadea o muestra líneas

- **Qué ocurre:** La imagen de la pantalla parpadea, se ve con rayas o cambia de brillo sola.
- **Cómo se nota:** Parpadeo constante, líneas de colores o zonas oscuras.
- **Causa habitual:** Controlador de video desactualizado o un contacto del cable de la pantalla que necesita ajuste.
- **Qué hacer:** 1. Reiniciar el equipo. 2. Conectarlo a un monitor externo para comprobar si el parpadeo también aparece allí. 3. Abrir Configuración, Windows Update e instalar las actualizaciones de controladores. 4. Cambiar la frecuencia de actualización en Configuración, Pantalla, Pantalla avanzada. 5. Registrar un ticket indicando si el monitor externo se ve bien.

### Los altavoces o auriculares no emiten sonido

- **Qué ocurre:** No se escucha el audio del equipo en reuniones, videos o llamadas.
- **Cómo se nota:** El icono de volumen muestra una cruz o el sonido sale por un dispositivo equivocado.
- **Causa habitual:** Salida de audio mal seleccionada o volumen silenciado.
- **Qué hacer:** 1. Revisar que el volumen no esté silenciado en la barra de tareas. 2. Hacer clic en el icono de sonido y elegir la salida correcta, por ejemplo Altavoces o Auriculares. 3. Desconectar y volver a conectar los auriculares. 4. Probar con otro dispositivo de audio. 5. Reiniciar el equipo y registrar un ticket si sigue sin sonido.

### La cámara web no funciona en videollamadas

- **Qué ocurre:** La cámara no se enciende o aparece una pantalla negra durante una videollamada.
- **Cómo se nota:** Luz de la cámara apagada, mensaje de que no se detecta la cámara o imagen negra.
- **Causa habitual:** Permisos de cámara desactivados o la cámara en uso por otra aplicación.
- **Qué hacer:** 1. Cerrar las demás aplicaciones que puedan usar la cámara. 2. Abrir Configuración, Privacidad, Cámara y activar el acceso para las aplicaciones. 3. Revisar si la cámara tiene una tapa física o un interruptor. 4. Reiniciar la aplicación de videollamadas. 5. Si no aparece en la lista de dispositivos, registrar un ticket.

### El micrófono no se escucha en reuniones

- **Qué ocurre:** Los demás participantes no escuchan al usuario en una reunión.
- **Cómo se nota:** El medidor del micrófono no se mueve o aparece como silenciado.
- **Causa habitual:** Micrófono silenciado o entrada de audio mal seleccionada.
- **Qué hacer:** 1. Revisar el botón de micrófono de la reunión y activarlo. 2. Abrir Configuración, Sistema, Sonido y elegir el micrófono correcto en Entrada. 3. Hablar y comprobar que el medidor se mueva. 4. Verificar el permiso del micrófono en Privacidad. 5. Probar con unos auriculares con micrófono y registrar un ticket si el problema continúa.

### Un puerto USB no reconoce los dispositivos

- **Qué ocurre:** Al conectar un dispositivo en un puerto USB el equipo no lo detecta.
- **Cómo se nota:** No suena el aviso de conexión, el dispositivo no aparece en el explorador o no se enciende.
- **Causa habitual:** Puerto con suciedad, dispositivo que necesita otro puerto o un controlador por reinstalar.
- **Qué hacer:** 1. Probar el dispositivo en otro puerto USB del equipo. 2. Probar otro dispositivo en el mismo puerto. 3. Desconectar el dispositivo, reiniciar el equipo y volver a conectarlo. 4. Revisar el Administrador de dispositivos en busca de avisos. 5. Si ningún puerto funciona, registrar un ticket para revisión del hardware.

### El equipo hace ruidos fuertes o el ventilador gira al máximo

- **Qué ocurre:** El ventilador suena muy fuerte o el equipo hace ruidos nuevos.
- **Cómo se nota:** Ruido continuo, aire caliente que sale con fuerza o zumbidos.
- **Causa habitual:** Acumulación de polvo o un programa que exige mucho procesador.
- **Qué hacer:** 1. Colocar el equipo en una superficie dura y plana con espacio para ventilar. 2. Abrir el Administrador de tareas y cerrar los programas que usan mucho procesador. 3. Evitar tapar las rejillas de ventilación. 4. Guardar el trabajo y reiniciar. 5. Registrar un ticket para que soporte realice la limpieza interna si el ruido continúa.

### El monitor dice sin señal

- **Qué ocurre:** El monitor muestra el mensaje sin señal aunque el equipo está encendido.
- **Cómo se nota:** Pantalla negra o azul con un aviso de que no hay señal.
- **Causa habitual:** Cable de video suelto o entrada del monitor mal seleccionada.
- **Qué hacer:** 1. Revisar que el cable HDMI o DisplayPort esté firme en el monitor y en el equipo. 2. Cambiar la entrada del monitor desde su botón de menú o de fuente. 3. Probar con otro cable. 4. Reiniciar el equipo con el monitor conectado. 5. Registrar un ticket si sigue sin señal, indicando el modelo del monitor.

### El mouse inalámbrico se mueve con retraso o se desconecta

- **Qué ocurre:** El puntero se congela, se mueve a saltos o deja de responder.
- **Cómo se nota:** Movimientos lentos, clics que no se registran o pérdida de conexión.
- **Causa habitual:** Batería baja, receptor mal conectado o una superficie que no favorece al sensor.
- **Qué hacer:** 1. Cambiar las pilas o cargar el mouse. 2. Conectar el receptor en otro puerto USB, mejor uno frontal. 3. Usar el mouse sobre una superficie limpia y lisa. 4. Apagarlo y volver a encenderlo. 5. Registrar un ticket para pedir un mouse de reemplazo si continúa.

### Algunas teclas del teclado no responden o se repiten

- **Qué ocurre:** Al escribir faltan letras o aparecen repetidas.
- **Cómo se nota:** Teclas duras, letras que no salen o que se escriben varias veces.
- **Causa habitual:** Suciedad entre las teclas o desgaste del teclado.
- **Qué hacer:** 1. Apagar el equipo y desconectar el teclado. 2. Voltearlo suavemente y sacudirlo para sacar migas o polvo. 3. Limpiar entre las teclas con un paño ligeramente húmedo, sin mojar. 4. Volver a conectarlo y probar en el bloc de notas. 5. Si el problema continúa, registrar un ticket para solicitar un teclado nuevo.

### La impresora imprime con rayas o manchas

- **Qué ocurre:** Las hojas salen con líneas, manchas o colores débiles.
- **Cómo se nota:** Franjas blancas o negras, texto borroso o zonas sin tinta.
- **Causa habitual:** Cabezales sucios o tóner o tinta por cambiar.
- **Qué hacer:** 1. Revisar el nivel de tinta o tóner en el panel de la impresora. 2. Ejecutar la limpieza de cabezales desde el menú de mantenimiento. 3. Imprimir una página de prueba para comprobar el resultado. 4. Confirmar que el papel sea el adecuado y esté seco. 5. Registrar un ticket indicando el modelo para que soporte cambie el consumible.

### Hay una hoja atascada en la impresora

- **Qué ocurre:** La impresora se detiene y muestra un aviso de atasco de papel.
- **Cómo se nota:** Luz de error, mensaje de atasco y trabajos que no avanzan.
- **Causa habitual:** Papel mal colocado, arrugado o demasiado cargado en la bandeja.
- **Qué hacer:** 1. Apagar la impresora. 2. Abrir las tapas indicadas y retirar la hoja con cuidado, tirando suave y parejo. 3. Revisar que no queden pedazos de papel dentro. 4. Colocar el papel bien alineado y sin exceso en la bandeja. 5. Encender la impresora y reenviar el trabajo; si se atasca otra vez, registrar un ticket.

### El portátil se queda con la pantalla negra al abrir la tapa

- **Qué ocurre:** Al abrir el portátil no se enciende la pantalla o no sale de la suspensión.
- **Cómo se nota:** Pantalla negra, luces encendidas y sin respuesta al tocar el teclado.
- **Causa habitual:** El equipo quedó en suspensión profunda o la batería está agotada.
- **Qué hacer:** 1. Conectar el cargador y esperar un minuto. 2. Pulsar una tecla o el botón de encendido de forma breve. 3. Si no responde, mantener pulsado el botón de encendido 10 segundos hasta apagarlo. 4. Volver a encenderlo. 5. Registrar un ticket si ocurre con frecuencia, para revisar la configuración de energía.

## Conectividad

### No hay conexión a internet en toda la oficina

- **Qué ocurre:** Ningún equipo del área puede abrir páginas ni usar servicios en línea.
- **Cómo se nota:** Todos los colaboradores del área reportan la falta de internet al mismo tiempo.
- **Causa habitual:** Falla del equipo de red del área o del servicio del proveedor de internet.
- **Qué hacer:** 1. Confirmar con dos compañeros si también están sin internet. 2. Revisar que el equipo de red del área tenga las luces encendidas. 3. No desconectar cables ni reiniciar equipos de red por cuenta propia. 4. Registrar un ticket de prioridad Alta indicando el área afectada y desde qué hora ocurre. 5. Mientras tanto, usar el trabajo sin conexión y guardar los documentos en el equipo.

### Internet muy lento en horas de más uso

- **Qué ocurre:** Las páginas y las descargas tardan mucho en ciertos momentos del día.
- **Cómo se nota:** Carga lenta de páginas, videollamadas con retraso y descargas que avanzan despacio.
- **Causa habitual:** Alta demanda de la red en horas pico o una descarga pesada en el equipo.
- **Qué hacer:** 1. Cerrar descargas y actualizaciones que se estén ejecutando. 2. Cerrar las pestañas y aplicaciones que no se usen. 3. Probar la velocidad desde un sitio de pruebas de velocidad y anotar el resultado. 4. Acercarse al punto de acceso si se está en Wi-Fi. 5. Registrar un ticket con el horario y el resultado de la prueba para que soporte ajuste la red.

### No aparece la red Wi-Fi corporativa

- **Qué ocurre:** La red Wi-Fi de la empresa no aparece en la lista de redes disponibles.
- **Cómo se nota:** Solo se ven redes de otros lugares o el Wi-Fi aparece desactivado.
- **Causa habitual:** Wi-Fi desactivado en el equipo o modo avión activado.
- **Qué hacer:** 1. Revisar que el modo avión esté desactivado. 2. Activar el Wi-Fi desde el centro de acciones o con la tecla de Wi-Fi del teclado. 3. Acercarse al punto de acceso más cercano. 4. Reiniciar el adaptador desde Configuración, Red e Internet. 5. Si sigue sin aparecer, registrar un ticket indicando la ubicación exacta.

### El Wi-Fi pide la contraseña una y otra vez

- **Qué ocurre:** El equipo solicita de nuevo la contraseña de la red y no logra conectarse.
- **Cómo se nota:** Mensaje de contraseña incorrecta aunque se escribió bien.
- **Causa habitual:** Un perfil guardado de la red quedó desactualizado.
- **Qué hacer:** 1. Ir a Configuración, Red e Internet, Wi-Fi, Administrar redes conocidas. 2. Elegir la red de la empresa y pulsar Olvidar. 3. Buscar la red otra vez y conectarse. 4. Escribir la contraseña con cuidado, revisando las mayúsculas. 5. Si continúa, registrar un ticket para confirmar que la cuenta tenga acceso.

### La videollamada se corta o se escucha entrecortada

- **Qué ocurre:** Durante una reunión el audio y el video se interrumpen.
- **Cómo se nota:** Voz robótica, imagen congelada o avisos de mala conexión.
- **Causa habitual:** Señal débil o varios equipos usando mucha red a la vez.
- **Qué hacer:** 1. Cerrar las aplicaciones y las descargas que consuman red. 2. Apagar la cámara si no es indispensable para liberar ancho de banda. 3. Acercarse al punto de acceso o conectarse con cable de red. 4. Salir de la reunión y volver a entrar. 5. Registrar un ticket con la hora de la reunión para que soporte revise la red.

### No se puede conectar a la red de invitados

- **Qué ocurre:** Una visita no logra usar la red Wi-Fi de invitados.
- **Cómo se nota:** Conecta pero no abre páginas o la página de acceso no aparece.
- **Causa habitual:** El portal de acceso de invitados necesita abrirse desde el navegador.
- **Qué hacer:** 1. Conectarse a la red de invitados. 2. Abrir el navegador y entrar a una página con http para que aparezca el portal de acceso. 3. Aceptar los términos de uso. 4. Si el portal no aparece, olvidar la red y volver a conectarse. 5. Registrar un ticket para que soporte entregue una clave temporal de invitado.

### La VPN conecta pero no se alcanzan los sistemas internos

- **Qué ocurre:** La VPN muestra estado conectado pero no abren los sistemas de la empresa.
- **Cómo se nota:** Estado conectado, páginas internas que no cargan y carpetas compartidas inaccesibles.
- **Causa habitual:** Un nombre interno que no se resuelve o la sesión de VPN a medias.
- **Qué hacer:** 1. Desconectar la VPN y volver a conectarla. 2. Cerrar y abrir el navegador. 3. Probar abrir el sistema por su dirección completa. 4. Reiniciar el equipo si el problema continúa. 5. Registrar un ticket con el nombre del sistema que no abre y la hora para que soporte revise el acceso.

### Conflicto de dirección IP en la red

- **Qué ocurre:** Windows indica que hay un conflicto de dirección IP con otro equipo.
- **Cómo se nota:** Mensaje de conflicto de IP, conexión que se corta y vuelve.
- **Causa habitual:** Dos equipos recibieron la misma dirección de red.
- **Qué hacer:** 1. Abrir el Símbolo del sistema como administrador. 2. Ejecutar ipconfig /release. 3. Ejecutar ipconfig /renew. 4. Comprobar que la conexión vuelva con normalidad. 5. Si el mensaje se repite, registrar un ticket para que soporte revise las direcciones asignadas.

### Un sitio web aparece bloqueado por la empresa

- **Qué ocurre:** Al abrir un sitio aparece un aviso de que el acceso está restringido.
- **Cómo se nota:** Página de bloqueo, mensaje de política de uso o categoría no permitida.
- **Causa habitual:** La empresa filtra algunos sitios para proteger la seguridad y el uso de la red.
- **Qué hacer:** 1. Leer el mensaje del aviso para conocer el motivo del bloqueo. 2. Confirmar que el sitio sea necesario para el trabajo. 3. Registrar un ticket con la dirección del sitio y la razón por la que se necesita. 4. Esperar la revisión y la aprobación del responsable. 5. Mientras tanto, usar los sitios autorizados por la empresa.

### El navegador avisa que el certificado de seguridad no es válido

- **Qué ocurre:** Al abrir un sitio aparece un aviso de que la conexión no es privada.
- **Cómo se nota:** Pantalla de advertencia roja con un error de certificado.
- **Causa habitual:** Fecha y hora del equipo incorrectas o un certificado vencido en el sitio.
- **Qué hacer:** 1. Comprobar que la fecha y la hora del equipo estén bien. 2. Recargar la página con Ctrl y F5. 3. No continuar si se trata de un sitio externo que pide datos personales. 4. Para un sistema de la empresa, anotar la dirección y una captura del aviso. 5. Registrar un ticket para que soporte revise el certificado.

### El equipo se conecta a la red Wi-Fi equivocada

- **Qué ocurre:** El equipo se une a una red distinta de la de la empresa o a una sin internet.
- **Cómo se nota:** Conexión a una red de invitados o a otra red vecina, y sin acceso a los sistemas internos.
- **Causa habitual:** Hay varias redes guardadas y Windows elige la de mejor señal.
- **Qué hacer:** 1. Abrir Configuración, Red e Internet, Wi-Fi, Administrar redes conocidas. 2. Olvidar las redes que no se necesiten. 3. Conectarse manualmente a la red corporativa. 4. Marcar la opción de conectarse automáticamente solo en esa red. 5. Registrar un ticket si el equipo vuelve a cambiar de red.

### La VPN se desconecta cada pocos minutos

- **Qué ocurre:** La conexión VPN se corta con frecuencia durante el trabajo remoto.
- **Cómo se nota:** Avisos de desconexión, sistemas internos que dejan de responder.
- **Causa habitual:** Conexión de internet inestable o un cambio de red durante la sesión.
- **Qué hacer:** 1. Revisar que el internet de casa funcione sin cortes. 2. Acercarse al router o conectarse con cable. 3. Cerrar la VPN y volver a conectarla. 4. Evitar cambiar de red Wi-Fi mientras se trabaja. 5. Registrar un ticket con las horas de las desconexiones para que soporte revise.

### El teléfono IP no tiene tono o no se registra

- **Qué ocurre:** El teléfono de escritorio no permite llamar o muestra un aviso de no registrado.
- **Cómo se nota:** Pantalla con un mensaje de error, sin tono de marcado o sin extensión.
- **Causa habitual:** El teléfono perdió la conexión de red o su registro con la central.
- **Qué hacer:** 1. Revisar que el cable de red del teléfono esté firme. 2. Desconectar la alimentación del teléfono, esperar 10 segundos y volver a conectarla. 3. Esperar a que se registre y aparezca la extensión. 4. Probar llamar a un compañero. 5. Registrar un ticket con el número de extensión si el aviso continúa.

### No se encuentra una impresora de red por su nombre

- **Qué ocurre:** El equipo no encuentra la impresora compartida al intentar agregarla.
- **Cómo se nota:** Aviso de que Windows no puede conectar con la impresora o de que no se encuentra.
- **Causa habitual:** El nombre de la impresora cambió o el equipo no está en la red correcta.
- **Qué hacer:** 1. Confirmar que el equipo esté conectado a la red de la empresa o a la VPN. 2. Abrir Configuración, Impresoras y escáneres, Agregar un dispositivo. 3. Elegir la impresora de la lista del área. 4. Si no aparece, pedir a un compañero el nombre exacto de la impresora. 5. Registrar un ticket con el nombre y la ubicación de la impresora.

## Aplicaciones

### La aplicación de facturación muestra datos desactualizados

- **Qué ocurre:** El sistema de facturación muestra cifras o facturas que no incluyen lo más reciente.
- **Cómo se nota:** Totales que no coinciden con lo registrado ese día o facturas que faltan en la lista.
- **Causa habitual:** Información en caché del navegador o una sincronización pendiente.
- **Qué hacer:** 1. Pulsar Ctrl y F5 para recargar la página por completo. 2. Cerrar sesión y volver a entrar. 3. Borrar la caché del navegador desde su menú. 4. Esperar unos minutos y volver a consultar. 5. Registrar un ticket con un ejemplo de factura que falte para que soporte revise la sincronización.

### Error al subir un archivo al portal interno

- **Qué ocurre:** El portal interno rechaza un archivo o se queda cargando al subirlo.
- **Cómo se nota:** Mensaje de archivo no permitido, barra de carga detenida o error al terminar.
- **Causa habitual:** El archivo supera el tamaño permitido o tiene un formato no admitido.
- **Qué hacer:** 1. Confirmar el tamaño del archivo y comprimirlo si es muy pesado. 2. Verificar el formato admitido, por ejemplo PDF, Word o Excel. 3. Renombrar el archivo sin símbolos ni tildes. 4. Probar con otro navegador. 5. Registrar un ticket con el nombre y el tamaño del archivo.

### El sistema de inventario no guarda los cambios

- **Qué ocurre:** Al modificar un registro en el sistema de inventario los cambios no quedan guardados.
- **Cómo se nota:** Al volver a abrir el registro aparecen los datos anteriores o sale un aviso de error.
- **Causa habitual:** Un campo obligatorio vacío o una sesión que expiró.
- **Qué hacer:** 1. Revisar que todos los campos obligatorios estén completos. 2. Pulsar Guardar y esperar el mensaje de confirmación. 3. Cerrar sesión, volver a entrar y repetir el cambio. 4. Anotar el mensaje de error exacto si aparece. 5. Registrar un ticket con el registro afectado y el mensaje.

### Teams no abre o no muestra los mensajes

- **Qué ocurre:** Microsoft Teams no abre, se queda cargando o no muestra los mensajes nuevos.
- **Cómo se nota:** Pantalla en blanco, círculo de carga permanente o mensajes que no llegan.
- **Causa habitual:** Caché de la aplicación dañada o una actualización pendiente.
- **Qué hacer:** 1. Cerrar Teams por completo desde el icono de la barra de tareas. 2. Abrir de nuevo la aplicación. 3. Si no mejora, cerrar sesión y volver a iniciarla. 4. Limpiar la caché de Teams desde su carpeta de datos con ayuda de soporte. 5. Mientras tanto, usar Teams desde el navegador.

### No se puede compartir pantalla en una videollamada

- **Qué ocurre:** En una reunión no aparece la opción de compartir pantalla o la pantalla compartida se ve negra.
- **Cómo se nota:** Botón de compartir desactivado o los participantes ven una imagen negra.
- **Causa habitual:** Permisos de grabación de pantalla o una aplicación con aceleración de gráficos.
- **Qué hacer:** 1. Cerrar y volver a entrar a la reunión. 2. Confirmar con el organizador que se permita compartir. 3. Elegir compartir una ventana específica en lugar de toda la pantalla. 4. Desactivar la aceleración por hardware en la configuración de la aplicación. 5. Registrar un ticket si continúa.

### El navegador no abre una aplicación web de la empresa

- **Qué ocurre:** Una aplicación web de la empresa no carga o muestra un error de página.
- **Cómo se nota:** Página en blanco, mensaje de que el sitio no está disponible o error de certificado.
- **Causa habitual:** Caché del navegador, una sesión caducada o una interrupción momentánea del sistema.
- **Qué hacer:** 1. Recargar la página con Ctrl y F5. 2. Abrir la dirección en una ventana de incógnito. 3. Probar con otro navegador. 4. Confirmar con un compañero si le sucede lo mismo. 5. Registrar un ticket con la dirección de la aplicación y una captura del mensaje.

### El reporte de Excel conectado al sistema no actualiza los datos

- **Qué ocurre:** Un libro de Excel que trae datos del sistema no refresca la información.
- **Cómo se nota:** Los datos son de fechas anteriores o aparece un aviso de conexión.
- **Causa habitual:** La conexión de datos necesita credenciales o la actualización automática está desactivada.
- **Qué hacer:** 1. Abrir la pestaña Datos en Excel y pulsar Actualizar todo. 2. Si pide credenciales, iniciar sesión con la cuenta corporativa. 3. Confirmar que se esté conectado a la red de la empresa o a la VPN. 4. Guardar el libro y volver a abrirlo. 5. Registrar un ticket con el nombre del reporte si el aviso persiste.

### Una aplicación pide actualizar y no continúa

- **Qué ocurre:** Un programa de la empresa solicita una actualización que no termina.
- **Cómo se nota:** Barra de actualización detenida o mensaje que se repite al abrir.
- **Causa habitual:** Descarga interrumpida o falta de permisos para instalar.
- **Qué hacer:** 1. Guardar el trabajo y cerrar la aplicación. 2. Comprobar que haya conexión estable a internet. 3. Abrir la aplicación como administrador para reintentar. 4. Reiniciar el equipo. 5. Si el aviso continúa, registrar un ticket para que soporte instale la actualización.

### El sistema indica que no tengo permisos para una opción

- **Qué ocurre:** Al intentar usar una opción de un sistema aparece un mensaje de acceso denegado.
- **Cómo se nota:** Opciones en gris o aviso de que no se tienen permisos.
- **Causa habitual:** El perfil de la persona no incluye ese permiso.
- **Qué hacer:** 1. Confirmar que la opción corresponde a las funciones del puesto. 2. Registrar un ticket de Servicios informáticos con el nombre del sistema y la opción que se necesita. 3. Adjuntar la autorización del jefe inmediato. 4. Soporte ajustará el perfil de acceso. 5. Cerrar sesión y volver a entrar para ver el cambio.

### El ERP está muy lento

- **Qué ocurre:** El sistema ERP tarda mucho en abrir pantallas o guardar información.
- **Cómo se nota:** Pantallas que cargan despacio, cursor de espera y operaciones que se demoran.
- **Causa habitual:** Mucho uso del sistema en horas pico o una conexión de red inestable.
- **Qué hacer:** 1. Cerrar las pantallas del ERP que no se estén usando. 2. Probar en otro momento del día para ver si mejora. 3. Revisar que el internet o la red funcionen bien. 4. Confirmar con un compañero si también está lento. 5. Registrar un ticket con la hora, la pantalla y lo que tardó para que soporte revise el sistema.

### Una pantalla del sistema se queda cargando

- **Qué ocurre:** Una pantalla de una aplicación de la empresa se queda en cargando y no avanza.
- **Cómo se nota:** Rueda de carga que no termina o página sin contenido.
- **Causa habitual:** Sesión caducada o una solicitud que no recibió respuesta.
- **Qué hacer:** 1. Esperar un minuto antes de volver a intentar. 2. Recargar la página con Ctrl y F5. 3. Cerrar sesión y volver a entrar. 4. Probar con otro navegador. 5. Registrar un ticket indicando la pantalla y la acción que se hacía.

### Los reportes exportados muestran símbolos extraños en lugar de tildes

- **Qué ocurre:** Al exportar un reporte a Excel o a un archivo de texto, las tildes y la ñ se ven como símbolos raros.
- **Cómo se nota:** Textos como caracteres con signos extraños en vez de acentos.
- **Causa habitual:** El archivo se abre con una codificación distinta a la que se usó al exportar.
- **Qué hacer:** 1. Abrir Excel en vez de hacer doble clic sobre el archivo. 2. Ir a Datos, Obtener datos, Desde texto o CSV. 3. En Origen del archivo elegir Unicode UTF-8. 4. Cargar los datos y comprobar las tildes. 5. Guardar el archivo como libro de Excel. Si el problema continúa, registrar un ticket con el reporte afectado.

### No se puede exportar un reporte a Excel

- **Qué ocurre:** El botón de exportar a Excel no descarga el archivo o muestra un error.
- **Cómo se nota:** No se inicia la descarga, aviso de error o archivo vacío.
- **Causa habitual:** El navegador bloqueó la descarga o el reporte tiene demasiados datos.
- **Qué hacer:** 1. Revisar que el navegador no haya bloqueado la descarga y permitirla. 2. Filtrar el reporte por un rango de fechas más corto. 3. Probar de nuevo con otro navegador. 4. Revisar la carpeta de descargas por si el archivo se guardó con otro nombre. 5. Registrar un ticket con el nombre del reporte y los filtros usados.

### La sesión del sistema se cierra sola

- **Qué ocurre:** Una aplicación de la empresa cierra la sesión sin avisar.
- **Cómo se nota:** Hay que iniciar sesión de nuevo con frecuencia y se pierde lo que se estaba haciendo.
- **Causa habitual:** Tiempo de inactividad cumplido o cookies bloqueadas en el navegador.
- **Qué hacer:** 1. Guardar el trabajo con frecuencia mientras se utiliza el sistema. 2. Evitar dejar la pestaña inactiva por mucho tiempo. 3. Revisar que el navegador permita las cookies del sitio de la empresa. 4. Cerrar otras sesiones del mismo usuario en otros equipos. 5. Registrar un ticket si ocurre varias veces en la misma hora.

## Servicios informáticos

### Solicitar el restablecimiento de contraseña

- **Qué ocurre:** Un colaborador olvidó su contraseña o necesita cambiarla.
- **Cómo se nota:** Mensaje de contraseña incorrecta al iniciar sesión.
- **Causa habitual:** Contraseña olvidada o vencida por la política de seguridad.
- **Qué hacer:** 1. En la pantalla de inicio de sesión elegir la opción de contraseña olvidada si está disponible. 2. Si no, registrar un ticket de Servicios informáticos con el nombre completo y el área. 3. Soporte validará la identidad por un canal seguro. 4. Recibir la contraseña temporal y cambiarla al entrar. 5. Elegir una clave larga y fácil de recordar, y no compartirla con nadie.

### Solicitar una cuenta o acceso nuevo para un colaborador

- **Qué ocurre:** Un nuevo colaborador necesita su cuenta, su correo y los accesos a sus sistemas.
- **Cómo se nota:** La persona no tiene usuario o no ve los sistemas de su puesto.
- **Causa habitual:** Falta la solicitud de alta con la autorización del responsable.
- **Qué hacer:** 1. El jefe inmediato registra un ticket de Servicios informáticos con el nombre, el área y el puesto. 2. Indicar los sistemas que necesitará la persona. 3. Adjuntar la autorización del responsable. 4. Soporte creará la cuenta y entregará los datos de acceso de forma segura. 5. Confirmar con la persona que pueda entrar a todo lo solicitado.

### El buzón de correo está lleno

- **Qué ocurre:** Outlook avisa que el buzón alcanzó su límite y no permite enviar ni recibir.
- **Cómo se nota:** Mensaje de buzón lleno o correos que rebotan.
- **Causa habitual:** Muchos mensajes con archivos adjuntos acumulados.
- **Qué hacer:** 1. Abrir Outlook y revisar el tamaño del buzón en Archivo, Información. 2. Ordenar los mensajes por tamaño y eliminar los más pesados que ya no se necesiten. 3. Vaciar la carpeta de elementos eliminados. 4. Guardar los adjuntos importantes en la carpeta compartida. 5. Si se necesita más espacio, registrar un ticket para solicitar una ampliación.

### Un correo legítimo llega a la carpeta de no deseado

- **Qué ocurre:** Mensajes importantes llegan a la carpeta de correo no deseado.
- **Cómo se nota:** Correos esperados que no aparecen en la bandeja de entrada.
- **Causa habitual:** El filtro del correo clasificó al remitente como poco habitual.
- **Qué hacer:** 1. Abrir la carpeta de correo no deseado. 2. Seleccionar el mensaje legítimo. 3. Elegir No es correo no deseado y agregar al remitente a la lista de remitentes seguros. 4. Revisar esa carpeta con regularidad durante unos días. 5. Registrar un ticket si es un remitente de la empresa para que soporte lo autorice.

### Recibí un correo sospechoso o de phishing

- **Qué ocurre:** Llegó un correo que pide datos, contraseñas o abrir un enlace de forma urgente.
- **Cómo se nota:** Remitente desconocido, errores de redacción, enlaces extraños o solicitudes de pago.
- **Causa habitual:** Intento de suplantación para obtener información de la empresa.
- **Qué hacer:** 1. No hacer clic en los enlaces ni abrir los adjuntos. 2. No responder ni reenviar el mensaje. 3. Usar la opción Informar de Outlook o reenviarlo a soporte como adjunto. 4. Eliminar el mensaje de la bandeja. 5. Si ya se hizo clic o se escribieron datos, registrar un ticket de inmediato para proteger la cuenta. Reportarlo a tiempo ayuda a cuidar a todo el equipo.

### No se puede imprimir en la impresora de red del área

- **Qué ocurre:** Los trabajos enviados a la impresora compartida del área no salen.
- **Cómo se nota:** El trabajo queda en cola, la impresora aparece sin conexión o no se encuentra.
- **Causa habitual:** La impresora está apagada, sin papel o el equipo perdió la conexión con ella.
- **Qué hacer:** 1. Revisar que la impresora esté encendida, con papel y sin mensajes de error en su pantalla. 2. Abrir la cola de impresión y cancelar los trabajos atascados. 3. Elegir de nuevo la impresora del área como predeterminada. 4. Reiniciar el equipo y volver a imprimir. 5. Registrar un ticket con el nombre de la impresora si sigue sin imprimir.

### Solicitar la instalación de un programa autorizado

- **Qué ocurre:** Un colaborador necesita un programa para su trabajo y no lo tiene instalado.
- **Cómo se nota:** La función necesaria no está disponible en el equipo.
- **Causa habitual:** El programa no forma parte del equipo estándar del puesto.
- **Qué hacer:** 1. Registrar un ticket de Servicios informáticos indicando el nombre del programa y el motivo. 2. Adjuntar la aprobación del jefe inmediato. 3. Soporte verificará que el programa sea seguro y tenga licencia. 4. Programar la instalación en un horario conveniente. 5. Confirmar que el programa abra y funcione correctamente.

### Se perdió un archivo y se necesita recuperarlo

- **Qué ocurre:** Un archivo importante se eliminó o se guardó sobre otro por error.
- **Cómo se nota:** El archivo ya no aparece en su carpeta o tiene un contenido anterior.
- **Causa habitual:** Eliminación accidental o guardado sobre una versión anterior.
- **Qué hacer:** 1. Revisar la papelera de reciclaje y restaurar el archivo si está allí. 2. En la carpeta compartida, hacer clic derecho y elegir Restaurar versiones anteriores. 3. Buscar el nombre del archivo con el buscador de Windows. 4. No guardar nuevos cambios en esa carpeta mientras se recupera. 5. Registrar un ticket con la ruta, el nombre y la fecha aproximada para pedir la restauración desde el respaldo.

### Cómo registrar un ticket de soporte

- **Qué ocurre:** Una persona necesita pedir ayuda por un incidente de tecnología y no sabe cómo registrarlo.
- **Cómo se nota:** Hay un problema con el equipo, la red o una aplicación y no se sabe a quién acudir.
- **Causa habitual:** Es la primera vez que se usa la plataforma de Incidentes TI.
- **Qué hacer:** 1. Iniciar sesión en la plataforma de Incidentes TI. 2. Pulsar el botón Nuevo incidente. 3. Escribir un título corto y una descripción de lo que ocurre. 4. Elegir la categoría y la prioridad que mejor describan el caso. 5. Pulsar Registrar y analizar con IA. 6. Leer la orientación del asistente; si no resuelve el problema, enviar el ticket a soporte. Registrarlo a tiempo ayuda a que el equipo te atienda mejor.

### Qué información incluir al reportar un incidente

- **Qué ocurre:** Un ticket llega con pocos datos y soporte necesita pedir más información para ayudar.
- **Cómo se nota:** Descripciones muy cortas como no funciona, que no explican qué ocurre.
- **Causa habitual:** No se sabe qué datos son útiles para diagnosticar.
- **Qué hacer:** 1. Explicar qué se estaba haciendo cuando ocurrió el problema. 2. Indicar desde cuándo sucede y si pasa siempre o a veces. 3. Anotar el mensaje de error exacto, o adjuntar una captura de pantalla. 4. Mencionar el equipo, el área o la ubicación afectada. 5. Contar qué se intentó para resolverlo. Con estos datos soporte puede ayudarte más rápido.

### Qué significan los estados de un ticket

- **Qué ocurre:** Una persona ve el estado de su ticket y quiere entender qué significa cada uno.
- **Cómo se nota:** El ticket aparece como Sin enviar, En revisión, Demorado o Resuelto.
- **Causa habitual:** Cada estado indica en qué parte del proceso de atención se encuentra el ticket.
- **Qué hacer:** 1. Sin enviar: el ticket está registrado pero todavía no se ha enviado a soporte. 2. En revisión: soporte ya recibió el ticket y lo está revisando. 3. Demorado: la atención necesita más tiempo o información, y soporte lo comunica en los comentarios. 4. Resuelto: el problema fue atendido. 5. Se puede ver el avance y los comentarios de soporte en el historial del ticket. Si tienes dudas sobre un estado, escribe un comentario en tu ticket.

### Cómo enviar un ticket a soporte

- **Qué ocurre:** Un ticket está registrado pero soporte todavía no lo atiende.
- **Cómo se nota:** El ticket aparece como Sin enviar y no recibe respuesta.
- **Causa habitual:** Falta enviarlo a soporte para que entre a la lista de atención.
- **Qué hacer:** 1. Abrir Mis tickets e ingresar al ticket que se quiere atender. 2. Leer primero la orientación del asistente por si resuelve el problema. 3. Pulsar Enviar a soporte. 4. Comprobar que el estado cambie a En revisión. 5. Dar seguimiento desde el historial del ticket.

### Cómo editar o borrar mi ticket

- **Qué ocurre:** Una persona registró un ticket con un dato equivocado o ya no lo necesita.
- **Cómo se nota:** El título, la descripción o la prioridad no son los correctos, o el problema ya se resolvió.
- **Causa habitual:** Se cometió un error al registrarlo o el incidente se solucionó por otro medio.
- **Qué hacer:** 1. Abrir Mis tickets y entrar al ticket. 2. Pulsar Editar para corregir el título, la descripción, la categoría o la prioridad. 3. Guardar los cambios; cada edición queda en el historial. 4. Si el problema ya se resolvió, usar la opción de borrar el ticket. 5. Si el ticket está en revisión, avisar a soporte con un comentario antes de borrarlo.

### Cómo elegir la prioridad de un ticket

- **Qué ocurre:** Al registrar un ticket no se sabe qué prioridad escoger.
- **Cómo se nota:** Duda entre Baja, Media, Alta y Crítica al llenar el formulario.
- **Causa habitual:** La prioridad depende de cuánto afecta el incidente al trabajo.
- **Qué hacer:** 1. Crítica: el problema detiene el trabajo de toda un área o de un servicio importante. 2. Alta: afecta a una persona o a un equipo y no puede trabajar con normalidad. 3. Media: se puede trabajar pero con dificultades. 4. Baja: es una consulta o una mejora que no impide trabajar. 5. Elegir con honestidad ayuda a que soporte atienda primero lo más urgente.

### Cómo ver el avance de mi ticket

- **Qué ocurre:** Una persona quiere saber qué está pasando con un ticket que registró.
- **Cómo se nota:** No se sabe si soporte ya lo revisó o si hay comentarios nuevos.
- **Causa habitual:** El avance se consulta dentro de la plataforma.
- **Qué hacer:** 1. Entrar a Mis tickets o al Radar. 2. Abrir el ticket que se quiere consultar. 3. Revisar su estado actual. 4. Leer el historial, donde aparecen la creación, los cambios de estado y los comentarios de soporte. 5. Responder con un comentario si soporte pidió más información.

### Cuándo registrar un ticket y cuándo probar primero la guía del asistente

- **Qué ocurre:** Una persona duda si debe registrar un ticket o intentar resolver el problema por su cuenta.
- **Cómo se nota:** Un inconveniente pequeño que quizá se pueda resolver con pasos sencillos.
- **Causa habitual:** Muchos incidentes comunes tienen una guía que los resuelve sin intervención de soporte.
- **Qué hacer:** 1. Preguntar al asistente describiendo el problema con tus palabras. 2. Seguir los pasos de la guía que te comparta. 3. Si el problema se resuelve, no hace falta registrar un ticket. 4. Si no se resuelve, o si afecta a varias personas, registrar un ticket y enviarlo a soporte. 5. Si es una urgencia que detiene el trabajo, elegir la prioridad Alta o Crítica.

### No llega el código de verificación en dos pasos

- **Qué ocurre:** Al iniciar sesión se pide un código de verificación que no llega.
- **Cómo se nota:** Pantalla esperando el código sin recibirlo.
- **Causa habitual:** Señal débil en el celular, número desactualizado o un retraso temporal del mensaje.
- **Qué hacer:** 1. Esperar un minuto y pedir el código de nuevo. 2. Revisar que el celular tenga señal o conexión a internet. 3. Comprobar que la aplicación de verificación tenga la hora automática activada. 4. Probar el método alternativo si existe. 5. Registrar un ticket para que soporte actualice el número o el método de verificación.

### Los correos enviados no llegan al destinatario

- **Qué ocurre:** Un mensaje se envía sin error pero la otra persona no lo recibe.
- **Cómo se nota:** El destinatario dice que no le llegó el correo, aunque aparece en enviados.
- **Causa habitual:** Dirección mal escrita, mensaje en la carpeta de no deseado del destinatario o adjuntos muy pesados.
- **Qué hacer:** 1. Revisar que la dirección del destinatario esté escrita correctamente. 2. Pedirle que revise su carpeta de correo no deseado. 3. Reducir el tamaño de los adjuntos o compartirlos con un enlace. 4. Reenviar el mensaje con un asunto claro. 5. Registrar un ticket con la hora y el destinatario para que soporte revise el envío.

### Configurar el correo de la empresa en el celular

- **Qué ocurre:** Una persona quiere recibir su correo corporativo en el teléfono.
- **Cómo se nota:** No se sabe cómo agregar la cuenta o el celular pide datos del servidor.
- **Causa habitual:** Falta agregar la cuenta corporativa en la aplicación de correo.
- **Qué hacer:** 1. Abrir la aplicación de correo del celular, por ejemplo Outlook. 2. Elegir Agregar cuenta y escribir el correo corporativo. 3. Iniciar sesión con la contraseña de la cuenta. 4. Aceptar los permisos de seguridad que solicite la empresa. 5. Si pide datos del servidor o aparece un error, registrar un ticket para que soporte guíe la configuración.

### Solicitar acceso a una carpeta compartida

- **Qué ocurre:** Una persona necesita entrar a una carpeta compartida de otra área.
- **Cómo se nota:** Mensaje de acceso denegado al abrir la carpeta.
- **Causa habitual:** Los accesos de las carpetas se otorgan por solicitud y con autorización.
- **Qué hacer:** 1. Registrar un ticket de Servicios informáticos con la ruta de la carpeta. 2. Indicar si se necesita solo leer o también modificar los archivos. 3. Adjuntar la autorización del responsable de la carpeta. 4. Soporte otorgará el acceso y avisará. 5. Cerrar sesión y volver a entrar para ver la carpeta.

### Solicitar un equipo de reemplazo o en préstamo

- **Qué ocurre:** El equipo de trabajo falló o se necesita uno temporal.
- **Cómo se nota:** El equipo no se puede usar y hay trabajo pendiente.
- **Causa habitual:** Avería o necesidad temporal de un equipo adicional.
- **Qué hacer:** 1. Registrar un ticket de Hardware con el problema del equipo y la prioridad. 2. Indicar el tiempo aproximado que se necesita el reemplazo. 3. Guardar el trabajo en la carpeta compartida de la empresa. 4. Soporte confirmará la disponibilidad de un equipo. 5. Devolver el equipo prestado en cuanto el original quede reparado.

### Retirar los accesos de un colaborador que deja la empresa

- **Qué ocurre:** Una persona termina su relación laboral y se deben cerrar sus accesos.
- **Cómo se nota:** Aún existen cuentas, correo y permisos a nombre de quien ya no trabaja.
- **Causa habitual:** Falta la solicitud de baja de accesos.
- **Qué hacer:** 1. El jefe inmediato registra un ticket de Servicios informáticos con el nombre de la persona y la fecha de salida. 2. Indicar quién recibirá los archivos y los correos importantes. 3. Soporte desactivará las cuentas y los accesos el día indicado. 4. Recoger el equipo y los dispositivos entregados. 5. Confirmar con soporte que todo quedó cerrado.

### Cambiar el nombre o el correo de una cuenta de usuario

- **Qué ocurre:** Una persona necesita corregir su nombre o su correo en los sistemas.
- **Cómo se nota:** El nombre aparece mal escrito o el correo cambió.
- **Causa habitual:** Datos registrados con un error o cambio de datos personales.
- **Qué hacer:** 1. Registrar un ticket de Servicios informáticos con el dato actual y el dato correcto. 2. Adjuntar la autorización del responsable de Recursos Humanos si aplica. 3. Soporte actualizará la cuenta. 4. Cerrar sesión y volver a entrar con el nuevo dato. 5. Avisar a los compañeros del cambio de correo para evitar mensajes perdidos.

### Solicitar apoyo técnico para una reunión o un evento

- **Qué ocurre:** Se necesita ayuda con el equipo, el audio o la conexión para una reunión importante.
- **Cómo se nota:** Una presentación o una videollamada con invitados que requiere tecnología preparada.
- **Causa habitual:** Antes de un evento conviene que soporte revise el equipo y la red.
- **Qué hacer:** 1. Registrar un ticket con anticipación, con la fecha, la hora y el lugar de la reunión. 2. Indicar qué se necesita, por ejemplo proyector, micrófonos o videollamada. 3. Soporte revisará el equipo antes del evento. 4. Llegar unos minutos antes para hacer una prueba de audio y video. 5. Tener a mano el contacto de soporte durante la reunión.
