from base import *
async def c(pg,W):
  ok=await pg.evaluate('cargarCursos().then(()=>!!C,e=>String(e))')
  check(ok is True,f'[{W}] Cursos tiene datos de prueba ({ok})')
  if ok is not True: return
  await pg.evaluate('''()=>{const h=hoyISO();C.cur.push({id:"cq1",nombre:"Bioquímica prueba",color:"#3366aa",sem:"",campos:[],horario:[]});C.est.push({id:"eq1",nombre:"Ana",apellido:"Prueba"},{id:"eq2",nombre:"Luis",apellido:"Prueba"});
    C.ins.push({id:"iq1",cur:"cq1",est:"eq1",estado:"activo",n:"Prueba Ana"},{id:"iq2",cur:"cq1",est:"eq2",estado:"activo",n:"Prueba Luis"});C.ses.push({id:"sq1",cur:"cq1",fecha:h,hora:"07:00",tema:"Cinética enzimática",hecho:"",plan:"",cancelada:false,adjuntos:[]});
    CUR.curso="cq1";CUR.vista="curso";CUR.sub="ses";irModulo("cur");render()}''')
  await pg.wait_for_timeout(500)
  sel='[data-sesv="sq1"],[data-cls="sq1"]'
  n=await pg.locator(sel).count()
  if not n:
    await pg.evaluate('()=>{CUR.vista="hoy";render()}'); await pg.wait_for_timeout(300); n=await pg.locator(sel).count()
  check(n>0,f'[{W}] la clase aparece en Cursos')
  if not n: return
  await pg.locator(sel).first.click(button='right'); await pg.wait_for_timeout(250)
  its=await pg.evaluate('[...document.querySelectorAll("#ctxMenu .cit")].map(e=>e.textContent)')
  check(any('Todos presentes' in i for i in its) and any('Cancelar la clase' in i for i in its),f'[{W}] menú de la clase {its}')
  await pg.locator('#ctxMenu .cit',has_text='Todos presentes').click(); await pg.wait_for_timeout(300)
  check(await pg.evaluate('["eq1","eq2"].every(e=>(C.asis["sq1|"+e]||{}).v==="P")'),f'[{W}] «Todos presentes» marca la asistencia')
  await pg.wait_for_timeout(800); await pg.locator(sel).first.click(button='right'); await pg.wait_for_timeout(250)
  await pg.locator('#ctxMenu .cit',has_text='Cancelar la clase').click(); await pg.wait_for_timeout(300)
  check(await pg.evaluate('C.ses.find(s=>s.id==="sq1").cancelada===true'),f'[{W}] «Cancelar la clase» funciona')
correr(8846,c,(1280,))
