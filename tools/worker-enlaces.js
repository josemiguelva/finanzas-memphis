// Worker de Cloudflare para Memphis: vista previa de enlaces (título, descripción, imagen) y copia de imágenes.
// Solo responde a la app (ORIGENES), solo lee páginas públicas http(s) y no guarda nada.
// Publicar: Cloudflare › Workers & Pages › Create › Worker › «Edit code» › pegar este archivo › Deploy.
const ORIGENES = ["https://josemiguelva.github.io"];
const MAX_HTML = 600 * 1024, MAX_IMG = 6 * 1024 * 1024;
const UA = "Mozilla/5.0 (compatible; MemphisPreview/1.0; +https://josemiguelva.github.io/finanzas-memphis/)";

export default {
  async fetch(req) {
    const origen = req.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ORIGENES.includes(origen) ? origen : ORIGENES[0],
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Vary": "Origin",
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (!ORIGENES.includes(origen)) return json({ error: "solo responde a Memphis" }, 403, cors);
    const url = new URL(req.url), u = url.searchParams.get("u") || "";
    if (!esPublica(u)) return json({ error: "enlace no válido" }, 400, cors);
    try {
      if (url.pathname === "/meta") return json(await meta(u), 200, { ...cors, "Cache-Control": "public, max-age=86400" });
      if (url.pathname === "/img") return await imagen(u, cors);
      return json({ ok: true, uso: "/meta?u=… o /img?u=…" }, 200, cors);
    } catch (e) {
      return json({ error: String(e && e.message || e).slice(0, 200) }, 502, cors);
    }
  },
};

function esPublica(u) {
  let x;
  try { x = new URL(u); } catch { return false; }
  if (!/^https?:$/.test(x.protocol)) return false;
  const h = x.hostname.toLowerCase();
  return !(h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || /^\d+\.\d+\.\d+\.\d+$/.test(h) || h.includes(":"));
}

async function meta(u) {
  const r = await fetch(u, { headers: { "User-Agent": UA, "Accept": "text/html,*/*;q=0.8", "Accept-Language": "es-CO,es;q=0.9" }, redirect: "follow" });
  const final = r.url || u, tipo = r.headers.get("content-type") || "";
  if (/^image\//.test(tipo)) return { t: "", d: "", s: new URL(final).hostname, img: final };
  if (!/html/.test(tipo)) return { t: "", d: "", s: new URL(final).hostname, img: "" };
  const html = await leerTexto(r, MAX_HTML);
  const m = (re) => { const x = html.match(re); return x ? limpiar(x[1]) : ""; };
  const prop = (p) => m(new RegExp(`<meta[^>]+(?:property|name)=["']${p}["'][^>]*content=["']([^"']*)["']`, "i")) || m(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${p}["']`, "i"));
  let img = prop("og:image") || prop("twitter:image") || prop("og:image:url");
  if (img) { try { img = new URL(img, final).toString(); } catch { img = ""; } }
  return {
    t: (prop("og:title") || prop("twitter:title") || m(/<title[^>]*>([^<]*)<\/title>/i)).slice(0, 200),
    d: (prop("og:description") || prop("description") || prop("twitter:description")).slice(0, 300),
    s: (prop("og:site_name") || new URL(final).hostname.replace(/^www\./, "")).slice(0, 80),
    img: esPublica(img) ? img : "",
  };
}

async function imagen(u, cors) {
  const r = await fetch(u, { headers: { "User-Agent": UA, "Accept": "image/*" }, redirect: "follow" });
  const tipo = r.headers.get("content-type") || "";
  if (!r.ok || !/^image\/(jpeg|png|webp|gif|avif)/i.test(tipo)) return json({ error: "no es una imagen pública" }, 415, cors);
  const largo = +(r.headers.get("content-length") || 0);
  if (largo > MAX_IMG) return json({ error: "imagen muy grande" }, 413, cors);
  const buf = await r.arrayBuffer();
  if (buf.byteLength > MAX_IMG) return json({ error: "imagen muy grande" }, 413, cors);
  return new Response(buf, { headers: { ...cors, "Content-Type": tipo, "Cache-Control": "public, max-age=86400" } });
}

async function leerTexto(r, max) {
  const lector = r.body.getReader(), partes = []; let n = 0;
  while (n < max) { const { done, value } = await lector.read(); if (done) break; partes.push(value); n += value.length; }
  try { lector.cancel(); } catch {}
  const todo = new Uint8Array(Math.min(n, max)); let o = 0;
  for (const p of partes) { const c = p.subarray(0, Math.min(p.length, todo.length - o)); todo.set(c, o); o += c.length; if (o >= todo.length) break; }
  return new TextDecoder("utf-8", { fatal: false }).decode(todo);
}
const limpiar = (s) => String(s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const json = (o, st, h) => new Response(JSON.stringify(o), { status: st, headers: { ...h, "Content-Type": "application/json; charset=utf-8" } });
