from base import *
VER={'v':11,'avisos':True,'ai':False,'codigo':200}
async def mock(route):
  r=route.request;C={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'X-Memphis-Clave, Content-Type'}
  if r.method=='OPTIONS': return await route.fulfill(status=204,headers=C)
  if VER['codigo']!=200: return await route.fulfill(status=VER['codigo'],headers=C,body='Clave incorrecta')
  return await route.fulfill(status=200,headers={**C,'Content-Type':'application/json'},body=json.dumps({'v':VER['v'],'avisos':VER['avisos'],'ai':VER['ai']}))
async def abrirEst(pg):
  await pg.evaluate('()=>{irAjustes();}'); await pg.wait_for_timeout(1500)
  for i in range(20):
    if await pg.locator('#ajEstado .est2').count(): break
    await pg.wait_for_timeout(300)
  await pg.wait_for_timeout(800); return await pg.inner_text('#ajEstado')
async def c(pg,W):
  VER.update(v=11,avisos=True,ai=False,codigo=200)
  await pg.context.route('https://memphis-est.workers.dev/**',mock)
  await pg.evaluate('()=>{S.calext=Object.assign(S.calext||{},{proxy:"https://memphis-est.workers.dev",clave:"clave-de-prueba-123456789"});S.grupos=[{id:"g1",nombre:"P",tipo:"paseo",desde:"2026-12-20",hasta:"",lugar:"",personas:[],moneda:"COP",presupuesto:0,nota:"",cerrado:false,creado:"2026",editado:"",plan:[],comp:{id:"abcdefghijklmnopqrstuv",k:"a".repeat(43),nombre:"",plan:true,lugar:false,fotos:false,aportes:true,creado:""}}];changed()}')
  t=await abrirEst(pg)
  check('versión 11' in t and 'necesita la 12' in t and 'compartir planes' in t,f'[{W}] detecta el intermediario desactualizado')
  check('Workers AI sin vincular' in t,f'[{W}] avisa si falta la IA')
  check('Datos sanos' in t,f'[{W}] revisa la integridad de los datos')
  check('plan(es) compartido' in t,f'[{W}] muestra los planes compartidos')
  check(await pg.evaluate('problemasEstado().some(x=>/Compartir necesita/.test(x))') and await pg.evaluate('$("#btnAj").classList.contains("conaviso")'),f'[{W}] enciende el punto rojo de Ajustes')
  # Ajustes ordenados: el estado vive en un área plegable; se abre como lo haría el usuario
  await pg.evaluate('()=>{if(typeof aj2Abrir==="function")aj2Abrir("estado",true,false)}')
  VER.update(v=12,ai=True); await pg.click('#estPx'); await pg.wait_for_timeout(1500); t=await pg.inner_text('#ajEstado')
  check('Intermediario al día (versión 12)' in t and 'Workers AI vinculado' in t,f'[{W}] «Probar intermediario» vuelve a revisar')
  check(not await pg.evaluate('problemasEstado().some(x=>/Intermediario/.test(x))'),f'[{W}] el aviso rojo se quita al quedar al día')
  VER['codigo']=403; await pg.click('#estPx'); await pg.wait_for_timeout(1500); t=await pg.inner_text('#ajEstado')
  check('la clave no coincide' in t,f'[{W}] detecta clave incorrecta')
  await pg.evaluate('()=>{S.mov.push({id:"",fecha:"x",valor:"a"});revisarIntegridad();}'); VER['codigo']=200; await pg.click('#estRe'); await pg.wait_for_timeout(1500)
  check('dañados' in await pg.inner_text('#ajEstado'),f'[{W}] detecta registros dañados')
  await pg.evaluate('()=>{S.mov=S.mov.filter(m=>m.id)}')
correr(8875,c,(1280,412))
