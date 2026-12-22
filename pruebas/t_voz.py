from base import *
MOCK='''()=>{window.webkitSpeechRecognition=class{constructor(){window.__rec=this}start(){setTimeout(()=>{const r=(t,f)=>{const a=[{transcript:t}];a.isFinal=f;return a};
 this.onresult({resultIndex:0,results:[r("hola mundo",false)]});this.onresult({resultIndex:0,results:[r("hola mundo coma esto es dictado punto",true)]})},50)}stop(){this.onend&&0}};window.SpeechRecognition=window.webkitSpeechRecognition}'''
async def c(pg,W):
  hits=[]
  async def rt(route):
    hits.append(route.request.headers.get('content-type')); await route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body='{"text":"compré pan y leche para mañana"}')
  await pg.route('https://prueba.workers.dev/transcribir**',rt)
  await pg.evaluate('()=>{S.calext=Object.assign(S.calext||{},{proxy:"https://prueba.workers.dev",clave:"k".repeat(32)});localStorage.setItem("memphisTrAuto","1");changed()}')
  # 1) grabar en el editor → se transcribe solo
  await pg.evaluate('()=>{irModulo("dia");render();editarD(null)}'); await pg.wait_for_timeout(400)
  await pg.evaluate('async()=>{const b=new Uint8Array(4000).map((_,i)=>i%251);await adjuntarArchivos([new File([b],"audio_2026-12-22_1000.webm",{type:"audio/webm"})])}'); await pg.wait_for_timeout(800)
  v=await pg.evaluate('$("#deX").value'); check('🎙️ compré pan y leche' in v and hits and hits[0].startswith('audio/'),f'[{W}] al grabar se transcribe solo {v!r}')
  check(await pg.locator('#adjL .btnTr:not(.btnIAt)').count()==1,f'[{W}] el audio del editor tiene «📝 Transcribir»')
  await pg.evaluate('()=>{$("#deX").value="Nota con audio";}'); 
  b=pg.locator('#dlg button.p',has_text='Guardar').last; await b.click(); await pg.wait_for_timeout(500)
  if await pg.evaluate('$("#dlg").open'): await pg.evaluate('cerrar()')
  # 2) en la tarjeta de la Agenda: botón Transcribir agrega el texto a la entrada
  await pg.evaluate('()=>{TD.vista="dia";TD.fecha=hoyISO();render();verD(S.diario.find(e=>/Nota con audio/.test(e.texto)).id)}'); await pg.wait_for_timeout(700)
  n=await pg.locator('#dlg .btnTr').count()
  if n:
    await pg.locator('#dlg .btnTr').first.click(); await pg.wait_for_timeout(800)
  t=await pg.evaluate('(S.diario.find(e=>/Nota con audio/.test(e.texto))||{}).texto||""')
  check(n>=1 and t.count('🎙️')>=1 and 'Nota con audio' in t,f'[{W}] «Transcribir» al ver la entrada agrega el texto {n} {t!r}')
  # 3) dictado en Notas
  await pg.evaluate('()=>{if($("#dlg").open)cerrar()}'); await pg.evaluate(MOCK)
  await pg.evaluate('()=>{irModulo("bib");TB.vista="notas";render();nuevaNU()}'); await pg.wait_for_timeout(400)
  check(await pg.locator('#nuE .btnDictar').count()==1,f'[{W}] Notas tiene «🎙️ Dictar»')
  await pg.click('#nuE .btnDictar'); await pg.wait_for_timeout(400)
  v=await pg.evaluate('$("#nuX").value'); check(v.strip()=='Hola mundo, esto es dictado.',f'[{W}] el dictado escribe con puntuación {v!r}')
  await pg.click('#nuE .btnDictar'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('!VOZ.rec'),f'[{W}] «Parar» detiene el dictado')
correr(8835,c,(1280,412))
