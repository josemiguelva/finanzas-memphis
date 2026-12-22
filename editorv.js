"use strict";
// =====================================================================================================
// Memphis · ✍️ EDITOR CON FORMATO VISIBLE para 🗒️ Notas. El texto de la nota sigue siendo el mismo de siempre (Markdown
// sencillo: **negrita**, *cursiva*, ~~tachado~~, ==resaltado==, # títulos, - listas, - [ ] tareas, > citas): el editor lo muestra
// formateado y lo vuelve a escribir igual. Antes de abrir una nota verifica la ida y vuelta EXACTA; si no puede, la nota se
// edita como texto (nunca se reescribe distinto). Enlaces, [[notas]], @personas, #temas y `código` quedan como piezas fijas.
// =====================================================================================================
const escA=s=>esc(String(s)).replace(/\n/g,"&#10;");
function vInline(t){const tok=[];const keep=(raw,html)=>"\u0001"+(tok.push(`<span class="vat" contenteditable="false" data-md="${escA(raw)}">${html}</span>`)-1)+"\u0001";
  t=String(t).replace(/[\u0000\u0001]/g,"");
  t=t.replace(/`([^`\n]+)`/g,(m,c)=>keep(m,`<code>${esc(c)}</code>`));
  t=t.replace(/\[\[([^\]\n]{1,150})\]\]/g,(m,x)=>keep(m,`<a class="wiki" data-vwk="${escA(x)}">${esc(x)}</a>`));
  t=t.replace(/\[([^\]\n]{1,300})\]\((https?:\/\/[^\s)]+)\)/g,(m,x,u)=>keep(m,`<a class="vlink" data-vurl="${escA(u)}">${esc(x)}</a>`));
  t=t.replace(/(^|[\s(])(https?:\/\/[^\s<>()]+[^\s<>().,;:!?¿¡"'])/g,(m,p,u)=>p+keep(u,`<a class="vlink" data-vurl="${escA(u)}">${esc(u.length>50?u.slice(0,47)+"…":u)}</a>`));
  if(typeof RE_MEN!=="undefined")t=t.replace(RE_MEN,(m,p,s,br,w)=>{const n=typeof nomMen==="function"?nomMen(br,w):"";if(!n||/^\d+$/.test(n))return m;return p+keep(m.slice(p.length),`<span class="men ${s==="@"?"per":"tem"}">${s}${esc(n)}</span>`)});
  t=esc(t);
  t=t.replace(/\*\*([^*\n]+)\*\*/g,"<b>$1</b>").replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g,"$1<i>$2</i>").replace(/(^|[^_\w])_([^_\n]+)_(?!\w)/g,'$1<i data-m="_">$2</i>').replace(/~~([^~\n]+)~~/g,"<s>$1</s>").replace(/==([^=\n]+)==/g,"<mark>$1</mark>");
  return t.replace(/\u0001(\d+)\u0001/g,(_,i)=>tok[+i])}
function vPrefijo(l){let m;if(m=l.match(/^(#{1,3})\s+/))return[m[0],"vh"+m[1].length];if(m=l.match(/^>\s?/))return[m[0],"vq"];
  if(m=l.match(/^(\s*[-*]\s+\[)( |x|X)(\]\s+)/))return[m[0],"vt"+(m[2]!==" "?" vdone":"")];if(m=l.match(/^\s*[-*•]\s+/))return[m[0],"vu"];if(m=l.match(/^\s*\d+[.)]\s+/))return[m[0],"vo"];return["","vp"]}
function vBloque(l){const [p,cls]=vPrefijo(l),rest=l.slice(p.length),ind=(p.match(/^\s*/)||[""])[0].length;
  return`<div class="vb ${cls}" data-p="${escA(p)}"${ind?` style="margin-left:${Math.min(6,ind)*12}px"`:""}>${cls.startsWith("vt")?`<span class="vchk" contenteditable="false"><input type="checkbox" tabindex="-1" ${cls.includes("vdone")?"checked":""}></span>`:""}${cls==="vo"?`<span class="vnum" contenteditable="false">${esc(p.trim())}</span>`:""}<span class="vc">${vInline(rest)||"<br>"}</span></div>`}
function vRender(md){const L=String(md).replace(/\r/g,"").split("\n");let h="";
  for(let i=0;i<L.length;i++){const l=L[i];
    if(/^```/.test(l)){let j=i+1;while(j<L.length&&!/^```/.test(L[j]))j++;const fin=Math.min(j,L.length-1),raw=L.slice(i,fin+1).join("\n");h+=`<div class="vb vcode" contenteditable="false" data-raw="${escA(raw)}"><pre>${esc(raw)}</pre></div>`;i=fin;continue}
    if(/^(-{3,}|\*{3,})\s*$/.test(l)){h+=`<div class="vb vhr" contenteditable="false" data-raw="${escA(l)}"><hr></div>`;continue}
    h+=vBloque(l)}
  return h}
function vSerIn(node){let s="";for(const n of node.childNodes){if(n.nodeType===3){s+=n.nodeValue.replace(/\u00a0/g," ");continue}if(n.nodeType!==1)continue;const t=n.tagName;
    if(n.dataset&&n.dataset.md!=null){s+=n.dataset.md;continue}if(t==="BR"){s+=n===node.lastChild?"":"\n";continue}if(t==="INPUT")continue;
    if(t==="DIV"||t==="P"){s+="\n"+vSerIn(n);continue}const inner=vSerIn(n);if(!inner)continue;
    if(t==="B"||t==="STRONG")s+="**"+inner+"**";else if(t==="I"||t==="EM"){const m=n.dataset.m||"*";s+=m+inner+m}else if(t==="S"||t==="STRIKE"||t==="DEL")s+="~~"+inner+"~~";
    else if(t==="MARK"||(t==="SPAN"&&/background/i.test(n.getAttribute("style")||"")))s+="=="+inner+"==";else if(t==="CODE")s+="`"+inner+"`";else s+=inner}
  return s}
function vSerBloque(b){if(b.classList.contains("vcode")||b.classList.contains("vhr"))return b.dataset.raw;const c=b.querySelector(".vc");let p=b.dataset.p||"";
  if(b.classList.contains("vt")){const ck=b.querySelector(".vchk input");p=p.replace(/\[( |x|X)\]/,(m,ch)=>ck&&ck.checked?(ch===" "?"[x]":`[${ch}]`):"[ ]")}
  return p+(c?vSerIn(c):b.textContent.replace(/\u00a0/g," "))}
function vSer(root){const out=[];for(const b of root.children){if(!b.classList||!b.classList.contains("vb")){out.push(b.textContent||"");continue}out.push(vSerBloque(b))}return out.join("\n")}
function vSeguro(md){const d=document.createElement("div");d.innerHTML=vRender(md);return vSer(d)===String(md).replace(/\r/g,"")}

// ---------------------------------------------------------------- cursor: (bloque, posición en el texto del bloque)
function vLargo(n){if(n.nodeType===3)return n.nodeValue.length;if(n.nodeType!==1)return 0;if(n.dataset&&n.dataset.md!=null)return n.textContent.length;if(n.tagName==="BR")return 0;let s=0;for(const c of n.childNodes)s+=vLargo(c);return s}
function vCursor(root){const sel=getSelection();if(!sel.rangeCount)return null;const r=sel.getRangeAt(0);if(!root.contains(r.startContainer))return null;
  const b=(r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentElement).closest(".vb");if(!b||b.parentElement!==root)return null;const c=b.querySelector(".vc");const i=[...root.children].indexOf(b);if(!c)return{i,o:0};
  const pre=document.createRange();pre.setStart(c,0);try{pre.setEnd(r.startContainer,r.startOffset)}catch(e){return{i,o:0}}const f=pre.cloneContents();let o=0;for(const n of f.childNodes)o+=vLargo(n);return{i,o}}
function vPonerCursor(root,i,o){const b=root.children[Math.max(0,Math.min(i,root.children.length-1))];if(!b)return;const c=b.querySelector(".vc");const sel=getSelection(),r=document.createRange();
  if(!c){r.setStartAfter(b);r.collapse(true);sel.removeAllRanges();sel.addRange(r);return}
  let rest=o;const walk=n=>{for(const x of n.childNodes){if(x.nodeType===3){if(rest<=x.nodeValue.length){r.setStart(x,rest);return true}rest-=x.nodeValue.length;continue}
      if(x.nodeType===1){if(x.dataset&&x.dataset.md!=null){const L=x.textContent.length;if(rest<=L){r.setStartAfter(x);return true}rest-=L;continue}if(x.tagName==="BR")continue;if(walk(x))return true}}return false};
  if(!walk(c)){r.selectNodeContents(c);r.collapse(false)}r.collapse(true);sel.removeAllRanges();sel.addRange(r)}

// ---------------------------------------------------------------- el editor
const VE={root:null,X:null,alCambiar:null};
function vCargar(root,X,alCambiar){VE.root=root;VE.X=X;VE.alCambiar=alCambiar;const md=X.value;if(!vSeguro(md))return false;root.innerHTML=vRender(md)||vBloque("");if(!root.children.length)root.innerHTML=vBloque("");vBind(root);return true}
function vRefrescarDesdeTexto(){const R=VE.root;if(!R||!VE.X||document.activeElement===R)return;if(vSer(R)===VE.X.value)return;if(!vSeguro(VE.X.value))return;R.innerHTML=vRender(VE.X.value)||vBloque("")}
function vSync(){const R=VE.root;if(!R||!VE.X)return;const md=vSer(R);if(md!==VE.X.value){VE.X.value=md;if(VE.alCambiar)VE.alCambiar()}}
function vNormalizar(R){const mal=[...R.childNodes].some(n=>n.nodeType!==1||!n.classList.contains("vb")||(!n.querySelector(".vc")&&!n.classList.contains("vcode")&&!n.classList.contains("vhr"))||[...n.querySelectorAll(".vc div,.vc p")].length||[...n.querySelectorAll(".vc br")].some(br=>br!==br.parentElement.lastChild));
  if(!mal)return false;const cur=vCursor(R);const md=vSer(R);R.innerHTML=vRender(md)||vBloque("");if(cur){const L=md.split("\n");let i=cur.i,o=cur.o;vPonerCursor(R,i,o)}return true}
function vBloqueActual(R){const sel=getSelection();if(!sel.rangeCount)return null;const n=sel.getRangeAt(0).startContainer;const b=(n.nodeType===1?n:n.parentElement).closest(".vb");return b&&b.parentElement===R?b:null}
function vCambiarPrefijo(R,b,nuevo){const i=[...R.children].indexOf(b),c=b.querySelector(".vc"),txt=c?vSerIn(c):"",cur=vCursor(R);const d=document.createElement("div");d.innerHTML=vBloque(nuevo+txt);const nb=d.firstElementChild;b.replaceWith(nb);vPonerCursor(R,i,cur&&cur.i===i?cur.o:txt.length);vSync()}
function vEnter(R,e){const b=vBloqueActual(R);if(!b)return;e.preventDefault();const sel=getSelection(),r=sel.getRangeAt(0);if(!r.collapsed)r.deleteContents();
  const c=b.querySelector(".vc");if(!c){const d=document.createElement("div");d.innerHTML=vBloque("");b.after(d.firstElementChild);vPonerCursor(R,[...R.children].indexOf(b)+1,0);vSync();return}
  const p=b.dataset.p||"";if(p&&!/^#/.test(p)&&!c.textContent.trim()&&!c.querySelector(".vat")){vCambiarPrefijo(R,b,"");return}
  const r2=document.createRange();r2.setStart(r.startContainer,r.startOffset);r2.setEnd(c,c.childNodes.length);const frag=r2.extractContents();
  let np="",m;if(/\[( |x|X)\]/.test(p))np=p.replace(/\[( |x|X)\]/,"[ ]");else if(/^\s*[-*•]\s+$/.test(p))np=p;else if(m=p.match(/^(\s*)(\d+)([.)]\s+)$/))np=m[1]+(+m[2]+1)+m[3];
  const d=document.createElement("div");d.innerHTML=vBloque(np);const nb=d.firstElementChild,nc=nb.querySelector(".vc");nc.innerHTML="";nc.appendChild(frag);
  [...nc.querySelectorAll("br")].forEach(x=>x.remove());if(!nc.textContent&&!nc.querySelector(".vat"))nc.innerHTML="<br>";if(!c.textContent&&!c.querySelector(".vat"))c.innerHTML="<br>";
  b.after(nb);vPonerCursor(R,[...R.children].indexOf(nb),0);vSync()}
function vBorrar(R,e){const b=vBloqueActual(R);if(!b)return;const cur=vCursor(R);const sel=getSelection();if(!cur||cur.o!==0||!sel.getRangeAt(0).collapsed)return;
  const p=b.dataset.p||"";if(p){e.preventDefault();vCambiarPrefijo(R,b,"");vPonerCursor(R,cur.i,0);return}
  const prev=b.previousElementSibling;if(!prev)return;e.preventDefault();if(!prev.querySelector(".vc")){prev.remove();vSync();return}
  const pc=prev.querySelector(".vc"),L=vLargo(pc);[...pc.querySelectorAll("br")].forEach(x=>{if(x===pc.lastChild)x.remove()});const c=b.querySelector(".vc");if(c){[...c.querySelectorAll("br")].forEach(x=>{if(x===c.lastChild)x.remove()});while(c.firstChild)pc.appendChild(c.firstChild)}
  if(!pc.textContent&&!pc.querySelector(".vat"))pc.innerHTML="<br>";b.remove();vPonerCursor(R,cur.i-1,L);vSync()}
// atajos al escribir al inicio de una línea: «- », «1. », «# », «> », «[] »
function vAtajos(R){const b=vBloqueActual(R);if(!b)return false;const c=b.querySelector(".vc");if(!c)return false;const t=c.textContent.replace(/\u00a0/g," ");
  if(/^\s*[-*•]\s+$/.test(b.dataset.p||"")){const mm=t.match(/^\[\s?\] /);if(!mm)return false;const ind=(b.dataset.p.match(/^\s*/)||[""])[0],i=[...R.children].indexOf(b),md=vSerIn(c).replace(/\u00a0/g," ").slice(mm[0].length);const d=document.createElement("div");d.innerHTML=vBloque(ind+"- [ ] "+md);b.replaceWith(d.firstElementChild);vPonerCursor(R,i,0);vSync();return true}
  if(b.dataset.p)return false;
  let m=t.match(/^(#{1,3} |[-*•] |\d+[.)] |> |\[\s?\] |[-*] \[\s?\] )/);if(!m)return false;let pre=m[1];if(/^\[\s?\] $/.test(pre))pre="- [ ] ";if(/^[-*] \[\s?\] $/.test(pre))pre="- [ ] ";
  const i=[...R.children].indexOf(b),md=vSerIn(c).replace(/\u00a0/g," ");const resto=md.slice(m[1].length);const d=document.createElement("div");d.innerHTML=vBloque(pre+resto);b.replaceWith(d.firstElementChild);vPonerCursor(R,i,0);vSync();return true}
function vPegar(R,e){e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData("text/plain");if(!t)return;const cur=vCursor(R);if(!cur)return;
  const sel=getSelection(),r=sel.getRangeAt(0);r.deleteContents();const n=document.createTextNode(t.replace(/\r/g,""));r.insertNode(n);
  const md=vSer(R);R.innerHTML=vRender(md)||vBloque("");const L=t.replace(/\r/g,"").split("\n");vPonerCursor(R,cur.i+L.length-1,L.length>1?L[L.length-1].length:cur.o+t.length);vSync()}
function vFormato(R,k){R.focus();const sel=getSelection();if(k==="b"||k==="i"||k==="s"){document.execCommand(k==="b"?"bold":k==="i"?"italic":"strikeThrough");vNormalizar(R);vSync();return}
  if(k==="mark"){if(!sel.rangeCount||sel.getRangeAt(0).collapsed)return;const r=sel.getRangeAt(0),b=(r.commonAncestorContainer.nodeType===1?r.commonAncestorContainer:r.commonAncestorContainer.parentElement).closest(".vc");if(!b)return;
    const ya=(r.startContainer.parentElement||{}).closest&&r.startContainer.parentElement.closest("mark");if(ya){ya.replaceWith(...ya.childNodes)}else{const mk=document.createElement("mark");mk.appendChild(r.extractContents());r.insertNode(mk)}vNormalizar(R);vSync();return}
  const b=vBloqueActual(R);if(!b||!b.querySelector(".vc"))return;const p=b.dataset.p||"";
  const nuevo=k==="tarea"?(/\[/.test(p)?"":"- [ ] "):k==="lista"?(/^\s*[-*•]\s+$/.test(p)?"":"- "):k==="num"?(/^\s*\d+[.)]/.test(p)?"":"1. "):k==="cita"?(/^>/.test(p)?"":"> "):k==="h"?(p==="## "?"### ":p==="### "?"":"## "):p;vCambiarPrefijo(R,b,nuevo)}
function vBind(R){if(R.dataset.vb)return;R.dataset.vb="1";
  R.addEventListener("keydown",e=>{if(e.isComposing)return;if(e.key==="Enter"&&!e.shiftKey){vEnter(R,e);return}if(e.key==="Backspace"){vBorrar(R,e);return}
    if((e.ctrlKey||e.metaKey)&&!e.altKey){const k=e.key.toLowerCase();if(k==="b"||k==="i"){e.preventDefault();vFormato(R,k)}}});
  R.addEventListener("input",()=>{if(vNormalizar(R)){vSync();return}if(!vAtajos(R))vSync()});
  R.addEventListener("paste",e=>vPegar(R,e));R.addEventListener("drop",e=>e.preventDefault());
  R.addEventListener("click",e=>{const ck=e.target.closest(".vchk input");if(ck){const b=ck.closest(".vb");b.classList.toggle("vdone",ck.checked);vSync();return}
    const w=e.target.closest("[data-vwk]");if(w){e.preventDefault();const y=bPorTitulo(w.dataset.vwk);if(y)abrirNU(y.id);else nuevaNU({titulo:w.dataset.vwk});return}
    const u=e.target.closest("[data-vurl]");if(u&&(e.ctrlKey||e.metaKey||R.dataset.toca)){window.open(u.dataset.vurl,"_blank","noopener,noreferrer")}});
  R.addEventListener("dblclick",e=>{const u=e.target.closest("[data-vurl]");if(u)window.open(u.dataset.vurl,"_blank","noopener,noreferrer")})}
function barraV(){return`<div class="nuVT" id="nuVT">${[["b","<b>B</b>","Negrita (Ctrl+B)"],["i","<i>I</i>","Cursiva (Ctrl+I)"],["s","<s>S</s>","Tachado"],["mark","<mark>▮</mark>","Resaltar"],["h","H","Título (toca otra vez para cambiar de tamaño)"],["lista","•","Lista"],["num","1.","Lista numerada"],["tarea","☐","Tarea"],["cita","❝","Cita"]].map(([k,l,t])=>`<button type="button" data-vf="${k}" title="${t}" aria-label="${t}">${l}</button>`).join("")}</div>`}
