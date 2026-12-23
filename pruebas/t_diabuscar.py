from base import *
async def c(pg,W):
  await pg.evaluate('()=>{irModulo("dia");TD.vista="buscar";render()}'); await pg.wait_for_timeout(400)
  check(await pg.locator('#qc').count()==0,f'[{W}] en Buscar ya no aparece la caja para anotar')
  check(await pg.locator('#bq').count()==1 and await pg.locator('#bA').count()==1,f'[{W}] la búsqueda y «con adjuntos» siguen')
  await pg.fill('#bq','a'); await pg.wait_for_timeout(400)
  check('resultados' in await pg.inner_text('#view'),f'[{W}] la búsqueda funciona')
  await pg.evaluate('()=>{TD.vista="dia";render()}'); await pg.wait_for_timeout(300)
  check(await pg.locator('#qc').count()==1,f'[{W}] en Agenda la caja para anotar sigue')
correr(8893,c,(412,1280))
