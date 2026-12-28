# 7.4: lateral/cajón común. Inicio y Viajes con lateral (atajos a lo existente), módulos en el cajón del celular
# (también en la Biblioteca) y título «Módulo · Sección». Solo datos sintéticos; nada se guarda.
from base import *

PLAN='()=>{S.grupos=S.grupos||[];if(!S.grupos.some(g=>g.id==="gz1"))S.grupos.push({id:"gz1",nombre:"Paseo sintético",tipo:Object.keys(VI_TIPOS)[0],personas:[{n:"Ana"}],desde:"2026-12-20",hasta:"2026-12-24",creado:"2026-12-01",cerrado:false,moneda:"COP"})}'
ITEMS='()=>[...document.querySelectorAll("#tabsV [data-mshv]")].map(b=>(b.classList.contains("on")?"*":"")+b.textContent.trim())'

async def c(pg,W):
  await pg.evaluate(PLAN); antes=await pg.evaluate('()=>JSON.stringify(S.grupos)')
  # ---------- Inicio
  await pg.evaluate('()=>irModulo("ini")'); await pg.wait_for_timeout(600)
  it=await pg.evaluate(ITEMS)
  check(len(it)>=3 and it[0].startswith('*') and 'Anotar' in it[0],f'[{W}] Inicio tiene lateral con sus tarjetas {it}')
  check(await pg.evaluate('()=>document.body.classList.contains("msh")&&$("#tabsV").classList.contains("mshNav")&&!$("#tabsV").hidden'),f'[{W}] el lateral de Inicio usa el sistema común')
  r=await pg.evaluate('''()=>{const b=[...document.querySelectorAll("#tabsV [data-mshv]")].find(x=>/Mis módulos/.test(x.textContent));if(!b)return null;const d=document.querySelector("#view details.vl-mods");if(d)d.open=false;b.click();
     return {abierto:d?d.open:null,on:b.classList.contains("on")}}''')
  check(r and r['on'] and r['abierto'] in (True,None),f'[{W}] tocar «Mis módulos» lo marca y abre la tarjeta plegada {r}')
  if W<900:
    t=await pg.evaluate('()=>$("#mshTit").textContent.trim()'); check(t.startswith('Inicio'),f'[{W}] título en Inicio: {t}')
  # ---------- otro módulo: el lateral virtual se esconde
  await pg.evaluate('()=>irModulo("fin")'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('()=>$("#tabsV").hidden&&$("#tabs").classList.contains("mshNav")'),f'[{W}] en Finanzas se usa su barra original, no el lateral de Inicio')
  if W<900:
    t=await pg.evaluate('()=>$("#mshTit").textContent.trim()'); check(await pg.evaluate('()=>!!document.querySelector("#mshTit .mshMd")&&$("#mshTit .mshMd").textContent==="Finanzas"') and 'Inicio' in t,f'[{W}] título «Módulo · Sección»: {t}')
  # ---------- Viajes
  await pg.evaluate('()=>{VI.vista="lista";irModulo("via")}'); await pg.wait_for_timeout(600)
  it=await pg.evaluate(ITEMS); check(it[0].startswith('*') and 'Todos los planes' in it[0] and any('Paseo sintético' in x for x in it),f'[{W}] Viajes: lateral con los planes {it}')
  await pg.evaluate('()=>[...document.querySelectorAll("#tabsV [data-mshv]")].find(b=>/Paseo sintético/.test(b.textContent)).click()'); await pg.wait_for_timeout(500)
  it=await pg.evaluate(ITEMS); check(await pg.evaluate('()=>VI.vista==="grupo"&&VI.g==="gz1"') and any(x.startswith('*') and 'Gastos' in x for x in it),f'[{W}] abrir el plan desde el lateral {it}')
  check(await pg.evaluate('()=>{const s=document.querySelector("#view .seg [data-vsub]").closest(".seg");return getComputedStyle(s).display!=="none"&&!!$("#viV")&&getComputedStyle($("#viV")).display!=="none"}'),f'[{W}] las pestañas y el ◀ originales del plan siguen a la vista')
  await pg.evaluate('()=>[...document.querySelectorAll("#tabsV [data-mshv]")].find(b=>/Saldos/.test(b.textContent)).click()'); await pg.wait_for_timeout(500)
  r=await pg.evaluate('()=>({sub:VI.sub,orig:document.querySelector("#view [data-vsub=saldos]").classList.contains("on"),lat:[...document.querySelectorAll("#tabsV .on")].map(b=>b.textContent.trim())})')
  check(r['sub']=='saldos' and r['orig'] and any('Saldos' in x for x in r['lat']),f'[{W}] «Saldos» del lateral pulsa el botón original {r}')
  await pg.evaluate('()=>[...document.querySelectorAll("#tabsV [data-mshv]")].find(b=>/Todos los planes/.test(b.textContent)).click()'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('()=>VI.vista==="lista"'),f'[{W}] «Todos los planes» vuelve a la lista')
  # ---------- cajón del celular con módulos
  if W<900:
    await pg.evaluate('()=>irModulo("hog")'); await pg.wait_for_timeout(500)
    await pg.evaluate('()=>$("#mshMenu").click()'); await pg.wait_for_timeout(300)
    r=await pg.evaluate('()=>({ab:document.body.classList.contains("mshAb"),mods:[...document.querySelectorAll(".mshNav .mshMod")].filter(b=>getComputedStyle(b).display!=="none").map(b=>b.textContent.trim()),cur:(document.querySelector(".mshNav .mshMod.on")||{}).textContent})')
    check(r['ab'] and len(r['mods'])>=5 and 'Hogar' in (r['cur'] or ''),f'[{W}] el cajón lista los módulos {r}')
    await pg.evaluate('()=>[...document.querySelectorAll(".mshNav .mshMod")].find(b=>/Diario/.test(b.textContent)).click()'); await pg.wait_for_timeout(500)
    check(await pg.evaluate('()=>MOD==="dia"&&!document.body.classList.contains("mshAb")'),f'[{W}] un módulo del cajón cambia de módulo y cierra el cajón')
    await pg.evaluate('()=>irModulo("bib")'); await pg.wait_for_timeout(600)
    await pg.evaluate('()=>bmCajon(true)'); await pg.wait_for_timeout(300)
    n=await pg.evaluate('()=>[...document.querySelectorAll("#bmNav .mshMod")].filter(b=>getComputedStyle(b).display!=="none").length')
    check(n>=5,f'[{W}] la Biblioteca también lista los módulos en su cajón ({n})')
    await pg.evaluate('()=>[...document.querySelectorAll("#bmNav .mshMod")].find(b=>/Salud/.test(b.textContent)).click()'); await pg.wait_for_timeout(500)
    check(await pg.evaluate('()=>MOD==="sal"&&!document.body.classList.contains("bmNavAb")'),f'[{W}] desde la Biblioteca se cambia de módulo')
  else:
    n=await pg.evaluate('()=>[...document.querySelectorAll(".mshMod")].filter(b=>getComputedStyle(b).display!=="none").length')
    check(n==0,f'[{W}] en computador no se duplica la lista de módulos ({n})')
  # ---------- barra horizontal: el lateral virtual no queda colgado
  await pg.evaluate('()=>{mshModo(false);irModulo("ini")}'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('()=>!$("#tabsV")||$("#tabsV").hidden'),f'[{W}] con «Barra horizontal» Inicio no muestra el lateral')
  await pg.evaluate('()=>mshModo(true)'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('()=>JSON.stringify(S.grupos)')==antes,f'[{W}] los datos no cambian')
correr(8996,c)
