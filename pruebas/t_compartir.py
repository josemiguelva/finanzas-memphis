from base import *
import re
KV={}
CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'X-Memphis-Clave, Content-Type','Access-Control-Allow-Methods':'GET, POST, OPTIONS'}
async def mock(route):
  r=route.request; u=r.url.split('workers.dev')[1]
  if r.method=='OPTIONS': return await route.fulfill(status=204,headers=CORS)
  def J(o,s=200): return route.fulfill(status=s,headers={**CORS,'Content-Type':'application/json'},body=json.dumps(o))
  m=re.match(r'^/comp/([\w-]+)(/aporte|/publicar|/borrar|/aportes|/aportes/ok)?$',u)
  if not m: return await route.fulfill(status=404,headers=CORS,body='no')
  i,a=m.group(1),m.group(2); priv=a in ('/publicar','/borrar','/aportes','/aportes/ok')
  if priv and r.headers.get('x-memphis-clave')!='clave-de-prueba-123456789': return await route.fulfill(status=403,headers=CORS,body='Clave incorrecta')
  if a is None:
    o=KV.get(i); return await (J(o) if o else route.fulfill(status=404,headers=CORS,body='Este enlace ya no existe'))
  if a=='/publicar': b=json.loads(r.post_data); KV[i]={'c':b['c'],'iv':b['iv'],'aportes':b['aportes'],'t':1,'ap':KV.get(i,{}).get('ap',{})}; return await J({'ok':True})
  if a=='/borrar': KV.pop(i,None); return await J({'ok':True})
  if a=='/aporte':
    o=KV.get(i)
    if not o or not o['aportes']: return await route.fulfill(status=403,headers=CORS,body='Este plan es solo para ver')
    b=json.loads(r.post_data); o['ap']['a%d'%len(o['ap'])]=b; return await J({'ok':True})
  if a=='/aportes': o=KV.get(i,{'ap':{}}); return await J({'aportes':[{'id':k,'c':v['c'],'iv':v['iv'],'t':1} for k,v in o['ap'].items()]})
  if a=='/aportes/ok':
    for k in json.loads(r.post_data)['ids']: KV.get(i,{'ap':{}})['ap'].pop(k,None)
    return await J({'ok':True})
