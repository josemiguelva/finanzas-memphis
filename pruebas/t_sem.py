from base import *
from poblar import poblar
# vectores falsos: bolsa de palabras «semánticas» (enzima≈cinética≈proteína; carro≈taller≈mecánico)
VEC='''(t)=>{const G=[["enzim","cinétic","michaelis","proteín","seminario","catálisis"],["taller","carro","mecánic","llanta","frenos"],["parque","ana","paseo"],["luz","pagar","factura"]];t=t.toLowerCase();const v=G.map(g=>g.filter(w=>t.includes(w)).length);v.push(0.05);return v}'''
async def c(pg,W):
  env=[]
  await pg.expose_function('vecPy',lambda x:None)
  async def rt(route):
    b=route.request.post_data_json
    if b['tarea']=='vectores':
      env.append(len(b['textos']))
      v=await pg.evaluate(f'(T)=>T.map({VEC})',b['textos'])
      await route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=__import__('json').dumps({'v':v}))
    else: await route.fulfill(status=400,body='x')
  await pg.route('https://prueba.workers.dev/ia',rt)
  await poblar(pg)
  await pg.evaluate('()=>{S.calext=Object.assign(S.calext||{},{proxy:"https://prueba.workers.dev",clave:"k".repeat(32)});S.ia={on:true,excl:["sal"]};changed();irModulo("ini");render()}')
  await pg.evaluate('abrirBusquedaG()'); await pg.wait_for_timeout(300)
  check(await pg.locator('#gbSem').count()==1,f'[{W}] el buscador tiene «🧠»')
  await pg.fill('#gbQ','frenos del carro'); await pg.click('#gbSem'); await pg.wait_for_timeout(1500)
  r=await pg.evaluate('[...document.querySelectorAll("#gbR [data-gk]")].map(a=>a.textContent)')
  check(r and 'taller' in r[0].lower(),f'[{W}] encuentra «llamar al taller» buscando «frenos del carro» {r[:3]}')
  primero=sum(env); await pg.fill('#gbQ','seminario de proteínas'); await pg.click('#gbSem'); await pg.wait_for_timeout(1200)
  r=await pg.evaluate('[...document.querySelectorAll("#gbR [data-gk]")].map(a=>a.textContent)')
  check(r and any('Cinética' in x or 'enzimas' in x.lower() for x in r[:3]),f'[{W}] «seminario de proteínas» encuentra lo de enzimas {r[:3]}')
  check(sum(env)-primero==1,f'[{W}] la segunda búsqueda solo envía la pregunta ({sum(env)-primero})')
  n=await pg.evaluate('semTodos().then(M=>[...M.keys()].filter(k=>k.startsWith("s:")).length)'); check(n==0,f'[{W}] nada de Salud en las huellas')
  await pg.evaluate('()=>{S.ia.on=false;$("#gbDlg").close();abrirBusquedaG()}'); await pg.wait_for_timeout(200)
  check(await pg.locator('#gbSem').count()==0,f'[{W}] IA apagada: sin «🧠»')
correr(8844,c,(1280,))
