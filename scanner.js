/* Wayne Protocol — camera, permission diagnostic and barcode scanner.
   Camera access is always initiated by the user. No images or video uploaded. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const ui={
 overlay:$('scannerOverlay'), title:$('scannerTitle'), frame:$('scannerFrame'), video:$('scannerVideo'),
 status:$('scannerStatus'), hint:$('scannerHint'), state:$('scannerState'), close:$('scannerCloseBtn'),
 start:$('scannerStartBtn'), controls:$('scannerControls'), torch:$('scannerTorchBtn'),
 switch:$('scannerSwitchBtn'), manual:$('scannerManualBtn'), skip:$('scannerSkipBtn'),
 codeWrap:$('scannerCodeWrap'), code:$('scannerCode'), codeSubmit:$('scannerCodeSubmit'), codeCancel:$('scannerCodeCancel'),
 preview:$('scannerPreviewMessage'), privacy:$('scannerPrivacy'), settings:$('scannerSettingsBtn')
};
let active=null, generation=0;
function stopStream(stream){
 if(!stream)return;
 try{stream.getTracks().forEach(t=>{try{t.stop();}catch{}});}catch{}
}
function available(){return window.isSecureContext!==false&&typeof navigator.mediaDevices?.getUserMedia==='function';}
async function permissionState(){
 const native=window.wayneAndroidDevice?.();if(native){try{return (await native.cameraStatus()).status||'unknown';}catch{return 'unknown';}}
 if(!available())return 'unavailable';
 try{if(navigator.permissions?.query){
   const status=await navigator.permissions.query({name:'camera'});
   if(['granted','denied','prompt'].includes(status.state))return status.state;
 }}catch{}
 return 'unknown';
}
function osHelp(){
 if(window.wayneAndroidDevice?.())return 'Abre Ajustes de Android > Wayne Protocol > Permisos > Cámara y permite el acceso mientras usas la app. Comprueba también el interruptor de cámara del sistema; vuelve y pulsa Reintentar.';
 const ua=navigator.userAgent||'';
 if(/Android/i.test(ua))return 'En Chrome: ⋮ > Configuración > Configuración de sitios > Cámara. Busca este sitio en Bloqueados y pulsa Permitir o Preguntar. Si sigue bloqueado, abre Ajustes de Android > Aplicaciones > Chrome > Permisos > Cámara y permite el acceso mientras usas la aplicación. Comprueba también el interruptor de acceso a cámara de Android. Vuelve y pulsa Reintentar.';
 if(/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1))return 'Abre este sitio en Safari. Menú de página > Ajustes del sitio web > Cámara > Preguntar o Permitir. Revisa también Ajustes > Apps > Safari > Cámara (la ruta puede variar según iOS). Si lo usas desde la pantalla de inicio, vuelve a abrir la app tras cambiar el permiso.';
 return 'Abre los permisos del sitio desde el icono situado junto a la dirección web y permite la cámara. Revisa también el permiso de cámara del navegador en el sistema operativo. Vuelve a esta pantalla y pulsa Reintentar.';
}
function explain(error){
 if(!available())return {title:'Cámara no disponible',hint:window.wayneAndroidDevice?.()?'Comprueba el permiso y actualiza Android System WebView. Puedes introducir el código manualmente.':'La cámara web necesita una página HTTPS y un navegador compatible. Abre Wayne Protocol en Chrome o Safari desde su dirección HTTPS, o registra el código manualmente.'};
 switch(error?.name){
  case 'NotAllowedError':case 'PermissionDeniedError':case 'SecurityError':
   return {title:'Acceso bloqueado o rechazado',hint:osHelp()};
  case 'NotFoundError':case 'DevicesNotFoundError':
   return {title:'No se detecta ninguna cámara',hint:'Conecta o habilita una cámara y pulsa Reintentar. Puedes usar el código manual.'};
  case 'NotReadableError':case 'TrackStartError':case 'AbortError':
   return {title:'La cámara está ocupada o no responde',hint:'Cierra otras aplicaciones o pestañas que estén usando la cámara, vuelve a Wayne Protocol y pulsa Reintentar.'};
  case 'OverconstrainedError':case 'ConstraintNotSatisfiedError':
   return {title:'La cámara seleccionada no está disponible',hint:'Pulsa Reintentar para elegir otra cámara disponible.'};
  case 'TimeoutError':
   return {title:'No se ha podido iniciar la cámara a tiempo',hint:'Comprueba si queda una solicitud pendiente del navegador y pulsa Reintentar; si lo prefieres, introduce el código a mano.'};
  case 'DecoderError':
   return {title:'El lector de vídeo no está disponible',hint:'Revisa la conexión y vuelve a abrir el escáner. Los códigos escritos manualmente siguen disponibles.'};
  default:return {title:'No se pudo abrir la cámara',hint:'Revisa los permisos y que la cámara no esté ocupada. '+osHelp()};
 }
}
function cameraConstraints(deviceId){
 return {audio:false,video:{
  ...(deviceId?{deviceId:{exact:deviceId}}:{facingMode:{ideal:'environment'}}),
  width:{ideal:1280},height:{ideal:720},frameRate:{ideal:24}
 }};
}
async function acquire(deviceId){
 if(!available()){const error=new Error('No mediaDevices');error.name='NotAllowedError';throw error;}
 try{return await navigator.mediaDevices.getUserMedia(cameraConstraints(deviceId));}
 catch(error){
  if(!['OverconstrainedError','ConstraintNotSatisfiedError'].includes(error?.name))throw error;
  return navigator.mediaDevices.getUserMedia({video:true,audio:false});
 }
}
function live(s,token){return active===s&&!s.closed&&s.token===token;}
function setStatus(s,kind,title,hint=''){
 if(active!==s)return;
 ui.overlay.dataset.state=kind;
 ui.state.textContent=({idle:'EN ESPERA',requesting:'SOLICITANDO',live:'EN DIRECTO',ready:'VERIFICADA',error:'REVISAR',lookup:'CONSULTANDO',manual:'ENTRADA MANUAL'})[kind]||'';
 ui.status.textContent=title;ui.hint.textContent=hint;
 ui.settings.hidden=!(window.wayneAndroidDevice?.()&&kind==='error');
 ui.preview.textContent=['live','lookup'].includes(kind)?'':title;
}
function resetTorch(s){
 s.torch=false;s.torchBusy=false;ui.torch.disabled=true;ui.torch.setAttribute('aria-pressed','false');
 $('scannerTorchLabel').textContent='Linterna';$('scannerTorchNote').textContent='Disponible al activar una cámara compatible.';
}
function stopCapture(s){
 // Invalidate pending acquisitions, decoding callbacks and torch promises.
 s.token=++generation;s.starting=false;
 clearTimeout(s.cameraTimer);s.cameraTimer=null;
 clearTimeout(s.lookupTimer);s.lookupTimer=null;
 s.track?.removeEventListener?.('ended',s.onEnded);s.onEnded=null;
 const reader=s.reader;s.reader=null;
 try{reader?.reset();}catch{}
 stopStream(s.stream);s.stream=null;s.track=null;
 try{ui.video.pause();ui.video.srcObject=null;}catch{}
 resetTorch(s);ui.switch.disabled=true;
}
function stopLookup(s){
 clearTimeout(s.lookupTimer);s.lookupTimer=null;s.lookupController?.abort();s.lookupController=null;
}
function cleanup(s,result){
 if(s.closed)return;
 s.closed=true;stopLookup(s);stopCapture(s);
 if(active===s){active=null;ui.overlay.hidden=true;ui.codeWrap.hidden=true;ui.code.value='';
  document.body.classList.remove('scanner-open');
  try{s.previousFocus?.focus?.({preventScroll:true});}catch{}
 }
 s.resolve(result);
}
function getTorchCapability(track){
 try{const t=track?.getCapabilities?.().torch;return !!(t===true||(Array.isArray(t)&&t.includes(true)))&&typeof track.applyConstraints==='function';}catch{return false;}
}
function currentSettings(track){try{return track?.getSettings?.()||{};}catch{return {};}}
function setupTrack(s,track,token){
 s.track=track;
 const settings=currentSettings(track);
 s.deviceId=settings.deviceId||s.deviceId||null;
 s.torch=!!settings.torch;
 const supports=getTorchCapability(track);
 ui.torch.disabled=!supports;
 ui.torch.setAttribute('aria-pressed',String(s.torch&&supports));
 $('scannerTorchLabel').textContent=s.torch&&supports?'Linterna activa':'Linterna';
 $('scannerTorchNote').textContent=supports?'':'Linterna no disponible en esta cámara o navegador.';
 ui.torch.title=supports?'Encender o apagar la linterna':'La cámara o el navegador no exponen el control de linterna';
 s.onEnded=()=>{if(live(s,token)){stopCapture(s);setStatus(s,'error','La cámara se ha desconectado','Vuelve a iniciar la cámara para continuar.');ui.start.hidden=false;ui.start.disabled=false;}};
 track?.addEventListener?.('ended',s.onEnded,{once:true});
 if(typeof navigator.mediaDevices?.enumerateDevices==='function'){
  navigator.mediaDevices.enumerateDevices().then(devices=>{
   if(!live(s,token))return;
   s.cameras=devices.filter(d=>d.kind==='videoinput'&&d.deviceId);
   if(!s.deviceId&&s.cameras.length)s.deviceId=s.cameras.find(d=>/back|rear|trasera|environment/i.test(d.label))?.deviceId||s.cameras[0].deviceId;
   ui.switch.disabled=s.cameras.length<2;
  }).catch(()=>{});
 }
}
function normalizeCode(raw){const c=String(raw??'').trim();return /^\d{8}$|^\d{12,14}$/.test(c)?c:null;}
async function lookup(s,raw){
 const code=normalizeCode(raw);
 if(!code){setStatus(s,'manual','Código no válido','Escribe los 8, 12, 13 o 14 dígitos impresos debajo de las barras.');return;}
 if(s.lookupController||s.closed)return;
 // Un único código por consulta y sin cámara activa durante la red.
 stopCapture(s);stopLookup(s);
 ui.codeWrap.hidden=true;ui.start.hidden=true;ui.manual.disabled=true;ui.skip.disabled=false;
 setStatus(s,'lookup','Código '+code,'Consultando Open Food Facts… La cámara está apagada.');
 const controller=new AbortController();s.lookupController=controller;
 s.lookupTimer=setTimeout(()=>controller.abort(),12000);
 let product=null,failed=false;
 try{product=await lookupFoodByBarcode(code,controller.signal);}catch{failed=true;}
 if(active!==s||s.closed||s.lookupController!==controller)return;
 stopLookup(s);
 if(product){cleanup(s,product);return;}
 setStatus(s,'error',failed?'No se pudo consultar el producto':'Producto no encontrado','Código '+code+'. Puedes introducir otro código, volver a escanear o registrar el alimento sin código.');
 ui.start.hidden=false;ui.start.disabled=false;ui.manual.disabled=false;
}
async function start(s,deviceId=null){
 if(active!==s||s.closed||s.starting||s.lookupController)return;
 if(!s.test&&(!window.ZXing?.BrowserMultiFormatReader)){
  const e=new Error();e.name='DecoderError';const msg=explain(e);
  setStatus(s,'error',msg.title,msg.hint);ui.start.hidden=false;ui.start.disabled=false;return;
 }
 stopCapture(s);s.starting=true;
 const token=s.token;
 ui.codeWrap.hidden=true;ui.start.hidden=true;ui.start.disabled=true;ui.manual.disabled=false;ui.skip.disabled=false;
 setStatus(s,'requesting','Esperando permiso de cámara',window.wayneAndroidDevice?.()?'Acepta el permiso de Android si aparece. Puedes cerrar el escáner.':'Acepta la solicitud del navegador si aparece. Puedes cerrar esta pantalla en cualquier momento.');
 // A cancelled or timed-out prompt may still resolve later: stop all late tracks.
 s.cameraTimer=setTimeout(()=>{
  if(!live(s,token))return;
  s.starting=false;stopCapture(s);
  const msg=explain({name:'TimeoutError'});setStatus(s,'error',msg.title,msg.hint);ui.start.hidden=false;ui.start.disabled=false;
 },25000);
 let stream,reader;
 try{
  const native=window.wayneAndroidDevice?.();
  if(native){const result=await native.requestCamera();if(!live(s,token))return;if(result?.status!=='granted')throw Object.assign(new Error('Permiso rechazado'),{name:'NotAllowedError'});}
  stream=await acquire(deviceId);
  if(!live(s,token)){stopStream(stream);return;}
  s.stream=stream;
  if(s.test){
   s.starting=false;stopCapture(s);
   setStatus(s,'ready','La cámara funciona','Acceso verificado. La cámara está apagada. Ya puedes usar el escáner.');
   ui.start.hidden=false;ui.start.disabled=false;ui.start.textContent='Comprobar de nuevo';
   return;
  }
  const track=stream.getVideoTracks()[0];
  if(!track)throw Object.assign(new Error(),{name:'NotFoundError'});
  const hints=window.ZXing.DecodeHintType&&window.ZXing.BarcodeFormat?new Map([[window.ZXing.DecodeHintType.POSSIBLE_FORMATS,
    ['EAN_13','EAN_8','UPC_A','UPC_E'].map(k=>window.ZXing.BarcodeFormat[k]).filter(v=>v!==undefined)]]):undefined;
  reader=new window.ZXing.BrowserMultiFormatReader(hints,180);
  s.reader=reader;
  setupTrack(s,track,token);
  // Let the pinned decoder attach to our stream; this keeps the same track for the torch.
  await reader.decodeFromStream(stream,ui.video,(result)=>{
   if(!live(s,token)||s.lookupController||!result)return;
   const code=normalizeCode(result.getText());
   if(code)void lookup(s,code);
  });
  if(!live(s,token)){try{reader.stopContinuousDecode?.();reader.stopAsyncDecode?.();}catch{}stopStream(stream);return;}
  clearTimeout(s.cameraTimer);s.cameraTimer=null;s.starting=false;
  setStatus(s,'live','Encuadra el código','Mantén las barras dentro del marco, a una distancia que permita enfocar.');
 }catch(error){
  if(!live(s,token)){try{reader?.stopContinuousDecode?.();reader?.stopAsyncDecode?.();}catch{}stopStream(stream);return;}
  s.starting=false;stopCapture(s);
  const msg=explain(error);setStatus(s,'error',msg.title,msg.hint);ui.start.hidden=false;ui.start.disabled=false;
 }
}
async function toggleTorch(){
 const s=active,track=s?.track;if(!s||!track||s.torchBusy||!getTorchCapability(track))return;
 const token=s.token,next=!s.torch;s.torchBusy=true;ui.torch.disabled=true;
 try{
  const constraints={...track.getConstraints?.()};delete constraints.torch;
  const previous=Array.isArray(constraints.advanced)?constraints.advanced.map(c=>{const {torch,...rest}=c;return rest;}).filter(c=>Object.keys(c).length):[];
  await track.applyConstraints({...constraints,advanced:[...previous,{torch:next}]});
  if(!live(s,token))return;
  const reported=currentSettings(track).torch;
  if(typeof reported==='boolean'&&reported!==next){
   await track.applyConstraints({...constraints,torch:next,advanced:previous});
   if(!live(s,token))return;
   if(currentSettings(track).torch===!next)throw new Error('Torch not applied');
  }
  s.torch=next;ui.torch.setAttribute('aria-pressed',String(next));$('scannerTorchLabel').textContent=next?'Linterna activa':'Linterna';
 }catch{
  if(live(s,token)){
   const actual=currentSettings(track).torch;if(typeof actual==='boolean')s.torch=actual;
   ui.torch.setAttribute('aria-pressed',String(s.torch));$('scannerTorchLabel').textContent=s.torch?'Linterna activa':'Linterna';
   ui.hint.textContent='No se pudo cambiar la linterna. Puedes continuar escaneando sin ella o probar otra cámara.';
  }
 }finally{if(live(s,token)){s.torchBusy=false;ui.torch.disabled=!getTorchCapability(track);}}
}
function switchCamera(){
 const s=active;if(!s?.cameras?.length||s.cameras.length<2||s.starting||s.lookupController)return;
 const i=s.cameras.findIndex(d=>d.deviceId===s.deviceId);
 void start(s,s.cameras[(i+1)%s.cameras.length].deviceId);
}
function manualMode(){
 const s=active;if(!s||s.test)return;
 stopLookup(s);stopCapture(s);s.starting=false;ui.start.hidden=true;ui.codeWrap.hidden=false;ui.manual.disabled=false;
 setStatus(s,'manual','Introduce el código de barras','Solo los dígitos impresos debajo de las barras. No se necesita cámara.');
 ui.code.focus();
}
function retry(){
 const s=active;if(!s)return;
 ui.start.textContent=s.test?'Comprobar cámara':'Reintentar cámara';
 void start(s);
}
function open({test=false,autoStart=false}={}){
 if(active)return active.promise;
 const s={test,closed:false,token:++generation,stream:null,reader:null,track:null,cameras:[],starting:false,previousFocus:document.activeElement};
 s.promise=new Promise(resolve=>{s.resolve=resolve;});active=s;
 ui.overlay.hidden=false;document.body.classList.add('scanner-open');ui.title.textContent=test?'Permisos de cámara':'Escáner de productos';
 ui.frame.hidden=test;ui.controls.hidden=test;ui.codeWrap.hidden=true;ui.code.value='';
 ui.start.hidden=false;ui.start.disabled=false;ui.start.textContent=test?'Comprobar cámara':'Abrir cámara';
 ui.manual.disabled=false;ui.skip.disabled=false;resetTorch(s);ui.switch.disabled=true;
 ui.privacy.textContent=test?'La prueba abre la cámara unos instantes y la apaga.':'El vídeo se procesa en el dispositivo. Solo el código se consulta en Open Food Facts.';
 setStatus(s,'idle',test?'Comprueba el acceso de este sitio':'Listo para escanear',test?'Pulsa Comprobar cámara para verificar el acceso real.':'Si no puedes usar la cámara, introduce el código manualmente.');
 permissionState().then(status=>{
  if(active!==s||s.closed||s.starting||s.stream||s.lookupController||ui.overlay.dataset.state!=='idle')return;
  if(status==='denied')setStatus(s,'error',window.wayneAndroidDevice?.()?'Android indica permiso bloqueado':'El navegador indica permiso bloqueado',osHelp());
  else if(status==='unavailable'){const e=explain({});setStatus(s,'error',e.title,e.hint);}
  else if(status==='granted'&&test)ui.hint.textContent=window.wayneAndroidDevice?.()?'Android indica que el permiso está concedido. Comprueba el acceso real.':'El navegador indica que el permiso está concedido. Pulsa Comprobar cámara para verificarlo.';
 });
 ui.close.focus();
 if(autoStart)void start(s);
 return s.promise;
}
ui.settings.onclick=async()=>{try{await window.wayneAndroidDevice?.()?.openAppSettings();}catch{} };
ui.start.onclick=retry;ui.torch.onclick=toggleTorch;ui.switch.onclick=switchCamera;ui.manual.onclick=manualMode;
ui.close.onclick=()=>{if(active)cleanup(active,null);};
ui.skip.onclick=()=>{if(active)cleanup(active,{manualFallback:true});};
ui.codeCancel.onclick=()=>{if(active){ui.codeWrap.hidden=true;ui.start.hidden=false;ui.start.disabled=false;setStatus(active,'idle','Listo para escanear','Abre la cámara o introduce otro código.');}};
ui.codeSubmit.onclick=()=>{if(active)void lookup(active,ui.code.value);};
ui.code.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(active)void lookup(active,ui.code.value);}});
document.addEventListener('keydown',e=>{
 if(!active)return;
 if(e.key==='Escape'){e.preventDefault();cleanup(active,null);}
 if(e.key==='Tab'&&ui.overlay.querySelectorAll){
  const buttons=[...ui.overlay.querySelectorAll('button:not([disabled]), input')].filter(e=>e.getClientRects().length);
  if(buttons.length&&e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus();}
  else if(buttons.length&&!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus();}
 }
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&active){
  const s=active;
  if(s.lookupController)return;
  // Do not cancel the OS permission prompt (it may temporarily hide the page).
  // If a track is already open, pause it when the user leaves.
  if(s.stream){s.starting=false;stopCapture(s);ui.start.hidden=false;ui.start.disabled=false;setStatus(s,'idle','Cámara en pausa','Pulsa Reintentar para reanudar el escaneo.');}
 }
});
window.addEventListener('pagehide',()=>{if(active)cleanup(active,null);});
window.WayneCamera={open,permissionState,explain,normalizeCode,getTorchCapability,close:()=>{if(active)cleanup(active,null);},pause:()=>{if(active?.stream){const s=active;stopCapture(s);ui.start.hidden=false;ui.start.disabled=false;setStatus(s,'idle','Cámara en pausa','Pulsa Reintentar para reanudar.');}}};
})();
