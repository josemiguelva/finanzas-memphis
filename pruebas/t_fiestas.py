# 🎉 Celebraciones en Inicio: fechas, franja, cerrar por hoy, animación una vez al día, cumpleaños, aniversario,
# países, desmarcar, apagar, validación del ajuste y compatibilidad con la versión publicada. Datos sintéticos.
import os, subprocess, tempfile, tarfile, io
import base
from base import *
REF=os.environ.get('FZ_REF','e7d89a6')
async def c(pg,W):
  f=await pg.evaluate('[fzIso(fzPascua(2026)),fzIso(fzPascua(2027)),fzIso(fzNth(2026,9,6,3)),fzIso(fzNth(2026,5,0,2)),fzIso(fzNth(2026,6,0,3)),fzIso(fzNth(2026,4,6,-1)),fzIso(fzNth(2026,8,0,2))]')
  check(f==['2026-04-05','2027-03-28','2026-09-19','2026-05-10','2026-06-21','2026-04-25','2026-08-09'],f'[{W}] fechas calculadas: Pascua, Amor y Amistad, Madre, Padre, Niño (Col. y Chile) {f}')
  t=await pg.evaluate('''(()=>{const ids=d=>fzHoy(d).map(x=>x.id);return {nav:ids("2026-12-24"),fin:ids("2026-12-31"),ene:ids("2027-01-01"),nov:fzHoy("2026-12-20").map(x=>x.tit),cl:ids("2026-09-18"),ss:ids("2026-03-31"),val:ids("2026-02-14")}})()''')
  check('navidad' in t['nav'] and 'anionuevo' in t['fin'] and 'anionuevo' in t['ene'],f'[{W}] Navidad y Año Nuevo (30 dic – 1 ene) {t["nav"]} {t["fin"]} {t["ene"]}')
  check(any('día 5' in x for x in t['nov']) and 'cl-patrias' in t['cl'] and 'semanasanta' in t['ss'] and 'valentin' in t['val'],f'[{W}] Novena (día 5), Fiestas Patrias de Chile, Semana Santa, San Valentín')
  await pg.evaluate('()=>{window.__fzFecha="2026-12-24";localStorage.removeItem("memphisFiestaX");localStorage.removeItem("memphisFiestaAnim");irModulo("ini");render()}'); await pg.wait_for_timeout(500)
  b=await pg.evaluate('(()=>{const f=$("#fiesta");return f?[f.dataset.fz,f.innerText,f.querySelectorAll(".fz-anim>*").length]:null})()')
  check(b and b[0]=='navidad' and 'Navidad' in b[1] and b[2]>0,f'[{W}] el 24 de diciembre Inicio muestra la franja de Navidad, animada la primera vez {b}')
  await pg.wait_for_timeout(2800); await pg.evaluate('()=>render()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('$("#fiesta")&&$("#fiesta .fz-anim").children.length===0'),f'[{W}] la segunda vez del día queda quieta')
  r=await pg.evaluate('(()=>{const b=$("#fiesta").getBoundingClientRect();return [Math.round(b.right),innerWidth]})()'); check(r[0]<=r[1],f'[{W}] la franja no se sale de la pantalla {r}')
  # × recoge en una línea; la línea la vuelve a abrir; sigue recogida durante la celebración
  await pg.evaluate('()=>{localStorage.removeItem("memphisFiestaMin");$("#fiesta .fz-x").click()}'); await pg.wait_for_timeout(200)
  r=await pg.evaluate('(()=>{const l=$("#fzLinea");return [!$("#fiesta"),!!l,l?Math.round(l.querySelector("span").getBoundingClientRect().height):0,l?Math.round(l.getBoundingClientRect().height):0]})()')
  check(r[0] and r[1] and r[2]==2 and r[3]>=12,f'[{W}] la × deja una línea de 2 px (área táctil {r[3]} px) en vez de quitarla {r}')
  await pg.evaluate('()=>{window.__fzFecha="2026-12-25";render()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!!$("#fzLinea")'),f'[{W}] al día siguiente de la misma celebración sigue recogida')
  await pg.evaluate('()=>$("#fzLinea").click()'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('!!$("#fiesta")'),f'[{W}] tocar la línea vuelve a abrir la franja')
  # la celebración en grande, con confeti a pantalla completa (dentro de la ventana)
  await pg.evaluate('()=>{window.__fzFecha="2026-12-24";render()}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>$("#fiesta").click()'); await pg.wait_for_timeout(250)
  r=await pg.evaluate('[!!$("#dlg").open&&$("#dlgB").innerText.includes("Navidad"),!!$("#fzOcA"),!!$("#fzOcN"),!!document.querySelector("dialog[open] #fzCanvas")]')
  check(r==[True,True,True,True],f'[{W}] tocarla abre la celebración en grande con confeti y los dos cierres {r}')
  await pg.evaluate('()=>$("#fzOcA").click()'); await pg.wait_for_timeout(300)
  r=await pg.evaluate('[!$("#fiesta")&&!$("#fzLinea"),fzOcultaAno("navidad","2026-12-24"),fzOcultaAno("navidad","2027-12-24"),Object.keys(S.fiestas.marcas).some(k=>/^h[a-z0-9]+-2026$/.test(k))]')
  check(r==[True,True,False,True],f'[{W}] «ocultar hasta el próximo año» la quita este año y vuelve el siguiente {r}')
  await pg.evaluate('()=>{window.__fzFecha="2026-12-31";render()}'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{$("#fiesta").click()}'); await pg.wait_for_timeout(200); await pg.evaluate('()=>$("#fzOcN").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('S.fiestas.marcas.anionuevo===false&&!$("#fiesta")'),f'[{W}] «no volver a mostrar» la desmarca')
  await pg.evaluate('()=>{const m={...S.fiestas.marcas};delete m.anionuevo;S.fiestas={...S.fiestas,marcas:m};changed();window.__fzFecha="2026-12-24"}')
  # «reducir movimiento» del teléfono: en Automático no hay confeti y avisa; en «Siempre» sí; un lienzo trabado no bloquea
  await pg.emulate_media(reduced_motion='reduce'); await pg.evaluate('()=>{localStorage.removeItem("memphisFiestaMov");window.__fzAvR=0;window.__av=[];const a=window.aviso;window.aviso=t=>{window.__av.push(String(t));return a(t)};document.querySelectorAll("#fzCanvas").forEach(c=>c.remove());fzConfeti("navidad",true)}')
  check(await pg.evaluate('!$("#fzCanvas")&&window.__av.some(t=>t.includes("reducir animaciones"))'),f'[{W}] si el teléfono pide reducir movimiento, en Automático no hay confeti y avisa cómo activarlo')
  await pg.evaluate('()=>{localStorage.setItem("memphisFiestaMov","siempre");fzConfeti("navidad")}')
  check(await pg.evaluate('!!$("#fzCanvas")'),f'[{W}] con «Animaciones: siempre» sí hay confeti')
  await pg.evaluate('()=>{const c=$("#fzCanvas");c.dataset.t=Date.now()-10000;fzConfeti("cumple")}')
  check(await pg.evaluate('document.querySelectorAll("#fzCanvas").length===1&&+$("#fzCanvas").dataset.t>Date.now()-3000'),f'[{W}] un lienzo trabado se reemplaza y no bloquea')
  await pg.evaluate('()=>{localStorage.removeItem("memphisFiestaMov");document.querySelectorAll("#fzCanvas").forEach(c=>c.remove())}'); await pg.emulate_media(reduced_motion='no-preference')
  # acceso desde Hogar
  await pg.evaluate('()=>{irModulo("hog");if(typeof HO!=="undefined")HO.tab="casa";render()}'); await pg.wait_for_timeout(400)
  h=await pg.evaluate('(()=>{const t=document.querySelector("#tabsH [data-th=\'casa\']");if(t)t.click();return true})()'); await pg.wait_for_timeout(400)
  if await pg.evaluate('!!document.querySelector("[data-fzhog]")'):
    await pg.evaluate('()=>document.querySelector("[data-fzhog]").click()'); await pg.wait_for_timeout(300)
    check('Celebraciones en Inicio' in await pg.inner_text('#dlgH'),f'[{W}] el botón «🎉 Celebraciones» de Hogar abre el panel')
    await pg.evaluate('()=>{const y=Object.keys(S.fiestas.marcas).length;[...document.querySelectorAll("#dlgF button")].find(b=>b.textContent==="Guardar").click()}'); await pg.wait_for_timeout(300)
    check(await pg.evaluate('fzOcultaAno("navidad","2026-12-24")'),f'[{W}] guardar el panel conserva lo oculto hasta el próximo año')
  else: check(False,f'[{W}] Hogar › Casa muestra el botón «🎉 Celebraciones»')
  await pg.evaluate('()=>{const m={};S.fiestas={...S.fiestas,marcas:m};changed();irModulo("ini");render()}'); await pg.wait_for_timeout(300)
  # cumpleaños marcado desde la ficha
  await pg.evaluate('()=>{localStorage.removeItem("memphisFiestaX");S.fichas=S.fichas||[];S.fichas.push({id:"pz1",tipo:"persona",nombre:"Ana Prueba",alias:[],datos:{cumple:"1990-12-24"}});changed();editarPersona(S.fichas.find(x=>x.id==="pz1"))}'); await pg.wait_for_timeout(600)
  check(await pg.evaluate('!!$("#fzCel")&&!$("#fzCel").checked'),f'[{W}] la ficha trae «🎉 Celebrar en Inicio»')
  await pg.evaluate('()=>{$("#fzCel").click()}'); await pg.wait_for_timeout(100)
  check(await pg.evaluate('S.fiestas.personas.includes("pz1")'),f'[{W}] al marcarlo queda en el ajuste')
  await pg.evaluate('()=>{cerrar();render()}'); await pg.wait_for_timeout(400)
  b=await pg.evaluate('$("#fiesta")?$("#fiesta").innerText:""')
  check('Hoy cumple Ana' in b and '36 años' in b and 'Navidad' in b,f'[{W}] el cumpleaños va primero (con la edad) y Navidad queda como «también» «{b[:80]}»')
  # aniversario, países, desmarcar y apagar desde el ajuste
  await pg.evaluate('()=>fzConfig()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('document.querySelectorAll("[data-fzm]").length')>=50,f'[{W}] el catálogo ofrece muchas fechas para marcar')
  await pg.evaluate('()=>{$("#fzAniv").value="2015-12-24";document.querySelector("[data-fzm=\'navidad\']").checked=false;document.querySelector("[data-fzpa=\'cl\']").checked=false;[...document.querySelectorAll("#dlgF button")].find(b=>b.textContent==="Guardar").click()}'); await pg.wait_for_timeout(400)
  s=await pg.evaluate('S.fiestas'); check(s['aniv']=='2015-12-24' and s['marcas'].get('navidad') is False and 'cl' not in s['paises'],f'[{W}] el ajuste guarda aniversario, fechas desmarcadas y países')
  t=await pg.evaluate('fzHoy("2026-12-24").map(x=>x.id)'); check('aniv' in t and 'navidad' not in t,f'[{W}] aniversario sí, Navidad desmarcada no {t}')
  check('cl-patrias' not in await pg.evaluate('fzHoy("2026-09-18").map(x=>x.id)'),f'[{W}] sin Chile no salen sus fechas')
  # celebraciones propias
  await pg.evaluate('()=>fzConfig()'); await pg.wait_for_timeout(300)
  await pg.evaluate('()=>{$("#fzNb").click();$("#fzNn").value="Aniversario del grupo";$("#fzNf").value="2020-03-10";$("#fzNk").value="fuegos";$("#fzNm").value="¡Feliz aniversario, grupo!";$("#fzNg").click()}')
  check('Aniversario del grupo' in await pg.inner_text('#fzPro'),f'[{W}] se puede añadir una celebración propia')
  await pg.evaluate('()=>document.querySelector("[data-fzpv]").click()'); await pg.wait_for_timeout(200)
  check('¡Feliz aniversario, grupo!' in await pg.inner_text('#dlgB .fz-prev'),f'[{W}] y verla antes de guardar')
  await pg.evaluate('()=>[...document.querySelectorAll("#dlgF button")].find(b=>b.textContent==="Guardar").click()'); await pg.wait_for_timeout(300)
  t=await pg.evaluate('fzHoy("2026-03-10").filter(x=>x.id.startsWith("propia-")).map(x=>[x.tit,x.sub])')
  check(t and t[0][0]=='¡Feliz aniversario, grupo!' and '6 años' in t[0][1],f'[{W}] sale cada año en su fecha, con los años {t}')
  check(not await pg.evaluate('fzHoy("2026-03-11").some(x=>x.id.startsWith("propia-"))'),f'[{W}] y no en otras fechas')
  await pg.evaluate('()=>{fzConfig()}'); await pg.wait_for_timeout(200); await pg.evaluate('()=>{document.querySelector("[data-fzpq]").click();[...document.querySelectorAll("#dlgF button")].find(b=>b.textContent==="Guardar").click()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('S.fiestas.propias.length')==0,f'[{W}] se puede quitar')
  await pg.evaluate('()=>{S.fiestas.on=false;changed();render()}'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!$("#fiesta")'),f'[{W}] se puede apagar todo')
  # validación del ajuste al cargar
  v=await pg.evaluate('''(()=>{const st=Object.assign(structuredClone(S),{fiestas:{on:"x",paises:["co","zz"],marcas:{"navidad":false,"<img>":true,"pi":"si"},personas:["ok1","<b>"],aniv:"ayer",propias:[{id:"a1",nom:"Mía",f:"2020-01-02",kit:"<x>",msg:"hola"},{id:"<b>",nom:"Mala",f:"2020-01-02"},{id:"a2",nom:"",f:"2020-01-02"}]}});return migrar(st).fiestas})()''')
  check(v['on'] is True and v['paises']==['co'] and v['marcas']=={'navidad':False} and v['personas']==['ok1'] and v['aniv']=='' and [x['id'] for x in v['propias']]==['a1'] and v['propias'][0]['kit']=='cumple',f'[{W}] el ajuste se valida al cargar {v}')
async def anterior(pg,W):
  r=await pg.evaluate('''()=>{const st=Object.assign(structuredClone(S),{fiestas:{on:true,paises:["co"],marcas:{navidad:false,"h1a2b3c-2026":true},personas:["p1"],aniv:"2015-12-24",propias:[{id:"a1",nom:"Mía",f:"2020-01-02",anual:true,kit:"aniv",msg:""}]}});const m=migrar(st);return [m.fiestas.aniv,m.fiestas.marcas["h1a2b3c-2026"],m.fiestas.propias.length]}''')
  check(r==['2015-12-24',True,1],f'[{W}] la versión publicada (fiestas1) conserva el ajuste, lo oculto hasta el próximo año y las propias {r}')
correr(8970,c,(412,1280))
tmp=tempfile.mkdtemp(prefix='memphis_ref_');data=subprocess.run(['git','archive',REF],cwd=base.ROOT,capture_output=True,check=True).stdout
tarfile.open(fileobj=io.BytesIO(data)).extractall(tmp)
raiz=base.ROOT;base.ROOT=tmp
try: correr(8969,anterior,(412,))
except SystemExit: pass
base.ROOT=raiz
