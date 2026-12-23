from base import *
async def c(pg,W):
  await pg.evaluate('()=>{S.hogar.push(normHo({titulo:"Arreglar la llave del baño",fecha:hoyISO(),nota:"goteo"}));changed();irModulo("hog");render()}'); await pg.wait_for_timeout(500)
  await pg.click('[data-ho]',button='right'); await pg.wait_for_timeout(300)
  its=await pg.evaluate('[...document.querySelectorAll("#ctxMenu .cit")].map(e=>e.textContent.trim())'); check(any(x.endswith('Marcar hecho') for x in its),f'Hogar menú {its}')
  await pg.locator('#ctxMenu .cit',has_text='Marcar hecho').click(); await pg.wait_for_timeout(300)
  check(await pg.evaluate('S.hogar[S.hogar.length-1].hecho===true'),'Hogar: marcar hecho funciona')
  await pg.evaluate('()=>{irModulo("sal");render()}'); await pg.wait_for_timeout(300)
correr(8832,c,(1280,))
