"""Compatibilidad bidireccional de Memphis con datos sintéticos en memoria.
Sin cuentas reales, Dropbox, exportaciones ni solicitudes externas.
Ejecutar: python3 pruebas/t_compat_versiones.py [--referencia SHA]
Requiere Playwright y Chromium (MEMPHIS_CHROMIUM opcional).
"""
import argparse
import asyncio
import functools
import http.server
import io
import os
from pathlib import Path
import subprocess
import tarfile
import tempfile
import threading
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = "4eb7b6136afc26e582ae3ee57f03adbcc93c4f3c"
PASSPHRASE = "clave sintetica exclusiva de la prueba"
DATE = "2026-01-12"
STAMP = DATE + "T12:00:00.000Z"
# Cada valor es deliberadamente sintético; no se cargan archivos del usuario.
LINK = dict(tipo="enlace", nombre="Adjunto sintético", url="https://example.invalid/recurso")
RECORDS = dict(
    mov=[dict(id="test_mov", fecha=DATE, hora="14:20", cuenta="Cuenta sintética", desc="Compra ficticia",
              valor=40000, tipo="Gasto", nota="Revisión sintética", revisado=True, conciliacion="pendiente",
              div=dict(mon="USD", val=10, tasa=4000, fecha=DATE, fuente="manual"), adjuntos=[LINK])],
    venc=[dict(id="test_venc", titulo="Garantía sintética", vence="2027-01-12", movId="test_mov", valor=40000)],
    rec=[dict(id="test_rec", nombre="Recurrente sintético", inicio=DATE, monto=1000, cada=2, unidad="meses")],
    diario=[dict(id="test_nota", tipo="nota", fecha=DATE, titulo="Nota sintética", texto="Contenido de prueba",
                 hora="14:20", trab=True, com="no", fijado=True, etiquetas=["prueba"], adjuntos=[LINK],
                 creado=STAMP, editado=STAMP, recs=[dict(id="test_aviso", fecha=DATE, hora="15:00", txt="Prueba")]),
            dict(id="test_evento", tipo="evento", fecha=DATE, fechaFin="2026-01-13", titulo="Evento sintético",
                 texto="Evento de prueba", hora="14:20", horaFin="16:00", alertas=[15], creado=STAMP, editado=STAMP)],
    salud=[dict(id="test_salud", fecha=DATE, tipo="nota", titulo="Registro sintético", texto="Salud de prueba",
                personas=["Perfil sintético"], medidas=dict(temp=36.5), com="no", creado=STAMP, editado=STAMP)],
    perfilesSalud=[dict(id="test_perfil", nombre="Perfil sintético", creado=STAMP, editado=STAMP)],
    biblio=[dict(id="test_bib", tipo="nota", titulo="Recurso sintético", texto="Biblioteca de prueba",
                 etiquetas=["prueba"], fijado=True, creado=STAMP, editado=STAMP, adjuntos=[LINK])],
    hogar=[dict(id="test_hogar", titulo="Tarea sintética", fecha=DATE, hora="14:20", priv=True,
                 costo=40000, movId="test_mov", avisoMin=15, subs=[dict(id="test_sub", t="Paso sintético", ok=True)],
                 creado=STAMP, editado=STAMP)],
    inventario=[dict(id="test_inv", nombre="Equipo sintético", garantia="2027-01-12", valor=40000, creado=STAMP, editado=STAMP)],
    documentos=[dict(id="test_doc", nombre="Documento sintético", vence="2027-01-12", priv=True, creado=STAMP, editado=STAMP)],
    espacios=[dict(id="test_esp", nombre="Espacio sintético", creado=STAMP, editado=STAMP)],
    espItems=[dict(id="test_item", espacio="test_esp", clase="nota", titulo="Elemento sintético", fecha=DATE, creado=STAMP, editado=STAMP)],
    proy=[dict(id="test_proy", nombre="Proyecto sintético", objetivo="Prueba", creado=STAMP, editado=STAMP)],
    ptar=[dict(id="test_tarea", proy="test_proy", titulo="Tarea sintética", avance=50, creado=STAMP, editado=STAMP)],
    vinculos=[dict(id="test_vin", a="d:test_nota", b="m:test_mov", nota="Vínculo sintético", creado=STAMP)],
)
COURSES = dict(v=1, sem=[dict(id="test_sem", nombre="Semestre sintético", ini=DATE, ed=STAMP)],
               cur=[dict(id="test_cur", sem="test_sem", nombre="Curso sintético", ed=STAMP)],
               est=[dict(id="test_est", nom="Estudiante sintético", ed=STAMP)],
               ins=[dict(id="test_cur|test_est", cur="test_cur", est="test_est", ed=STAMP)],
               grp=[dict(id="test_grp", cur="test_cur", nombre="Grupo sintético", peso=100, ed=STAMP)],
               col=[dict(id="test_col", cur="test_cur", grp="test_grp", titulo="Evaluación sintética", ed=STAMP)],
               ses=[dict(id="test_ses", cur="test_cur", fecha=DATE, tema="Sesión sintética", ed=STAMP)],
               nota={"test_col|test_est": dict(v="4", c="Prueba", t=STAMP)},
               asis={"test_ses|test_est": dict(v="1", c="", t=STAMP)})


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(path):
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0),
        functools.partial(Quiet, directory=str(path)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_port}"


