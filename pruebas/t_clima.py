from base import *
# 🌤 Clima en Inicio: resumen, enlaces a Yr, lugar solo en este equipo, sin consultas sin lugar, apagable. Respuestas simuladas.
FAKE='''()=>{window.__f=[];const f0=window.fetch;window.fetch=async(u,o)=>{u=String(u);window.__f.push(u);
  if(u.startsWith("https://api.open-meteo.com/")){const h=[],p=[];const b=new Date();b.setMinutes(0,0,0);for(let i=0;i<48;i++){const d=new Date(b.getTime()+i*3600e3);h.push(d.toISOString().slice(0,16));p.push(i===3?70:10)}
    return new Response(JSON.stringify({current:{time:h[0],temperature_2m:14.4,apparent_temperature:13.2,weather_code:2,is_day:1},hourly:{time:h,precipitation_probability:p,weather_code:h.map(()=>2)},daily:{temperature_2m_max:[19.2,20],temperature_2m_min:[8.6,9],precipitation_probability_max:[70,40]}}),{status:200,headers:{"Content-Type":"application/json"}})}
  if(u.startsWith("https://nominatim.openstreetmap.org/"))return new Response(JSON.stringify([{name:"Teusaquillo",display_name:"Teusaquillo, Bogotá, Colombia",lat:"4.6398765",lon:"-74.0812345"}]),{status:200});
  return f0(u,o)}}'''
async def c(pg,W):
  await pg.evaluate(FAKE)
  await pg.evaluate('()=>{localStorage.removeItem("memphisClima");localStorage.removeItem("memphisClimaCache");irModulo("ini");render()}'); await pg.wait_for_timeout(500)
  check('elegir lugar' in await pg.inner_text('#cliBox'),f'[{W}] sin lugar invita a elegirlo')
  check(not any('open-meteo' in u for u in await pg.evaluate('window.__f')),f'[{W}] sin lugar no consulta ningún servicio')
  await pg.evaluate('()=>$("#cliCfg").click()'); await pg.fill('#cliQ','Teusaquillo'); await pg.evaluate('()=>$("#cliB").click()'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>document.querySelector(".cli-op").click()'); await pg.wait_for_timeout(500)
  l=await pg.evaluate('JSON.parse(localStorage.getItem("memphisClima"))')
  check(l['nom']=='Teusaquillo' and l['lat']==4.64 and l['lon']==-74.08,f'[{W}] el lugar se guarda en el equipo con coordenadas redondeadas {l}')
  check(await pg.evaluate('!JSON.stringify(S).includes("memphisClima")&&!("clima" in S)'),f'[{W}] el lugar no entra en tus datos cifrados ni se sincroniza')
  r=await pg.evaluate('(()=>{const b=$("#cliBox .cli-chip").getBoundingClientRect();return [Math.round(b.right),innerWidth]})()')
  check(r[0]<=r[1],f'[{W}] el resumen del clima no se sale de la pantalla (borde {r[0]} ≤ {r[1]})')
  t=await pg.inner_text('#cliBox')
  check('14°' in t and '19°/9°' in t and '70 %' in t and 'lluvia ~' in t,f'[{W}] el resumen muestra ahora, máx./mín., lluvia y la próxima hora con lluvia «{t}»')
  us=[u for u in await pg.evaluate('window.__f') if 'open-meteo' in u]
  check(us and 'latitude=4.64&longitude=-74.08' in us[-1],f'[{W}] a Open-Meteo solo van coordenadas aproximadas')
  await pg.evaluate('()=>$("#cliAbre").click()'); await pg.wait_for_timeout(300)
  hs=await pg.evaluate('[...document.querySelectorAll("#dlgB .cli-links a")].map(a=>[a.href,a.target,a.rel])')
  check(len(hs)==2 and 'hourly-table/4.64,-74.08' in hs[0][0] and 'daily-table/4.64,-74.08' in hs[1][0] and hs[0][1]=='_blank' and 'noopener' in hs[0][2],f'[{W}] el detalle abre Yr por hora y 10 días en otra pestaña')
  await pg.evaluate('()=>cerrar()')
  n=len(us); await pg.evaluate('()=>{localStorage.removeItem("memphisClimaCache");render();render()}'); await pg.wait_for_timeout(500)
  check('14°' in await pg.inner_text('#cliBox'),f'[{W}] si Inicio se redibuja mientras llega el pronóstico, igual se muestra')
  us=[u for u in await pg.evaluate('window.__f') if 'open-meteo' in u];n=len(us); await pg.evaluate('()=>{render()}'); await pg.wait_for_timeout(400)
  check(len([u for u in await pg.evaluate('window.__f') if 'open-meteo' in u])==n,f'[{W}] dentro de 30 min usa lo guardado y no vuelve a consultar')
  await pg.evaluate('()=>{cliConfig();$("#cliOn").checked=false;[...document.querySelectorAll("#dlgF button")].find(b=>b.textContent==="Guardar").click()}'); await pg.wait_for_timeout(300)
  check((await pg.inner_text('#cliBox')).strip()=='',f'[{W}] se puede apagar')
  await pg.evaluate('()=>{localStorage.removeItem("memphisClima");localStorage.removeItem("memphisClimaCache")}')
correr(8987,c,(360,412,1280))
