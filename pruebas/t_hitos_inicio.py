from base import *
# ⭐ Importantes en Inicio: solo los recientes (7 días por defecto) y los próximos; ✕ los quita solo de Inicio. Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{const h=hoyISO(),d=n=>{const x=new Date(h+"T12:00:00");x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)},ah=new Date().toISOString();delete S.hitosIni;
    for(const [id,dd,t] of [["dHI1",-15,"Hito viejo"],["dHI2",-3,"Hito reciente"],["dHI3",5,"Hito próximo"],["dHI4",20,"Hito lejano"]])S.diario.push({id,fecha:d(dd),hora:"10:00",tipo:"evento",titulo:t,texto:"",etiquetas:[],adjuntos:[],hito:"x",creado:ah,editado:""});
    irModulo("ini");render()}'''); await pg.wait_for_timeout(600)
  t=await pg.evaluate('($(".hiCard")||{}).textContent||""')
  check("Hito reciente" in t and "Hito próximo" in t,f'[{W}] Inicio muestra el reciente y el próximo')
  check("Hito viejo" not in t and "Hito lejano" not in t,f'[{W}] y no el de hace 15 días ni el de dentro de 20')
  check(t.find("Hito próximo")<t.find("Hito reciente"),f'[{W}] el próximo va primero')
  await pg.evaluate('()=>document.querySelector(".hiCard [data-hix=\'d:dHI2\']").click()'); await pg.wait_for_timeout(400)
  t=await pg.evaluate('($(".hiCard")||{}).textContent||""')
  check("Hito reciente" not in t and await pg.evaluate('!!S.diario.find(e=>e.id==="dHI2").hito'),f'[{W}] ✕ lo quita de Inicio pero sigue marcado con ⭐')
  check(await pg.evaluate('todosHitos().some(h=>h.id==="dHI2")'),f'[{W}] y sigue en ⭐ Importantes')
  await pg.evaluate('()=>{S.hitosIni={dias:30,ocultos:[]};render()}'); await pg.wait_for_timeout(400)
  t=await pg.evaluate('($(".hiCard")||{}).textContent||""')
  check("Hito viejo" in t,f'[{W}] con «30 días» vuelve a salir el de hace 15 días')
  await pg.evaluate('()=>{S.hitosIni={dias:0,ocultos:[]};render()}'); await pg.wait_for_timeout(400)
  check(await pg.evaluate('!$(".hiCard")'),f'[{W}] con «No mostrar en Inicio» la tarjeta desaparece')
  # ajuste en Ajustes
  await pg.evaluate('()=>{delete S.hitosIni;irModulo("aj");render()}'); await pg.wait_for_timeout(2500)
  check(await pg.evaluate('!!$("#hiCfgCard")&&$("#hiCfgCard").closest(".aj2s").id==="aj2-ayu"&&$("#hiDias").value==="7"'),f'[{W}] el ajuste está en Ayudas automáticas con 7 días')
  await pg.evaluate('()=>{const s=$("#hiDias");s.value="14";s.dispatchEvent(new Event("change"))}')
  check(await pg.evaluate('S.hitosIni.dias')==14,f'[{W}] cambiarlo se guarda')
  check(await pg.evaluate('(()=>{const st={hitosIni:{dias:99,ocultos:["d:ok-1","<x>"]}};for(const f of MIGRAR_EXTRA)try{f(st)}catch(e){};return JSON.stringify(st.hitosIni)})()')=='{"dias":7,"ocultos":["d:ok-1"]}',f'[{W}] el ajuste se valida al cargar')
  await pg.evaluate('()=>{S.diario=S.diario.filter(e=>!/^dHI/.test(e.id));delete S.hitosIni;irModulo("ini")}')
correr(8934,c,(412,1280))
