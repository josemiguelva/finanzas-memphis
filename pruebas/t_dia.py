from base import *
async def c(pg,W):
  alerts=[]; pg.on("dialog",lambda d:(alerts.append(d.message)))
  await pg.evaluate("""()=>{const h=hoyISO();S.diario.push({id:"ev9",tipo:"evento",titulo:"jmva",texto:"",fecha:h,hora:"17:00",horaFin:"19:00",todoDia:false,lugar:"Cine",alertas:[],adjuntos:[],gcal:{uid:"g1",cal:"jmva"},creado:new Date().toISOString(),editado:"",versiones:[]});
    S.mov.push({id:"mv1",fecha:h,hora:"10:10",cuenta:"VISA 1111",desc:"CINE",estab:"Cine",concepto:"",categoria:"Cine",tipo:"Compra TC",valor:65000,origen:"importado",conciliacion:"",revisar:"",nota:"",adjuntos:[]});changed();ligar("d:ev9","m:mv1");irModulo("dia");render()}""")
  await pg.wait_for_timeout(500)
  await pg.evaluate('editar("mv1")'); await pg.wait_for_timeout(300); await pg.evaluate('cerrar()'); await pg.wait_for_timeout(200)
  await pg.evaluate('document.querySelector(\'#view [data-d="ev9"]\').click()'); await pg.wait_for_timeout(500)
  t=await pg.evaluate('$("#dlg").open?$("#dlgH").textContent:""'); check('jmva' in t and not [a for a in alerts if 'sha' in a],f'[{W}] el evento abre tras abrir un gasto')
  await pg.evaluate('cerrar()')
  # evento repetido movido en Google: lo tuyo pasa a la nueva ocurrencia
  r=await pg.evaluate("""()=>{const ah=new Date().toISOString(),mk=(id,uid,f,fuera,tx)=>({id,tipo:"evento",titulo:"Clase de bioquímica",texto:tx||"",fecha:f,hora:"07:00",horaFin:"09:00",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:ah,editado:"",fijado:false,versiones:[],gcal:{uid,src:"c1",cal:"UNAL",...(fuera?{fuera:true}:{})}});
    S.diario.push(mk("ov1","U77|2026-12-15","2026-12-15",true,"Llevar el taller"),mk("nv1","U77|2026-12-16","2026-12-16",false));ligar("d:ov1","m:mv1");const k=pasarAlMovido("c1",ah);
    const n=S.diario.find(e=>e.id==="nv1");return [k,!!S.diario.find(e=>e.id==="ov1"),n.texto,ligados("d:nv1").some(v=>v.key==="m:mv1")]}""")
  check(r==[1,False,'Llevar el taller',True],f'[{W}] notas y gastos pasan a la fecha movida {r}')
  # Telegram «nota Trabajo:»
  r=await pg.evaluate("""async()=>{const it=await aBandeja({de:"telegram",texto:"nota Trabajo/UNAL: Ideas seminario\\nInvitar evaluadores externos",fecha:new Date().toISOString(),adjuntos:[]});const x=S.biblio.find(y=>y.titulo==="Ideas seminario");return x&&[x.coleccion,x.texto,(S.bandeja||[]).length]}""")
  check(r[:2]==['Trabajo/UNAL','Invitar evaluadores externos'] and r[2]==0,f'[{W}] «nota Trabajo/UNAL:» desde Telegram {r}')
  r=await pg.evaluate("""async()=>{await aBandeja({de:"telegram",texto:"nota: comprar pilas",fecha:new Date().toISOString(),adjuntos:[]});const x=S.biblio.find(y=>y.texto==="comprar pilas");return x&&[x.coleccion,x.titulo]}""")
  check(r==['',''],f'[{W}] «nota:» sin libreta {r}')
  # recordatorio de nota completa
  await pg.evaluate('()=>{irModulo("bib");TB.vista="notas";NU.sec="todas";render()}'); await pg.wait_for_timeout(300)
  await pg.click('#nuLs .nuR:has-text("Cinética")'); await pg.wait_for_timeout(200)
  await pg.click('#nuMas'); await pg.wait_for_timeout(150); await pg.click('[data-nm=rec]'); await pg.wait_for_timeout(150)
  await pg.fill('#nuRf','2026-12-24'); await pg.fill('#nuRh','08:30'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('S.biblio.find(y=>y.id==="b2").texto'); check('- [ ] 🔔 Revisar esta nota 24/12 08:30' in r,f'[{W}] recordatorio como tarea {r!r}')
  r=await pg.evaluate('listaAvisos().filter(a=>a.tarea&&a.tarea.key==="b:b2").map(a=>new Date(a.t).toTimeString().slice(0,5))'); check(r==['08:30'],f'[{W}] el aviso queda a las 08:30 {r}')
  check(await pg.locator('#nuAdjAdd').count()==1,f'[{W}] botón de archivos en la nota')
correr(8812,c,(1280,412))
