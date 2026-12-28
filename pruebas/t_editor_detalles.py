# 7.5 «esencial + detalles»: grupos con contador en Hogar/tareas (incl. Vínculos que llega tarde) y en Cursos.
# Solo datos sintéticos. Comprueba que los nodos se MUEVEN (mismos ids, sin duplicados) y que guardar conserva todo.
from base import *

CNT='(k)=>{const s=document.querySelector(`#dlgB .fx-sec[data-fx="${k}"]`);if(!s)return null;const c=s.querySelector("summary .fx-cnt");return {oculto:s.hidden,abierto:s.open,cnt:c?c.textContent:"",res:s.querySelector(".fx-sr").textContent}}'

async def c(pg,W):
  # ---------- tarea (editor de Hogar con ámbito): grupos y Vínculos
  await pg.evaluate('()=>{const x=normHo({id:"zzT",titulo:"Tarea sintética",amb:"per",hecho:false,fecha:hoyISO(),creado:new Date().toISOString()});S.hogar.push(x);editarTareaU("zzT")}')
  await pg.wait_for_function('()=>document.querySelector("#dlgB .fx-sec[data-fx=h-vin]")&&document.querySelector("#relBox")&&document.querySelector("#relBox").closest(".fx-sec")',timeout=5000)
  r=await pg.evaluate('''()=>({ids:["hoTit","hoF","hoNota","hoLug","hoSubN","hoPer","hoAv","hoCosto","hoAdj","relBox"].map(i=>document.querySelectorAll("#"+i).length),
     vin:document.querySelector("#relBox").closest(".fx-sec").dataset.fx,suelto:[...$("#dlgB").children].some(e=>e.id==="relBox"),
     ess:["hoTit","hoF"].every(i=>!document.getElementById(i).closest(".fx-sec"))})''')
  check(all(n==1 for n in r['ids']),f'[{W}] cada control existe una sola vez {r["ids"]}')
  check(r['vin']=='h-vin' and not r['suelto'],f'[{W}] «Relacionado con» queda dentro del grupo Vínculos')
  check(r['ess'],f'[{W}] título y fecha siguen a la vista (esencial)')
  v=await pg.evaluate(CNT,'h-vin'); check(v and not v['oculto'] and v['cnt']=='' and v['res']=='Opcional',f'[{W}] Vínculos sin relaciones: sin contador {v}')
  # contadores
  await pg.evaluate('()=>{const p=$("#hoPer");p.value="Ana, Luis";p.dispatchEvent(new Event("input",{bubbles:true}));const n=$("#hoSubN");n.value="Paso uno";n.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));n.dispatchEvent(new Event("input",{bubbles:true}))}')
  await pg.wait_for_timeout(400)
  p=await pg.evaluate(CNT,'h-per'); s=await pg.evaluate(CNT,'h-subs')
  check(p['cnt']=='2',f'[{W}] Personas muestra contador 2 {p}')
  check(s['cnt']=='1',f'[{W}] Subactividades muestra contador 1 {s}')
  await pg.evaluate('()=>{$("#hoTit").value="Tarea sintética editada";$("#hoNota").value="Nota de prueba";$("#hoCosto").value="12000"}')
  await pg.click('#dlgF button.p'); await pg.wait_for_timeout(600)
  g=await pg.evaluate('()=>{const x=S.hogar.find(h=>h.id==="zzT");return x&&{t:x.titulo,n:x.nota,c:x.costo,p:x.personas,s:(x.subs||[]).length,amb:x.amb}}')
  check(g and g['t']=='Tarea sintética editada' and g['n']=='Nota de prueba' and g['c']==12000 and g['p']==['Ana','Luis'] and g['s']==1 and g["amb"]=="per",f'[{W}] guardar conserva todo lo editado en los grupos {g}')
  # ---------- Hogar clásico: mismos grupos, el valor guardado no cambia si solo se abre y se guarda
  await pg.evaluate('()=>{try{cerrar()}catch(e){};const x=normHo({id:"zzH",titulo:"Actividad sintética",hecho:false,fecha:hoyISO(),lugar:"Casa",personas:["Ana"],costo:5000,nota:"n",creado:new Date().toISOString()});S.hogar.push(x);window.__antes=JSON.stringify(S.hogar.find(h=>h.id==="zzH"));editarHo("zzH")}')
  await pg.wait_for_function('()=>document.querySelector("#dlgB .fx-sec[data-fx=h-per]")',timeout=5000)
  p=await pg.evaluate(CNT,'h-per'); l=await pg.evaluate(CNT,'h-lugar')
  check(p['cnt']=='1' and l['res']=='Casa',f'[{W}] resúmenes de Hogar con datos {p} {l}')
  await pg.click('#dlgF button.p'); await pg.wait_for_timeout(600)
  d=await pg.evaluate('()=>{const a=JSON.parse(window.__antes),b=S.hogar.find(h=>h.id==="zzH");return ["titulo","fecha","hora","lugar","personas","costo","nota","subs","resp","avisoMin","rep","hecho","amb"].filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))}')
  check(d==[],f'[{W}] abrir y guardar sin cambios no altera el registro {d}')
  # ---------- Cursos
  await pg.evaluate('()=>{try{cerrar()}catch(e){};editarCurso(null)}')
  await pg.wait_for_function('()=>document.querySelector("#dlgB .fx-sec[data-fx=c-nota]")',timeout=5000)
  r=await pg.evaluate('''()=>({ids:["cuN","cuC","cuG","cuS","cuD","cuH","cuMx","cuAp","cuDe","cuAs","cuPM","cuMods"].map(i=>document.querySelectorAll("#"+i).length),
     grp:["c-doc","c-nota","c-mods"].map(k=>!!document.querySelector(`#dlgB .fx-sec[data-fx="${k}"]`)),
     ess:["cuN","cuS","cuH"].every(i=>!document.getElementById(i).closest(".fx-sec")),abiertos:[...document.querySelectorAll("#dlgB .fx-sec")].filter(s=>s.open).length})''')
  check(all(n==1 for n in r['ids']) and all(r['grp']),f'[{W}] Cursos: grupos y controles únicos {r}')
  check(r['ess'] and r['abiertos']==0,f'[{W}] Cursos: nombre, semestre y horario a la vista; detalles cerrados {r}')
  n=await pg.evaluate(CNT,'c-nota'); check(n['cnt']=='' and 'Sobre' in n['res'],f'[{W}] Calificación con resumen y sin insignia {n}')
  await pg.evaluate('()=>{$("#cuN").value="Curso sintético";$("#cuD").value="Ana, Luis";$("#cuD").dispatchEvent(new Event("input",{bubbles:true}));$("#cuMx").value="5";$("#cuAp").value="3"}')
  await pg.wait_for_timeout(300)
  dc=await pg.evaluate(CNT,'c-doc'); check(dc['cnt']=='2',f'[{W}] Codocentes con contador {dc}')
  # activar módulos dentro del grupo: el botón original sigue funcionando
  await pg.evaluate('()=>{const s=document.querySelector("#dlgB .fx-sec[data-fx=c-mods]");s.open=true;const c=$("#cuPM");c.checked=true;c.dispatchEvent(new Event("change",{bubbles:true}))}')
  await pg.wait_for_timeout(300)
  m=await pg.evaluate('()=>!!document.querySelector("#cuMods #cuMA")||document.querySelector("#cuMods").textContent.length>0')
  check(m,f'[{W}] «Curso por módulos» se despliega dentro del grupo')
  await pg.evaluate('()=>{const c=$("#cuPM");c.checked=false;c.dispatchEvent(new Event("change",{bubbles:true}))}')
  await pg.click('#dlgF button.p'); await pg.wait_for_timeout(800)
  k=await pg.evaluate('()=>{const x=(C.cur||[]).find(c=>c.nombre==="Curso sintético");return x&&{d:x.codoc,m:x.escala.max,a:x.escala.aprueba}}')
  check(k and k['d']=='Ana, Luis' and k['m']==5 and k['a']==3,f'[{W}] Cursos: guardar conserva los campos de los grupos {k}')
  if W==412:
    await pg.evaluate('()=>{try{cerrar()}catch(e){};editarTareaU("zzT")}'); await pg.wait_for_timeout(700)
    await pg.screenshot(path='/home/claude/capturas/t75_tarea.png')
correr(8995,c)
