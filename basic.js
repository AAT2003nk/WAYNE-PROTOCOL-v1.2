/* BASIC: plantillas locales de entrenamiento y nutrición. Sin datos personales.
   La progresión registra actividad real, no prescribe cargas ni restricciones. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const mk=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};
const groups=['Pectoral','Dorsales','Espalda media','Deltoides laterales','Deltoides anteriores','Bíceps','Tríceps','Abdominales','Cuádriceps','Glúteos','Isquiotibiales','Gemelos','Deltoides posteriores','Aductores','Trapecio','Lumbares'];
// name, repetitions per set, primary/secondary muscle indices, notes
const days=[
 {name:'Hombro · Bíceps · Tríceps',ex:[
 ['Press militar con mancuernas',[8,8,8],[4],[3,6]],
 ['Elevaciones laterales sentado',[15,12,8],[3],[],'Rest-pause opcional del plan original: 20 s + 8 reps al final.'],
 ['Elevaciones laterales en polea unilateral',[12,12],[3],[],'Reps por lado.'],
 ['Curl con barra Z',[12,10,10],[5],[]],
 ['Press estrecho en multipower',[12,10,10],[6],[0,4]],
 ['Curl en máquina unilateral',[10,8,8],[5],[],'Reps por lado.'],
 ['Extensión de tríceps en polea con barra curva',[12,10,10],[6],[]]]},
 {name:'Pierna',ex:[
 ['Gemelo de pie',[15,15,15],[11],[],'Superserie A opcional con gemelo sentado.'],
 ['Gemelo sentado',[null,null,null],[11],[],'Superserie A opcional. El original indica fallo; registra las reps reales sin necesidad de llegar al fallo.'],
 ['Sentadilla multipower',[10,10,10],[8,9],[]],
 ['Curl femoral sentado',[12,10,10],[10],[]],
 ['Prensa de piernas',[15,12,10],[8,9],[],'Rest-pause opcional del original: +10 reps al final.'],
 ['Aducción en máquina',[15,15,15],[13],[]],
 ['Peso muerto rumano con mancuernas',[12,12,12],[10,9],[15]]]},
 {name:'Espalda · Hombro',ex:[
 ['Dominadas',[10,10,10],[1],[5]],
 ['Jalón al pecho agarre ancho',[10,10],[1],[5]],
 ['Remo con mancuerna',[10,10,10],[1,2],[5],'Reps por lado.'],
 ['Jalón unilateral',[12,12],[1],[5],'Reps por lado.'],
 ['Remo alto',[12,12],[14,12],[2],'Consulta con tu entrenador la variante de remo alto.'],
 ['Pullover',[12,12,12],[1],[],'Superserie B opcional con extensión lumbar.'],
 ['Extensión lumbar en banco',[15,15,15],[15],[9,10],'Superserie B opcional con pullover.'],
 ['Elevaciones frontales',[12,12],[4],[]],
 ['Face pull',[12,12,12],[12],[2,14]],
 ['Encogimiento de trapecio con barra',[null,null,null],[14],[],'El original indica fallo; registra las reps reales.']]},
 {name:'Pecho · Bíceps · Tríceps',ex:[
 ['Press inclinado con barra',[10,10,10],[0],[4,6]],
 ['Cruce de poleas altas',[12,12,12],[0],[]],
 ['Press inclinado con mancuernas',[8,8],[0],[4,6]],
 ['Press de pecho en máquina de discos',[10,10,10],[0],[6,4]],
 ['Curl de bíceps con mancuernas',[8,8,8],[5],[]],
 ['Press francés en polea',[12,12,12],[6],[]],
 ['Curl martillo con mancuernas',[10,10,10],[5],[],'Superserie C opcional con fondos.'],
 ['Fondos de tríceps',[null,null,null],[6],[0,4],'Superserie C opcional. El original indica fallo; registra las reps reales.'],
 ['Flexiones',[null,null],[0],[6,4],'El original indica fallo; registra las reps reales.']]}
];
const mapping=new Map(days.flatMap(d=>d.ex.map(e=>[normalizeMove(e[0]),[e[2],e[3]]])));
window.basicMuscleMap=name=>mapping.get(normalizeMove(name));
// Indicaciones breves por movimiento, disponibles también sin conexión.
const cues=[
 ['Empuja las mancuernas sobre los hombros y baja con control. Evita arquear la zona lumbar.',
 'Eleva los brazos lateralmente con codos suaves. Mantén el torso estable.',
 'Coloca la polea baja y eleva el brazo hacia el lado sin balancearte.',
 'Flexiona los codos sin desplazar el torso. Baja la barra de forma controlada.',
 'Ajusta los seguros de la máquina. Sujeta la barra con un agarre cómodo y controla el descenso.',
 'Ajusta el apoyo a tu brazo. Flexiona el codo sin levantar el hombro.',
 'Mantén los codos junto al cuerpo y extiende los antebrazos.'],
 ['Eleva los talones con rodillas estables; desciende sin rebotes.',
 'Ajusta el apoyo sobre los muslos y mueve los tobillos con control.',
 'Ajusta los topes de seguridad; baja en un recorrido cómodo manteniendo los pies apoyados.',
 'Alinea la rodilla con el eje de la máquina y flexiona con control.',
 'Ajusta el respaldo; mantén pelvis y espalda apoyadas y evita bloquear las rodillas.',
 'Ajusta el recorrido a tu movilidad. Junta los muslos sin impulso.',
 'Lleva la cadera hacia atrás con rodillas suaves y las mancuernas cerca de las piernas.'],
 ['Tira de los codos hacia abajo. Utiliza asistencia si la necesitas.',
 'Lleva la barra hacia la parte superior del pecho sin tirar del cuello ni balancearte.',
 'Apoya el cuerpo de forma estable. Lleva el codo hacia la cadera.',
 'Tira del codo hacia abajo manteniendo el torso estable.',
 'Confirma la variante del ejercicio con tu entrenador antes de cargar peso.',
 'Mantén los codos ligeramente flexionados; controla el arco del movimiento.',
 'Apoya la cadera y extiende el tronco hasta alinearlo, sin hiperextender.',
 'Eleva los brazos hacia delante en un rango cómodo y sin impulso.',
 'Tira de la cuerda hacia la cara con una carga controlable y lleva los codos hacia los lados.',
 'Eleva los hombros con control, sin girarlos.'],
 ['Ajusta el banco y los seguros; baja la barra con control sobre la parte superior del pecho.',
 'Con codos ligeramente flexionados, junta las manos delante del cuerpo.',
 'Apoya los pies y baja las mancuernas de forma controlada en un recorrido cómodo.',
 'Ajusta el asiento para que los agarres queden a la altura adecuada del pecho.',
 'Flexiona el codo sin balancear el cuerpo y controla la bajada.',
 'Extiende los codos con el torso estable y una carga que permita control.',
 'Mantén las palmas enfrentadas mientras flexionas los codos.',
 'Usa asistencia si hace falta y baja solo hasta un rango cómodo para los hombros.',
 'Mantén tronco y cadera alineados. Adapta la inclinación si necesitas asistencia.']
];
const basicGuides=new Map(days.flatMap((d,i)=>d.ex.map((e,j)=>[normalizeMove(e[0]),{muscles:[...e[2],...e[3]].map(g=>groups[g]).join(' · '),cue:cues[i][j]}])));
window.basicGuide=name=>basicGuides.get(normalizeMove(name));
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const daySelect=$('basicDay');
days.forEach((d,i)=>daySelect.add(new Option('Día '+(i+1)+' · '+d.name,String(i))));
function repText(reps){return reps.every(x=>x===null)?reps.length+' × reps reales':reps.every(x=>x===reps[0])?reps.length+' × '+reps[0]:reps.join(' / ')+' reps';}
function drawTraining(){
 const d=days[Number(daySelect.value)||0],list=$('basicExercises');list.replaceChildren();
 d.ex.forEach(e=>{
  const row=mk('li','basic-exercise');const title=mk('div','basic-exercise-name',e[0]);
  const counts=mk('strong','basic-reps',repText(e[1]));row.append(title,counts);
  const note=mk('small','basic-note',groups[e[2][0]]+(e[4]?' · '+e[4]:''));row.append(note);list.append(row);
 });
 $('basicSessionCount').textContent=d.ex.length+' ejercicios · '+d.ex.reduce((a,e)=>a+e[1].length,0)+' series previstas';
}
daySelect.onchange=drawTraining;
drawTraining();
function addDay(d){
 let added=0,skipped=0;
 for(const e of d.ex){
  let entry=today.exercises.find(x=>normalizeMove(x.name)===normalizeMove(e[0]));
  if(entry&&(Number(entry.count)>0||entry.sets?.length)){skipped++;continue;}
  if(!entry){entry={name:e[0].toUpperCase(),count:0};today.exercises.push(entry);}
  entry.basicNote=e[4]||'';
  entry.sets=e[1].map(n=>({id:id(),weight:0,reps:0,plannedReps:n,planned:true,done:false}));
  added++;
 }
 saveData(state);renderExercises();updateTrainingTotal();updateTrainingStreak();trainingCalendar.render();renderTrainingWeekChart();
 return {added,skipped};
}
$('basicLoadDay').onclick=async()=>{
 const d=days[Number(daySelect.value)||0];
 const ok=await showModal({title:'Cargar sesión BASIC',message:'Añade las series previstas de '+d.name+' al entrenamiento de hoy. Ajusta la carga y las repeticiones a tu nivel; las técnicas avanzadas son opcionales. Se conservan las series existentes.',confirmText:'CARGAR SESIÓN'});
 if(!ok)return;
 const {added,skipped}=addDay(d);
 $('basicTrainingStatus').textContent=added+' ejercicios preparados · '+skipped+' existentes conservados. Abre cada ejercicio para registrar tus series reales.';
};
// Confirmación previa de las series previstas y edición de series reales.
window.basicEditSet=async(ex,set,complete)=>{
 const originalDay=today;
 const last=state.exerciseLastSet?.[ex.name]||{};
 const f=await showModal({title:complete?'Registrar serie':'Editar serie',move:ex.name,message:(set.planned?(set.plannedReps?'Objetivo orientativo: '+set.plannedReps+' reps. ':'Introduce las repeticiones reales. '):'')+(ex.basicNote?ex.basicNote+' ':'')+'Peso opcional. Registra lo que realmente hiciste.',fields:[
  {key:'weight',label:'Peso (kg)',type:'number',inputmode:'decimal',value:String(set.planned?(last.weight??''):set.weight??'')},
  {key:'reps',label:'Repeticiones reales',type:'number',inputmode:'numeric',value:String(set.planned?(set.plannedReps??''):set.reps??'')}
 ],confirmText:complete?'COMPLETAR':'GUARDAR'});
 if(!f||today!==originalDay||!ex.sets?.includes(set))return false;
 const reps=Number(f.reps),weight=f.weight===''?0:Number(f.weight.replace(',','.'));
 if(!Number.isInteger(reps)||reps<1||reps>10000||!Number.isFinite(weight)||weight<0||weight>2000){
  await showModal({title:'Revisa los datos',message:'Escribe repeticiones enteras positivas y un peso válido.',hideCancel:true});return false;
 }
 set.reps=reps;set.weight=weight;set.planned=false;
 if(complete)set.done=true;
 state.exerciseLastSet[ex.name]={weight,reps};
 return true;
};

const meals=[
 ['DESAYUNO','Tortitas de avena','Huevos, claras, harina de avena y crema de cacahuete'],
 ['DESAYUNO','Tostadas de atún y tomate','Pan, atún y tomate'],
 ['DESAYUNO','Tortilla con pan','Huevos, claras y pan'],
 ['ALMUERZO','Pasta con carne','Pasta y pollo, pavo o ternera'],
 ['ALMUERZO','Ternera con patatas','Ternera y patatas'],
 ['ALMUERZO','Salmón con patatas','Salmón, patatas y espárragos'],
 ['CENA','Pescado con patatas y verduras','Pescado, patatas y verduras al gusto'],
 ['CENA','Pescado con ensalada','Pescado, ensalada, aceite de oliva y helado opcional'],
 ['CENA','Pavo con judías verdes','Pavo, judías verdes y pan integral'],
 ['DESAYUNO','Yogur con avena y nueces','Yogur, avena y nueces; proteína en polvo opcional'],
 ['DESAYUNO','Huevos con pan integral','Huevos, claras, pan integral y aceite de oliva'],
 ['ALMUERZO','Pollo con arroz y verduras','Pechuga de pollo, arroz, verduras y aceite de oliva'],
 ['ALMUERZO','Salmón con arroz','Salmón, arroz y verduras'],
 ['CENA','Pavo con huevo y patata','Pavo, huevo, patata y aceite de oliva'],
 ['CENA','Merluza con arroz y aguacate','Merluza, aguacate y arroz'],
 ['CENA','Pollo con huevo y pan integral','Pollo, huevos, claras, pan integral y aceite de oliva']
];
const macros=[['protein','Proteína',4],['carbs','Carbohidratos',4],['fat','Grasas',9]];
const valid=(v,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=max;
const number=(s,max)=>{if(s==null||String(s).trim()==='')return null;const n=Number(String(s).replace(',','.'));return valid(n,max)?n:NaN;};
const fmt=v=>Math.round(v*10)/10;
const targets=()=>state.basicMacros&&typeof state.basicMacros==='object'?state.basicMacros:{};
function drawMacros(){
 const list=$('basicMacros');list.replaceChildren();
 const entries=MEAL_SLOTS.flatMap(s=>today.mealLog?.[s]||[]);
 const kcalKnown=entries.filter(e=>valid(e?.kcal,100000)).length;
 $('basicKcalCoverage').textContent=entries.length>kcalKnown?'Resumen energético parcial: '+kcalKnown+' de '+entries.length+' registros con kcal.':'';
 const t=targets();
 for(const [key,label] of macros){
  const known=entries.filter(e=>valid(e?.macros?.[key],10000));
  const sum=known.reduce((a,e)=>a+e.macros[key],0);
  const target=valid(t[key],10000)&&t[key]>0?t[key]:null;
  const row=mk('div','basic-macro');
  row.append(mk('span','',label),mk('strong','',known.length?fmt(sum)+' g'+(target?' / '+fmt(target)+' g':''):(target?'— / '+fmt(target)+' g':'—')));
  if(target&&known.length){const progress=mk('progress');progress.max=target;progress.value=Math.min(sum,target);progress.setAttribute('aria-label',label+' registrada frente al objetivo');row.append(progress);}
  if(entries.length>known.length)row.append(mk('small','basic-note',known.length+' de '+entries.length+' registros con datos'));
  list.append(row);
 }
 const complete=macros.every(([k])=>valid(t[k],10000)&&t[k]>0);
 if(complete){
  const energy=macros.reduce((a,[k,,factor])=>a+t[k]*factor,0);
  $('basicMacroEnergy').textContent='Equivalencia aproximada de tus macros: '+Math.round(energy)+' kcal'+' (dato de referencia, no un objetivo energético automático).';
 }else $('basicMacroEnergy').textContent='Objetivos opcionales, editables. Los datos no registrados no se consideran cero.';
}
window.refreshBasicMacros=drawMacros;
$('basicTargets').onclick=async()=>{
 const t=targets();
 const f=await showModal({title:'Mis objetivos de macros',message:'Introduce únicamente objetivos diarios ya acordados con un profesional. Puedes dejarlos en blanco. No se modifican tus calorías ni se aplican recortes.',fields:macros.map(([key,label])=>({key,label:label+' (g/día)',type:'number',inputmode:'decimal',value:valid(t[key],10000)?String(t[key]):''})),confirmText:'GUARDAR'});
 if(!f)return;
 const out=Object.fromEntries(macros.map(([k])=>[k,number(f[k],10000)]));
 if(Object.values(out).some(v=>Number.isNaN(v)||v===0)){await showModal({title:'Revisa los objetivos',message:'Usa cantidades positivas o deja el campo vacío.',hideCancel:true});return;}
 state.basicMacros=out;saveData(state);drawMacros();
};
$('basicClearTargets').onclick=()=>{delete state.basicMacros;saveData(state);drawMacros();};
const mealSelect=$('basicMeal');
for(const [i,m] of meals.entries())mealSelect.add(new Option(m[0]+' · '+m[1],String(i)));
function drawMeal(){const m=meals[Number(mealSelect.value)||0];$('basicIngredients').textContent=m[2]+'. Ajusta las raciones a tu pauta individual.';}
mealSelect.onchange=drawMeal;drawMeal();
$('basicLogMeal').onclick=async()=>{
 const [slot,name,ingredients]=meals[Number(mealSelect.value)||0];
 const f=await showModal({title:name,message:'Registra tu ración real. Usa la etiqueta o los datos calculados por tu profesional. Puedes omitir datos que no conozcas.',fields:[
  {key:'name',label:'Comida y cantidades',value:name+' ('+ingredients+')'},
  {key:'kcal',label:'Energía de tu ración (kcal)',type:'number',inputmode:'decimal'},
  ...macros.map(([key,label])=>({key,label:label+' (g)',type:'number',inputmode:'decimal'}))
 ],confirmText:'CONTINUAR'});
 if(!f||!f.name.trim())return;
 const kcal=number(f.kcal,100000),values=Object.fromEntries(macros.map(([k])=>[k,number(f[k],10000)]));
 if(Number.isNaN(kcal)||Object.values(values).some(Number.isNaN)){
  await showModal({title:'Revisa los valores',message:'Introduce números válidos no negativos o deja los campos vacíos.',hideCancel:true});return;
 }
 const item={name:f.name.trim().slice(0,240),kcal,nutritionSource:{type:'basic'},macros:Object.values(values).some(v=>v!==null)?values:null};
 const choice=await showModal({title:'Guardar comida BASIC',message:'Solo se registrarán las cantidades y nutrientes que hayas introducido.',list:[
 {label:'Registrar en '+slot,value:'log'},{label:'Guardar como pack reutilizable',value:'pack'},{label:'Registrar y guardar como pack',value:'both'}
 ]});
 if(!choice)return;
 if(choice==='pack'||choice==='both'){state.mealPacks.push({id:id(),name:'BASIC · '+name,items:[item]});saveData(state);renderPacks();}
 if(choice==='log'||choice==='both')pushMealEntries(slot,[item]);
 $('basicMealStatus').textContent=choice==='pack'?'Pack guardado.':choice==='both'?'Comida registrada y pack guardado.':'Comida registrada.';
};
drawMacros();
})();
