from base import *
# «¿Quién es?» y «¿Es un lugar?» en la caja de Inicio: lugares, personas nuevas en listas (también dictadas). Datos sintéticos.
async def c(pg,W):
  await pg.evaluate('''()=>{const ah=new Date().toISOString();S.fichas=(S.fichas||[]).filter(f=>!/^zq/.test(f.id));
    for(const [id,n] of [["zq1","Aurelio Prueba"],["zq2","Berta Prueba"],["zq3","Ciro Prueba"]])S.fichas.push({id,nombre:n,tipo:"persona",alias:[],nota:"",creado:ah,editado:"",datos:{}});
    localStorage.removeItem("memphisNoPreguntar");INI.qnX=new Set();irModulo("ini");render()}'''); await pg.wait_for_timeout(500)
  q=lambda t: pg.evaluate('(t)=>{const o=interpretar(t);return (o.quien||[]).map(x=>x.modo+":"+x.w)}',t)
  r=await q("hoy fuimos a Zorrillo Alto con Aurelio, Berta y Dagoberto")
  check("lugar:Zorrillo Alto" in r and "persona:Dagoberto" in r and not any("Aurelio" in x or "Berta" in x for x in r),f'[{W}] escrito: pregunta por el lugar y por la persona nueva, no por las conocidas {r}')
  check(not any(x.startswith("apodo:") for x in r),f'[{W}] ya no pregunta «¿Quién es?» por un lugar')
  r=await q("hoy fuimos a zorrillo con aurelio berta dagoberto y ciro a almorzar")
  check("lugar:zorrillo" in r and "persona:dagoberto" in r and len([x for x in r if x.startswith("persona:")])==1,f'[{W}] dictado sin comas ni mayúsculas: encuentra el lugar y la persona nueva {r}')
  r=await q("voy a comprar pan con mi hermana")
  check(r==[],f'[{W}] «voy a comprar…» no inventa lugares ni personas {r}')
  # acciones
  await pg.evaluate('()=>{const q=$("#iq");q.value="fuimos a Zorrillo Alto con Aurelio y Dagoberto";previewI()}'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>document.querySelector("[data-qa=\'+l\']").click()'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('S.fichas.some(f=>f.tipo==="lugar"&&f.nombre==="Zorrillo Alto")'),f'[{W}] «Guardar como lugar» crea el lugar')
  check(await pg.evaluate('lugarEn("fuimos a Zorrillo Alto")&&lugarEn("fuimos a Zorrillo Alto").nombre')=="Zorrillo Alto",f'[{W}] y la nota lo reconoce como lugar')
  await pg.evaluate('()=>{const s=document.querySelector("[data-qns]");s.value="+p";s.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('S.fichas.some(f=>f.tipo==="persona"&&f.nombre==="Dagoberto")'),f'[{W}] «Persona nueva» crea la ficha')
  check(await pg.evaluate('!document.querySelector(".qn")'),f'[{W}] después ya no pregunta nada')
  await pg.evaluate('()=>{const q=$("#iq");q.value="con Aurelio y Eustaquio";previewI()}'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>{const s=document.querySelector("[data-qns]");s.value="no";s.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('(interpretar("con Berta y Eustaquio").quien||[]).length')==0,f'[{W}] «No preguntar más» se recuerda')
  await pg.evaluate('()=>{const q=$("#iq");q.value="con Aurelio y Filomena";previewI()}'); await pg.wait_for_timeout(200)
  await pg.evaluate('()=>{const s=document.querySelector("[data-qns]");s.value="zq2";s.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('S.fichas.find(f=>f.id==="zq2").alias.includes("Filomena")'),f'[{W}] elegir una persona lo guarda como otro nombre')
  await pg.evaluate('()=>{$("#iq").value="";previewI();S.fichas=S.fichas.filter(f=>!/^zq/.test(f.id)&&!["Zorrillo Alto","Dagoberto"].includes(f.nombre));localStorage.removeItem("memphisNoPreguntar")}')
correr(8941,c,(412,))
# --- personas detectadas: quitar, elegir entre dos con el mismo nombre, nombres de varias palabras, menciones al guardar
async def c2(pg,W):
  await pg.evaluate('''()=>{const ah=new Date().toISOString();const mk=(id,n,al)=>({id,nombre:n,tipo:"persona",alias:al||[],nota:"",creado:ah,editado:"",datos:{}});
    S.fichas=(S.fichas||[]).filter(f=>!/^zw/.test(f.id));S.fichas.push(mk("zw1","Gumersindo Prueba",["Gumer"]),mk("zw2","Hilario Prueba",["Hilario de las Nieves"]),mk("zw3","Ismenia Uno"),mk("zw4","Ismenia Dos"),mk("zw5","Jacinta Prueba"));
    S.sugP={modo:"todas",si:[],no:[]};// prueba de homónimos: que se sugieran todas (el ajuste se prueba en t_sugerir)
    localStorage.removeItem("memphisNoPreguntar");INI.perX=new Set();INI.perElige={};irModulo("ini");render()}'''); await pg.wait_for_timeout(400)
  t="fui a zorrillo con gumer hilario de las nieves kasimiro jacinta ismenia y gumer"
  o=await pg.evaluate('(t)=>{const o=interpretar(t);return {q:o.quien.map(x=>x.modo+":"+x.w),g:o.perG.map(g=>g.k+(g.ambigua?"?":""))}}',t)
  check("persona:kasimiro" in o['q'] and len([x for x in o['q'] if x.startswith("persona:")])==1,f'[{W}] dictado: «de las» dentro de un nombre conocido no corta la lista; solo pregunta por el nuevo {o["q"]}')
  check("ismenia?" in o['g'] and "hilario de las nieves" in o['g'],f'[{W}] marca como dudosa «ismenia» (hay dos) y reconoce el nombre de varias palabras {o["g"]}')
  await pg.evaluate('(t)=>{$("#iq").value=t;previewI()}',t); await pg.wait_for_timeout(200)
  check(await pg.evaluate('!!document.querySelector("[data-pere=ismenia]")'),f'[{W}] pregunta cuál de las dos «ismenia»')
  await pg.evaluate('()=>{const s=document.querySelector("[data-pere=ismenia]");s.value="zw4";s.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(150)
  await pg.evaluate('()=>document.querySelector("[data-perx=jacinta]").click()'); await pg.wait_for_timeout(150)
  m=await pg.evaluate('(()=>{const o=previewI();return conMenciones(o.t,o)})()')
  check("@[Ismenia Dos]" in m and "@[Gumer]" in m and "@[Hilario de las Nieves]" in m and "@[" not in m.split("jacinta")[0][-3:] and "jacinta" in m and "@[Jacinta" not in m,f'[{W}] al guardar: la elegida y las demás quedan ligadas; la quitada no ({m})')
  check(await pg.evaluate('!!document.querySelector("[data-perv=jacinta]")'),f'[{W}] la quitada se puede volver a ligar (↺)')
  await pg.evaluate('()=>{$("#iq").value="";previewI();S.fichas=S.fichas.filter(f=>!/^zw/.test(f.id));delete S.sugP}')
correr(8939,c2,(412,))
