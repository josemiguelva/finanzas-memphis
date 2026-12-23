# Diccionario de datos Memphis (inventario de código, no datos reales)

Referencia: main `4eb7b6136afc26e582ae3ee57f03adbcc93c4f3c`, código funcional `0c00320`. **No es un esquema nuevo ni una autorización de migración**. Los normalizadores son la autoridad: esta guía describe colecciones principales, campos y referencias; para límites exactos y configuraciones especializadas consultar las funciones indicadas. No reproducir secretos ni registros reales.

## Convenciones y almacenamiento
- Estado principal `S`, `APP_ID=finanzas-memphis`, `FORMATO=3` en app.js. `defaults()` aporta valores iniciales; `migrar(st)` reconstruye registros y ejecuta migrarDiario, migrarSalud, migrarVinculos y MIGRAR_EXTRA. Las listas no son modelos de UI.
- `id`: cadena estable; normalizador central ID admite 1–64 letras ASCII, dígitos, guion y guion bajo; módulos pueden restringir distinto. No regenerar un ID válido. Fechas locales YYYY-MM-DD, horas HH:mm (validación variable por módulo), marcas temporales ISO; conservar ausencia, cadena vacía, null y booleanos según el normalizador.
- Texto es texto/Markdown, no HTML ejecutable. Render con esc()/md(). Validar listas, límites, URLs y enumeraciones. No convertir números a texto ni convertir monedas sin lógica original.
- `.fmx`: sobre AES-256-GCM/PBKDF2-SHA256; `sellar`, `abrirSobre`. IndexedDB guarda el sobre y adjuntos cifrados. `.fma`: adjuntos (FMA1 legado y FMA2 con identificador de llave); `cifrarAdj/descifrarAdj/cargarDek`. `.fmc`: Cursos, separado, llave propia `S.cursosK`. No inspeccionar material de claves. Ver SEGURIDAD.md.
- `datosSync()`: proyección **sin cifrar** de finanzas (movimientos, vencimientos, recurrentes y eliminados); no es el esquema entero. No ampliar sus campos ni habilitarlo en pruebas.

## Finanzas — app.js: defaults, migrar, normTC, normDiv
| Colección/campo | Tipo y semántica |
| --- | --- |
| mov | lista de movimientos; id, fecha obligatoria, cuenta, desc, estab, concepto, categoria, tipo, valor numérico no negativo en COP, origen |
| mov (revisión) | conciliacion (vacío, conciliado, solo_banco, solo_registro, pendiente), revisar, nota, filaSheets entero o null, hash, revisado booleano, editado fecha/hora o null |
| mov (opcionales) | recId enlaza rec; hora; pagador yo/fam/ext; com si/no; hito enum; bzv y orden enteros; tc y div objetos; adjuntos lista |
| tc | cuotas 1–72; cuotaActual, valorCuota, tasaMV, tasaEA, saldo números/null; corte fecha; aut texto; modalidad con_intereses/sin_intereses/diferida; manual booleano |
| div | mon código ISO de 3 letras distinto de COP, val importe original (2 decimales), tasa COP/unidad positiva menor a 1e6, fecha, fuente trm/manual/banco. valor contable permanece COP |
| venc | id, tipo (VTIPOS), titulo, comercio, valor, inicio, meses 0–600, vence obligatoria, avisar 0–3650, movId, nota, estado activo/cerrado, invId/docId, editado, adjuntos |
| rec | id, nombre, monto COP, cada 1–120, unidad meses/semanas/dias/anios, inicio, fin, cuenta, auto, activo, avisar, tipo RTIPOS, categoria, comercio, patron, nota, autoRegistro, ultimoAuto, div, editado, historial |
| rec.historial | desde, hasta, monto número/null, cuenta, nota; no confundir con historial general |
| tcRes / tcTasas | tarjeta, corte, moneda/pagarAntes, saldos, pagos, intereses y tasas; ver migrar |
| otros | cuentas, tipos, reglas, reglasVer, saldos, familia (nombre, cuentas, compartidos, ingresos), ventana, mig, tasasMan (divisas.js), renta (extras.js), comAlias (fin4.js), dupNo (fin5.js), dupOk (rec2.js) |

