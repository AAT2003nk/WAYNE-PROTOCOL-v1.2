const path=require('node:path'),ROOT=path.resolve(__dirname,'..');
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const files=['guides.js','icons.js','energy.js','app.js','onboarding.js','basic.js','nutrition.js','scanner.js','progress.js','feedback.js','walk.js'].map(x=>fs.readFileSync(path.join(ROOT,x),'utf8'));
class El{
 constructor(){this.style={setProperty(){}};this.dataset={};this.textContent='';this.value='';this.hidden=false;this.children=[];this.handlers={};this.content=this;this.classList=new Set();this.classList.contains=x=>this.classList.has(x);this.classList.remove=x=>this.classList.delete(x);this.classList.toggle=(x,v)=>v?this.classList.add(x):this.classList.delete(x)}
 setAttribute(k,v){this[k]=String(v)}removeAttribute(){}cloneNode(){return new El()}appendChild(el){this.children.push(el);return el}append(...els){this.children.push(...els)}prepend(el){this.children.unshift(el)}querySelector(q){return q==='.motion'?null:new El()}querySelectorAll(q){return q==='[data-step]'?Array.from({length:7},()=>new El()):[]}
 addEventListener(ev,cb){this.handlers[ev]=cb}removeEventListener(){}add(el){this.children.push(el)}focus(){}select(){}replaceChildren(){this.children=[]}getBoundingClientRect(){return {width:380,height:844}}
}
let src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8')+files.join('\n');
const dom=Object.fromEntries([...src.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new El()]));
const document=Object.assign(new El(),{body:new El(),createElement:()=>new El(),createElementNS:()=>new El(),createTextNode:v=>v,getElementById:k=>dom[k]||(dom[k]=new El())});
const storage=new Map();
const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
const ctx=vm.createContext({document,window:new El(),navigator:{onLine:true},localStorage,console,Option:El,AbortController,requestAnimationFrame:f=>1,cancelAnimationFrame(){},getComputedStyle:()=>({getPropertyValue:()=>''}),setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},assert,matchMedia:()=>({matches:true}),performance:{now:()=>1}});
const run=code=>vm.runInContext(code,ctx);
files.forEach(run);

