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
