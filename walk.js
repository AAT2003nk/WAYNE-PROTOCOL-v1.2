/* Wayne Protocol — Walk Protocol. Native totals replace, never add to manual totals. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const CONSENT='wayneWalkNativeConsentV1';
  const providers={'health-connect':'Health Connect','healthkit':'Apple Salud'};
  const validTotal=n=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0&&n<=1000000;
  const validMap=x=>x&&typeof x==='object'&&!Array.isArray(x);
  const fmt=n=>n.toLocaleString('es-ES');
  const compact=n=>n>=10000?(Math.round(n/1000*10)/10).toLocaleString('es-ES')+'k':fmt(n);
  const dates=()=>Array.from({length:7},(_,i)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-6+i);return {key:localDateKey(d),label:d.toLocaleDateString('es-ES',{weekday:'short'})};});
  const getConsent=()=>{try{return localStorage.getItem(CONSENT)||'';}catch{return '';}};
  const consent=value=>{try{value?localStorage.setItem(CONSENT,value):localStorage.removeItem(CONSENT);}catch{}};
  function bridge(){
    const c=window.WayneNative?.capacitor||window.Capacitor;
    if(!c?.isNativePlatform?.())return null;
    const provider=({android:'health-connect',ios:'healthkit'})[c.getPlatform?.()];
    const plugin=window.WayneNative?.plugin||c.Plugins?.WayneHealth;
    return provider&&c.isPluginAvailable?.('WayneHealth')&&plugin?{provider,plugin}:null;
  }
  const enabled=()=>!!bridge()&&getConsent()===bridge().provider;
  function total(key){
    const manual=state.days?.[key]?.steps;
    const row=state.walkNativeDays?.[key];
    if(enabled()&&row?.provider===bridge().provider&&validTotal(row.steps))return {steps:row.steps,provider:row.provider,syncedAt:row.syncedAt};
    if(validTotal(manual))return {steps:manual,provider:'manual'};
    // A deliberately restored backup may show a cached value, never a live connection.
    if(row&&providers[row.provider]&&validTotal(row.steps))return {steps:row.steps,provider:row.provider,syncedAt:row.syncedAt,cached:true};
    return null;
  }
  let busy=false,phase='idle',lastAttempt=0,requestEpoch=0,notice='';
  function setNotice(text){notice=text;$('walkStatus').textContent=text;}
  function render(){
    const b=bridge(),on=enabled(),entry=total(todayKey()),goal=Number(state.protocolSetup?.steps)||0;
    const count=entry?.steps??null;
    $('walkSource').textContent=entry?((providers[entry.provider]||'Manual')+(entry.cached?' · copia':'')):(on?providers[b.provider]:'Manual');
    $('wp-step-label').textContent=count===null?'—':fmt(count);
    $('walkGoalLabel').textContent=goal?'Meta: '+fmt(goal)+' pasos'+(count===null?'':' · '+Math.round(count/goal*100)+' %'):'Sin objetivo diario';
    $('walkMeter').hidden=!goal;$('walkMeter').max=goal||1;$('walkMeter').value=count??0;
    const ratio=goal&&count!==null?Math.min(100,count/goal*100):0;
    $('walkArc').setAttribute('stroke-dasharray',ratio+' '+(100-ratio));
    if(document.activeElement!==$('wp-today-steps'))$('wp-today-steps').value=validTotal(state.days?.[todayKey()]?.steps)?state.days[todayKey()].steps:'';
    if(document.activeElement!==$('walkGoalInput'))$('walkGoalInput').value=goal;
    const list=dates().map(d=>({...d,entry:total(d.key)})), known=list.filter(d=>d.entry);
    $('walkWeekTotal').textContent=known.length?fmt(known.reduce((sum,d)=>sum+d.entry.steps,0))+' pasos · '+known.length+'/7 días':'Sin registros';
    const scale=Math.max(1,goal,...known.map(d=>d.entry.steps));
    $('walkHistory').replaceChildren();
    for(const d of list){
      const el=document.createElement('div'),day=document.createElement('span'),countEl=document.createElement('span'),track=document.createElement('span'),fill=document.createElement('span');
      el.className='walkDay';el.setAttribute('role','listitem');el.setAttribute('aria-label',d.key+': '+(d.entry?fmt(d.entry.steps)+' pasos, '+(providers[d.entry.provider]||'Manual'):'sin datos'));
      day.className='walkDayName';day.textContent=d.label;countEl.className='walkDayCount';countEl.textContent=d.entry?compact(d.entry.steps):'—';
      track.className='walkBarTrack';fill.className='walkBarFill';fill.style.height=(d.entry?d.entry.steps/scale*100:0)+'%';track.append(fill);el.append(day,track,countEl);$('walkHistory').append(el);
    }
    $('walkConnectBtn').hidden=!b||(on&&phase!=='error'&&phase!=='empty');$('walkConnectBtn').textContent=b?(on?'Revisar permiso':'Conectar '+providers[b.provider]):'Conectar';
    $('walkSyncBtn').hidden=!on;$('walkDisconnectBtn').hidden=!on&&!Object.keys(state.walkNativeDays||{}).length;$('walkDisconnectBtn').textContent=on?'Desvincular':'Borrar importados';
    $('walkConnectBtn').disabled=busy;$('walkSyncBtn').disabled=busy;
    $('walkSettingsBtn').hidden=!(b?.provider==='health-connect'&&typeof b.plugin.openHealthSettings==='function');
    $('walkConnectionText').textContent=!b?'Versión web: introduce tu total manual. La sincronización requiere la app móvil con integración nativa.':!on?'Conecta '+providers[b.provider]+' para consultar tus pasos. Solo lectura, con tu permiso.':phase==='ready'?'Sincronización en primer plano. Los datos del teléfono y reloj se leen como un único total.':'Sincronización activada. Esperando datos de '+providers[b.provider]+'.';
    if(entry?.syncedAt){const dt=new Date(entry.syncedAt);if(Number.isFinite(dt.getTime()))$('walkConnectionText').textContent+=' Último registro: '+dt.toLocaleString('es-ES',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'.';}
    $('walkStatus').textContent=notice;
  }
  function reward(previous,current){
    const key=todayKey(),goal=Number(state.protocolSetup?.steps)||0;
    if(!goal||current===null||current<goal||previous!==null&&previous>=goal)return;
    const day=ensureToday(state);
    if(day.walkGoalRewarded)return;
    day.walkGoalRewarded=true;saveData(state);
    window.protocolFeedback?.('goal','Objetivo de pasos completado',$('walk'));
  }
  function statusMessage(result){
    switch(result?.status){
      case 'update-required': return 'Instala o actualiza Health Connect y vuelve a conectar.';
      case 'unavailable': return 'El servicio de salud no está disponible en este dispositivo.';
      case 'not-granted': return 'Permiso no concedido. Revísalo en los ajustes de Health Connect y vuelve a conectar.';
      default: return 'No se ha podido leer el servicio de salud. Revisa los permisos y vuelve a intentarlo.';
    }
  }
  async function sync(prompt=false){
    const b=bridge();
    if(!b||busy||(!prompt&&!enabled()))return;
    if(!prompt&&document.hidden)return;
    busy=true;lastAttempt=Date.now();const epoch=++requestEpoch;setNotice(prompt?'Comprobando permisos…':'Actualizando pasos…');render();
    const active=()=>epoch===requestEpoch;
    try{
      const info=await (prompt?b.plugin.requestAccess():b.plugin.availability());
      if(!active())return;
      // iOS intentionally cannot confirm read permission. Authorization flow complete ≠ access granted.
      if(info?.provider!==b.provider||!['granted','read-unknown'].includes(info.status)){
        phase='error';setNotice(statusMessage(info));return;
      }
      if(prompt)consent(b.provider);
      if(!enabled())return;
      const before=total(todayKey())?.steps??null;
      const result=await b.plugin.readSteps();
      if(!active()||!enabled())return;
      if(result?.provider!==b.provider||result.status!=='ok'||!Array.isArray(result.days)){
        phase='error';setNotice(statusMessage(result));return;
      }
      const allowed=new Set(dates().map(d=>d.key)),rows=new Map();
      for(const row of result.days){
        if(!row||!allowed.has(row.date)||!validTotal(row.steps)||rows.has(row.date))continue;
        rows.set(row.date,row.steps);
      }
      if(!validMap(state.walkNativeDays))state.walkNativeDays={};
      const stamp=new Date().toISOString();
      // One snapshot per day, from the OS aggregate, not individual device records.
      for(const [date,steps] of rows)state.walkNativeDays[date]={steps,provider:b.provider,syncedAt:stamp};
      saveData(state);
      phase=rows.size?'ready':'empty';
      if(rows.has(todayKey())){
        setNotice('Pasos actualizados · '+nowStamp());reward(before,rows.get(todayKey()));
      }else if(rows.size){
        setNotice('Historial actualizado. Sin lectura de hoy; se conserva el último registro disponible.');
      }else{
        setNotice(b.provider==='healthkit'?'Sin datos legibles. Comprueba los permisos de pasos en Salud; iOS no informa si has denegado la lectura.':'Sin datos de pasos disponibles. Comprueba el origen de datos de Health Connect.');
      }
    }catch{if(active()){phase='error';setNotice('No se pudo sincronizar. Conservamos el último registro; revisa el permiso e inténtalo de nuevo.');}}
    finally{if(active()){busy=false;render();}}
  }
  $('walkSettingsBtn').onclick=async()=>{const b=bridge();if(b?.provider!=='health-connect')return;try{const r=await b.plugin.openHealthSettings();if(r?.status!=='opened')throw new Error();}catch{setNotice('Abre Health Connect desde los ajustes de Android o instálalo si es necesario.');}};
  $('walkConnectBtn').onclick=()=>sync(true);
  $('walkSyncBtn').onclick=()=>sync(false);
  $('walkDisconnectBtn').onclick=async()=>{
    if(!await showModal({title:'Desvincular pasos',message:'Se detendrá la sincronización y se eliminarán las copias importadas de salud de Wayne Protocol. Tus registros manuales se conservan. Puedes revocar el permiso en los ajustes del sistema.',confirmText:'DESVINCULAR'}))return;
    ++requestEpoch;busy=false;consent('');delete state.walkNativeDays;saveData(state);phase='idle';setNotice('Servicio desvinculado.');render();
  };
  $('walkManual').onsubmit=e=>{
    e.preventDefault();const raw=$('wp-today-steps').value,n=Number(raw);
    if(String(raw).trim()===''||!Number.isInteger(n)||n<0||n>100000)return;
    const before=total(todayKey())?.steps??null;
    today=ensureToday(state);today.steps=n;saveData(state);
    const synced=enabled()&&total(todayKey())?.provider!=='manual';
    if(!synced)reward(before,n);
    setNotice(synced?'Total manual guardado como alternativa. El dato de salud tiene prioridad mientras está vinculado.':'Registro manual guardado · '+nowStamp());render();
  };
  $('walkGoalForm').onsubmit=e=>{
    e.preventDefault();const raw=$('walkGoalInput').value,n=Number(raw);
    if(String(raw).trim()===''||!Number.isInteger(n)||n<0||n>100000)return;
    state.protocolSetup={...state.protocolSetup,steps:n};saveData(state);setNotice('Objetivo actualizado.');render();
  };
  function resume(){render();if(enabled()&&!document.hidden&&Date.now()-lastAttempt>15000)void sync(false);}
  window.refreshWalk=render;window.wayneWalkResume=resume;
  window.addEventListener('focus',resume);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume();});
  setInterval(()=>{if(!document.hidden)resume();},5*60*1000);
  resume();
})();
