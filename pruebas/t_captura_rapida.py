from base import *
import base
# Audio y foto rápidos: captura cifrada en el teléfono → nota de la Agenda con fecha, hora y lugar → transcripción automática
# con título (y respaldo si el intermediario es viejo o no hay internet). Datos y servidor sintéticos; micrófono falso.
TX="tengo que mandar un correo a la coordinadora sobre las notas del curso y revisar la lista de estudiantes"
async def ruta(route):
  u=route.request.url;h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
  if route.request.method=="OPTIONS": return await route.fulfill(status=204,headers=h)
  if '/transcribir' in u:
    RUTAS.append(u); return await route.fulfill(status=200,content_type='application/json',body=json.dumps({"text":TX}),headers=h)
  if '/ia' in u:
    b=json.loads(route.request.post_data or "{}")
    if b.get("tarea")=="titulo" and IA_NUEVA[0]: return await route.fulfill(status=200,content_type='application/json',body=json.dumps({"texto":"«Correo a la coordinadora.»"}),headers=h)
    return await route.fulfill(status=400,body="Tarea no válida",headers=h)
  await route.fulfill(status=404,body="no",headers=h)
RUTAS=[];IA_NUEVA=[True]
PUT='''async([id,obj,estado,act])=>{const bytes=new Uint8Array(4000).map((_,i)=>i%251);await capPut({id,estado,t:obj.t,act:act||Date.now(),...(await capCifrar(obj,bytes))});return !!(await capGet(id))}'''
async def c(pg,W):
  RUTAS.clear()
  await pg.context.route('https://memphis-cap.workers.dev/**',ruta)
  await pg.evaluate('''()=>{const ah=new Date().toISOString();S.fichas=(S.fichas||[]).filter(f=>!/^zc/.test(f.id));S.fichas.push({id:"zcL",nombre:"Casa de prueba",tipo:"lugar",alias:[],nota:"",datos:{geo:{lat:4.64,lon:-74.08}},editado:ah});
    S.calext=Object.assign(S.calext||{},{proxy:"https://memphis-cap.workers.dev",clave:"clave-de-prueba-123456789"});S.ia={on:true,excl:["sal"]};localStorage.removeItem("memphisTrPend");localStorage.removeItem("memphisTrModelo");changed()}''')
  check(await pg.evaluate('!!localStorage.getItem("memphisNotaPub")'),f'[{W}] Memphis deja la llave pública para cifrar las capturas')
  t0=1766415600000  # 2025-12-22 10:00 Bogotá
  ok=await pg.evaluate(PUT,["zcA1",{"tipo":"audio","dest":"diario","t":t0,"dur":12,"mime":"audio/webm","texto":"","geo":{"lat":4.6401,"lon":-74.0801,"acc":20}},"lista",0])
  check(ok,f'[{W}] la captura de audio queda guardada (cifrada) en el teléfono')
  rec=await pg.evaluate('capGet("zcA1").then(r=>({plano:!!r.plano,mct:!!r.mct,wk:!!r.wk}))')
  check(rec=={"plano":False,"mct":True,"wk":True},f'[{W}] el audio y sus datos van cifrados {rec}')
  IA_NUEVA[0]=True
  await pg.evaluate('()=>recogerNotas()'); await pg.wait_for_timeout(2500)
  e=await pg.evaluate('JSON.stringify((S.diario||[]).find(x=>x.id==="zcA1")||null)')
  d=json.loads(e)
  check(d and d['tipo']=='nota' and d['hora']=='10:00' and d['lugar']=='Casa de prueba' and d['adjuntos'] and d['adjuntos'][0]['mime']=='audio/webm' and d['adjuntos'][0].get('dur')==12,f'[{W}] queda como nota de la Agenda con hora, lugar conocido y el audio adjunto {e[:160]}')
  check(d['adjuntos'][0].get('trans')==1 and TX in d['texto'] and 'pendiente' not in d['texto'],f'[{W}] se transcribe sola cuando hay internet')
  check(d['titulo']=='Correo a la coordinadora',f'[{W}] la IA le pone título ({d["titulo"]!r})')
  check(await pg.evaluate('capGet("zcA1").then(r=>!r)'),f'[{W}] la captura se borra del teléfono solo después de quedar en tus datos')
  # intermediario viejo (sin «titulo»): título con las primeras palabras; modelo Nova-3 pedido por la URL
  IA_NUEVA[0]=False
  await pg.evaluate(PUT,["zcA2",{"tipo":"audio","dest":"diario","t":t0+60000,"dur":5,"mime":"audio/webm","texto":""},"lista",0])
  await pg.evaluate('()=>recogerNotas()'); await pg.wait_for_timeout(2500)
  d=json.loads(await pg.evaluate('JSON.stringify(S.diario.find(x=>x.id==="zcA2"))'))
  check(d['titulo'].startswith('Tengo que mandar un correo') and d['lugar']=='',f'[{W}] sin la IA de títulos, el título son las primeras palabras ({d["titulo"]!r}); sin ubicación no inventa lugar')
  check(all('modelo=nova3' in u for u in RUTAS),f'[{W}] Nova-3 es el modelo de voz por defecto')
  await pg.evaluate('()=>localStorage.setItem("memphisTrModelo","whisper")');RUTAS.clear()
  await pg.evaluate(PUT,["zcA6",{"tipo":"audio","dest":"diario","t":t0+90000,"dur":2,"mime":"audio/webm","texto":""},"lista",0])
  await pg.evaluate('()=>recogerNotas()'); await pg.wait_for_timeout(2500)
  check(RUTAS and not any('modelo=' in u for u in RUTAS),f'[{W}] elegir Whisper en Ajustes deja de pedir Nova-3')
  # sin internet: queda pendiente y se transcribe al volver
  await pg.context.set_offline(True)
  await pg.evaluate(PUT,["zcA3",{"tipo":"audio","dest":"diario","t":t0+120000,"dur":3,"mime":"audio/webm","texto":"","geo":{"lat":4.70,"lon":-74.05,"acc":10}},"lista",0])
  await pg.evaluate('()=>recogerNotas()'); await pg.wait_for_timeout(2000)
  d=json.loads(await pg.evaluate('JSON.stringify(S.diario.find(x=>x.id==="zcA3"))'))
  check('Transcripción pendiente' in d['texto'] and 'openstreetmap.org/?mlat=4.7' in d['texto'] and await pg.evaluate('JSON.parse(localStorage.getItem("memphisTrPend")).some(x=>x.d==="zcA3")'),f'[{W}] sin internet queda la nota con el audio, la ubicación y «transcripción pendiente»')
  await pg.context.set_offline(False); await pg.evaluate('()=>window.dispatchEvent(new Event("online"))'); await pg.wait_for_timeout(3500)
  d=json.loads(await pg.evaluate('JSON.stringify(S.diario.find(x=>x.id==="zcA3"))'))
  check(TX in d['texto'] and 'pendiente' not in d['texto'] and not await pg.evaluate('JSON.parse(localStorage.getItem("memphisTrPend")).length'),f'[{W}] al volver internet se transcribe sola')
  # foto con texto, y grabación que quedó a medias (la app se cerró)
  await pg.evaluate(PUT,["zcF1",{"tipo":"foto","dest":"diario","t":t0+180000,"mime":"image/jpeg","nombre":"foto.jpg","texto":"Tablero de la clase"},"lista",0])
  await pg.evaluate(PUT,["zcA4",{"tipo":"audio","dest":"diario","t":t0+240000,"dur":40,"mime":"audio/webm","texto":""},"borrador",1000])
  await pg.evaluate('()=>recogerNotas()'); await pg.wait_for_timeout(2500)
  f=json.loads(await pg.evaluate('JSON.stringify(S.diario.find(x=>x.id==="zcF1"))'));a=json.loads(await pg.evaluate('JSON.stringify(S.diario.find(x=>x.id==="zcA4")||null)'))
  check(f and f['adjuntos'][0]['mime']=='image/jpeg' and f['texto'].startswith('Tablero de la clase'),f'[{W}] la foto rápida queda como nota con su texto')
  check(a and 'recuperada' in a['texto'],f'[{W}] una grabación que quedó a medias se recupera como nota')
  # ＋ con Audio rápido y Foto rápida; transcripción automática apagada
  if W<768:
    await pg.evaluate('()=>irModulo("ini")'); await pg.wait_for_timeout(400); await pg.click('#fabMas'); await pg.wait_for_timeout(400)
    t=await pg.evaluate('($("#fabSheet")||{}).textContent||""')
    check('Audio rápido' in t and 'Foto rápida' in t,f'[{W}] el botón ＋ ofrece Audio rápido y Foto rápida')
    await pg.evaluate('()=>{const s=$("#fabSheet");if(s)s.remove()}')
  await pg.evaluate('()=>localStorage.setItem("memphisTrRapida","0")')
  await pg.evaluate(PUT,["zcA5",{"tipo":"audio","dest":"diario","t":t0+300000,"dur":2,"mime":"audio/webm","texto":""},"lista",0])
  await pg.evaluate('()=>recogerNotas()'); await pg.wait_for_timeout(2000)
  d=json.loads(await pg.evaluate('JSON.stringify(S.diario.find(x=>x.id==="zcA5"))'))
  check('Sin transcribir' in d['texto'] and not d['adjuntos'][0].get('trans'),f'[{W}] con la transcripción automática apagada, queda a pedido')
  await pg.evaluate('()=>{localStorage.removeItem("memphisTrRapida");localStorage.removeItem("memphisTrModelo");S.diario=S.diario.filter(x=>!/^zc/.test(x.id));S.fichas=S.fichas.filter(f=>!/^zc/.test(f.id));changed()}')
