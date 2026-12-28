# Buscador completo: también Hogar (actividades y tareas), Casa (inventario, documentos, espacios, bodega, catálogo),
# Viajes (planes y gastos), chequeos de Salud y nombres de adjuntos del Diario; filtro avanzado por módulo, fecha y
# «con archivos». Solo datos sintéticos; nada se guarda.
from base import *

PREP='''()=>{const ah=new Date().toISOString(),P=(c,o)=>{S[c]=S[c]||[];S[c].push(o)};
 P("hogar",normHo({id:"bz1",titulo:"Arreglar ventana zafiro",hecho:false,fecha:"2026-12-20",creado:ah}));
 P("hogar",normHo({id:"bz2",titulo:"Tarea zafiro de la U",amb:"per",hecho:false,fecha:"2025-05-02",creado:ah,adjuntos:[{id:"a1",sha:"ab",original:"acta.pdf",mime:"application/pdf",tam:10,fecha:"2025-05-02"}]}));
 P("hogar",normHo({id:"bz3",titulo:"Secreto zafiro",priv:true,hecho:false,fecha:"2026-12-21",creado:ah}));
 P("inventario",{id:"bz4",nombre:"Licuadora",marca:"Zafiro",ubic:"Cocina",creado:ah});
 P("grupos",{id:"bz5",nombre:"Paseo zafiro",tipo:Object.keys(VI_TIPOS)[0],personas:[{n:"Ana"}],desde:"2026-12-05",hasta:"2026-12-07",creado:ah,cerrado:false,moneda:"COP"});
 P("gcomp",{id:"bz6",grupo:"bz5",tipo:"gasto",fecha:"2026-12-06",concepto:"Almuerzo zafiro",monto:50000,pago:"",partes:{},modo:"igual",nota:"",movId:"",creado:ah,editado:""});
 P("chequeos",{id:"bz7",titulo:"Control zafiro",fecha:"2026-11-02",creado:ah});
 S.diario.push({id:"bz8",tipo:"nota",fecha:"2026-12-10",titulo:"Día normal",texto:"sin palabra clave",adjuntos:[{id:"a2",sha:"cd",original:"factura-zafiro.pdf",mime:"application/pdf",tam:10,fecha:"2026-12-10"}],enlaces:[],creado:ah});}'''
BOX='''(q)=>{let b=document.getElementById("tbox");if(!b){b=document.createElement("div");b.id="tbox";document.body.prepend(b)}pintaBusqueda(q,b);return [...b.querySelectorAll("[data-gk]")].map(a=>a.dataset.gk)}'''
KEYS='()=>[...document.querySelectorAll("#tbox [data-gk]")].map(a=>a.dataset.gk)'

