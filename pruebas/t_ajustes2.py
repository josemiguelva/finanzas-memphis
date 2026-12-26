from base import *
# Ajustes ordenados: áreas plegables, índice, buscador, sin tarjetas perdidas, enlaces directos y listas largas. Datos sintéticos.
ESPERA={"ajDisp":"disp","ajPerfil":"disp","ntCard":"disp","ajApar":"apar","recCard":"seg","dispCard":"seg","pvCard":"seg","rsCard":"datos","ajImp":"datos","ajMudC":"datos",
        "cxCard":"con","ajPrev":"con","capCard":"con","avCard":"con","tgdCfg":"con","gmCard":"con","ajPareja":"comp","bzCard":"comp","ajCat":"fin","iaCard":"ayu","rsemCfg":"ayu","ajEstado":"estado"}
async def c(pg,W):
  await pg.evaluate('()=>{localStorage.removeItem("memphisAjAbiertas");irModulo("aj");render()}'); await pg.wait_for_timeout(2500)
  donde=await pg.evaluate('(()=>{const o={};document.querySelectorAll("#aj2 .card[id]").forEach(c=>{const s=c.closest(".aj2s");o[c.id]=s?s.id.slice(4):"?"});return o})()')
  mal=[f"{k}→{donde.get(k)}" for k,v in ESPERA.items() if k in donde and donde[k]!=v]
  check(not mal,f'[{W}] cada tarjeta está en su área {mal}')
  check(await pg.evaluate('!document.querySelector("#ajCont .card")'),f'[{W}] no queda ninguna tarjeta fuera de las áreas')
  check(await pg.evaluate('!document.querySelector("#aj2-mas:not([hidden])")'),f'[{W}] no hay tarjetas sin clasificar')
  check(await pg.evaluate('[...document.querySelectorAll("#aj2 .aj2s")].every(s=>!s.classList.contains("ab"))'),f'[{W}] las áreas empiezan cerradas')
  # repetidos unidos: una sola Papelera visible en Datos
  n=await pg.evaluate('[...document.querySelectorAll("#aj2-datos .aj2b button")].filter(b=>/^\\W*papelera/i.test(b.textContent.trim())&&!b.hidden&&!b.closest("[hidden]")).length')
  check(n==1,f'[{W}] una sola «Papelera» en Datos y respaldos ({n})')
  check(await pg.evaluate('!!document.querySelector("#aj2-datos button") && [...document.querySelectorAll("#aj2-datos button")].some(b=>/historial/i.test(b.textContent))'),f'[{W}] «Ver historial» quedó junto a respaldos y papelera')
  # abrir y cerrar
  await pg.evaluate('()=>document.querySelector("#aj2-seg .aj2h").click()'); await pg.wait_for_timeout(100)
  check(await pg.evaluate('$("#aj2-seg").classList.contains("ab")&&JSON.parse(localStorage.getItem("memphisAjAbiertas")).includes("seg")'),f'[{W}] tocar la barra abre el área y se recuerda')
  await pg.evaluate('()=>document.querySelector("#aj2-seg .aj2h").click()'); await pg.wait_for_timeout(100)
  check(await pg.evaluate('!$("#aj2-seg").classList.contains("ab")'),f'[{W}] volver a tocar la cierra')
  # índice
  await pg.evaluate('()=>document.querySelector("[data-aj2=con]").click()'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('$("#aj2-con").classList.contains("ab")'),f'[{W}] el índice abre el área')
  # buscador
  await pg.evaluate('()=>{const q=$("#aj2Q");q.value="telegram";q.dispatchEvent(new Event("input"))}'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('$("#aj2-con").classList.contains("ab")&&!$("#capCard").classList.contains("aj2-no")&&$("#ajDisp").classList.contains("aj2-no")&&$("#aj2-fin").hidden'),f'[{W}] buscar «telegram» muestra Conexiones y esconde lo demás')
  await pg.evaluate('()=>{const q=$("#aj2Q");q.value="";q.dispatchEvent(new Event("input"))}'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('!$("#aj2-disp").hidden'),f'[{W}] al borrar la búsqueda vuelve todo')
  # enlace directo irAjustes("seg")
  await pg.evaluate('()=>{localStorage.removeItem("memphisAjAbiertas");irAjustes("seg")}'); await pg.wait_for_timeout(2500)
  check(await pg.evaluate('$("#aj2-seg")&&$("#aj2-seg").classList.contains("ab")'),f'[{W}] irAjustes("seg") abre Seguridad')
  # lista larga de chips
  await pg.evaluate('''()=>{const c=$("#ajPareja");c.insertAdjacentHTML("beforeend",`<div class="opc" id="zzOpc">${Array.from({length:20},(_,i)=>`<label class="fchip ${i<3?"on":"off"}">Persona ${i}</label>`).join("")}</div>`);aj2Listas()}''')
  vis=await pg.evaluate('[...document.querySelectorAll("#zzOpc label")].filter(l=>getComputedStyle(l).display!=="none").length')
  check(vis==3,f'[{W}] una lista larga muestra primero solo lo marcado ({vis} de 20)')
  await pg.evaluate('()=>$("#zzOpc").nextElementSibling.querySelector("button").click()')
  vis=await pg.evaluate('[...document.querySelectorAll("#zzOpc label")].filter(l=>getComputedStyle(l).display!=="none").length')
  check(vis==20,f'[{W}] «Ver todas» las muestra todas ({vis})')
  await pg.evaluate('()=>{const i=$("#zzOpc").nextElementSibling.querySelector("input");i.value="persona 1";i.dispatchEvent(new Event("input"))}')
  vis=await pg.evaluate('[...document.querySelectorAll("#zzOpc label")].filter(l=>getComputedStyle(l).display!=="none").length')
  check(vis==11,f'[{W}] el filtro deja solo las que coinciden ({vis})')
  await pg.evaluate('()=>{const z=$("#zzOpc");z.nextElementSibling.remove();z.remove();localStorage.removeItem("memphisAjAbiertas")}')
correr(8943,c,(412,1280))
