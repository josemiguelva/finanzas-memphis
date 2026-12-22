from base import *
async def c(pg,W):
  await pg.evaluate('()=>{localStorage.setItem("memphisNuVis","0");NU.vis=false}')
  movil=W<800
  await pg.evaluate('()=>{irModulo("bib");render()}'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('TB.vista')=='notas' and await pg.locator('#nu').count()==1,f'[{W}] Biblioteca abre en Notas')
  n=await pg.locator('#nuLs .nuR').count(); check(n==3,f'[{W}] lista solo notas, sin plantillas ni enlaces ({n})')
  first=await pg.evaluate('document.querySelector("#nuLs .nuR b").textContent'); check('Viaje' in first,f'[{W}] fijada primero ({first})')
  if not movil:
    libs=await pg.evaluate('[...document.querySelectorAll("#nuS [data-ns=lib] span")].map(s=>s.textContent).filter(Boolean)'); check(libs==['📔 Nota diaria','Plantillas','Trabajo','UNAL'],f'[{W}] árbol de libretas {libs}')
    await pg.click('#nuS [data-ns=lib][data-nv="Trabajo"]'); await pg.wait_for_timeout(200)
  else:
    await pg.select_option('#nuSel','lib|Trabajo'); await pg.wait_for_timeout(200)
  n=await pg.locator('#nuLs .nuR').count(); check(n==2,f'[{W}] libreta incluye sublibretas ({n})')
  # abrir y editar con guardado automático
  await pg.click('#nuLs .nuR:has-text("Ideas de clase")'); await pg.wait_for_timeout(200)
  if movil: check(await pg.evaluate('getComputedStyle(document.querySelector(".nuL")).display')=='none',f'[{W}] celular: la nota ocupa la pantalla')
  await pg.click('#nuX'); await pg.press('#nuX','End'); await pg.keyboard.type(' Más texto nuevo.'); await pg.wait_for_timeout(1000)
  r=await pg.evaluate('(()=>{const x=S.biblio.find(y=>y.id==="b1");return [x.texto.endsWith("Más texto nuevo."),x.versiones.length]})()')
  check(r==[True,1],f'[{W}] se guarda solo, con una versión anterior {r}')
  await pg.keyboard.type(' Otra frase.'); await pg.wait_for_timeout(1000)
  r=await pg.evaluate('S.biblio.find(y=>y.id==="b1").versiones.length'); check(r==1,f'[{W}] una versión por sesión ({r})')
  st=await pg.inner_text('#nuSt'); check('Guardado' in st,f'[{W}] estado guardado ({st})')
  wk=await pg.inner_text('#nuWk'); check('Cinética' in wk,f'[{W}] enlaces [[ ]] visibles')
  # [[ sugerencias
  await pg.keyboard.type(' [[Cin'); await pg.wait_for_timeout(200)
  check(await pg.locator('#nuWkP [data-wk="Cinética"]').count()==1,f'[{W}] sugiere notas al escribir [[')
  await pg.locator('#nuWkP [data-wk="Cinética"]').dispatch_event('mousedown'); await pg.wait_for_timeout(900)
  check(await pg.evaluate('S.biblio.find(y=>y.id==="b1").texto.endsWith("[[Cinética]]")'),f'[{W}] inserta el enlace')
  # mencionada en
  await pg.click('#nuWk [data-wko="Cinética"]'); await pg.wait_for_timeout(300)
  check(await pg.input_value('#nuT')=='Cinética' and 'Ideas de clase' in await pg.inner_text('#nuWk'),f'[{W}] abre la enlazada y muestra «Mencionada en»')
  # nueva nota en libreta actual, vacía no se guarda
  if movil: await pg.click('#nuBack'); await pg.wait_for_timeout(150)
  n0=await pg.evaluate('S.biblio.length'); await pg.click('#nuN'); await pg.wait_for_timeout(150)
  if movil: await pg.click('#nuBack')
  else: await pg.click('#nuLs .nuR >> nth=0')
  await pg.wait_for_timeout(200); check(await pg.evaluate('S.biblio.length')==n0,f'[{W}] nota vacía no se guarda')
  if movil and await pg.locator('#nuBack').is_visible(): await pg.click('#nuBack')
  await pg.click('#nuN'); await pg.fill('#nuT','Reunión de área'); await pg.wait_for_timeout(900)
  r=await pg.evaluate('(()=>{const x=S.biblio.find(y=>y.titulo==="Reunión de área");return x&&[x.coleccion,x.tipo]})()'); check(r==['Trabajo','nota'],f'[{W}] nueva nota en la libreta abierta {r}')
  # plantilla
  if movil: await pg.click('#nuBack'); await pg.wait_for_timeout(150)
  await pg.click('#nuNP'); await pg.wait_for_timeout(200); await pg.click('[data-npl="b4"]'); await pg.wait_for_timeout(200)
  t=await pg.input_value('#nuT'); x=await pg.input_value('#nuX'); check(t=='Acta 2026-12-22' and 'Acuerdos' in x,f'[{W}] desde plantilla ({t})')
  await pg.press('#nuX','End'); await pg.keyboard.type('revisar programa'); await pg.wait_for_timeout(900)
  check(await pg.evaluate('S.biblio.some(y=>y.titulo==="Acta 2026-12-22"&&y.etiquetas.includes("acta"))'),f'[{W}] la nota de plantilla se guarda con sus etiquetas')
  # fijar y borrar
  await pg.click('#nuPin'); await pg.wait_for_timeout(100); check(await pg.evaluate('S.biblio.find(y=>y.titulo==="Acta 2026-12-22").fijado'),f'[{W}] fijar')
  await pg.click('#nuMas'); await pg.wait_for_timeout(150); await pg.click('[data-nm=del]'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!S.biblio.some(y=>y.titulo==="Acta 2026-12-22")&&S.papelera.some(p=>p.obj&&p.obj.titulo==="Acta 2026-12-22")'),f'[{W}] borrar va a la papelera')
  # renombrar libreta mueve sublibretas
  if not movil:
    await pg.click('#nuS [data-nle="Trabajo"]'); await pg.fill('#nuLN','Universidad'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(300)
    r=await pg.evaluate('S.biblio.filter(x=>x.coleccion.startsWith("Universidad")).map(x=>x.coleccion).sort()'); check(r==['Universidad','Universidad','Universidad/UNAL'],f'[{W}] renombrar libreta {r}')
  # búsqueda
  await pg.evaluate('irSecNU("todas")'); await pg.wait_for_timeout(200)
  if movil and await pg.locator('#nuBack').is_visible(): await pg.click('#nuBack')
  await pg.fill('#nuQ','playa'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('[...document.querySelectorAll("#nuLs .nuR b")].map(b=>b.textContent)'); check(r==['Viaje'],f'[{W}] buscar dentro del texto {r}')
  await pg.fill('#nuQ',''); await pg.wait_for_timeout(300)
  # sincronización mientras escribes: no pierde el cursor
  await pg.evaluate('irSecNU("todas")'); await pg.wait_for_timeout(200); await pg.click('#nuLs .nuR:has-text("Viaje")'); await pg.wait_for_timeout(200)
  await pg.click('#nuX'); await pg.keyboard.type(' A'); await pg.evaluate('render()'); await pg.keyboard.type('B'); await pg.wait_for_timeout(900)
  check(await pg.evaluate('S.biblio.find(y=>y.id==="b3").texto.endsWith(" AB")'),f'[{W}] render mientras escribes no pierde lo escrito')
  await pg.screenshot(path=f'notas_{W}.png')
  # atajo ?ir=notas
  m=json.load(open(ROOT+'/manifest.webmanifest')); check(any('ir=notas' in s['url'] for s in m['shortcuts']),f'[{W}] acceso directo Notas en el ícono')
correr(8802,c,(1280,412))