async def new_page(browser, url):
    ctx = await browser.new_context(service_workers="block", timezone_id="America/Bogota")
    await ctx.route("**/*", lambda route: route.continue_()
                    if route.request.url.startswith(url + "/") else route.abort())
    page = await ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    await page.goto(url + "/index.html")
    await page.wait_for_function("typeof migrar==='function' && typeof normC==='function'")
    await page.evaluate("()=>{if(FORMATO!==3)throw Error('FORMATO cambió sin aprobación')}")
    return ctx, page, errors


def check_records(before, after):
    for k in RECORDS:
        assert before[k] == after[k], f"Registros normalizados distintos: {k}"


async def direction(sender, receiver, label):
    # Se usan las funciones de producción, no reimplementaciones de cifrado ni migración.
    start = await sender.evaluate("""async ({data,pass,courses})=>{
      const st=migrar(structuredClone(data)); await nuevaClave(pass);
      S=st; S.cursosK=u8b64(crypto.getRandomValues(new Uint8Array(32)));
      const c=normC(courses);
      return {state:st,course:c,box:await sellar(st),courseBox:await sellarCur(c)};
    }""", dict(data=RECORDS, courses=COURSES) | {"pass": PASSPHRASE})
    payload = dict(box=start["box"], courseBox=start["courseBox"], phrase=PASSPHRASE)
    converted = await receiver.evaluate("""async ({box,courseBox,phrase})=>{
      let rechazado=false;try{await abrirSobre(box,phrase+'incorrecta')}catch(e){rechazado=true}
      if(!rechazado)throw Error('Clave incorrecta aceptada');
      const altered=JSON.parse(box); const bytes=b64u8(altered.ct);bytes[0]^=1;altered.ct=u8b64(bytes);
      let manipulado=false;try{await abrirSobre(altered,phrase)}catch(e){manipulado=true}
      if(!manipulado)throw Error('Sobre alterado aceptado');
      const st=migrar(await abrirSobre(box,phrase));S=st;
      const c=await abrirCur(courseBox);
      return {state:st,course:c,box:await sellar(st),courseBox:await sellarCur(c)};
    }""", payload)
    for sample in (start["state"], converted["state"]):
        assert sample["mov"][0]["valor"] == 40000 and sample["mov"][0]["div"]["val"] == 10
        assert sample["diario"][0]["trab"] is True and sample["diario"][0]["com"] == "no"
        assert sample["hogar"][0]["priv"] is True
        assert sample["diario"][1]["fechaFin"] == "2026-01-13"
        assert sample["diario"][0]["adjuntos"][0]["url"] == LINK["url"]
        assert sample["venc"][0]["movId"] == "test_mov"
        assert sample["rec"][0]["cada"] == 2
        assert sample["salud"][0]["medidas"]["temp"] == 36.5
        assert sample["biblio"][0]["fijado"] is True
        assert sample["ptar"][0]["proy"] == "test_proy"
        assert sample["espItems"][0]["espacio"] == "test_esp"
        assert sample["vinculos"][0]["b"] == "m:test_mov"
    check_records(start["state"], converted["state"])
    assert start["course"] == converted["course"], "Cursos difiere al abrir"
    restored = await sender.evaluate("""async ({box,courseBox,phrase})=>{
      S=migrar(await abrirSobre(box,phrase));return {state:S,course:await abrirCur(courseBox)};
    }""", dict(box=converted["box"], courseBox=converted["courseBox"], phrase=PASSPHRASE))
    check_records(start["state"], restored["state"])
    assert start["course"] == restored["course"], "Cursos difiere al regresar"
    print("OK", label, "15 colecciones, Cursos, clave errónea y sobre alterado", flush=True)


