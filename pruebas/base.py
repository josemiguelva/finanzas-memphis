import os
import asyncio,subprocess,time,json,sys
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DATA=os.environ.get('MEMPHIS_DEMO','/home/claude/memphis_datos/demo.json'); PASS=os.environ.get('MEMPHIS_DEMO_CLAVE','cafe tinto montaña azul 2026')
fails=[]
def check(c,m):
  print(('OK   ' if c else 'FAIL ')+m)
  if not c: fails.append(m)
async def abrir(b,W,port,fecha='2026-12-22T10:00:00-05:00'):
  ctx=await b.new_context(timezone_id='America/Bogota',viewport={'width':W,'height':860}); pg=await ctx.new_page(); errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
  await pg.clock.install(time=fecha)
  await ctx.add_init_script('try{localStorage.setItem("memphisPerfilPuerta","1")}catch(e){}')
  await pg.goto(f'http://localhost:{port}/index.html'); await pg.wait_for_timeout(600)
  async with pg.expect_file_chooser() as fc: await pg.click('#wJson')
  await (await fc.value).set_files(DATA); await pg.wait_for_timeout(300)
  await pg.fill('#k1',PASS); await pg.fill('#k2',PASS); await pg.click('#kOK')
  await pg.wait_for_selector('#iq',state='visible',timeout=30000); await pg.wait_for_timeout(2000)
  if await pg.evaluate('$("#dlg").open'): await pg.evaluate('cerrar()')
  return ctx,pg,errs
def correr(port,cuerpo,anchos=(1280,412),fecha='2026-12-22T10:00:00-05:00'):
  srv=subprocess.Popen(['python3','-m','http.server',str(port),'--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  async def main():
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
      for W in anchos:
        ctx,pg,errs=await abrir(b,W,port,fecha); await cuerpo(pg,W)
        check(not errs,f'[{W}] sin errores {errs[:2]}'); await ctx.close()
      await b.close()
  try: asyncio.run(main())
  finally: srv.terminate()
  print('RESULTADO:','TODO OK' if not fails else f'{len(fails)} fallos')
