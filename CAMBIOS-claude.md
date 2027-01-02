# Cambios de Claude — rama datos/compatibilidad

- `compat.js` (nuevo, después de `app.js`; también en `index.html` y `sw.js`): conserva campos desconocidos limpios y avisa de datos más nuevos. Detalle en PROPUESTA-compatibilidad.md. **Toca el modelo de carga de datos** (aprobado por el propietario, opción A).
- `hogar.js`: «Sin aviso» (-1) ya no se convierte en 0 al recargar. **Cambio funcional** aprobado por el propietario.
- `pruebas/t_compat.py` (nuevo) y `pruebas/t_compat_versiones.py` (traído de `rediseno-ui-ux`, ajustado a la opción A sin quitar comprobaciones).
- AGENTS.md: sección 3 actualizada con el nuevo mecanismo.
- Pruebas ejecutadas de verdad en este entorno: `t_compat.py` (todo OK), `t_compat_versiones.py` (todo OK en la rama; Hogar en la referencia informado como conocido), suite completa de `pruebas/` antes del arreglo de Hogar (todo OK salvo `t_hogmenu.py`, que ya fallaba en `main`).
- No se tocó cifrado, sincronización (salvo no sincronizar con datos más nuevos), papelera, historial ni compartición.

## 2026.12.23-lote1 (rama ux/lote-dic23)
Pedido del dueño: menos sobrecarga visual sin perder funciones.
- salud.js / salud4.js: «Cómo sigue» guarda también 📍 lugar (campo nuevo `lug` en cada anotación de `evo`, con validación ≤300 en `migrarSalud`; compat.js ya publicado lo conserva). **Arreglo**: si el mismo registro se editaba en dos equipos, la sincronización elegía una versión entera y perdía anotaciones; ahora se unen por id (con sus fotos).
- salud.js: síntomas con un solo campo de búsqueda; sugiere parecidos (plural/singular, tildes, 1–2 letras) y no duplica; sin escribir solo muestra los 4 más usados.
- personas.js + ui3.css: Personas · Lugares · Temas en pestañas (al buscar se ven todos).
- personas4.js: «¿Con quién?/¿Para quién?»: campo de búsqueda + 2 atajos recientes en vez de todas las burbujas (aplica en notas, movimientos y Notas).
- geo2.js / viajes (CSS): se quitó la vista 🗺️ Mapa (bloqueaba). Cada lugar se abre en Google Maps, Apple Maps, Waze u OpenStreetMap. El código del mapa queda en el archivo sin usarse.
- lugares3.js: «🔎 Buscar» (dirección/OSM, enlaces, coordenadas, Plus Code) también en el lugar del movimiento; el botón dice «🔎 Buscar».
- extras.js: tareas 🗄 Archivar (una o en bloque las antiguas): la línea pasa a «- [-] …», sale de la lista y el texto queda en su nota; sección «Archivadas» con ↩ Restaurar. Sin cambio de modelo. Se quitó de la vista lo de renta (campo y tarjeta); `S.renta` se conserva y sincroniza.
- proyectos.js: Mis tareas con ＋ añadir (elige proyecto), ✏️ editar y 🗑 eliminar (con deshacer).
- libretas.js: lateral de Notas con filtro, secciones plegables, todas las etiquetas (antes 25) y ✎ para renombrar/unir etiquetas; renombrar una libreta con el nombre de otra las une.
- formularios-mapas.js / escritura.js: «💬 Nota» (`#eN`, mismo campo) en la primera pestaña del movimiento con @persona/@lugar (se ligan al elegirlos) y botones 📷 Foto / 🔗 Enlace hacia Soportes.
- escritura.js: el texto de recordatorios ya no dice «solo Telegram» (llegan como notificación y/o Telegram).
- Pruebas: nueva t_lote1.py (52 OK). Ajustadas por el cambio de ubicación/función pedido: t_fxfin (nota en 1.ª pestaña, sin renta), t_compat (nota en 1.ª pestaña, misma verificación), t_geo y t_viajes (mapa quitado), t_notas2 (persona por búsqueda). Suite completa: todo OK salvo t_hogmenu (falla previa en main, sin relación).
- **Toca datos/guardado**: campo `lug` nuevo en `salud[].evo[]`; fusión de sincronización de Salud (unión de anotaciones solo cuando hay conflicto real).

## 2026.12.23-vista1 (rama ux/vista-limpia) — vista limpia
Pedido: vista limpia y fácil, con lo avanzado en plegables, sin quitar nada (idea tomada de la propuesta de ChatGPT).
- vista-limpia.js / vista-limpia.css (nuevos; en index.html y sw.js): Inicio con 4 accesos (resto en «＋ Más»), «Por atender» primero en el teléfono y resúmenes en un plegable que recuerda su estado; ayuda de captura plegada también en PC; etiquetas Personal/Trabajo · Privada · Fijada · Importante bajo el título del editor (pulsan los botones originales); atajos Gasto · Tarjeta · Ingreso · Transferencia que eligen una opción del selector «Tipo» (que sigue completo); secciones plegables con resumen en Salud, Hogar, Biblioteca, Proyectos y Viajes (mueven los bloques originales; la principal se abre según el tipo; se ocultan si no aplican); horas 24 h en Salud, Hogar y «Cómo sigue».
- formularios-mapas.js / formularios-ui.css: evento con filas Inicio y Fin; menú ⋯ con «Expandir/Plegar secciones» (de la revisión de ChatGPT).
- proyectos.js: **arreglo** — «Nombre corto» y «Código» compartían el id `pjC`; el código se sobrescribía con el apodo. El código ahora es `pjCod`.
- Pruebas: nueva t_vista.py (52 OK). t_hogmenu actualizada (el ícono reemplaza al emoji «✔»; sigue verificando que el ítem existe y funciona). Suite completa OK.
- Sin cambios de modelo de datos, cifrado ni sincronización.

## 2026.12.23-inicio1 (rama ux/inicio2) — Inicio ordenado (idea de la propuesta visual)
- vista-limpia.js/.css: «Mi agenda» con franja de 7 días (L–D); tocar un día muestra su agenda y enlaza al Diario; hoy conserva agenda, tareas y notas; plegable con estado recordado. Accesos rápidos en mosaico (4 + «Más»). «Mis módulos» plegable solo en teléfono/tableta (en PC está la barra lateral). Pie «Datos cifrados». «Por atender» sigue abajo y plegado, como pidió el dueño.
- Solo mueve/decora nodos existentes y usa itemsRango/tarjetaItem/bindItems; sin cambios de datos.
- Pruebas: t_vista ampliada (agenda semanal, plegado, módulos). Relacionadas OK.

## 2026.12.23-inicio5 (rama perf/personas) — Personas y Lugares rápidos
- personas.js: la lista calculaba usosFicha() por cada ficha (recorre todas las notas y movimientos y resuelve cada mención): crecía con fichas × registros × fichas. Ahora un índice de usos con una pasada por las notas y un índice de palabras para movimientos, en caché hasta el siguiente cambio (GEN); y solo se arma la pestaña visible. Con 600 fichas, 3000 notas y 6000 movimientos sintéticos: de 39–77 s a 0,2–0,35 s. Los conteos coinciden con usosFicha() (prueba).
- Pruebas: nueva t_personas_rapido.py; t_lote1, t_sugper, t_notas2, t_compat OK.

## 2026.12.23-inicio6 (rama perf/personas)
- diario.js: sin la caja «Escribe algo…» en el Diario; la agenda empieza con la fecha. En la barra de fecha: ＋ (nota completa) y ⋯ (foto, audio, traer de Google .ics, importar de Diarium). Mensaje de día vacío actualizado.
- salud.js: la escritura rápida solo en Resumen (no en Historial, Perfiles ni Síntomas).
- vista-limpia.js/.css: editor de Salud con el tipo en una fila compacta deslizable (los 8 tipos), «¿De quién?» después de título y fecha con chips pequeños, y «＋ Hasta qué día» plegado cuando está vacío.
- Pruebas: t_diabuscar y t_vista ampliadas; t_iconos actualizada (la caja ya no existe). Suite completa OK.

## 2026.12.23-inicio7 (rama fix/viajes-personas)
- etiquetas.js (listas desplegables en el celular): las listas largas (más de 8 opciones: personas, lugares, comercios…) ya no aparecen al tocar el campo; solo sugieren al escribir (máx. 8 coincidencias). Las sugerencias van debajo de la fila, no apretadas entre el campo y el botón.
- viajes.js: «＋ Teléfono o correo (opcional)» al añadir personas a un plan: crea la persona en contactos (o completa la existente) y la liga al plan. Si el plan ya está compartido, ofrece enviarle el enlace por WhatsApp.
- viajes2.js: en «Compartir», botones 💬 para enviar el enlace por WhatsApp a las personas del plan con teléfono, y a «otro número» (abre WhatsApp con el mensaje listo; +57 si es celular colombiano de 10 dígitos).
- Pruebas: nueva t_viajes_personas.py. t_viajes, t_compartir, t_fin, t_vista, t_lote1, t_notas, t_notas2, t_coh OK.

## 2026.12.23-inicio8 (rama ux/adjuntos-nombre)
- vista-limpia.js/.css: al sacar una foto o subir un archivo aparece una tarjeta (no bloquea): en Finanzas «¿Qué es?» (Factura, Comprobante, Foto del producto, Garantía, Manual…) y en todos los módulos renombrar cuando el nombre es genérico (sugiere el título de la nota). Solo cambia a.nombre y a.tipoDoc (campos existentes); el archivo cifrado no se toca. En Finanzas se abre la pestaña Soportes para mostrarla.
- app.js: DOCT añade «Foto del producto» y «Manual» (tipoDoc es texto libre; sin cambio de modelo).
- Pruebas: nueva t_adjnombre.py; t_fxfin, t_fin, t_pegar, t_notas, t_notas2, t_compat, t_voz, t_recibo, t_vista, t_fxdiario, t_dia, t_smoke, t_lote1 OK.

## 2026.12.23-viajes1 — Viajes: mejoras sin cambios de datos
- `viajes3.js` (nuevo, cargado tras `viajes2.js`; en `index.html` y `FILES` de `sw.js`):
  - Modo solo (plan sin personas): la pestaña Saldos pasa a «📊 Presupuesto» (asignado, gastado, te queda, aviso ≥80 %, promedio diario y cuánto puedes gastar por día). Quita «Te deben/Tu parte».
  - Saldos con personas: «📊 Por persona y categoría» plegado (categoría tomada del movimiento de Finanzas ligado).
  - Botón ⋯ del plan: copiar resumen para WhatsApp, exportar CSV (Excel), descargar fotos del plan en .zip (carpetas por día, sin compresión), enlace de álbum (Google Fotos/OneDrive/iCloud: se guarda como nota del Diario con adjunto tipo enlace), agregar el plan a la agenda, compartir, editar.
  - Plan: 📅 por actividad abre el evento del Diario prellenado (✓ si ya existe); «☑️ A mis tareas» crea/actualiza la nota «🎒 Pendientes: …» con casillas; tarjeta «📍 Lugares» (lugar del plan, de las notas y de la ubicación de las fotos) con enlace al mapa y «añadir lugar por visitar» (ítem del plan con 📍).
  - Editor del Diario: ⋯ › «Crear plan de gastos con esta actividad» (nombre, fechas y lugar).
- `formularios-mapas.js`: `fxOpcionesVista` acepta extensiones vía `window.FXMX` (sin cambiar lo existente).
- `vista-limpia.css`: estilos de barras y plegables (`.v3b`, `.v3det`).
- Datos: no se añaden campos ni se cambia el modelo; solo se crean notas/eventos/ítems con los campos existentes.
- Pruebas: nueva `t_viajes3.py` (412/1280) TODO OK; t_viajes, t_viajes_personas, t_compartir, t_vista, t_smoke, t_fxfin, t_lote1, t_compat: TODO OK.

## 2026.12.23-viajes2 — Viajes: datos de pago, partes, varios pagadores, ítems, historial y enlace (APROBADO por JM: puntos 4-1-2-3-6-7)
**⚠️ Cambia el modelo de datos (campos nuevos opcionales; solo se escriben si se usan, así la huella de sincronización de los registros actuales no cambia):**
- `gcomp`: `pagos` {persona: valor} (≥2 pagadores; `pago` queda como el que más pagó), `modo` admite `"partes"` (+ `unid` {persona: n}) e `"items"` (+ `items` [{t, v, para[]}] y `propina` %). Normalizador `viExtrasGc` valida tipos, límites y ids.
- `grupos`: `personas[].pagar` (texto ≤200), `pagarYo` (≤200), `hist` [{t, a: + ~ - ok per, r ≤200, q ≤80}] (máx. 300), `comp.pagos` (sí/no).
- Huellas `huellaGr`/`huellaGc`: agregan un sufijo solo cuando hay campos nuevos.
- Versiones anteriores (antes de compat.js) borran estos campos al guardar: actualizar todos los dispositivos antes de usarlos.

Archivos:
- `viajes.js`: normalizadores; `viPagos`/`viPagaron`; `saldosGrupo` con varios pagadores; editor de gasto reescrito (mismos ids `#vx*`) con «Pagaron varios…» (`#vxPV`, `data-pg`), modos Partes e Ítems (`#vxI`, `#vxIL`, `#vxIA`, `#vxIP`); en Finanzas se registra solo lo que pagaste tú; editar el plan conserva los datos de pago.
- `viajes4.js` (nuevo, tras `viajes3.js`): 💳 Datos de pago en Saldos (plegable), 📋 junto a Liquidar, «usar tus datos de otro plan»; 🕓 historial (diferencias contra línea base renovada en `render` y tras `dbxSync`; propuestas aprobadas con autor) en ⋯ › Historial.
- `viajes3.js`: resumen WhatsApp con datos de pago; CSV con varios pagadores.
- `viajes2.js` (compartir): casilla «Datos de pago» (`#cpPg`, apagada por defecto); el enlace lleva `pagos`, `items` y, solo si se marca, `pagar`. No cambia el cifrado ni el intermediario.
- `plan.js` (página del enlace): saldos con varios pagadores, partes de cada uno, ítems y datos de pago con 📋 junto a cada pago sugerido.
- `vista-limpia.css`: filas de ítems.
- Pruebas: nueva `t_viajes4.py` (412/1280: varios pagadores, partes, ítems, normalizador y limpieza de datos inválidos, huella sin cambios, datos de pago, enlace con/sin datos de pago, historial) TODO OK; t_viajes, t_viajes3, t_viajes_personas, t_compartir, t_compat, t_compat_versiones, t_vista, t_smoke, t_fxfin, t_lote1: TODO OK.

## 2026.12.23-fotos1 — Hogar: todas las fotos, visor, título/explicación por foto, crear actividad o tipo desde el editor
- `fotos5.js` (nuevo, tras `viajes4.js`):
  - Visor dentro de la app (`<dialog id="fvV">` modal, encima del editor): tocar cualquier miniatura `img[data-ver]` abre la foto en grande con anterior/siguiente (botones, flechas, deslizar), título y explicación; «Abrir aparte» conserva lo de antes. Los archivos que no son foto se abren como siempre.
  - Editor de Hogar: `pintaAdjHo` muestra TODAS las fotos (antes 4 y «+2», sin poder abrirlas) con su título debajo; en el visor se escriben título y explicación opcionales o se quita la foto. Siguen pudiéndose subir varias a la vez sin escribir nada.
  - Editor de Hogar: «＋ Crear actividad nueva…» (`#hoAct`) y «＋ Crear tipo nuevo…» (`#hoTipo`) crean la entrada en el catálogo existente (`hogarCat`, `normHk`, `tocaHo`) sin salir del editor; se comparten con la pareja como siempre.
- `vista-limpia.js`: el resumen «N archivos» de la sección contaba bloques del contenedor (decía 2 con 6 fotos); ahora cuenta los archivos.
- `vista-limpia.css`: visor y cuadrícula con título.
- **⚠️ Datos (campos nuevos opcionales, pedidos por JM):** adjunto `titulo` (≤120) y `desc` (≤2000), validados en `normA` (`app.js`). En Hogar los adjuntos se guardan tal cual, así que versiones anteriores los conservan. `huellaHo` incluye título/explicación solo cuando existen (sin ellos, la huella es idéntica a la anterior).
- Pruebas: nueva `t_fotos5.py` (412/1280: 6 fotos visibles, resumen «6 archivos», visor y navegación, título/explicación guardados y tras recargar, huella, normalizador con límites, visor de solo ver en la bitácora, título escapado, crear actividad y tipo) TODO OK; t_hogmenu, t_smoke, t_vista, t_compat, t_compat_versiones, t_lote1, t_adjnombre, t_diabuscar, t_viajes4, t_iconos: TODO OK.
- (fotos2) `inicio.js` y `vista-limpia.js`: las actividades de Hogar (`k:"ho"`) también salen en la agenda de hoy del Inicio y en la franja semanal (antes solo en el Diario). Prueba nueva `t_hogagenda.py` TODO OK; t_vista, t_smoke, t_lote1, t_fotos5 TODO OK.

## 2026.12.23-hogar6a — Hogar: formulario de actividad rediseñado (estado y periodo) — RAMA ux/hogar-form, SIN PUBLICAR
Basado en el prompt y el prototipo que JM compartió. Mueve los controles existentes (mismos ids); no clona ni quita funciones.
- `hogar6.js` (nuevo, tras `fotos5.js`):
  - Encabezado «🏡 Nueva actividad / Editar actividad» + contexto «Hogar · tipo» (se actualiza al cambiar el tipo); conserva ⤢ ampliar.
  - Descripción primero (antes «Qué pasó o qué hay que hacer»); Actividad y Tipo en una fila (una columna bajo 340 px).
  - Estado Pendiente · En curso · Hecho (`role=radiogroup`, flechas del teclado). La casilla `#hoOk` sigue existiendo (oculta) y decide «hecho» como siempre (`marcarHechoHo`).
  - Periodo de ejecución: inicio = `#hoF`/`#hoH` de siempre (movidos); fin opcional `#hoFF`/`#hoHF`; «＋ Fecha de fin», ✕ (sin fecha de fin), «Terminó hoy» (solo si lo tocas); duración calculada; «previsto» mientras está pendiente; muestra aparte la fecha real en que se marcó hecho (`hechoEn`). Valida fin ≥ inicio (fecha y hora) y bloquea Guardar. Cambiar el estado no toca fechas.
  - Barra inferior: 🗑 (ícono con nombre accesible y confirmación de siempre), Cancelar y «Guardar cambios» al editar; respeta el área segura.
  - Cambios sin guardar: confirma antes de cerrar (Cancelar, deslizar, tocar fuera vía `#dlg.close`, y Esc vía `cancel`).
  - Lista: «▶ En curso» y «→ fecha de fin»; marcar hecho desde la lista quita «en curso».
