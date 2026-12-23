# Protocolo común Claude / ChatGPT — Memphis

Norma complementaria: [AGENTS.md](AGENTS.md) es obligatoria y prevalece sobre este documento. Se aplica por igual a cualquier asistente. No autoriza cambios de datos, seguridad ni producción. Base verificada: main `4eb7b6136afc26e582ae3ee57f03adbcc93c4f3c` (el commit añade AGENTS.md; código de aplicación igual a `0c00320`).

## Trabajo en paralelo
1. Leer AGENTS.md, SEGURIDAD.md, este protocolo y ESQUEMA_DATOS.md. Consultar las ramas remotas y su último commit; comprobar si el otro asistente modificó los mismos archivos.
2. Claude y ChatGPT trabajan en ramas propias (ChatGPT: `rediseno-ui-ux` existente). No sobrescribir ramas ajenas, respaldos ni main. Si hay divergencias, revisar el diff y resolver solo conflictos propios; no reemplazar archivos completos a ciegas.
3. Clasificar cada cambio: **visual** (CSS, orden de nodos, navegación), **funcional** (lógica, filtros, cálculos), **estructural/crítico** (campos persistentes, cifrado, sincronización, compartición). Los dos últimos requieren propuesta previa y aprobación según AGENTS.md; los cambios estructurales requieren además coordinación explícita entre asistentes y matriz de compatibilidad.
4. Preservar IDs DOM, listeners, valores, restricciones, acciones visibles o accesibles, cadena de wrappers y orden de scripts. Ocultar no es vaciar, desactivar o eliminar. Mantener las rutas y tipos existentes.
5. Registrar commits pequeños con motivo; ejecutar `git add -A` y después `bash tools/guardia.sh` antes de **cada** commit; no hacer commit si falla. Ejecutar pruebas apropiadas, sin datos reales ni nuevas dependencias de aplicación.
6. Informar rama, SHA, archivos, pruebas ejecutadas y fallos/limitaciones. PR en borrador. Integrar a main solo con autorización explícita del propietario, después de la revisión visual y técnica.

## Contrato de datos
- Las fuentes normativas son los normalizadores actuales del código y su orden de ejecución, no la interfaz. Ver ESQUEMA_DATOS.md.
- No agregar, renombrar, eliminar ni reinterpretar campos; no modificar FORMATO=3, ni formatos de fechas, horas, identificadores, unidades, claves, huellas o marcas de borrado. No cambiar reglas de acceso, PIN, cifrado, IndexedDB, respaldo, papelera, historial, sincronización, IA o compartición.
- Los registros se reconstruyen por lista permitida. **Un cliente anterior elimina campos nuevos desconocidos en registros normalizados**. No añadirlos sin diseñar, revisar y aprobar una solución compatible, incluidos clientes antiguos/offline; no hacer un passthrough indiscriminado de campos desconocidos (riesgo de seguridad). No asumir que cambiar FORMATO arregla esto.
- Una propuesta estructural debe describir: colección y campo, significado/unidad, tipo y límites, valor ausente/nulo, normalizador, guardado, render escapado, huella/fusión, exportación y privacidad, adjuntos/relaciones, migración ida y vuelta, clientes antiguos, recuperación y pruebas. Sin aprobación no se implementa.
- Las preferencias exclusivamente visuales pueden persistir localmente sin contenido personal (ej. modo y secciones desplegadas). No exportarlas a la base cifrada o compartida sin aprobación.
- No copiar registros reales, claves, tokens, enlaces privados ni datos de estudiantes al repositorio, CI, servicios de demostración o logs. No usar el Dropbox real para pruebas. Mantener CSP y escape. La aplicación de producción y la demo son entornos separados.

## Matriz mínima antes de integrar
| Caso | Evidencia requerida |
| --- | --- |
| Misma versión, guardar/reabrir | Registros sintéticos, IDs, campos conocidos, adjuntos y relaciones |
| Base → rama → base / rama → base → rama | Sobres cifrados reales generados en memoria; normalización de registros representativos, archivo de Cursos separado |
| Datos incorrectos o desconocidos | Rechazo o normalización segura; no ampliar listas permitidas automáticamente |
| Edición visual con campos plegados | IDs y nodos, valores al guardar, funciones accesibles, móvil/escritorio |
| Dos dispositivos | Fusión con ancestro, altas independientes, edición concurrente y marcas de borrado |
| Compartición familiar | Permisos, exclusión privada, adjuntos y salud; simulación aislada |
| Respaldo y retorno | Verificar un respaldo de datos cifrado y su restauración en entorno aislado; respaldo Git no sustituye respaldo de datos |
| Seguridad | Guardia, pruebas existentes de privacidad/cifrado y no envío externo |

Ejecutar `python3 pruebas/t_compat_versiones.py` (Playwright + Chromium; Git debe tener el commit de referencia). Opción `--referencia SHA` para comparar la versión que se aprobará. Ver el script para alcance y variables. Las pruebas de navegador existentes siguen siendo obligatorias según los cambios; esta suite es complementaria. No equivale a auditoría completa ni a prueba contra Dropbox real.

## Qué hacer ante incompatibilidad
No integrar, no forzar push ni modificar el normalizador para ocultar el fallo. Conservar evidencias sintéticas y avisar al propietario. Si ya hubiese una versión incompatible en producción, no abrir datos reales con una versión anterior hasta evaluar la pérdida potencial; preservar copias cifradas y coordinar la recuperación. La publicación de main y la restauración de datos son operaciones diferentes y requieren autorización.

## Actualización de referencia
Para UX integrado, la referencia es `625973a391909e1d4fc89ef14a56c099bb097dc4` (main con compat.js y lote1 de Claude). Prevalecen AGENTS.md y PROPUESTA-compatibilidad.md actuales. El esquema anterior es un inventario histórico; no sustituye los cambios aprobados de Claude, en particular salud[].evo[].lug y compatVer. Ejecutar la versión de t_compat_versiones.py de main con --referencia explícita.
