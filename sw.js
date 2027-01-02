// Service worker: solo guarda en caché los archivos de la app (código), nunca datos.
// Estrategia «caché primero» (abre al instante y sin internet): cada versión publicada tiene su propia caché completa;
// el navegador revisa sw.js al abrir y, si hay versión nueva, la descarga entera en segundo plano y la app avisa/recarga.
const CACHE = "memphis-v2027.01.02-etq2";
const FILES = ["./", "index.html", "app.js","compat.js", "diario.js", "personas.js", "salud.js", "compartir.js", "vinculos.js","relaciones.js", "biblio.js", "extras.js", "captura.js", "buzon.js", "recordar.js", "calext.js", "mejoras.js", "privadas.js", "cursos.js", "correo.js", "proyectos.js", "inicio.js", "perfiles.js", "biblio2.js", "soltar.js", "importar.js", "buscar.js", "previa.js", "avisos.js", "ocr.js", "respaldo.js", "dispositivos.js", "salud2.js", "pareja.js", "marcas.js", "escritura.js", "contexto.js", "enlaces.js", "etiquetas.js", "diarium.js", "importar2.js", "recuerdos.js", "catalogo.js", "correo2.js", "hitos.js", "meds.js", "grupos.js", "biblio3.js","biblio4.js", "hogar.js", "espacios.js", "casa.js", "notarapida.js", "captura-rapida.js", "audiorapido.js", "suscripciones.js", "avisosbanco.js", "mejoras2.js", "huella.js", "recibo.js", "historial.js", "salud3.js", "salud4.js", "ligar2.js", "rec2.js", "archivos2.js", "familia2.js", "borrar2.js", "divisas.js", "perfiles2.js", "casafin.js","bodega.js","bodega-ui.js", "ui3.js", "mejoras3.js", "barra3.js", "cabecera3.js", "lugares3.js", "ui4.js","iconos/lucide.js","iconos/tabler.js","iconos/phosphor.js","iconos/hero.js","iconos/iconoir.js","iconos.js", "quien4.js", "arreglos4.js", "personas4.js", "fin4.js", "fin5.js", "fin6.js", "fin7.js",  "libretas.js", "notif.js","transcribir.js","ia.js","whatsapp.js","revision.js","semantica.js","repetir.js","geo2.js","viajes.js","viajes2.js","viajes3.js","viajes4.js","fotos5.js","hogar6.js","estado2.js","formularios-ui.js","formularios-mapas.js","formularios-ui.css","vista-limpia.js","editor-notas.js","clima.js","discreto.js","teclado.js","fiestas.js","tinte.js","temas.js","tareas.js","sugerir.js","ajustes2.js","vista-limpia.css","tinte.css","temas.css","ajustes2.css","mesa.js","mesa.css","tareas-menu.js","ubicaciones.js","ubicaciones.css","calendario.js","calendario.css","lugares4.js","mover.js","dedup.js","fin-pestanas.js","atajos.js","ayuda.js","biblio-orden.js","plan.html","plan.js","vendor/leaflet/leaflet.js","vendor/leaflet/leaflet.css", "ui4.css","ui5.css", "ui3.css", "vendor/fonts/inter-latin-wght-normal.woff2", "vendor/fonts/inter-latin-ext-wght-normal.woff2", "nota.html", "nota.js", "nota.webmanifest", "ajustes.js", "menu.js", "navegar.js", "oauth.html", "oauth.js", "styles.css", "gastos.html", "gastos.js", "gastos.webmanifest", "vendor/xlsx.full.min.js", "excel-worker.js", "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== "memphis-marca").map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  // «Compartir › Memphis» (Android): se guarda tal cual en este dispositivo y la app lo cifra al desbloquear
  if (e.request.method === "POST" && u.origin === location.origin && u.pathname.endsWith("/compartir")) {
    e.respondWith((async () => {
      try {
        const f = await e.request.formData();
        const item = { de: "compartir", titulo: String(f.get("title") || "").slice(0, 300), texto: String(f.get("text") || "").slice(0, 20000), url: String(f.get("url") || "").slice(0, 2000), files: [], t: Date.now() };
        for (const x of f.getAll("files")) if (x && x.size && x.size <= 25 * 1048576) item.files.push({ name: x.name, type: x.type, blob: x });
        await new Promise((ok, ko) => { const r = indexedDB.open("finanzasMemphis", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv");
          r.onsuccess = () => { const db = r.result, tx = db.transaction("kv", "readwrite"), st = tx.objectStore("kv"), g = st.get("capPend");
            g.onsuccess = () => { const L = Array.isArray(g.result) ? g.result : []; L.push(item); st.put(L.slice(-100), "capPend") }; tx.oncomplete = ok; tx.onerror = () => ko(tx.error) }; r.onerror = () => ko(r.error) });
      } catch (err) {}
      return Response.redirect(new URL("./?compartido=1", self.registration.scope).href, 303);
    })());
    return;
  }
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // Nombre libre de la app: arma el manifiesto con el nombre e ícono elegidos (caché «memphis-marca», solo este dispositivo)
  if (u.pathname.endsWith("/marca.webmanifest")) {
    e.respondWith((async () => {
      let base = null;
      try { base = await (await caches.match(new URL("manifest.webmanifest", self.registration.scope).href) || await fetch(new URL("manifest.webmanifest", self.registration.scope).href)).clone().json(); } catch (err) {}
      if (!base) return fetch(e.request);
      try {
        const r = await (await caches.open("memphis-marca")).match("marca"), m = r ? await r.json() : null;
        if (m && typeof m.nombre === "string" && m.nombre.trim()) {
          const n = m.nombre.trim().slice(0, 30), k = /^[a-z]{2,12}$/.test(m.icono || "") ? m.icono : "clasico";
          base.name = n; base.short_name = n.slice(0, 12);
          if (k !== "clasico") base.icons = [["192", ""], ["512", ""], ["192", "maskable"], ["512", "maskable"]].map(([s, p]) => Object.assign({ src: `icons/v/${k}${p ? "-mask" : ""}-${s}.png`, sizes: `${s}x${s}`, type: "image/png" }, p ? { purpose: p } : {}));
        }
      } catch (err) {}
      return new Response(JSON.stringify(base), { headers: { "Content-Type": "application/manifest+json" } });
    })());
    return;
  }
  // La clave de caché nunca lleva parámetros (?code=… del regreso de Dropbox no se guarda)
  const clave = u.origin + u.pathname;
  const raiz = u.pathname.endsWith("/") || u.pathname.endsWith("/index.html");
  const clave2 = raiz ? new URL("index.html", self.registration.scope).href : clave;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const enCache = await c.match(clave2);
    if (enCache) return enCache;
    try { const r = await fetch(e.request, { cache: "no-cache" }); if (r.ok && !u.search) c.put(clave, r.clone()); return r; }
    catch (err) { return (await caches.match(clave2)) || (e.request.mode === "navigate" ? await c.match(new URL("index.html", self.registration.scope).href) : null) || Response.error(); }
  })());
});
// ---------------------------------------------------------------- 🔔 notificaciones de Memphis (llegan cifradas desde tu intermediario de Cloudflare)
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {} } catch (err) { d = { txt: e.data ? e.data.text() : "" } }
  const txt = String(d.txt || "Tienes un aviso en Memphis"), L = txt.split("\n"), tarea = !!d.tarea;
  const titulo = (L[0] || "Memphis").slice(0, 120), cuerpo = L.slice(1).join("\n").trim().slice(0, 600) || (tarea ? "Tarea de tus notas" : "");
  e.waitUntil(self.registration.showNotification(titulo, { body: cuerpo, tag: d.base || d.id || "memphis", renotify: true, icon: "icons/icon-192.png", badge: "icons/icon-192.png", timestamp: d.t || Date.now(), requireInteraction: tarea,
    data: d, actions: d.id && d.id !== "prueba" && d.tok ? (tarea ? [{ action: "hecha", title: "✓ Hecha" }, { action: "posponer", title: "Posponer 1 h" }] : [{ action: "posponer", title: "Posponer 1 h" }]) : [] }));
});
self.addEventListener("notificationclick", e => {
  const n = e.notification, d = n.data || {}; n.close();
  if ((e.action === "hecha" || e.action === "posponer") && d.w && d.tok) {
    e.waitUntil(fetch(d.w + "/avisos/accion", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat: d.chat, id: d.id, base: d.base || d.id, acc: e.action, min: 60, tok: d.tok }) })
      .then(r => { if (!r.ok) throw 0; return self.clients.matchAll({ type: "window" }).then(cs => cs.forEach(c => c.postMessage({ memphisAccion: true }))) })
      .catch(() => self.registration.showNotification("No pude registrar la acción", { body: "Sin conexión con tu intermediario. Ábrelo en Memphis.", tag: "err-" + (d.base || d.id), icon: "icons/icon-192.png" })));
    return;
  }
  const destino = new URL(d.tarea ? "./?ir=tareas" : "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => { const c = cs.find(x => x.url.startsWith(self.registration.scope)); if (c) { c.postMessage({ memphisIr: d.tarea ? "tareas" : "" }); return c.focus() } return self.clients.openWindow(destino) }));
});
