from base import *
import base
# «🔒 Mis notas privadas»: entrada visible desde el menú ⋯ de la Agenda y el buscador general; pide el PIN y lista las privadas. Datos sintéticos.
PIN="482915"
async def pin(pg,campos):
  await pg.wait_for_selector('#pinDlg[open]',timeout=5000)
  for k,v in campos.items(): await pg.fill('#pinDlg #'+k,v)
  await pg.click('#pnOK'); await pg.wait_for_timeout(1500)
async def c(pg,W):
  await pg.evaluate('()=>{S.diario=S.diario.filter(e=>!/^zv/.test(e.id));S.diario.push({id:"zv1",tipo:"nota",titulo:"Secreto de prueba",texto:"Texto reservado sintético",fecha:"2026-11-03",hora:"21:15",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:"2026-11-04T02:15:00Z",editado:"",fijado:false,versiones:[]});changed()}')
  if not await pg.evaluate('!!S.privada'):
    await pg.evaluate('()=>{configurarPin()}')
    await pin(pg,{"pA":PIN,"pB":PIN,"pM":base.PASS})
    await pg.wait_for_function('()=>!!PRIV.key&&!!S.privada',timeout=60000)
  await pg.evaluate('async()=>{const e=S.diario.find(x=>x.id==="zv1");await hacerPrivada(e,true);await cerrarPrivadas(true);irModulo("dia")}'); await pg.wait_for_timeout(800)
  check(await pg.evaluate('!!S.diario.find(x=>x.id==="zv1").priv.ct'),f'[{W}] la nota queda privada y cifrada')
  t=await pg.evaluate('$("#view").textContent')
  check('Secreto de prueba' not in t,f'[{W}] cerrada, no se ve su título')
  # menú ⋯ de la Agenda
  await pg.evaluate('()=>$("#dMas").click()'); await pg.wait_for_timeout(400)
  m=await pg.evaluate('document.body.textContent.includes("Mis notas privadas")')
  check(m,f'[{W}] el menú ⋯ de la Agenda ofrece «🔒 Mis notas privadas»')
  await pg.keyboard.press('Escape'); await pg.evaluate('()=>{if(typeof cerrarMenu==="function")cerrarMenu()}')
  await pg.evaluate('()=>{abrirMisPrivadas()}')
  await pin(pg,{"pP":PIN}); await pg.wait_for_function('()=>TD.enPriv&&TD.vista==="buscar"',timeout=60000); await pg.wait_for_timeout(500)
  t=await pg.evaluate('$("#view").textContent')
  check('Secreto de prueba' in t and 'notas privadas' in t and await pg.evaluate('TD.enPriv&&TD.vista==="buscar"'),f'[{W}] con el PIN se listan todas las privadas sin tener que buscar: {t[:120]!r}')
  await pg.fill('#bq','reservado'); await pg.wait_for_timeout(800)
  check('Secreto de prueba' in await pg.evaluate('$("#view").textContent'),f'[{W}] y se puede buscar dentro de ellas')
  await pg.evaluate('()=>$("#bPrivX").click()'); await pg.wait_for_timeout(800)
  check(await pg.evaluate('!TD.enPriv&&TD.vista==="dia"&&!$("#view").textContent.includes("Secreto de prueba")'),f'[{W}] «Salir y cerrar» las vuelve a cerrar y regresa a la Agenda')
  # buscador general
  await pg.evaluate('()=>abrirBusquedaG()'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('!!$("#gbPriv")&&/Mis notas privadas \\(1\\)/.test($("#gbPriv").textContent)'),f'[{W}] el buscador general ofrece «🔒 Mis notas privadas (1)»')
  await pg.evaluate('()=>$("#gbPriv").click()'); await pg.wait_for_timeout(300)
  await pin(pg,{"pP":PIN}); await pg.wait_for_function('()=>TD.enPriv',timeout=60000); await pg.wait_for_timeout(500)
  check('Secreto de prueba' in await pg.evaluate('$("#view").textContent'),f'[{W}] desde el buscador también se abren con el PIN')
  await pg.evaluate('async()=>{await cerrarPrivadas(true);S.diario=S.diario.filter(e=>!/^zv/.test(e.id));changed();irModulo("ini")}')
correr(8948,c,(412,1280))
