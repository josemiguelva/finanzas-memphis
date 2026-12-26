from base import *
# Súper tareas parte 3: subtareas con fecha/aviso, tareas y subtareas en la Agenda, Inicio y avisos (también de pareja en Hogar). Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{S.hogar=(S.hogar||[]).filter(x=>!/^zq/.test(x.titulo||""));const h=hoyISO(),d=n=>{const x=new Date(h+"T12:00:00");x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};window.__d=d;
    S.hogar.push(normHo({id:"zqH1",titulo:"zq Limpiar filtro",tipo:"t_aseo",fecha:d(1),hora:"09:00",hecho:false,avisoMin:60,avisar:[],subs:[{id:"zqS1",t:"Cambiar el agua",ok:false},{id:"zqS2",t:"Secar",ok:false}],subsF:{zqS1:{f:d(2),h:"07:30",av:0}},creado:new Date().toISOString()}));
    S.hogar.push(normHo({id:"zqP1",titulo:"zq Renovar pasaporte",amb:"per",fecha:d(0),hora:"23:50",hecho:false,avisoMin:0,subs:[{id:"zqS3",t:"Sacar foto",ok:false}],subsF:{zqS3:{f:d(-1)}},creado:new Date().toISOString()}));
    TD.filtros=TD.filtros||{};irModulo("ini");render()}'''); await pg.wait_for_timeout(400)
  # editor: fecha de subtarea
  await pg.evaluate('()=>editarTareaU("zqH1")'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('!!document.querySelector("[data-sfb=zqS1]")&&document.querySelector("[data-sfb=zqS1]").classList.contains("on")&&!document.querySelector("[data-sfw=zqS1]").hidden'),f'[{W}] la subtarea con fecha la muestra en el editor')
  check(await pg.evaluate('[...document.querySelectorAll("#dlgB *")].some(e=>e.childElementCount===0&&e.textContent.trim()==="Subtareas")'),f'[{W}] en una tarea se llaman «Subtareas»')
  await pg.evaluate('()=>{document.querySelector("[data-sfb=zqS2]").click();const i=document.querySelector("[data-sff=zqS2]");i.value=__d(3);i.dispatchEvent(new Event("change"));const a=document.querySelector("[data-sfa=zqS2]");a.value="1440";a.dispatchEvent(new Event("change"));[...document.querySelectorAll("#dlgF button")].find(b=>b.classList.contains("p")).click()}'); await pg.wait_for_timeout(800)
  r=await pg.evaluate('JSON.stringify(S.hogar.find(x=>x.id==="zqH1").subsF)')
  check('"zqS2":{"f"' in r and '"av":1440' in r and '"zqS1"' in r,f'[{W}] al guardar quedan las fechas y avisos de las subtareas {r}')
  # agenda
  it=await pg.evaluate('(()=>{const L=itemsRango(__d(-1),__d(3));return L.filter(x=>x.k==="ho"&&x.h&&/^zq/.test(x.h.titulo)).map(x=>(x.sub?"sub:"+x.sub.t:"t:"+x.h.titulo)+"@"+x.fecha)})()')
  d=await pg.evaluate('[__d(-1),__d(0),__d(1),__d(2),__d(3)]')
  check(f"t:zq Limpiar filtro@{d[2]}" in it and f"sub:Cambiar el agua@{d[3]}" in it and f"sub:Secar@{d[4]}" in it,f'[{W}] la Agenda muestra la tarea de Hogar y sus subtareas en su día {it}')
  check(f"t:zq Renovar pasaporte@{d[1]}" in it and f"sub:Sacar foto@{d[0]}" in it,f'[{W}] y también las tareas personales y sus subtareas')
  pv=await pg.evaluate('(()=>{const x=S.hogar.find(x=>x.id==="zqH1");x.rep={n:7,u:"d"};const L=itemsRango(__d(0),__d(30));delete x.rep;return L.filter(i=>i.prev&&i.h.id==="zqH1").map(i=>i.fecha)})()')
  check(len(pv)>=3 and pv[0]==await pg.evaluate('__d(8)'),f'[{W}] una tarea que se repite muestra sus próximas veces en la Agenda {pv}')
  await pg.evaluate('()=>{TD.vista="dia";TD.fecha=__d(2);irModulo("dia")}'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('[...document.querySelectorAll("#view .it.hoag.sub")].some(e=>e.textContent.includes("Cambiar el agua")&&e.textContent.includes("de: zq Limpiar filtro"))'),f'[{W}] en el día se ve «↳ Cambiar el agua · de: zq Limpiar filtro»')
  await pg.evaluate('()=>{const c=document.querySelector("[data-ssk=\'zqH1|zqS1\']");c.checked=true;c.dispatchEvent(new Event("change",{bubbles:true}))}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('S.hogar.find(x=>x.id==="zqH1").subs.find(s=>s.id==="zqS1").ok'),f'[{W}] la subtarea se marca hecha desde la Agenda')
  # Inicio: vencidas y de hoy (personal + su subtarea vencida)
  await pg.evaluate('()=>{INI.modo="ambos";irModulo("ini");render()}'); await pg.wait_for_timeout(500)
  t=await pg.evaluate('[...document.querySelectorAll("#view .tarea-f.sup")].map(e=>e.textContent).join("|")')
  check("zq Renovar pasaporte" in t and "Sacar foto" in t,f'[{W}] Inicio muestra la tarea de hoy y la subtarea vencida')
  # avisos
  av=await pg.evaluate('listaAvisos().filter(a=>/^t[as]zq|^hozq/.test(a.id)).map(a=>a.id)')
  check(any(a.startswith("hozqH1") for a in av) and any(a.startswith("tszqH1zqS2") for a in av) and any(a.startswith("tazqP1") for a in av),f'[{W}] avisos: la tarea de Hogar, la subtarea con aviso y la tarea personal {av}')
  check(not any(a.startswith("tszqH1zqS1") for a in av),f'[{W}] la subtarea ya hecha no avisa')
  # pareja: si la tarea de Hogar es solo para el otro, no me avisa a mí (pero sí la veo en la Agenda)
  av=await pg.evaluate('(()=>{const x=S.hogar.find(x=>x.id==="zqH1");x.avisar=["Otra persona"];return listaAvisos().filter(a=>/zqH1/.test(a.id)).length})()')
  check(av==0,f'[{W}] si el aviso es para la otra persona, a mí no me llega')
  await pg.evaluate('()=>{S.hogar=S.hogar.filter(x=>!/^zq/.test(x.titulo||""));cerrar();TD.vista="";irModulo("ini")}')
correr(8928,c,(412,))