- `vista-limpia.js`: Nota como sección plegable con vista previa de una línea; las secciones de Hogar ya no se abren solas al tener contenido (`cerrado:true`).
- `hogar.js`: normalizador `periodoHo`; huella con sufijo solo si hay campos nuevos; agenda: una actividad de varios días aparece en cada día de su periodo; «en curso» no se marca «vencido».
- `viajes.js`: `viExtrasGc` lee siempre todos sus campos (compat.js devolvía los no leídos al cambiar de modo).
- **⚠️ Datos (aditivos, opcionales, solo si se usan):** hogar `estado:"curso"` (ignorado si hecho), `fechaFin` (≥ fecha), `horaFin` (solo con fechaFin, 00:00–23:59). Registros viejos: hecho → Hecho, si no → Pendiente; no se inventan ni migran fechas. `fecha`/`hora` conservan su significado (inicio) para avisos, repetición, agenda y búsqueda.
- Pruebas: nueva `t_hogar6.py` (412/1280; 29 comprobaciones por ancho: crear/editar, pendiente/en curso/hecho, un día/varios días/sin fin, validación de fecha y hora, histórico sin cambios no agrega campos, estado no toca fechas, lista, nota y ubicación plegables con vista previa, plegar no borra, aviso de cambios sin guardar, cancelar, borrar con confirmación, normalizador, periodo tras recargar, tema oscuro) TODO OK; `t_viajes4.py` +1 comprobación de compat; suite completa (50 archivos) TODO OK; tras el último ajuste: t_hogar6, t_hogmenu, t_hogagenda, t_fotos5, t_smoke, t_compat, t_compat_versiones TODO OK.
- (hogar6b) `hogar6.js`: tocar una actividad de Hogar en la agenda del Inicio no hacía nada (solo el Diario conectaba `[data-hoag]`); ahora un manejador común abre su editor. `t_hogagenda.py` +1 comprobación; t_hogagenda, t_hogar6, t_smoke, t_vista, t_dia TODO OK.

## 2026.12.24-bodega1 — 🍷 Bodega en Hogar › Casa (rama feat/bodega, SIN PUBLICAR)
Aprobado por JM: colecciones nuevas, subir compatVer, compartir con la pareja, consultas externas, código de barras, todas las etapas.
- `bodega.js` (nuevo): modelo `bodega` (fichas) y `bodegaU` (lotes y unidades), normalizadores `normBo`/`normBu` que leen siempre todos los campos, huellas, `LISTAS_EXTRA`, `MIGRAR_EXTRA`, `HO_LIS`; existencias calculadas (cerradas de un lote = cant − hijas: abrir una no modifica el lote); operaciones validadas (abrir, separar, volumen, terminar, regalar, descartar, corregir) con historial; revisión tras abrir solo con conservación confirmada; avisos en `listaAvisos` con claves fijas (sin duplicados, desaparecen al terminar).
- `bodega-ui.js` (nuevo): vista principal (contadores, buscador, chips, filtros en ⋯), ficha (existencias por lote, botella con volumen, Llena/¾/Mitad/¼/Terminada, ml exactos, historial, cata, precios, enlaces), editor con secciones plegables y resúmenes (ficha técnica según categoría, compra y ubicación, conservación con los tres conceptos, notas, fotos y enlaces), procedencia de cada dato, editor de lotes (otra moneda en `div`, Finanzas), escaneo (etiqueta y contraetiqueta con OCR local, código de barras, búsqueda en pestaña, enlace, manual) con sugerencias que se confirman, Open Food Facts por código (solo dígitos), estadísticas y costo histórico, ubicaciones, CSV, aviso en el Inicio. Finanzas: vincular un movimiento (sin ofrecer los ya vinculados) o abrir el formulario de siempre y vincular al guardar; nada automático.
- `casa.js`: subpestaña «🍷 Bodega». `hogar.js`: comparte también las fotos de Bodega con la pareja (menos 🔒). `compat.js`: `COMPAT.ver` 1 → 2 (aprobado). `index.html`: carga y CSP `connect-src` + `https://world.openfoodfacts.org`. `sw.js`: archivos y caché. `vista-limpia.css`: estilos. `SEGURIDAD.md`: sección Bodega.
- **⚠️ Datos y seguridad:** dos colecciones nuevas; `compatVer` 2 hace que versiones anteriores dejen de sincronizar hasta actualizarse (conservan los datos al cargar). Nueva conexión externa opcional (Open Food Facts).
- Pruebas: nuevas `t_bodega.py` (modelo, aperturas simultáneas, volumen, historial, normalizador, avisos sin duplicados, Finanzas sin duplicar, compartición, pantallas, OCR sintético, Open Food Facts simulado y sin conexión, estadísticas, CSV, terminadas, tema oscuro, recarga) y `t_bodega_compat.py` (versión anterior conserva, avisa y no sincroniza; versión nueva abre datos anteriores sin cambiar equipos ni documentos). `t_compat.py`: la marca esperada pasa de 1 a 2 (misma comprobación). Suite completa (54 archivos) TODO OK; tras los últimos ajustes: t_bodega, t_bodega_compat, t_hogmenu, t_smoke, t_vista, t_compat, t_hogar6, t_fotos5 TODO OK.

## 2026.12.24-notas1 — Notas de la Biblioteca con el formato moderno + accesos del Inicio
- `biblio4.js` (nuevo, tras `biblio3.js`): el editor de notas se reorganiza moviendo sus controles (mismos ids): encabezado «📚 Nueva nota / Editar nota» + «Biblioteca · tipo»; los 9 tipos en una fila compacta deslizable (`role=radiogroup`); «Título» con etiqueta; barra de formato en una sola fila (en el celular se respeta la barra única sobre el teclado de `ui4.css`, como eligió JM); «🔒 privada» al final; 🗑 discreto y «Guardar cambios»; aviso de cambios sin guardar (Cancelar, deslizar, tocar fuera, Esc). No cambia datos.
- `vista-limpia.js`: las secciones de la Biblioteca empiezan cerradas con su resumen (`cerrado:true`).
- `vista-limpia.css`: estilos del editor (fila de tipos sin estirarse: `flex:0 0 auto`) y accesos de «Más» del Inicio con el mismo mosaico que los cuatro principales (el texto se montaba sobre el ícono en el celular).
- `hogar6.js`: la protección de cambios sin guardar encadena el `close()` existente (antes usaba el del navegador y anulaba otras protecciones).
- Pruebas: nuevas `t_biblio4.py` (encabezado, tipos compactos, campos por tipo, título, barra de formato, Negrita aplica, secciones cerradas, privada al final, aviso de cambios, guardar, editar con «Guardar cambios» y 🗑, el aviso de Hogar sigue activo) y `t_inicio_mas.py` (mosaico y sin texto montado) TODO OK; suite completa (56 archivos) TODO OK.

## Editor universal · fase 0 (rama feat/editor-universal, sin publicar)
Decisiones aprobadas por JM (1–5 «Sí»).
- **libretas.js**: el editor de Notas respeta los límites de cada colección (Diario 300/200 000; Biblioteca 400/300 000). Si se pasa, **no guarda ni recorta**: avisa, marca «Sin guardar» y al salir recuerda que lo último no se guardó.
- **vinculos.js**: `ligar()` usa el id determinista `idVin()` (dos equipos crean el mismo id); si ese id ya fue borrado se usa `_2`, `_3`… `ligados()` ya mostraba cada par una vez; los duplicados históricos no se borran.
- **Privacidad (vinculos.js, buscar.js)**: las notas privadas del Diario y la Biblioteca salen como «🔒 Nota privada» en relaciones y no aparecen en sugerencias, buscador de vínculos ni búsqueda global, **aunque estén abiertas con PIN**.
- **Compatibilidad (vinculos.js)**: `migrarVinculos` conserva, sin mostrarlos, vínculos con claves de tipos futuros bien formadas (dos letras: `ho:`, `bo:`…). No se añade ningún tipo nuevo todavía (versión A).
- **Nombres**: «📚 Copiar a la Biblioteca» (el botón dice «Mover» si se marca Mover), «📓 Mover al Diario» con confirmación que explica que sale de la Biblioteca, y «🔗 Vincular» como primera opción en el detalle de una nota (abre el buscador de relaciones).
- Toca datos/guardado: límites del editor (solo deja de guardar texto fuera de límite) e id de vínculos nuevos. No cambia campos ni FORMATO.
- Pruebas: `t_editor0.py` (nueva, TODO OK en 412 y 1280); `t_notas`, `t_notas2`, `t_biblio4`, `t_compat`, `t_compat_versiones`, `t_diabuscar`, `t_fxdiario`, `t_bodega_compat`: TODO OK.

## Editor universal · fase 2: relaciones (rama feat/editor-universal, sin publicar)
Según el diseño 06 y el punto 11 del documento aprobado.
- **relaciones.js** (nuevo, después de vinculos.js; en index.html y FILES de sw.js): el panel de siempre (ventanas y Notas) pasa a «🔗 Relacionado con (n)» con «＋ Vincular»; cada relación muestra su módulo, «Ver ›» y ✕ «Quitar vínculo (no borra ninguno de los dos)». Selector propio «Vincular esta nota/este evento» (dialog nativo): buscador, filtro por módulo, resultados agrupados, casillas (lo ya vinculado aparece marcado y se puede desmarcar), contador, «Aplicar vínculos» y «Cancelar» (no guarda). Deshacer disponible.
- Solo los 9 tipos existentes (RE_VK). No crea registros, no copia contenido, no muestra privadas ni entradas ocultas. Los vínculos de tipos futuros conservados no se tocan.
- vinculos.js: «🔗 Vincular» abre este selector. vista-limpia.css: estilos con variables del tema (en el celular el selector sale como hoja inferior).
- Versión 2026.12.24-editor1 (app.js y sw.js).
- Pruebas: `t_relaciones.py` (nueva) y `t_editor0.py` TODO OK en 412 y 1280; `t_notas`, `t_notas2`, `t_compat`, `t_fxdiario`, `t_diabuscar` TODO OK.
- No toca datos ni modelo: usa ligar()/desligar() existentes.

## Editor universal · fase 1: capa común de los editores (rama feat/editor-universal, sin publicar)
Según el diseño 01 y los puntos 5, 6 y 8 del documento aprobado.
- **editor-notas.js** (nuevo, después de vista-limpia.js; en index.html y FILES de sw.js): un adaptador por editor (Diario `editarD`, Biblioteca `editarB`, Notas `abrirNU`) con colección, título, texto, límites, contexto y clave de relación. Mueve o envuelve lo existente; no clona controles ni cambia ids.
  - Encabezado con origen en el Diario: «📓 Nueva nota / Editar nota» o «📅 Nuevo evento / Editar evento» + «Diario · Nota/Evento» (la Biblioteca ya lo tenía con biblio4).
  - Contador de caracteres que aparece desde el 80 % del límite y se pone en rojo al pasarlo.
  - **Guardado protegido** en Diario (300/200 000) y Biblioteca (400/300 000): si se pasa, no guarda, avisa y no recorta. Antes se guardaba y la carga siguiente lo recortaba sin avisar (hallazgo del punto 8).
  - Biblioteca: «Relacionado con (n) ＋ Vincular» dentro del editor de una nota existente, debajo del texto.
  - Diario: su sección «Relacionar» (escritura.js, que liga al guardar también en notas nuevas) se conserva; ahora se llama «Relacionado con», lista lo ya vinculado con «Ver ›» y quitar, y trae «＋ Vincular» (el selector común). No se duplica el panel.
  - Notas: el origen («📓 Diario · Nota» / «📚 Biblioteca · tipo») junto al estado de guardado.
- formularios-mapas.js: el panel de relaciones y el contador van en la zona del editor (no caen en «Otros»); la sección se llama «Relacionado con».
- relaciones.js: al aplicar el selector también se repinta la sección del Diario.
- Toca guardado: solo impide guardar texto que pasa el límite. No cambia campos, límites persistentes ni FORMATO.
- Pruebas: `t_editor1.py` (nueva) TODO OK en 412 y 1280. Suite completa (59 archivos) TODO OK; las que tocan los últimos ajustes (`t_fxdiario`, `t_editor1`, `t_relaciones`, `t_biblio4`) se repitieron después y siguen OK.
- Fase 3 (tipos nuevos de relación para Hogar, Bodega y Cursos): propuesta en el documento del editor universal, pendiente de aprobación. No se activa ningún tipo.

## Vínculos · versión B: Hogar, inventario y Bodega (compatVer 3)
Aprobado por JM (prefijos `ho`, `in`, `bo`, `bu`; Cursos queda para después). Publicada después de que JM confirmó que sus equipos tienen la versión A (editor1), que conserva estos vínculos.
- **vinculos.js**: `RE_VK` admite `ho:` (actividad de Hogar), `in:` (inventario), `bo:` (producto de Bodega) y `bu:` (unidad o lote). `itemDe` lee prefijos de dos letras; lo marcado «solo para mí» sale como «🔒 Elemento privado» (un vínculo no da acceso). `abrirItem` abre `editarHo`, `editarInv` y `boFicha` (una unidad abre la ficha de su producto). El panel «Relacionado con» aparece también en esas ventanas.
- **relaciones.js**: el selector ofrece Hogar, Inventario, Bodega y unidades; nunca lista lo privado.
- **compat.js**: `COMPAT.ver` 2 → 3. Una versión anterior que reciba estos datos avisa y no sincroniza; la versión A además conserva los vínculos.
- Toca datos: nuevos tipos de vínculo (mismo formato de registro a/b/id/no/nota/creado) y compatVer 3. No cambia campos ni FORMATO.
- Pruebas: `t_vinculos_b.py` (nueva; incluye la versión A 34b933c: conserva, avisa y no sincroniza) TODO OK. Suite completa (60 archivos) TODO OK. Versión 2026.12.24-editor2. `t_compat`, `t_bodega`, `t_bodega_compat` actualizadas a compatVer 3 (misma comprobación: los datos quedan con la versión actual) y OK.

## Actualización más rápida en el celular (rama, sin publicar)
- app.js: la app busca versión nueva cada vez que vuelve al frente (máx. una vez por minuto), no solo tras 30 min. En Android la app a veces se reanuda sin recargar y no veía la versión nueva. Versión 2026.12.24-editor3. Prueba: `t_vista.py` OK.

## 🌤 Clima en Inicio (rama, sin publicar)
- **clima.js** (nuevo, después de editor-notas.js; en index.html y FILES de sw.js): resumen bajo la fecha de Inicio (ahora, condición, máx./mín., lluvia del día y la próxima hora con lluvia ≥ 50 % en 12 h). Al tocarlo: «Por hora» y «Próximos 10 días» en Yr, «Cambiar lugar», «Actualizar». Lugar por búsqueda (Nominatim) o «Usar mi ubicación».
- index.html: `connect-src` + `https://api.open-meteo.com`. Detalles de privacidad en SEGURIDAD.md.
- No toca datos: el lugar y la caché viven solo en localStorage del equipo. Versión 2026.12.24-clima1.
- Pruebas: `t_clima.py` (nueva; respuestas simuladas, sin red) TODO OK en 412 y 1280; `t_inicio_mas`, `t_vista` OK.

## ✋ Pulsación larga en el celular (rama, sin publicar)
- vista-limpia.css, solo en pantallas táctiles (`pointer:coarse`): los textos de la interfaz no se seleccionan con pulsación larga, así que no aparece «Tocar para buscar» de Google ni el menú del navegador. Se selecciona (y sale el menú del teléfono) solo en texto editable: campos, editores de notas, contenteditable. Las fotos conservan su menú (guardar o compartir). En el PC no cambia nada. Según lo pedido por JM.
- Versión 2026.12.24-toque1. Pruebas: `t_seleccion.py` (nueva, con pantalla táctil simulada) TODO OK; `t_fotos5`, `t_biblio4`, `t_notas`, `t_inicio_mas` OK.

## 🕶 Discreto (rama, sin publicar; aprobado por JM «para ver cómo funciona»)
- Diseño simple pedido por JM: se ve el **título con la marca 🕶**; el contenido (resumen del texto, sus tareas, coincidencias del buscador) no aparece. Al abrirla: título visible y «🕶 Nota discreta · Toca para ver»; al cerrarla, oculto otra vez. Sin borrosos, sin botón global y sin temporizador (la primera versión con velo borroso se descartó antes de publicar).
- Campo nuevo `disc:true` (aprobado) en notas y eventos del Diario y notas de la Biblioteca: diario.js (`migrarDiario`) y biblio.js (mapeo). La huella de sincronización (`huellaD`, `huellaB`) lleva el sufijo "disc" solo si la marca existe. compat.js lo conserva en versiones anteriores; no sube compatVer.
- **discreto.js** (nuevo, después de clima.js; en index.html y FILES de sw.js): reconoce cada registro por los atributos que ya usan las vistas (data-d, data-nu, data-vk, data-tk…) y dentro de la fila oculta (`.dsc-x`) los trozos que vienen del texto de la nota y no del título. En los editores, interruptor «🕶 Discreta»; en el editor todo se ve. Cada pasada solo cambia lo que difiere.

## 🔋 La app ya no se redibuja sola (rama, sin publicar)
- Había dos bucles anteriores que gastaban batería con la app quieta:
  - **ui3.js**: el observador de la barra de módulos llamaba a `clasificarMods`, que quita y pone `.sec` para medir y reescribía el ícono de «Más» (el navegador serializa el SVG distinto) → ~26 veces por segundo en toda la app. Ahora, si ningún botón cambió, descarta sus propios cambios (`takeRecords` de los observadores de ui3 y ui4), compara el ícono con lo último escrito y no reescribe `hidden` si es igual.
  - **formularios-ui.js**: `FX.resumen` reescribía el texto y el indicador aunque fueran iguales → el observador del editor del Diario volvía a pedir el resumen (más la conversión de emojis a íconos) → ~30 veces por segundo con el editor abierto. Ahora no toca nada si el resumen no cambió.
- Con la app quieta: 0–3 cambios en 1,2 s (antes cientos).

Versión 2026.12.24-disc1. Pruebas: `t_discreto.py` (reescrita; incluye la versión publicada b942eae) y `t_quieto.py` (nueva) TODO OK en 412 y 1280. Suite completa TODO OK, sin fallos.

