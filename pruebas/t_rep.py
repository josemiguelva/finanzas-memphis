from base import *
async def c(pg,W):
  # 22 dic 2026 es martes
  casos=[("sacar la basura cada lunes","- [ ] sacar la basura cada lunes 28/12","2026-12-28"),
    ("pagar el arriendo el 5 de cada mes","- [ ] pagar el arriendo el 5 de cada mes 5/1/2027","2027-01-05"),
    ("regar las matas cada 3 días 20/12","- [ ] regar las matas cada 3 días 23/12","2026-12-23"),
    ("backup cada semana 22/12","- [ ] backup cada semana 29/12","2026-12-29"),
    ("tomar agua todos los días","- [ ] tomar agua todos los días 23/12","2026-12-23")]
  for i,(t,esp,fe) in enumerate(casos):
    await pg.evaluate('([i,t])=>{S.diario.push({id:"rp"+i,tipo:"nota",titulo:"",texto:"- [ ] "+t,fecha:hoyISO(),hora:"08:00",franja:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:new Date().toISOString(),editado:"",fijado:false,versiones:[]})}',[i,t])
  await pg.evaluate('changed()')
  for i,(t,esp,fe) in enumerate(casos):
    await pg.evaluate('i=>{const t=todasTareas().find(x=>x.key==="d:rp"+i);marcarTarea(t,true)}',i); await pg.wait_for_timeout(50)
    r=await pg.evaluate('i=>[S.diario.find(e=>e.id==="rp"+i).texto,(todasTareas().find(x=>x.key==="d:rp"+i)||{}).fecha]',i)
    check(r[0]==esp and r[1]==fe,f'[{W}] «{t}» → {r}')
  # marcar desde la casilla de la Agenda (otra vía)
  await pg.evaluate('()=>{TD.vista="dia";TD.fecha=hoyISO();irModulo("dia");render()}'); await pg.wait_for_timeout(400)
  cb=pg.locator('#view [data-d="rp0"] input[type=checkbox]')
  if await cb.count(): await cb.first.click(); await pg.wait_for_timeout(400)
  r=await pg.evaluate('S.diario.find(e=>e.id==="rp0").texto'); check(r=='- [ ] sacar la basura cada lunes 4/1/2027',f'[{W}] desde la Agenda también se repite {r}')
  # una tarea normal no se toca
  await pg.evaluate('()=>{S.diario.push({id:"np",tipo:"nota",titulo:"",texto:"- [ ] llamar a Ana",fecha:hoyISO(),hora:"",franja:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:new Date().toISOString(),editado:"",fijado:false,versiones:[]});marcarTarea(todasTareas().find(x=>x.key==="d:np"),true)}')
  check(await pg.evaluate('S.diario.find(e=>e.id==="np").texto')=='- [x] llamar a Ana',f'[{W}] una tarea sin repetición queda hecha')
correr(8845,c,(1280,))