(async()=>{
// Complete script initialization is exercised, plus actual callbacks with controlled modal responses.
const firstXP=run('window.muscleXP().reduce((s,v)=>s+v,0)');
assert.equal(firstXP,0);
assert.equal(dom.basicDay.children.length,4);assert.equal(dom.basicMeal.children.length,16);
assert.match(dom.basicSessionCount.textContent,/7 ejercicios/);
run('showModal=async()=>true');
await dom.basicLoadDay.onclick();
let planned=run('today.exercises.filter(x=>x.sets?.length).length');
assert.equal(planned,7);
assert.equal(run('window.muscleXP().reduce((s,v)=>s+v,0)'),0);
await dom.basicLoadDay.onclick();
assert.equal(run('today.exercises.filter(x=>x.sets?.length).length'),7);
dom.basicDay.value='1';dom.basicDay.onchange();await dom.basicLoadDay.onclick();
dom.basicDay.value='2';dom.basicDay.onchange();await dom.basicLoadDay.onclick();
dom.basicDay.value='3';dom.basicDay.onchange();await dom.basicLoadDay.onclick();
assert.equal(run('today.exercises.filter(x=>x.sets?.length).length'),33);
assert.equal(run('today.exercises.filter(x=>x.sets?.length).flatMap(x=>x.sets).length'),92);
assert.equal(run('today.exercises.filter(x=>x.sets?.length).every(x=>!!window.basicMuscleMap(x.name))'),true);
run('showModal=async()=>({weight:"20",reps:"8"})');
assert.equal(await run('window.basicEditSet(today.exercises.find(x=>x.sets?.length),today.exercises.find(x=>x.sets?.length).sets[0],true)'),true);
assert.equal(run('window.muscleXP().reduce((s,v)=>s+v,0)')>0,true);
run('showModal=async()=>({protein:"120",carbs:"200",fat:"60"})');
await dom.basicTargets.onclick();
assert.equal(run('state.basicMacros.protein'),120);
assert.match(dom.basicMacroEnergy.textContent,/1820 kcal/);
dom.basicClearTargets.onclick();assert.equal(run('state.basicMacros'),undefined);
run('showModal=async()=>({name:"Comida real",kcal:"",protein:"12",carbs:"",fat:"0"})');
run('let modalCalls=0;showModal=async()=>++modalCalls===1?{name:"Comida real",kcal:"",protein:"12",carbs:"",fat:"0"}:"both"');
await dom.basicLogMeal.onclick();
assert.equal(run('today.mealLog.DESAYUNO[0].macros.protein'),12);
assert.equal(run('today.mealLog.DESAYUNO[0].macros.carbs'),null);
assert.equal(run('today.mealLog.DESAYUNO[0].macros.fat'),0);
assert.equal(run('state.mealPacks.length'),1);
assert.match(dom.basicKcalCoverage.textContent,/0 de 1/);
assert.equal(run('parseFoodProduct({product_name:"a",nutriments:{proteins_100g:0}}).proteinPer100g'),0);
assert.equal(run('parseFoodProduct({product_name:"a",nutriments:{}}).proteinPer100g'),null);

// Nutrition Lab calculations, zeros, unavailable values and comparable bases.
const calc=run('window.nutritionLab');
let g=calc.parseLabel({name:'Producto A',kcal:'250',protein:'8,5',carbs:'20',fat:'5',fiber:'3',salt:'0,8',sugar:'0'},'g');
assert.ok(g);let portion=calc.scaleLabel(g,150);
assert.equal(portion.kcal,375);assert.equal(portion.macros.protein,12.75);assert.equal(portion.macros.sugar,0);assert.equal(portion.macros.saturated,null);assert.equal(portion.macros.salt,1.2);
assert.equal(calc.parseLabel({name:'a',salt:'140'},'g'),null);
assert.equal(calc.parseLabel({name:'a',carbs:'2',sugar:'3'},'g'),null);
assert.equal(calc.parseLabel({name:'a',fat:'2',saturated:'3'},'g'),null);
assert.equal(calc.parseLabel({name:'a',kcal:'-1'},'g'),null);
assert.equal(calc.parseLabel({name:'a',kcal:'0'},'g').values.kcal,0);
assert.equal(calc.scaleLabel(g,0),null);
let ml=calc.parseLabel({name:'Bebida',kcal:'40',fiber:'0'},'ml');
assert.equal(calc.scaleLabel(ml,250).kcal,100);
assert.equal(calc.compareLabels(g,ml),null);
assert.ok(calc.compareLabels(g,g));
const serving=calc.parseLabel({name:'C',kcal:'200',protein:'10'},'portion');
assert.equal(calc.scaleLabel(serving,.5).kcal,100);
assert.equal(calc.compareLabels(serving,serving),null);
// New food label saves, actual logged portion, comparison library.
run('let steps=["g",{name:"Etiqueta",kcal:"200",protein:"8",carbs:"20",fat:"4",fiber:"2",salt:"0,5",sugar:"0"},"log","ALMUERZO",{amount:"125"},"both"];showModal=async()=>steps.shift()');
await dom.labNew.onclick();
assert.equal(run('state.foodLabels.length'),1);
assert.equal(run('today.mealLog.ALMUERZO[0].kcal'),250);
assert.equal(run('today.mealLog.ALMUERZO[0].macros.salt'),.625);
assert.equal(run('today.mealLog.ALMUERZO[0].nutritionSource.quantity'),125);
assert.equal(run('today.mealLog.ALMUERZO[0].macros.sugar'),0);
// API respects declared basis, and missing serving protein isn't filled with per-100 data.
run('steps=["portion",{amount:"2"},true];showModal=async()=>steps.shift()');
await run('addProductToSlot("CENA",{name:"B",kcalPerServing:100,proteinPer100g:20,servingGrams:50,carbsPerServing:0})');
assert.equal(run('today.mealLog.CENA[0].macros.protein'),null);
assert.equal(run('today.mealLog.CENA[0].macros.fat'),null);
assert.equal(run('today.mealLog.CENA[0].macros.carbs'),0);
run('steps=["ml",{amount:"250"},true];showModal=async()=>steps.shift()');
await run('addProductToSlot("SNACKS",{name:"Bebida",kcalPer100g:40,proteinPer100g:1,saltPer100g:.1})');
assert.equal(run('today.mealLog.SNACKS[0].kcal'),100);
assert.equal(run('today.mealLog.SNACKS[0].macros.protein'),2.5);
assert.equal(run('today.mealLog.SNACKS[0].macros.salt'),.25);
assert.equal(run('parseFoodProduct({product_name:"a",nutriments:{sodium_100g:.4}}).saltPer100g'),1);
// Weekly template does not modify logs, calorie targets or stored packs.
const log=run('JSON.stringify(today.mealLog)');const goal=run('state.profile.kcalGoal');
run('showModal=async()=>true');await dom.weekLoad.onclick();
assert.equal(run('state.nutritionWeek.length'),7);
assert.equal(dom.weekDay.children.length,7);
assert.equal(run('JSON.stringify(today.mealLog)'),log);
assert.equal(run('state.profile.kcalGoal'),goal);
dom.weekDay.value='0';dom.weekDay.onchange();
const edit=dom.weekMeals.children[0].children[1].children[0];
run('showModal=async()=>({meal:"Mi desayuno"})');await edit.onclick();
assert.equal(run('state.nutritionWeek[0].DESAYUNO'),'Mi desayuno');
assert.equal(run('JSON.parse(localStorage.getItem(STORAGE_KEY)).nutritionWeek[0].DESAYUNO'),'Mi desayuno');
run('showModal=async()=>true');await dom.weekClear.onclick();assert.equal(run('state.nutritionWeek'),undefined);
assert.equal(run('JSON.stringify(today.mealLog)'),log);
// No calorie-based reward condition in Winter Arc; recovery can be recorded.
assert.equal(run('dkDayStatus({exerciseMin:30,mealLog:{CENA:[{kcal:3200}]}}).complete'),true);
assert.equal(run('dkDayStatus({dkRest:true,mealLog:{CENA:[{kcal:null}]}}).complete'),true);
assert.equal(run('dkDayStatus({dkRest:true,mealLog:{}}).complete'),false);
assert.equal(run('JSON.parse(localStorage.getItem(STORAGE_KEY)).foodLabels.length'),1);

// Camera scanner mocked integration. No physical camera is accessed.
const cam=run('window.WayneCamera');
ctx.navigator.userAgent='Android Chrome';
let perm='denied',streamCount=0,stops=0,readerCallback=null,actualTorch=false,lastRequest=null;
const track=()=>({stop(){stops++},getCapabilities(){return {torch:true}},getSettings(){return {deviceId:'back',torch:actualTorch}},getConstraints(){return {}},async applyConstraints(c){actualTorch=c.torch??c.advanced?.at(-1)?.torch??false;},addEventListener(){},removeEventListener(){}});
let activeTrack;
const stream=()=>{activeTrack=track();return {getVideoTracks:()=>[activeTrack],getTracks:()=>[activeTrack]};};
const error=name=>Object.assign(new Error(name),{name});
ctx.navigator.permissions={query:async()=>({state:perm})};
ctx.navigator.mediaDevices={getUserMedia:async c=>{lastRequest=c;streamCount++;if(perm==='denied')throw error('NotAllowedError');return stream();},enumerateDevices:async()=>[{kind:'videoinput',deviceId:'back',label:'Back'},{kind:'videoinput',deviceId:'front',label:'Front'}]};
ctx.window.isSecureContext=true;
ctx.window.ZXing={BrowserMultiFormatReader:class{async decodeFromStream(s,v,cb){readerCallback=cb;}reset(){}stopContinuousDecode(){}},DecodeHintType:{POSSIBLE_FORMATS:1},BarcodeFormat:{EAN_13:1,EAN_8:2,UPC_A:3,UPC_E:4}};
const flush=()=>new Promise(r=>setImmediate(r));
assert.equal(await cam.permissionState(),'denied');
// Test permission denied, then manual change and retry, verifying the camera is released.
let p=cam.open({test:true});await flush();
assert.match(dom.scannerStatus.textContent,/bloqueado/);
dom.scannerStartBtn.onclick();await flush();
assert.match(dom.scannerHint.textContent,/Configuración de sitios/);
assert.match(dom.scannerHint.textContent,/Aplicaciones > Chrome/);
perm='granted';dom.scannerStartBtn.onclick();await flush();
assert.match(dom.scannerStatus.textContent,/funciona/);assert.equal(stops,1);
dom.scannerCloseBtn.onclick();assert.equal(await p,null);
assert.equal(dom.scannerOverlay.hidden,true);
// Camera, torch, switching and privacy release before lookup.
p=cam.open({autoStart:true});await flush();
assert.equal(lastRequest.audio,false);assert.equal(lastRequest.video.facingMode.ideal,'environment');
assert.equal(dom.scannerOverlay.dataset.state,'live');assert.equal(dom.scannerTorchBtn.disabled,false);
await dom.scannerTorchBtn.onclick();assert.equal(actualTorch,true);assert.equal(dom.scannerTorchBtn['aria-pressed'],'true');
await dom.scannerTorchBtn.onclick();assert.equal(actualTorch,false);assert.equal(dom.scannerTorchBtn['aria-pressed'],'false');
assert.equal(dom.scannerSwitchBtn.disabled,false);dom.scannerSwitchBtn.onclick();await flush();assert.equal(lastRequest.video.deviceId.exact,'front');
assert.equal(dom.scannerOverlay.dataset.state,'live');
const beforeLookupStops=stops;let fetchCalls=0;
run('lookupFoodByBarcode=async(code,signal)=>{assert.equal(code,"1234567890123");assert.ok(signal);return {name:"Producto de prueba"}}');
readerCallback({getText:()=>'1234567890123'});readerCallback({getText:()=>'1234567890123'});
const product=await p;assert.equal(product.name,'Producto de prueba');assert.ok(stops>beforeLookupStops);
assert.equal(dom.scannerOverlay.hidden,true);
// No torch exposed: still allows scanning and manual input.
ctx.navigator.mediaDevices.getUserMedia=async()=>{const t=track();t.getCapabilities=()=>({});return {getVideoTracks:()=>[t],getTracks:()=>[t]};};
p=cam.open({autoStart:true});await flush();assert.equal(dom.scannerTorchBtn.disabled,true);
dom.scannerManualBtn.onclick();assert.equal(dom.scannerCodeWrap.hidden,false);assert.equal(dom.scannerOverlay.dataset.state,'manual');
dom.scannerCode.value='123';dom.scannerCodeSubmit.onclick();assert.match(dom.scannerStatus.textContent,/no válido/);
dom.scannerCode.value='1234567890123';dom.scannerCodeSubmit.onclick();assert.equal((await p).name,'Producto de prueba');
// User cancels while browser permission request is pending: late track must be stopped.
let resolveLate;
ctx.navigator.mediaDevices.getUserMedia=()=>new Promise(r=>{resolveLate=r;});
p=cam.open({autoStart:true});await flush();assert.equal(dom.scannerOverlay.dataset.state,'requesting');
dom.scannerCloseBtn.onclick();assert.equal(await p,null);
const beforeLate=stops;resolveLate(stream());await flush();assert.equal(stops,beforeLate+1);assert.equal(dom.scannerOverlay.hidden,true);
// A failed product query permits a fresh scan or manual retry.
ctx.navigator.mediaDevices.getUserMedia=async()=>stream();
run('lookupFoodByBarcode=async()=>null');
p=cam.open({autoStart:true});await flush();
readerCallback({getText:()=>'1234567890123'});await flush();
assert.match(dom.scannerStatus.textContent,/no encontrado/);
assert.equal(dom.scannerStartBtn.hidden,false);
run('lookupFoodByBarcode=async()=>({name:"Recuperado"})');
dom.scannerStartBtn.onclick();await flush();assert.equal(dom.scannerOverlay.dataset.state,'live');
readerCallback({getText:()=>'1234567890123'});assert.equal((await p).name,'Recuperado');
// Closing during a pending product lookup aborts the request.
let lookupAborted=false,resolveLookup;
ctx.fetch=async()=>{};
ctx.testLookup=(code,signal)=>new Promise(resolve=>{resolveLookup=resolve;signal.addEventListener('abort',()=>{lookupAborted=true;resolve(null)});});
run('lookupFoodByBarcode=testLookup');
p=cam.open({autoStart:true});await flush();
readerCallback({getText:()=>'1234567890123'});await flush();assert.equal(dom.scannerOverlay.dataset.state,'lookup');
dom.scannerCloseBtn.onclick();assert.equal(await p,null);await flush();assert.equal(lookupAborted,true);
assert.equal(dom.scannerOverlay.hidden,true);
// No camera/decoder still offers a registration fallback.
ctx.window.ZXing=undefined;p=cam.open({autoStart:true});await flush();assert.match(dom.scannerStatus.textContent,/lector/);dom.scannerSkipBtn.onclick();assert.equal((await p).manualFallback,true);
// Energy estimates: no universal calorie prescriptions, conservative review gate.
const sample={age:30,weight:70,height:175,sex:'m',activity:'mixed',energyContext:'standard'};
const energy=run('window.wayneEnergy');
let ref=energy.assess(sample);
assert.equal(ref.status,'estimate');
assert.equal(ref.resting,1600);
assert.deepEqual(Array.from(ref.maintenance),[2600,3000]);
assert.equal(ref.target,undefined);
for(const profile of [
 {...sample,age:17},{...sample,age:79},{...sample,weight:125,height:175,age:36},
 {...sample,weight:45,height:175},{...sample,energyContext:'review'},
 {...sample,energyContext:''},{...sample,activity:'very-active'}
]){
 let result=energy.assess(profile);
 assert.equal(result.status,'review');assert.equal(result.resting,null);assert.equal(result.maintenance,null);
}
assert.equal(energy.assess({...sample,sex:''}).status,'missing');
assert.equal(energy.assess({...sample,activity:'1.55'}).status,'missing');
assert.equal(energy.assess({...sample,weight:NaN}).status,'missing');
const previous={profile:{kcalGoal:2050,kcalGoalLabel:'Déficit',confirmed:true,activity:'1.55',sex:'m'},days:{x:{mealLog:{DESAYUNO:[{kcal:123}]}}}};
energy.migrate(previous);assert.equal(previous.profile.previousEstimate,2050);
assert.equal(previous.profile.kcalGoal,null);assert.equal(previous.profile.confirmed,false);assert.equal(previous.profile.activity,'');
energy.migrate(previous);assert.equal(previous.profile.previousEstimate,2050);assert.equal(previous.days.x.mealLog.DESAYUNO[0].kcal,123);
let c=energy.coverage({mealLog:{DESAYUNO:[{kcal:null},{kcal:0},{kcal:300},{kcal:-2},{kcal:'500'}]}});
assert.equal(c.entries,5);assert.equal(c.known,2);assert.equal(c.total,300);
assert.equal(energy.coverage({mealLog:{DESAYUNO:[{kcal:null}]}}).total,null);
assert.equal(energy.coverage({mealLog:{DESAYUNO:[{kcal:0}]}}).total,0);
const days=Array.from({length:14},(_,i)=>'2026-01-'+String(i+1).padStart(2,'0'));
const trend=energy.weightTrend([{date:days[0],weight:70},{date:days[0],weight:71},{date:days[3],weight:70},{date:days[7],weight:71},{date:days[10],weight:72}],days);
assert.equal(trend.previousCount,2);assert.equal(trend.currentCount,2);assert.equal(trend.difference,1);
assert.equal(energy.weightTrend([{date:days[0],weight:70},{date:days[0],weight:71},{date:days[7],weight:71}],days).difference,null);
// Real form actions: saving a physical profile never activates a numeric target or fabricates a weigh-in.
dom.fWeight.value='70';dom.fHeight.value='175';dom.fAge.value='30';dom.fSex.value='m';dom.fActivity.value='mixed';dom.energyContext.value='standard';dom.nutritionMode.value='maintain';
let oldHist=run('state.weightHistory.length');
dom.saveNutritionProfile.onclick();
assert.equal(run('state.profile.kcalGoal'),null);assert.equal(run('state.weightHistory.length'),oldHist);
dom.calcKcalBtn.handlers.click();assert.match(dom.bmrValue.textContent,/1600|1.600/);assert.match(dom.tdeeValue.textContent,/2600|2.600/);
dom.logNutritionWeight.onclick();assert.equal(run('state.weightHistory.length'),oldHist+1);
dom.logNutritionWeight.onclick();assert.equal(run('state.weightHistory.length'),oldHist+1);
dom.fWeight.value='125';dom.fHeight.value='175';dom.fAge.value='36';
dom.calcKcalBtn.handlers.click();assert.equal(dom.tdeeValue.textContent,'Sin estimación');
dom.professionalNotes.value='Observaciones de recuperación';dom.professionalReview.value='2027-01-15';
dom.saveProfessionalNutrition.onclick();assert.equal(run('state.professionalNutrition.notes'),'Observaciones de recuperación');assert.equal(run('state.professionalNutrition.reviewDate'),'2027-01-15');
run('showModal=async()=>true');await dom.clearProfessionalNutrition.onclick();assert.equal(run('state.professionalNutrition'),undefined);
assert.equal(run('state.profile.kcalGoal'),null);
console.log("PASS: Nutrition Protocol evidence gates, range calculation, no target, legacy migration, coverage unknown vs zero, unique day median, manual reference and explicit weighing.");
// Walk Protocol: web cannot pretend to connect, manual 0 is distinct from no data.
assert.equal(dom.walkConnectBtn.hidden,true);
assert.equal(dom['wp-step-label'].textContent,'—');
dom.walkGoalInput.value='8000';dom.walkGoalForm.onsubmit({preventDefault(){}});
dom['wp-today-steps'].value='2500';dom.walkManual.onsubmit({preventDefault(){}});
assert.equal(run('today.steps'),2500);
assert.equal(dom.walkHistory.children.length,7);
assert.equal(dom['wp-step-label'].textContent,'2500');
let provider='health-connect',permission='not-granted',rows=[];
let requests=0,reads=0,feedbackCount=0;
ctx.testFeedback=()=>feedbackCount++;
run('window.protocolFeedback=testFeedback');
const k=run('todayKey()'),past=run('localDateKey(new Date(Date.now()-86400000))');
const plugin={requestAccess:async()=>{requests++;return {provider,status:permission}},availability:async()=>({provider,status:permission}),readSteps:async()=>{reads++;return {provider,status:'ok',days:rows}}};
ctx.window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>provider==='healthkit'?'ios':'android',isPluginAvailable:x=>x==='WayneHealth',Plugins:{WayneHealth:plugin}};
run('window.refreshWalk()');
assert.equal(dom.walkConnectBtn.hidden,false);
await dom.walkConnectBtn.onclick();
assert.equal(reads,0);assert.match(dom.walkStatus.textContent,/Permiso no concedido/);
permission='granted';rows=[{date:k,steps:8100},{date:past,steps:4500},{date:'2010-01-01',steps:9000},{date:k,steps:99999},{date:'__proto__',steps:5}];
await dom.walkConnectBtn.onclick();
assert.equal(requests,2);assert.equal(run('state.walkNativeDays[todayKey()].steps'),8100);assert.equal(run('today.steps'),2500);
assert.equal(run('Object.keys(state.walkNativeDays).length'),2);
assert.equal(dom.walkSource.textContent,'Health Connect');assert.equal(feedbackCount,1);
rows=[{date:k,steps:8300},{date:past,steps:4600}];
await dom.walkSyncBtn.onclick();assert.equal(run('state.walkNativeDays[todayKey()].steps'),8300);assert.equal(feedbackCount,1);
rows=[{date:k,steps:null},{date:past,steps:0}];await dom.walkSyncBtn.onclick();
assert.equal(run('state.walkNativeDays[todayKey()].steps'),8300);assert.equal(run('Object.values(state.walkNativeDays).some(x=>x.steps===0)'),true);
permission='not-granted';await dom.walkSyncBtn.onclick();assert.match(dom.walkStatus.textContent,/Permiso no concedido/);assert.equal(dom.walkConnectBtn.hidden,false);
permission='granted';await dom.walkConnectBtn.onclick();assert.equal(dom.walkDisconnectBtn.hidden,false);
run('showModal=async()=>true');await dom.walkDisconnectBtn.onclick();assert.equal(run('state.walkNativeDays'),undefined);assert.equal(run('today.steps'),2500);
assert.equal(dom.walkSource.textContent,'Manual');
provider='healthkit';permission='read-unknown';rows=[{date:k,steps:null}];run('window.refreshWalk()');await dom.walkConnectBtn.onclick();
assert.match(dom.walkStatus.textContent,/iOS no informa/);assert.equal(dom.walkSource.textContent,'Manual');
rows=[{date:k,steps:0}];await dom.walkSyncBtn.onclick();assert.equal(dom['wp-step-label'].textContent,'0');assert.equal(dom.walkSource.textContent,'Apple Salud');
let lateRead;plugin.readSteps=()=>new Promise(resolve=>lateRead=resolve);
const syncPending=dom.walkSyncBtn.onclick();await flush();
await dom.walkDisconnectBtn.onclick();lateRead({provider,status:'ok',days:[{date:k,steps:12345}]});await syncPending;
assert.equal(run('state.walkNativeDays'),undefined);assert.equal(run('today.steps'),2500);
console.log("PASS: Walk Protocol web fallback, Android deny/retry, daily replacement vs manual, null vs zero, unique reward, iOS read ambiguity, disconnect while reading.");
// RC10 native shell: use the same web journal and explicit OS permission/backup actions.
assert.equal(run('window.wayneAndroidDevice()'),null);
run(fs.readFileSync(path.join(ROOT,'native-shell.js'),'utf8'));
let cameraPermission='denied',nativePermissionRequests=0,captureCalls=0,settingsCalls=0,notificationPermission='denied',notificationRequests=0,exported=null,minimized=0,reloaded=0;
let imported={status:'cancelled'};
const events={};
const device={
 cameraStatus:async()=>({status:cameraPermission}),
 requestCamera:async()=>{nativePermissionRequests++;return {status:cameraPermission}},
 openAppSettings:async()=>{settingsCalls++},
 notificationStatus:async()=>({status:notificationPermission}),
 requestNotifications:async()=>{notificationRequests++;return {status:notificationPermission}},
 showReminder:async()=>({status:'sent'}),
 exportBackup:async data=>{exported=data;return {status:'saved'}},
 importBackup:async()=>imported
};
ctx.window.WayneNative={capacitor:{isNativePlatform:()=>true,getPlatform:()=>'android',isPluginAvailable:x=>x==='WayneDevice'},device,app:{
 getInfo:async()=>({version:'2.4.0-rc.10',build:'24000001'}),addListener:async(event,fn)=>{events[event]=fn},minimizeApp:async()=>{minimized++}
}};
for(const id of ['scannerOverlay','wp-onboard','modalOverlay','lightboxOverlay','sessionOverlay','celebrationOverlay','profileOverlay','socialOverlay'])document.getElementById(id).hidden=true;
dom.hotDietBtn.classList.remove('active');
run(fs.readFileSync(path.join(ROOT,'native-shell.js'),'utf8'));await flush();
assert.equal(dom.androidBuildPanel.hidden,false);assert.match(dom.androidBuildInfo.textContent,/24000001/);
assert.equal(notificationRequests,0);
events.backButton();await flush();assert.equal(minimized,1);
ctx.navigator.mediaDevices.getUserMedia=async()=>{captureCalls++;return stream()};
p=cam.open({test:true,autoStart:true});await flush();
assert.equal(nativePermissionRequests,1);assert.equal(captureCalls,0);assert.equal(dom.scannerSettingsBtn.hidden,false);
await dom.scannerSettingsBtn.onclick();assert.equal(settingsCalls,1);
cameraPermission='granted';dom.scannerStartBtn.onclick();await flush();
assert.equal(captureCalls,1);assert.match(dom.scannerStatus.textContent,/funciona/);
events.backButton();assert.equal(await p,null);assert.equal(dom.scannerOverlay.hidden,true);
run('showModal=async()=>"enable"');await run('nativeNotificationMenu(window.wayneAndroidDevice())');
assert.equal(storage.has('wayneAndroidReminders'),false);assert.equal(notificationRequests,1);
notificationPermission='granted';await run('nativeNotificationMenu(window.wayneAndroidDevice())');
assert.equal(storage.get('wayneAndroidReminders'),'1');
run('showModal=async()=>"disable"');await run('nativeNotificationMenu(window.wayneAndroidDevice())');assert.equal(storage.has('wayneAndroidReminders'),false);
run('showModal=async()=>true');await dom.exportBtn.handlers.click();assert.match(exported.name,/\.json$/);assert.equal(JSON.parse(exported.json).app,'wayne-protocol');
assert.ok(run('decodeBackup(makeBackup()).payload.days'));
assert.throws(()=>run('decodeBackup("{\"days\":[],\"habitDefs\":[]}")'));
ctx.badJson='{"habitDefs":[],"days":{},"__proto__":{}}';assert.throws(()=>run('decodeBackup(badJson)'));
const before=storage.get('wayneProtocolData');
await dom.importBtn.handlers.click();assert.equal(storage.get('wayneProtocolData'),before);
imported={status:'selected',json:exported.json};run('showModal=async()=>false');
await dom.importBtn.handlers.click();assert.equal(storage.get('wayneProtocolData'),before);
ctx.location={reload:()=>{reloaded++}};storage.set('wayneWalkNativeConsentV1','1');
run('showModal=async()=>true');await dom.importBtn.handlers.click();
assert.equal(reloaded,1);assert.equal(storage.has('wayneWalkNativeConsentV1'),false);
assert.deepEqual(JSON.parse(storage.get('wayneProtocolData')),JSON.parse(exported.json).wayneProtocolData);
console.log("PASS: Android shell back, camera permission denial/retry, settings intent, opt-in notifications, export/import cancellation and restoration.");
console.log("PASS: RC6 regression + camera permission denial/retry, Android recovery instructions, rear camera, torch capability/on/off, camera switch, duplicate scan, manual barcode, cancelled pending permission and fallback");
})().catch(err=>{console.error(err);process.exitCode=1;});