## Arreglos de ancho en el celular (rama, sin publicar)
- Clima: el resumen ya no se sale de la pantalla; en el celular se omite la descripción (el ícono ya la dice) y lo demás se recorta con «…» si no cabe.
- 🕶 en el editor: solo el ícono, como los demás botones de la barra; resaltado cuando está activo (antes «🕶 Discreta» se perdía en el borde).
- Versión 2026.12.24-disc2. Pruebas: `t_clima.py` y `t_discreto.py` con comprobación de bordes en 360, 412 y 1280: TODO OK.

## 🕶 Botón igual a compartir y trabajo (rama, sin publicar)
- discreto.js: el botón 🕶 del editor es un `.mkb` dentro de `#mkBar`, junto a compartir y trabajo, con su mismo apagado (gris tenue) y encendido (resaltado). Si la barra de marcas se rehace, se vuelve a poner sin perder el estado.
- iconos.js: ícono «glasses» de Lucide (ISC) añadido al registrar el paquete lucide (los paquetes generados no lo traen; los demás paquetes usan este de respaldo) y 🕶 → glasses en el mapa de emojis.
- Versión 2026.12.24-disc3. Pruebas: `t_discreto.py` (posición, estilo e ícono; 360/412/1280), `t_iconos`, `t_icopack`, `t_icotipo`, `t_icocolor`, `t_vista`, `t_fxdiario`, `t_editor1`, `t_biblio4`, `t_quieto`: TODO OK.