async def c(pg,W):
  await pg.evaluate(PREP)
  k=set(await pg.evaluate('()=>buscarTodo("zafiro").map(r=>r.key)'))
  for key,qu in [("ho:bz1","actividad de Hogar"),("ho:bz2","tarea con ámbito"),("in:bz4","inventario (por marca)"),("g:bz5","plan de Viajes"),("gx:bz6","gasto de un plan"),("ch:bz7","chequeo de Salud"),("d:bz8","nombre de adjunto del Diario")]:
    check(key in k,f'[{W}] encuentra {qu} ({key})')
  check("ho:bz3" in k,f'[{W}] lo «solo para mí» de Hogar es tuyo y sí se busca')
  # ---------- interfaz
  await pg.evaluate('()=>irModulo("ini")'); await pg.wait_for_timeout(300)
  todos=await pg.evaluate(BOX,"zafiro")
  g=await pg.evaluate('()=>[...document.querySelectorAll("#tbox .gh")].map(x=>x.textContent)')
  check(any('Hogar' in x for x in g) and any('Casa' in x for x in g) and any('Viajes' in x for x in g),f'[{W}] grupos nuevos en los resultados {g}')
  await pg.evaluate('()=>$("#tbox #gbFt").click()'); await pg.wait_for_timeout(100)
  check(await pg.evaluate('()=>document.querySelectorAll("#tbox [data-gbm]").length>=6'),f'[{W}] el filtro muestra los módulos')
  await pg.evaluate('()=>$("#tbox [data-gbm=hog]").click()'); await pg.wait_for_timeout(100)
  k=await pg.evaluate(KEYS)
  check(not any(x.startswith(('ho:','in:')) for x in k) and 'g:bz5' in k,f'[{W}] quitar «Hogar y casa» los oculta {k}')
  check('(1)' in await pg.evaluate('()=>$("#tbox #gbFt").textContent'),f'[{W}] el botón cuenta los filtros activos')
  await pg.evaluate('()=>$("#tbox [data-gbm=hog]").click()'); await pg.wait_for_timeout(100)
  await pg.evaluate('()=>$("#tbox [data-gbp=mes]").click()'); await pg.wait_for_timeout(100)
  k=await pg.evaluate(KEYS)
  check('ho:bz1' in k and 'ho:bz3' in k and 'ho:bz2' not in k and 'ch:bz7' not in k and 'in:bz4' not in k,f'[{W}] «Este mes» deja solo lo de diciembre de 2026 {k}')
  await pg.evaluate('()=>$("#tbox [data-gbp=rango]").click()'); await pg.wait_for_timeout(100)
  await pg.evaluate('()=>{const d=$("#tbox #gbD");d.value="2025-01-01";d.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(100)
  await pg.evaluate('()=>{const h=$("#tbox #gbH");h.value="2025-12-31";h.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(100)
  k=await pg.evaluate(KEYS); check(k==['ho:bz2'],f'[{W}] rango de fechas {k}')
  await pg.evaluate('()=>$("#tbox [data-gbp=\'\']").click()'); await pg.wait_for_timeout(100)
  await pg.evaluate('()=>{const a=$("#tbox #gbA");a.checked=true;a.dispatchEvent(new Event("change"))}'); await pg.wait_for_timeout(100)
  k=await pg.evaluate(KEYS); check(set(k)=={'ho:bz2','d:bz8'},f'[{W}] «Solo con archivos» {k}')
  await pg.evaluate('()=>$("#tbox #gbFx").click()'); await pg.wait_for_timeout(100)
  check(len(await pg.evaluate(KEYS))==len(todos),f'[{W}] «Quitar filtros» vuelve a mostrar todo')
  # sin coincidencias por filtro: lo dice
  await pg.evaluate('()=>{GB.f.per="pasado";GB.f.off=["hog","via","sal","dia"]}'); await pg.evaluate(BOX,"zafiro")
  t=await pg.evaluate('()=>$("#tbox").textContent'); check('ninguno cumple los filtros' in t,f'[{W}] avisa cuando los filtros dejan todo fuera')
  await pg.evaluate('()=>{GB.f={off:[],per:"",desde:"",hasta:"",adj:false,ab:false}}')
  # ---------- abrir resultados
  await pg.evaluate('()=>abrirResultado("ho:bz1")'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('()=>$("#dlg").open&&$("#hoTit")&&$("#hoTit").value.includes("zafiro")'),f'[{W}] abre la actividad de Hogar')
  await pg.evaluate('()=>{try{cerrar()}catch(e){};abrirResultado("g:bz5")}'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('()=>MOD==="via"&&VI.vista==="grupo"&&VI.g==="bz5"'),f'[{W}] abre el plan de Viajes')
  await pg.evaluate('()=>{try{cerrar()}catch(e){};abrirResultado("gx:bz6")}'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('()=>$("#dlg").open'),f'[{W}] abre el gasto del plan')
  await pg.evaluate('()=>{try{cerrar()}catch(e){};abrirResultado("ch:bz7")}'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('()=>$("#dlg").open'),f'[{W}] abre el chequeo')
  await pg.evaluate('()=>{try{cerrar()}catch(e){}}')
correr(8998,c)
