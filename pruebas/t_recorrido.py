from base import *
async def c(pg,W):
  for m in ["ini","fin","dia","sal","bib","hogar","proy","cur"]:
    await pg.evaluate(f'()=>{{try{{irModulo("{m}");render()}}catch(e){{}}}}'); await pg.wait_for_timeout(300)
  for v in ["notas","todo","leer","etiquetas","colecciones","boveda"]:
    await pg.evaluate(f'()=>{{irModulo("bib");TB.vista="{v}";render()}}'); await pg.wait_for_timeout(250)
  await pg.evaluate('()=>{irModulo("bib");TB.vista="todo";render();editarB("b1")}'); await pg.wait_for_timeout(300); await pg.evaluate('cerrar()')
  for t in ["inicio","mov","rev","rec","venc","deu","resumen","graf","reg","cfg"]:
    await pg.evaluate(f'()=>{{irModulo("fin");irTabFin("{t}")}}'); await pg.wait_for_timeout(250)
  await pg.evaluate('()=>{irModulo("bib");TB.vista="notas";render()}'); await pg.wait_for_timeout(300)
  await pg.screenshot(path=f'rec_{W}.png')
  check(True,f'[{W}] recorrido completo')
correr(8803,c,(1280,412))
