# Memphis · revisión visual v6 (primera iteración)

Rama propuesta: `rediseno-ui-ux`. Base: `334ba7197b24ff2428f5179afe4350a2473d2cd8`.

## Alcance de esta iteración

- **Inicio:** jerarquía visual de captura rápida y tarjetas.
- **Finanzas:** tratamiento visual de las tres pestañas existentes (Esencial, Banco y Soportes), campos e importe. No cambia la clasificación de los campos, cálculos ni guardado.
- **Diario:** editor común, ubicación, personas y acciones de adjuntos plegables; se conservan fecha, tipo, alertas y mecanismos de recordatorios existentes.
- **Salud:** editor común, adjuntos plegables, tarjetas de perfiles; no se ocultan datos clínicos esenciales.
- **Biblioteca:** editor de recursos y editor de libretas coherentes; libreta/etiquetas plegables cuando vacíos, sin intervenir en autoguardado.
- **Hogar:** presentación de registros y ubicación plegable.
- **Proyectos:** tarjetas, editor de proyecto y sección de código/color plegable.
- **Cursos:** tarjetas y editor de curso; codocentes opcionales plegables. No se altera la evaluación, asistencia ni cifrado de cursos.

Se añaden `ui6.css` y `ui6.js` después de los estilos y scripts existentes. El JS trabaja solo con DOM y no accede a datos, claves, red o almacenamiento. Los campos originales permanecen en la misma ubicación del DOM; los nuevos controles son botones de tipo button. La opción existente Apariencia › Diseño nuevo (v4) desactiva también esta capa. El service worker solo incorpora los nuevos archivos de código y el nombre de caché; no se cambia su comportamiento.

## Pruebas antes de integrar

1. Abrir una copia local independiente, no el mismo origen del sitio de producción; crear datos ficticios o cargar el archivo de demostración del harness. Nunca configurar Dropbox, parejas o credenciales reales en la prueba.
2. Ejecutar `bash tools/guardia.sh`, `node --check ui6.js` y revisar el diff.
3. Ejecutar `python pruebas/t_ui6.py` con Playwright/Chrome y `MEMPHIS_DEMO` apuntando a datos ficticios. Después, ejecutar la suite existente `pruebas/correr_todo.sh` e inspeccionar resultados.
4. Revisar visualmente a 412 y 1280 px, tema claro/oscuro, todos los tipos de nota y evento, recursos, adjuntos, permisos y módulos. Confirmar que se puede editar y guardar usando los controles originales.
5. Comprobar datos antes y después, sincronización y funcionamiento sin conexión en una cuenta de pruebas. No integrar en main hasta la aprobación del propietario.

La reorganización profunda de formularios y navegación que figura en los prototipos es una fase posterior: esta primera iteración no sustituye las vistas existentes ni cambia modelos, reglas o permisos. Pruebas de navegador pendientes en el entorno actual (no dispone del ejecutable Chrome).

## Segunda iteración (revisión)

- Preferencias visuales por editor y por pestaña: Rápido, Personalizado, Completo, recordar secciones y restablecer. Se guardan únicamente modo y booleanos de visibilidad en una clave local independiente; no valores de formularios.
- Fecha y contexto, recordatorios, adjuntos y organización se pliegan sin cambiar los identificadores ni los manejadores. La fecha permanece visible en eventos y los avisos que ya tienen acciones activas se muestran. Las opciones de privacidad y titularidad no cambian.
- Finanzas: primera pestaña «Movimiento», monto primero, tipo/cuenta/establecimiento/categoría, fecha/hora, titularidad; se conserva el formulario y las pestañas. Las acciones de ubicación/personas tienen su sitio explícito; banco conserva renta/revisión y soportes conserva garantías.
- Inicio: prioriza Por atender. Salud, Hogar, Biblioteca, Proyectos y Cursos conservan navegación y vistas originales; las acciones existentes y tarjetas reciben jerarquía común.
- `pruebas/revision_ui6.py` crea una instancia vacía y ficticia por tamaño/tema, bloquea peticiones externas, comprueba navegación de ocho módulos, edición y guardado en varias áreas y conservación de datos entre pestañas. No usa archivos personales. El workflow de revisión produce capturas reales en un artefacto de Actions (sin publicar un sitio).
- Las propuestas conceptuales no obligan a crear categorías, espacios ni nuevos datos; cualquier diferencia funcional permanece fuera de alcance. Integración en main solo tras revisión y pruebas.

## Sincronización con main (0c00320)

La rama de trabajo sigue siendo `rediseno-ui-ux`. Se incorpora el historial de main, incluida la Papelera unificada, el sistema FX, formatos de hora, barra compacta, mapa de campos y arreglo móvil de pestañas. FX es el único responsable de mover los nodos de Notas/Eventos y Finanzas; UI6 solo añade preferencias de apertura a sus secciones existentes. Para los otros editores, UI6 conserva los pliegues y estilos propios. Se conserva la estructura original de app.js y lugares3.js de main; no se añade ningún script externo ni se toca cifrado/sincronización. El caché de código incluye las dos capas.

## Iteración integrada (base 625973a)
La primera capa UI6 se retira del árbol final: no se cargan ui6.js ni ui6.css.
Se reutilizan FX, sus mapas y sus secciones nativas. Menú de vista bajo demanda; secciones conservadoras para Biblioteca, Salud, Hogar, Proyectos, Cursos y Viajes. Inicio y libretas reciben coherencia de estilos, no un rediseño exhaustivo. No se cambia el modelo ni se guardan preferencias nuevas. Los editores especializados aún requieren revisión individual. Ver PREVIEW_LOCAL.md para la prueba privada.
