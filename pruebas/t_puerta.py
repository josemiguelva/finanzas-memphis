from base import *
import base
PAL=os.environ.get('MEMPHIS_PUERTA','')  # la palabra NO va en el repositorio: se pasa al correr la prueba
# Puerta de entrada: en un navegador sin datos no se ven las opciones hasta escribir la palabra de acceso. La palabra no está en el código.
async def run():
  if not PAL: print('FAIL falta MEMPHIS_PUERTA'); fails.append('sin palabra'); return
  srv=subprocess.Popen([sys.executable,'-m','http.server','8938'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch();ctx=await b.new_context(viewport={'width':412,'height':860});pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('http://localhost:8938/index.html');await pg.wait_for_timeout(800)
      t=await pg.evaluate('$("#view").textContent')
      check(await pg.evaluate('!!$("#pzW")') and not await pg.evaluate('!!$("#wJson")||!!$("#wFmx")||!!$("#wNuevo")'),f'navegador nuevo: solo la puerta, sin opciones ({t.strip()[:40]})')
      check('Dropbox' not in t and 'cifrad' not in t and 'perfil' not in t and 'otra persona' not in t,f'la puerta no explica nada ni muestra perfiles: {t.strip()!r}')
      await pg.screenshot(path='/tmp/puerta.png')
      await pg.fill('#pzW','memphis');await pg.press('#pzW','Enter');await pg.wait_for_timeout(300)
      check(await pg.evaluate('!!$("#pzW")&&$("#pzW").value===""&&!$("#wJson")'),'palabra equivocada: sigue la puerta y se borra lo escrito')
      await pg.fill('#pzW',' '+PAL.lower()+' ');await pg.press('#pzW','Enter');await pg.wait_for_timeout(400)
      check(await pg.evaluate('!!$("#wJson")&&!!$("#wNuevo")'),'palabra correcta (sin importar mayúsculas ni espacios): aparecen las opciones')
      await pg.reload();await pg.wait_for_timeout(800)
      check(await pg.evaluate('!!$("#wJson")&&!$("#pzW")'),'el navegador la recuerda')
      src=''.join(open(os.path.join(ROOT,f),encoding='utf-8').read() for f in os.listdir(ROOT) if f.endswith(('.js','.html')))
      check(PAL.upper() not in src.upper(),'la palabra no aparece en el código')
      check(not errs,f'sin errores JS {errs}')
      await b.close()
  finally: srv.terminate()
asyncio.run(run());print('RESULTADO:','TODO OK' if not fails else f'{len(fails)} FALLAS')
