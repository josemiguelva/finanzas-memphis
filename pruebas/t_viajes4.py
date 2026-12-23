from base import *
# Viajes 4: varios pagadores, partes, ítems de factura, datos de pago, historial, compartir y normalizador. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate(r'''()=>{const h=hoyISO(),ah=new Date().toISOString();S.grupos=S.grupos||[];S.gcomp=S.gcomp||[];
    S.grupos.push({id:"g4",nombre:"Finca Z",tipo:"paseo",desde:h,hasta:h,lugar:"",personas:[{id:"pa",n:"Ana Z",ficha:""},{id:"pb",n:"Beto Z",ficha:""}],moneda:"COP",presupuesto:0,nota:"",cerrado:false,plan:[],creado:ah,editado:""});
    S=migrar(structuredClone(S));changed();irModulo("via");VI.vista="grupo";VI.g="g4";VI.sub="gastos";render()}''')
  await pg.wait_for_timeout(400)
  # 2) varios pagadores + 1) partes
  await pg.click('#viG'); await pg.wait_for_timeout(300)
  await pg.fill('#vxC','Casa finca'); await pg.fill('#vxV','300000')
  await pg.select_option('#vxP','_varios'); await pg.fill('[data-pg="yo"]','200000'); await pg.fill('[data-pg="pa"]','100000')
  await pg.click('#vxM [data-m="partes"]'); await pg.fill('[data-pv="yo"]','1'); await pg.fill('[data-pv="pa"]','1'); await pg.fill('[data-pv="pb"]','1')
  await pg.fill('[data-pv="pb"]','4'); await pg.wait_for_timeout(100)
  check('Lo pagado cuadra' in await pg.inner_text('#vxPS'),f'[{W}] varios pagadores cuadran con el total')
  await pg.click('#vxR'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(300)
  x=await pg.evaluate('S.gcomp.find(y=>y.concepto==="Casa finca")')
  check(x['pagos']=={'yo':200000,'pa':100000} and x['pago']=='yo',f'[{W}] guarda pagos de varios y pagador principal')
  check(x['modo']=='partes' and x['unid']['pb']==4 and x['partes']=={'yo':50000,'pa':50000,'pb':200000},f'[{W}] partes 1/1/4 → 50k/50k/200k')
  B=await pg.evaluate('saldosGrupo("g4")'); check(B=={'yo':150000,'pa':50000,'pb':-200000},f'[{W}] saldos con varios pagadores {B}')
  check('pagó Tú y Ana Z' in await pg.inner_text('#view'),f'[{W}] la lista muestra «pagó Tú y Ana Z»')
  # 3) ítems de factura
  await pg.click('#viG'); await pg.wait_for_timeout(300); await pg.fill('#vxC','Restaurante')
  await pg.click('#vxM [data-m="items"]'); r=pg.locator('#vxIL [data-it]').nth(0)
  await r.locator('.viItT').fill('Pizza'); await r.locator('.viItV').fill('60000'); await r.locator('[data-itp="yo"]').evaluate('e=>e.click()'); await r.locator('[data-itp="pa"]').evaluate('e=>e.click()')
  await pg.click('#vxIA'); r=pg.locator('#vxIL [data-it]').nth(1); await r.locator('.viItT').fill('Cerveza'); await r.locator('.viItV').fill('20000'); await r.locator('[data-itp="pb"]').evaluate('e=>e.click()')
  await pg.fill('#vxIP','10'); await pg.wait_for_timeout(100)
  check(await pg.input_value('#vxV')=='88000',f'[{W}] el total sale de los ítems + 10 %')
  await pg.click('#dlgF button.p'); await pg.wait_for_timeout(300)
  x=await pg.evaluate('S.gcomp.find(y=>y.concepto==="Restaurante")')
  check(x['partes']=={'yo':33000,'pa':33000,'pb':22000} and len(x['items'])==2 and x['propina']==10,f'[{W}] ítems: 33k/33k/22k y propina guardada')
  # normalizador conserva y valida
  n=await pg.evaluate('(()=>{const t=migrar(structuredClone(S));const a=t.gcomp.find(y=>y.concepto==="Restaurante"),b=t.gcomp.find(y=>y.concepto==="Casa finca");return[a.items.length,a.propina,b.pagos.pa,b.unid.pb]})()')
  check(n==[2,10,100000,4],f'[{W}] el normalizador conserva los campos nuevos')
  bad=await pg.evaluate('''(()=>{const t=structuredClone(S);t.gcomp.push({id:"zz",grupo:"g4",tipo:"gasto",monto:1,pago:"yo",partes:{yo:1},modo:"items",items:[{t:"<img src=x onerror=1>".repeat(20),v:"abc",para:["<b>"]},{t:"ok",v:5,para:["yo","<x>"]}],pagos:{yo:1},propina:500});const r=migrar(t).gcomp.find(y=>y.id==="zz");return JSON.stringify([r.items,r.pagos||null,r.propina||null])})()''')
  check(bad=='[[{"t":"ok","v":5,"para":["yo"]}],null,null]',f'[{W}] el normalizador limpia ítems y pagos inválidos {bad}')
  h0=await pg.evaluate('(()=>{const x={id:"q",tipo:"gasto",fecha:"2026-01-01",concepto:"a",monto:1,pago:"yo",partes:{yo:1},de:"",a:"",movId:"",nota:"",editado:""};return huellaGc(x)===JSON.stringify([x.tipo,x.fecha,x.concepto,x.monto,x.pago,x.partes,x.de,x.a,x.movId,x.nota,x.editado])})()')
  check(h0,f'[{W}] la huella de sincronización no cambia en gastos sin campos nuevos')
  # 4) datos de pago
  await pg.evaluate('()=>{VI.sub="saldos";render()}'); await pg.wait_for_timeout(300)
  await pg.click('#v4Pg summary'); await pg.fill('[data-v4pg="yo"]','Nequi 3000000000'); await pg.press('[data-v4pg="yo"]','Tab'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('grupoDe("g4").pagarYo')=='Nequi 3000000000' and await pg.evaluate('$("#v4Pg").open'),f'[{W}] datos de pago guardados y la sección sigue abierta')
  check(await pg.locator('[data-v4t="yo"]').count()>=1,f'[{W}] 📋 junto a «Liquidar» cuando te pagan a ti')
  check('💳 Nequi 3000000000' in await pg.evaluate('v3Resumen(grupoDe("g4"))'),f'[{W}] el resumen para WhatsApp incluye tus datos de pago')
  await pg.evaluate('()=>editarGrupo("g4")'); await pg.wait_for_timeout(300); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{const p=grupoDe("g4").personas[0];p.pagar="Bre-B @ana";changed()}')
  await pg.evaluate('()=>editarGrupo("g4")'); await pg.wait_for_timeout(300); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('grupoDe("g4").personas[0].pagar')=='Bre-B @ana',f'[{W}] editar el plan no borra los datos de pago')
  # 7) compartir: datos de pago y varios pagadores en el enlace
  snap=await pg.evaluate('(()=>{const g=grupoDe("g4");g.comp={id:"a".repeat(22),k:"b".repeat(43),pagos:true};const s=snapBase(g);delete g.comp;return s})()')
  check(snap['pagar']=={'yo':'Nequi 3000000000','pa':'Bre-B @ana'} and any(x.get('pagos') for x in snap['gastos']),f'[{W}] el enlace lleva datos de pago y varios pagadores')
  snap2=await pg.evaluate('(()=>{const g=grupoDe("g4");g.comp={id:"a".repeat(22),k:"b".repeat(43)};const s=snapBase(g);delete g.comp;return s})()')
  check('pagar' not in snap2,f'[{W}] sin marcar la casilla, el enlace NO lleva datos de pago')
  # 6) historial
  await pg.evaluate('()=>{const x=S.gcomp.find(y=>y.concepto==="Restaurante");S.gcomp=S.gcomp.filter(y=>y!==x);changed()}')
  H=await pg.evaluate('grupoDe("g4").hist.map(h=>h.a+" "+h.r)')
  check(any(h.startswith('+ Gasto: Casa finca') for h in H) and any(h.startswith('- Gasto: Restaurante') for h in H),f'[{W}] historial: creado y borrado {H[-2:]}')
  await pg.evaluate('()=>{const h=hoyISO();S.gcomp.push({id:"ap1",grupo:"g4",tipo:"pago",fecha:h,concepto:"Liquidación",monto:1000,pago:"pb",partes:{},de:"pb",a:"yo",movId:"",modo:"igual",nota:"📨 Beto Z",creado:new Date().toISOString(),editado:""});changed()}')
  check(await pg.evaluate('grupoDe("g4").hist.at(-1).a+"|"+grupoDe("g4").hist.at(-1).q')=='ok|Beto Z',f'[{W}] historial: propuesta aprobada con su autor')
  await pg.evaluate('()=>{render()}'); await pg.click('#v3Mas'); await pg.wait_for_timeout(150); await pg.locator('#ctxMenu >> text=Historial').click(); await pg.wait_for_timeout(200)
  check('Casa finca' in await pg.inner_text('#dlg'),f'[{W}] ⋯ › Historial muestra los cambios'); await pg.evaluate('cerrar()')
  # una versión «vieja» (sin campos) sigue cargando bien: normalizador sin extras no inventa campos
  n2=await pg.evaluate('(()=>{const t=structuredClone(S);for(const x of t.gcomp){delete x.pagos;delete x.items;delete x.unid}const r=migrar(t);return r.gcomp.every(x=>!("pagos" in x)&&!("items" in x))})()')
  check(n2,f'[{W}] sin campos nuevos no se agregan claves vacías')
correr(8889,c,(412,1280))
