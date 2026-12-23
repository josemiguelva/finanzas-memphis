"""Pruebas UI con una instancia localhost desechable; genera capturas con datos ficticios."""
import asyncio
import os
import subprocess
import time
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get("MEMPHIS_REVIEW_DIR", "/tmp/memphis-review"))
PORT = int(os.environ.get("MEMPHIS_REVIEW_PORT", "8831"))
BASE = f"http://127.0.0.1:{PORT}"
PASS = "demostracion visual libreta ejemplo 2026"
MODS = ("ini", "fin", "dia", "sal", "bib", "hog", "proy", "cur")

async def settle(page):
    await page.wait_for_timeout(250)

async def close(page):
    await page.evaluate('()=>{if(document.querySelector("#dlg").open)cerrar()}')
    await settle(page)

async def open_form(page, expression, selector):
    await close(page)
    await page.evaluate(expression)
    await page.wait_for_selector(selector, state="visible")
    await settle(page)

async def shot(page, folder, name):
    await settle(page)
    await page.evaluate('()=>{const d=document.querySelector("#dlgB");if(document.querySelector("#dlg")?.open&&d)d.scrollTop=0;}')
    await page.screenshot(path=folder / f"{name}.png", full_page=False)

async def run_case(browser, width, theme):
    folder = OUT / f"{width}-{theme}"
    folder.mkdir(parents=True, exist_ok=True)
    # Un nuevo almacén local por caso. Bloquear servicios externos.
    context = await browser.new_context(viewport={"width": width, "height": 900},
        color_scheme=theme, timezone_id="America/Bogota", service_workers="block")
    await context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(BASE+"/") else route.abort())
    page = await context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("dialog", lambda dialog: asyncio.ensure_future(dialog.accept()))
    try:
        await page.goto(BASE + "/index.html")
        await page.wait_for_selector("#wNuevo")
        await page.click("#wNuevo")
        await page.fill("#k1", PASS)
        await page.fill("#k2", PASS)
        await page.click("#kOK")
        await page.wait_for_selector("#iq", timeout=30000)
        await settle(page)
        await close(page)

        # Guardar una nota real por la lógica original, con sus secciones plegadas.
        await open_form(page,'()=>{irModulo("dia");editarD(null)}',"#deX")
        await page.fill("#deT","Ideas de demostración")
        await page.fill("#deX","Texto de ejemplo para la revisión.")
        await page.wait_for_selector("#dlgB .m6-toggle")
        await page.evaluate('()=>window.__testEditor=document.querySelector("#deX")')
        toggle=page.get_by_role("button",name="Añadir archivos, imágenes o audio",exact=False)
        await toggle.click()
        assert await page.locator("#deFi").is_visible(), "Adjuntos no disponibles"
        await toggle.click()
        assert not await page.locator("#deFi").is_visible(), "No se plegaron adjuntos"
        assert await page.evaluate('()=>window.__testEditor===document.querySelector("#deX")'), "Se recreó el editor"
        # Preferencias no modifican contenidos ni controles originales.
        await page.locator("#dlgB .m6-options summary").click()
        await page.locator("#dlgB [data-m6-mode=completo]").click()
        assert await page.locator("#deFi").is_visible(), "Completo no despliega adjuntos"
        await page.locator("#dlgB [data-m6-mode=rapido]").click()
        assert not await page.locator("#deFi").is_visible(), "Rápido no restaura los pliegues"
        await page.locator("#dlgB .m6-options summary").click()
        assert await page.input_value("#deX")=="Texto de ejemplo para la revisión.", "Preferencias cambiaron texto"
        await shot(page,folder,"09-nota")
        await page.locator("#dlgF button.p").click()
        await settle(page)
        assert await page.evaluate('S.diario.some(e=>e.titulo==="Ideas de demostración"&&e.texto==="Texto de ejemplo para la revisión.")'), "No guardó la nota"

        # Evento: conservar controles condicionales y opciones del formato.
        await open_form(page,'()=>editarD(null,{tipo:"evento"})',"#deX")
        await page.fill("#deT","Reunión de ejemplo")
        assert await page.locator("#deFF").is_visible(), "Fecha final oculta en evento"
        await shot(page,folder,"10-evento")
        await close(page)
        # Finanzas: los valores permanecen entre pestañas y la garantía se abre.
        await open_form(page,'()=>{irModulo("fin");editar(null)}',"#ed5T")
        await page.fill("#eV","12345")
        await page.fill("#eE","Comercio ficticio")
        await shot(page,folder,"11-movimiento")
        await page.locator('#ed5T [data-e5="ban"]').click()
        await page.fill("#eCo","Concepto de ejemplo")
        await shot(page,folder,"12-banco")
        await page.locator('#ed5T [data-e5="sop"]').click()
        await shot(page,folder,"13-soportes")
        await page.locator('#ed5T [data-e5="esen"]').click()
        assert await page.input_value("#eV")=="12345", "Se perdió monto entre pestañas"
        await page.locator('#ed5T [data-e5="ban"]').click()
        assert await page.input_value("#eCo")=="Concepto de ejemplo", "Se perdió concepto entre pestañas"
        await page.locator("#dlgF button.p").click()
        await settle(page)
        assert await page.evaluate('S.mov.some(m=>m.valor===12345&&m.concepto==="Concepto de ejemplo")'), "No guardó movimiento"
        await open_form(page,'()=>editarV(null)',"#vTi")
        await page.fill("#vTi","Garantía ficticia")
        await shot(page,folder,"14-garantia")
        await page.locator("#dlgF button.p").last.click()
        await settle(page)
        assert await page.evaluate('S.venc.some(v=>v.titulo==="Garantía ficticia")'), "No guardó garantía"
        # Formularios de todas las áreas. Capturas tomadas del HTML real.
        for mod, fn, selector, name in (
            ("bib","editarB(null)","#bX","15-biblioteca-editor"),
            ("sal","editarS(null)","#seX","16-salud-editor"),
            ("hog","editarHo(null)","#hoTit","17-hogar-editor"),
            ("proy","editarProyecto(null)","#pjN","18-proyectos-editor"),
        ):
            await open_form(page,f'()=>{{irModulo("{mod}");{fn}}}',selector)
            if mod=="bib":
                await page.fill("#bT","Recurso ficticio")
                await page.fill("#bX","Contenido de ejemplo")
            elif mod=="hog":
                await page.fill("#hoTit","Actividad ficticia")
            elif mod=="proy":
                await page.fill("#pjN","Proyecto ficticio")
            await shot(page,folder,name)
            if mod in ("bib","hog","proy"):
                await page.locator("#dlgF button.p").last.click()
                await settle(page)
                assert await page.evaluate({"bib":'S.biblio.some(b=>b.titulo==="Recurso ficticio")',"hog":'S.hogar.some(h=>h.titulo==="Actividad ficticia")',"proy":'S.proy.some(p=>p.nombre==="Proyecto ficticio")'}[mod]), f"No guardó {mod}"
        await close(page)
        await page.evaluate('()=>irModulo("cur")')
        await page.wait_for_selector("#cNuevo",timeout=30000)
        await open_form(page,'()=>editarCurso(null)',"#cuN")
        await shot(page,folder,"19-cursos-editor")
        # Verificación de navegación: todos los módulos y su vista real.
        await close(page)
        for i,mod in enumerate(MODS,1):
            await page.evaluate("m=>irModulo(m)",mod)
            await settle(page)
            assert await page.evaluate("MOD")==mod, f"No abrió {mod}"
            assert await page.locator("#view").is_visible(), f"Vista no visible {mod}"
            await shot(page,folder,f"{i:02d}-{mod}")
        assert not errors, "Errores de JavaScript: "+str(errors)
        print(f"OK {width}px {theme}: navegación 8 módulos, edición/guardado nota, evento, 3 pestañas de finanzas y editores",flush=True)
    finally:
        await context.close()

async def main():
    OUT.mkdir(parents=True,exist_ok=True)
    async with async_playwright() as p:
        exe=os.environ.get("MEMPHIS_CHROME")
        browser=await p.chromium.launch(**({"executable_path":exe} if exe else {}),args=["--no-sandbox"])
        try:
            for width,theme in ((412,"light"),(1280,"light"),(412,"dark")):
                await run_case(browser,width,theme)
        finally:
            await browser.close()

if __name__=="__main__":
    srv=subprocess.Popen(["python3","-m","http.server",str(PORT),"--bind","127.0.0.1"],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    try:
        time.sleep(1); asyncio.run(main())
    finally:
        srv.terminate(); srv.wait()
