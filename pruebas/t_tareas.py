from base import *
async def c(pg,W):
  await pg.evaluate('()=>{localStorage.setItem("memphisNuVis","0");NU.vis=false}')
  movil=W<800
  await pg.evaluate('''()=>{const x=S.biblio.find(y=>y.id==="b1");x.texto="Plan de clase\\n- [x] Reservar laboratorio\\n- [ ] Comprar reactivos";
    S.diario.push({id:"dt1",tipo:"nota",titulo:"",texto:"- [ ] Pagar inscripción hoy",fecha:restarDias(hoyISO(),2),hora:"10:00",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:new Date().toISOString(),editado:"",fijado:false,versiones:[]});
    changed();irModulo("bib");TB.vista="notas";NU.sec="todas";render()}''')
  await pg.wait_for_timeout(400)
  # escribir una tarea nueva con fecha relativa: se fija como fecha
  await pg.click('#nuLs .nuR:has-text("Ideas de clase")'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>{const X=$("#nuX");X.focus();X.setSelectionRange(13,13)}')
  await pg.keyboard.press('Enter'); await pg.keyboard.type('- [ ] Enviar programa a Pedro mañana 9:00'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(900)
  t=await pg.evaluate('S.biblio.find(y=>y.id==="b1").texto'); check('Enviar programa a Pedro 23/12 9:00' in t,f'[{W}] «mañana» se fija como 23/12 {t[:80]!r}')
  if movil: await pg.click('#nuBack'); await pg.wait_for_timeout(150)
  if not movil:
    cnt=await pg.inner_text('#nuS [data-ns="tareas"] i'); check(cnt.strip()=='1',f'[{W}] contador de vencidas en Tareas ({cnt})')
    await pg.click('#nuS [data-ns="tareas"]')
  else:
    await pg.select_option('#nuSel','tareas|')
  await pg.wait_for_timeout(300)
  gr=await pg.evaluate('[...document.querySelectorAll("#nuLs .nuTg")].map(g=>g.textContent.replace(/\\s+/g," ").trim())'); check(any('Vencidas' in g for g in gr) and any('Próximas' in g for g in gr) and any('Sin fecha' in g for g in gr),f'[{W}] grupos de tareas {gr}')
  r=await pg.inner_text('#nuLs'); check('Enviar programa' in r and '9:00' in r and '🔔' in r,f'[{W}] tarea con fecha, hora y aviso')
  await pg.click('#nuLs [data-ntk="b:b1"]:has-text("Comprar reactivos") input'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('S.biblio.find(y=>y.id==="b1").texto.includes("- [x] Comprar reactivos")'),f'[{W}] marcar desde Tareas cambia la nota')
  await pg.click('#nuLs [data-ntk="b:b1"]:has-text("Enviar programa") .nuT1b'); await pg.wait_for_timeout(300)
  check(await pg.input_value('#nuT')=='Ideas de clase',f'[{W}] tocar la tarea abre su nota')
  n=await pg.locator('#nuTar [data-nti]').count(); check(n==3,f'[{W}] tareas de esta nota ({n})')
  chip=await pg.inner_text('#nuTar'); check('9:00 🔔' in chip,f'[{W}] fecha y aviso en la nota')
  await pg.click('#nuTar [data-nti="1"]'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('S.biblio.find(y=>y.id==="b1").texto.includes("- [x] Enviar programa")') and await pg.evaluate('$("#nuX").value.includes("- [x] Enviar programa")'),f'[{W}] marcar en la nota')
  await pg.click('#nuLeer'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('!$("#nuLeerV").hidden&&$("#nuX").hidden'),f'[{W}] modo lectura')
  await pg.click('#nuLeerV [data-tarea="1"]'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('S.biblio.find(y=>y.id==="b1").texto.includes("- [ ] Enviar programa")'),f'[{W}] casilla en lectura desmarca')
  await pg.click('#nuLeer'); await pg.wait_for_timeout(100)
  # avisos: la tarea va con sus datos
  r=await pg.evaluate('(()=>{const L=listaAvisos().filter(a=>a.tarea);return L.map(a=>[a.id,a.tarea.key,a.tarea.txt])})()')
  check(len(r)==1 and r[0][1]=='b:b1' and 'Enviar programa' in r[0][2],f'[{W}] el aviso lleva la tarea {r}')
  # «Hecha» desde la notificación
  await pg.evaluate('''()=>{S.telegram={token:"123:"+"a".repeat(35),chat:"777"};S.calext=Object.assign(S.calext||{},{proxy:"https://w.test",clave:"x".repeat(24)});const T=todasTareas().find(t=>t.key==="b:b1"&&/Enviar/.test(t.texto));
    window.__f=window.fetch;window.__ok=0;window.fetch=async(u,o)=>{u=String(u);if(u.includes("/avisos/acciones/ok")){window.__ok++;return new Response("{}")}if(u.includes("/avisos/acciones"))return new Response(JSON.stringify({acciones:[{id:"x",acc:"hecha",t:5,tarea:{key:T.key,linea:T.linea,txt:T.texto}}]}));return new Response("{}")};NT.ult=0}''')
  await pg.evaluate('recogerAcciones()'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('[S.biblio.find(y=>y.id==="b1").texto.includes("- [x] Enviar programa"),window.__ok]'); check(r==[True,1],f'[{W}] «Hecha» de la notificación marca la nota {r}')
  await pg.evaluate('()=>{window.fetch=window.__f}')
  # orden por título
  await pg.evaluate('irSecNU("todas")'); await pg.wait_for_timeout(200)
  if movil and await pg.locator('#nuBack').is_visible(): await pg.click('#nuBack')
  await pg.select_option('#nuOrd','titulo'); await pg.wait_for_timeout(200)
  r=await pg.evaluate('[...document.querySelectorAll("#nuLs .nuR b")].map(b=>b.textContent).filter(t=>!t.startsWith("📔"))'); check(r==['Viaje','Cinética','Ideas de clase'],f'[{W}] orden por título (fijada primero) {r}')
  await pg.select_option('#nuOrd','editado')
  # tarjeta de notificaciones en Ajustes
  await pg.evaluate('()=>{const v=$("#view");v.innerHTML=tarjetaAvisos();pintarAv()}'); await pg.wait_for_timeout(400)
  check(await pg.locator('#ntCard #ntSi, #ntCard #ntNo').count()>=1,f'[{W}] tarjeta de notificaciones en Ajustes')
  await pg.screenshot(path=f'nt_{W}.png')
  await pg.evaluate('()=>{irModulo("bib");TB.vista="notas";NU.sec="tareas";render()}'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'tar_{W}.png')
correr(8805,c,(1280,412))
