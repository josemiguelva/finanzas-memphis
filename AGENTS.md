# Reglas para asistentes que trabajen en Memphis

Memphis es una aplicación web progresiva (HTML, CSS y JavaScript nativo, sin frameworks) que guarda datos personales, financieros y de salud **cifrados**. El repositorio es público y contiene **solo código**. Lee todo este archivo antes de cambiar algo.

## 1. Cómo trabajar

- Trabaja en **tu propia rama** (por ejemplo `ux/chatgpt`), creada desde `main`. **Nunca** hagas commit ni push directo a `main`.
- Commits pequeños, cada uno con una descripción de qué cambió y por qué.
- Antes de cada commit: `git add -A` y **después** `bash tools/guardia.sh`. Si la guardia falla, no hagas commit.
- No borres ni debilites pruebas existentes en `pruebas/`. Ejecuta las que correspondan a lo que tocaste (`python3 pruebas/t_<nombre>.py`; usan datos sintéticos).
- No reconstruyas la app desde cero ni cambies de arquitectura o de framework.
- La versión pública está respaldada en la rama `respaldo/memphis-claude-ds3`; no la modifiques.

## 2. Datos: lo que NO se puede hacer

- **Nunca** subas datos reales: archivos `.fmx`, `.fma`, `.json` con datos, hojas de cálculo, extractos, PDFs, fotos, claves, tokens, enlaces privados (iCal, Proton), nombres de personas reales ni números de cuenta.
- **No cambies** el cifrado, la derivación de claves, el PIN, IndexedDB, las huellas SHA-256, la deduplicación de archivos, la sincronización con Dropbox, los respaldos, la papelera, el historial ni la compartición.
- **No cambies el modelo de datos** (nombres de campos, tipos, formatos de fecha) sin una propuesta previa aprobada.

## 3. Compatibilidad entre versiones (muy importante)

Al cargar, cada versión **reconstruye** cada registro conservando solo los campos que conoce (`migrar` en `app.js`, `migrarDiario`, `migrarSalud`, `migrarBiblio`, `migrarVinculos` y los normalizadores de `MIGRAR_EXTRA`). Lo hace por seguridad: es la defensa contra inyección de HTML. Consecuencias:

- **Si añades un campo nuevo a un registro, debes añadirlo también a su normalizador**, con validación (tipo, longitud, formato). Si no, se pierde en la siguiente carga.
- Una versión **más vieja** que no conozca tu campo lo borrará al guardar o sincronizar. `compat.js` (ver PROPUESTA-compatibilidad.md) conserva desde su versión los campos desconocidos, limpios y sin mostrarlos, pero las versiones anteriores siguen borrándolos: **no añadas campos nuevos** sin aprobación, y nunca antes de que esa versión esté publicada.
- No debilites `compat.js` ni sus pruebas (`pruebas/t_compat.py`, `pruebas/t_compat_versiones.py`).
- No cambies el significado de un campo existente. Por ejemplo, `valor` de un movimiento es el valor contable **en pesos colombianos**; el importe en otra moneda, la moneda y la tasa viven aparte en `div`.
- No cambies `FORMATO` en `app.js`.
- Todo texto que venga de los datos se muestra **escapado** (`esc()`). No uses `innerHTML` con datos sin escapar.

## 4. Seguridad de la página

- Política de contenido estricta (`script-src 'self'`): **no** cargues scripts, estilos ni fuentes de otros sitios. Las librerías van copiadas en `vendor/`.
- No añadas telemetría ni envíos nuevos de datos a ningún servidor.
- La IA es **solo a pedido**: nada se envía automáticamente. Salud queda excluida por defecto y las notas privadas nunca se envían.

## 5. Interfaz (rediseño en curso)

- Hay una capa de diseño en `formularios-ui.css`, `formularios-ui.js` y `formularios-mapas.js`. Reorganiza los formularios **moviendo** los controles existentes: no los clona ni los reemplaza.
- **No cambies ni borres ids de elementos**: muchas extensiones los leen por id al guardar. Tampoco clones controles que ya tienen eventos.
- Muchas funciones están envueltas por otras extensiones (`editarD`, `guardarD`, `editar`, `editarV`, `dlg`, `changed`, `render`). Respeta esa cadena y el orden de carga de `index.html`.
- Si agregas archivos JS o CSS: inclúyelos en `index.html` en el orden adecuado y en la lista `FILES` de `sw.js`, y sube la versión (`APP_VERSION` en `app.js` y la del caché en `sw.js`).
- Usa las variables CSS existentes (`--pri`, `--ink`, `--mut`, `--line`, `--card`, `--bg`, `--chip`, `--ok`, `--warn`, `--bad`, `--mod`), no colores fijos, para respetar temas y tamaños de letra.
- Horas siempre en formato de 24 horas.
- Las funciones existentes no se eliminan: se pueden reubicar en menús, secciones plegables o pestañas, pero deben seguir disponibles.

## 6. Al terminar

Deja en la descripción de tu último commit (o en un archivo `CAMBIOS-<tu-nombre>.md` en tu rama):

- Qué archivos cambiaste y por qué.
- Qué pruebas ejecutaste y su resultado real. No afirmes que una prueba pasó si no la ejecutaste.
- Cualquier cambio que toque datos, guardado o seguridad, señalado aparte.
