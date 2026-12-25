from base import *
# Estado del intermediario: un fallo pasajero no se marca en rojo por 6 h; reintenta. Datos y servidor sintéticos.
async def c(pg,W):
  n={'k':0,'modo':'falla1'}
  async def ruta(route):
    n['k']+=1
    if n['modo']=='siempre' or (n['modo']=='falla1' and n['k']==1): await route.abort()
    else: await route.fulfill(status=200,content_type='application/json',body='{"v":12,"avisos":true,"ai":true}',headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'})
  await pg.route('https://prueba-x.workers.dev/**',ruta)
  await pg.evaluate('()=>{S.calext=Object.assign({},S.calext||{},{proxy:"https://prueba-x.workers.dev",clave:"sintetica"});EST2.px=null;EST2.fallas=0}')
  r=await pg.evaluate('revisarIntermediario(true).then(r=>JSON.stringify(r))')
  check('"v":12' in r and n['k']==2,f'[{W}] si la primera prueba falla por red, reintenta y queda en verde ({r}, {n["k"]} intentos)')
  n['k']=0;n['modo']='siempre'
  await pg.evaluate('revisarIntermediario(true)')
  t=await pg.evaluate('lineasPx()[0]')
  check('🟡' in t and 'no respondió esta vez' in t,f'[{W}] un fallo aislado se muestra en amarillo, no en rojo')
  await pg.evaluate('revisarIntermediario(true)')
  t=await pg.evaluate('lineasPx()[0]')
  check('🔴' in t,f'[{W}] si sigue fallando, entonces sí sale en rojo')
  await pg.evaluate('()=>{EST2.pxT=Date.now()-6*6e4}')
  n['modo']='ok'; r=await pg.evaluate('revisarIntermediario(false).then(r=>JSON.stringify(r))')
  check('"v":12' in r,f'[{W}] un fallo guardado se vuelve a revisar a los 5 minutos (no 6 horas)')
correr(8953,c,(412,))