async def additional(page, label):
    # Campos desconocidos: la versión de referencia antigua los descarta; una versión con compat.js los conserva
    # LIMPIOS y sin mostrarlos. En ambos casos lo conocido e inválido se sigue rechazando.
    result = await page.evaluate("""data=>{
      const raw=structuredClone(data); raw.diario[0].campo_no_aprobado='<img src=x onerror=alert(1)>';
      raw.diario[0].objeto_no_aprobado=JSON.parse('{"ok":1,"__proto__":{"malo":1},"muy":{"hondo":{"mas":{"aun":{"fin":1}}}}}');
      raw.diario[0].hora='99:99'; raw.diario[0].enlaces=[{url:'javascript:alert(1)'}];
      raw.diario[0].adjuntos.push({tipo:'archivo',mime:'text/html',sha:'invalido'});
      const st=migrar(raw), n=st.diario[0], conserva=typeof COMPAT==='object';
      const base=n.hora===''&&n.enlaces.length===0&&n.adjuntos[1].mime==='application/octet-stream'&&n.adjuntos[1].sha==='';
      if(!conserva) return base&&!('campo_no_aprobado' in n)&&!('objeto_no_aprobado' in n);
      const o=n.objeto_no_aprobado||{};
      return base&&n.campo_no_aprobado==='<img src=x onerror=alert(1)>'&&o.ok===1&&!('malo' in o)&&!JSON.stringify(o).includes('fin');
    }""", RECORDS)
    assert result, "La normalización segura cambió"
    print("OK", label, "campos desconocidos (descartados o conservados limpios según la versión); hora, URL y MIME inválidos rechazados", flush=True)
    # Fusión de dos estados sintéticos sin red; no prueba permisos de pareja.
    result = await page.evaluate("""data=>{
      const a=migrar(structuredClone(data)), b=migrar(structuredClone(data));
      a.deks={};b.deks={}; a.ultimaEdicion='2026-01-13T12:00:00.000Z';
      b.ultimaEdicion='2026-01-14T12:00:00.000Z';
      a.diario.push({...a.diario[0],id:'test_left'});
      b.diario.push({...b.diario[0],id:'test_right'});
      b.diario=b.diario.filter(x=>x.id!=='test_evento');
      b.eliminados.push({id:'test_evento',fecha:b.ultimaEdicion});
      S=a;fusionar(b);
      const ids=S.diario.map(x=>x.id);
      return ids.includes('test_left')&&ids.includes('test_right')&&!ids.includes('test_evento')&&
        S.diario.find(x=>x.id==='test_nota').trab===true;
    }""", RECORDS)
    assert result, "Fusión sintética perdió altas o no respetó borrado"
    print("OK", label, "fusión local de dos estados, altas y eliminación", flush=True)


