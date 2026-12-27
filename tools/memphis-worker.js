// =====================================================================================================
// Intermediario de Memphis para Cloudflare Workers (gratis). Pegar tal cual en el editor del Worker.
// Versión 13 (títulos de audios con IA y transcripción con Deepgram Nova-3, con Whisper de respaldo; planes compartidos con enlace cifrado: ver y proponer gastos; enlaces cortos de mapas; búsqueda por significado; leer recibos con IA; sacar tareas de una nota y resumir con IA; transcribir notas de voz con Whisper de Cloudflare; notificaciones de Memphis en el teléfono con botones «Hecha» y «Posponer 1 h»; selector de archivos de Dropbox y Google Drive; vista previa de X, Instagram, Facebook, Threads y TikTok; una lista de avisos por persona: varios perfiles, cada uno con su chat de Telegram). Solo trabaja para tu Memphis y exige la cabecera X-Memphis-Clave = variable secreta MEMPHIS_CLAVE.
//   GET  /ics?u=<dirección secreta iCal>   → trae tu calendario (Google, Outlook o iCloud)
//   GET  /tg/<ruta del archivo>            → trae un adjunto de tu bot de Telegram
//   GET  /meta?u=<enlace>                  → título, descripción e imagen de una página (vista previa)
//   GET  /img?u=<imagen>                   → trae la imagen de la vista previa (solo imágenes, máx. 6 MB)
//   POST /avisos                           → guarda tu lista de recordatorios (necesita el espacio KV «AVISOS»)
//   POST /avisos/prueba                    → manda ya un mensaje de prueba a tu Telegram
//   GET  /avisos/vapid                     → llave pública para las notificaciones (la privada se crea aquí y nunca sale de tu KV)
//   POST /avisos/push                      → registra (o quita) un dispositivo para recibir notificaciones de Memphis
//   POST /avisos/accion                    → botón «Hecha» / «Posponer 1 h» de una notificación (firmado; sin la clave)
//   GET  /avisos/acciones · POST /avisos/acciones/ok → Memphis recoge las tareas marcadas desde la notificación
//   POST /ia {tarea:"extraer"|"resumir"|"recibo"|"vectores", texto|imagen|textos} → saca tareas/eventos/gastos de un texto o lo resume (Workers AI). No se guarda.
//   GET  /geo/resolver?u=<enlace corto de mapas> → enlace largo y coordenadas
//   POST /transcribir?lang=es[&modelo=nova3] → convierte una nota de voz en texto (Whisper, o Deepgram Nova-3 con modelo=nova3, de Workers AI; necesita la vinculación «AI»). El audio no se guarda.
//   GET  /comp/<id>                        → (público) el plan compartido, CIFRADO: la llave va en el enlace y nunca llega aquí
//   POST /comp/<id>/aporte                 → (público) una propuesta cifrada de alguien con el enlace (solo si lo permitiste; máx. 50 pendientes)
//   POST /comp/<id>/publicar · /comp/<id>/borrar · GET /comp/<id>/aportes · POST /comp/<id>/aportes/ok → solo tu Memphis (con la clave)
//   (programado cada 5 minutos)            → envía por Telegram y/o como notificación los recordatorios que ya tocan
// No registra el contenido. Los recordatorios quedan en TU espacio KV de Cloudflare hasta que pasan.
// =====================================================================================================
const ORIGEN = "https://josemiguelva.github.io";
const HOSTS_ICS = ["calendar.google.com", "outlook.office365.com", "outlook.live.com", "p01-caldav.icloud.com"];
const UA = "Mozilla/5.0 (compatible; MemphisPreview/2.0; vista previa personal de enlaces)";
const cors = { "Access-Control-Allow-Origin": ORIGEN, "Access-Control-Allow-Headers": "X-Memphis-Clave, X-Memphis-Bot, Content-Type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Max-Age": "86400", "Vary": "Origin" };
const no = (s, t) => new Response(t, { status: s, headers: { ...cors, "Content-Type": "text/plain; charset=utf-8" } });
const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const igual = (a, b) => { if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0 };
const RE_BOT = /^\d{5,15}:[\w-]{30,60}$/, RE_CHAT = /^-?\d{1,20}$/;
function hostPrivado(h) { h = h.toLowerCase(); return h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || /^\[|^\d+\.\d+\.\d+\.\d+$/.test(h) && (/^(10|127|0)\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h) || h.startsWith("[")) }
function urlPublica(v) { let d; try { d = new URL(v || "") } catch (e) { return null } if (!/^https?:$/.test(d.protocol) || hostPrivado(d.hostname)) return null; return d }
const ent = s => String(s || "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16))).replace(/\s+/g, " ").trim();
async function leerCabeza(r, max) { const rd = r.body.getReader(), dec = new TextDecoder(); let t = ""; while (t.length < max) { const { done, value } = await rd.read(); if (done) break; t += dec.decode(value, { stream: true }); if (/<\/head>/i.test(t)) break } try { rd.cancel() } catch (e) { } return t }
const UA_FB = "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)", UA_TW = "Twitterbot/1.0";
const pocoUtil = o => !o || o.error || !o.titulo || /^(instagram|facebook|x|threads|tiktok|log ?in|iniciar sesi[oó]n|inicia sesi[oó]n|login|sign up)\b/i.test(o.titulo.trim()) && !o.desc;
async function pagina(d, ua) {
  const h = d.hostname.replace(/^www\.|^m\./, "");
  const r = await fetch(d.href, { headers: { "User-Agent": ua, "Accept": "text/html,application/xhtml+xml", "Accept-Language": "es,en;q=0.8" }, redirect: "follow" });
  if (!r.ok) return { url: d.href, error: "La página respondió " + r.status };
  if (!/html/i.test(r.headers.get("Content-Type") || "")) return { url: r.url, titulo: "", desc: "", imagen: "", sitio: h, tipo: r.headers.get("Content-Type") || "" };
  const t = await leerCabeza(r, 700000), M = {};
  for (const m of t.matchAll(/<meta\s[^>]*>/gi)) { const tag = m[0], k = (tag.match(/(?:property|name|itemprop)\s*=\s*["']([^"']+)["']/i) || [])[1], v = (tag.match(/content\s*=\s*"([^"]*)"/i) || tag.match(/content\s*=\s*'([^']*)'/i) || [])[1]; if (k && v != null && !M[k.toLowerCase()]) M[k.toLowerCase()] = ent(v) }
  const tt = ent((t.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "");
  let img = M["og:image"] || M["og:image:url"] || M["twitter:image"] || M["twitter:image:src"] || "";
  try { if (img) img = new URL(img, r.url || d.href).href } catch (e) { img = "" }
  return { url: r.url || d.href, titulo: M["og:title"] || M["twitter:title"] || tt, desc: (M["og:description"] || M["twitter:description"] || M["description"] || "").slice(0, 800), imagen: img, sitio: M["og:site_name"] || h, autor: M["author"] || M["article:author"] || "", fecha: M["article:published_time"] || "" };
}
async function jsonDe(u) { const r = await fetch(u, { headers: { "User-Agent": UA, "Accept": "application/json" } }); if (!r.ok) throw new Error("" + r.status); return r.json() }
const sinEtiquetas = h => ent(String(h || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " "));
async function meta(d) {
  const h = d.hostname.replace(/^www\.|^m\.|^mobile\./, "");
  if (/(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(h)) { try { const j = await jsonDe("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(d.href)); return { url: d.href, titulo: j.title || "", desc: j.author_name ? "Canal: " + j.author_name : "", imagen: j.thumbnail_url || "", sitio: "YouTube", autor: j.author_name || "" } } catch (e) { } }
  // X / Twitter: el texto del trino, su autor y su imagen
  if (/^(x|twitter|fxtwitter|vxtwitter|fixupx)\.com$/.test(h)) {
    const id = (d.pathname.match(/\/status(?:es)?\/(\d{5,25})/) || [])[1];
    if (id) { try { const j = await jsonDe("https://api.fxtwitter.com/status/" + id), tw = j.tweet; if (tw && tw.text != null) { const a = tw.author || {}, md = tw.media || {}; return { url: d.href, titulo: (a.name ? a.name + (a.screen_name ? " (@" + a.screen_name + ")" : "") : "Publicación en X"), desc: String(tw.text || "").slice(0, 800), imagen: (md.photos && md.photos[0] && md.photos[0].url) || (md.videos && md.videos[0] && md.videos[0].thumbnail_url) || (md.mosaic && md.mosaic.formats && md.mosaic.formats.jpeg) || a.avatar_url || "", sitio: "X", autor: a.name || "", fecha: tw.created_at ? new Date(tw.created_at).toISOString() : "" } } } catch (e) { } }
    try { const j = await jsonDe("https://publish.twitter.com/oembed?omit_script=1&dnt=true&url=" + encodeURIComponent(d.href.replace(/\/\/(x|fxtwitter|vxtwitter|fixupx)\.com/, "//twitter.com"))); const txt = sinEtiquetas((String(j.html || "").match(/<p[^>]*>([\s\S]*?)<\/p>/i) || [])[1]); return { url: d.href, titulo: j.author_name ? j.author_name + " en X" : "Publicación en X", desc: txt.slice(0, 800), imagen: "", sitio: "X", autor: j.author_name || "" } } catch (e) { }
  }
  // TikTok
  if (/(^|\.)tiktok\.com$/.test(h)) { try { const j = await jsonDe("https://www.tiktok.com/oembed?url=" + encodeURIComponent(d.href)); return { url: d.href, titulo: j.author_name ? j.author_name + " en TikTok" : "TikTok", desc: String(j.title || "").slice(0, 800), imagen: j.thumbnail_url || "", sitio: "TikTok", autor: j.author_name || "" } } catch (e) { } }
  // Instagram, Facebook, Threads: muestran la vista previa a los lectores de enlaces de las redes sociales
  const red = /(^|\.)(instagram\.com|facebook\.com|fb\.watch|fb\.com|threads\.net|threads\.com)$/.test(h);
  let o = null;
  if (red) { try { o = await pagina(d, UA_FB) } catch (e) { } if (pocoUtil(o)) { try { const o2 = await pagina(d, UA_TW); if (!pocoUtil(o2)) o = o2 } catch (e) { } } }
  if (red && pocoUtil(o) && /instagram\.com$/.test(h)) { const c = (d.pathname.match(/\/(p|reel|reels|tv)\/([\w-]{5,40})/) || [])[2];
    if (c) { try { const r = await fetch(`https://www.instagram.com/p/${c}/embed/captioned/`, { headers: { "User-Agent": UA } }); if (r.ok) { const t = await r.text(), img = ent((t.match(/class="EmbeddedMediaImage"[^>]*src="([^"]+)"/) || t.match(/<img[^>]+src="([^"]+)"[^>]*class="EmbeddedMediaImage"/) || [])[1] || ""), cap = sinEtiquetas((t.match(/class="Caption"[^>]*>([\s\S]*?)<div class="CaptionComments"/) || t.match(/class="Caption"[^>]*>([\s\S]*?)<\/div>/) || [])[1] || ""), user = ent((t.match(/class="UsernameText"[^>]*>([^<]+)</) || [])[1] || "");
      if (img || cap) o = { url: d.href, titulo: user ? user + " en Instagram" : "Publicación de Instagram", desc: cap.replace(new RegExp("^" + user.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*"), "").slice(0, 800), imagen: img, sitio: "Instagram", autor: user } } } catch (e) { } } }
  if (!o || (!red && pocoUtil(o))) { try { const g = await pagina(d, UA); if (!o || !pocoUtil(g)) o = g } catch (e) { if (!o) throw e } }
  if (pocoUtil(o) && !red) { try { const o2 = await pagina(d, UA_FB); if (!pocoUtil(o2)) o = o2 } catch (e) { } }
  return o;
}
async function tg(bot, chat, texto) { const r = await fetch(`https://api.telegram.org/bot${bot}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: chat, text: texto.slice(0, 4000), disable_web_page_preview: true }) }); return r.ok }
// ---------------------------------------------------------------- notificaciones Web Push (RFC 8291 + VAPID RFC 8292), solo WebCrypto
const b64u = b => { let s = ""; const a = new Uint8Array(b); for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") };
const desB64u = t => { t = String(t).replace(/-/g, "+").replace(/_/g, "/"); while (t.length % 4) t += "="; const s = atob(t), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a };
const unir = (...L) => { const n = L.reduce((s, x) => s + x.length, 0), o = new Uint8Array(n); let p = 0; for (const x of L) { o.set(x, p); p += x.length } return o };
const txtB = t => new TextEncoder().encode(t);
async function hkdf(salt, ikm, info, n) { const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]); return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, n * 8)) }
async function llavesVapid(env) {
  let v = await env.AVISOS.get("vapid", "json"); if (v && v.priv && v.pub) return v;
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  v = { priv: await crypto.subtle.exportKey("jwk", kp.privateKey), pub: b64u(await crypto.subtle.exportKey("raw", kp.publicKey)) }; await env.AVISOS.put("vapid", JSON.stringify(v)); return v }
async function jwtVapid(v, aud) {
  const h = b64u(txtB(JSON.stringify({ typ: "JWT", alg: "ES256" }))), c = b64u(txtB(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: ORIGEN + "/finanzas-memphis/" })));
  const k = await crypto.subtle.importKey("jwk", v.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const f = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, txtB(h + "." + c)); return h + "." + c + "." + b64u(f) }
async function cifrarPush(sub, texto) {
  const ua = desB64u(sub.keys.p256dh), auth = desB64u(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]), asPub = new Uint8Array(await crypto.subtle.exportKey("raw", eph.publicKey));
  const uaK = await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const sec = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaK }, eph.privateKey, 256));
  const ikm = await hkdf(auth, sec, unir(txtB("WebPush: info\0"), ua, asPub), 32), salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, txtB("Content-Encoding: aes128gcm\0"), 16), nonce = await hkdf(salt, ikm, txtB("Content-Encoding: nonce\0"), 12);
  const k = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, k, unir(txtB(texto), new Uint8Array([2]))));
  return unir(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([asPub.length]), asPub, ct) }
async function enviarPush(env, sub, datos) {
  const v = await llavesVapid(env), aud = new URL(sub.endpoint).origin, jwt = await jwtVapid(v, aud);
  const r = await fetch(sub.endpoint, { method: "POST", headers: { "Authorization": `vapid t=${jwt}, k=${v.pub}`, "TTL": "21600", "Urgency": "high", "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream" }, body: await cifrarPush(sub, JSON.stringify(datos)) });
  return r.status }
async function firma(env, t) { const k = await crypto.subtle.importKey("raw", txtB(env.MEMPHIS_CLAVE || ""), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return b64u(await crypto.subtle.sign("HMAC", k, txtB(t))).slice(0, 24) }
const subValida = x => x && typeof x.endpoint === "string" && /^https:\/\/[\w.-]+\//.test(x.endpoint) && x.endpoint.length < 1200 && x.keys && /^[\w-]{80,100}$/.test(String(x.keys.p256dh || "")) && /^[\w-]{16,30}$/.test(String(x.keys.auth || ""));
const tareaValida = t => t && typeof t === "object" && /^[a-z]:[\w-]{2,80}$/.test(String(t.key || "")) && Number.isInteger(+t.linea) ? { key: String(t.key), linea: +t.linea, txt: String(t.txt || "").slice(0, 300) } : undefined;
const claveCfg = chat => "cfg:" + String(chat);
async function leerCfg(env, chat) { let c = await env.AVISOS.get(claveCfg(chat), "json"); if (!c) { const v = await env.AVISOS.get("cfg", "json"); if (v && String(v.chat) === String(chat)) c = v } return c }
async function enviarDe(env, k) {
  const c = await env.AVISOS.get(k, "json"); if (!c || !c.bot || !c.chat || !Array.isArray(c.lista)) return 0;
  const ahora = Date.now(), env6 = new Set(c.enviados || []); let n = 0, cambio = false; c.extra = (c.extra || []).filter(a => a.t > ahora - 6 * 3600e3); c.push = c.push || [];
  for (const a of [...c.lista, ...c.extra]) { if (a.t > ahora || a.t < ahora - 6 * 3600e3 || env6.has(a.id)) continue; let ok = false;
    if (c.tg !== false && await tg(c.bot, c.chat, a.txt)) ok = true;
    if (c.push.length) { const tok = await firma(env, c.chat + "|" + a.id), datos = { id: a.id, base: a.base || a.id, txt: a.txt, t: a.t, tarea: a.tarea, chat: c.chat, tok, w: c.w || "" };
      for (const p of [...c.push]) { try { const st = await enviarPush(env, p, datos); if (st >= 200 && st < 300) ok = true; else if (st === 404 || st === 410) { c.push = c.push.filter(x => x.endpoint !== p.endpoint); cambio = true } } catch (e) { } } }
    if (ok) { env6.add(a.id); n++ } }
  if (n || cambio) { const vivos = new Set([...c.lista, ...c.extra].map(a => a.id)); c.enviados = [...env6].filter(id => vivos.has(id)).slice(-3000); await env.AVISOS.put(k, JSON.stringify(c)) }
  return n;
}
async function enviarPendientes(env) {
  if (!env.AVISOS) return 0;
  // latido: deja constancia (cada ~30 min) de que la revisión programada está corriendo
  const lat = +(await env.AVISOS.get("latido") || 0); if (Date.now() - lat > 30 * 60e3) await env.AVISOS.put("latido", String(Date.now()));
  let n = 0; const L = await env.AVISOS.list({ prefix: "cfg" });
  for (const k of L.keys.slice(0, 20)) n += await enviarDe(env, k.name);
  return n;
}

// ---------- 📂 Selector de archivos (Dropbox y Google Drive): página aparte, en el dominio del Worker, para que esos
// scripts de terceros nunca corran dentro de Memphis. Lo elegido (nombre y enlace) se deja 10 min en KV para que Memphis lo recoja.
const RE_TOK = /^[A-Za-z0-9_-]{20,64}$/;
const escH = s => String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function paginaPicker(u) {
  const s = u.searchParams.get("s"), t = u.searchParams.get("t") || "", ak = u.searchParams.get("ak") || "", gc = u.searchParams.get("gc") || "", gk = u.searchParams.get("gk") || "", ga = u.searchParams.get("ga") || "";
  if (!RE_TOK.test(t) || !["dropbox", "google"].includes(s) || ak && !/^[a-z0-9]{8,24}$/.test(ak) || gc && !/^[\w.-]{10,120}\.apps\.googleusercontent\.com$/.test(gc) || gk && !/^[\w-]{20,60}$/.test(gk) || ga && !/^\d{4,20}$/.test(ga)) return new Response("Solicitud no válida", { status: 400 });
  const base = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Elegir archivo</title>
<style>body{font:16px system-ui,sans-serif;margin:0;padding:24px;background:#f5f6f8;color:#222;text-align:center}button{font-size:1.1em;padding:14px 22px;border-radius:12px;border:0;background:#1f4e78;color:#fff;cursor:pointer;margin:8px}#m{margin-top:16px;color:#555}input{width:100%;max-width:520px;padding:10px;border-radius:8px;border:1px solid #ccc;font-size:1em}.s{font-size:.85em;color:#777}</style></head><body>
<h2>📂 ${s === "dropbox" ? "Dropbox" : "Google Drive"}</h2><p class="s">Elige uno o varios archivos. En Memphis se guarda solo el enlace y el nombre, nunca el archivo.</p>
<button id="b">Elegir de ${s === "dropbox" ? "Dropbox" : "Google Drive"}</button><div id="m"></div>
<details style="margin-top:22px"><summary class="s">¿No abre el selector? Pega aquí el enlace compartido</summary><p><input id="pu" placeholder="https://…"></p><button id="pb">Enviar este enlace</button></details>
<script>
const T=${JSON.stringify(t)};const msg=x=>document.getElementById("m").textContent=x;
async function enviar(L){msg("Enviando a Memphis…");const r=await fetch("/pick/"+T,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(L)});
  if(r.ok){msg("✔ Listo. Vuelve a Memphis: el enlace aparecerá en tu nota.");try{if(window.opener)window.opener.postMessage({memphisPick:T},"*")}catch(e){}setTimeout(()=>{try{window.close()}catch(e){}},1200)}else msg("No se pudo enviar ("+r.status+")")}
document.getElementById("pb").onclick=()=>{const v=document.getElementById("pu").value.trim();if(/^https:\\/\\//.test(v))enviar([{nombre:"",url:v,mime:""}])};
</script>`;
  if (s === "dropbox") return new Response(base + `<script src="https://www.dropbox.com/static/api/2/dropins.js" id="dropboxjs" data-app-key="${escH(ak)}"></script>
<script>document.getElementById("b").onclick=()=>{try{Dropbox.choose({linkType:"preview",multiselect:true,folderselect:true,success:f=>enviar(f.map(x=>({nombre:x.name,url:x.link,mime:x.isDir?"carpeta":""}))),cancel:()=>msg("Cancelado")})}catch(e){msg("No se pudo abrir el selector de Dropbox: "+e.message+". Revisa que el dominio de este Worker esté en «Chooser/Saver domains» de tu app de Dropbox.")}};</script></body></html>`, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  return new Response(base + `<script src="https://accounts.google.com/gsi/client"></script><script src="https://apis.google.com/js/api.js"></script>
<script>const GC=${JSON.stringify(gc)},GK=${JSON.stringify(gk)},GA=${JSON.stringify(ga)};let tok=null;
function picker(){const v=new google.picker.DocsView().setIncludeFolders(true).setSelectFolderEnabled(true);
  new google.picker.PickerBuilder().addView(v).addView(google.picker.ViewId.RECENTLY_PICKED).enableFeature(google.picker.Feature.MULTISELECT_ENABLED).setOAuthToken(tok).setDeveloperKey(GK).setAppId(GA).setLocale("es")
   .setCallback(d=>{if(d.action===google.picker.Action.PICKED)enviar(d.docs.map(x=>({nombre:x.name,url:x.url,mime:x.mimeType||""})));else if(d.action===google.picker.Action.CANCEL)msg("Cancelado")}).build().setVisible(true)}
document.getElementById("b").onclick=()=>{if(!GC||!GK){msg("Faltan el ID de cliente o la clave de API de Google (en Memphis: Ajustes › Conexiones › Enlazar archivos).");return}
  gapi.load("picker",()=>{const c=google.accounts.oauth2.initTokenClient({client_id:GC,scope:"https://www.googleapis.com/auth/drive.file",callback:r=>{if(r.error){msg("Google no dio permiso: "+r.error);return}tok=r.access_token;picker()}});c.requestAccessToken()})};</script></body></html>`, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
// ---------- planes compartidos (todo llega y sale cifrado; este Worker no puede leerlo) ----------
const compOk = b => b && typeof b.c === "string" && typeof b.iv === "string" && /^[\w-]{12,40}$/.test(b.iv);
async function compPublico(req, env, u) {
  const m = u.pathname.match(/^\/comp\/([\w-]{20,40})(\/aporte)?$/); if (!m) return null;
  if (!env.AVISOS) return no(500, "Falta el espacio KV «AVISOS»");
  const k = "comp:" + m[1];
  if (req.method === "GET" && !m[2]) { const o = await env.AVISOS.get(k, "json"); if (!o) return no(404, "Este enlace ya no existe o el organizador dejó de compartirlo"); return json({ c: o.c, iv: o.iv, aportes: !!o.aportes, t: o.t }) }
  if (req.method === "POST" && m[2]) {
    const o = await env.AVISOS.get(k, "json"); if (!o) return no(404, "Este enlace ya no existe"); if (!o.aportes) return no(403, "Este plan es solo para ver");
    const t = await req.text(); if (t.length > 40000) return no(413, "La propuesta es demasiado grande");
    let b; try { b = JSON.parse(t) } catch (e) { return no(400, "JSON no válido") } if (!compOk(b)) return no(400, "Datos no válidos");
    const L = await env.AVISOS.list({ prefix: k + ":ap:", limit: 60 }); if (L.keys.length >= 50) return no(429, "Hay muchas propuestas pendientes; espera a que el organizador las revise");
    await env.AVISOS.put(k + ":ap:" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), JSON.stringify({ c: b.c, iv: b.iv, t: Date.now() }), { expirationTtl: 60 * 86400 });
    return json({ ok: true }) }
  return no(405, "No permitido") }
async function compPrivado(req, env, u) {
  const m = u.pathname.match(/^\/comp\/([\w-]{20,40})\/(publicar|borrar|aportes|aportes\/ok)$/); if (!m) return null;
  if (!env.AVISOS) return no(500, "Falta el espacio KV «AVISOS»");
  const k = "comp:" + m[1], acc = m[2];
  if (acc === "publicar" && req.method === "POST") { const t = await req.text(); if (t.length > 8e6) return no(413, "El plan es demasiado grande (quita fotos)");
    let b; try { b = JSON.parse(t) } catch (e) { return no(400, "JSON no válido") } if (!compOk(b)) return no(400, "Datos no válidos");
    const dias = Math.min(365, Math.max(1, +b.dias || 180)); await env.AVISOS.put(k, JSON.stringify({ c: b.c, iv: b.iv, aportes: !!b.aportes, t: Date.now() }), { expirationTtl: dias * 86400 }); return json({ ok: true, t: Date.now() }) }
  if (acc === "borrar" && req.method === "POST") { await env.AVISOS.delete(k); const L = await env.AVISOS.list({ prefix: k + ":ap:", limit: 100 }); for (const x of L.keys) await env.AVISOS.delete(x.name); return json({ ok: true }) }
  if (acc === "aportes" && req.method === "GET") { const L = await env.AVISOS.list({ prefix: k + ":ap:", limit: 60 }), out = [];
    for (const x of L.keys) { const v = await env.AVISOS.get(x.name, "json"); if (v) out.push({ id: x.name.slice(k.length + 4), c: v.c, iv: v.iv, t: v.t }) } return json({ aportes: out }) }
  if (acc === "aportes/ok" && req.method === "POST") { let b; try { b = await req.json() } catch (e) { return no(400, "JSON no válido") }
    for (const id of (Array.isArray(b.ids) ? b.ids : []).slice(0, 60)) if (/^[\w]{4,40}$/.test(String(id))) await env.AVISOS.delete(k + ":ap:" + id); return json({ ok: true }) }
  return no(405, "No permitido") }
export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    { const u0 = new URL(req.url);
      if (req.method === "GET" && u0.pathname === "/picker") return paginaPicker(u0);
      if (req.method === "POST" && u0.pathname.startsWith("/pick/")) { const t = u0.pathname.slice(6); if (!RE_TOK.test(t) || !env.AVISOS) return new Response("no", { status: 400 });
        let L; try { L = await req.json() } catch (e) { return new Response("no", { status: 400 }) }
        L = (Array.isArray(L) ? L : []).slice(0, 30).map(x => ({ nombre: String(x.nombre || "").slice(0, 200), url: String(x.url || "").slice(0, 2000), mime: String(x.mime || "").slice(0, 100) })).filter(x => /^https:\/\//.test(x.url));
        await env.AVISOS.put("pick:" + t, JSON.stringify(L), { expirationTtl: 600 }); return new Response("ok") } }
    if (!env.MEMPHIS_CLAVE || env.MEMPHIS_CLAVE.length < 20) return no(500, "Falta la variable secreta MEMPHIS_CLAVE en el Worker");
    // botones de la notificación: no llevan la clave; cada aviso trae su firma
    if (req.method === "POST" && new URL(req.url).pathname === "/avisos/accion") { if (!env.AVISOS) return no(500, "Sin KV");
      let b; try { b = await req.json() } catch (e) { return no(400, "JSON no válido") }
      const id = String(b.id || ""), base = String(b.base || id); if (!RE_CHAT.test(String(b.chat || "")) || !/^[\w-]{2,90}$/.test(id) || !/^[\w-]{2,90}$/.test(base) || !igual(String(b.tok || ""), await firma(env, b.chat + "|" + id))) return no(403, "Firma no válida");
      const k = claveCfg(b.chat), c = await env.AVISOS.get(k, "json"); if (!c) return no(404, "Sin avisos");
      const it = [...(c.lista || []), ...(c.extra || [])].find(a => a.id === id) || {}; c.extra = (c.extra || []).filter(a => a.base !== base || a.id === id);
      if (b.acc === "posponer") { const min = Math.min(24 * 60, Math.max(5, +b.min || 60)); c.extra.push({ id: base + "_p" + (Date.now() % 1e7), base, t: Date.now() + min * 60e3, txt: (it.txt || "⏰ Recordatorio").replace(/^(⏰ Pospuesto · )?/, "⏰ Pospuesto · "), tarea: it.tarea }) }
      else if (b.acc === "hecha") { c.acciones = (c.acciones || []).slice(-200); c.acciones.push({ id: base, acc: "hecha", t: Date.now(), tarea: it.tarea }) }
      else return no(400, "Acción no válida");
      await env.AVISOS.put(k, JSON.stringify(c)); return json({ ok: true }) }
    { const r = await compPublico(req, env, new URL(req.url)); if (r) return r }
    if (!igual(req.headers.get("X-Memphis-Clave") || "", env.MEMPHIS_CLAVE)) return no(403, "Clave incorrecta");
    const u = new URL(req.url);
    { const r = await compPrivado(req, env, u); if (r) return r }
    if (u.pathname === "/geo/resolver") { // enlace corto de mapas (maps.app.goo.gl, goo.gl/maps, waze) → enlace largo con coordenadas
      let url = u.searchParams.get("u") || ""; const ok = h => /(^|\.)(goo\.gl|google\.[a-z.]+|waze\.com|apple\.com)$/i.test(h);
      for (let i = 0; i < 6; i++) { let x; try { x = new URL(url) } catch (e) { return no(400, "Enlace no válido") } if (!ok(x.hostname)) return no(400, "Solo enlaces de Google Maps, Waze o Apple Maps");
        const r = await fetch(url, { redirect: "manual", headers: { "User-Agent": "Mozilla/5.0 (Memphis)" } }); const loc = r.headers.get("location"); if (r.status >= 300 && r.status < 400 && loc) { url = new URL(loc, url).toString(); continue }
        if (r.ok) { const t = (await r.text()).slice(0, 300000); const m = t.match(/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/) || t.match(/center=(-?\d{1,2}\.\d+)%2C(-?\d{1,3}\.\d+)/) || t.match(/\[null,null,(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)\]/); return json({ url, lat: m ? +m[1] : null, lon: m ? +m[2] : null }) }
        break }
      return json({ url }) }
    if (req.method === "POST" && u.pathname === "/ia") {
      if (!env.AI) return no(501, "Falta la vinculación «AI» (Workers AI) en el Worker");
      let b; try { b = await req.json() } catch (e) { return no(400, "JSON no válido") }
      const texto = String(b.texto || "").slice(0, 12000).trim(); if (!texto && b.tarea !== "recibo" && b.tarea !== "vectores") return no(400, "Texto vacío");
      const hoy = /^\d{4}-\d\d-\d\d$/.test(b.hoy || "") ? b.hoy : new Date().toISOString().slice(0, 10);
      const P = {
        extraer: `Hoy es ${hoy}. Te doy un texto en español (a menudo la transcripción de una nota de voz). Saca SOLO lo accionable o registrable: tareas por hacer, citas o eventos, gastos o pagos hechos, síntomas o asuntos de salud. Para cada uno escribe una frase corta en español, en primera persona, como la anotaría la persona, conservando EXACTAMENTE las fechas, horas, montos, lugares y nombres como se dijeron (por ejemplo «mañana a las 9», «el viernes», «25 mil»). No inventes nada que no esté en el texto, no repitas ideas y no incluyas saludos ni comentarios. Máximo 10. Responde solo JSON: {"items":[{"tipo":"tarea|evento|gasto|salud","frase":"..."}]}. Si no hay nada, {"items":[]}.`,
        titulo: `Escribe un título corto en español (de 3 a 8 palabras) para esta nota, que es la transcripción de un audio que la persona se grabó para acordarse de algo. Di lo esencial: qué hay que hacer o qué pasó (por ejemplo «Enviar correo a la coordinadora sobre notas»). Sin comillas, sin punto final, sin explicaciones: responde solo el título.`,
        resumir: `Resume en español el siguiente texto en 2 a 5 viñetas cortas (cada una empieza con «- »), con lo esencial: decisiones, datos, fechas y pendientes. No inventes. Responde solo las viñetas.` };
      if (b.tarea === "vectores") { const T = (Array.isArray(b.textos) ? b.textos : []).slice(0, 40).map(t => String(t || "").slice(0, 2500)); if (!T.length) return no(400, "Sin textos");
        try { const r = await env.AI.run("@cf/baai/bge-m3", { text: T }); return json({ v: (r && r.data) || [] }) } catch (e) { return no(502, "La IA no respondió: " + String(e && e.message || e).slice(0, 200)) } }
      if (b.tarea === "recibo") { const img = String(b.imagen || ""); if (!/^data:image\/(jpeg|png|webp);base64,/.test(img) || img.length > 6e6) return no(400, "Imagen no válida (JPG/PNG, máx. 4 MB)");
        const q = { messages: [{ role: "system", content: "Lees recibos y facturas colombianas. Responde SOLO JSON." }, { role: "user", content: `Del recibo de la imagen saca: comercio (nombre del negocio), fecha (AAAA-MM-DD; hoy es ${hoy}), total (el TOTAL pagado, número sin puntos ni símbolos; en pesos colombianos «$31.000» es 31000), moneda (COP o USD) y categoria (una de: Mercado, Restaurante, Transporte, Gasolina, Salud, Hogar, Ropa, Educación, Servicios, Entretenimiento, Otros). Si algo no se ve, déjalo vacío o 0. JSON: {"comercio":"","fecha":"","total":0,"moneda":"COP","categoria":""}` }], image: img, max_tokens: 300, temperature: 0 };
        const correr = () => env.AI.run("@cf/meta/llama-3.2-11b-vision-instruct", q);
        let r; try { r = await correr() } catch (e) { if (/agree|licen/i.test(String(e && e.message || e))) { await env.AI.run("@cf/meta/llama-3.2-11b-vision-instruct", { prompt: "agree" }); r = await correr() } else return no(502, "La IA no pudo leer el recibo: " + String(e && e.message || e).slice(0, 200)) }
        let o = {}; try { const t = typeof r.response === "string" ? r.response : JSON.stringify(r.response || {}); const m = t.match(/\{[\s\S]*\}/); o = JSON.parse(m ? m[0] : t) } catch (e) {}
        const tot = typeof o.total === "number" ? o.total : +String(o.total || "").replace(/[^\d.,]/g, "").replace(/[.,](?=\d{3}(\D|$))/g, "").replace(",", ".") || 0;
        return json({ comercio: String(o.comercio || "").slice(0, 80), fecha: /^\d{4}-\d\d-\d\d$/.test(o.fecha || "") ? o.fecha : "", total: Math.round(tot * 100) / 100, moneda: o.moneda === "USD" ? "USD" : "COP", categoria: String(o.categoria || "").slice(0, 40) }) }
      const sis = P[b.tarea]; if (!sis) return no(400, "Tarea no válida");
      try { const r = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", { messages: [{ role: "system", content: sis }, { role: "user", content: texto }], max_tokens: 900, temperature: 0.1 });
        let out = r && (typeof r.response === "string" ? r.response : JSON.stringify(r.response || "")) || "";
        if (b.tarea === "extraer") { let items = []; try { const m = out.match(/\{[\s\S]*\}/); const j = JSON.parse(m ? m[0] : out); items = (Array.isArray(j.items) ? j.items : []).filter(x => x && typeof x.frase === "string" && x.frase.trim()).slice(0, 10).map(x => ({ tipo: /^(tarea|evento|gasto|salud)$/.test(x.tipo) ? x.tipo : "tarea", frase: x.frase.trim().slice(0, 300) })) } catch (e) {}
          return json({ items }) }
        return json({ texto: out.trim().slice(0, 4000) }) }
      catch (e) { return no(502, "La IA no respondió: " + String(e && e.message || e).slice(0, 200)) } }
    if (req.method === "POST" && u.pathname === "/transcribir") {
      if (!env.AI) return no(501, "Falta la vinculación «AI» (Workers AI) en el Worker: Configuración → Vinculaciones → Workers AI, con el nombre AI");
      const buf = await req.arrayBuffer(); if (!buf.byteLength) return no(400, "Audio vacío"); if (buf.byteLength > 15e6) return no(413, "El audio es muy largo (máx. 15 MB, unos 60 minutos de nota de voz)");
      const b = new Uint8Array(buf); let bin = ""; for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
      const lang = /^[a-z]{2}$/.test(u.searchParams.get("lang") || "") ? u.searchParams.get("lang") : "es";
      // modelo=nova3: Deepgram Nova-3 (más preciso, de pago por minuto); si falla, Whisper
      if (u.searchParams.get("modelo") === "nova3") { try { const ct = /^audio\/[\w.+-]+$/.test((req.headers.get("Content-Type") || "").split(";")[0]) ? req.headers.get("Content-Type").split(";")[0] : "audio/webm";
          const r = await env.AI.run("@cf/deepgram/nova-3", { audio: { body: new Response(buf).body, contentType: ct }, language: lang, punctuate: true, smart_format: true });
          const alt = r && r.results && r.results.channels && r.results.channels[0] && r.results.channels[0].alternatives && r.results.channels[0].alternatives[0];
          const text = String((alt && alt.transcript) || "").replace(/\s+/g, " ").trim(); if (text) return json({ text, modelo: "nova3", dur: (r.metadata && r.metadata.duration) || 0 }) } catch (e) {} }
      try { const r = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: btoa(bin), language: lang, vad_filter: true });
        const text = String((r && (r.text || (Array.isArray(r.segments) ? r.segments.map(x => x.text).join(" ") : ""))) || "").replace(/\s+/g, " ").trim();
        return json({ text, dur: (r && r.transcription_info && r.transcription_info.duration) || 0 }) }
      catch (e) { return no(502, "No se pudo transcribir: " + String(e && e.message || e).slice(0, 200)) } }
    if (req.method === "POST") {
      if (!u.pathname.startsWith("/avisos")) return no(404, "No existe");
      if (u.pathname === "/avisos/push" || u.pathname === "/avisos/acciones/ok") { if (!env.AVISOS) return no(500, "Falta el espacio KV «AVISOS»");
        let b; try { b = await req.json() } catch (e) { return no(400, "JSON no válido") } if (!RE_CHAT.test(String(b.chat || ""))) return no(400, "Falta el chat");
        const k = claveCfg(b.chat), c = (await leerCfg(env, b.chat)) || { chat: String(b.chat), lista: [], enviados: [] };
        if (u.pathname === "/avisos/acciones/ok") { const h = +b.hasta || 0; c.acciones = (c.acciones || []).filter(a => a.t > h); await env.AVISOS.put(k, JSON.stringify(c)); return json({ ok: true }) }
        if (!subValida(b.sub)) return no(400, "Suscripción no válida"); c.push = (c.push || []).filter(x => x.endpoint !== b.sub.endpoint);
        if (!b.quitar) c.push.push({ endpoint: b.sub.endpoint, keys: { p256dh: b.sub.keys.p256dh, auth: b.sub.keys.auth }, disp: String(b.disp || "").slice(0, 60), t: Date.now() });
        c.push = c.push.slice(-10); c.w = u.origin; await env.AVISOS.put(k, JSON.stringify(c));
        if (b.prueba && !b.quitar) { let st = 0; try { st = await enviarPush(env, b.sub, { id: "prueba", base: "prueba", txt: "✅ Notificaciones de Memphis funcionando en este dispositivo.", t: Date.now(), chat: String(b.chat), tok: "", w: u.origin }) } catch (e) { return no(502, "No se pudo enviar: " + e.message) } if (st < 200 || st >= 300) return no(502, "El servicio de notificaciones respondió " + st) }
        return json({ ok: true, n: c.push.length }) }
      const bot = req.headers.get("X-Memphis-Bot") || ""; if (!RE_BOT.test(bot)) return no(400, "Falta el bot");
      let b; try { b = await req.json() } catch (e) { return no(400, "JSON no válido") }
      if (!RE_CHAT.test(String(b.chat || ""))) return no(400, "Falta el chat");
      if (u.pathname === "/avisos/prueba") return (await tg(bot, b.chat, "✅ Avisos de Memphis funcionando. Te escribiré aquí cuando algo esté por empezar.")) ? json({ ok: true }) : no(502, "Telegram no aceptó el mensaje");
      if (u.pathname !== "/avisos") return no(404, "No existe");
      if (!env.AVISOS) return no(500, "Falta el espacio KV «AVISOS» (Configuración del Worker → Vinculaciones → KV)");
      const lista = (Array.isArray(b.lista) ? b.lista : []).filter(a => a && /^[\w-]{2,80}$/.test(String(a.id)) && Number.isFinite(+a.t) && typeof a.txt === "string").slice(0, 800).map(a => ({ id: String(a.id), t: +a.t, txt: a.txt.slice(0, 1500), ...(tareaValida(a.tarea) ? { tarea: tareaValida(a.tarea) } : {}) }));
      const prev = (await leerCfg(env, b.chat)) || {};
      await env.AVISOS.put(claveCfg(b.chat), JSON.stringify({ bot, chat: String(b.chat), lista, enviados: prev.enviados || [], subido: Date.now(), tg: b.tg !== false, push: prev.push || [], extra: prev.extra || [], acciones: prev.acciones || [], w: u.origin }));
      const vieja = await env.AVISOS.get("cfg", "json"); if (vieja && String(vieja.chat) === String(b.chat)) await env.AVISOS.delete("cfg");
      return json({ ok: true, n: lista.length });
    }
    if (req.method !== "GET") return no(405, "Método no permitido");
    if (u.pathname === "/avisos/vapid") { if (!env.AVISOS) return no(500, "Falta el espacio KV «AVISOS»"); return json({ key: (await llavesVapid(env)).pub }) }
    if (u.pathname === "/avisos/acciones") { if (!env.AVISOS) return json({ acciones: [] }); const ch = u.searchParams.get("chat") || ""; if (!RE_CHAT.test(ch)) return no(400, "Falta el chat"); const c = (await leerCfg(env, ch)) || {}; return json({ acciones: c.acciones || [], dispositivos: (c.push || []).length }) }
    if (u.pathname === "/avisos/estado") { if (!env.AVISOS) return json({ kv: false }); const ch = u.searchParams.get("chat") || ""; const c = (RE_CHAT.test(ch) ? await leerCfg(env, ch) : await env.AVISOS.get("cfg", "json")) || {}, ahora = Date.now(), L = c.lista || [], env6 = new Set(c.enviados || []);
      const prox = L.filter(a => a.t > ahora - 6 * 3600e3 && !env6.has(a.id)).sort((a, b) => a.t - b.t)[0];
      return json({ kv: true, subido: c.subido || 0, n: L.length, pendientes: L.filter(a => !env6.has(a.id) && a.t > ahora).length, enviados: env6.size, proximo: prox ? prox.t : 0, latido: +(await env.AVISOS.get("latido") || 0), ahora }) }
    if (u.pathname.startsWith("/pick/")) { const t = u.pathname.slice(6); if (!RE_TOK.test(t) || !env.AVISOS) return no(400, "no"); const v = await env.AVISOS.get("pick:" + t); if (v) await env.AVISOS.delete("pick:" + t); return json({ listo: !!v, archivos: v ? JSON.parse(v) : [] }) }
    if (u.pathname === "/meta") { const d = urlPublica(u.searchParams.get("u")); if (!d) return no(400, "Dirección no permitida"); try { return json(await meta(d)) } catch (e) { return json({ url: d.href, error: String(e && e.message || e) }) } }
    if (u.pathname === "/img") {
      const d = urlPublica(u.searchParams.get("u")); if (!d) return no(400, "Dirección no permitida");
      const r = await fetch(d.href, { headers: { "User-Agent": UA, "Accept": "image/*" }, redirect: "follow" }); const ct = r.headers.get("Content-Type") || "";
      if (!r.ok || !/^image\/(png|jpe?g|gif|webp|avif)/i.test(ct)) return no(415, "No es una imagen"); if (+(r.headers.get("Content-Length") || 0) > 6e6) return no(413, "Imagen muy grande");
      return new Response(r.body, { status: 200, headers: { ...cors, "Content-Type": ct, "Cache-Control": "no-store" } });
    }
    let destino;
    if (u.pathname === "/ics") {
      try { destino = new URL(u.searchParams.get("u") || "") } catch (e) { return no(400, "Dirección no válida") }
      if (destino.protocol === "webcal:") destino.protocol = "https:";
      if (destino.protocol !== "https:" || !(HOSTS_ICS.includes(destino.hostname) || /^p\d+-caldav\.icloud\.com$/.test(destino.hostname))) return no(400, "Solo calendarios de Google, Outlook o iCloud");
    } else if (u.pathname.startsWith("/tg/")) {
      const bot = req.headers.get("X-Memphis-Bot") || "";
      if (!RE_BOT.test(bot)) return no(400, "Falta el bot");
      const ruta = u.pathname.slice(4);
      if (!/^[\w./-]{1,300}$/.test(ruta) || ruta.includes("..")) return no(400, "Ruta no válida");
      destino = new URL(`https://api.telegram.org/file/bot${bot}/${ruta}`);
    } else if (u.pathname === "/version") return json({ v: 13, comp: true, avisos: !!env.AVISOS, push: true, ai: !!env.AI, ia: true });
    else return no(404, "No existe");
    const r = await fetch(destino.href, { headers: { "User-Agent": "Memphis" }, redirect: "follow", cf: { cacheTtl: 0 } });
    const h = new Headers(cors);
    h.set("Content-Type", r.headers.get("Content-Type") || "application/octet-stream");
    h.set("Cache-Control", "no-store");
    return new Response(r.body, { status: r.status, headers: h });
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(enviarPendientes(env)) }
};
