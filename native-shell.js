/* Native-only navigation and lifecycle; the PWA is unchanged. */
(() => {
  'use strict';
  const native=window.WayneNative;
  if(!native?.capacitor?.isNativePlatform?.()||native.capacitor.getPlatform?.()!=='android'||!native.app)return;
  const $=id=>document.getElementById(id);
  document.body.classList.add('wayne-native-android');
  if($('androidBuildPanel'))$('androidBuildPanel').hidden=false;
  Promise.resolve(native.app.getInfo()).then(info=>{
    if($('androidBuildInfo'))$('androidBuildInfo').textContent='Android · '+String(info.version||'2.4 RC10')+' · compilación '+String(info.build||'—');
  }).catch(()=>{if($('androidBuildInfo'))$('androidBuildInfo').textContent='Android · 2.4 RC10';});
  const visible=id=>{const el=$(id);return !!el&&!el.hidden;};
  async function handleBack(){
    // Close the highest-priority active overlay before navigating or minimizing.
    if(visible('scannerOverlay')){window.WayneCamera?.close();return;}
    if($('quickGuide')?.open){$('quickGuide').close();return;}
    if(visible('wp-onboard')){
      if(visible('wp-back')){$('wp-back').click();return;}
      if(visible('wp-skip')){$('wp-skip').click();return;}
      await native.app.minimizeApp();return;
    }
    if(visible('modalOverlay')){if(!visible('modalSpinner'))closeModal(null);return;}
    if(visible('lightboxOverlay')){closeLightbox();return;}
    if(visible('sessionOverlay')){closeWorkoutSession();return;}
    if(visible('celebrationOverlay')){$('celebrationOverlay').hidden=true;return;}
    if(visible('profileOverlay')){closeSheet('profileOverlay');return;}
    if(visible('socialOverlay')){closeSheet('socialOverlay');return;}
    if($('hotDietBtn')?.classList.contains('active')){wayneGoToScreen?.('main');return;}
    await native.app.minimizeApp();
  }
  const register=(event,listener)=>{try{Promise.resolve(native.app.addListener(event,listener)).catch(()=>{});}catch{}};
  register('backButton',()=>{void handleBack().catch(()=>{});});
  register('pause',()=>{window.WayneCamera?.pause();});
  register('resume',()=>{window.wayneWalkResume?.();void maybeSendReminder();});
})();
