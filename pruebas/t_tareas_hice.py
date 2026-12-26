from base import *
# Súper tareas parte 4: «Lo hice» con nota e historial heredado, «contar desde que la hice», nota ligada. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{S.hogar=(S.hogar||[]).filter(x=>!/^zh/.test(x.titulo||""));const h=hoyISO(),d=n=>{const x=new Date(h+"T12:00:00");x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};window.__d=d;
    S.hogar.push(normHo({id:"zhA",titulo:"zh Filtro cafetera",amb:"per",fecha:d(3),hecho:false,rep:{n:15,u:"d"},subs:[{id:"zhS",t:"Cambiar agua",ok:false}],subsF:{zhS:{f:d(4)}},creado:new Date().toISOString()}));render()}''')
  await pg.evaluate('()=>editarTareaU("zhA")'); await pg.wait_for_timeout(700)
  check(await pg.evaluate('!!$("#tarLH")&&!!$("#tarDesde")&&!$("#tarDesdeL").hidden'),f'[{W}] el editor tiene «✅ Lo hice» y «Contar la próxima desde»')
  # contar desde que la hice
  await pg.evaluate('()=>{const s=$("#tarDesde");s.value="hecha";[...document.querySelectorAll("#dlgF button")].find(b=>b.classList.contains("p")).click()}'); await pg.wait_for_timeout(700)
  check(await pg.evaluate('S.hogar.find(x=>x.id==="zhA").repDesde')=="hecha",f'[{W}] «el día que la hice» se guarda')
  # Lo hice con nota (hoy, aunque tocaba en 3 días)
  await pg.evaluate('()=>editarTareaU("zhA")'); await pg.wait_for_timeout(700)
  await pg.evaluate('()=>$("#tarLH").click()'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{$("#lhN").value="estaba muy sucio";[...document.querySelectorAll("#dlgF button")].find(b=>/Hecho y abrir nota/.test(b.textContent)).click()}'); await pg.wait_for_timeout(700)
  r=await pg.evaluate('JSON.stringify(S.hogar.filter(x=>x.titulo==="zh Filtro cafetera").map(x=>({id:x.id,h:x.hecho,f:x.fecha,hist:(x.hist||[]).length,n:(x.hist||[]).slice(-1)[0]&&(x.hist||[]).slice(-1)[0].n,ref:(x.hist||[]).slice(-1)[0]&&(x.hist||[]).slice(-1)[0].ref,sf:x.subsF})))')
  import json;L=json.loads(r);hecha=[x for x in L if x['h']];sig=[x for x in L if not x['h']]
  check(len(hecha)==1 and hecha[0]['n']=="estaba muy sucio",f'[{W}] queda hecha con la nota en el historial')
  f15=await pg.evaluate('__d(15)');f16=await pg.evaluate('__d(16)')
  check(len(sig)==1 and sig[0]['f']==f15,f'[{W}] la siguiente se cuenta desde hoy (dentro de 15 días), no desde la fecha prevista {sig}')
  check(sig and sig[0]['sf'] and list(sig[0]['sf'].values())[0]['f']==f16,f'[{W}] su subtarea con fecha se corre igual (un día después)')
  check(sig and sig[0]['hist']==1,f'[{W}] la siguiente hereda el historial')
  ref=hecha[0]['ref'] if hecha else ""
  check(bool(ref) and await pg.evaluate(f'!!S.diario.find(e=>e.id==="{ref}")&&(S.vinculos||[]).some(v=>[v.a,v.b].includes("d:{ref}")&&[v.a,v.b].includes("ho:zhA"))'),f'[{W}] se creó la nota ligada a la tarea')
  check(await pg.evaluate('$("#dlg").open&&!!$("#deX")'),f'[{W}] y se abre la nota para agregar fotos o audios')
  # historial visible en el editor de la siguiente
  await pg.evaluate('()=>{cerrar();const n=S.hogar.find(x=>x.titulo==="zh Filtro cafetera"&&!x.hecho);editarTareaU(n.id)}'); await pg.wait_for_timeout(700)
  check(await pg.evaluate('!!document.querySelector(".tar-hist")&&document.querySelector(".tar-hist").textContent.includes("estaba muy sucio")'),f'[{W}] el editor muestra el historial con la nota')
  # marcar desde la lista también queda en el historial
  await pg.evaluate('()=>{cerrar();const n=S.hogar.find(x=>x.titulo==="zh Filtro cafetera"&&!x.hecho);marcarHechoHo(n,true)}')
  check(await pg.evaluate('S.hogar.filter(x=>x.titulo==="zh Filtro cafetera"&&!x.hecho).map(x=>(x.hist||[]).length)[0]')==2,f'[{W}] marcarla desde la lista también suma al historial')
  await pg.evaluate('()=>{const ids=new Set(S.hogar.filter(x=>/^zh/.test(x.titulo||"")).map(x=>x.id));S.hogar=S.hogar.filter(x=>!ids.has(x.id));S.diario=S.diario.filter(e=>!/^✅ zh/.test(e.titulo||""));cerrar()}')
correr(8926,c,(412,))
