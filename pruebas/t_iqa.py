from base import *
# ↗ de la caja de Inicio: vacía abre el editor completo; con texto guarda y abre para completar. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('()=>{irModulo("ini");render()}'); await pg.wait_for_timeout(400)
  t=await pg.evaluate('$("#iqA").title'); check('Abrir en grande' in t,f'[{W}] la flecha explica qué hace')
  await pg.evaluate('()=>{$("#iq").value="";$("#iqA").click()}'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('$("#dlg").open&&!!$("#deT")'),f'[{W}] con la caja vacía abre el editor completo de una nota nueva')
  await pg.evaluate('()=>cerrar()'); await pg.wait_for_timeout(200)
  n0=await pg.evaluate('(S.diario||[]).length')
  await pg.evaluate('()=>{const q=$("#iq");q.value="Nota de prueba Z para completar";q.dispatchEvent(new Event("input",{bubbles:true}));$("#iqA").click()}'); await pg.wait_for_timeout(900)
  check(await pg.evaluate('(S.diario||[]).length')>n0 and await pg.evaluate('$("#dlg").open'),f'[{W}] con texto lo guarda y lo abre para completarlo')
  await pg.evaluate('()=>cerrar()')
correr(8965,c,(412,1280))
