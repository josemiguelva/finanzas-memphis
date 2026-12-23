from base import *
# Recurrentes: lista de pagos legible, «✓ Pagado», «marcar todos», cuotas y «Ya no va más» sin borrar. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{const h=hoyISO();const ini=sumarPeriodo(h,-5,"meses");S.rec=S.rec||[];S.mov.push({id:"mz_old",fecha:sumarPeriodo(h,-8,"meses"),cuenta:S.cuentas[0]||"Efectivo",desc:"",estab:"Viejo Z",concepto:"",categoria:"",tipo:"Gasto débito",valor:1000,origen:"manual",conciliacion:"",revisar:"",nota:"",adjuntos:[]});
    S.rec.push({id:"rz1",nombre:"Internet Z",tipo:"Gasto débito",categoria:"",monto:53900,cuenta:S.cuentas[0]||"Efectivo",cada:1,unidad:"meses",inicio:ini,avisar:3,fin:"",comercio:"",patron:"ZZZNOEXISTE",auto:false,autoRegistro:false,nota:"",activo:true,historial:[],creado:new Date().toISOString(),editado:""});
    S.rec.push({id:"rz2",nombre:"Suscripción Z",tipo:"Gasto débito",categoria:"",monto:20000,cuenta:S.cuentas[0]||"Efectivo",cada:1,unidad:"meses",inicio:sumarPeriodo(h,-2,"meses"),avisar:3,fin:"",comercio:"",patron:"ZZZNOEXISTE2",auto:false,autoRegistro:false,nota:"",activo:true,historial:[],creado:new Date().toISOString(),editado:""});changed();editarR("rz1")}''')
  await pg.wait_for_timeout(700)
  check(await pg.locator('.recps .recp').count()>=6,f'[{W}] pagos en lista (una fila por cobro)')
  w=await pg.evaluate('Math.max(...[...document.querySelectorAll(".recp1 b")].map(e=>e.getBoundingClientRect().width))')
  check(w>60,f'[{W}] la fecha se lee en una línea ({int(w)} px)')
  n0=await pg.evaluate('S.mov.filter(m=>m.recId==="rz1").length')
  await pg.locator('[data-pok]').first.click(); await pg.wait_for_timeout(500)
  check(await pg.evaluate('S.mov.filter(m=>m.recId==="rz1").length')==n0+1,f'[{W}] «✓ Pagado» anota el pago de ese cobro')
  await pg.click('#rTodos'); await pg.wait_for_timeout(600)
  pend=await pg.locator('[data-pok]').count()+await pg.locator('#rTodos').count()
  check(pend==0,f'[{W}] «Marcar todos» deja sin pendientes hasta hoy ({pend})')
  f=await pg.evaluate('S.mov.filter(m=>m.recId==="rz1").every(m=>m.valor===53900)'); check(f,f'[{W}] con el valor vigente')
  await pg.evaluate('cerrar()'); await pg.evaluate('editarR("rz2")'); await pg.wait_for_timeout(600)
  await pg.click('#rCuo'); await pg.wait_for_timeout(300); await pg.fill('#dlgB [data-c="n"]','12'); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(600)
  r=await pg.evaluate('S.rec.find(x=>x.id==="rz2")')
  esp=await pg.evaluate('sumarPeriodo(S.rec.find(x=>x.id==="rz2").inicio,11,"meses")')
  check(r['fin']==esp and r['activo'],f'[{W}] «Son cuotas» fija la última cuota ({r["fin"]}) y sigue activa')
  check('de 12' in await pg.inner_text('#dlgB'),f'[{W}] muestra en qué cuota va')
  await pg.click('#rFin'); await pg.wait_for_timeout(300); await pg.click('#dlgF button.p'); await pg.wait_for_timeout(600)
  r=await pg.evaluate('S.rec.find(x=>x.id==="rz2")')
  check(r and not r['activo'],f'[{W}] «Ya no va más» la finaliza sin borrarla')
  check('no se borró' in await pg.inner_text('#dlgB'),f'[{W}] lo explica en el formulario')
  await pg.evaluate('cerrar()')
correr(8893,c,(1280,412))
