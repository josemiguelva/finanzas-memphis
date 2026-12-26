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
