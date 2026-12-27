from base import *
# Suscripciones: «¿Es una suscripción?» al anotar un gasto, renovación automática / pago manual / prueba gratis, avisos con el texto
# correcto, cancelar sin perder el rastro, tarjeta «Mis suscripciones» y posibles suscripciones no anotadas. Datos sintéticos (hoy 2026-12-22).
async def c(pg,W):
  await pg.evaluate('''()=>{S.rec=(S.rec||[]).filter(r=>!/^zs|Zeta/.test(r.id+r.nombre));S.mov=S.mov.filter(m=>!/^zs/.test(m.id)&&!/ZETAFLIX|ZSTREAM|ZPRUEBA/i.test(m.estab+m.desc));localStorage.removeItem("memphisSuscNo");
    S.avisos=Object.assign(S.avisos||{},{pagos:true,discreto:false});changed();irModulo("fin")}''')
  # 1) gasto nuevo de software → «¿Es una suscripción?» → se crea ligada al pago
  await pg.evaluate('()=>editar(null)'); await pg.wait_for_timeout(500)
  await pg.fill('#eV','25900'); await pg.fill('#eE','Zetaflix'); await pg.fill('#eK','Software'); await pg.fill('#eF','2026-12-10')
  await pg.evaluate('()=>[...document.querySelectorAll("#dlgF button.p")].pop().click()'); await pg.wait_for_timeout(1200)
  check(await pg.evaluate('!!$("#suOf")&&/suscripción/.test($("#suOf").textContent)'),f'[{W}] al anotar un gasto de software pregunta «¿Es una suscripción?»')
  await pg.evaluate('()=>$("#suOfS").click()'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('$("#suF").value')=="2027-01-10",f'[{W}] propone la próxima renovación un mes después del pago')
  await pg.evaluate('()=>[...document.querySelectorAll("#dlgF button.p")].pop().click()'); await pg.wait_for_timeout(600)
  r=await pg.evaluate('(()=>{const r=S.rec.find(x=>x.nombre==="Zetaflix");const m=S.mov.find(x=>x.estab==="Zetaflix");return r&&m?{tipo:r.tipo,auto:r.auto,inicio:r.inicio,monto:r.monto,cada:r.cada,unidad:r.unidad,lig:m.recId===r.id,prox:proxCobro(r)}:null})()')
  check(r and r['tipo']=='Suscripción' and r['auto'] and r['inicio']=='2026-12-10' and r['monto']==25900 and r['lig'] and r['prox']=='2027-01-10',f'[{W}] queda como suscripción que se renueva sola, ligada al pago {r}')
  check(await pg.evaluate('estadoRec(S.rec.find(x=>x.nombre==="Zetaflix")).some(x=>x.fecha==="2026-12-10"&&x.est==="pagado")'),f'[{W}] el pago anotado cuenta como el primer cobro')
  # 2) avisos con el texto de suscripción (auto) y aviso extra con los días elegidos
  await pg.evaluate('()=>{const r=S.rec.find(x=>x.nombre==="Zetaflix");r.inicio="2026-11-29";r.avisar=5;changed()}')
  A=await pg.evaluate('listaAvisos().filter(a=>/Zetaflix/.test(a.txt)).map(a=>a.txt)')
  check(any('se renueva sola' in a and 'cancélala antes' in a for a in A) and any('en 5 días' in a for a in A),f'[{W}] el aviso dice que se renueva sola y que la canceles antes, con los días elegidos {A[:2]}')
  # 3) pago manual y prueba gratis
  await pg.evaluate('()=>suscDlg(null,{tipo:"manual",nombre:"Zstream Pro",per:"anual"})'); await pg.wait_for_timeout(400)
  await pg.fill('#suV','120000'); await pg.fill('#suF','2026-12-25')
  await pg.evaluate('()=>[...document.querySelectorAll("#dlgF button.p")].pop().click()'); await pg.wait_for_timeout(500)
  A=await pg.evaluate('listaAvisos().filter(a=>/Zstream/.test(a.txt)).map(a=>a.txt)')
  check(any('vence' in a and 'paga para no quedarte sin el servicio' in a for a in A),f'[{W}] si hay que volver a pagar, el aviso dice que vence {A[:1]}')
  await pg.evaluate('()=>suscDlg(null,{tipo:"prueba",nombre:"Zprueba Design"})'); await pg.wait_for_timeout(400)
  await pg.evaluate('()=>{$("#suPr").value="2026-12-26";$("#suPr").dispatchEvent(new Event("change"))}'); await pg.fill('#suV','45000')
  await pg.evaluate('()=>[...document.querySelectorAll("#dlgF button.p")].pop().click()'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('(()=>{const r=S.rec.find(x=>x.nombre==="Zprueba Design");return{inicio:r.inicio,prueba:enPrueba(r),h:r.historial,v:vigenteEn(r,"2026-12-26").monto}})()')
  check(r['inicio']=='2026-12-26' and r['prueba'] and r['h'][0]['monto']==0 and r['h'][0]['hasta']=='2026-12-25' and r['v']==45000,f'[{W}] la prueba gratis va hasta el día antes del primer cobro, que sí es de 45.000 {r}')
  A=await pg.evaluate('listaAvisos().filter(a=>/Zprueba/.test(a.txt)).map(a=>a.txt)')
  check(any('prueba gratis' in a and 'cancélala' in a for a in A),f'[{W}] avisa antes de que termine la prueba {A[:1]}')
  # 4) tarjeta «Mis suscripciones»
  await pg.evaluate('()=>irTabFin("rec")'); await pg.wait_for_timeout(600)
  t=await pg.evaluate('($("#suscCard")||{}).textContent||""')
  check('Mis suscripciones' in t and 'Zetaflix' in t and 'Zstream Pro' in t and 'Zprueba Design' in t and 'termina la prueba' in t and 'vence: hay que pagar' in t,f'[{W}] la tarjeta muestra las próximas renovaciones con lo que pasa en cada una')
  mes=await pg.evaluate('(()=>{const L=S.rec.filter(r=>/Zetaflix|Zstream/.test(r.nombre));return Math.round(L.reduce((s,r)=>s+mensualDe(r),0))})()')
  check(mes==25900+10000,f'[{W}] el costo al mes suma la anual dividida en 12 ({mes})')
  # 5) cancelar y cobro después de cancelar
  await pg.evaluate('()=>suscCancelar(S.rec.find(x=>x.nombre==="Zetaflix").id)'); await pg.wait_for_timeout(400)
  hasta=await pg.evaluate('$("#scH").value')
  check(hasta=='2026-12-28',f'[{W}] propone que siga activa hasta el día antes de la próxima renovación ({hasta})')
  await pg.evaluate('()=>[...document.querySelectorAll("#dlgF button.p")].pop().click()'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('(()=>{const r=S.rec.find(x=>x.nombre==="Zetaflix");return{fin:r.fin,act:r.activo,can:canceladaS(r),prox:proxCobro(r)}})()')
  check(r['fin']=='2026-12-28' and r['can'] and r['prox']=='',f'[{W}] cancelada: no se esperan más cobros {r}')
  await pg.evaluate('''()=>{const ah=new Date().toISOString();S.mov.push({id:"zsM2",fecha:"2026-12-29",cuenta:"Ahorros",desc:"ZETAFLIX MENSUAL",estab:"",concepto:"",categoria:"",tipo:"Gasto débito",valor:25900,origen:"",conciliacion:"",revisar:"",nota:"",adjuntos:[],editado:ah});changed();render()}''')
  await pg.wait_for_timeout(500)
  check('Cobros después de cancelar' in await pg.evaluate('($("#suscCard")||{}).textContent||""'),f'[{W}] un cobro después de cancelar se señala')
  # 6) posibles suscripciones no anotadas
  await pg.evaluate('''()=>{const ah=new Date().toISOString();["2026-09-14","2026-10-14","2026-11-14","2026-12-14"].forEach((f,i)=>S.mov.push({id:"zsP"+i,fecha:f,cuenta:"VISA",desc:"ZMUSIC PREMIUM "+(1000+i),estab:"",concepto:"",categoria:"",tipo:"Gasto débito",valor:16900,origen:"",conciliacion:"",revisar:"",nota:"",adjuntos:[],editado:ah}));changed();render()}''')
  await pg.wait_for_timeout(500)
  t=await pg.evaluate('($("#suscCard")||{}).textContent||""')
  check('ZMUSIC' in t and '4 cobros' in t,f'[{W}] detecta una posible suscripción que se repite cada mes')
  await pg.evaluate('()=>document.querySelector("[data-susno]").click()'); await pg.wait_for_timeout(400)
  check('ZMUSIC' not in await pg.evaluate('($("#suscCard")||{}).textContent||""'),f'[{W}] «No es» la quita de las sugerencias')
  await pg.evaluate('()=>{S.rec=S.rec.filter(r=>!/Zetaflix|Zstream|Zprueba/.test(r.nombre));S.mov=S.mov.filter(m=>!/^zs/.test(m.id)&&m.estab!=="Zetaflix");localStorage.removeItem("memphisSuscNo");changed();irModulo("ini")}')
correr(8950,c,(412,1280))