correr(8944,c,(412,1280))
# ---- la ⚡ Nota rápida (sin contraseña): grabar con micrófono falso y tomar la ubicación
async def nota():
  srv=subprocess.Popen(['python3','-m','http.server','8945','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
      ctx=await b.new_context(viewport={'width':412,'height':860},permissions=['microphone','geolocation'],geolocation={'latitude':4.64,'longitude':-74.08});pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('http://localhost:8945/nota.html?audio=1');await pg.wait_for_timeout(3500)
      check(await pg.evaluate('!!document.getElementById("capPanel")&&/Grabando/.test(document.getElementById("capPanel").textContent)'),'nota.html?audio=1 (atajo del ícono) empieza a grabar solo')
      check('Ubicación tomada' in await pg.evaluate('document.getElementById("capPanel").textContent'),'toma la ubicación')
      await pg.click('#capOk');await pg.wait_for_timeout(1000)
      check('Audio guardado' in await pg.evaluate('(document.getElementById("capPanel")||{}).textContent||""'),'confirma «Audio guardado»')
      await pg.wait_for_timeout(1500)
      r=await pg.evaluate('capDB().then(db=>new Promise(ok=>{const q=db.transaction("pend").objectStore("pend").getAll();q.onsuccess=()=>ok(q.result.map(x=>({e:x.estado,t:(x.plano||{}).tipo,g:!!(x.plano||{}).geo,m:x.media?x.media.byteLength:0})))}))')
      check(len(r)==1 and r[0]['e']=='lista' and r[0]['t']=='audio' and r[0]['g'] and r[0]['m']>500,f'guarda el audio con la ubicación en el teléfono (sin llave, como la nota de texto) {r}')
      check(not errs,f'sin errores {errs[:2]}')
      await b.close()
  finally: srv.terminate()
asyncio.run(nota());print('RESULTADO:','TODO OK' if not fails else f'{len(fails)} fallos')
