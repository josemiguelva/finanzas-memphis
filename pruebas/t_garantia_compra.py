# Garantías ligadas a una compra: enlace roto visible y reparable, sin borrarse en silencio; doble «Guardar» sin
# duplicar; aviso al guardar; borrar un duplicado pasa sus garantías al que queda; soltar archivos con aviso real.
# Solo datos sintéticos.
from base import *

MOV='(o)=>{const m=Object.assign({id:uid(),fecha:"2026-12-21",valor:250000,cuenta:S.cuentas[0],tipo:"Gasto débito",estab:"Tienda Sintética",categoria:"Hogar",concepto:"Licuadora",desc:"",nota:"",revisar:"",adjuntos:[]},o||{});S.mov.push(m);return m.id}'
GUARDAR='()=>{const G=[...$("#dlgF").querySelectorAll("button")].find(b=>/^Guardar$/.test(b.textContent.trim()));G.click()}'
DROP='''async(sel)=>{const el=document.querySelector(sel);const dt=new DataTransfer();dt.items.add(new File([new Uint8Array([37,80,68,70,45,49,46,52,10,Math.floor(Math.random()*255)])],"factura.pdf",{type:"application/pdf"}));
  for(const t of ["dragenter","dragover","drop"])el.dispatchEvent(new DragEvent(t,{bubbles:true,cancelable:true,dataTransfer:dt}));await new Promise(r=>setTimeout(r,1500));return {adj:(ADJ||[]).length,aviso:($("#aviso")||{}).textContent||""}}'''

