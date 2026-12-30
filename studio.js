'use strict'
function studio(){
 return topbar('home',false)+`<div class="band s3">${art(7)}<div><h1>Taller creativo</h1><p>${nameHtml()}, ¿qué quieres inventar?</p></div></div>
 <div class="tiles">${[['make',0,'Juego matemático'],['write',1,'Mi cuento'],['draw',7,'Dibujo']].map(([id,n,label],i)=>button(`${art(n)}<span class="headline">${label}</span>${icon('chevron-right','arrow')}`,id,'tile s'+i)).join('')}</div>
 <h2>Mis creaciones</h2><div class="grid">${kid.works.map((w,i)=>`<section class="card wraptext"><h3>${esc(w.title)}</h3>
 ${w.type==='draw'?`<img class="art" src="${esc(w.data)}" alt="${esc(w.title)}">`:w.type==='write'?`<p>${esc(w.data)}</p>`:`${w.data.length} preguntas`}
 <div class="group">${w.type==='draw'?`<a class="btn soft" download="mi-dibujo.png" href="${esc(w.data)}">Descargar</a>`:
 button(w.type==='write'?'Escuchar mi cuento':'Jugar','work:'+i,'primary')}${round('trash-2','Borrar creación','remove:'+i)}</div></section>`).join('')||'<p>Aquí aparecerán tus juegos, cuentos y dibujos.</p>'}</div>`
}
function keep(work){
 kid.works.unshift(work)
 if(save()){effect('ok');go('studio');speak(`¡Listo, ${kid.name}! Guardé tu creación.`);return true}
 kid.works.shift();return false
}
function make(){
 return `<div class="narrow">${topbar('studio',false)}<section class="card stack"><h1>Crea un juego matemático</h1>
 <label class="block">Nombre del juego <input id="title" maxlength="50" value="El desafío de ${nameHtml()}"></label>
 <div class="row"><label>Operación <select id="op">${['+','−','×','÷'].map(x=>`<option>${x}</option>`).join('')}</select></label>
 <label>Preguntas <select id="amount"><option>3</option><option>5</option><option>10</option></select></label></div>
 <label>Usa números hasta <select id="limit"><option>10</option><option>20</option><option>50</option><option>100</option></select></label>
 <p class="small">En las tablas usamos factores hasta 10. En las divisiones el reparto es exacto.</p>
 ${button('Crear preguntas','generate','primary')}<div id="made" class="stack"></div></section></div>`
}
let generated=[]
function generate(){
 const sign=$('#op').value,limit=+$('#limit').value,count=+$('#amount').value
 const numbers=range(limit).map(i=>i+1)
 const choices=[]
 for(const a of numbers)for(const b of numbers){
   if(sign==='−'&&a<b)continue
   if(sign==='×'&&Math.max(a,b)>10)continue
   if(sign==='÷'&&(a%b!==0||b>10||a/b>10))continue
   choices.push({a,b,sign})
 }
 generated=shuffle(choices).slice(0,count)
 $('#made').innerHTML=`<p>Puedes cambiar los números antes de guardar.</p>${generated.map(({a,b,sign},i)=>`<div class="row"><strong>${i+1}.</strong><input style="width:95px" aria-label="Primer número ${i+1}" type="number" min="1" max="100" value="${a}" id="a${i}">${sign}<input style="width:95px" aria-label="Segundo número ${i+1}" type="number" min="1" max="100" value="${b}" id="b${i}"></div>`).join('')}
 <p role="status" id="error"></p>${button('Guardar y jugar','custom','primary')}`
}
function playCustom(work){
 subject=0
 game={title:work.title,custom:work,index:0,key:'custom-'+work.id+'-'+kid.level,returnTo:'studio',qs:work.data}
 nextTurn()
}
function custom(){
 const limit=+$('#limit').value, data=[]
 for(const [i,{sign}] of generated.entries()){
   const a=+$('#a'+i).value,b=+$('#b'+i).value
   const result={'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[sign]
   if(![a,b].every(n=>Number.isInteger(n)&&n>0&&n<=limit)||!Number.isInteger(result)||result<0||sign==='×'&&Math.max(a,b)>10||sign==='÷'&&Math.max(result,b)>10){
     $('#error').textContent=`Revisa la pregunta ${i+1}. Usa enteros de 1 a ${limit}, sin resultados negativos y con reparto exacto. En las tablas, usa factores hasta 10.`
     return
   }
   data.push(numberQ('¿Cuál es el resultado?',result,{'+':'Junta las dos cantidades.','−':'Cuenta hacia atrás.','×':'Suma grupos del mismo tamaño.','÷':'Reparte en partes iguales.'}[sign],`${a} ${sign} ${b}`))
 }
 const work={type:'make',id:Date.now(),title:$('#title').value.trim()||'Mi desafío',data}
 if(keep(work))playCustom(work)
}
const prompts=['Una noche, el faro empezó a hablar.','En mi mochila apareció un huevo azul.','El último tren viajaba bajo el mar.','Mi sombra se fue de vacaciones.']
function writeStory(){
 const d=kid.draft
 return `<div class="narrow">${topbar('studio',false)}<section class="card stack"><h1>Mi cuento</h1>
 <label class="block">Título<input id="title" data-draft="title" maxlength="70" value="${esc(d.title||'')}"></label>
 ${button(icon('sparkles')+'Dame una idea','idea','soft')}<div id="idea" role="status"></div>
 ${['¿Quién aparece y dónde está?','¿Qué le pasa?','¿Cómo termina?'].map((t,i)=>`<label>${t}<textarea rows="3" data-draft="${i}" maxlength="1200">${esc(d[i]||'')}</textarea></label>`).join('')}
 <div class="row">${button(icon('headphones')+'Escuchar','preview','soft')}${round('square','Detener','stop')}${button('Guardar cuento','storeStory','primary')}</div><small>Tu borrador se guarda mientras escribes.</small></section></div>`
}
document.addEventListener('input',e=>{
 const k=e.target.dataset.draft
 if(k!=null){kid.draft[k]=e.target.value;save()}
 if(page==='make'&&['op','limit','amount'].includes(e.target.id))$('#made').innerHTML=''
})
const storyText=()=>storyTextFrom(kid.draft)
function readStory(str){speak(str.match(/.{1,170}(?:\s|$)|.{1,170}/g)||['Primero escribe una frase.'],true)}
const colors=['#1b3451','#1676e2','#13a78b','#80c543','#ffbf13','#fb7426','#e53c6f','#8036ce','#ffffff']
let strokes=[],color=colors[0]
function draw(){
 return `<div class="narrow">${topbar('studio',false)}<div class="card stack"><h1>Mi dibujo</h1>
 <div class="row">${colors.map((v,i)=>button('','color:'+i,'swatch',`style="--color:${v}" aria-label="${['Azul oscuro','Azul','Verde','Verde claro','Amarillo','Naranja','Rosa','Morado','Goma'][i]}" aria-pressed="${color===v}"`)).join('')}</div>
 <div class="row"><label>Grosor <input type="range" min="2" max="42" id="thick" value="9"></label>${button(icon('undo-2')+'Deshacer','undo','outline')}${button('Goma','color:8','outline')}</div>
 <canvas width="900" height="510" aria-label="Dibuja con el dedo o el mouse"></canvas>
 <div class="row"><input placeholder="Nombre del dibujo" aria-label="Nombre del dibujo" id="title" maxlength="60">${button(icon('save')+'Guardar','storeDraw','primary')}${button(icon('download')+'Descargar','download','soft')}</div>
 </div></div>`
}
function paint(c,s,from=0){
 const pen=c.getContext('2d')
 pen.strokeStyle=s.color;pen.lineWidth=s.width;pen.lineJoin=pen.lineCap='round'
 pen.beginPath();pen.moveTo(...s.points[from])
 for(const point of s.points.slice(from))pen.lineTo(...point)
 pen.stroke()
}
function repaint(){
 const c=$('canvas'),p=c.getContext('2d')
 p.fillStyle='white';p.fillRect(0,0,c.width,c.height)
 strokes.forEach(s=>paint(c,s))
}
function initCanvas(){
 const c=$('canvas')
 repaint()
 function point(e){const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
 c.onpointerdown=e=>{
  if(!e.isPrimary)return
  c.setPointerCapture(e.pointerId)
  const p=point(e)
  strokes.push({color,width:+$('#thick').value,points:[p,[p[0]+.01,p[1]]]})
  paint(c,strokes.at(-1))
 }
 c.onpointermove=e=>{
   if(!c.hasPointerCapture(e.pointerId)||!e.isPrimary||!strokes.length)return
   const s=strokes.at(-1);s.points.push(point(e));paint(c,s,s.points.length-2)
 }
}
Object.assign(actions,{
 make:()=>go('make'),write:()=>go('write'),draw:()=>go('draw'),generate,custom,
 idea(){const idea=shuffle(prompts)[0];$('#idea').textContent=idea;speak(idea)},
 preview:()=>readStory(storyText()),
 storeStory(){
   if(!storyText()){$('textarea').focus();$('#idea').textContent='Escribe algo para guardar tu cuento.';return}
   const d=kid.draft;kid.draft={}
   if(!keep({type:'write',title:d.title?.trim()||'Mi cuento',data:storyTextFrom(d)}))kid.draft=d
 },
 work(i){const w=kid.works[i];if(w.type==='make')playCustom(w);else readStory(w.data)},
 remove(i){popup('¿Borrar esta creación?',`<p>${esc(kid.works[i].title)}</p>${button('Sí, borrar','confirmRemove:'+i,'outline')}${button('Volver','close','soft')}`)},
 confirmRemove(i){kid.works.splice(+i,1);save();go('studio')},
 color(i){color=colors[i];document.querySelectorAll('.swatch').forEach((e,n)=>e.setAttribute('aria-pressed',String(+i===n)))},
 undo(){strokes.pop();repaint()},
 storeDraw(){if(keep({type:'draw',title:$('#title').value.trim()||'Mi dibujo',data:$('canvas').toDataURL()}))strokes=[]},
 download(){const a=document.createElement('a');a.href=$('canvas').toDataURL();a.download='mi-dibujo.png';a.click()}
})
function storyTextFrom(d){return range(3).map(i=>d[i]?.trim()).filter(Boolean).join('\n\n')}
