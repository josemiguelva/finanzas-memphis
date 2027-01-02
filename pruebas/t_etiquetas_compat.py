"""Campo «etiquetas»: ida y vuelta con una versión anterior que no lo conoce pero ya tiene compat.js.
Datos sintéticos en memoria; sin cuentas, Dropbox ni solicitudes externas.
Ejecutar: python3 pruebas/t_etiquetas_compat.py [--referencia SHA]   (por defecto: origin/main)
"""
import argparse, asyncio, functools, http.server, io, subprocess, tarfile, tempfile, threading
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
DATOS = {"salud": [{"id": "ts1", "tipo": "nota", "titulo": "Salud sintética", "texto": "", "fecha": "2026-12-20", "etiquetas": ["familia", "control"]}],
         "hogar": [{"id": "th1", "titulo": "Hogar sintético", "fecha": "2026-12-20", "etiquetas": ["casa"]}],
         "mov": [{"id": "tm1", "fecha": "2026-12-20", "cuenta": "Cuenta sintética", "desc": "Compra ficticia", "valor": 1000, "tipo": "Gasto débito", "etiquetas": ["familia"]}],
         "diario": [{"id": "td1", "tipo": "nota", "titulo": "Nota sintética", "texto": "", "fecha": "2026-12-20", "etiquetas": ["viaje"]}]}
OK = []; MAL = []
def check(c, m): (OK if c else MAL).append(m); print(("OK " if c else "FAIL ") + m)

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve(p):
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(p)))
    threading.Thread(target=s.serve_forever, daemon=True).start(); return s, f"http://127.0.0.1:{s.server_port}"
async def pagina(b, url):
    ctx = await b.new_context(service_workers="block", timezone_id="America/Bogota")
    await ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(url + "/") else r.abort())
    p = await ctx.new_page(); await p.goto(url + "/index.html")
    await p.wait_for_function("typeof migrar==='function'"); return p
async def main(ref):
    sha = subprocess.check_output(["git", "rev-parse", "--verify", ref + "^{commit}"], cwd=ROOT, text=True).strip()
    with tempfile.TemporaryDirectory() as tmp:
        with tarfile.open(fileobj=io.BytesIO(subprocess.check_output(["git", "archive", sha], cwd=ROOT))) as t: t.extractall(tmp)
        s1, u_viejo = serve(tmp); s2, u_nuevo = serve(ROOT)
        async with async_playwright() as pw:
            b = await pw.chromium.launch()
            viejo = await pagina(b, u_viejo); nuevo = await pagina(b, u_nuevo)
            base = await nuevo.evaluate("()=>JSON.parse(JSON.stringify(S||{}))") or {}
            tiene = await viejo.evaluate("()=>typeof COMPAT!=='undefined'")
            check(tiene, f"la versión de referencia {sha[:7]} tiene compat.js")
            # 1) el nuevo escribe → el viejo carga y «guarda» (migra) → el nuevo vuelve a cargar
            st = await nuevo.evaluate("d=>{const st=migrar(Object.assign(JSON.parse(JSON.stringify(S||{})),JSON.parse(JSON.stringify(d))));return JSON.parse(JSON.stringify(st))}", DATOS)
            en_viejo = await viejo.evaluate("st=>JSON.parse(JSON.stringify(migrar(st)))", st)
            de_vuelta = await nuevo.evaluate("st=>JSON.parse(JSON.stringify(migrar(st)))", en_viejo)
            g = lambda st, col, i: next((x for x in st.get(col, []) if x.get("id") == i), {})
            for col, i, et in [("salud", "ts1", ["familia", "control"]), ("hogar", "th1", ["casa"]), ("mov", "tm1", ["familia"]), ("diario", "td1", ["viaje"])]:
                check(g(en_viejo, col, i).get("etiquetas") == et, f"{col}: la versión anterior conserva las etiquetas ({g(en_viejo, col, i).get('etiquetas')})")
                check(g(de_vuelta, col, i).get("etiquetas") == et, f"{col}: de vuelta en la versión nueva siguen intactas")
            await b.close()
        s1.shutdown(); s2.shutdown()
    print(f"RESULTADO: {'TODO OK' if not MAL else str(len(MAL)) + ' fallos'}")
if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("--referencia", default="origin/main")
    asyncio.run(main(a.parse_args().referencia))
