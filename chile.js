'use strict'
// El modelo se obtiene solo si la familia lo elige. El texto se procesa en el dispositivo.
const voiceModel='ylacombe/mms-spa-finetuned-chilean-monospeaker'
let chileanModel,playing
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
 return text.toLowerCase().replaceAll('3°','tercero').replaceAll('+',' más ').replaceAll('×',' por ').replaceAll('÷',' dividido por ').replaceAll('−',' menos ').replaceAll('___',' espacio ').replaceAll('=',' igual a ').replace(/\d+/g,n=>' '+sayNumber(+n)+' ').replace(/[^a-záéíóúñü ]/g,' ').replace(/\s+/g,' ').trim()
}
async function loadChilean(){
 if(!chileanModel){
   const {AutoModel,AutoTokenizer,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1')
   env.allowLocalModels=false
   env.backends.onnx.wasm.numThreads=1
   chileanModel=Promise.all([AutoTokenizer.from_pretrained(voiceModel),AutoModel.from_pretrained(voiceModel,{dtype:'q8'})])
 }
 return chileanModel
}
async function speakChilean(piece,id,next,fallback){
 try{
  ctx??=new AudioContext()
  await ctx.resume()
  const [tokenize,model]=await loadChilean()
  if(id!==speechId)return
  const text=spokenText(piece.text)
  if(!text)return next()
  const result=await model(tokenize(text))
  if(id!==speechId)return
  const data=result.waveform.data
  let a=0,b=data.length
  while(a<b&&Math.abs(data[a])<.022)a++
  while(b>a&&Math.abs(data[b-1])<.022)b--
  const trimmed=data.slice(Math.max(0,a-1600),b+2300)
  const buffer=ctx.createBuffer(1,trimmed.length,16000)
  buffer.copyToChannel(trimmed,0)
  playing=ctx.createBufferSource()
  playing.buffer=buffer;playing.playbackRate.value=state.rate
  playing.connect(ctx.destination)
  piece.el?.classList.add('reading')
  playing.onended=()=>{piece.el?.classList.remove('reading');if(id===speechId){playing=null;next()}}
  playing.start()
 }catch{
  if(id!==speechId)return
  state.chilean=false;chileanModel=null;save()
  warn('No se pudo iniciar la voz chilena. Se usará la voz del navegador.')
  fallback()
 }
}
actions.install=async()=>{
 const info=$('#modelInfo')
 if(state.chilean){stop();state.chilean=false;save();settings();return}
 info.textContent='Preparando la voz chilena. La primera descarga puede tardar unos minutos.'
 $('#install').disabled=true
 try{
  ctx??=new AudioContext()
  await ctx.resume()
  await loadChilean()
  state.chilean=true;save()
  if(modal.open&&info.isConnected){settings();actions.test()}
 }catch{
  chileanModel=null
  info.textContent='No se completó la descarga. Comprueba tu conexión y vuelve a intentarlo.'
  if($('#install'))$('#install').disabled=false
 }
}
