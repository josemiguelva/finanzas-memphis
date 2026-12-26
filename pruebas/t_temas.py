from base import *
# Ambientes y colores propios: contraste automático, guardado local, restaurar. Datos sintéticos.
RAT='''(a,b)=>{const L=c=>{const r=amRGB(c).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r[0]+.7152*r[1]+.0722*r[2]};const x=L(a),y=L(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}'''
async def c(pg,W):
  v=lambda p: pg.evaluate(f'getComputedStyle(document.documentElement).getPropertyValue("{p}").trim()')
  ids=await pg.evaluate('AMB.map(a=>a.id)'); check(len(ids)>=20,f'[{W}] hay {len(ids)} ambientes')
  malos=await pg.evaluate('''(()=>{const R='''+RAT+''';const out=[];for(const a of AMB){localStorage.setItem("memphisAmb",a.id);amAplicar();const g=p=>getComputedStyle(document.documentElement).getPropertyValue(p).trim();
    const card=g("--card");if(R(g("--ink"),card)<7)out.push(a.id+" letras");if(R(g("--mut"),card)<4.5)out.push(a.id+" secundarios");if(R(g("--pri"),card)<4.5)out.push(a.id+" botones");
    if(R(g("--onpri"),g("--pri"))<4.5)out.push(a.id+" texto de botón");for(const m of AM_MODS)if(R(g("--mc-"+m),card)<3)out.push(a.id+" "+m)}return out})()''')
  check(not malos,f'[{W}] en los {len(ids)} ambientes todo se lee (letras 7:1, botones 4,5:1, íconos 3:1) {malos[:5]}')
  await pg.evaluate('()=>{localStorage.setItem("memphisAmb","galaxia");amAplicar()}')
  check(await pg.evaluate('document.documentElement.dataset.tema')=="oscuro" and (await v("--pri")).lower()=="#ffe81f" and (await v("--onpri"))=="#111418",f'[{W}] Galaxia: oscuro, botones amarillos con letra oscura')
  # panel
  await pg.evaluate('()=>apariencia()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('document.querySelectorAll("#amBox .am-it").length')==len(ids),f'[{W}] la galería muestra todos los ambientes')
  await pg.evaluate('()=>document.querySelector("#amBox [data-amb=lago]").click()'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('document.documentElement.dataset.amb')=="lago" and await pg.evaluate('document.querySelector("#amBox [data-amb=lago]").classList.contains("on")'),f'[{W}] tocar «Lago del sur» lo aplica al instante')
  # botones de color muy claro sobre fondo claro → se oscurece solo
  await pg.evaluate('()=>{document.querySelector("#amBox details").open=true;const i=document.querySelector("[data-cpri-lib]");i.value="#ffee88";i.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(200)
  r=await pg.evaluate('(()=>{const R='+RAT+';const g=p=>getComputedStyle(document.documentElement).getPropertyValue(p).trim();return R(g("--pri"),g("--card"))})()')
  check(r>=4.5 and 'botones' in await pg.evaluate('$("#amAj").textContent'),f'[{W}] un amarillo claro para botones se ajusta solo ({r:.1f}:1) y lo avisa')
  # fondo oscuro propio → tarjetas y letras se sugieren solas
  await pg.evaluate('()=>{localStorage.setItem("memphisAmb","");localStorage.setItem("memphisCol",JSON.stringify({bg:"#15100c",mc:{sal:"#ff00aa"}}));amAplicar()}')
  ok=await pg.evaluate('(()=>{const R='+RAT+';const g=p=>getComputedStyle(document.documentElement).getPropertyValue(p).trim();return document.documentElement.dataset.tema==="oscuro"&&R(g("--ink"),g("--card"))>=7&&g("--mc-sal")!=="" })()')
  check(ok,f'[{W}] fondo oscuro propio: tema oscuro y letras claras automáticas')
  check(await pg.evaluate('JSON.parse(localStorage.getItem("memphisCol")).mc.sal')=="#ff00aa",f'[{W}] el color propio de Salud queda guardado en este dispositivo')
  # restaurar y quitar
  await pg.evaluate('()=>{cerrar();apariencia()}'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>{$("#amRest").click();document.querySelector("#amBox [data-amb=\'\']").click()}'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('!document.documentElement.style.getPropertyValue("--pri")&&!document.documentElement.dataset.amb&&!localStorage.getItem("memphisCol")'),f'[{W}] «Sin ambiente» y «Restaurar» dejan la app como antes')
  # elegir un tema clásico quita el ambiente
  await pg.evaluate('()=>{localStorage.setItem("memphisAmb","magia");amAplicar();cerrar();apariencia()}'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>document.querySelector("[data-ap-t=claro]").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('!document.documentElement.dataset.amb&&document.documentElement.dataset.tema==="claro"'),f'[{W}] elegir «Claro» quita el ambiente')
  # viveza, decoración y tarjetas translúcidas sobre un ambiente
  await pg.evaluate('()=>{cerrar();localStorage.setItem("memphisAmb","atardecer");localStorage.setItem("memphisViv","n");amAplicar()}')
  p0=await v("--pri")
  await pg.evaluate('()=>{apariencia()}'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>document.querySelector("[data-viv=s]").click()'); await pg.wait_for_timeout(200); p1=await v("--pri")
  await pg.evaluate('()=>document.querySelector("[data-viv=i]").click()'); await pg.wait_for_timeout(200); p2=await v("--pri")
  check(len({p0,p1,p2})==3,f'[{W}] Viveza Suave / Normal / Intensa cambia los colores ({p1} {p0} {p2})')
  check(await pg.evaluate('document.querySelector("#amBox [data-amb=atardecer]").style.getPropertyValue("--p")')==await pg.evaluate('amViv("#c2502e","i")'),f'[{W}] las miniaturas muestran la viveza elegida')
  check((await v("--amb-deco"))!="",f'[{W}] la decoración de fondo está encendida por defecto')
  await pg.evaluate('()=>{const c=$("#amDeco");c.checked=false;c.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(200)
  check((await v("--amb-deco"))=="",f'[{W}] la decoración de fondo se puede apagar')
  card=lambda: pg.evaluate('(()=>{const d=document.createElement("i");d.style.background="var(--card)";document.body.appendChild(d);const c=getComputedStyle(d).backgroundColor;d.remove();return c})()')
  await pg.evaluate('()=>{cerrar();localStorage.setItem("memphisTinte","3");localStorage.setItem("memphisTinteCard","1");tnPoner("3");irModulo("sal");render()}'); await pg.wait_for_timeout(300); ct=await card()
  await pg.evaluate('()=>{localStorage.setItem("memphisTinteCard","0");tnPoner("3")}'); await pg.wait_for_timeout(200); cb=await card()
  check(ct!=cb and cb in ("rgb(255, 250, 246)",),f'[{W}] en un ambiente, las tarjetas pueden ir translúcidas ({ct}) o en su color base ({cb})')
  # intensidad por módulo
  bg=lambda: pg.evaluate('getComputedStyle(document.body).backgroundColor')
  await pg.evaluate('()=>{localStorage.setItem("memphisAmb","");amAplicar();localStorage.setItem("memphisTinte","0");localStorage.setItem("memphisTinteMod",JSON.stringify({sal:"3"}));tnPoner("0");irModulo("fin");render()}'); await pg.wait_for_timeout(300); bf=await bg()
  await pg.evaluate('()=>{irModulo("sal");render()}'); await pg.wait_for_timeout(300); bs=await bg()
  check(bf!=bs,f'[{W}] intensidad por módulo: Salud «Notorio» con el resto «Sin color» ({bf} / {bs})')
  await pg.evaluate('()=>{apariencia()}'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('document.querySelector("[data-tnm=sal]").value')=="3",f'[{W}] el panel muestra la intensidad propia de Salud')
  await pg.evaluate('()=>{["memphisViv","memphisAmbDeco","memphisTinteMod","memphisTinteCard"].forEach(k=>localStorage.removeItem(k));localStorage.setItem("memphisTinte","1");tnPoner("1")}')
  # etiquetas de lo detectado (personas, lugares…) legibles en temas oscuros, claros y ambientes
  await pg.evaluate('()=>{cerrar();const ah=new Date().toISOString();S.fichas.push({id:"zt1",nombre:"Ana Prueba",tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:{}});irModulo("ini");render()}'); await pg.wait_for_timeout(300)
  for tema,amb in (("oscuro",""),("claro",""),("oscuro","galaxia"),("claro","lazos")):
    await pg.evaluate(f'()=>{{localStorage.setItem("memphisTema","{tema}");localStorage.setItem("memphisAmb","{amb}");amAplicar();$("#iq").value="fui a Zorrillo con Ana y Rafa";previewI()}}'); await pg.wait_for_timeout(200)
    m=await pg.evaluate('Math.min(...[...document.querySelectorAll("#iqP .dchip")].map(c=>{const s=getComputedStyle(c);return amRatio(s.color,s.backgroundColor)}))')
    check(m>=4.5,f'[{W}] etiquetas de personas legibles en {tema}{" + "+amb if amb else ""} ({m:.1f}:1)')
  await pg.evaluate('()=>{$("#iq").value="";previewI();S.fichas=S.fichas.filter(f=>f.id!=="zt1")}')
  await pg.evaluate('()=>{cerrar();localStorage.removeItem("memphisAmb");localStorage.removeItem("memphisTema");amAplicar()}')
correr(8957,c,(412,1280))
