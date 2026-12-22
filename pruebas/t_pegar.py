from base import *
WORD='''<html xmlns:o="urn:schemas-microsoft-com:office:office"><body><p class=MsoTitle><span style='font-size:20pt'>Informe</span></p>
<h1>Resultados del ensayo</h1><p class=MsoNormal>Texto con <b>negrita</b>, <i>cursiva</i> y <span style='background:yellow;mso-highlight:yellow'>resaltado</span>.<o:p></o:p></p>
<p class=MsoListParagraphCxSpFirst style='text-indent:-18.0pt;mso-list:l0 level1 lfo1'><![if !supportLists]><span style='font-family:Symbol'><span style='mso-list:Ignore'>·<span style='font:7.0pt "Times New Roman"'>&nbsp;&nbsp; </span></span></span><![endif]>Primer punto</p>
<p class=MsoListParagraphCxSpMiddle style='margin-left:72.0pt;text-indent:-18.0pt;mso-list:l0 level2 lfo1'><![if !supportLists]><span style='font-family:"Courier New"'><span style='mso-list:Ignore'>o<span>&nbsp;&nbsp; </span></span></span><![endif]>Subpunto</p>
<p class=MsoListParagraphCxSpLast style='text-indent:-18.0pt;mso-list:l0 level1 lfo1'><span style='mso-list:Ignore'>·<span>&nbsp; </span></span>Segundo punto</p>
<table class=MsoTableGrid border=1><tr><td><p><b>Cepa</b></p></td><td><p><b>CMI (µg/mL)</b></p></td></tr><tr><td><p>ATCC 25922</p></td><td><p>2</p></td></tr></table></body></html>'''
GDOCS='''<meta charset="utf-8"><b style="font-weight:normal;" id="docs-internal-guid-1"><h2 dir="ltr"><span style="font-size:16pt;">Plan</span></h2><p dir="ltr"><span style="font-weight:700;">Importante:</span><span style="font-weight:400;"> llevar </span><span style="font-style:italic;">muestras</span><span> y ver </span><a href="https://ejemplo.org/x"><span style="text-decoration:underline;">el protocolo</span></a></p><ul><li dir="ltr"><p dir="ltr"><span>Uno</span></p></li><li><p><span>Dos</span></p><ul><li><p><span>Dos.a</span></p></li></ul></li></ul><ol><li><p>Paso A</p></li><li><p>Paso B</p></li></ol></b>'''
EXCEL='''<html><body><table border=0 cellpadding=0 cellspacing=0 width=300><col width=100><tr height=20><td height=20 width=100>Fecha</td><td width=100>Concepto</td><td width=100 align=right>Valor</td></tr><tr><td>22/12/2026</td><td>Mercado | casa</td><td align=right>50.900</td></tr><tr><td>23/12/2026</td><td>Gasolina</td><td align=right>80.000</td></tr></table></body></html>'''
WEB='''<article><h1>Título del artículo</h1><p>Primer párrafo con <strong>algo</strong>.<br>Segunda línea.</p><blockquote><p>Una cita larga</p></blockquote><pre>codigo()</pre><hr><p>Fin <img src="https://x.org/a.png" width="300"></p><script>alert(1)</script></article>'''
CORREO='''<table width="100%"><tr><td><table><tr><td><p>Hola JM,</p><p>Te envío el <b>resumen</b>.</p></td></tr></table></td></tr></table>'''
async def c(pg,W):
  for nom,h,esp in [("Word",WORD,["# Resultados del ensayo","**negrita**","*cursiva*","==resaltado==","- Primer punto","  - Subpunto","- Segundo punto","| **Cepa** | **CMI (µg/mL)** |","| ATCC 25922 | 2 |"]),
      ("Google Docs",GDOCS,["## Plan","**Importante:** llevar *muestras*","[el protocolo](https://ejemplo.org/x)","- Uno","- Dos","  - Dos.a","1. Paso A","2. Paso B"]),
      ("Excel",EXCEL,["| Fecha | Concepto | Valor |","| --- | --- | --- |","| 22/12/2026 | Mercado \\| casa | 50.900 |"]),
      ("Página web",WEB,["# Título del artículo","**algo**.\nSegunda línea.","> Una cita larga","```\ncodigo()\n```","---"]),
      ("Correo",CORREO,["Hola JM,","Te envío el **resumen**."])]:
    m=await pg.evaluate('h=>htmlAMd(h)',h)
    falt=[e for e in esp if e not in m]
    check(not falt and 'alert(1)' not in m and '|' not in m.split('\n')[0] or nom in('Excel',),f'[{W}] {nom} {"OK" if not falt else "falta "+str(falt)}')
    if falt: print(m)
  # render: tabla y listas anidadas
  html=await pg.evaluate('md("| A | B |\\n| --- | --- |\\n| 1 | **2** |\\n\\n- uno\\n  - sub\\n- dos\\n- [ ] tarea")')
  check('<table class="mdt">' in html and '<th>A</th>' in html and '<strong>2</strong>' in html or '<b>2</b>' in html,f'[{W}] la tabla se ve como tabla')
  check(html.count('<ul')>=2 and 'data-tarea="7"' in html,f'[{W}] listas anidadas y casilla con su línea {html[-260:]}')
  # pegar de verdad en Notas (con imagen embebida)
  await pg.evaluate('()=>{irModulo("bib");TB.vista="notas";render();nuevaNU()}'); await pg.wait_for_timeout(300)
  png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAyCAIAAACRXR/mAAAAQklEQVR4nO3OMQEAAAjDMMC/56ECjjRxkEFmTqdPhQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJ5i94CQEBLbWH4wAAAABJRU5ErkJggg=='
  await pg.evaluate('([h,p])=>{const X=$("#nuX");X.focus();const dt=new DataTransfer();dt.setData("text/html",h+`<p><img src="${p}" width="50" height="50"></p>`);dt.setData("text/plain","Informe");X.dispatchEvent(new ClipboardEvent("paste",{clipboardData:dt,bubbles:true,cancelable:true}))}',[WORD,png])
  await pg.wait_for_timeout(1200)
  v=await pg.evaluate('$("#nuX").value'); n=await pg.evaluate('(nuObj(NU.id)||{adjuntos:[]}).adjuntos.length')
  check('| ATCC 25922 | 2 |' in v and n==1,f'[{W}] pegar en Notas: formato + imagen adjunta ({n})')
  # tabla pegada como texto con tabulaciones (sin HTML)
  await pg.evaluate('()=>{const X=$("#nuX");X.value="";X.focus();const dt=new DataTransfer();dt.setData("text/plain","Nombre\\tNota\\nAna\\t4.5\\nLuis\\t3.8");X.dispatchEvent(new ClipboardEvent("paste",{clipboardData:dt,bubbles:true,cancelable:true}))}'); await pg.wait_for_timeout(300)
  v=await pg.evaluate('$("#nuX").value'); check('| Ana | 4.5 |' in v,f'[{W}] texto con tabulaciones (Excel/Sheets) → tabla {v!r}')
if __name__=="__main__": correr(8833,c,(1280,))
