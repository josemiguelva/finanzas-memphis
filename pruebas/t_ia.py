from base import *
async def c(pg,W):
  async def rt(route):
    b=route.request.post_data_json
    if b['tarea']=='extraer': body='{"items":[{"tipo":"tarea","frase":"llamar al taller mañana a las 9"},{"tipo":"evento","frase":"reunión con la decana el jueves a las 3 pm"},{"tipo":"gasto","frase":"gasté 25 mil en almuerzo"}]}'
    else: body='{"texto":"- Se acordó revisar la tesis\\n- Pendiente llamar al taller"}'
    await route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=body)
  await pg.route('https://prueba.workers.dev/ia',rt)
  async def tr(route): await route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body='{"text":"bueno tengo que llamar al taller mañana a las nueve y el jueves reunión con la decana, ah y gasté veinticinco mil en el almuerzo"}')
  await pg.route('https://prueba.workers.dev/transcribir**',tr)
  await pg.evaluate('()=>{S.calext=Object.assign(S.calext||{},{proxy:"https://prueba.workers.dev",clave:"k".repeat(32)});localStorage.setItem("memphisTrAuto","1");changed()}')
  nD,nM=await pg.evaluate('[S.diario.length,S.mov.length]')
  # grabar → transcribe → propone
  await pg.evaluate('()=>{irModulo("dia");render();editarD(null)}'); await pg.wait_for_timeout(300)
  await pg.evaluate('async()=>{await adjuntarArchivos([new File([new Uint8Array(3000)],"audio_2026-12-22_1000.webm",{type:"audio/webm"})])}'); await pg.wait_for_timeout(1200)
  check(not await pg.evaluate('!!($("#ctxDlg")&&$("#ctxDlg").open)'),f'[{W}] a pedido: transcribir no manda el texto a la IA solo')
  await pg.click('#adjL .btnIAt'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('$("#ctxDlg")&&$("#ctxDlg").open'),f'[{W}] «✨ Tareas» propone tareas/eventos/gastos')
  filas=await pg.evaluate('[...document.querySelectorAll("#ctxDlg .iaP")].map(l=>l.textContent+" "+l.querySelector("input:not([type=checkbox])").value)')
  check(len(filas)==3 and any('📅' in f for f in filas) and any('💸' in f for f in filas),f'[{W}] tres propuestas con su tipo {filas}')
  await pg.click('#ctxDlg #iaA2')  # desmarca el gasto
  await pg.click('#cdOK'); await pg.wait_for_timeout(800)
  d=await pg.evaluate(f'S.diario.slice({nD}).map(e=>e.tipo+"|"+(e.titulo||e.texto)+"|"+e.fecha+"|"+(e.hora||""))'); m=await pg.evaluate(f'S.mov.length-{nM}')
  check(any('taller' in x and 'a las 09:00' in x for x in d) and any(x.startswith('evento') and 'decana' in x for x in d) and m==0,f'[{W}] agrega solo lo marcado, con fecha y hora {d} mov:{m}')
  check(await pg.evaluate('$("#dlg").open&&$("#deX").value.includes("🎙️")'),f'[{W}] el editor sigue abierto con la transcripción')
  await pg.evaluate('cerrar()')
  # menú: resumir una nota larga
  await pg.evaluate('()=>{S.diario.push({id:"lg1",tipo:"nota",titulo:"Reunión",texto:"Hablamos largo sobre la tesis. ".repeat(12),fecha:hoyISO(),hora:"11:00",franja:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:new Date().toISOString(),editado:"",fijado:false,versiones:[]});changed();TD.vista="dia";TD.fecha=hoyISO();render()}'); await pg.wait_for_timeout(400)
  await pg.click('#view [data-d="lg1"]',button='right'); await pg.wait_for_timeout(250)
  its=await pg.evaluate('[...document.querySelectorAll("#ctxMenu .cit")].map(e=>e.textContent)')
  check(any('Resumir' in i for i in its) and any('Sacar tareas' in i for i in its),f'[{W}] el menú de la nota tiene las acciones de IA')
  await pg.locator('#ctxMenu .cit',has_text='Resumir').click(); await pg.wait_for_timeout(700)
  t=await pg.evaluate('S.diario.find(e=>e.id==="lg1").texto')
  check(t.startswith('> ✨ **Resumen**\n> - Se acordó') and 'Hablamos largo' in t,f'[{W}] el resumen queda arriba de la nota')
  its=await pg.evaluate('accionesB(S.biblio.find(x=>x.texto)).filter(Array.isArray).map(a=>a[1])')
  check(any('Resumir' in i for i in its),f'[{W}] Biblioteca: «✨ Resumir» en artículos y notas')
  # exclusiones y apagado
  await pg.evaluate('()=>{S.ia={on:true,excl:["sal"]};changed()}')
  r=await pg.evaluate('iaPermite("sal")'); check(r is False,f'[{W}] Salud excluida: no se envía')
  await pg.evaluate('()=>{S.ia={on:false,excl:["sal"]};changed();TD.vista="dia";irModulo("dia");render()}'); await pg.wait_for_timeout(300)
  await pg.click('#view [data-d="lg1"]',button='right'); await pg.wait_for_timeout(250)
  its=await pg.evaluate('[...document.querySelectorAll("#ctxMenu .cit")].map(e=>e.textContent)'); await pg.keyboard.press('Escape')
  check(not any('IA' in i for i in its),f'[{W}] IA apagada: el menú no ofrece IA')
  e=await pg.evaluate('iaPedir("resumir","hola").then(()=>"",e=>e.message)'); check('apagada' in e,f'[{W}] IA apagada: no se envía nada')
  ok=await pg.evaluate('()=>{const d=document.createElement("div");d.innerHTML=\'<div class="card" id="avCard"><div id="avIn"></div></div>\';document.querySelector("#view").appendChild(d);pintarAv();const c=$("#iaCard");if(!c)return "sin tarjeta";$("#iaOn").checked=true;$("#iaXf").checked=true;$("#iaOn").dispatchEvent(new Event("change"));return JSON.stringify(S.ia)}')
  check(ok=='{"on":true,"excl":["sal","fin"]}',f'[{W}] Ajustes › IA guarda la elección {ok}')
correr(8838,c,(1280,412))
