from base import *
import io,base64,piexif
from PIL import Image
def jpg_gps(lat,lon):
  def dms(v):
    v=abs(v);d=int(v);m=int((v-d)*60);s=round(((v-d)*60-m)*60*100)
    return ((d,1),(m,1),(s,100))
  ex={"GPS":{piexif.GPSIFD.GPSLatitudeRef:b'N' if lat>=0 else b'S',piexif.GPSIFD.GPSLatitude:dms(lat),piexif.GPSIFD.GPSLongitudeRef:b'E' if lon>=0 else b'W',piexif.GPSIFD.GPSLongitude:dms(lon)},"Exif":{piexif.ExifIFD.DateTimeOriginal:b"2026:12:20 11:30:00"}}
  b=io.BytesIO();Image.new('RGB',(400,300),(90,140,200)).save(b,'jpeg',exif=piexif.dump(ex));return base64.b64encode(b.getvalue()).decode()
async def c(pg,W):
  casos={"4.6097, -74.0817":(4.6097,-74.0817),"4°36'35\"N 74°4'54\"W":(4.6097,-74.0817),
   "https://www.google.com/maps/place/Parque+Sim%C3%B3n+Bol%C3%ADvar/@4.6582,-74.0937,15z/data=!3m1!4b1!4m6!3m5!1s0x8e3f9b!8m2!3d4.6584!4d-74.0938":(4.6584,-74.0938),
   "https://maps.google.com/?q=4.6,-74.08":(4.6,-74.08),"geo:6.2442,-75.5812":(6.2442,-75.5812),"https://waze.com/ul?ll=4.71,-74.03&navigate=yes":(4.71,-74.03),
   "8FVC9G8F+6X":None,"4.6097N, 74.0817W":(4.6097,-74.0817)}
  for t,esp in casos.items():
    r=await pg.evaluate('t=>leerUbicacion(t)',t)
    if esp is None: ok=r and abs(r['lat']-47.365)<0.01 and abs(r['lon']-8.525)<0.01
    else: ok=r and r.get('lat') is not None and abs(r['lat']-esp[0])<0.0005 and abs(r['lon']-esp[1])<0.0005
    check(ok,f'[{W}] entiende «{t[:45]}» → {r}')
  r=await pg.evaluate('leerUbicacion("https://maps.app.goo.gl/AbCdEf123")'); check(r and r.get('corto'),f'[{W}] reconoce enlace corto para resolver')
  r=await pg.evaluate('leerUbicacion("Cra 7 # 40-62, Bogotá")'); check(r and r.get('dir'),f'[{W}] reconoce una dirección')
  r=await pg.evaluate('(()=>{const p=olcRecuperar("9G8F+6X",{lat:47.4,lon:8.6});return p})()'); check(abs(r['lat']-47.365)<0.01,f'[{W}] Plus Code corto con referencia {r}')
  # lugar guardado + nota con ese lugar + mapa
  await pg.evaluate('()=>{const f=guardarLugarGeo("Parque Simón Bolívar",{lat:4.6584,lon:-74.0938},"");S.diario.push({id:"gp1",tipo:"nota",titulo:"Paseo",texto:"caminata",lugar:"Parque Simón Bolívar",fecha:hoyISO(),hora:"10:00",franja:"",horaFin:"",fechaFin:"",todoDia:false,alertas:[],adjuntos:[],enlaces:[],creado:new Date().toISOString(),editado:"",fijado:false,versiones:[]});changed()}')
  g=await pg.evaluate('geoDe(S.diario.find(e=>e.id==="gp1"),"d")'); check(g and abs(g['lat']-4.6584)<1e-4,f'[{W}] la nota toma la ubicación de su lugar')
  await pg.evaluate('()=>{TD.vista="dia";irModulo("dia");render()}'); await pg.wait_for_timeout(400)
  await pg.click('#view [data-d="gp1"]',button='right'); await pg.wait_for_timeout(250)
  its=await pg.evaluate('[...document.querySelectorAll("#ctxMenu .cit")].map(e=>e.textContent)'); await pg.keyboard.press('Escape')
  check(any('Google Maps' in i for i in its) and any('Waze' in i for i in its),f'[{W}] menú: abrir en Google Maps / Waze')
  await pg.wait_for_timeout(800)
  # foto con GPS en el editor → pregunta → al mapa
  b64=jpg_gps(4.6010,-74.0660)
  await pg.evaluate('()=>{localStorage.removeItem("memphisFotoGeo");editarD("gp1")}'); await pg.wait_for_timeout(400)
  await pg.evaluate('async b=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));await adjuntarArchivos([new File([u],"IMG_paseo.jpg",{type:"image/jpeg"})])}',b64); await pg.wait_for_timeout(1500)
  check(await pg.evaluate('!!($("#ctxDlg")&&$("#ctxDlg").open)'),f'[{W}] al subir una foto con GPS pregunta si añadirla al mapa')
  await pg.click('#cdOK'); await pg.wait_for_timeout(300)
  check(await pg.evaluate('ADJ.some(a=>a.geo&&Math.abs(a.geo.lat-4.601)<0.001)'),f'[{W}] la foto queda con su ubicación')
  await pg.evaluate('()=>{if($("#lugDlg")&&$("#lugDlg").open)$("#lugDlg").close()}')
  await pg.locator('#dlg button.p',has_text='Guardar').last.click(); await pg.wait_for_timeout(500)
  if await pg.evaluate('$("#dlg").open'): await pg.evaluate('cerrar()')
  # vista mapa: quitada a pedido (dic 2026, llegó a bloquear la app). No debe aparecer y una vista vieja «mapa» vuelve al día.
  await pg.evaluate('()=>{irModulo("dia");render()}'); await pg.wait_for_timeout(500)
  check(await pg.locator('#tabsD [data-tv="mapa"]').count()==0,f'[{W}] ya no hay pestaña 🗺️ Mapa')
  await pg.evaluate('()=>{TD.vista="mapa";render()}'); await pg.wait_for_timeout(500)
  check(await pg.evaluate('TD.vista')!="mapa" and await pg.locator('#mapaL').count()==0,f'[{W}] una vista vieja «mapa» vuelve al día sin cargar el mapa')
  A=await pg.evaluate('accionesGeo({lat:4.6,lon:-74.08}).filter(Array.isArray).map(a=>a[1]).join("|")')
  check(all(x in A for x in ["Apple Maps","OpenStreetMap","Google Maps","Waze"]) and "mapa de Memphis" not in A,f'[{W}] un lugar se abre en Apple Maps, OSM, Google Maps y Waze ({A})')
correr(8861,c,(1280,412))