## 🕶 Marca con gafas y ⌨️ teclado en el celular (rama, sin publicar)
- discreto.js: la marca de lo discreto es el ícono de gafas del paquete, junto a la hora o al título (también si la nota no tiene título; antes no se veía nada). Sin título propio, la primera línea que la app muestra como título también se oculta. El aviso del detalle es «[gafas] Toca para ver», sin la palabra «discreta».
- **teclado.js** (nuevo, después de discreto.js; en index.html y FILES de sw.js): la barra sobre el teclado (#kbBar, compartida por Notas, Diario, Biblioteca e Inicio) solo se ve con el teclado abierto (visualViewport); antes quedaba visible con el teclado cerrado y tapaba la barra de abajo y el ＋. Mientras se ve, la página deja ese espacio abajo (--kbh).
- Editores (#nuX, #deX, #bX, #seX, .fx textarea): empiezan con ~3 líneas y crecen solos (`field-sizing:content`, con respaldo en JS); la esquina se arrastra y ese tamaño queda como mínimo. libretas.js: `autoAltoNU` no fija altura donde el navegador crece solo.
- Revisado el resto: no hay otras barras fijas que tapen botones con el teclado; los avisos quedan detrás del teclado.
- Versión 2026.12.24-tecl1. Pruebas: `t_teclado.py` (nueva, teclado simulado) y `t_discreto.py` (nota sin título, aviso sin «discreta») TODO OK; también t_coh, t_compat, t_diabuscar, t_dianu, t_editor0, t_editor1, t_fxdiario, t_ia, t_notas, t_pegar, t_tareas, t_voz, t_quieto, t_vista, t_biblio4, t_seleccion, t_relaciones.

## 🎉 Celebraciones en Inicio (rama, sin publicar; aprobado por JM)
- **fiestas.js** (nuevo, después de teclado.js; en index.html y FILES de sw.js): franja en Inicio, bajo el saludo, en las fechas especiales: dibujo (emoji o bandera dibujada en SVG), mensaje y partículas (nieve, confeti, globos, corazones, fuegos artificiales) que se mueven unos segundos la primera vez del día y luego queda quieta. «×» la cierra por hoy. Respeta «reducir movimiento».
- Catálogo propio de 67 fechas (Colombia, Chile, México e internacionales), sin servicios externos: fijas, n-ésimo día de la semana (Madre, Padre, Niño, Amor y Amistad) y Semana Santa/Pascua (cálculo gregoriano). Cada fecha se marca o desmarca en «🎉 Celebraciones en Inicio» (desde la franja o Apariencia), con «Ver» para previsualizar.
- Personales primero: cumpleaños de las personas marcadas en su ficha («🎉 Celebrar en Inicio», con la edad), aniversario de matrimonio e inicio de clases de cada semestre de Cursos.
- **Ajuste nuevo aprobado** `fiestas` {on, paises, marcas, personas, aniv} en la configuración sincronizada (CONFIG_EXTRA), validado en MIGRAR_EXTRA. «Cerrar por hoy» y «ya se animó hoy» solo en localStorage del equipo. La versión publicada anterior conserva el ajuste (probado).
- Colores de cada fiesta mezclados con los del tema (color-mix con --card/--line), texto con --ink/--mut.
- Versión 2026.12.24-fiestas1. Pruebas: `t_fiestas.py` (nueva; fechas calculadas, franja, cerrar por hoy, animación una vez, cumpleaños, aniversario, países, desmarcar, apagar, validación, versión anterior f50ef97) TODO OK en 412 y 1280. Suite completa (66) TODO OK.
- **Mis celebraciones** (pedido por JM): en el panel se añaden celebraciones propias (nombre, fecha, cada año o una sola vez, estilo y mensaje), con «Ver» y «✕». Se guardan en `fiestas.propias` (dentro del ajuste aprobado; aún no publicado), validadas al cargar; si se repiten cada año muestran los años. `t_fiestas.py` ampliada: TODO OK.

## 🎉 Celebraciones: confeti a pantalla completa, línea para reabrir y cierres (rama, sin publicar)
- fiestas.js: serpentinas y confeti a pantalla completa (canvas, ~3 s, sin bloquear; dentro de la ventana abierta si la hay; respeta «reducir movimiento») la primera vez del día y al tocar la celebración.
- La «×» recoge la franja en una línea de 2 px (área táctil 14 px) que la vuelve a abrir; queda recogida mientras dure esa celebración (localStorage del equipo).
- Tocar la franja abre la celebración en grande con «Ocultar hasta el próximo año» (marca `h<hash>-<año>` dentro de `fiestas.marcas`: formato ya publicado, se sincroniza; se limpian años pasados) y «No volver a mostrar» (desmarca la fecha; en personales quita la persona, el aniversario, la propia o el inicio de clases). El panel conserva esas marcas al guardar y permite apagar «Inicio de clases».
- Acceso: botón «🎉 Celebraciones» en Hogar › Casa (además de Apariencia y la franja).
- Versión 2026.12.24-fiestas2. Pruebas: `t_fiestas.py` ampliada (línea, reabrir, vista grande con confeti, dos cierres, Hogar, conservar marcas; versión publicada e7d89a6 conserva todo) TODO OK; t_quieto, t_vista, t_inicio_mas, t_bodega, t_hogar6, t_clima OK.

## 🎉 Confeti: «Animaciones: automático / siempre» (rama, sin publicar)
- JM no veía el confeti. Causa probable: el teléfono pide «reducir movimiento» (accesibilidad o ahorro de batería) y la app lo respetaba en silencio. Ahora el panel tiene «Animaciones: Automático / Siempre» (solo en este equipo, localStorage) e indica si el equipo pide reducir; en Automático, al tocar una celebración, un aviso explica cómo activarlo. Las partículas de la franja y el latido siguen el mismo ajuste.
- Un lienzo de confeti que quedara trabado (la app pasó a segundo plano a mitad de la animación) ya no bloquea los siguientes; la animación se corta si la app pasa a segundo plano.
- Versión 2026.12.24-fiestas3. Pruebas: `t_fiestas.py` ampliada (reducir movimiento, «siempre», lienzo trabado) TODO OK.

## ↗ de la caja de Inicio (rama, sin publicar)
- inicio.js: la flecha ↗ («guardar y abrir para completar») con la caja vacía no hacía nada en silencio. Ahora, vacía, abre el editor completo de algo nuevo (nota del Diario; evento, nota de la Biblioteca o gasto si se eligió ese tipo); con texto sigue guardando y abriendo. Descripción: «Abrir en grande…». Las otras ↗ de la app («Ver el tema completo», «Compartir…») funcionan.
- Versión 2026.12.24-flecha1. Pruebas: `t_iqa.py` (nueva), `t_inicio_mas`, `t_vista` TODO OK.

## Confeti en PC y tinte de fondo por módulo (rama, sin publicar)
- fiestas.js: el confeti y las serpentinas no salían en Chrome de Windows 11 cuando el sistema tiene apagados los «Efectos de animación» (el navegador avisa «reducir movimiento»). Ahora, si tocas la celebración o «Ver», el confeti sale siempre. La animación automática al abrir Inicio sigue respetando esa preferencia, salvo con «Animaciones: siempre». El aviso dice «dispositivo» en vez de «teléfono».
- tinte.js + tinte.css (nuevos): el color de cada módulo se ve muy leve en el fondo (Finanzas azul, Salud verde agua…). En 🎨 Apariencia › «Color de fondo de cada módulo» se elige entre Sin color, Muy leve (predeterminado), Leve o Notorio, con miniaturas de los 8 módulos. Se guarda solo en este dispositivo (localStorage memphisTinte). No toca los datos.
- Versión 2026.12.24-tinte1 (index.html y sw.js FILES actualizados). Pruebas: `t_tinte.py` (nueva), `t_fiestas`, `t_vista`, `t_quieto` TODO OK.

## Barra de la caja de Inicio con el teclado cerrado (rama, sin publicar)
- La caja de anotar de Inicio usa otra barra (#kbCtx: Fecha, Hora, De–a, Alarma, Tarea…), distinta de la de los editores (#kbBar). Al bajar el teclado con la flecha ↓ el campo seguía enfocado y esa barra tapaba la barra de módulos y el ＋. vista-limpia.css: #kbCtx y #kbPop solo se ven con el teclado abierto. teclado.js: el espacio reservado abajo (--kbh) también cuenta esa barra.
- Versión 2026.12.24-tecl2. Pruebas: `t_teclado.py` ampliada con Inicio, TODO OK.

## Fila de tarea en el celular (rama, sin publicar)
- extras.js/styles.css: en «Tareas de hoy y vencidas» (y la lista de Tareas) el texto quedaba en una columna de pocas letras porque la fecha y los botones ocupaban el resto de la fila. La fecha y los botones van ahora en un grupo (.tfa); en el celular el texto usa todo el ancho y el grupo baja a la línea siguiente; en el PC siguen a la derecha si caben.
- Versión 2026.12.24-tarea1. Pruebas: `t_tarea_fila.py` (nueva), `t_tareas`, `t_lote1`, `t_pegar` TODO OK.

## Tarjetas con el tono del módulo (rama, sin publicar)
- tinte.css/tinte.js: con el tinte activo, las tarjetas y los botones grises (--card, --chip) toman una parte del color del módulo, como un blanco translúcido sobre el fondo. Las copias --card0/--chip0 en :root evitan que la variable se use a sí misma. En 🎨 Apariencia hay una casilla «Tarjetas con un toque del color», marcada por defecto, para volver al blanco puro; las miniaturas la reflejan. Solo en este dispositivo (localStorage memphisTinteCard).
- Versión 2026.12.25-tinte2. Pruebas: `t_tinte.py` ampliada, `t_vista`, `t_quieto`, `t_inicio_mas` TODO OK.

## Ambientes y colores propios (rama, sin publicar)
- temas.js + temas.css (nuevos): galería de 20 ambientes en 🎨 Apariencia. Son 12 inspirados en paletas reconocibles de cine y series, sin nombres, logos ni personajes (Galaxia lejana, Castillo de magia, Reinos antiguos, Explorador, Metal y robots, Rosa con lazos, Código verde, Neón de los 80, Puente de mando, Reino de hielo, Bosque luminoso, Cielo y amarillo), y 8 paisajes (Lago del sur, Bosque templado, Atardecer, Amanecer, Lago de noche, Montaña y nieve, Desierto florido, Océano), con decoración de fondo suave hecha solo con CSS.
- «Mis colores»: botones, fondo y el color de cada módulo, con paleta o selector libre. Al elegir un fondo propio, Memphis sugiere solo tarjetas, letras, líneas y grises.
- Contraste automático (WCAG): letras ≥7:1, textos secundarios, botones y avisos ≥4,5:1, íconos de módulo ≥3:1, y letra del botón blanca u oscura según convenga. El panel dice qué ajustó.
- Con ambiente o colores propios, los botones resaltados (Ambos, Anotar, Día, menú) usan el color principal ajustado (data-amc → --mod).
- Elegir un tema clásico (Automático, Claro…) quita el ambiente. «Sin ambiente» y «Restaurar mis colores» vuelven a lo de antes.
- Solo en este dispositivo (localStorage memphisAmb y memphisCol). No toca datos ni sincronización.
- Versión 2026.12.25-amb1. Pruebas: `t_temas.py` (nueva: revisa el contraste de los 20 ambientes en ambos anchos), `t_tinte`, `t_vista`, `t_quieto`, `t_fiestas`, `t_inicio_mas` TODO OK.
- amb2: «Viveza» Suave, Normal o Intensa (memphisViv), que mueve la saturación del color principal y de los módulos antes del ajuste de contraste, y las miniaturas la reflejan. Casilla «Decoración de fondo» (memphisAmbDeco). «Intensidad por módulo» en el tinte (memphisTinteMod, con una regla por módulo sobre body). Las tarjetas translúcidas o en su color base funcionan sobre cualquier ambiente. Todo solo en este dispositivo. Pruebas: `t_temas` ampliada, `t_tinte`, `t_vista`, `t_quieto` TODO OK.

## Íconos adaptables, 8 íconos nuevos, nombre libre y estado del intermediario
- tools/iconos.py (nuevo, herramienta de desarrollo): genera desde los SVG los PNG normales y los «maskable» (fondo a sangre y dibujo al 82 % en la zona segura), añade los adaptables al manifest.webmanifest y reescribe los 64 manifiestos icons/v/m-<ícono>-<n>.webmanifest desde el principal, con accesos rápidos, launch_handler y el mismo id. No borra manifiestos viejos.
- Íconos nuevos (SVG originales): Lago, Montaña, Molécula, Cohete, Brújula, Café, Libro y Planeta. En total son 16 (perfiles.js ICONOS_APP).
- Nombre libre en la pantalla de inicio: si el nombre no está en la lista, perfiles.js guarda {nombre, icono} en la caché «memphis-marca» de este dispositivo y apunta el manifiesto a marca.webmanifest. sw.js lo arma con ese nombre (short_name de hasta 12 letras) y el ícono adaptable. activate ya no borra «memphis-marca». marca.webmanifest en la raíz es el respaldo, igual al principal.
- estado2.js: «Intermediario: no responde» salía rojo por un fallo pasajero de red al abrir la app y quedaba así 6 horas. Ahora reintenta una vez (2,5 s y luego 15 s), guarda los fallos solo 5 minutos y muestra un primer fallo aislado en amarillo; el rojo sale solo si vuelve a fallar.
- Versión 2026.12.25-icono1. Pruebas: `t_marca.py` y `t_estado_px.py` (nuevas), `t_estado`, `t_vista`, `t_temas` TODO OK.

## Página de fondo quieta con ventanas abiertas
- vista-limpia.css: con un diálogo abierto, el menú «Más», el ＋ o el menú de la cabecera, html y body quedan con overflow:hidden. La rueda del mouse y el dedo ya no mueven la página de fondo, y al cerrar queda donde estaba. overscroll-behavior:contain en ventanas y menús, para que al llegar al final no empujen la página. scrollbar-gutter:stable evita que el contenido salte en el PC al ocultarse la barra.
- Versión 2026.12.25-scroll1. Pruebas: `t_scroll_modal.py` (nueva), `t_vista`, `t_teclado`, `t_quieto`, `t_inicio_mas` TODO OK.

## Nombre e ícono visibles antes del PIN y movidos a Apariencia
- perfiles.js: el nombre y el ícono elegidos vivían solo en los datos cifrados (S.marca). Antes del PIN Memphis enlazaba el manifiesto clásico, y Chrome lo leía al instalar y al revisar la app, así que el ícono volvía al gráfico azul. Ahora aplicarMarca guarda también una copia en este dispositivo (localStorage memphisMarca: solo nombre e ícono), y el manifiesto correcto está desde la carga.
- «Nombre e ícono de la app» pasa de Ajustes › Perfil a 🎨 Apariencia, con los 16 íconos y un nombre libre. En Ajustes queda un enlace que abre Apariencia en esa sección. La tarjeta se llama ahora «Perfil y módulos».
- Versión 2026.12.25-marca2. Pruebas: `t_marca.py` ampliada (incluye recargar antes del PIN), `t_icocolor`, `t_icopack`, `t_temas`, `t_tinte` TODO OK.

## Huella: segundo intento y aviso claro
- huella.js: ya no se rinde si la llave no avisa «PRF» al crearla (Windows Hello lo entrega al usarla): sigue y pide la huella para obtener el secreto. Si no llega (por ejemplo, Bitwarden o Samsung Pass), muestra una ventana con pasos según el equipo: en Android elegir Google o excluir el sitio en Bitwarden; en Windows excluir el sitio en Bitwarden y usar Google Password Manager o Windows Hello actualizado; en iPhone usar Contraseñas de Apple. No cambia el cifrado ni cómo se guarda la clave.
- Versión 2026.12.25-huella2. Pruebas: `t_huella_prf.py` (nueva, con autenticador virtual con y sin PRF) TODO OK.

## Personas repetidas
- perfiles2.js: la detección (ya existía en Personas) ahora también encuentra fichas con el mismo teléfono (últimos 10 dígitos) o correo, sube el tope de 20 a 60 pares, y encuentra perfiles de salud con nombre parecido a una ficha (perfilesParecidos), por ejemplo el perfil «Ana» y la ficha «Ana Pérez». repetidosHtml() muestra el aviso compacto con Unir, Es la misma y No son.
- «Es la misma» (perfil de salud con ficha) agrega el nombre del perfil como otro nombre de la ficha, con confirmación y deshacer. No borra nada ni cambia campos: usa alias, que ya existía. «No son» se guarda en noDupP, que ya existía.
- pareja.js: en «Compartir con mi pareja» aparece el aviso arriba de «Personas en común», y un perfil de salud que ya es otro nombre de una ficha no sale como chip aparte.
- Versión 2026.12.25-rep1. Pruebas: `t_repetidos.py` (nueva), `t_rep`, `t_personas_rapido`, `t_compartir`, `t_bodega`, `t_compat_versiones` TODO OK.

## Ajustes ordenados (mapa aprobado)
- ajustes2.js + ajustes2.css (nuevos, cargan al final): áreas plegables (Estado, Este dispositivo, Apariencia, Seguridad y acceso, Datos y respaldos, Conexiones, Compartir, Finanzas, Ayudas automáticas), cada una con barra de título y descripción, índice y buscador. Empiezan cerradas; las abiertas se recuerdan en este dispositivo (localStorage memphisAjAbiertas). irAjustes("seg") y similares abren su área. Si el estado tiene algo en rojo, su área se abre sola.
- Mueve las tarjetas existentes (sin clonar ni cambiar ids). Las secciones antiguas quedan ocultas como punto de llegada para las tarjetas que se agregan tarde, y un observador las trae a su área.
- Lo repetido, unido: Papelera e historial de borrados en una tarjeta; «Mudarme a otro Dropbox» pasa a Datos; el botón de Apariencia de «Este dispositivo» se reemplaza por su área; subtítulos para Intermediario y calendarios, Telegram y Correo. La vista previa de enlaces aclara que es un Worker aparte. Los títulos de área ya no toman el de su primera tarjeta.
- Listas de chips de más de 12 (personas, cuentas, categorías): primero lo marcado, «Ver todas (n)» y filtro.
- perfiles.js: el campo de nombre de la app en Apariencia pasa a id apNomApp, porque chocaba con #ajNom de «Nombres de archivos».
- Versión 2026.12.25-ajustes2. Pruebas: `t_ajustes2.py` (nueva). `t_estado` abre el área de Estado antes de pulsar sus botones, porque ahora vive en un área plegable. Suite completa: 76 de 76 TODO OK.

## «¿Quién es?» y «¿Es un lugar?» al anotar en Inicio (rama, sin publicar)
- inicio.js: la pregunta «¿Quién es «x»?» solo ofrecía personas. Ahora tiene «➕ Persona nueva», «📍 Es un lugar: crear», «No es nadie: no preguntar más», «Es otro nombre de…» (personas) y ✕.
- Lugares: tras «fuimos a / estuvimos en / llegamos a…» lo que sigue (con mayúscula, o una palabra no común si es dictado) se ofrece como «📍 ¿Es un lugar?», con Guardar como lugar, Es una persona, No preguntar más y ✕. Ya no se pregunta «¿Quién es?» por un lugar. Al crearlo, la nota lo reconoce con lugarEn.
- Personas nuevas en listas: después de «con…» se recorre palabra por palabra, también dictado sin comas ni mayúsculas. Las personas conocidas confirman la lista y las desconocidas se preguntan; sin ninguna conocida, solo las que van con mayúscula. Se paran en palabras comunes o verbos.
- «No preguntar más» se guarda solo en este dispositivo (localStorage memphisNoPreguntar). No agrega campos a los datos; las fichas nuevas usan la estructura existente.
- Versión 2026.12.25-quien1. Pruebas: `t_quien.py` (nueva), `t_iqa`, `t_coh`, `t_iconos`, `t_seleccion`, `t_teclado`, `t_inicio_mas` TODO OK.
- quien2: en la caja de Inicio las personas detectadas se muestran como etiquetas con ✕ (no ligar) y ↺ (volver a ligar). Si una palabra coincide con dos personas («camila»), pregunta cuál, con la opción «Las dos». Al guardar una nota, actividad o tarea, las personas elegidas quedan como menciones @[…] en el texto, que es como la app liga notas con fichas (usosFicha); se usa el apodo o nombre guardado, o el nombre completo si había ambigüedad. Los nombres conocidos de varias palabras («… de las …») se marcan antes, para que las palabras comunes no corten la lista dictada. Pruebas: `t_quien.py` ampliada, `t_iqa`, `t_coh`, `t_inicio_mas`, `t_teclado`, `t_seleccion`, `t_personas_rapido`, `t_compartir` TODO OK.
- quien3: las etiquetas de lo detectado (.dchip: personas, lugares, temas, recordatorios, ligar) tenían fondos claros fijos y en temas oscuros quedaban con letra clara sobre fondo claro. Ahora usan las variables del tema (vista-limpia.css). Pruebas: `t_temas` revisa su contraste en oscuro, claro, Galaxia y Rosa con lazos; `t_quien` y `t_vista` TODO OK.

## Quién se sugiere al escribir sin @ · menciones que abren la ficha (rama, sin publicar)
- sugerir.js (nuevo): ajuste general sincronizado S.sugP = {modo, si, no} (CONFIG_EXTRA, validado en MIGRAR_EXTRA; aprobado por el dueño). Valor inicial «Familia y amigos»: grupos Familia cercana, Familia y Amigos, más quien está en el núcleo familiar compartido, tiene perfil de salud o tiene una relación familiar escrita. Otros modos: «Todas» y «Solo las marcadas». Excepciones por persona en su ficha («Sugerir al escribir: Automático / Siempre / Solo con @») y 🚫 en la etiqueta al anotar. Con @ siempre se puede nombrar a cualquiera. Filtra perDetect y personasEn. Tarjeta en Ajustes › Ayudas automáticas.
- Datos: S.sugP es una clave general nueva (no un campo de registro). Una versión vieja podría conservar un valor anterior al sincronizar; con la actualización automática el riesgo es mínimo.
- diario.js: tocar una mención @[…] fuera de la Agenda (por ejemplo en Inicio) solo volvía a dibujar la pantalla actual y quedaba guardado para la próxima vez. Ahora abre la Agenda en la ficha de esa persona.
- Versión 2026.12.25-sug1. Pruebas: `t_sugerir.py` y `t_mencion_clic.py` (nuevas). `t_quien` fija «Todas» en su parte de homónimos. Suite completa: 79 de 79 TODO OK.
- sug2 · hitos.js: «No es importante» en el editor del Diario no quitaba la marca. El editor guarda una copia y la marca seguía en el registro guardado; ahora también se quita ahí. Pruebas: `t_hito_quitar.py` (nueva; falla con la versión anterior y pasa con esta).

## ⭐ Importantes en Inicio: por tiempo y con ✕
- hitos.js: la tarjeta ⭐ de Inicio mostraba los 5 más recientes sin importar la fecha. Ahora muestra los de los últimos N días (3, 7, 14 o 30; 7 al empezar; o «No mostrar en Inicio») y los que tienen fecha en los próximos 7 días, con los próximos primero. Una ✕ por fila lo quita solo de Inicio y conserva la ⭐ (se puede deshacer). Ajuste general sincronizado S.hitosIni = {dias, ocultos} (CONFIG_EXTRA, validado en MIGRAR_EXTRA; aprobado), con ⚙ en la tarjeta y una tarjeta en Ajustes › Ayudas automáticas.
- Versión 2026.12.25-hitos2. Pruebas: `t_hitos_inicio.py` (nueva), `t_hito_quitar`, `t_ajustes2`, `t_vista`, `t_inicio_mas`, `t_quieto` TODO OK.

## Lugares: buscar por nombre al crearlos
- geo2.js: lugBuscar(f) busca el nombre con buscarDireccion (OpenStreetMap, la misma de «Pegar o buscar una ubicación») y muestra hasta 5 resultados. Al tocar uno guarda geo y dir en la ficha; también se puede buscar con otro texto o guardar solo el nombre. La ficha de un lugar sin ubicación ofrece «🔎 Buscar en el mapa».
- inicio.js: «Guardar como lugar» llama a lugBuscar si OpenStreetMap está activado (S.lugOSM).
- Privacidad: se envía el texto buscado y, como ya hacía la búsqueda existente, un recuadro aproximado alrededor de tu zona de referencia para preferir resultados cercanos. Solo cuando se pide.
- Versión 2026.12.25-lugar1. Pruebas: `t_lugar_buscar.py` (nueva, con OpenStreetMap simulado), `t_quien`, `t_vista`, `t_geo`, `t_viajes*` TODO OK.

## Súper tareas · Parte 1: compatibilidad (propuesta aprobada)
- hogar.js (normHo → extrasHo): campos opcionales de primer nivel en los registros de Hogar, porque compat.js solo conserva lo de primer nivel en versiones viejas y por eso no se anidaron:
  - amb: ámbito "per", "tra" o "proy:<id>". Con ámbito, priv se fuerza a true y nunca se comparte, tampoco desde una versión vieja.
  - hist: [{f, q, n≤1000, ref, sub}], hasta 300.
  - repDesde: "hecha".
  - subsF: {<id de subtarea existente>: {f, h, av}}.
  Solo se guardan si se usan; un recordatorio sin ellos queda idéntico, con la misma huella. La huella los incluye cuando existen.
- Todavía no los usa ninguna pantalla: esta publicación solo enseña a la app a conservarlos.
- Versión 2026.12.26-tareas1. Pruebas: `t_tareas_compat.py` (nueva): validación, y que la versión anterior publicada (respaldo/memphis-claude-lugar1) los conserva con priv. También `t_compat`, `t_compat_versiones`, `t_hogar6` y `t_bodega_compat` TODO OK.

## Súper tareas · Parte 2: editor único con ámbitos
- tareas.js (nuevo): editarTareaU(id, {amb}) abre el editor de Hogar (con sus secciones plegables) como «✅ Tarea». Agrega el selector de ámbito (🏡 Hogar · 👤 Personal · 💼 Trabajo · 🎯 Proyecto) y oculta lo que solo aplica en Hogar (actividad y tipo, «Avisar a», «Solo para mí»). El ámbito inicial depende de dónde estás: Hogar, el proyecto abierto, o Trabajo o Personal según Inicio. Pasar a Hogar pide confirmación porque comparte la tarea.
- Listas: Agenda › Tareas muestra «✅ Tareas completas» (vencidas, hoy, próximas, sin fecha) con «＋ Tarea completa». Inicio suma las que tocan hoy o están vencidas a «Tareas de hoy y vencidas», respetando Trabajo, Personal o Ambos. Hogar tiene «✅ Nueva tarea del hogar». La ↗ de Inicio con tipo Tarea abre la tarea completa. Marcarla hecha usa marcarHechoHo, así que las repetidas crean la siguiente, y se puede deshacer.
- hogar.js: visiblesHo excluye las tareas con ámbito; las personales no salen en Hogar.
- Versión 2026.12.26-tareas2. Pruebas: `t_tareas_editor.py` (nueva), `t_hogar6`, `t_bodega`, `t_vista`, `t_inicio_mas`, `t_quieto`, `t_iqa`, `t_tareas_compat`, `t_fiestas` TODO OK.

## Súper tareas · Parte 3: subtareas con fecha y aviso; tareas en la Agenda y en los avisos
- tareas.js: en el editor, cada subtarea tiene un botón 📅 con fecha, hora y aviso opcionales, que se guardan en subsF (el editor le da id fijo a los registros nuevos). En una tarea se llaman «Subtareas».
- Agenda (itemsRango y tarjetaItem):
  - Las tareas con ámbito, porque Hogar ya mostraba las suyas.
  - Las subtareas con fecha: «↳ Cambiar el agua · de: …», con casilla para marcarlas.
  - Las próximas veces de una tarea repetida, como previstas y en tono suave.
  Las de Hogar las ve también la pareja, porque S.hogar se comparte.
- Inicio: también las subtareas que vencen hoy o antes.
- Avisos (listaAvisos, Telegram y notificaciones): tareas con ámbito (solo a ti) y subtareas con aviso. Las de Hogar respetan «avisar a»; las subtareas hechas no avisan.
- Versión 2026.12.26-tareas3. Pruebas: `t_tareas_agenda.py` (nueva), `t_tareas_editor`, `t_hogar6`, `t_vista`, `t_bodega`, `t_quieto`, `t_inicio_mas` TODO OK.

## Súper tareas · Parte 4: «Lo hice», historial, «contar desde que la hice» y nota ligada
- tareas.js: marcarHechoHo (envuelto) guarda cada vez hecha en hist {f, q, n, ref}, desde donde sea, y la siguiente repetición hereda el historial.
- Con repDesde "hecha", la siguiente se cuenta desde hoy. En todos los casos, las fechas y avisos de las subtareas pasan a la siguiente (que recibe ids nuevos), corridos al mismo ritmo.
- Editor:
  - «✅ Lo hice»: nota breve, y «Hecho y abrir nota», que crea una nota del día ligada con vínculos ho:↔d: y la abre para fotos o audios.
  - «Contar la próxima desde» junto a Repetir.
  - «🕘 Historial» plegable, con enlace a cada nota.
- hogar.js: el selector «Repetir cada…» ahora ofrece 1–7, 10, 12, 14, 15, 21 y 30, y siempre incluye el valor guardado. Antes, abrir y guardar un recordatorio «cada 15» le borraba la repetición.
- Versión 2026.12.26-tareas4. Pruebas: `t_tareas_hice.py` (nueva), `t_tareas_*`, `t_hogar6`, `t_bodega`, `t_vista`, `t_relaciones`, `t_vinculos_b`, `t_quieto` TODO OK.

## Súper tareas · Parte 5: cada módulo con sus tareas
- tareas.js:
  - La ficha de un proyecto muestra «✅ Tareas del proyecto» (pendientes y hechas recientes) con «＋ Tarea», que la deja en ese proyecto.
  - Agenda › Tareas tiene un filtro por ámbito: Todas, 🏡 Hogar, 👤 Personal, 💼 Trabajo y 🎯 Proyectos.
  - Cada fila lleva el chip de su ámbito (o el nombre del proyecto).
  - Hogar ya listaba sus tareas en sus pendientes (sin las de otros ámbitos, desde la parte 2), e Inicio respeta Trabajo, Personal o Ambos.
- Versión 2026.12.26-tareas5. Pruebas: `t_tareas_modulos.py` (nueva). Suite completa: 87 de 87 TODO OK.

## Recurrentes: un pago para varios cobros, «No se cobra» y «Asociar» tarde (sin duplicados)
Propuesta de compatibilidad aprobada por el dueño. Campo nuevo opcional en cada recurrente: `cubre`, una lista de hasta 600 entradas `{f, mov}` (cobro cubierto por ese movimiento) o `{f, omit:true, nota}` (cobro que no se hace).
- **Datos (señalado aparte):**
  - El normalizador (`normCubre` en app.js) valida fechas, ids y notas. La clave solo existe si hay marcas, así que los recurrentes sin marcas no cambian.
  - `huellaR` agrega `[div, cubre]` solo cuando existen, para que una marca se sincronice. Eso también corrige que un cambio solo en `div` no se sincronizara.
  - Los movimientos no cambian. Nada se borra solo: lo anotado de más va a la Papelera únicamente si el usuario confirma.
  - Una versión anterior conserva `cubre` (compat.js; probado con `respaldo/memphis-claude-tareas5`).
- **app.js:**
  - `estadoRecDesde` respeta los cobros cubiertos (pago conjunto `junto`) y los omitidos (estado `omitido`).
  - `autoRegistrar` no anota cobros cubiertos ni omitidos.
  - En el editor del recurrente:
    - botones nuevos «💳 Pagué varios juntos», «No se cobra», «Deshacer» (`data-rpun`) y «separar»;
    - «Asociar» ahora ata el pago a ese cobro y busca hasta 75 días (antes solo funcionaba hasta 10 días);
    - «Marcar como pagados los pendientes» ya no cuenta los cobros omitidos.
  - En el resumen del mes, el total pagado reparte el pago conjunto entre sus cobros.
- **rec2.js:**
  - `pagoJuntoRec`: un solo movimiento para varios cobros, atrasados o por adelantado. Usa el que ya esté anotado si coincide, muestra los intereses o la mora y ofrece mandar a la Papelera lo anotado de más.
  - `dupsRec` detecta pagos sobrantes en cobros cubiertos u omitidos.
- **Consumidores ajustados para no contar cobros omitidos o cubiertos:** fin5.js, mejoras2.js, avisos.js, diario.js, extras.js e inicio.js.
- Versión 2026.12.26-rec1.
- **Pruebas:** `t_rec_juntos.py` (nueva, incluye la versión anterior). Suite completa: 88 de 88 TODO OK. Las pruebas t_compat_versiones y t_marca se volvieron a ejecutar solas, porque coincidieron con otra corrida en paralelo.

## Puerta de entrada
- **app.js:**
  - `pantallaPuerta`: en un navegador sin datos, la bienvenida se reemplaza por «Página personal» y una casilla. Las opciones aparecen al escribir la palabra de acceso, y la marca `memphisPerfilPuerta` queda guardada para todos los perfiles del dispositivo.
  - En el código solo está la huella SHA-256 de la palabra (`PUERTA_H`), nunca la palabra; la comparación ignora mayúsculas y espacios.
  - Los dispositivos con datos van directo a la clave, como antes.
  - No cambia el cifrado, la clave, la sincronización ni los datos.
- **perfiles.js:** la barra de perfil no aparece sobre la puerta.
- **index.html:** ya tenía `noindex`.
- **pruebas/base.py:** marca la puerta como abierta en el navegador de prueba.
- Versión 2026.12.26-puerta1.
- **Pruebas:** `t_puerta.py` (nueva). Recibe la palabra por la variable `MEMPHIS_PUERTA`, que no está en el repositorio, y comprueba que la palabra no aparece en el código. Suite completa: 88 de 89 TODO OK en la corrida seguida. t_marca no dio resultado en esa corrida y pasa sola (TODO OK).

## Ligar una palabra con una persona y sugerencias en las notas completas
- **sugerir.js:**
  - `arrobaSel`: con texto seleccionado, la @ abre el buscador de personas con esa palabra en vez de borrarla. Funciona con la barra del teclado, con escribir @ y con el botón @ del editor. El buscador incluye «Elegir otra persona…» y «Crear persona».
  - `ligarPalabra`: escribe @[palabra] y agrega la palabra como alias de la persona. Así no hay formato nuevo y `fichaDe` la resuelve.
  - Si la palabra ya es el nombre o alias de otra persona, ofrece el nombre completo o dejarla sin ligar.
  - `sugEd`: chips «¿Ligar? palabra → persona» bajo el texto de las notas de la Agenda (`deX`) y de Salud (`seX`), con «¿cuál?» si hay homónimos (en ese caso queda el nombre completo, sin alias), ✕ y 🚫. Respeta S.sugP. Nada se escribe hasta tocar un chip.
- **Ganchos:** escritura.js (barra del teclado), barra3.js (barra contextual), diario.js (botón @ del editor) y estilos en ajustes2.css.
- **Datos:** solo se agregan alias a las fichas (campo existente, máximo 20). No hay campos nuevos.
- Versión 2026.12.26-ligar1.
- **Pruebas:** `t_ligar_palabra.py` (nueva). Suite completa: 89 de 90 TODO OK en la corrida seguida. t_marca no dio resultado en esa corrida y pasa sola (TODO OK).

## Personas en el editor único de tareas
- **tareas.js:**
  - El título y la nota de cualquier tarea (`hoTit` y `hoNota`, en todos los ámbitos) tienen @, la opción de ligar la palabra seleccionada y los chips de sugerencias (`LIGP_CAMPOS` en sugerir.js).
  - Al guardar, `asegurarFichas` crea las personas nuevas mencionadas, como en las notas.
  - La ficha de una persona muestra «✅ Tareas con…» (pendientes y hechas recientes): tareas que la mencionan, la tienen como persona o responsable, o la tienen como responsable de una subtarea.
- **Datos:** sin campos nuevos.
- Versión 2026.12.26-ligar2.
- **Pruebas:** `t_ligar_palabra.py` ampliada. Regresiones relacionadas TODO OK: tareas (5 pruebas), sugerir, quien, mencion_clic, hogar6 y teclado.

## 🎙 Audio y 📷 foto rápidos con transcripción automática
- **captura-rapida.js (nuevo, compartido por nota.html e index.html):**
  - Graba al instante con MediaRecorder; cada ~5 s guarda un borrador. «Guardar» lo deja listo y lo verifica.
  - Foto con la cámara. Toma la ubicación (GPS, con permiso).
  - Guarda en la base de la ⚡ Nota rápida (`memphisNotas/pend`), cifrado con la llave pública de Memphis: AES-GCM por registro para los datos y para el archivo (`miv`/`mct`), y la llave envuelta con RSA-OAEP. Sin llave, igual que la nota de texto, queda sin cifrar en el teléfono hasta que Memphis la recoja.
  - Responde «abierta» por BroadcastChannel mientras graba.
- **nota.html / nota.js:** botones 🎙 y 📷. `?audio=1` y `?foto=1` empiezan solos (son los atajos del ícono).
- **notarapida.js:** `abrirNota` descifra también el archivo. Las capturas de audio o foto pasan a `notaDeCaptura`. Solo se borran del teléfono después de `persist()`.
- **audiorapido.js (nuevo):**
  - `notaDeCaptura` crea una nota de la Agenda: fecha, hora, el adjunto, el lugar conocido más cercano (≤150 m) o un enlace a la ubicación, y «Transcripción pendiente».
  - Cola de transcripción en este dispositivo (`localStorage memphisTrPend`).
  - `procesarTrPend` transcribe al recoger las notas, al volver internet y cada 5 min. Pone título con la IA (tarea `titulo`), con respaldo en las primeras palabras, y un resumen si el texto pasa de 600 caracteres. No envía notas privadas y respeta la IA apagada.
  - Entradas: «Audio rápido» y «Foto rápida» en el ＋; mantener presionado el ＋ o el micrófono de la nota del Inicio graba (tocarlo sigue siendo dictar).
  - En Ajustes › ⚡ Nota rápida: interruptor de la transcripción automática (encendido), modelo de voz y «Transcribir ahora».
- **IA (señalado aparte):** la transcripción automática de los audios rápidos es una excepción a «IA solo a pedido», aprobada por el dueño. Se apaga en Ajustes y va solo a su intermediario.
- **transcribir.js:** el modelo de voz por defecto es Nova-3 (elección del dueño). Pide `&modelo=nova3`; un intermediario viejo lo ignora y usa Whisper. Whisper se puede elegir en Ajustes.
- **tools/memphis-worker.js (versión 13):**
  - `/ia` con tarea «titulo».
  - `/transcribir?modelo=nova3` usa Deepgram Nova-3 y, si falla, Whisper.
  - estado2.js pide la versión 13 (t_estado actualizado al número nuevo).
- **Manifiestos:** atajo «Audio rápido» en manifest, marca y las 64 variantes. nota.webmanifest con «Audio rápido» y «Foto rápida».
- **Datos:** sin campos nuevos.
- Versión 2026.12.26-captura1.
- **Pruebas:**
  - `t_captura_rapida.py` (nueva; incluye nota.html con micrófono y ubicación falsos). TODO OK.
  - Suite completa (antes de poner Nova-3 por defecto): 90 de 91 TODO OK.
  - t_marca falla de forma intermitente en `page.reload`, igual que en las corridas seguidas anteriores (rec1, puerta1, ligar1); sola pasó 1 de 3 veces.
  - Después de poner Nova-3 por defecto: t_captura_rapida, t_tareas_hice y t_estado TODO OK.

## «🔒 Mis notas privadas» vuelve a tener entrada
- **El problema:** el botón «🔒 Buscar en privadas» vivía en la vista Buscar de la Agenda, que ya no tenía botón para llegar a ella. Las notas privadas solo se encontraban recorriendo los días.
- **privadas.js:**
  - `abrirMisPrivadas()`: pide el PIN, abre las privadas y muestra la vista Buscar en modo privadas.
  - «Salir y cerrar» vuelve a la vista anterior.
  - El buscador general (🔎) muestra «🔒 Mis notas privadas (N)» cuando hay privadas.
- **diario.js:**
  - El menú ⋯ de la Agenda tiene «🔒 Mis notas privadas» cuando hay privadas.
  - En modo privadas, `vBuscar` lista todas sin tener que escribir.
- **Datos y cifrado:** sin cambios.
- Versión 2026.12.27-privadas1.
- **Pruebas:** `t_privadas_ver.py` (nueva). Regresiones TODO OK: editor0, relaciones, biblio4, vinculos_b, tareas_editor y vista.

## 🔁 Suscripciones (software, streaming, nube)
- **suscripciones.js (nuevo).** Se apoya en los Recurrentes de tipo «Suscripción», **sin campos nuevos**:
  - **Renovación:** `auto=true` se renueva sola; `auto=false` hay que volver a pagar.
  - **Prueba gratis:** una entrada del `historial` con valor 0 y nota «🎁 Prueba gratis» hasta el día antes del primer cobro (`inicio`).
  - **Cancelada:** `fin` es el último día con servicio, y la nota lleva «Cancelada el …».
  - Al guardar un gasto nuevo de software o de un servicio conocido aparece «¿Es una suscripción?». El diálogo pregunta si se renueva sola, si hay que volver a pagar o si es una prueba; el plan; el valor; la fecha y los días de aviso. Crea el recurrente ligado al pago (`recId`) y copia `div`.
  - `suscCancelar` propone que siga activa hasta el día antes de la próxima renovación.
  - Tarjeta «Mis suscripciones» al inicio de Recurrentes: costo al mes y al año, próximos 30 días, subidas de precio, en otra moneda, canceladas, cobros después de cancelar y posibles suscripciones no anotadas. «No es» se guarda en `localStorage memphisSuscNo`.
- **avisos.js:** textos propios para suscripciones (se renueva sola / vence: paga / termina la prueba) y un aviso extra con los días elegidos.
- **Pruebas:** `t_suscripciones.py` (nueva). TODO OK.

## ⏰ Recordatorios al escribir «recuérdame / avísame en…»
- **escritura.js:**
  - `sacarRecordatorio`: «recuérdame a las 5 pm …» (solo la hora) ya crea el recordatorio; antes no se creaba. Usa hoy, o mañana si esa hora ya pasó.
  - `limpiarRecTxt`: el texto del aviso queda sin «recuérdame» ni la fecha («recuérdame mañana pagar el agua» → «Pagar el agua»).
  - En Inicio, una nota con recordatorio queda con la hora en que se escribió, no con la del aviso.
- **notarapida.js:** una nota rápida (nota.html) con «recuérdame / avísame en…» queda como nota de hoy con su ⏰. Antes iba a la Bandeja y no avisaba.
- **audiorapido.js:** si en el audio se dice «recuérdame…», al transcribirse se crea el ⏰.
- **Datos:** usa `recs` de las entradas del Diario, que ya existía.
- **Pruebas:** `t_recordatorio_inicio.py` (nueva). TODO OK.

## Pruebas y versión
- `t_privadas_ver.py`: espera la llave del PIN con predicados de función. La versión anterior usaba texto, que la CSP rechaza, y fallaba en la corrida seguida. Ahora pasó 3 de 3 veces.
- Suite completa: 92 de 94 TODO OK. Las dos que no dieron resultado fueron t_privadas_ver (ya corregida) y t_marca (intermitente en `page.reload`, como en corridas anteriores).
- Versión 2026.12.27-susc1.

## 📓 Libretas y sublibretas en toda la Biblioteca (rama `feat/biblioteca-mesa`, commit 7af36f1)
- Lo visible dice «Libreta» en vez de «Colección». Los identificadores y los datos no cambian: siguen el campo `coleccion` y `S.colecciones`.
- **Notas:** filtro «Mostrar». Por defecto muestra solo notas, como antes. También ofrece Todo, videos y redes, web, PDF, referencias y libros.
- **Libretas:** reúnen Biblioteca y Agenda.
- **Importadores:** conservan la ruta «A/B» y ya no convierten las sublibretas en etiquetas.
- **Renombrar una libreta** arrastra sus sublibretas, sus notas de la Agenda y las libretas vacías.

## 📚 Biblioteca unificada + 🗂 Mesa de trabajo (rama `feat/biblioteca-mesa`, commit 2c4e0c9; base main 1b02fba)
Es solo presentación. Sigue el prototipo aprobado; su modelo de datos ficticio no se copió.
- **Archivos nuevos:** `mesa.js` y `mesa.css`. Van en index.html (al final) y en FILES de sw.js. Versión 2026.12.27-mesa1.
- **Tres dimensiones separadas:**
  - **Sección** (lateral): sale de `TB.vista`, `TB.tipo`, `NU.sec`, `NU.lib` y `NU.etq`. No hay un estado nuevo.
  - **Modo:** Biblioteca o Mesa de trabajo. Es una preferencia local, `memphisBibModo`.
  - **Vista:** lista, cuadritos, tabla, fichas o tablero. Sigue igual, en `BV`.
- **Navegación:**
  - Las secciones **pulsan las pestañas originales** de `#tabsB`, que quedan ocultas pero no borradas. Así corren sus mismos manejadores.
  - En Notas, **el lateral original `#nuS` se coloca dentro del lateral común**, con sus botones, arrastre, ✎ y filtro.
  - En celular, `#nuSel` se mantiene.
- **Cambiar de modo no redibuja.** Se conservan los nodos, la búsqueda escrita, los filtros, la selección, la nota abierta y su cursor, y el scroll.
- **Preferencias locales nuevas (sin datos personales):** `memphisBibModo`, `memphisBibShell` (vista clásica) y `memphisBmPleg_*` (grupos plegados). No van a la base cifrada.
- **Datos, normalizadores, huellas, cifrado, PIN, Dropbox, compartición, IA y permisos:** sin cambios. No hay peticiones nuevas.

### Matriz de preservación (control → origen → antes → ahora → prueba)
| Control | Archivo/función | Antes | Ahora | Prueba |
|---|---|---|---|---|
| Pestañas Todo/Por leer/Etiquetas/Libretas/Bóveda/Notas/Por clasificar/Importantes/Informe | index.html #tabsB, diario.js, libretas.js, mejoras.js, hitos.js, informe.js | barra horizontal | lateral común (Todo, Notas, Referencias, Por leer, Libretas, Bóveda, Tareas; el resto en «Más»/«Etiquetas»). Pulsa el botón original | t_mesa_trabajo, t_recorrido |
| Referencias | filtro TB.tipo=referencia (biblio.js) | solo en el filtro Tipo | acceso directo; al salir se limpia el tipo | t_mesa_trabajo |
| Captura #bq0/#bqG/#bqP | biblio.js vBiblio | tarjeta fija arriba | plegada; se abre con ⚡ Captura o desde Nuevo | t_mesa_trabajo, t_biblio* |
| Botones data-bnuevo (9 tipos) | biblio.js → editarB(null,{tipo}) | dentro de la tarjeta de captura | siguen ahí; además «＋ Nuevo» agrupa los 9 tipos (Escritura/Conocimiento/Documentación), nota en Notas → nuevaNU, plantillas | t_mesa_trabajo |
| Buscador y filtros #bB #bFt #bFe #bFc #bFs, «Filtros (n)» | biblio2.js vTodoB | selects siempre visibles en PC | plegados en todos los anchos; chips de filtros activos y «Limpiar filtros» | t_mesa_trabajo |
| Vistas lista/cuadritos/tabla/fichas/tablero, agrupar, ordenar, Seleccionar, barra de selección, exportar, BibTeX, Importar | biblio2.js | — | sin cambios | t_biblio*, t_vista |
| Lector lateral #bvL y divisor .bvsp | biblio2.js lectorB, biblio3.js | se abre al elegir | Biblioteca: igual. Mesa: siempre a la vista con «Selecciona un elemento» | t_mesa_trabajo |
| Lateral de Todo .bvside (libretas/etiquetas exactas) | biblio2.js | visible ≥1180 px | oculto: lo sustituye el lateral común; el filtro exacto sigue en «Filtros › Libreta» | t_mesa_trabajo |
| Arrastrar a libreta | biblio3.js (memphis-bg), libretas.js (text/nu) | sobre .bvside / #nuS | también sobre las libretas del lateral común (aColeccionB / moverNU) | t_notas2 |
| Lateral de Notas #nuS (Todas, Fijadas, Recientes, Sin libreta, Tareas, Libretas, Etiquetas, Papelera, WhatsApp) | libretas.js lateralNU/bindLatNU | columna propia | dentro del lateral común; «Biblioteca completa» se oculta (= Todo) | t_notas, t_notas2, t_tareas |
| Editor de notas (autoguardado, vaciarNU, límites, [[wiki]], tareas, relaciones) | libretas.js, editor-notas.js | — | sin cambios; Biblioteca lo muestra al elegir, Mesa siempre | t_notas, t_editor0, t_mesa_trabajo |
| Referencia/enlace/PDF abiertos desde Notas | libretas.js abrirNU | editor de notas | lector bibliográfico (lectorB) con Editar/Compartir/Abrir y «Abrir como nota» | t_mesa_trabajo |
| Privadas | privadas.js, priv | — | sin cambios; sus etiquetas no se cuentan en el lateral | t_mesa_trabajo, t_privadas_ver |
| Vista anterior | — | — | «Vista clásica» (Más) y «🧭 Biblioteca unificada» para volver | t_mesa_trabajo |

### Pruebas
- **Nuevas:**
  - `t_mesa_trabajo.py`: navegación, contadores, filtros, modos sin redibujar, lector en Mesa, referencias en Notas, los 9 tipos, Captura y cajón móvil con Escape.
  - Integridad: biblio, diario, libretas y vínculos idénticos tras recorrer todas las secciones en ambos modos.
  - También cubre la vista clásica e ids únicos. A 1280 y 412 px: TODO OK.
- **Afectadas:** t_notas, t_notas2, t_tareas, t_editor0, t_privadas_ver y t_libretas_unificadas: TODO OK.
- **t_marca:** falla igual en main (`page.reload` abortado). Es previo y ajeno a este cambio.
- **Suite completa (96 pruebas, sobre 2c4e0c9):** 95 TODO OK. La única que no dio resultado es t_marca (previa, igual en main).

## 🧭 Sistema común para los demás módulos, fase 1 (commit 45c2a82; encargo «Diseño integral de los nueve módulos»)
- **En computador (≥900 px):** la barra de pestañas original de Finanzas, Diario, Salud, Hogar, Proyectos y Cursos se presenta como lateral vertical, igual que la Biblioteca.
  - Las barras son `#tabs`, `#tabsD`, `#tabsS`, `#tabsH`, `#tabsP` y `#tabsC`.
  - Es **el mismo elemento**: solo cambia el CSS. No se mueve ni se clona, y conserva ids, `data-*`, contadores, `fgOff` y los botones añadidos por extensiones.
  - Finanzas: el lateral muestra todas sus pestañas, también Reglas y Datos, que antes quedaban fuera de la barra. `#tabsG` se oculta solo en computador.
- **En celular:** la barra horizontal de siempre, para no cambiar el gesto ni las pruebas que la pulsan.
- **«↔️ Barra horizontal» / «⇤ Lateral»:** preferencia local `memphisShellMods`.
- **Datos:** sin cambios.
- **Hallazgo:** visitar un módulo marca la migración única `S.mig.nocheUTC1` y actualiza `ultimaEdicion`. Es comportamiento previo de la app y pasa igual sin este lateral.
- **Pendiente (fases siguientes, cada una con auditoría y pruebas propias):**
  - Diario: Agenda / Mesa de escritura.
  - Hogar: Resumen / Tablero de actividades.
  - Salud: Resumen por persona / Mesa de historial.
  - Inicio, Finanzas, Proyectos, Cursos y Viajes: Consulta / Mesa de trabajo.
  - No se muestran selectores de modo que todavía no hagan nada, para no dejar botones sin efecto.
- **Pruebas:** `t_shell_modulos.py` (nueva), a 1280 y 412 px: lateral, pulsar pestañas, ids únicos, ida y vuelta de la preferencia y datos intactos. TODO OK.
- **Suite completa (97 pruebas, sobre 45c2a82):** 97 TODO OK. Esta vez también pasó t_marca.

## 🧭 Modos por módulo, fase 2 (versión 2026.12.27-mesa3)
- Fase 1 integrada en main con autorización del propietario («Sí, hazlo todo»). Respaldo en `respaldo/memphis-claude-2026.12.27-mesa2`.
- **Diario · 🗓️ Agenda | ✍️ Mesa de escritura:**
  - Muestra todas las notas del diario en lista + editor. Es el mismo editor de Notas, sobre las mismas entradas de `S.diario` (proxies `pxDia`); `filtrarNU` se envuelve solo en este modo.
  - Lo nuevo nace como entrada del diario. Al salir, Notas de la Biblioteca recupera su sección.
- **Hogar · 🏠 Resumen | 🗂️ Tablero:**
  - Muestra las mismas actividades (`filtrosHo`, `visiblesHo`, `filaHo`) en cuatro columnas: Vencido, Pendiente, En curso y Hecho (últimos 30 días).
  - El estado cambia solo con la casilla original (`marcarHechoHo`). La tarjeta abre `editarHo`.
- **Salud · 🩺 Resumen | 📋 Mesa de historial:**
  - La ficha original (`verS`) se abre acoplada a la derecha, sin ser modal, a partir de 1000 px. Editar, Borrar y cualquier otro diálogo se abren como siempre, en primer plano, y cierran la ficha acoplada antes.
  - Escape la cierra. En pantallas chicas, la ventana de siempre.
- El selector de modo solo aparece en las secciones donde hace algo: Agenda, Línea/Próximo, Resumen/Historial/Perfiles. Es una preferencia local, `memphisModo_<módulo>`.
- **Inicio, Finanzas, Proyectos, Cursos y Viajes: sin modo nuevo por ahora.**
  - En Finanzas, el clic abre un formulario de edición, no una ficha de lectura. Acoplarlo pondría en riesgo cambios sin guardar.
  - Proyectos ya tiene tablero propio dentro de cada proyecto.
  - Quedan propuestos para otra fase.
- **Datos:** sin cambios.
- **Pruebas:** `t_modos_modulos.py` (nueva), a 1280 y 412 px. TODO OK.

## ☰ Celular: pestañas de cada módulo en cajón (versión 2026.12.27-mesa4)
- A pedido del propietario: como en la Biblioteca, en celular (<900 px) cada módulo con pestañas muestra arriba «☰ Sección ▾». La misma barra original (`#tabs`, `#tabsD`…) se abre como cajón vertical.
  - Elegir una pestaña lo cierra. El fondo y Escape también. Sube el contenido que antes quedaba bajo la barra.
  - Finanzas muestra todas sus pestañas en el cajón; los grupos `#tabsG` se ocultan en celular.
- Las pestañas que solo tienen ícono (⚙) muestran su nombre en el lateral y en el cajón (atributo `data-mshl`, sin tocar su contenido).
- Salud · Mesa de historial: el selector solo aparece desde 1000 px, porque en pantallas chicas no cambiaba nada (reporte del propietario).
- `t_lote1.py`: en celular abre primero el cajón ☰ antes de pulsar la pestaña «Lugares». Mismas comprobaciones. `t_shell_modulos.py` comprueba el cajón.
- **Suite completa (98 pruebas, sobre mesa4):** 98 TODO OK.

## «Ver como» dentro del menú (versión 2026.12.27-mesa5)
- A pedido del propietario: los selectores de modo salen de la página y pasan al lateral (computador) y al cajón ☰ (celular), bajo «Ver como».
  - Diario: Agenda / Mesa de escritura.
  - Hogar: Resumen / Tablero.
  - Salud: Resumen / Mesa de historial, solo desde 1000 px.
  - Biblioteca: Biblioteca / Mesa de trabajo.
- Los modos de Diario, Hogar y Salud ya no se guardan (se eliminó `memphisModo_*`). Al entrar a cada módulo se empieza por su resumen. El de la Biblioteca se sigue recordando (`memphisBibModo`).
- Las opciones de modo son botones añadidos a la barra original con `stopPropagation`, para que el manejador de pestañas no los tome por una pestaña. Se marcan con `.mdOn`, no con `.on`, porque `syncTabs*` limpia esa clase.
- Corrección visual: en el lateral común, los ítems del lateral de Notas quedan alineados a la izquierda. Antes el ícono y el texto se repartían el ancho.
- **Suite completa (98 pruebas, sobre mesa5):** 97 TODO OK. t_marca falló una vez en `page.reload`, la inestabilidad ya conocida, y al repetirla dio TODO OK.

## ⋯ Menú de tareas (versión 2026.12.27-tareas1)
- `tareas-menu.js` (nuevo): en cada fila de tarea hay un botón «⋯», y el mismo menú se abre con clic derecho o manteniendo presionado.
  - Aplica a: Inicio («Tareas de hoy»), Diario › Tareas, proyectos, personas, tarjetas de tareas y de Hogar en la agenda (`.tarea-f`, `.it.hoag`, `.it[data-ho]`).
  - Reutiliza el menú de contexto existente (`abrirMenu`, mediante el envoltorio de `menuPara`).
- **Tareas completas (S.hogar):**
  - Editar y Marcar hecha, con su casilla o con `marcarHechoHo`.
  - Fecha rápida: Hoy, Mañana, Próxima semana (lunes) o Elegir fecha. Cambia `fecha` con `tocaHo` y `changed`.
  - Aviso… y Mover a proyecto o Hogar abren el editor en ese campo.
  - Borrar usa `borrarHo`, que confirma y ofrece deshacer.
- **Subtareas:** Marcar hecha y Editar la tarea.
- **Casillas «- [ ]» de notas:**
  - Tocar el texto abre un editor pequeño que reescribe solo esa línea (`RE_TAREA` + `guardarVersion`, como `marcarTarea`). La fecha sigue escribiéndose en el texto.
  - El menú también ofrece Abrir la nota de origen, Any.do, Convertir en tarea de proyecto (`accionesTk`) y Archivar.
  - Las notas privadas solo ofrecen abrirlas.
- **La casilla solo marca hecho:** queda más grande (22 px) y separada del texto.
- El botón ⏰ «Recordar en Any.do» de las casillas pasa al menú ⋯. Sigue en la página, oculto, y el menú lo pulsa; así el texto conserva su ancho. 🗄 Archivar sigue visible.
- Sin gestos de deslizar, por decisión del propietario.
- Las actividades de Hogar sin ámbito conservan su menú de siempre (`accionesHo`); su «⋯» abre ese mismo menú.
- **Datos:** solo los cambios que ya hacían las funciones originales (fecha, hecho, texto de la línea). Sin campos nuevos.
- **Pruebas:** `t_tareas_menu.py` (nueva), a 1280 y 412 px. TODO OK.
- **Suite completa (99 pruebas, sobre tareas1):** 99 TODO OK.

## 🔑 Pegar la clave del intermediario (versión 2026.12.27-clave1)
- **Problema reportado:** el campo de la clave del intermediario era de solo lectura y solo dejaba «Generar». Otro perfil de la casa no podía usar el mismo Worker: no había forma de poner la `MEMPHIS_CLAVE` existente, y al generar una nueva ya no coincidía con la de Cloudflare.
- **Arreglo:** en `calext.js`, el campo `#cxK` admite escribir o pegar. «Guardar» toma la clave pegada solo si cumple el mismo formato que ya valida el normalizador (`^[\w-]{20,100}$`). Si no, avisa sin guardar.
- «Generar», «Cambiar» y «Copiar» siguen igual. Sin campos nuevos.
- **Pruebas:** `t_intermediario_pegar.py` (nueva), más t_recorrido, t_compat, t_estado y t_ajustes2. TODO OK.

## 🔤 Lo que lee el OCR en un movimiento, a la vista (versión 2026.12.27-ocr1)
- **Problema reportado:** en un movimiento, «Leer texto» solo usaba el texto para proponer valor, fecha, establecimiento y NIT, y luego lo descartaba (quedaba en memoria, `OCR.ultimo`).
  - Si el valor ya estaba lleno, no se veía nada: solo un aviso breve.
  - No se sabía qué había leído ni dónde estaba.
- **Arreglo (`ocr.js`):** bajo los adjuntos aparece el recuadro «🔤 Leí N caracteres…». Muestra:
  - Qué llenó.
  - Lo que vio y no aplicó: el total, si el valor ya existía, y la fecha, si no se aceptó.
  - El texto completo.
  - Los botones «➕ Añadir a la nota» y «📋 Copiar texto».
- Si no encuentra texto, el recuadro lo dice y sugiere otra foto.
- **«Añadir a la nota»:**
  - Escribe en el campo existente `nota` del movimiento («Texto de la factura: …»), en una línea, como ya admite ese campo.
  - Respeta el límite de 2000 caracteres del normalizador: recorta con aviso.
  - No se guarda nada solo. Sin campos nuevos.
- **Pruebas:** `t_ocr_mov.py` (nueva; el lector se simula con texto sintético), t_adjnombre y t_recorrido. TODO OK.

## 🛠️ Auditoría 7.1 y 7.2: correcciones (versión 2026.12.27-hogar7; base main 2fdcba8)
- **7.1 · Tablero de Hogar.** Error mío: al entrar al tablero se borraban todos los hermanos de `.hofil`, y con ellos los filtros por tipo `.hotip` y la tarjeta «🔁 Ya toca» con `data-hprog` y `data-hya`.
  - **Ahora** `hoTableroPoner()` reemplaza solo la lista de resultados. Conserva `.hofil` (`#hoQ`, `#hoFP`), `.hotip` (`data-hft`) y las tarjetas de la vista (Ya toca, «Un día como hoy»), con sus manejadores originales. `bindHogar` reasigna `onclick` y no duplica listeners.
  - **Filtros plegables:** barra «☷ Filtros (n)» con etiquetas de los filtros activos y «✕ Limpiar», que pone `HO.tipo`, `HO.per` y `HO.q` en vacío. Los filtros por tipo siguen en la página, plegados.
  - **Columna Hecho:** rango visual de 30 días, 90 días o todos. Es solo de sesión y no borra ni archiva nada.
  - **Criterio de «En curso»** (documentado, sin cambios): una actividad en curso con fecha pasada sigue en «En curso» y su fila marca «vencido».
- **7.2 · Reprogramar desde el menú ⋯.** Riesgo mío: `tmFecha` cambiaba `fecha` sin mirar `fechaFin`. Si el inicio pasaba después del fin, `periodoHo` descartaba ese fin en la siguiente carga.
  - **Ahora**, sin fecha final, el flujo es el de antes, pero valida que la fecha exista en el calendario: no acepta un 30 de febrero.
  - **Con periodo**, antes de guardar se muestran el periodo actual y el nuevo, con dos opciones:
    - «Mover todo el periodo» (predeterminada): conserva la duración en días de calendario local, también al cruzar mes o año, y las horas.
    - «Solo el inicio»: se bloquea si el fin quedaría antes del inicio. Ofrece «Editar».
  - **Cancelar** no toca nada.
  - **«Quitar fecha» con fin:** explica que se conserva el fin. El normalizador lo admite sin inicio.
  - **Datos:** el resto del registro no cambia. Sin campos nuevos ni cambios de normalizador.
- **Pruebas:** `t_hogar_tablero_fechas.py` (nueva), a 1280 y 412 px. Incluye snapshot sin cambios en acciones visuales, cancelar intacto, cruce de año, bloqueo de un periodo inválido y la ida y vuelta por `normHo`.
  - Además: t_modos_modulos, t_tareas_menu, t_hogmenu, t_tarea_fila, t_shell_modulos, t_hogagenda y t_hogar6.
- Publicado de inmediato a pedido del propietario, tras las pruebas relacionadas. La suite completa se corre después de publicar.
- **Suite completa después de publicar (102 pruebas, sobre d75ebd0):** 101 TODO OK. t_marca falló en `page.reload`, la inestabilidad ya conocida; al repetirla sola dio TODO OK.

## 7.5 · Editores «esencial + detalles» (det1)
- **Qué había:** `vista-limpia.js` ya ordenaba Salud, Hogar, Biblioteca, Proyectos y Viajes en grupos plegables, y `formularios-mapas.js` ya lo hacía con Diario y Finanzas (Finanzas mantiene sus 3 pestañas). Faltaban los contadores, el grupo Vínculos y Cursos.
- **`vista-limpia.js`:**
  - Cada grupo puede llevar un contador. Con un número se muestra una insignia con la cantidad, con `false` no se muestra nada y sin contador se usa el punto de siempre.
  - Hogar y tareas: hay contadores en Subactividades (se toman de `HOE.subs`, porque antes decía «2 pasos» con un solo paso), Personas y Fotos y archivos.
  - Nuevo grupo **Vínculos**: «Relacionado con» se agrega después de abrir el editor y ahora entra en este grupo, sin clonarse y con el mismo id.
  - Cursos (`editarCurso`): Nombre, Código/Grupo, Semestre y Horario siguen a la vista. Codocentes (con contador), Calificación (resumen sin insignia) y Curso por módulos pasan a grupos plegables, cerrados de entrada.
- **Datos:** no cambia nada. Sin campos nuevos, sin cambios de normalizador ni de guardado, y los ids se conservan.
- **Pruebas:** `t_editor_detalles.py` (nueva) a 1280 y 412 px dio TODO OK. Cubre controles únicos, lo esencial a la vista, Vínculos dentro del grupo, contadores, guardado con los grupos, «abrir y guardar» sin cambios en el registro y Cursos (módulos y guardado).
- **Ajuste:** el grupo Vínculos se abre solo cuando ya hay relaciones (así se ve igual que antes). Esto salió de `t_vinculos_b`, que sin cambios en la prueba ahora da TODO OK.
- **Suite completa (103 pruebas):** 101 TODO OK. t_vinculos_b fallaba antes del ajuste y después dio TODO OK. t_marca falla de forma intermitente en `page.reload`, con y sin estos cambios (dio 2 de 3 OK con cambios y 1 de 3 sin ellos).
- **Publicado (det1):** con autorización del propietario. main d6dd404; respaldo en `respaldo/memphis-claude-det1`.

## 7.4 · Lateral y cajón comunes (lat1)
- **`mesa.js` (solo presentación):**
  - Inicio y Viajes no tienen barra de pestañas propia. Ahora usan un `<nav id="tabsV">` del sistema común: lateral en computador y cajón ☰ en celular.
  - Inicio: el lateral salta a cada tarjeta (Anotar o buscar, Mi agenda, Mis módulos, Por atender, Resumen…) y abre la que esté plegada.
  - Viajes: el lateral lista los planes abiertos. Dentro de un plan pulsa sus botones ORIGINALES (Gastos, Saldos, Cronología, Plan, ◀ Todos los planes). Las pestañas y el ◀ originales del plan siguen dentro de la vista, porque `t_viajes` los usa directamente y quitarlos cambiaba la forma de uso de siempre.
  - El `<nav>` se rehace en cada render, se esconde fuera de Inicio y Viajes y también con «Barra horizontal».
- **Cajón del celular:** además de las secciones, muestra todos los **Módulos** visibles, con las mismas reglas de visibilidad que Mis módulos. Cada botón pulsa el botón original de `#mods` y cierra el cajón. Lo mismo vale para el cajón de la Biblioteca. En computador no se duplica, porque ya está la barra de módulos.
- **Título común:** la barra ☰ dice «Módulo · Sección» (p. ej. «Finanzas · Inicio»). En Inicio dice solo «Inicio».
- **Datos:** no cambia nada. Sin campos nuevos ni guardado; los ids y manejadores originales se conservan.
- **Pruebas:** `t_lateral_comun.py` (nueva) a 1280 y 412 px dio TODO OK.
- **Suite completa (104 pruebas):** 102 TODO OK.
  - t_viajes falló porque las pestañas del plan estaban ocultas. Se dejaron visibles y al repetirla dio TODO OK.
  - t_marca sigue con la falla intermitente de `page.reload`, que también ocurre sin estos cambios.
  - Después del último ajuste se repitieron t_lateral_comun, t_viajes, t_shell_modulos, t_modos_modulos, t_mesa_trabajo y t_lote1: todas dieron TODO OK.
- **Publicado (lat1):** con autorización del propietario. main c0ff9ec; respaldo en `respaldo/memphis-claude-lat1`.

## Garantías de una compra (gar1)
- **Problema reportado:** una garantía creada desde una compra no aparecía en esa compra. En su editor, «Compra asociada» decía «— ninguna —». Además, al guardar no había aviso, así que dos toques en «Guardar» dejaban dos garantías.
- **Causa:** la garantía apuntaba a una compra (movId) que ya no existe, porque se borró un duplicado o se unió con otro movimiento. Hay tres agravantes:
  1. El selector no tenía esa opción y mostraba «ninguna». Si se guardaba así, **el enlace se borraba en silencio**.
  2. Al borrar un duplicado desde la tarjeta de duplicados, sus garantías no pasaban al movimiento que queda (la conciliación del importador sí lo hacía).
  3. El resumen de Soportes contaba dos veces cada garantía.
- **Cambios:**
  - **`app.js` (editarV):** la compra ligada siempre aparece en el selector. Un enlace roto se muestra como «⚠️ La compra original ya no está» y se conserva al guardar. Arriba se sugieren las compras parecidas (mismo valor y fecha cercana, o mismo comercio), con un botón «Asociar».
  - **`app.js` (guardarV):** muestra el aviso «🛡️ Garantía guardada · compra: …». Si en los últimos 10 min ya se guardó una garantía idéntica, pregunta antes de crear otra.
  - **`fin6.js`:** en Soportes de una compra aparecen las garantías sin compra que parecen suyas, con «Asociar a esta compra». En Vencimientos se marca «⚠️ Su compra ya no está».
  - **`rec2.js`:** al borrar un duplicado, sus garantías y vínculos pasan al movimiento que queda, con `pasarLigasMov`, la misma función de la conciliación.
  - **`soltar.js`:**
    - El aviso dice cuántos archivos se adjuntaron de verdad y que hay que tocar «Guardar» para conservarlos. Si no se adjuntó ninguno (ya estaba adjunto o se canceló), también lo dice.
    - Además abre la sección y la pestaña donde quedó el archivo.
    - Si el origen del arrastre no entrega el archivo, lo lee de `items` o explica qué hacer.
  - **`formularios-mapas.js`:** el contador de garantías cuenta cada una una sola vez.
- **Datos (señalado aparte):**
  - No hay campos nuevos. Solo cambia `movId` de una garantía, y siempre por una acción explícita: «Asociar», o borrar un duplicado (como ya hacía la conciliación).
  - Ya no se pierde un `movId` al guardar sin tocar el selector.
- **Pruebas:** `t_garantia_compra.py` (nueva) a 1280 y 412 px dio TODO OK. Relacionadas, todas TODO OK: t_fin, t_fxfin, t_adjnombre, t_lote1, t_ocr_mov, t_rec_juntos, t_recibo, t_recurrentes y t_vista. La tarjeta de duplicados no apareció con los datos de prueba, así que ese camino se verificó llamando a `pasarLigasMov`.
- **Suite completa (105 pruebas):** 105 TODO OK; t_marca también pasó esta vez.
- **Publicado (gar1):** con autorización del propietario. main 8b813fd; respaldo en `respaldo/memphis-claude-gar1`.

## Buscador completo con filtro avanzado (bus1)
- **Qué faltaba:** «Buscar en todo» no miraba Hogar (actividades ni tareas con ámbito), Casa (inventario, documentos, espacios y sus elementos, bodega, catálogo), Viajes (planes y gastos), los chequeos de Salud ni los nombres de los adjuntos del Diario y de Salud.
- **`buscar.js`:**
  - Ahora busca en todo eso. El texto se toma sin depender de los nombres de los campos, con `textoDeBusG`, que lee cadenas a 2 niveles y omite ids y huellas.
  - En Hogar y Casa, «priv» significa «solo para mí» (no lo ve la pareja): es del propio usuario y sí se busca. Las notas 🔒 privadas siguen fuera, como antes.
  - Los resultados se abren con el editor de cada cosa: Hogar e inventario con `abrirItem`; documento, espacio, elemento, catálogo y chequeo con su editor; el plan y el gasto en Viajes.
  - El modo Trabajo/Personal también oculta Hogar y Viajes si ese modo los oculta.
  - **Filtro avanzado** (☷ Filtros, solo en memoria):
    - Módulos donde buscar.
    - Fecha: últimos 30 días, este mes, este año, año pasado o un rango.
    - «Solo con archivos adjuntos».
    - Muestra «X de Y resultados», avisa cuando los filtros lo dejan todo fuera y tiene «Quitar filtros».
- **Choque de nombres evitado:** un primer nombre de función (`rangoG`) ya existía en `viajes.js` y rompía la carga. Lo detectó la prueba nueva y los auxiliares del buscador quedaron con el sufijo `BusG`.
- **`mesa.css`:** estilos del panel de filtros con variables del tema. Las fichas usan su propia clase para que bajen de renglón en el celular.
- **Datos:** no cambia nada. Sin campos nuevos ni guardado.
- **Pruebas:** `t_buscar_todo.py` (nueva) a 1280 y 412 px dio TODO OK.
- **Suite completa (106 pruebas):** 105 TODO OK. t_privadas_ver se agotó por tiempo esperando el PIN mientras corrían dos tandas a la vez; sola dio TODO OK.
- **Publicado (bus1):** con autorización del propietario. main 89537fd; respaldo en `respaldo/memphis-claude-bus1`.

## Lugares, enlaces rotos y retiro del Informe (lug1)
- **Informe de actividades retirado** a pedido del propietario: se quitó `informe.js` de `index.html` y de `FILES` en `sw.js`, y se borró el archivo. El acceso desde la Biblioteca en `mesa.js` ya era condicional y desaparece solo. No hay datos asociados.
- **Ubicaciones (`geo2.js`):**
  - `leerUbicacion` también entiende enlaces de OpenStreetMap (`?mlat=…&mlon=…` y `#map=z/lat/lon`) y coordenadas con coma decimal («4,6375; -74,0832»). Ya leía Google Maps (normales, con `@`, `!3d!4d`, `q=` y cortos vía intermediario), Waze, Apple Maps, `geo:`, Plus Codes, coordenadas con punto o con `;` y grados.
  - `geoDeTexto` saca la ubicación de enlaces de mapas escritos en el texto, como el «📍 Ubicación» del audio rápido. `geoDe` la usa al final.
  - `enlacesGeo` da los enlaces para abrir: «📲 Abrir con…» (`geo:` abre el selector del celular Android), Google Maps, Waze, OpenStreetMap y, en Apple, Apple Maps. El menú de mapas también ofrece «Copiar coordenadas».
  - Diario (`geoNotaUI`, llamado desde el envoltorio de `editarD` en `lugares3.js`): debajo de «Lugar» se ve la ubicación grabada o la del lugar, con enlaces para abrirla. Según el caso, ofrece «Guardar como lugar», «Guardar estas coordenadas en "X"» (lugar existente sin coordenadas) o «Pegar enlace, coordenadas o Plus Code». La sección se abre sola si hay algo por hacer.
- **`personas.js` (editor del lugar):** si no hay coordenadas, lo dice. Tiene un campo para pegar cualquier formato o buscar una dirección (OpenStreetMap). Si no la encuentra, explica cómo copiar el enlace desde Google Maps. Siempre se guarda como `datos.geo` {lat, lon} decimales, el formato universal que ya existía.
- **`fin6.js`:** antes de borrar un movimiento con garantías o vínculos, avisa. Si hay un movimiento gemelo (mismo valor, ±5 días), ofrece pasárselos con `pasarLigasMov`; si no se confirma, no se borra.
- **`estado2.js`:** nueva línea «Enlaces rotos» en Ajustes › Estado. El botón «Revisar y reparar» muestra:
  - garantías sin compra, con «Abrir» para asociarlas;
  - vínculos a cosas borradas, con «Quitar» o «Quitar todos»;
  - adjuntos sin archivo (solo informativo).
- **Datos:** no hay campos nuevos. Solo se escriben campos existentes por acción explícita: `datos.geo` del lugar, `movId`, o quitar vínculos con `quitarVin`.
- **Hallazgo pendiente (requiere aprobación):** la ubicación GPS de las fotos (`adjunto.geo`) se pone en memoria al subir, pero el normalizador de adjuntos (`normA` en `app.js`) no la conserva, así que se pierde al recargar. Se propone conservarla, ya validada.
- **Pruebas:** `t_lugares_enlaces.py` (nueva) a 1280 y 412 px dio TODO OK.
- **Suite completa (107 pruebas):** 105 TODO OK. t_viajes4 falló en paralelo y sola dio TODO OK; t_marca es la falla intermitente de siempre en `page.reload`.

## Hogar sin repeticiones futuras, Agenda familiar visible y editor de Salud completo (lug2)
- **Hogar (`mesa.js` y `hogar.js`):** `separarLejosHo` saca de «Pendiente» (tablero) y de «Próximos» (Próximo) lo que está a más de 45 días y las copias futuras de una actividad que se repite, de las que solo queda la más cercana. Se ven en un «🔁 Más adelante (N)» plegado y aparecen solas cuando faltan 45 días. Solo presentación.
- **Agenda familiar (`pareja.js`):** antes solo se veía dentro de «🤝 Lo que comparte…» en Inicio y solo si había emparejamiento. Ahora hay un botón «👨‍👩‍👧 Agenda familiar» en Hogar y en la Agenda (Diario), con las actividades #familia propias y las de la pareja. Explica cómo marcar una actividad con #familia y cómo compartirlas.
- **Editor de Salud:**
  - `salud.js`: al editar, ya no salta hacia el texto (`focus({preventScroll:true})` y vuelve arriba). Antes los tipos quedaban medio ocultos arriba.
  - `vinculos.js`: el editor de Salud tiene «Relacionado con», que antes solo aparecía al ver el registro. Lo mismo en Proyectos y en las tareas de proyecto.
  - `salud4.js`: botón «✍️ Cómo sigue» en el editor; guarda lo editado y abre la anotación.
- **Datos:** no cambia nada.
- **Pruebas:** `t_hogar_fam_salud.py` (nueva) a 1280 y 412 px dio TODO OK.
- **Evento duplicado con Google (`calext.js`):** un evento creado en Memphis y llevado a Google volvía por iCal como otra entrada.
  - Ahora no se crea esa copia: `propioDeX` la reconoce cuando coinciden día, hora de inicio y fin y título, comparando el título sin #temas, @personas, emojis ni tildes.
  - Las copias que ya existían se quitan en la siguiente sincronización si están vacías (sin notas, adjuntos ni vínculos) y queda la entrada original.
- **Suite completa (108 pruebas):** 107 TODO OK. t_privadas_ver se agotó por tiempo esperando el PIN en paralelo; sola dio TODO OK. Después del cambio en calext.js se repitieron t_dia, t_estado, t_compartir, t_tareas y t_recordatorio_inicio: todas TODO OK.
- **Publicado (lug1 + lug2):** con autorización del propietario. main 27acb00; respaldo en `respaldo/memphis-claude-lug2`.

## GPS de fotos guardado y lista de Ubicaciones (geo1) — aprobado por el propietario
- **Campo nuevo aprobado (señalado aparte):** `adjunto.geo` = {lat, lon}. Lo validan `normA` en `app.js` (números finitos, rango válido, 6 decimales); cualquier otro valor se descarta.
  - Antes, el GPS de las fotos se leía al subirlas, pero se perdía al recargar porque el normalizador no lo conocía.
  - El audio rápido también guarda su ubicación en el adjunto (`audiorapido.js`).
  - Compatibilidad: una versión anterior sin actualizar quitaría `geo` de los adjuntos al guardar. `compat.js` solo conserva campos desconocidos a nivel de registro, no dentro de los adjuntos.
- **`geo2.js` · «📍 Ubicaciones»:** botón en la Agenda que lista todo lo que tiene ubicación: lugares, notas y eventos, salud, gastos (por su lugar) y fotos o audios con GPS.
  - Filtros por tipo y buscador. Cada fila trae enlaces a la app de mapas («📲 Abrir con…», Google Maps, Waze, OpenStreetMap) y al tocar el nombre abre el registro.
  - «📷 Buscar GPS en mis fotos» revisa las fotos ya guardadas, solo cuando se pide y con confirmación.
  - «📤 Exportar KML» genera un archivo para Google Earth, My Maps u OsmAnd. Pide confirmación porque sale sin cifrar, y el texto va escapado.
- **Pruebas:** `t_ubicaciones.py` (nueva) a 1280 y 412 px dio TODO OK. También TODO OK: t_compat, t_compat_versiones, t_geo y t_lugares_enlaces.
- **Suite completa (109 pruebas):** 108 TODO OK; t_marca es la falla intermitente de siempre en `page.reload`.
- **Publicado (geo1):** con autorización del propietario. main c362efa; respaldo en `respaldo/memphis-claude-geo1`.

## Menú sin nombres repetidos y explorador de Ubicaciones (geo2) — a partir de la propuesta de ChatGPT
- **Nombres repetidos en el menú (`pareja.js`, `geo2.js`):** «Agenda familiar» y «Ubicaciones» llevaban `data-mshl`, la etiqueta que el menú añade a los botones que solo tienen ícono, y por eso se leían dos veces. Se quitó.
- **`ubicaciones.js` y `ubicaciones.css` (nuevos):** «Ubicaciones» pasa de diálogo a vista de la Agenda (`TD.vista="ubi"`), con Actividades (Lista, Mapa, Calor, Cronología, Álbum, Estadísticas) y Lugares guardados. Buscador y filtros comunes por período, módulo, ámbito, persona, etiqueta y proyecto.
- **Mapa:** vuelve solo a pedido. No carga nada hasta abrirlo y avisa antes de usar OpenStreetMap; también funciona sin fondo. Agrupa los puntos según el zoom, hay un solo mapa vivo y se suelta al salir o al bloquear. `cargarLeaflet` espera también la hoja de estilos. La vista vieja «mapa» sigue retirada.
- **PRIVACIDAD (señalado aparte):** `puntosUbi` ya no usa `todosAdj`, que recorría los adjuntos de cualquier colección sin mirar el registro padre. Ahora filtra el registro antes de leerlo, con una lista cerrada de colecciones. Quedan fuera de lista, mapa, conteos, buscador y KML: notas privadas (también abiertas con PIN), ocultas y discretas; lo marcado 🔒 en Hogar; registros íntimos, historial y papelera; y los módulos escondidos por el modo o el perfil.
- **RED (señalado aparte):** teselas de `tile.openstreetmap.org` (ya permitido en la CSP), solo tras aceptar en cada sesión. Se envía el origen del sitio como referencia porque OpenStreetMap lo exige; no van rutas ni datos.
- **Datos:** no hay campos nuevos ni se guarda nada. La prueba compara el estado antes y después.
- **Pruebas:** `t_agenda_geografica.py` (nueva). `t_ubicaciones.py` se adaptó porque la lista cambió de sitio; comprueba lo mismo en la vista nueva.
- **Suite completa (110 pruebas, datos sintéticos nuevos):** 102 TODO OK. Siete fallan exactamente igual en `main` (c362efa) con estos mismos datos: t_bodega, t_dia, t_notas, t_notas2, t_rec_juntos, t_smoke y t_tareas; dependen de datos de demostración que aquí no estaban. t_puerta no se ejecutó (necesita la palabra de acceso).
- **Sin comprobar:** teselas reales de OpenStreetMap (el entorno no tiene acceso; se simularon) y equipos físicos.
- **Publicado (geo2):** con autorización del propietario (29 dic 2026). La versión anterior queda en `respaldo/memphis-claude-geo1` (c362efa).
## Importar SMS sin unir con cobros de otro día (sms1 → publicado como sms2 sobre geo2)
- **Problema reportado:** al pegar un SMS de Play Store por $40.000 del 28, la vista previa decía «se une con» un cobro del 24 del mismo valor y no dejaba elegir otra cosa.
- **Causa:** `conciliar` empareja solo por valor dentro de la ventana del banco o tarjeta (varios días, pensada para extractos) y no mira la descripción.
- **`app.js`:**
  - Las filas que vienen de un SMS o notificación pegados (`FILAS_SMS`, en memoria) traen la fecha exacta, así que se emparejan con ventana de ±1 día.
  - En la vista previa, una coincidencia con más de 2 días de diferencia y descripción distinta (`txtParecido`) se marca como dudosa: «⚠️ N días de diferencia y descripción distinta: revisa». Por defecto queda en «➕ Anotar como nuevo».
  - Cada coincidencia trae un selector «🔗 Unir con… / ➕ Anotar como nuevo», en vez del texto fijo «se une con».
- **Datos:** no cambia nada; es solo la decisión al importar.
- **Pruebas:** `t_sms_concilia.py` (nueva) a 1280 y 412 px dio TODO OK.
- **Siempre se puede deshacer una unión** (pedido del propietario):
  - Al importar, en vez del `alert` aparece «N importados (M unidos)» con **Deshacer**, que restaura movimientos, garantías, vínculos, papelera y eliminados tal como estaban.
  - Al unir, lo que habías anotado ya no se pierde: queda en la Papelera. El movimiento unido tiene **«↩️ Deshacer unión»** (`fin6.js`, `deshacerUnion6`). Devuelve tu anotación con sus garantías y vínculos (`restaurarDePapelera` y `pasarLigasMov`), y el del banco queda como «Solo en banco».
  - En Telegram y la Bandeja (`avisosbanco.js`), cuando un aviso se toma como el mismo cobro, sale «💳 Parece el mismo cobro del … : no se duplicó», con el botón **«No es el mismo: anotarlo»**.
  - `deshacer()` acepta un texto de botón opcional.
- **Suite completa (110 pruebas):** 107 TODO OK.
  - t_quieto falló en las dos tandas, pero sola dio TODO OK con y sin estos cambios.
  - t_marca es la falla intermitente de siempre.
  - Después de los últimos cambios se repitieron t_fin y t_sms_concilia: TODO OK.
- **Combinado con geo2 (otra sesión publicó geo2 en paralelo):** sms1 se rebasó sobre `main` y se publica como **sms2**. Suite completa sobre el código combinado (111 pruebas): 109 TODO OK; t_quieto sola dio TODO OK y t_marca es la falla intermitente de siempre.
- **Publicado (sms2):** con autorización del propietario. main be73fdb (incluye geo2); respaldo en `respaldo/memphis-claude-sms2`.

## Salud: Cirugía / procedimiento y Hospitalización (cir1) — aprobado por el propietario
- **Valores nuevos del campo existente `tipo` (señalado aparte):** `cirugia` (🏥 Cirugía / procedimiento) y `hospital` (🛏️ Hospitalización), en `STIPOS` de `salud.js`. Usan los campos de siempre; no hay campos nuevos.
  - Compatibilidad: una versión anterior los convierte en «nota» al cargar y guardar (el contenido no se pierde). Hay que actualizar todos los dispositivos antes de usarlos.
- **Campos que muestran (`PARA`):**
  - Ambos: médico, especialidad, lugar y estado; fecha y hora de fin; medicamentos; medidas; incapacidad.
  - Solo Hospitalización: síntomas.
- **Otros cambios:**
  - `leerSalud` reconoce «me operaron», «cirugía», «procedimiento», «endoscopia», «biopsia», «anestesia» → cirugía, y «hospitalizado», «internado» → hospitalización.
  - Las cirugías y hospitalizaciones futuras salen en «próximas» de Salud e Inicio.
  - Al guardar una cirugía futura se ofrece llevarla a Google Calendar.
  - En el editor, el grupo «Médico y estado» se abre solo con estos tipos (`vista-limpia.js`).
- **Pruebas:** `t_salud_cirugia.py` (nueva) a 1280 y 412 px dio TODO OK.
- **Prueba existente ajustada (señalado aparte):** `t_vista.py` exigía exactamente 8 tipos de Salud. Ahora exige 10 y que coincidan con `STIPOS`, por el cambio aprobado; la comprobación sigue siendo igual de estricta.
- **Suite completa (112 pruebas):** 109 TODO OK.
  - t_vista falló por el conteo de tipos y, ya ajustada, dio TODO OK.
  - t_privadas_ver se agotó por tiempo con dos tandas a la vez; sola dio TODO OK.
  - t_marca es la falla intermitente de siempre.
- **Publicado (cir1):** con autorización del propietario. main 1478c97; respaldo en `respaldo/memphis-claude-cir1`.

## 2026.12.29-cal1 — Supercalendario y seguimientos de Salud (aprobado: «haz todo»)
- **Sin campos nuevos ni cambios al modelo de datos.** Los seguimientos son registros de Salud comunes y los liga un vínculo común (`ligar`). Lo único que se guarda, y solo en el navegador (`localStorage` `memphisCal_<módulo>`), es qué fuentes y qué vista prefiere cada calendario.
- **calendario.js y calendario.css (nuevos)** se cargan después de `ubicaciones.js` y están en `index.html` y en `FILES` de `sw.js`.
- **Fase 1, fuentes en la Agenda:**
  - Fichas nuevas: 🏠 Hogar (ya filtraba, pero no tenía ficha), ✈️ Viajes (apagada por defecto) y 💊 Tratamientos.
  - Viajes muestra cada día del plan y las actividades del plan con fecha y hora.
  - Tratamientos muestra los días que dura un medicamento con fecha de fin.
  - Cada ficha lleva el color de su fuente, derivado de las variables del tema y sin colores fijos.
- **Fase 2, «📅 Calendario» en cada módulo:**
  - Está en Finanzas, Hogar, Salud, Proyectos, Cursos, Biblioteca y Viajes.
  - Abre la misma Agenda (Día/Semana/Mes/Año) filtrada a lo del módulo, con un encabezado que tiene «Ver todo» y «↩ volver».
  - «＋» crea lo propio del módulo: actividad de Hogar, cita de Salud, evento #familia o movimiento.
  - Al salir, los filtros de la Agenda quedan como estaban.
  - «👨‍👩‍👧 Agenda familiar» abre ahora el calendario familiar: eventos #familia, agenda compartida, colegio, Hogar no privado y cumpleaños. La lista de antes sigue disponible en «☰ Lista».
- **Fase 3, seguimientos de Salud:**
  - El botón «＋ Agregar seguimiento» está en todo registro de Salud.
  - Plantillas: posoperatorio, hospitalización, lesión, enfermedad y después de una cita. Fechas, tipos y títulos se pueden editar y las filas se pueden quitar antes de crear.
  - Cada fila se crea como un registro independiente con la misma persona, médico y lugar, ligado al de origen.
  - En «ver» y en «editar», el registro de origen y sus seguimientos muestran la línea de tiempo.
- **Fase 4, presentación:**
  - El mes muestra títulos de todas las fuentes, cada uno con su color, y no solo notas.
  - El año marca los días con algo de cualquier fuente visible.
- **Cambio en diario.js:** se añadieron solo enganches. `vDia` acepta elementos con `mini`, la semana usa `x.mini` y el mes llama a `calMesExtra`.
- **Prueba existente ajustada (señalado aparte):** `t_hogar_fam_salud.py`. Antes el botón de Agenda familiar abría la lista. Ahora comprueba que abre el calendario familiar y que la lista, desde «☰ Lista», sigue mostrando las mismas actividades #familia; las comprobaciones sobre la lista no cambiaron.
- **Pruebas:** `t_supercalendario.py` (nueva) dio TODO OK a 1280 y 412 px. Dieron TODO OK: t_hogagenda, t_hogar_fam_salud (ya ajustada), t_lateral_comun, t_mesa_trabajo, t_salud_cirugia, t_tareas_agenda, t_vista y t_viajes.
- **Suite completa (113 pruebas):** 110 dieron TODO OK.
  - t_agenda_geografica falló porque el botón «📅 Calendario» llevaba `data-mshl` y el menú repetía su nombre. Se le quitó, como ya se hace con «Agenda familiar», y sola dio TODO OK.
  - t_marca es la falla intermitente de siempre (`Page.reload ERR_ABORTED`).
  - t_puerta no se pudo ejecutar porque en esta sesión no estaba la variable `MEMPHIS_PUERTA`. No se tocó nada de la puerta.
- **Publicado (cal1):** con autorización del propietario. main 6439c93; respaldo en `respaldo/memphis-claude-cal1`.

## 2026.12.30-cal2: arreglos del calendario, Lugares, «Mover a…» y Etiquetas (aprobado: «haz todo y publícalo»)
- **Sin campos nuevos ni cambios al modelo de datos.** Lo único guardado aparte va en el navegador (`localStorage` `memphisLugNoSon`): los pares que marcas con «No son» en «parecen el mismo lugar».

### Arreglos
- **Salud: la fila de tipos tapada (causa de fondo).**
  - En `formularios-ui.css`, `#dlg.fx #dlgB` es una columna flexible y la regla `#dlg.fx .seg{flex:1}`, pensada para filas horizontales, le daba a la fila de tipos una altura base de 0. Por eso quedaba de 8 a 12 px, aplastada debajo del título.
  - Solución: `#dlg.fx #dlgB>*{flex-shrink:0}` y `#dlg.fx #dlgB>.seg{flex:0 0 auto}`.
  - Además, en Salud la fila queda fija arriba al desplazarse (`vista-limpia.css`).
  - El editor de notas ya no se desplaza al abrir: el foco usa `preventScroll` en `diario.js`. En móvil ocultaba Nota/Evento.
- **Repeticiones futuras: una sola regla en `calendario.js`.**
  - De cada serie que se repite (Hogar y tareas) se ve solo la próxima vez. En las listas (Agenda › Tareas, Inicio), solo si cae en los próximos 45 días.
  - En el calendario, las repeticiones (guardadas o «previstas») se ven solo si caen en los próximos 45 días; las de más allá no se muestran. Así se conserva lo que exige `t_tareas_agenda` (ver las próximas veces cercanas).
  - El resto queda en «🔁 Más adelante», plegado. No se borra nada.

### Nuevo
- **Lugares separados de Personas (`lugares4.js`).**
  - La ficha de un lugar vuelve a «← Lugares». Tiene «＋ Nota en este lugar», «🗺️ Abrir en el mapa» y «🔀 Fusionar…».
  - La lista de Lugares avisa de los que parecen el mismo, por nombre o por estar a menos de 150 m.
  - **Fusionar:** eliges qué nombre y qué ubicación se quedan. El otro nombre pasa a `alias`, que ya existía. Pasan al que se queda: el campo `lugar` de notas, salud y hogar, y las relaciones. El absorbido va a `eliminados`, y «Deshacer» lo revierte todo.
- **Clic derecho o mantener presionado sobre un día (Semana y Mes), sin botones nuevos.**
  - En el calendario de un módulo se crea directo lo de ese módulo; en la Agenda se pregunta qué crear.
  - En Viajes se crea una actividad del plan del viaje que cubre ese día.
  - El «＋» de cada calendario usa la misma lógica (`calNuevo`).
- **«↪ Mover a…» (`mover.js`).** Pasa registros entre Nota/Evento, Salud, Hogar y Actividad de viaje.
  - Lo común pasa tal cual. Lo que el destino no tiene se escribe como bloque «Datos de …» en el texto.
  - Las relaciones siguen al registro.
  - El original va a la papelera cuando su módulo la tiene (notas y salud), con «Deshacer». Hogar no tiene papelera, así que solo queda el «Deshacer».
  - En Viajes, si hay texto o adjuntos, el original se conserva.
  - Dónde está: en el menú de clic derecho de cada elemento, en «⋯ Más opciones» del editor de notas y como botón «↪» en Salud y Hogar.
  - Las notas privadas no se mueven.
- **Etiquetas.** En Contexto del editor de notas hay una fila «🏷️ Etiquetas» que pone o quita `#tema` en el texto, no en el título. El calendario familiar reconoce `#familia` y `#[Familia]`, y su «＋» la pone en la descripción.

### Pruebas
- **Nuevas, a 1280 y 412 px, todas TODO OK:**
  - `t_editor_filas_visibles.py`: falla sin el arreglo y pasa con él.
  - `t_repeticiones_futuras.py`
  - `t_mover_lugares_menu.py`
- **Suite completa (116 pruebas):** 113 dieron TODO OK.
  - t_tareas_agenda falló con la primera versión de la regla, que ocultaba también las próximas veces cercanas. Se ajustó el código, no la prueba, con el horizonte de 45 días, y sola dio TODO OK.
  - t_quieto es intermitente con dos tandas a la vez; sola dio TODO OK.
  - t_puerta no se pudo ejecutar porque faltaba la variable `MEMPHIS_PUERTA` en la sesión. No se tocó la puerta.
  - Tras el último ajuste se repitieron, todas con TODO OK: t_supercalendario, t_mover_lugares_menu, t_hogar_fam_salud, t_editor_filas_visibles, t_lateral_comun, t_repeticiones_futuras, t_hogagenda y t_quieto.
- **Publicado (cal2):** con autorización del propietario. main 78a6cef; respaldo en `respaldo/memphis-claude-cal2`.

## 2027.01.01-dup1 — Finanzas reagrupada, una acción principal y duplicados/triplicados al importar
- **Sin campos nuevos ni cambios al modelo de datos.** Lo único guardado aparte va en el navegador (`localStorage` `memphisDupNoSon`): los grupos que marcas «Mantener ambos».
- **Pestañas (`fin-pestanas.js`).** Se ven Inicio · Movimientos · Por revisar · 🔁 Recurrentes · Análisis · Datos.
  - Vencimientos, Deudas, Gráficos y Reglas siguen existiendo; se abren desde una barra segmentada dentro de su grupo:
    - Movimientos → Todos / Recurrentes / Vencimientos / Deudas
    - Análisis → Resumen / Gráficos
    - Datos → Datos y respaldo / Reglas
  - Los botones originales siguen en el DOM, ocultos y con los mismos `data-t`, y solo se movió el orden. Así, todo el código que usa `TAB="venc"` etc. sigue igual.
  - **Diferencia con el pedido:** pedía 5 pestañas, pero Recurrentes sigue visible como sexta. Es un pedido anterior protegido por `t_fin.py`, que no se debilitó; también está dentro de Movimientos.
- **Acción principal.** «+ Movimiento» es la acción principal (clase `p`) y «📥 Importar» queda como secundaria. En el computador ya no se repiten dentro de Movimientos (`#mov5Acc` se oculta si la barra superior los muestra); en el celular siguen a la vista.
- **Duplicados (`dedup.js` y el cambio en `previsualizar` de `app.js`).**
  - **Detector:**
    - Compara monto dentro de la tolerancia de Ajustes, misma dirección (entrada/salida), ventana de la cuenta (banco, tarjeta; SMS ±1 día) y comercio normalizado (sin tildes, sin palabras como compra/pago/PSE ni nombres de bancos).
    - Niveles: **Exacta**, **Probable** (o «dudosa», que por defecto no se une) y **Recurrente**, que se anota como nuevo.
    - Se une como máximo un movimiento por origen (manual / SMS / extracto), así no se encadenan dos compras reales iguales.
    - Dos filas de extracto solo son el mismo cobro si coinciden en día, monto y comercio normalizado.
  - **Ventana de importación:** chips de origen, insignia de nivel y «triplicado». Cada fila ofrece 🔗 Fusionar / ➕ Mantener ambos / 🗑 Descartar. Los repetidos dentro del mismo lote se marcan; si son dos SMS, quedan desmarcados.
  - **Al fusionar** se queda el de mayor prioridad (extracto > SMS > manual) y toma de los demás concepto, categoría, nota, hora, adjuntos y relaciones. Los demás van a la papelera. «Deshacer» de la importación lo revierte todo.
  - **Por revisar:** nueva sección «Posibles duplicados ya anotados», con Fusionar / Mantener ambos / Descartar repetidos y «Deshacer».
- **No hecho (requiere aprobación):** una cola «Por revisar» guardada para importaciones pendientes. Hoy la revisión ocurre en la ventana de importación, antes de confirmar; guardarla sería un dato nuevo.
- **Prueba nueva:** `t_dedup.py`, con los casos (a) reimportar el mismo CSV, (b) triplicado de «Plan complementario» (y SMS que llega después del extracto), (c) recurrentes legítimos, dos compras iguales del extracto, SMS repetido en el lote, Por revisar y las pestañas. TODO OK a 1280 y 412 px. t_sms_concilia, t_fin, t_lateral_comun, t_vista y t_agenda_geografica también dieron TODO OK.
- **Añadido en la misma versión (aprobado: «haz todo lo que no rompa el programa ni choque con las reglas»):**
  - **Barra segmentada:** sus botones llevan también `data-t`, así el código que busca `[data-t="venc"]` visible sigue funcionando.
  - **Enlaces viejos:** `#graficos`, `#recurrentes`, `#vencimientos`, `#deudas`, `#reglas` (y `#movimientos`, `#revisar`, `#analisis`, `#datos`) abren su vista.
  - **`atajos.js`:**
    - Comandos `/pago`, `/gasto`, `/nota`, `/evento`, `/tarea`, `/salud`, `/libro` y `/persona <nombre> <nota>` en la entrada rápida. Reusan el intérprete de siempre: solo fijan el tipo y quitan el comando.
    - Hora en un toque en los editores: 08:00, 12:30, 18:00, +1 h y duración 30/60 min, en 24 h. Reconoce los campos de texto `data-fx24`.
    - Aviso de choques de horario o día muy cargado en Día, Semana y Mes, sin ocultar nada.
    - «Lo pagué» en vencimientos que no son garantías: crea el movimiento, lo liga con el `movId` que ya existía y, si el pago ya estaba anotado (p. ej. llegó por SMS), pregunta si usar ese en vez de duplicar.
    - La barra de módulos del celular centra el módulo activo y difumina el borde cuando hay más. La máscara usa negro/transparente, que no es un color visible.
    - Foco visible y áreas táctiles de 44 px en pantallas táctiles.
  - **Ya existían y no se tocaron:**
    - Cifrado PBKDF2 + AES-GCM.
    - Bloqueo de privadas validado en JavaScript, que ya muestra «🔒 Privada» con solo la hora.
  - **No hecho, por chocar con AGENTS.md o requerir aprobación:**
    - `mergedSources`, `schemaVersion`, cola guardada, «enlaces» de Agenda con campos nuevos.
    - Cambios al cifrado o a los respaldos.
    - Reescritura de la arquitectura.
  - **Prueba nueva:** `t_atajos.py`, TODO OK a 1280 y 412 px. `t_menus` falló en la primera suite porque busca `[data-t="venc"]` visible; se corrigió en el código y no en la prueba, y da TODO OK.
- **Suite completa (118 pruebas):** 117 TODO OK. t_puerta no se ejecutó (falta `MEMPHIS_PUERTA` en la sesión). t_temas y t_ubicaciones fallaron una vez al no poder conectarse al servidor de pruebas tras un reinicio de la sesión; al repetirlas dieron TODO OK.
- **Ayuda siempre a mano y al día (`ayuda.js`)**, pedida al aprobar la publicación.
  - Amplía la ayuda de siempre (`verTodosAtajos` de barra3.js) y se arma en vivo cada vez que se abre, leyendo: comandos «/», teclas, calendarios, plantillas de seguimiento, grupos de Finanzas y las pestañas reales de cada módulo.
  - Trae buscador, «🆕 Novedades» y un registro `AYUDA_EXTRA` para documentar lo que se añada.
  - Se abre con «?», con «⋯ › ❓ Ayuda, atajos y funciones», con el ＋ del celular o escribiendo «/ayuda». Con un editor abierto se muestra encima.
  - **Prueba nueva:** `t_ayuda.py`, TODO OK a 1280 y 412 px. También dieron TODO OK las pruebas cercanas: t_atajos, t_captura_rapida, t_coh, t_iconos, t_iqa, t_teclado, t_quien, t_recordatorio_inicio, t_seleccion, t_sugerir, t_temas, t_lugar_buscar, t_dedup y t_vista.
- **Publicado (dup1):** con autorización del propietario. main dad58c3; respaldo en `respaldo/memphis-claude-dup1`.

## 2027.01.02-etq1 — Campo «etiquetas» (propuesta aprobada por el propietario, que confirmó que sus dispositivos tienen la versión actual)
- **⚠️ Datos — toca el modelo de datos.** Campo nuevo `etiquetas` en Salud, Hogar (incluye tareas) y Movimientos, con el mismo formato que ya usaban Diario y Biblioteca: lista de textos sin «#», máx. 30 de 60 caracteres, sin repetidas y sin caracteres de control ni `< >`.
  - Normalizadores: `normEtiquetas` en `app.js` (usado en `migrar` para `mov`), `migrarSalud` y `extrasHo`.
  - Solo se escribe si hay etiquetas: los registros de siempre quedan idénticos. No hay migración.
- **⚠️ Sincronización — cambio en huellas de fusión.** `huella` (mov), `huellaD` y `huellaS` incluyen las etiquetas solo cuando las hay, para que un cambio solo de etiquetas llegue a los otros dispositivos. Sin etiquetas, la huella es la de siempre. No se tocaron las huellas SHA-256 de archivos, el cifrado ni los respaldos. `huellaHo` ya incluía `editado`.
- **Compatibilidad.** Las versiones con `compat.js` (desde el 23 de diciembre) conservan el campo sin mostrarlo. Lo comprueba `t_etiquetas_compat.py` contra `origin/main` (dad58c3): ida y vuelta en salud, hogar, mov y diario. Las versiones anteriores a compat.js lo borrarían; por eso se confirmó antes que los dispositivos estuvieran actualizados.
- **Privacidad.** Las notas privadas no usan el campo: la fila avisa y ofrece poner la etiqueta en el texto, que queda sellado. Las etiquetas no se agregan a lo compartido con la pareja; la IA sigue siendo solo a pedido.
- **Interfaz (`mover.js`).**
  - La fila «🏷️ Etiquetas» usa el editor de chips de la Biblioteca (`editorEtq`: ✕, sugerencias, corregir) en notas/eventos, Salud, Hogar/tareas y Movimientos, con botones rápidos #familia/#trabajo/#hogar/#personal.
  - Las #etiquetas del texto se ven; quitarlas las borra del texto.
  - Se aplican al guardar (también en registros nuevos) y cancelar no cambia nada.
  - «Mover a…» conserva las etiquetas.
  - Sugerencias con las etiquetas usadas en todos los módulos.
- **Búsqueda.** 🔎 Buscar encuentra por etiqueta. La búsqueda de Movimientos acepta `#etiqueta`. El calendario familiar reconoce «familia» del campo. La ayuda se actualizó y tiene entrada en Novedades.
- **Pruebas.**
  - Nuevas: `t_etiquetas_campo.py` (1280 y 412 px) y `t_etiquetas_compat.py`, todas TODO OK.
  - `t_compat.py` y `t_compat_versiones.py` (con `--referencia origin/main` y con la referencia por defecto) dieron TODO OK. La primera pasada contra origin/main falló porque movimientos sin etiquetas recibían la clave vacía; se corrigió para no escribirla.
  - `t_mover_lugares_menu.py`: su parte de etiquetas se actualizó al comportamiento aprobado (ya no se escriben en el texto); sigue comprobando que nunca van al título y que quitarlas no toca lo escrito.
- **Suite completa (121 pruebas):** 120 TODO OK; t_puerta no se ejecutó (falta `MEMPHIS_PUERTA` en la sesión).
- **Publicado (etq1):** con autorización del propietario. main 986fdc6; respaldo en `respaldo/memphis-claude-etq1`.

## 2027.01.02-etq2 — Administrar etiquetas de todos los módulos y Biblioteca con más órdenes y filtros
- **Sin campos nuevos.** En el navegador (`localStorage`) se guardan el orden elegido (`memphisEtqOrden`) y los pares marcados «No son» (`memphisEtqNoSon`).
- **Administrador de etiquetas (`etiquetas.js`, Biblioteca › 🏷️ Etiquetas; también «· administrar» junto a la fila de etiquetas de cada editor):**
  - Cuenta las etiquetas de Biblioteca, notas (campo y #temas del texto), Salud, Hogar y Movimientos, con el conteo por módulo. Antes solo contaba la Biblioteca.
  - Orden A → Z por defecto, Z → A, más usadas o menos usadas.
  - «🔎 Parecen la misma»: mismo nombre sin espacios ni signos, singular/plural o 1–2 letras de diferencia, con unir hacia cualquiera de las dos o «No son».
  - Marcar varias y «🔗 Unir en una…» con un solo «Deshacer».
  - ✏️ renombrar y 🗑 quitar ahora actúan también en el campo `etiquetas` de notas, Salud, Hogar y Movimientos (y en los #temas de `texto`/`nota`). No tocan las notas privadas. El «Deshacer» incluye Salud, Hogar y Movimientos.
- **Biblioteca (`biblio-orden.js`):**
  - Nuevos órdenes: Editado, Tamaño de archivos, Nº de archivos, Páginas, Vence, Revista/editorial y Largo del texto. Al usarlos, cada fila muestra el dato.
  - Botón ↕ para invertir cualquier orden (A→Z / Z→A).
  - «Más filtros…»: con/sin archivos, PDF, imágenes, audio/video, enlace, sin etiquetas, sin libreta, fijados, con vencimiento, vencidos, grandes (> 5 MB), con DOI, sin leer, notas largas.
- **Ayuda:** dos secciones nuevas y una entrada en Novedades.
- **Prueba nueva:** `t_etiquetas_adm_biblio.py`, TODO OK a 1280 y 412 px.
- **Suite completa (122 pruebas):** 121 TODO OK; t_puerta no se ejecutó (falta `MEMPHIS_PUERTA` en la sesión).
- **Publicado (etq2):** con autorización del propietario. main 1f2bf27; respaldo en `respaldo/memphis-claude-etq2`.