async def no_render(page, label):
    # Lo conservado nunca se muestra: se carga en S, se dibuja el Diario y se busca el texto en el DOM.
    ok = await page.evaluate("""data=>{
      if(typeof COMPAT!=='object')return true;
      const raw=structuredClone(data);raw.diario[0].campo_no_aprobado='MARCA_NO_VISIBLE_123';
      const st=migrar(raw);if(st.diario[0].campo_no_aprobado!=='MARCA_NO_VISIBLE_123')return false;
      const S0=window.S;try{window.S=st;if(typeof irModulo==='function'){try{irModulo('dia')}catch(e){}}if(typeof render==='function'){try{render()}catch(e){}}
        return !document.body.innerHTML.includes('MARCA_NO_VISIBLE_123')}finally{window.S=S0}
    }""", RECORDS)
    assert ok, "Un campo conservado apareció en pantalla o no se conservó"
    print("OK", label, "lo conservado no se muestra", flush=True)


async def reminder_regression(page, label):
    # Prueba separada del aviso ausente: el primer migrar pone -1; debe mantenerse.
    # Se ejecuta aun si el caso principal falla y bloquea la aprobación si cambia.
    values = await page.evaluate("""()=>{
      const first=migrar({hogar:[{id:'test_sin_aviso',titulo:'Sin aviso sintético'}]});
      const second=migrar(JSON.parse(JSON.stringify(first)));
      return [first.hogar[0].avisoMin,second.hogar[0].avisoMin];
    }""")
    assert values == [-1, -1], f"{label}: aviso ausente cambió de {values[0]} a {values[1]}"
    print("OK", label, "aviso ausente de Hogar estable", flush=True)


async def run(ref_path):
    srv_a, url_a = serve(ref_path)
    srv_b, url_b = serve(ROOT)
    try:
        async with async_playwright() as p:
            executable = os.getenv("MEMPHIS_CHROMIUM")
            opts = {"executable_path": executable} if executable else {}
            browser = await p.chromium.launch(**opts)
            a, pa, ea = await new_page(browser, url_a)
            b, pb, eb = await new_page(browser, url_b)
            try:
                failures = []
                cases = [
                    (direction, (pa, pb, "Referencia → rama → referencia")),
                    (direction, (pb, pa, "Rama → referencia → rama")),
                    (additional, (pa, "Referencia")),
                    (additional, (pb, "Rama")),
                    (no_render, (pb, "Rama")),
                    (reminder_regression, (pb, "Rama")),
                ]
                for fn, args in cases:
                    try:
                        await fn(*args)
                    except Exception as error:
                        failures.append(f"{fn.__name__}: {error}")
                        print("FAIL", failures[-1], flush=True)
                try:
                    await reminder_regression(pa, "Referencia")
                except Exception as error:
                    print("CONOCIDO (preexistente en la referencia, corregido en esta rama):", error, flush=True)
                if ea or eb:
                    failures.append(f"Errores JS: referencia={ea}; rama={eb}")
                assert not failures, "\n".join(failures)
            finally:
                await a.close()
                await b.close()
                await browser.close()
    finally:
        srv_a.shutdown()
        srv_b.shutdown()
        srv_a.server_close()
        srv_b.server_close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--referencia", default=BASE)
    args = parser.parse_args()
    ref = subprocess.check_output(["git", "rev-parse", "--verify", args.referencia + "^{commit}"], cwd=ROOT, text=True).strip()
    print("Referencia:", ref, flush=True)
    with tempfile.TemporaryDirectory(prefix="memphis-compat-") as tmp:
        archive = subprocess.check_output(["git", "archive", ref], cwd=ROOT)
        with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
            tar.extractall(tmp, filter="data")
        asyncio.run(run(Path(tmp)))
    print("RESULTADO: TODO OK (alcance sintético; no Dropbox ni permisos reales)")