async def c(pg,W):
  KV.clear(); await pg.context.route('https://memphis-test.workers.dev/**',mock)
  await pg.evaluate('''()=>{S.calext=Object.assign(S.calext||{},{proxy:"https://memphis-test.workers.dev",clave:"clave-de-prueba-123456789"});
    S.grupos=[{id:"g1",nombre:"Paseo al río",tipo:"paseo",desde:"2026-12-20",hasta:"2026-12-21",lugar:"Río",personas:[{id:"pa",n:"Ana",ficha:""},{id:"pb",n:"Luis",ficha:""}],moneda:"COP",presupuesto:0,nota:"",cerrado:false,creado:"2026",editado:"",plan:[{id:"p1",t:"Asado",fecha:"2026-12-20",hora:"13:00",hecho:false,tipo:"plan"}]}];
    S.gcomp=[{id:"x1",grupo:"g1",tipo:"gasto",fecha:"2026-12-20",concepto:"Almuerzo",monto:90000,pago:"yo",partes:{yo:30000,pa:30000,pb:30000},de:"",a:"",movId:"",modo:"igual",nota:"secreto",creado:"1",editado:""}];
    changed();irModulo("via");VI.vista="grupo";VI.g="g1";VI.sub="gastos";render()}''')
  await pg.wait_for_timeout(400)
  await pg.click('#cpB'); await pg.wait_for_timeout(300); await pg.fill('#cpN','JM'); await pg.check('#cpA')
  await pg.locator('#dlg button.p').last.click(); await pg.wait_for_timeout(1500)
  comp=await pg.evaluate('S.grupos[0].comp'); check(comp and len(KV)==1 and KV[comp['id']]['aportes'],f'[{W}] crear enlace publica en el intermediario')
  raw=json.dumps(KV[comp['id']]); check('Almuerzo' not in raw and 'Ana' not in raw and comp['k'] not in raw,f'[{W}] el intermediario solo ve texto cifrado (ni la llave)')
  enlace=await pg.evaluate('cpEnlace(S.grupos[0])'); check('/plan.html#' in enlace and '@memphis-test.workers.dev' in enlace,f'[{W}] enlace con la llave después del # ({enlace[:60]}…)')
  # visor público
  v=await pg.context.new_page(); verr=[]; v.on('pageerror',lambda e:verr.append(str(e))); v.on('console',lambda m: m.type=='error' and verr.append(m.text))
  await v.goto(enlace.replace('https://josemiguelva.github.io/finanzas-memphis',f'http://localhost:8870')); await v.wait_for_timeout(1500)
  t=await v.inner_text('#app'); check('Paseo al río' in t and 'Almuerzo' in t and 'Asado' in t and 'JM' in t,f'[{W}] el visor descifra y muestra el plan')
  check('secreto' not in t and 'Río' not in t,f'[{W}] no se comparte la nota del gasto ni el lugar (desmarcado)')
  check('Luis → JM' in t or 'Ana → JM' in t,f'[{W}] el visor muestra quién le debe a quién')
  await v.select_option('#soy','pa'); await v.wait_for_timeout(300)
  await v.click('#pG'); await v.fill('#fC','Taxi'); await v.fill('#fV','30.000'); await v.uncheck('[data-e="pb"]'); await v.click('#dOk'); await v.wait_for_timeout(800)
  await v.click('#pI'); await v.fill('#fT','Llevar linterna'); await v.select_option('#fL','llevar'); await v.click('#dOk'); await v.wait_for_timeout(800)
  check(len(KV[comp['id']]['ap'])==2 and 'Taxi' not in json.dumps(KV[comp['id']]['ap']),f'[{W}] las propuestas llegan cifradas')
  check(not verr,f'[{W}] visor sin errores {verr[:2]}')
  # dueño aprueba
  await pg.evaluate('cpTraerAportes(true)'); await pg.wait_for_timeout(800)
  check(await pg.locator('.cpAp [data-cpok]').count()==2,f'[{W}] aparecen las 2 propuestas por aprobar')
  txt=await pg.inner_text('.cpAp'); check('Taxi' in txt and 'Ana' in txt,f'[{W}] la propuesta dice quién y qué')
  await pg.locator('.cpAp [data-cpok]').first.click(); await pg.wait_for_timeout(800)
  await pg.locator('.cpAp [data-cpok]').first.click(); await pg.wait_for_timeout(800)
  B=await pg.evaluate('saldosGrupo("g1")'); P=await pg.evaluate('S.grupos[0].plan.map(p=>p.t+"|"+p.tipo)')
  check(abs(B['pa']-(-30000+15000))<1 and 'Llevar linterna|llevar' in P,f'[{W}] aprobar suma a saldos y al plan {B} {P}')
  check(len(KV[comp['id']]['ap'])==0,f'[{W}] lo aprobado se borra del intermediario')
  # republica sola al cambiar
  await pg.wait_for_timeout(6000); await v.reload(); await v.wait_for_timeout(1500)
  t=await v.inner_text('#app'); check('Taxi' in t,f'[{W}] el enlace se actualiza solo tras aprobar')
  # solo ver
  await pg.evaluate('()=>{S.grupos[0].comp.aportes=false;cpPublicar(S.grupos[0],true)}'); await pg.wait_for_timeout(1000); await v.reload(); await v.wait_for_timeout(1500)
  check(await v.locator('#pG').count()==0,f'[{W}] en «solo ver» no hay botones para proponer')
  # dejar de compartir
  await pg.click('#cpB'); await pg.wait_for_timeout(300); await pg.locator('#dlg button',has_text='Dejar de compartir').click(); await pg.wait_for_timeout(1000)
  check(len(KV)==0 and not await pg.evaluate('!!S.grupos[0].comp'),f'[{W}] dejar de compartir borra todo')
  await v.reload(); await v.wait_for_timeout(1200); check('No se pudo abrir' in await v.inner_text('#app'),f'[{W}] el enlace deja de funcionar')
  await v.close()
correr(8870,c,(1280,412))
