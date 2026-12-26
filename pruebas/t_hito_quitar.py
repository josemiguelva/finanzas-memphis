from base import *
# «No es importante» en el editor del Diario quita la marca de verdad (antes quedaba en el registro guardado). Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{S.diario.push({id:"dHQ1",fecha:"2026-12-10",hora:"18:00",tipo:"evento",titulo:"Cumpleaños de prueba",texto:"",etiquetas:[],adjuntos:[],hito:"x",creado:new Date().toISOString(),editado:""});render()}''')
  await pg.evaluate('()=>editarD("dHQ1")'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('!!$("#hiB")&&$("#hiB").classList.contains("on")'),f'[{W}] el editor muestra la ⭐ encendida')
  await pg.evaluate('()=>{HI.val="";ponerBotonHito()}')
  await pg.evaluate('()=>{const b=[...document.querySelectorAll("#dlgF button")].find(x=>x.classList.contains("p"));b.click()}'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('!S.diario.find(e=>e.id==="dHQ1").hito'),f'[{W}] al guardar con «No es importante», la marca se quita')
  check(await pg.evaluate('!todosHitos().some(h=>h.id==="dHQ1")'),f'[{W}] y desaparece de ⭐ Importantes')
  await pg.evaluate('()=>{S.diario=S.diario.filter(e=>e.id!=="dHQ1");cerrar()}')
correr(8935,c,(412,))
