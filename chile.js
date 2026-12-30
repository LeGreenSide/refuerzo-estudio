'use strict'
// Si el navegador no ofrece es-CL, la síntesis se realiza en el dispositivo.
const voiceModel='ylacombe/mms-spa-finetuned-chilean-monospeaker'
let speechWorker,playing
function sayNumber(n){
 const small='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' ')
 if(n<30)return small[n]
 if(n<100)return '... treinta cuarenta cincuenta sesenta setenta ochenta noventa'.split(' ')[Math.floor(n/10)-2]+(n%10?' y '+small[n%10]:'')
 if(n===100)return 'cien'
 if(n<1000)return 'cero ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos'.split(' ')[Math.floor(n/100)]+(n%100?' '+sayNumber(n%100):'')
 if(n===1000)return 'mil'
 return String(n).split('').map(x=>small[+x]).join(' ')
}
function spokenText(text){
 return text.toLowerCase().replace(/(\d+):(\d\d)/g,(_,h,m)=>h+(+m?' y '+Number(m):' en punto')).replace(/1\/(\d+)/g,(_,n)=>'un '+({2:'medio',3:'tercio',4:'cuarto',6:'sexto',8:'octavo',12:'doceavo'}[n]||n)).replaceAll('3°','tercero').replace(/(\d+)\s*([a-záéíóú]+)/g,'$1 $2').replaceAll('+',' más ').replaceAll('×',' por ').replaceAll('÷',' dividido por ').replaceAll('−',' menos ').replaceAll('___',' espacio ').replaceAll('=',' igual a ').replace(/\d+/g,n=>' '+sayNumber(+n)+' ').replace(/[^a-záéíóúñü ]/g,' ').replace(/\s+/g,' ').trim()
}
let voiceReady=false
const phraseBuffers=new Map()
function voiceStatus(message){
 const el=modal.open&&$('#voiceStatus')||$('#loadingVoice')
 if(el)el.textContent=message
}
// La inferencia puede tardar varios segundos. Nunca bloquea los controles del juego.
async function synthWorker(modelId){
 try{
   const {AutoModel,AutoTokenizer,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1')
   env.allowLocalModels=false
   env.backends.onnx.wasm.numThreads=1
   const [tokenize,model]=await Promise.all([AutoTokenizer.from_pretrained(modelId),AutoModel.from_pretrained(modelId,{dtype:'q8'})])
   self.onmessage=async e=>{
     try{
       const result=await model(tokenize(e.data))
       const samples=result.waveform.data.slice()
       self.postMessage(samples,[samples.buffer])
     }catch{self.postMessage('failed')}
   }
   self.postMessage('ready')
 }catch{self.postMessage('failed')}
}
let activeSpeech,pendingSpeech
function dispatchText(){
 if(activeSpeech||!pendingSpeech||!voiceReady)return
 activeSpeech=pendingSpeech;pendingSpeech=null
 if(activeSpeech.id!==speechId){activeSpeech.resolve(null);activeSpeech=null;return}
 speechWorker.postMessage(activeSpeech.text)
}
function samplesFor(text,id){
 return new Promise((resolve,reject)=>{
   pendingSpeech?.resolve(null)
   pendingSpeech={text,id,resolve,reject}
   if(!speechWorker){
    const code='('+synthWorker.toString()+')('+JSON.stringify(voiceModel)+')'
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
    speechWorker=new Worker(url,{type:'classic'})
    URL.revokeObjectURL(url)
    const fail=()=>{
      activeSpeech?.reject();pendingSpeech?.reject()
      activeSpeech=pendingSpeech=null
      speechWorker?.terminate();speechWorker=null;voiceReady=false
    }
    speechWorker.onerror=fail
    speechWorker.onmessage=({data})=>{
     if(data==='failed')return fail()
     if(data==='ready')voiceReady=true
     else{activeSpeech.resolve(data);activeSpeech=null}
     dispatchText()
    }
   }
   dispatchText()
 })
}
async function speakChilean(piece,id,next){
 try{
  ctx??=new AudioContext()
  const text=spokenText(piece.text)
  if(!text)return next()
  if(!voiceReady)voiceStatus('Preparando la voz de Chile… Puedes seguir jugando.')
  await ctx.resume()
  if(id!==speechId)return
  let buffer=phraseBuffers.get(text)
  if(!buffer){
   const data=await samplesFor(text,id)
   if(!data||id!==speechId)return
   voiceStatus('')
   let a=0,b=data.length
   while(a<b&&Math.abs(data[a])<.014)a++
   while(b>a&&Math.abs(data[b-1])<.014)b--
   if(a===b)return next()
   const trimmed=data.slice(Math.max(0,a-950),b+2600)
   buffer=ctx.createBuffer(1,trimmed.length,16000)
   buffer.copyToChannel(trimmed,0)
   if(phraseBuffers.size>=24)phraseBuffers.delete(phraseBuffers.keys().next().value)
   phraseBuffers.set(text,buffer)
  }
  voiceStatus('')
  playing=ctx.createBufferSource()
  playing.buffer=buffer;playing.playbackRate.value=state.rate
  playing.connect(ctx.destination)
  piece.el?.classList.add('reading')
  playing.onended=()=>{piece.el?.classList.remove('reading');if(id===speechId){playing=null;next()}}
  playing.start()
 }catch{
  if(id===speechId)voiceStatus('No se pudo cargar la voz chilena. Revisa la conexión y pulsa Escuchar.')
 }
}