## Diario / Eventos — diario.js: migrarDiario
`diario[]`: id, tipo nota/evento, titulo texto hasta 300, texto Markdown hasta 200000, fecha obligatoria, hora/horaFin, fechaFin posterior a fecha, franja (madrugada/manana/mediodia/tarde/noche), todoDia booleano, lugar, alertas (hasta 5 enteros 0–40320 minutos), adjuntos hasta 200, enlaces hasta 100, creado, editado, fijado, versiones hasta 30.
Opcionales: gcal (uid, desc, cal, visto, src, fuera), cap (de, clas), padre (id distinto del propio), oculto, vis extremos/oculta, proy, color hexadecimal, est 1–5, coleccion, etiquetas (hasta 30), hito, sinAviso, com si/no, trab booleano (laboral/personal), recs (id, fecha, hora, txt, hecho), priv (iv, ct cifrado). No confundir oculto, trab, com y priv: no son equivalentes.
`fichas[]`: id, nombre, tipo persona/tema/lugar, alias, nota, datos (normDatosP), foto (normFotoF), creado, editado. Personas y datos de contacto son sensibles.

## Salud — salud.js: migrarSalud
`salud[]`: id, tipo (episodio/cita/accidente/vacuna/medicamento/examen/control/nota), titulo, texto, fecha obligatoria, hora, fechaFin/horaFin, personas, sintomas, lugar, medico, esp, estado, meds, vacunas, medidas, inc, adjuntos, enlaces, fuentes, movs (legado migrado a vinculos), evo, creado, editado, com, hito, versiones.
- meds: id, n, dosis, cadaH, dias, desde, hora, nota; modo fijo/horas, cont, susp, aviso, ancla, de, tomas (p,r,d,est,nota). vacunas: p,v,dosis,refuerzo. medidas: temp, peso, talla, fc, pa (rangos en código). evo: id,f,h,t,creado,temp,sig. inc se valida en migrarSalud.
- perfilesSalud: id,nombre,nac,sangre,eps,alergias,condiciones,medico,notas,creado,editado; sintomas catálogo.
- salud2.js: ciclo (id,fecha,sangrado,sint,alivio,nota,creado,editado), intimo (id,iv,ct,creado,editado), comidas (id,fecha,hora,tiempo,plato,tam,kcal,prot,grupos,manual,nota,creado,editado), bienestar (id,fecha,animo,energia,suenoCal,estres,sueno,ejercicio,agua,nota,ejTipo,creado,editado), chequeos, alimentos, cicloCfg/comidaCfg/intimoCfg. salud3.js: saludCfg. No añadir estas colecciones a exportación plana ni a IA.

## Biblioteca — biblio.js: migrarBiblio
`biblio[]`: id,tipo (BTIPOS: nota/idea/enlace/referencia/pdf/libro/cita/clase/documento), titulo (400), texto (300000), url HTTP(S), doi, autores, anio de cuatro dígitos, revista,vol,num,pags,editorial,etiquetas,etqNo,hito,coleccion,estado (vacío/por leer/leyendo/leído),vence,fijado,adjuntos,creado,editado,versiones,priv (iv,ct). Etiquetas/colecciones: etiquetas.js. No confundir priv cifrado con simple ocultación.

## Hogar — hogar.js / casa.js / espacios.js
| Colección | Campos principales (además de id, creado, editado cuando corresponden) |
| --- | --- |
| hogar | inv,act,tipo,titulo,nota,fecha,hora,franja,hecho,hechoEn,resp,personas,lugar,subs(id,t,ok,resp),avisar,avisoMin,rep(n,u),costo,movId,adjuntos,priv,por,quien,sig |
| compras | t,cant,ok,priv,por,quien |
| hogarCat | tipo,nombre,ico,subs,rep,borr,por,quien; catálogo base HO_BASE; hogarOcultos lista |
| inventario | nombre,ubic,marca,modelo,serie,compra,valor,garantia,tienda,nota,adjuntos,baja,priv,por,quien |
| documentos | tipo,nombre,titular,vence,ref,aviso,nota,adjuntos,priv,por,quien |
| menu / platos | fecha,comida,plato,ing / nombre,ing; priv,por,quien |
| espacios | nombre,ico,tipo,personas,color,archivado,priv,por,quien |
| espItems | espacio (id de espacios),clase,titulo,texto,fecha,hora,venc,hecho,personas,etiquetas,url,adjuntos,avisado,vistoPor,priv,por,quien |

casa.js usa normIn/normDo/normMe/normPl; espacios.js usa normEs/normEi. priv aquí booleano; no confundir con priv de diario/biblio.

## Proyectos — proyectos.js: MIGRAR_EXTRA
- proy: id,nombre,corto,area,estado,color,inicio,fin,desc,objetivo,personas(n,rol),tema,codigo,agenda,fijado,adjuntos,enlaces,creado,editado.
- ptar: id,proy (id padre de proyecto obligatorio),padre (tarea),tipo,titulo,desc,estado,prioridad,resp,inicio,fin,hora,avance 0–100,dep (id dependencia),orden,hecha,meta,creado,editado. Ver PR_EST/PT_EST/PT_TIPOS/PT_PRI para enumeraciones.