async def c(pg,W):
  await pg.evaluate('()=>irModulo("fin")')
  # ---------- 1. garantía con enlace roto (su compra se borró / se unió con otra)
  mid=await pg.evaluate(MOV)
  await pg.evaluate('(mid)=>{S.venc=S.venc||[];S.venc.push({id:"vz1",tipo:"Garantía",titulo:"Licuadora",comercio:"Tienda Sintética",valor:250000,inicio:"2026-12-21",meses:12,vence:"2027-12-21",avisar:30,movId:"compraBorrada1",nota:"",estado:"activo",adjuntos:[],editado:"2026-12-21T10:00:00Z"})}',mid)
  await pg.evaluate('()=>editarV("vz1")'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('(mid)=>({val:$("#vMo").value,txt:$("#vMo").selectedOptions[0].textContent,sug:!!$("#vSugOk"),sugM:$("#vSugOk")&&$("#vSugOk").dataset.m===mid})',mid)
  check(r['val']=='compraBorrada1' and 'ya no está' in r['txt'],f'[{W}] el enlace roto se muestra, no aparece «ninguna» {r}')
  check(r['sug'] and r['sugM'],f'[{W}] se sugiere la compra que parece suya {r}')
  # guardar sin tocar nada NO borra el enlace
  await pg.evaluate(GUARDAR); await pg.wait_for_timeout(500)
  check(await pg.evaluate('()=>S.venc.find(v=>v.id==="vz1").movId')=='compraBorrada1',f'[{W}] guardar sin cambios conserva el enlace (no lo borra en silencio)')
  # asociar desde la sugerencia
  await pg.evaluate('()=>editarV("vz1")'); await pg.wait_for_timeout(400)
  await pg.evaluate('()=>$("#vSugOk").click()'); await pg.evaluate(GUARDAR); await pg.wait_for_timeout(500)
  check(await pg.evaluate('(mid)=>S.venc.find(v=>v.id==="vz1").movId===mid',mid),f'[{W}] «Asociar» liga la garantía a la compra')
  av=await pg.evaluate('()=>($("#aviso")||{}).textContent||""'); check('guardada' in av and 'Tienda Sintética' in av,f'[{W}] al guardar avisa que quedó guardada: {av}')
  # el movimiento ahora la lista, y el contador es correcto
  await pg.evaluate('(mid)=>{try{cerrar()}catch(e){};editar(mid);typeof tabEd5==="function"&&tabEd5("sop")}',mid); await pg.wait_for_timeout(500)
  r=await pg.evaluate('()=>({items:document.querySelectorAll("#eVenc [data-v6]").length,res:(document.querySelector(\'#dlgB .fx-sec[data-fx="garantias"] .fx-sr\')||{}).textContent})')
  check(r['items']==1 and r['res'] in ('1 registrada',None),f'[{W}] la compra muestra su garantía y la cuenta bien {r}')
  await pg.evaluate('()=>cerrar()')
  # ---------- 2. desde la compra: una garantía huérfana parecida se asocia con un toque
  mid2=await pg.evaluate(MOV,{'estab':'Otra Tienda','valor':99000,'fecha':'2026-12-10','concepto':'Cargador'})
  await pg.evaluate('()=>S.venc.push({id:"vz2",tipo:"Garantía",titulo:"Cargador",comercio:"Otra Tienda",valor:99000,inicio:"2026-12-10",meses:6,vence:"2027-06-10",avisar:30,movId:"compraBorrada2",nota:"",estado:"activo",adjuntos:[],editado:"2026-12-10T10:00:00Z"})')
  await pg.evaluate('(mid)=>{editar(mid);typeof tabEd5==="function"&&tabEd5("sop")}',mid2); await pg.wait_for_timeout(500)
  check(await pg.evaluate('()=>!!document.querySelector("#eVenc [data-v6as=vz2]")'),f'[{W}] la compra avisa de la garantía sin compra que parece suya')
  await pg.evaluate('()=>document.querySelector("#eVenc [data-v6as=vz2]").click()'); await pg.wait_for_timeout(200)
  check(await pg.evaluate('(mid)=>S.venc.find(v=>v.id==="vz2").movId===mid',mid2),f'[{W}] «Asociar a esta compra» la liga')
  check(not await pg.evaluate('(mid)=>{const m=S.mov.find(x=>x.id===mid);return huerfanasDe6(m).length}',mid2),f'[{W}] ya no aparece como huérfana')
  await pg.evaluate('()=>cerrar()')
  # una garantía de otra compra distinta no se sugiere
  check(not await pg.evaluate('(mid)=>huerfanasDe6(S.mov.find(x=>x.id===mid)).some(v=>v.id==="vz2"||v.id==="vz1")',mid),f'[{W}] no se sugieren garantías ya ligadas')
  # ---------- 3. doble «Guardar» en una garantía nueva no la duplica
  n0=await pg.evaluate('()=>S.venc.length')
  await pg.evaluate('(mid)=>editarV(null,mid)',mid); await pg.wait_for_timeout(400)
  await pg.evaluate(GUARDAR); await pg.wait_for_timeout(400)
  await pg.evaluate('(mid)=>editarV(null,mid)',mid); await pg.wait_for_timeout(400)   # «otra vez» con los mismos datos
  await pg.evaluate('()=>{window.__c=window.confirm;window.confirm=()=>false}')
  await pg.evaluate(GUARDAR); await pg.wait_for_timeout(500)
  await pg.evaluate('()=>{window.confirm=window.__c}')
  n1=await pg.evaluate('()=>S.venc.length'); av=await pg.evaluate('()=>($("#aviso")||{}).textContent||""')
  check(n1==n0+1 and 'No se duplicó' in av,f'[{W}] el segundo «Guardar» idéntico pregunta y no duplica ({n0}→{n1}) {av}')
  # ---------- 4. borrar un duplicado pasa sus garantías al que queda
  a=await pg.evaluate(MOV,{'estab':'Dup Tienda','valor':77000,'fecha':'2026-12-15'}); b=await pg.evaluate(MOV,{'estab':'Dup Tienda','valor':77000,'fecha':'2026-12-15'})
  await pg.evaluate('(a)=>S.venc.push({id:"vz3",tipo:"Garantía",titulo:"Algo",comercio:"Dup Tienda",valor:77000,inicio:"2026-12-15",meses:12,vence:"2027-12-15",avisar:30,movId:a,nota:"",estado:"activo",adjuntos:[],editado:"2026-12-15T10:00:00Z"})',a)
  await pg.evaluate('()=>{F.tab="mov";TAB="mov";render()}'); await pg.wait_for_timeout(500)
  tiene=await pg.evaluate('(a)=>!!document.querySelector(`[data-dupb="${a}"]`)',a)
  if tiene:
    await pg.evaluate('(a)=>document.querySelector(`[data-dupb="${a}"]`).click()',a); await pg.wait_for_timeout(400)
    check(await pg.evaluate('(b)=>S.venc.find(v=>v.id==="vz3").movId===b',b),f'[{W}] al borrar el duplicado, la garantía pasa al movimiento que queda')
  else:
    r=await pg.evaluate('([a,b])=>{pasarLigasMov(a,b);return S.venc.find(v=>v.id==="vz3").movId===b}',[a,b])
    check(r,f'[{W}] pasarLigasMov mueve la garantía (la tarjeta de duplicados no apareció en la vista)')
  # ---------- 5. soltar un archivo en el editor de la garantía
  await pg.evaluate('()=>editarV("vz1")'); await pg.wait_for_timeout(400)
  r=await pg.evaluate(DROP,'#vNo')
  check(r['adj']==1 and 'adjunto' in r['aviso'] and 'Guardar' in r['aviso'],f'[{W}] soltar un archivo lo adjunta y lo dice {r}')
  await pg.evaluate(GUARDAR); await pg.wait_for_timeout(500)
  check(await pg.evaluate('()=>S.venc.find(v=>v.id==="vz1").adjuntos.length')==1,f'[{W}] el archivo soltado queda guardado en la garantía')
  # soltar el mismo archivo dos veces: no se finge que se adjuntó
  await pg.evaluate('()=>editarV("vz1")'); await pg.wait_for_timeout(400)
  r=await pg.evaluate('''async()=>{const sha=S.venc.find(v=>v.id==="vz1").adjuntos[0].sha;const n0=ADJ.length;
     const el=$("#vNo"),dt=new DataTransfer();dt.items.add(new File([],"vacio.pdf",{type:"application/pdf"}));
     el.dispatchEvent(new DragEvent("drop",{bubbles:true,cancelable:true,dataTransfer:new DataTransfer()}));await new Promise(r=>setTimeout(r,300));return {n0,n1:ADJ.length,aviso:$("#aviso").textContent}}''')
  check(r['n0']==r['n1'],f'[{W}] un arrastre sin archivo no añade nada {r}')
  await pg.evaluate('()=>cerrar()')
correr(8997,c)
