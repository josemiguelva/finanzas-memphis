from base import *
SEED='''()=>{const h=hoyISO(),f=restarDias(h,5),c=S.cuentas[0];S.rec=(S.rec||[]).filter(r=>!/^r5/.test(r.id));
  S.rec.push({id:"r5gas",nombre:"Gas Natural Delta",tipo:"Servicio",monto:60000,cuenta:c,inicio:f,cada:1,unidad:"meses",activo:true,avisar:3,historial:[],categoria:"Servicios",comercio:"Gas Natural Delta",patron:"GAS NATURAL"},
   {id:"r5luz",nombre:"Energía Sigma",tipo:"Servicio",monto:90000,cuenta:c,inicio:h,cada:1,unidad:"meses",activo:true,avisar:3,historial:[],categoria:"Servicios",comercio:"",patron:"ENERGIA SIGMA"},
   {id:"r5agua",nombre:"Acueducto Omega",tipo:"Servicio",monto:0,cuenta:c,inicio:restarDias(h,2),cada:1,unidad:"meses",activo:true,avisar:3,historial:[],categoria:"Servicios",comercio:"",patron:""});
  changed();irModulo("fin");TAB="inicio";render()}'''
async def c(pg,W):
  await pg.evaluate(SEED); await pg.wait_for_timeout(600)
  t=await pg.evaluate('[...document.querySelectorAll("#tabs button[data-t]")].map(b=>b.dataset.t)'); check(t[:4]==['inicio','mov','rev','rec'],f'[{W}] orden de pestañas {t[:4]}')
  check(await pg.evaluate('(()=>{const b=$("#tabs button[data-t=rec]");return getComputedStyle(b).display!=="none"&&b.getBoundingClientRect().width>0})()'),f'[{W}] Recurrentes visible')
  check(await pg.locator('#proyMes .kpi').count()==4,f'[{W}] el mes en 4 números')
  check(await pg.locator('#recIni .yaC').count()>=1,f'[{W}] aviso de recurrentes con botón')
  n0=await pg.evaluate('S.mov.length')
  await pg.evaluate("document.querySelector('.yaC[data-yc^=\"r5gas|\"]').click()"); await pg.wait_for_timeout(400)
  check(await pg.input_value('#dlgB [data-c=monto]')=='60000',f'[{W}] valor estimado escrito')
  await pg.fill('#dlgB [data-c=monto]','73.250'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('(()=>{const m=S.mov.find(x=>x.recId==="r5gas");return m&&[m.valor,S.mov.length]})()'); check(r and r[0]==73250 and r[1]==n0+1,f'[{W}] Ya lo pagué con valor real {r}')
  gid=await pg.evaluate('S.mov.find(x=>x.recId==="r5gas").id')
  check(('m:'+gid) in await pg.evaluate('ligados("r:r5gas").map(x=>x.key)') and 'r:r5gas' in await pg.evaluate(f'ligados("m:{gid}").map(x=>x.key)'),f'[{W}] vínculo gasto↔recurrente en ambos sentidos')
  await pg.evaluate('editar(null)'); await pg.wait_for_timeout(300)
  check(await pg.locator('#ed5T [data-e5]').count()==3,f'[{W}] editor en 3 pestañas')
  sec=await pg.evaluate('[$("#eCo").closest("[data-e5p]").dataset.e5p,$("#adjL").closest("[data-e5p]").dataset.e5p,$("#eV").closest("[data-e5p]").dataset.e5p]'); check(sec==['ban','sop','esen'],f'[{W}] campos en su pestaña {sec}')
  await pg.fill('#eE','Acueducto Omega'); await pg.fill('#eV','41.000'); await pg.evaluate('$("#eE").dispatchEvent(new Event("change"))'); await pg.wait_for_timeout(200)
  check(await pg.locator('#eRecSi').count()==1,f'[{W}] sugiere el recurrente'); await pg.click('#eRecSi'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('(()=>{const m=S.mov.find(x=>x.estab==="Acueducto Omega");return m&&[m.recId,m.valor]})()'); check(r==['r5agua',41000],f'[{W}] guardado como pago, 41.000 = 41000 {r}')
  mid=await pg.evaluate('(()=>{const m={id:uid(),fecha:hoyISO(),cuenta:S.cuentas[0],desc:"PSE ENERGIA SIGMA 991",estab:"",concepto:"",categoria:"Servicios",tipo:"Gasto débito",valor:88000,origen:"manual",conciliacion:"",revisar:"",nota:"",adjuntos:[]};S.mov.push(m);changed();return m.id})()')
  check('r:r5luz' in await pg.evaluate(f'sugerirVin("m:{mid}").map(x=>x.key)'),f'[{W}] el gasto sugiere su recurrente')
  await pg.evaluate('importar()'); await pg.wait_for_timeout(200); check(await pg.locator('#imp5T [data-ip]').count()==5,f'[{W}] importar con 5 pestañas'); await pg.evaluate('cerrar()')
  r=await pg.evaluate('''(()=>{const c=S.cuentas[0],h=hoyISO();S.mov.push({id:"d5a",fecha:restarDias(h,1),cuenta:c,desc:"COMPRA TIENDA ZETA",estab:"Tienda Zeta",concepto:"",categoria:"Mercado",tipo:"Gasto débito",valor:123457,origen:"manual",conciliacion:"",revisar:"",nota:"",adjuntos:[]});changed();
    S.mov.push({id:"d5b",fecha:h,cuenta:c,desc:"TIENDA ZETA 0099",estab:"Tienda Zeta",concepto:"",categoria:"Mercado",tipo:"Gasto débito",valor:123457,origen:"importado",conciliacion:"",revisar:"",nota:"",adjuntos:[]});changed();return S.mov.find(x=>x.id==="d5b").revisar})()''')
  check(r.startswith('⚠️'),f'[{W}] posible duplicado a Por revisar')
  await pg.evaluate('irTabFin("rev")'); await pg.wait_for_timeout(300); check(await pg.locator('#rev5').count()==1,f'[{W}] Por revisar con acciones')
  await pg.evaluate('irTabFin("mov")'); await pg.wait_for_timeout(300); check(await pg.locator('#mov5I').count()==1 and await pg.locator('#ord6').count()==1,f'[{W}] Movimientos: importar y orden')
  # garantías múltiples y conciliación con hora
  await pg.evaluate('()=>{S.mov.push({id:"p6",fecha:hoyISO(),cuenta:S.cuentas[0],desc:"",estab:"Tienda Equipos",concepto:"Portátil",categoria:"Tecnología",tipo:"Gasto débito",valor:3210000,origen:"manual",conciliacion:"",revisar:"",nota:"",adjuntos:[]});changed()}')
  await pg.evaluate('editar("p6")'); await pg.wait_for_timeout(300); await pg.evaluate('tabEd5("sop")'); await pg.click('#v6Add'); await pg.wait_for_timeout(300)
  await pg.fill('#vTi','Portátil'); await pg.fill('#vVe','2028-12-19'); await pg.click('#dlgF >> text=Guardar y añadir otra'); await pg.wait_for_timeout(400)
  await pg.fill('#vTi','Cargador'); await pg.fill('#vVe','2027-06-19'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(500)
  check(await pg.locator('.v6i').count()==2,f'[{W}] dos garantías en una compra'); await pg.evaluate('cerrar()')
  n=await pg.evaluate("""()=>{const t="Bancolombia: Compraste $3.210.000 en TIENDA EQUIPOS con tu T.Deb *1234, el "+hoyISO().split("-").reverse().join("/")+" a las 3:42 p.m.";const rows=parseTexto(t,S.cuentas[0]);previsualizar(rows,"texto pegado");return rows.map(m=>[m.hora,m.valor])}""")
  check(n==[['15:42',3210000]],f'[{W}] SMS con hora y millones {n}')
  await pg.click('#dlgF >> text=Importar seleccionados'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('(()=>{const m=S.mov.find(x=>x.valor===3210000);return [S.mov.filter(x=>x.valor===3210000).length,m.hora,S.venc.filter(v=>v.movId===m.id).length]})()'); check(r==[1,'15:42',2],f'[{W}] conciliado conserva hora y garantías {r}')
  # topes
  await pg.evaluate('()=>{const g=lineas("todo").filter(x=>!x.v&&x.g>0&&x.fecha.slice(0,7)===hoyISO().slice(0,7)&&(x.cat||"")==="Mercado").reduce((s,x)=>s+x.g,0);S.topes={auto:false,man:{Mercado:Math.round(g/0.9)},calla:[]}}')
  check(await pg.evaluate('estadoTopes().map(x=>x.niv)')==['amar'],f'[{W}] tope al 90 % amarillo')
  if W<700:
    await pg.evaluate('irTabFin("rev")'); await pg.wait_for_timeout(400)
    check(await pg.locator('.tc7l .tc7').count()>=1 and await pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),f'[{W}] celular: tarjetas sin desborde')
correr(8810,c,(1280,384))
