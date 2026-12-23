# Propuesta estructural: conservar campos desconocidos y avisar de datos más nuevos

Estado: **aprobada por el propietario (opción A, 2026-12-23)**, pendiente de integrar a `main`. Rama `datos/compatibilidad`. Autor: Claude. Sigue el formato de COMPATIBILIDAD.md (rama `rediseno-ui-ux`).

## Problema
Cada versión reconstruye los registros por lista permitida (`migrar`, `migrarDiario`, `migrarSalud`, `migrarBiblio`, `migrarVinculos`, `MIGRAR_EXTRA`). Un cliente anterior borra al cargar los campos que añadió uno más nuevo, y los pierde definitivamente al guardar o sincronizar. Además, `migrar` escribe `formato=FORMATO` aunque el archivo traiga uno mayor, sin avisar.

## Diseño (`compat.js`, cargado justo después de `app.js`)
| Aspecto | Decisión |
| --- | --- |
| Colecciones | Toda lista de primer nivel de `S` cuyos elementos sean objetos con `id` (salvo `papelera` y `papelera2`, que tienen su propio camino) |
| Qué se conserva | Solo los campos que el normalizador **no leyó** para ese registro (se registran con un `Proxy` durante `migrar`). Un campo conocido, aunque su valor sea inválido y se descarte, **nunca** se devuelve |
| Limpieza | Texto (máx. 20.000 caracteres), números finitos, sí/no, null, listas (máx. 200) y objetos simples (máx. 50 claves), profundidad máx. 4; claves `^[A-Za-z_$][\w$-]{0,40}$` sin `__proto__`, `constructor`, `prototype`; máx. 20 KB de extras por registro |
| Render | Ningún módulo muestra campos que no conoce; la prueba `no_render` lo comprueba en el DOM |
| Si el normalizador copia todo (`ownKeys`) | No se interviene: ese registro ya conserva todo |
| Si algo falla | Se carga sin conservar (comportamiento anterior) y se registra en la consola |
| Huella y fusión | Las huellas siguen con los campos conocidos: un cliente viejo no propaga cambios de un campo que no entiende, pero tampoco lo borra |
| Exportación y privacidad | `datosSync()` no cambia (lista explícita). Lo conservado viaja solo dentro del archivo cifrado |
| Adjuntos y relaciones | Sin cambios (`normA`, `vinculos`) |
| Versión | Nuevo campo de primer nivel `compatVer` (entero, hoy 1). Si un archivo trae `formato>FORMATO` o `compatVer` mayor, se avisa, se marca en 🩺 Estado y **no se sincroniza con Dropbox** hasta actualizar; lo local sigue guardándose |
| Migración | Ninguna. Ida y vuelta probadas con `t_compat_versiones.py` contra `4eb7b61` |
| Clientes antiguos | Los que no tienen `compat.js` siguen borrando campos nuevos: por eso no se deben añadir campos nuevos hasta que todos los equipos tengan esta versión |
| Recuperación | Revertir el commit quita la capa; los datos no cambian de formato |

## Corrección incluida
`normHo` (hogar.js) convertía «Sin aviso» (`avisoMin=-1`) en «A la hora» (0) al volver a normalizar. Ahora un valor negativo se conserva como -1.

## Pruebas
- `pruebas/t_compat.py`: conservación, limpieza, datos existentes idénticos a la versión anterior, edición de movimientos y notas, aviso de versión y bloqueo de sincronización.
- `pruebas/t_compat_versiones.py` (de ChatGPT, ajustada a la opción A sin quitar comprobaciones): ida y vuelta en 15 colecciones y Cursos, rechazo de hora/URL/MIME inválidos, fusión, `no_render` y aviso de Hogar estable. El fallo de Hogar en la referencia `4eb7b61` se informa como CONOCIDO (preexistente) y es bloqueante en la rama.