## Cursos — cursos.js: normC, vacioC, fusionC, sellarCur, abrirCur
Estado independiente `C`, versión v=1; llave propia en S.cursosK. Todas las listas tienen id,ed; las siguientes son las propiedades normalizadas:
| Lista/mapa | Campos |
| --- | --- |
| sem | nombre,ini,fin,cortes(n,fin) |
| cur | sem,nombre,codigo,grupo,codoc,color,arch,horario(dia,ini,fin,lugar),porMod,modulos(id,nombre,ini,fin,docente,mio),campos(id,nombre),escala(max,aprueba,dec),asisPeso |
| est | doc,ape,nom,correo,plan,com,tel (datos de terceros) |
| ins | cur,est,n,estado,alta,baja,com,extra; identificador compuesto cur\|est |
| grp | cur,nombre,peso,anular,orden |
| col | cur,grp,titulo,fecha,max,com,orden |
| ses | cur,mod,fecha,hora,horaFin,tema,hecho,plan,cancelada,adjuntos |
| bit | est,cur,fecha,texto |
| nota / asis | mapas por col\|est o ses\|est; v,c,t |
| borr | mapa id → fecha de borrado |

## Inicio y relaciones
Inicio (inicio.js) es una vista agregada de otros módulos; no introducir copias de registros para reordenar tarjetas. Bandeja (captura.js, migrarBandeja), fichas, vinculos y avisos alimentan navegación y captura.
`vinculos[]` (vinculos.js): id,a,b,no,nota,creado; prefijos m,d,s,v,r,f,b,p,t con id; no cambiar referencias. `migrarVinculos` migra movs legado de Salud a vínculos.

## Datos transversales y otros normalizadores
- Adjuntos (normA en app.js): tipo archivo/enlace, nombre,tipoDoc,original,codigo,dur,fechaDoc,savedAt,mime,tam,enCarpeta,evo,tom; url HTTP(S) para enlaces; sha/ruta/data de archivo (data legado). MIME HTML/XML/JS/SVG no permitido por normA; algunos otros módulos aplican normalizadores propios. No ampliar permisos. Enlaces de diario/salud: url,titulo,modo,captura.
- Versiones: t,titulo,texto; `eliminados` marcas de borrado; `papelera` tipo,fecha,obj; `historial`/`papelera2` en historial.js con normalizadores propios. `restauracion` id/fecha. Huellas y `_base*` ancestros: app.js fusionar, fusionLista, LISTAS_EXTRA, CONFIG_EXTRA. No son campos editables.
- Compartición: pareja.js, familia2.js (colPer/colDia), viajes.js (grupos/gcomp), espacios.js; permisos y claves según SEGURIDAD.md. No inferir compartibilidad a partir de la UI. Configuraciones de privacidad: privadas.js, salud2.js, ia.js, perfiles2.js.
- Otros registros/configuraciones especializados: catalogo.js (catalogo), extras.js (plantillas,renta), grupos.js (gruposP), dispositivos.js (disp), buzon.js (buzones), captura.js (bandeja,anydo), avisos.js (avisos), calext.js (calext), correo.js/correo2.js (gmail,gmailIn,remitentes), enlaces.js (enlacesCfg), notarapida.js (notaLlave), respaldo.js (respaldo), ligar2.js (ligarCfg), lugares3.js (lugOSM), mejoras3.js (resumenSem,topes,tgDiario), casafin.js (noRelCF), perfiles2.js (prevWorker,noDupP), app.js (_cfgT,_cfgH), escritura.js (normalización texto), etiquetas.js (colecciones), divisas.js (tasasMan). Inventario orientativo: consultar siempre los hooks MIGRAR_EXTRA / CONFIG_EXTRA / LISTAS_EXTRA de la versión a integrar para cada campo especializado.
- Preferencias visuales de ChatGPT: localStorage memphisUI6Preferencias, modo/remember/sections por editor; no pertenece a S y no contiene el contenido de registros.

## Mantenimiento del diccionario
Cualquier cambio de esquema aprobado debe actualizar esta guía, el normalizador correspondiente, las pruebas en ambas direcciones y su propuesta de migración. Los campos especializados anteriores se indexan por archivo; esta guía no pretende sustituir el código ni constituye un contrato de validación exhaustivo para todas las configuraciones internas.

## Actualización Claude (main 625973a)
La versión de referencia actual incorpora compatVer y compat.js según PROPUESTA-compatibilidad.md; en Salud añade lug a cada anotación evo (límite 300) y fusión de anotaciones por id para conflictos. Hogar conserva avisoMin=-1. Consultar CAMBIOS-claude.md. La capa UX integrada no añade campos.
