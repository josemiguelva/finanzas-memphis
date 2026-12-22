from base import *
from poblar import poblar
async def menu(pg,sel,W,nombre,espera,movil=False):
  loc=pg.locator(sel).first
  if await loc.count()==0: check(False,f'[{W}] {nombre}: no hay elemento {sel}'); return []
  await loc.scroll_into_view_if_needed()
  if movil:
    b=await loc.bounding_box(); x,y=b['x']+b['width']/2,b['y']+min(12,b['height']/2)
    await pg.evaluate('([x,y,s])=>{const el=document.querySelector(s);const t=new Touch({identifier:1,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent("touchstart",{touches:[t],targetTouches:[t],changedTouches:[t],bubbles:true,cancelable:true}))}',[x,y,sel])
    await pg.wait_for_timeout(800)
    await pg.evaluate('([x,y,s])=>{const el=document.querySelector(s);const t=new Touch({identifier:1,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent("touchend",{touches:[],targetTouches:[],changedTouches:[t],bubbles:true,cancelable:true}))}',[x,y,sel])
  else: await loc.click(button='right')
  await pg.wait_for_timeout(300)
  its=await pg.evaluate('[...document.querySelectorAll("#ctxMenu .cit")].map(e=>e.textContent.trim())')
  check(any(espera in i for i in its),f'[{W}] {nombre}: menú con «{espera}» {its[:4]}')
  await pg.keyboard.press('Escape'); await pg.evaluate('()=>{const m=document.querySelector("#ctxMenu");if(m)m.remove()}')
  await pg.wait_for_timeout(800); return its
async def c(pg,W):
  mv=W<500
  await poblar(pg)
  await pg.evaluate('()=>{const h=hoyISO();S.rec.push({id:"rq1",nombre:"Internet hogar",monto:90000,cada:1,unidad:"mes",inicio:h,cuenta:"",auto:false,activo:true,avisar:3,fin:"",tipo:"Servicio",categoria:"Servicios",comercio:"",patron:"",historial:[]});S.venc.push({id:"vq1",tipo:"Garantía",titulo:"Garantía nevera",comercio:"",valor:0,inicio:h,meses:12,vence:masDias(h,300),avisar:30,movId:"",nota:"",estado:""});changed()}')
  await pg.evaluate('()=>{irModulo("bib");TB.vista="notas";NU.sec="todas";render()}'); await pg.wait_for_timeout(500)
  its=await menu(pg,'#nuLs [data-nu]',W,'Nota en Notas','Mover a libreta',mv)
  await pg.evaluate('()=>{NU.sec="tareas";render()}'); await pg.wait_for_timeout(400)
  await menu(pg,'#nuLs [data-ntk]',W,'Tarea en Notas','Abrir donde está',mv)
  await pg.evaluate('()=>{irModulo("fin");render()}'); await pg.wait_for_timeout(400)
  for t,s in [('rec','[data-t="rec"]')]:
    await pg.evaluate(f'()=>{{const b=document.querySelector(\'{s}\');if(b)b.click()}}'); await pg.wait_for_timeout(500)
  await menu(pg,'#view [data-r="rq1"],#view [data-r5="rq1"]',W,'Recurrente','Ya lo pagué',mv)
  await pg.evaluate('()=>{const L=[...document.querySelectorAll(\'[data-t="venc"]\')].filter(b=>b.offsetParent);if(L[0])L[0].click()}'); await pg.wait_for_timeout(500)
  await menu(pg,'[data-v="vq1"]',W,'Vencimiento','Editar',mv)
  await pg.evaluate('()=>{irModulo("ini");render()}'); await pg.wait_for_timeout(400)
  await menu(pg,'#view .it.nota[data-d]',W,'Nota en el Inicio','Editar',mv)
  # acción real: fijar una nota desde el menú
  await pg.evaluate('()=>{irModulo("bib");TB.vista="notas";NU.sec="todas";render()}'); await pg.wait_for_timeout(400)
  id=await pg.evaluate('document.querySelector("#nuLs [data-nu]").dataset.nu')
  await pg.click(f'#nuLs [data-nu="{id}"]',button='right'); await pg.wait_for_timeout(200)
  antes=await pg.evaluate(f'!!nuObj("{id}").fijado')
  await pg.locator('#ctxMenu .cit',has_text='fijad' if antes else 'Fijar').first.click(); await pg.wait_for_timeout(300)
  check(await pg.evaluate(f'!!nuObj("{id}").fijado')!=antes,f'[{W}] «Fijar arriba» funciona')
correr(8830,c,(1280,412))
