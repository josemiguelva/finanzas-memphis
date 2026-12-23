# Cambios de Claude — rama datos/compatibilidad

- `compat.js` (nuevo, después de `app.js`; también en `index.html` y `sw.js`): conserva campos desconocidos limpios y avisa de datos más nuevos. Detalle en PROPUESTA-compatibilidad.md. **Toca el modelo de carga de datos** (aprobado por el propietario, opción A).
- `hogar.js`: «Sin aviso» (-1) ya no se convierte en 0 al recargar. **Cambio funcional** aprobado por el propietario.
- `pruebas/t_compat.py` (nuevo) y `pruebas/t_compat_versiones.py` (traído de `rediseno-ui-ux`, ajustado a la opción A sin quitar comprobaciones).
- AGENTS.md: sección 3 actualizada con el nuevo mecanismo.
- Pruebas ejecutadas de verdad en este entorno: `t_compat.py` (todo OK), `t_compat_versiones.py` (todo OK en la rama; Hogar en la referencia informado como conocido), suite completa de `pruebas/` antes del arreglo de Hogar (todo OK salvo `t_hogmenu.py`, que ya fallaba en `main`).
- No se tocó cifrado, sincronización (salvo no sincronizar con datos más nuevos), papelera, historial ni compartición.
