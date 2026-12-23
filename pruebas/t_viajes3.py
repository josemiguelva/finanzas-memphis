from base import *
import base64
PNG=base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==")
# Viajes 3: presupuesto (modo solo), ⋯ (resumen, CSV, zip, álbum, agenda), plan → agenda/tareas, lugares, evento → plan. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate(r'''()=>{const h=hoyISO(),ah=new Date().toISOString();S.grupos=S.grupos||[];S.gcomp=S.gcomp||[];
    S.grupos.push({id:"gsolo",nombre:"Viaje solo Z",tipo:"viaje",desde:h,hasta:masDias(h,4),lugar:"Cartagena",personas:[],moneda:"COP",presupuesto:1000000,nota:"",cerrado:false,plan:[],creado:ah,editado:""});
    S.gcomp.push({id:"gs1",grupo:"gsolo",tipo:"gasto",fecha:h,concepto:"Hotel",monto:850000,pago:"yo",partes:{yo:850000},de:"",a:"",movId:"",modo:"igual",nota:"",creado:ah,editado:""});
    S.grupos.push({id:"ggrp",nombre:"Paseo grupo Z",tipo:"paseo",desde:h,hasta:h,lugar:"",personas:[{id:"pa",n:"Ana Z",ficha:""}],moneda:"COP",presupuesto:0,nota:"",cerrado:false,plan:[{id:"pl1",t:"Almuerzo en el mirador",fecha:h,hora:"13:00",hecho:false,tipo:"plan"},{id:"ll1",t:"Bloqueador",fecha:"",hora:"",hecho:false,tipo:"llevar"}],creado:ah,editado:""});
    S.gcomp.push({id:"gg1",grupo:"ggrp",tipo:"gasto",fecha:h,concepto:"Almuerzo",monto:100000,pago:"yo",partes:{yo:50000,pa:50000},de:"",a:"",movId:"",modo:"igual",nota:"",creado:ah,editado:""});
    S=migrar(structuredClone(S));changed();irModulo("via");VI.vista="grupo";VI.g="gsolo";VI.sub="saldos";render()}''')
  await pg.wait_for_timeout(500)
  check(await pg.locator('[data-vsub="saldos"]:has-text("Presupuesto")').count()==1,f'[{W}] solo: la pestaña es «Presupuesto»')
  t=await pg.inner_text('#view'); check('Te queda' in t and 'Vas en el 85' in t and '/día' in t,f'[{W}] solo: queda, aviso del 85 % y promedio diario')
  check('Te deben' not in t and 'Debes' not in t,f'[{W}] solo: sin «te deben/debes»')
  await pg.evaluate('()=>{VI.g="ggrp";VI.sub="saldos";render()}'); await pg.wait_for_timeout(300)
  check(await pg.locator('details.v3det:has-text("Por persona")').count()==1,f'[{W}] grupo: «Por persona y categoría» plegado en Saldos')
  r=await pg.evaluate('v3Resumen(grupoDe("ggrp"))'); check('Ana Z' in r and 'Pagos sugeridos' in r and 'Ana Z → Tú' in r,f'[{W}] resumen para WhatsApp con saldos y pagos')
  await pg.click('#v3Mas'); await pg.wait_for_timeout(150)
  m=await pg.inner_text('#ctxMenu'); check(all(x in m for x in ["Copiar resumen","CSV","fotos (.zip)","álbum","agenda"]),f'[{W}] ⋯ con resumen, CSV, fotos, álbum y agenda')
  await pg.keyboard.press('Escape')
  async with pg.expect_download() as d: await pg.evaluate('v3CSV(grupoDe("ggrp"))')
  dl=await d.value; txt=open(await dl.path(),encoding='utf-8-sig').read()
  check('Almuerzo' in txt and 'Parte Ana Z' in txt,f'[{W}] CSV con gastos y partes')
  # zip con una foto de una nota en las fechas del plan
  await pg.evaluate('()=>{irModulo("dia");editarD(null)}'); await pg.wait_for_timeout(500); await pg.fill('#deT','Mirador')
  await pg.set_input_files('#attIn',files=[{"name":"vista.png","mimeType":"image/png","buffer":PNG}]); await pg.wait_for_timeout(1200)
  await pg.click('#dlgF button.p'); await pg.wait_for_timeout(500)
  async with pg.expect_download() as d: await pg.evaluate('v3ZipFotos(grupoDe("ggrp"))')
  z=open(await (await d.value).path(),'rb').read(); check(z[:4]==b'PK\x03\x04' and PNG in z,f'[{W}] .zip válido con la foto ({len(z)} bytes)')
  # plan → agenda / tareas / lugares
  await pg.evaluate('()=>{irModulo("via");VI.vista="grupo";VI.g="ggrp";VI.sub="plan";render()}'); await pg.wait_for_timeout(300)
  await pg.click('[data-v3ag="pl1"]'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('$("#deT").value')=='Almuerzo en el mirador' and await pg.evaluate('$("#deH").value')=='13:00',f'[{W}] 📅 abre el evento con título y hora')
  await pg.click('#dlgF button.p'); await pg.wait_for_timeout(400)
  await pg.evaluate('()=>{irModulo("via");VI.vista="grupo";VI.g="ggrp";VI.sub="plan";render()}'); await pg.wait_for_timeout(300)
  check(await pg.locator('[data-v3ag="pl1"]').count()==0 and '📅✓' in await pg.inner_text('#view'),f'[{W}] luego se marca como «ya en tu agenda»')
  await pg.click('#v3Tar'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('S.diario.some(e=>e.titulo==="🎒 Pendientes: Paseo grupo Z"&&/- \\[ \\] Bloqueador/.test(e.texto))'),f'[{W}] «A mis tareas» crea la nota con la tarea')
  await pg.fill('#v3LugT','Museo del Oro'); await pg.click('#v3LugA'); await pg.wait_for_timeout(300)
  check('Museo del Oro' in await pg.evaluate('$("#v3Lug").textContent') and await pg.evaluate('$("#v3Lug").open'),f'[{W}] lugar por visitar añadido y listado')
  # evento → plan
  await pg.evaluate('()=>{irModulo("dia");editarD(null,{tipo:"evento"})}'); await pg.wait_for_timeout(600); await pg.fill('#deT','Viaje a Villa de Leyva')
  await pg.locator('#dlgH .fx-ib[aria-label="Más opciones"]').click(); await pg.wait_for_timeout(150)
  await pg.locator('#ctxMenu >> text=Crear plan de gastos').click(); await pg.wait_for_timeout(500)
  check(await pg.evaluate('MOD==="via"&&$("#vgN")&&$("#vgN").value')=='Viaje a Villa de Leyva',f'[{W}] desde un evento se crea el plan con su nombre')
  await pg.evaluate('cerrar()')
correr(8888,c,(412,1280))
