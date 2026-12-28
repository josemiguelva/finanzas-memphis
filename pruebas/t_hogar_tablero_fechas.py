from base import *
# 7.1 Tablero de Hogar: conserva búsqueda/persona (.hofil), filtros por tipo (.hotip), «Ya toca» (Programar / Hecho hoy),
#     filtros plegables con contador y «Limpiar», rango de hechos 30/90/todos; ver el tablero no cambia datos.
# 7.2 Reprogramar desde el menú ⋯: sin fin → como antes; con periodo → mover todo (conserva duración, cruza mes/año) o
#     solo inicio (bloqueado si el fin quedaría antes); cancelar no toca nada; tras normalizar (recarga) el fin sigue.
# Datos sintéticos (prefijo zh).
FOTO='()=>JSON.stringify([S.hogar,S.hogarCat])'
async def c(pg,W):
  await pg.evaluate('''()=>{const h=hoyISO(),ah=new Date().toISOString(),mk=(o)=>normHo(Object.assign({titulo:"",tipo:"t_aseo",hecho:false,creado:ah},o));
    S.hogar=(S.hogar||[]).filter(x=>!/^zh/.test(x.id));S.hogarCat=(S.hogarCat||[]).filter(x=>!/^zh/.test(x.id));
    S.hogarCat.push({id:"zhk1",tipo:"t_aseo",nombre:"Zh lavar filtros",ico:"🧽",subs:[],rep:{n:1,u:"m"},borr:false,por:"",quien:"",creado:ah,editado:ah});
    S.hogar.push(mk({id:"zh1",titulo:"Zh vencida",fecha:masDias(h,-5)}),mk({id:"zh2",titulo:"Zh pendiente",fecha:masDias(h,3)}),
      mk({id:"zh3",titulo:"Zh hecha vieja",hecho:true,fecha:masDias(h,-60),hechoEn:masDias(h,-60)+"T10:00:00.000Z"}),
      mk({id:"zh4",titulo:"Zh lavar filtros",act:"zhk1",rep:{n:1,u:"m"},hecho:true,fecha:masDias(h,-40),hechoEn:masDias(h,-40)+"T10:00:00.000Z"}),
      mk({id:"zh5",titulo:"Zh pintar habitación",amb:"personal",fecha:"2026-12-31",hora:"08:00",fechaFin:"2027-01-02",horaFin:"17:00"}),
      mk({id:"zh6",titulo:"Zh solo inicio",amb:"personal",fecha:h}));changed()}''')
  # ---------------- 7.1
  await pg.evaluate('()=>{irModulo("hog");HO.vista="prox";MODO_SES.hog="tablero";render()}'); await pg.wait_for_timeout(500)
  f0=await pg.evaluate(FOTO)
  st=await pg.evaluate('({tab:!!document.querySelector(".hoTab"),fil:!!$("#hoQ")&&!!$("#hoFP"),tip:document.querySelectorAll(".hotip [data-hft]").length,ya:!!document.querySelector("[data-hprog=zhk1]")&&!!document.querySelector("[data-hya=zhk1]")})')
  check(st['tab'] and st['fil'] and st['tip']>=2 and st['ya'],f'[{W}] Tablero conserva búsqueda, persona, filtros por tipo y «Ya toca» {st}')
  check(await pg.evaluate('document.querySelectorAll(".card .hotoca").length===document.querySelectorAll("[data-hprog]").length&&document.querySelectorAll(".hoTab").length===1'),f'[{W}] sin tarjetas ni tableros duplicados')
  await pg.evaluate('()=>$("#hoTabFil").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('getComputedStyle(document.querySelector(".hotip")).display!=="none"'),f'[{W}] «Filtros» despliega los filtros por tipo')
  await pg.evaluate('()=>document.querySelector(".hotip [data-hft=t_aseo]").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('HO.tipo==="t_aseo"&&/Filtros \\(1\\)/.test($("#hoTabFil").textContent)&&!!$("#hoTabLimpia")&&document.querySelectorAll(".hoTabBar .chip").length===1'),f'[{W}] filtro activo: contador, etiqueta y «Limpiar»')
  await pg.evaluate('()=>$("#hoTabLimpia").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('HO.tipo===""&&HO.per===""&&HO.q===""&&!$("#hoTabLimpia")'),f'[{W}] «Limpiar» deja el estado original')
  has=lambda: pg.evaluate('!!document.querySelector(".hoCol-hecho [data-ho=zh3]")')
  check(not await has(),f'[{W}] por defecto «Hecho» muestra 30 días')
  await pg.evaluate('()=>{const s=$("#hoTabRango");s.value="90";s.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(300)
  check(await has(),f'[{W}] «90 días» muestra hechos más antiguos (sin borrar ni archivar)')
  await pg.evaluate('()=>{const s=$("#hoTabRango");s.value="todo";s.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(300)
  check(await has(),f'[{W}] «todos» también')
  check(await pg.evaluate(FOTO)==f0,f'[{W}] ver, filtrar y cambiar el rango no cambia datos')
  await pg.evaluate('()=>{HO.vista="linea";render()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!!document.querySelector(".hoTab")&&!!document.querySelector(".hotip")&&!!$("#hoQ")'),f'[{W}] también en Línea de tiempo')
  await pg.evaluate('()=>{MODO_SES.hog="resumen";HO.vista="prox";render()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!document.querySelector(".hoTab")&&!!document.querySelector("[data-hprog=zhk1]")'),f'[{W}] Resumen sigue igual')
  # ---------------- 7.2
  O='''(id,txt)=>{const x=S.hogar.find(y=>y.id===id);abrirMenu(accionesTarea({t:"sup",x}),100,100,"t");[...document.querySelectorAll("#ctxMenu .cit")].find(c=>c.textContent.includes(txt)).click()}'''
  await pg.evaluate('()=>{irModulo("ini");render()}'); await pg.wait_for_timeout(600)
  # sin fin: como antes
  await pg.evaluate(f'()=>({O})("zh6","Mañana")'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('S.hogar.find(x=>x.id==="zh6").fecha===masDias(hoyISO(),1)&&!$("#dlg").open'),f'[{W}] sin fecha final, «Mañana» cambia directo')
  f1=await pg.evaluate(FOTO)
  # con periodo: pregunta; cancelar no toca nada
  await pg.evaluate(f'()=>({O})("zh5","Elegir fecha")'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>{$("#tmF").value="2027-01-01";[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent==="Guardar").click()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('$("#dlg").open&&!!document.querySelector("[name=tmEs][value=mover]:checked")&&/2027-01-03/.test($("#tmNuevo").textContent)'),f'[{W}] con periodo pregunta antes; «Mover todo» propone 2027-01-01 → 2027-01-03 (cruza año)')
  await pg.evaluate('()=>cerrar()'); await pg.wait_for_timeout(200)
  check(await pg.evaluate(FOTO)==f1,f'[{W}] cancelar deja el registro intacto')
  # solo inicio inválido → bloqueado
  await pg.evaluate(f'()=>({O})("zh5","Elegir fecha")'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>{$("#tmF").value="2027-01-05";[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent==="Guardar").click()}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{const r=document.querySelector("[name=tmEs][value=solo]");r.checked=true;r.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(100)
  check(await pg.evaluate('[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent==="Guardar").disabled&&/antes del inicio/.test($("#tmVal").textContent)'),f'[{W}] «Solo el inicio» que deja el fin antes: no deja guardar')
  # mover todo: conserva duración y horas
  await pg.evaluate('()=>{const r=document.querySelector("[name=tmEs][value=mover]");r.checked=true;r.dispatchEvent(new Event("change"));[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent==="Guardar").click()}'); await pg.wait_for_timeout(300)
  x=await pg.evaluate('(()=>{const x=S.hogar.find(x=>x.id==="zh5");return[x.fecha,x.fechaFin,x.hora,x.horaFin]})()')
  check(x==['2027-01-05','2027-01-07','08:00','17:00'],f'[{W}] «Mover todo» conserva duración y horas {x}')
  # recarga: el normalizador conserva el fin
  y=await pg.evaluate('(()=>{const n=normHo(JSON.parse(JSON.stringify(S.hogar.find(x=>x.id==="zh5"))));return[n.fecha,n.fechaFin,n.horaFin]})()')
  check(y==['2027-01-05','2027-01-07','17:00'],f'[{W}] tras normalizar (recarga) el fin sigue {y}')
  # solo inicio válido (antes del fin)
  await pg.evaluate(f'()=>({O})("zh5","Elegir fecha")'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>{$("#tmF").value="2027-01-06";[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent==="Guardar").click()}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{const r=document.querySelector("[name=tmEs][value=solo]");r.checked=true;r.dispatchEvent(new Event("change"));[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent==="Guardar").click()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('(()=>{const x=S.hogar.find(x=>x.id==="zh5");return x.fecha==="2027-01-06"&&x.fechaFin==="2027-01-07"})()'),f'[{W}] «Solo el inicio» válido conserva el fin')
  # quitar fecha con fin: explica y conserva el fin
  await pg.evaluate(f'()=>({O})("zh5","Elegir fecha")'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent==="Quitar fecha").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('$("#dlg").open&&/conserva su fin/.test($("#dlg").textContent)'),f'[{W}] quitar la fecha con fin explica el efecto')
  await pg.evaluate('()=>[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent==="Quitar solo el inicio").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('(()=>{const x=S.hogar.find(x=>x.id==="zh5"),n=normHo(JSON.parse(JSON.stringify(x)));return x.fecha===""&&n.fechaFin==="2027-01-07"})()'),f'[{W}] y el fin se conserva al normalizar')
  check(await pg.evaluate('!tmValida("2026-02-30")&&tmValida("2028-02-29")&&tmDeDia(tmDia("2026-12-31")+1)==="2027-01-01"'),f'[{W}] fechas reales de calendario (30 feb no, bisiesto sí, cambio de año)')
  await pg.evaluate('()=>{S.hogar=S.hogar.filter(x=>!/^zh/.test(x.id));S.hogarCat=S.hogarCat.filter(x=>!/^zh/.test(x.id));changed();irModulo("ini")}')
correr(8979,c,(1280,412))
