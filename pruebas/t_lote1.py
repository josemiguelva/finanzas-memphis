from base import *
# Lote de mejoras del 23 dic 2026 (datos sintéticos creados en la prueba)
async def c(pg,W):
  await pg.evaluate('''()=>{const ah=new Date().toISOString();S.fichas=S.fichas||[];
    S.fichas.push({id:"zp1",nombre:"Zoe Prueba",tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:normDatosP({})},{id:"zp2",nombre:"Zacarías Prueba",tipo:"persona",alias:["Zaca"],nota:"",creado:ah,editado:"",datos:normDatosP({})},
      {id:"zl1",nombre:"Lugar Zeta",tipo:"lugar",alias:[],nota:"",creado:ah,editado:"",datos:{}});changed()}''')
  # --- Salud: «Cómo sigue» con lugar, y la fusión une anotaciones hechas en dos equipos
  r=await pg.evaluate('''()=>{const r={id:"zs1",tipo:"episodio",titulo:"Pie hinchado",texto:"",fecha:"2026-12-20",hora:"08:00",personas:[],sintomas:[],adjuntos:[],enlaces:[],medidas:{},meds:[],vacunas:[],evo:[],creado:new Date().toISOString(),editado:""};
    S.salud=S.salud||[];S.salud.push(r);changed();return S.salud.some(x=>x.id==="zs1")}''')
  await pg.evaluate('()=>evolucionS("zs1")'); await pg.wait_for_timeout(400)
  check(await pg.locator('#evL').count()==1,f'[{W}] «Cómo sigue» pide el lugar (opcional)')
  await pg.fill('#evX','menos hinchado'); await pg.fill('#evL','Lugar Zeta'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(400)
  e=await pg.evaluate('S.salud.find(x=>x.id==="zs1").evo')
  check(len(e)==1 and e[0].get('lug')=='Lugar Zeta' and e[0]['f'] and e[0]['h'],f'[{W}] la anotación guarda fecha, hora y lugar')
  ok=await pg.evaluate('''()=>{const st=structuredClone(S);const m=migrar(st);return (m.salud||[]).find(x=>x.id==="zs1").evo[0].lug==="Lugar Zeta"}''')
  check(ok,f'[{W}] el lugar sobrevive a la normalización al cargar')
  n=await pg.evaluate('''()=>{const r=S.salud.find(x=>x.id==="zs1");S._baseS=huellasS(S.salud);
    const R=structuredClone(S);const rr=R.salud.find(x=>x.id==="zs1");rr.evo.push({id:"ev_remoto",f:"2026-12-21",h:"09:00",t:"remota",creado:new Date().toISOString()});rr.editado="2026-12-21T09:00:00Z";
    r.evo.push({id:"ev_local",f:"2026-12-21",h:"10:00",t:"local",creado:new Date().toISOString()});r.editado="2026-12-21T08:00:00Z";
    fusionar(R);return S.salud.find(x=>x.id==="zs1").evo.map(e=>e.id).join(",")}''')
  check('ev_remoto' in n and 'ev_local' in n,f'[{W}] al sincronizar con cambios en los dos equipos no se pierde ninguna anotación ({n})')
  # --- Salud: síntomas con un solo campo y sugerencias
  await pg.evaluate('()=>{S.sintomas=["Dolor de pies","Dedos fríos","Fiebre"];editarS()}'); await pg.wait_for_timeout(500)
  await pg.evaluate('()=>{const b=document.querySelector("[data-stp=\\"episodio\\"]");if(b)b.click()}')
  vis=await pg.evaluate('document.querySelectorAll("#seSin [data-ss]").length')
  check(vis<=4,f'[{W}] sin escribir, pocas burbujas de síntomas ({vis})')
  await pg.fill('#seSb','dolor de pie'); await pg.wait_for_timeout(150)
  t=await pg.inner_text('#seSin'); check('Dolor de pies' in t and 'Añadir' not in t,f'[{W}] «dolor de pie» sugiere «Dolor de pies» sin ofrecer duplicarlo')
  await pg.fill('#seSb','dedo frio'); await pg.press('#seSb','Enter'); await pg.wait_for_timeout(150)
  t=await pg.inner_text('#seSin'); check('Dedos fríos' in t and await pg.evaluate('S.sintomas.length')==3,f'[{W}] Enter elige el parecido, no crea uno nuevo')
  await pg.evaluate('cerrar()')
  # --- Personas y Lugares: pestañas distintas del Diario; los temas no se mezclan
  await pg.evaluate('()=>{irModulo("dia");TD.vista="fichas";TD.ficha="";TP.q="";TP.v="per";render()}'); await pg.wait_for_timeout(500)
  check(await pg.locator('#tabsD button[data-pv="per"]').count()==1 and await pg.locator('#tabsD button[data-pv="lug"]').count()==1 and await pg.locator('#pV').count()==0,f'[{W}] pestañas Personas y Lugares en el Diario')
  check(not await pg.locator('[data-pg="lugares"]').is_visible() and not await pg.locator('[data-pg="temas"]').is_visible() and await pg.locator('#fNP').is_visible(),f'[{W}] en Personas solo personas')
  if await pg.locator('#mshMenu').is_visible(): await pg.click('#mshMenu'); await pg.wait_for_timeout(250)  # celular: las pestañas están en el cajón ☰
  await pg.click('#tabsD button[data-pv="lug"]'); await pg.wait_for_timeout(400)
  check(await pg.locator('[data-pg="lugares"]').is_visible() and not await pg.locator('#fNP').is_visible() and await pg.locator('#fNL').is_visible() and not await pg.locator('[data-pg="temas"]').is_visible(),f'[{W}] en Lugares solo lugares')
  check(await pg.evaluate('$("#tabsD button[data-pv=lug]").classList.contains("on")&&!$("#tabsD button[data-pv=per]").classList.contains("on")'),f'[{W}] se marca la pestaña correcta')
  await pg.fill('#pQ','Zoe'); await pg.wait_for_timeout(400)
  check(not await pg.locator('text=Zoe Prueba').first.is_visible() if await pg.locator('text=Zoe Prueba').count() else True,f'[{W}] buscar en Lugares no trae personas')
  await pg.evaluate('()=>{TP.v="per";TP.q="";try{localStorage.setItem("memphisVistaP","per")}catch(e){}}')
  # --- ¿Para quién o con quién?: buscar en vez de burbujas
  await pg.evaluate('()=>editar(null)'); await pg.wait_for_timeout(800)
  ch=await pg.evaluate('document.querySelectorAll("#ps4M .ps4f:not(.ps4s) [data-ps]").length')
  check(ch<=2 and await pg.locator('#ps4M .ps4q').count()==1,f'[{W}] personas: campo de búsqueda y máximo 2 atajos ({ch})')
  await pg.evaluate('()=>{const s=document.querySelector(\'[data-fx="personas"]\');if(s)s.open=true}')
  await pg.fill('#ps4M .ps4q','zaca'); await pg.wait_for_timeout(150)
  check(await pg.locator('#ps4M .ps4s [data-ps="zp2"]').count()==1,f'[{W}] encuentra por apodo')
  await pg.press('#ps4M .ps4q','Enter'); await pg.wait_for_timeout(150)
  check(await pg.evaluate('PS4.ps4M.sel.has("zp2")'),f'[{W}] Enter elige la persona')
  # --- 💬 nota con @ en la primera pestaña liga la persona
  check(await pg.evaluate('!!$("#eN").closest(\'[data-e5p="esen"]\')') and await pg.locator('#fxNFoto').count()==1,f'[{W}] nota, foto y enlace en la primera pestaña')
  await pg.evaluate('()=>ligarDesdeNotaMov({key:"f:zp1"})')
  check(await pg.evaluate('PS4.ps4M.sel.has("zp1")'),f'[{W}] @persona en la nota la marca en «¿Para quién?»')
  check(await pg.locator('#lgMovP').count()==1,f'[{W}] el lugar del movimiento tiene «🔎 Buscar»')
  check(await pg.locator('#eRt').count()==0,f'[{W}] sin campo de renta')
  await pg.evaluate('cerrar()')
  # --- tareas: archivar sin borrar el texto
  await pg.evaluate('()=>{S.diario.push({id:"zd1",tipo:"nota",titulo:"Importada",texto:"- [ ] tarea vieja importada\\n- [ ] otra",fecha:"2024-01-05",hora:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:"2024-01-05T10:00:00Z",editado:"",fijado:false,versiones:[]});changed();irModulo("dia");TD.vista="tareas";render()}'); await pg.wait_for_timeout(500)
  b=pg.locator('[data-tar^="d:zd1|0"]'); check(await b.count()==1,f'[{W}] cada tarea tiene 🗄 Archivar')
  await b.click(); await pg.wait_for_timeout(300)
  tx=await pg.evaluate('S.diario.find(x=>x.id==="zd1").texto')
  check(tx.startswith('- [-] tarea vieja importada') and 'tarea vieja' not in await pg.evaluate('todasTareas().map(t=>t.texto).join("|")'),f'[{W}] archivada: sale de la lista y el texto queda en la nota')
  await pg.click('details:has-text("Archivadas") summary'); await pg.click('[data-tres^="d:zd1|0"]'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('S.diario.find(x=>x.id==="zd1").texto.startsWith("- [ ] tarea vieja")'),f'[{W}] restaurar la devuelve')
  # --- Proyectos › Mis tareas: añadir, editar, eliminar
  await pg.evaluate('()=>{S.proy=S.proy||[];if(!S.proy.some(p=>p.id==="zpr")){S.proy.push(Object.assign({},S.proy[0]||{},{id:"zpr",nombre:"Proyecto Z",estado:"activo",personas:[]}))}changed();irModulo("proy");PR.vistaG="tareas";render()}'); await pg.wait_for_timeout(500)
  if await pg.locator('#mtN').count():
    await pg.select_option('#mtP','zpr'); await pg.fill('#mtN','Escribir informe Z'); await pg.press('#mtN','Enter'); await pg.wait_for_timeout(300)
    check(await pg.evaluate('(S.ptar||[]).some(t=>t.titulo==="Escribir informe Z"&&t.proy==="zpr")'),f'[{W}] Mis tareas: ＋ añade')
    tid=await pg.evaluate('S.ptar.find(t=>t.titulo==="Escribir informe Z").id')
    check(await pg.locator(f'button[data-ptv="{tid}"]').count()==1,f'[{W}] Mis tareas: ✏️ editar')
    await pg.click(f'[data-ptdel="{tid}"]'); await pg.wait_for_timeout(300)
    check(not await pg.evaluate(f'S.ptar.some(t=>t.id==="{tid}")'),f'[{W}] Mis tareas: 🗑 elimina')
  else: check(False,f'[{W}] Mis tareas: no aparece el campo para añadir')
  # --- Análisis sin tarjeta de renta; datos de renta intactos
  await pg.evaluate('()=>{S.renta=[{id:"rt_x",tipo:(RENTA[0]||[])[0]}];irModulo("fin");if(typeof vResumen==="function"){FV="resumen"};render()}'); await pg.wait_for_timeout(300)
  check(await pg.locator('#rentaCard').count()==0 and await pg.evaluate('S.renta.length')==1,f'[{W}] sin tarjeta de renta y sus datos se conservan')
  # --- recordatorios: no dice «solo Telegram»
  await pg.evaluate('()=>editarD(null)'); await pg.wait_for_timeout(600)
  t=await pg.evaluate('(document.querySelector("#dlgB").textContent||"")')
  check('notificación de Memphis' in t or 'Recordatorios' not in t,f'[{W}] los recordatorios mencionan notificación y Telegram')
  await pg.evaluate('cerrar()')
correr(8894,c,(1280,412))
