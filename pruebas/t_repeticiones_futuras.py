# Repeticiones futuras de Hogar/tareas (dic 2026): una sola regla para todas las vistas. De cada serie se ve solo la
# próxima vez y, en las listas, solo si está en los próximos 45 días. Nada se borra. Solo datos sintéticos.
from base import *

async def c(pg,W):
  await pg.evaluate('''()=>{const ah=new Date().toISOString(),h=hoyISO(),y=+h.slice(0,4),H=o=>S.hogar.push(normHo(Object.assign({hecho:false,creado:ah,amb:"hogar"},o)));
    S.hogar=S.hogar||[];for(let i=1;i<=6;i++)H({id:"arb"+i,titulo:"Armar el arbolito",fecha:(y+i)+"-11-20",rep:{n:1,u:"a"}});
    H({id:"reg1",titulo:"Regar matas",fecha:masDias(h,3),rep:{n:1,u:"s"}});H({id:"reg2",titulo:"Regar matas",fecha:masDias(h,10),rep:{n:1,u:"s"}});
    H({id:"uno",titulo:"Pagar el predial",fecha:masDias(h,90)});H({id:"ven",titulo:"Cambiar filtro",fecha:masDias(h,-2),rep:{n:1,u:"m"}});
    changed();irModulo("dia");TD.vista="tareas";render()}''')
  await pg.wait_for_timeout(500)
  r=await pg.evaluate('''()=>{const c=$("#supCard");if(!c)return null;const lej=c.querySelector(".supLejos");const vis=[...c.querySelectorAll(".tarea-f")].filter(e=>!e.closest(".supLejos")).map(e=>e.textContent);
    return{vis:vis.join("|"),lej:lej?lej.textContent:"",nlej:lej?lej.querySelectorAll(".tarea-f").length:0}}''')
  check(r is not None,f'[{W}] Agenda › Tareas muestra las tareas completas')
  check(r and 'Armar el arbolito' not in r['vis'],f'[{W}] las repeticiones de años futuros no salen en «Próximas»')
  check(r and r['vis'].count('Regar matas')==1,f'[{W}] de una serie semanal solo se ve la próxima vez')
  check(r and 'Cambiar filtro' in r['vis'],f'[{W}] la repetición vencida sí se ve')
  check(r and 'Pagar el predial' in r['vis'],f'[{W}] una tarea única lejana (no repetida) sigue en «Próximas»')
  check(r and r['nlej']==7 and 'Más adelante' in r['lej'],f'[{W}] lo oculto queda en «🔁 Más adelante» plegado ({r and r["nlej"]})')
  # calendario: las repeticiones lejanas (más de 45 días) no se ven; las cercanas sí
  r=await pg.evaluate('''()=>{const y=+hoyISO().slice(0,4);const a=itemsRango((y+1)+"-11-01",(y+1)+"-11-30").filter(x=>x.k==="ho"&&x.h.titulo==="Armar el arbolito").length;const b=itemsRango((y+2)+"-11-01",(y+3)+"-11-30").filter(x=>x.k==="ho"&&x.h.titulo==="Armar el arbolito").length;return [a,b]}''')
  check(r==[0,0],f'[{W}] el calendario no muestra repeticiones de dentro de meses o años {r}')
  # Inicio no se ve afectado y nada se borró
  n=await pg.evaluate('()=>S.hogar.filter(x=>x.titulo==="Armar el arbolito").length')
  check(n==6,f'[{W}] no se borró ninguna repetición ({n})')
  r=await pg.evaluate('()=>itemsRango(hoyISO(),masDias(hoyISO(),12)).filter(x=>x.k==="ho"&&x.h.titulo==="Regar matas").map(x=>x.fecha)')
  check(len(r)>=2,f'[{W}] las repeticiones cercanas sí salen en el calendario {r}')
correr(9037,c)
