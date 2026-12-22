from base import *
async def guardar(pg): await pg.locator('#dlg button.p',has_text='Guardar').last.click(); await pg.wait_for_timeout(400)
async def c(pg,W):
  await pg.evaluate('()=>{irModulo("via");render()}'); await pg.wait_for_timeout(400)
  check(await pg.locator('#mods [data-mod="via"]').count()==1,f'[{W}] el módulo aparece en la barra')
  await pg.click('#viN'); await pg.wait_for_timeout(300)
  await pg.fill('#vgN','Almuerzo de fin de año')
  for n in ['Ana','Luis']:
    await pg.fill('#vgPn',n); await pg.press('#vgPn','Enter')
  await guardar(pg)
  g=await pg.evaluate('S.grupos[S.grupos.length-1]'); check(g['nombre']=='Almuerzo de fin de año' and len(g['personas'])==2,f'[{W}] crear un plan con personas')
  check(await pg.evaluate('VI.vista==="grupo"'),f'[{W}] abre el plan creado')
  nM=await pg.evaluate('S.mov.length')
  # yo pago 120.000 entre 3
  await pg.click('#viG'); await pg.wait_for_timeout(300); await pg.fill('#vxC','Almuerzo'); await pg.fill('#vxV','120000'); await pg.wait_for_timeout(100)
  s=await pg.inner_text('#vxS'); check('40.000' in s,f'[{W}] calcula tu parte en partes iguales ({s})')
  await guardar(pg)
  m=await pg.evaluate(f'S.mov.slice({nM}).map(m=>[m.valor,m.tipo,m.nota])'); check(len(m)==1 and m[0][0]==120000,f'[{W}] lo que pagaste queda en Finanzas {m}')
  # Ana paga 30.000 de taxi, solo entre Ana y yo
  await pg.click('#viG'); await pg.wait_for_timeout(300); await pg.fill('#vxC','Taxi'); await pg.fill('#vxV','30000')
  ana=g['personas'][0]['id']; luis=g['personas'][1]['id']
  await pg.select_option('#vxP',ana); await pg.uncheck(f'[data-pp="{luis}"]'); await pg.wait_for_timeout(100); await guardar(pg)
  B=await pg.evaluate(f'saldosGrupo("{g["id"]}")'); check(abs(B['yo']-65000)<1 and abs(B[ana]+25000)<1 and abs(B[luis]+40000)<1,f'[{W}] saldos correctos {B}')
  T=await pg.evaluate(f'transferencias(saldosGrupo("{g["id"]}"))'); check(len(T)==2 and all(t['a']=='yo' for t in T),f'[{W}] transferencias mínimas {T}')
  # liquidar Luis → yo
  await pg.click('[data-vsub="saldos"]'); await pg.wait_for_timeout(300)
  idx=[i for i,t in enumerate(T) if t['de']==luis][0]
  await pg.click(f'[data-vliq="{idx}"]'); await pg.wait_for_timeout(300); await pg.click('#cdOK'); await pg.wait_for_timeout(400)
  B=await pg.evaluate(f'saldosGrupo("{g["id"]}")'); r=await pg.evaluate('S.mov[S.mov.length-1]')
  check(abs(B[luis])<1 and abs(B['yo']-25000)<1 and r['tipo']=='Reembolso de gasto compartido' and r['valor']==40000,f'[{W}] liquidar: queda en paz y entra como reembolso {B} {r["tipo"]}')
  # compartir un movimiento existente
  await pg.evaluate('()=>{S.mov.push({id:"mvx",fecha:hoyISO(),cuenta:"Efectivo",desc:"",estab:"Helados",concepto:"Helados",categoria:"",valor:18000,tipo:"Gasto débito",origen:"manual",conciliacion:"",revisar:"",nota:"",adjuntos:[],editado:""});changed()}')
  await pg.evaluate('()=>{compartirMov(S.mov.find(m=>m.id==="mvx"))}'); await pg.wait_for_timeout(300); await pg.click('#cdOK'); await pg.wait_for_timeout(400)
  await guardar(pg)
  x=await pg.evaluate('S.gcomp.find(x=>x.movId==="mvx")'); n2=await pg.evaluate('S.mov.filter(m=>m.estab==="Helados").length')
  check(x and x['monto']==18000 and n2==1,f'[{W}] «Compartir este gasto» desde Finanzas lo liga sin duplicarlo')
  # el plan aparece apagable
  check(await pg.evaluate('MODS_OPC.some(m=>m[0]==="via")'),f'[{W}] se puede apagar en «Módulos que usas»')
correr(8862,c,(1280,412))

async def c2(pg,W):
  await pg.evaluate('''()=>{S.grupos=[{id:"g2",nombre:"Viaje corto",tipo:"viaje",desde:"2026-12-20",hasta:"2026-12-22",lugar:"",personas:[{id:"pa",n:"Ana",ficha:""}],moneda:"COP",presupuesto:0,nota:"",cerrado:false,creado:"2026",editado:"",plan:[]}];S.gcomp=[];
    S.diario.push({id:"dv1",tipo:"nota",titulo:"Llegamos al pueblo",texto:"",fecha:"2026-12-21",hora:"10:00",adjuntos:[],enlaces:[],alertas:[],creado:"x",editado:"",versiones:[]},{id:"dv2",tipo:"nota",titulo:"Fuera de rango",texto:"",fecha:"2026-11-01",hora:"",adjuntos:[],enlaces:[],alertas:[],creado:"x",editado:"",versiones:[]});
    changed();irModulo("via");VI.vista="grupo";VI.g="g2";VI.sub="crono";render()}''')
  await pg.wait_for_timeout(400); t=await pg.inner_text('#view')
  check('Llegamos al pueblo' in t and 'Fuera de rango' not in t,f'[{W}] cronología muestra solo las notas del rango')
  await pg.click('[data-vsub="plan"]'); await pg.wait_for_timeout(300)
  await pg.fill('#plT','Check-in hotel'); await pg.fill('#plH','15:00'); await pg.click('#plA'); await pg.wait_for_timeout(300)
  await pg.fill('#llT','Bloqueador'); await pg.click('#llA'); await pg.wait_for_timeout(300)
  P=await pg.evaluate('S.grupos[0].plan'); check(len(P)==2 and P[0]['hora']=='15:00' and P[1]['tipo']=='llevar',f'[{W}] itinerario y lista para llevar')
  await pg.check(f'[data-plh="{P[1]["id"]}"]'); await pg.wait_for_timeout(300); check(await pg.evaluate('S.grupos[0].plan[1].hecho'),f'[{W}] marcar ítem de la lista')
  await pg.click('[data-vsub="crono"]'); await pg.wait_for_timeout(300); check('Check-in hotel' in await pg.inner_text('#view'),f'[{W}] lo planeado aparece en la cronología')
  await pg.click('#viAlb'); await pg.wait_for_timeout(600)
  ok=await pg.evaluate('MOD==="dia"&&TD.vista==="mapa"&&MAPA.desde==="2026-12-20"&&MAPA.hasta==="2026-12-22"&&MAPA.modo==="album"')
  check(ok,f'[{W}] «Álbum en el mapa» abre el mapa con las fechas del viaje')
correr(8865,c2,(1280,412))
