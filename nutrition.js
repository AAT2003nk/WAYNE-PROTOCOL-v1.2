/* Nutrition Lab: planificador reutilizable y cálculo de raciones.
   Las propuestas son ideas de platos, no prescripciones calóricas. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
const fields=[['kcal','Energía','kcal'],['protein','Proteína','g'],['carbs','Hidratos','g'],['fat','Grasas','g'],['sugar','Azúcares','g'],['saturated','Grasas saturadas','g'],['fiber','Fibra','g'],['salt','Sal','g']];
const units={g:'100 g',ml:'100 ml',portion:'ración'};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const valid=(n)=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
const fmt=n=>n==null?'—':Number(n.toFixed(2)).toLocaleString('es-ES',{maximumFractionDigits:2});
const round=n=>Math.round((n+Number.EPSILON)*1000)/1000;
const decimal=(raw,max)=>{if(raw==null||String(raw).trim()==='')return null;const t=String(raw).trim().replace(',','.');if(!/^\d+(?:\.\d+)?$/.test(t))return NaN;const n=Number(t);return valid(n)&&n<=max?n:NaN;};
const labelLimit=(key,unit)=>key==='kcal'?100000:unit==='g'?100:10000;
function parseLabel(raw,unit){
 if(!Object.hasOwn(units,unit)||typeof raw?.name!=='string'||!raw.name.trim())return null;
 const values=Object.fromEntries(fields.map(([k])=>[k,decimal(raw[k],labelLimit(k,unit))]));
 if(Object.values(values).some(Number.isNaN)||!Object.values(values).some(v=>v!==null))return null;
 if(valid(values.sugar)&&valid(values.carbs)&&values.sugar>values.carbs+.1)return null;
 if(valid(values.saturated)&&valid(values.fat)&&values.saturated>values.fat+.1)return null;
 return {id:uid(),name:raw.name.trim().slice(0,120),unit,values,servingText:unit==='portion'?String(raw.servingText||'').trim().slice(0,80):''};
}
function scaleLabel(label,qty){
 if(!valid(qty)||qty<=0||qty>100000||!Object.hasOwn(units,label?.unit)||!label.values)return null;
 const factor=label.unit==='portion'?qty:qty/100,values=Object.fromEntries(fields.map(([k])=>[k,valid(label.values[k])?round(label.values[k]*factor):null]));
 if(Object.values(values).some(v=>v!==null&&(!valid(v)||v>100000)))return null;
 const {kcal,...macros}=values;
 return {name:label.name+' · '+fmt(qty)+' '+(label.unit==='portion'?'ración(es)':label.unit),kcal,macros:Object.values(macros).some(v=>v!==null)?macros:null,
  nutritionSource:{type:'label',unit:label.unit,quantity:qty,servingText:label.servingText||'',reference:{...label.values}}};
}
const labels=()=>Array.isArray(state.foodLabels)?state.foodLabels.filter(x=>x&&typeof x.name==='string'&&typeof x.id==='string'&&Object.hasOwn(units,x.unit)&&x.values&&typeof x.values==='object'):[];
const error=async(msg)=>showModal({title:'Revisa los datos',message:msg,hideCancel:true});
const formFields=(values={})=>fields.map(([k,l,u])=>({key:k,label:l+' ('+u+')',type:'text',inputmode:'decimal',value:valid(values[k])?String(values[k]):'',placeholder:'Opcional'}));
async function newLabel(){
 const unit=await showModal({title:'Base de la etiqueta',message:'Elige la columna original del envase. No conviertas gramos a mililitros.',list:[
  {label:'Por 100 g',value:'g'},{label:'Por 100 ml',value:'ml'},{label:'Por ración indicada',value:'portion'}]});
 if(!Object.hasOwn(units,unit))return null;
 const raw=await showModal({title:'Datos por '+units[unit],message:'Copia lo que aparece en el envase. Azúcares y saturadas ya forman parte de hidratos y grasas; no los sumes dos veces. Deja en blanco lo desconocido.',fields:[{key:'name',label:'Alimento / marca',placeholder:'Nombre del producto'},...(unit==='portion'?[{key:'servingText',label:'Tamaño de ración en el envase',placeholder:'Ej. 30 g, 1 unidad'}]:[]),...formFields()],confirmText:'CONTINUAR'});
 if(!raw)return null;
 const label=parseLabel(raw,unit);
 if(!label){await error('Introduce un nombre y al menos un valor válido. Los azúcares no pueden superar los hidratos ni las saturadas las grasas.');return null;}
 return label;
}
function saveLabel(label){
 const all=labels();if(all.some(x=>x.id===label.id))return;
 state.foodLabels=[...all,label];saveData(state);refreshLabels();
}
async function chooseSaved(title,exclude){
 const all=labels().filter(x=>x.id!==exclude);
 if(!all.length)return null;
 const id=await showModal({title,list:all.map(l=>({label:l.name,detail:'por '+units[l.unit]+(l.servingText?' · '+l.servingText:''),value:l.id}))});
 return all.find(l=>l.id===id)||null;
}
async function readQuantity(label,slot){
 const raw=await showModal({title:label.name,message:'Base: '+units[label.unit]+(label.servingText?' ('+label.servingText+')':'')+'. Introduce la cantidad realmente consumida. '+(label.unit==='portion'?'Puedes usar fracciones de la ración declarada.':'Usa la misma unidad que en el envase.'),fields:[{key:'amount',label:label.unit==='portion'?'Número de raciones':'Cantidad ('+label.unit+')',inputmode:'decimal',placeholder:label.unit==='portion'?'Ej. 0,5':'Ej. 125'}],confirmText:'CALCULAR'});
 if(!raw)return;
 const qty=decimal(raw.amount,100000),item=scaleLabel(label,qty);
 if(!item){await error('Introduce una cantidad positiva y realista con la unidad elegida.');return;}
 const summary=fields.map(([k,l,u])=>{const v=k==='kcal'?item.kcal:item.macros?.[k];return l+': '+(v==null?'sin datos':fmt(v)+' '+u);}).join('\n');
 const already=labels().some(x=>x.id===label.id);
 const options=[{label:'Registrar en '+slot,value:'log'}];
 if(!already)options.push({label:'Registrar y guardar etiqueta',value:'both'},{label:'Guardar etiqueta sin registrar',value:'save'});
 const result=await showModal({title:'Tu ración · '+fmt(qty)+' '+(label.unit==='portion'?'raciones':label.unit),message:summary,list:options});
 if(!result)return;
 if(result==='save'||result==='both')saveLabel(label);
 if(result==='log'||result==='both')pushMealEntries(slot,[item]);
}
async function slotChoice(){
 return showModal({title:'¿Dónde registrarlo?',list:MEAL_SLOTS.map(s=>({label:s,value:s}))});
}
window.openLabelEntry=async(slot)=>{
 const all=labels();
 const mode=all.length?await showModal({title:'Registrar por etiqueta',list:[{label:'Nueva etiqueta',value:'new'},{label:'Usar etiqueta guardada',value:'saved'}]}):'new';
 if(!mode)return;
 const label=mode==='saved'?await chooseSaved('Tus etiquetas'):await newLabel();
 if(label)await readQuantity(label,slot);
};
function refreshLabels(){
 if(!$('labSavedCount'))return;
 const count=labels().length;
 $('labSavedCount').textContent=count?count+' etiquetas guardadas':'Sin etiquetas guardadas';
 $('labSaved').disabled=!count;$('labCompare').disabled=count<2;$('labDelete').disabled=!count;
}
$('labNew').onclick=async()=>{
 const label=await newLabel();if(!label)return;
 const choice=await showModal({title:'Etiqueta lista',list:[{label:'Guardar para usar más tarde',value:'save'},{label:'Calcular mi ración y registrar',value:'log'}]});
 if(choice==='save')saveLabel(label);
 else if(choice==='log'){const slot=await slotChoice();if(MEAL_SLOTS.includes(slot))await readQuantity(label,slot);}
};
$('labSaved').onclick=async()=>{const l=await chooseSaved('Tus etiquetas');if(!l)return;const slot=await slotChoice();if(MEAL_SLOTS.includes(slot))await readQuantity(l,slot);};
$('labDelete').onclick=async()=>{
 const l=await chooseSaved('Eliminar etiqueta');if(!l)return;
 if(await showModal({title:'Eliminar etiqueta',message:'¿Eliminar '+l.name+' de tus etiquetas? Los registros ya realizados se conservan.',confirmText:'ELIMINAR',danger:true})){
  state.foodLabels=labels().filter(x=>x.id!==l.id);saveData(state);refreshLabels();
 }
};
function compareLabels(a,b){
 if(!a||!b||a.unit!==b.unit||a.unit==='portion')return null;
 return fields.map(([k,l,u])=>({name:l,unit:u,a:valid(a.values[k])?a.values[k]:null,b:valid(b.values[k])?b.values[k]:null}));
}
$('labCompare').onclick=async()=>{
 const a=await chooseSaved('Primer producto');if(!a)return;
 const b=await chooseSaved('Segundo producto',a.id);if(!b)return;
 const comparison=compareLabels(a,b),box=$('labCompareResult');box.replaceChildren();
 if(!comparison){box.append(el('p','hint','Solo se comparan bases equivalentes por 100 g o por 100 ml. Revisa las etiquetas.'));return;}
 const table=el('table','lab-table'),caption=el('caption','', 'Comparación por '+units[a.unit]);table.append(caption);
 const head=el('thead'),hr=el('tr');
 for(const t of ['Nutriente',a.name,b.name])hr.append(el('th','',t));head.append(hr);table.append(head);
 const tbody=el('tbody');for(const r of comparison){
  const tr=el('tr'),th=el('th','',r.name);th.scope='row';tr.append(th,el('td','',r.a===null?'—':fmt(r.a)+' '+r.unit),el('td','',r.b===null?'—':fmt(r.b)+' '+r.unit));tbody.append(tr);
 }table.append(tbody);box.append(table,el('p','hint','Compara alimentos similares y revisa sus ingredientes; no hay una puntuación universal de salud.'));
};

// Semana tipo editable. No se registra una comida por planificarla.
const dayNames=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const slots=[['DESAYUNO','Desayuno'],['ALMUERZO','Comida'],['SNACKS','Merienda / tentempié'],['CENA','Cena']];
const breakfast='Café con leche y tostadas integrales con un acompañamiento al gusto';
const snack='Fruta y sándwich integral';
const lunches=['Pollo a la caprese con ensalada','Alubias con verduras','Merluza y calabacín a la plancha','Pasta de lenteja roja con tomate y carne','Pescado a la plancha con patata','Pollo asado con guarnición','Comida a elegir'];
const dinners=['Revuelto con champiñones y palitos de cangrejo','Verduras hervidas con lomo a la plancha','Fajita de pollo, guacamole y tomate','Ensalada completa','Revuelto de champiñones y huevo','Pizza de calabacín','Verduras y merluza a la plancha'];
const currentDay=()=> (new Date().getDay()+6)%7;
let selectedDay=currentDay(),lastDay=todayKey(),lastState=state;
const hasPlan=()=>Array.isArray(state.nutritionWeek)&&state.nutritionWeek.length===7;
const plan=()=>hasPlan()?state.nutritionWeek:Array.from({length:7},()=>({}));
const select=$('weekDay');dayNames.forEach((name,i)=>select.add(new Option(name,String(i))));
select.value=String(selectedDay);
function drawWeek(){
 if(lastDay!==todayKey()||lastState!==state){selectedDay=currentDay();select.value=String(selectedDay);lastDay=todayKey();lastState=state;}
 const rows=$('weekMeals');rows.replaceChildren();
 const day=plan()[selectedDay]||{};
 $('weekDateNote').textContent=dayNames[selectedDay]+(selectedDay===currentDay()?' · Hoy':' · Semana tipo');
 for(const [key,label] of slots){
  const meal=typeof day[key]==='string'?day[key]:'';
  const row=el('div','week-meal-row'),text=el('div','week-meal-copy');
  text.append(el('small','basic-note',label),el('strong','',meal||'Sin planificar'));
  const actions=el('div','week-meal-actions');
  const edit=el('button','btn-ghost','Editar');edit.type='button';edit.setAttribute('aria-label','Editar '+label);edit.onclick=async()=>{
   const value=await showModal({title:dayNames[selectedDay]+' · '+label,fields:[{key:'meal',label:'Comida o idea (vacío para quitar)',value:meal}],confirmText:'GUARDAR',cancelText:'CANCELAR'});
   if(value==null)return;
   const newPlan=plan().map(x=>({...x}));newPlan[selectedDay][key]=String(value.meal??'').trim().slice(0,180);
   state.nutritionWeek=newPlan;saveData(state);drawWeek();
  };actions.append(edit);
  if(meal&&selectedDay===currentDay()){
   const log=el('button','btn-ghost','Registrar');log.type='button';log.setAttribute('aria-label','Registrar '+label+' de hoy');log.onclick=async()=>{await addMealEntryManual(key,meal);};actions.append(log);
  }
  row.append(text,actions);rows.append(row);
 }
}
select.onchange=()=>{selectedDay=Number(select.value);drawWeek();};
$('weekToday').onclick=()=>{selectedDay=currentDay();select.value=String(selectedDay);drawWeek();};
$('weekLoad').onclick=async()=>{
 const ok=await showModal({title:'Cargar semana de ejemplo',message:'Sustituye solamente las ideas del planificador semanal por una selección flexible de comidas. No cambia tus objetivos ni añade registros al diario.',confirmText:'CARGAR'});
 if(!ok)return;
 state.nutritionWeek=lunches.map((l,i)=>({DESAYUNO:breakfast,ALMUERZO:l,CENA:dinners[i],SNACKS:snack}));saveData(state);drawWeek();
};
$('weekClear').onclick=async()=>{
 if(!hasPlan())return;
 if(await showModal({title:'Vaciar semana',message:'Se eliminará el plan de comidas, pero se conservará el diario y tus packs.',confirmText:'VACIAR',danger:true})){
  delete state.nutritionWeek;saveData(state);drawWeek();
 }
};
function extraSummary(){
 const entries=MEAL_SLOTS.flatMap(s=>today.mealLog?.[s]||[]);
 const box=$('labDaily');box.replaceChildren();
 for(const [k,l] of fields.slice(4)){
  const known=entries.filter(e=>valid(e?.macros?.[k]));
  const row=el('div','lab-total');row.append(el('span','',l),el('strong','',known.length?fmt(known.reduce((sum,e)=>sum+e.macros[k],0))+' g':'—'));
  if(entries.length>known.length)row.append(el('small','basic-note',known.length+' / '+entries.length+' registros con datos'));
  box.append(row);
 }
}
window.refreshNutritionLab=()=>{refreshLabels();drawWeek();extraSummary();};
window.nutritionLab={parseLabel,scaleLabel,compareLabels}; // funciones puras para validación automatizada.
window.refreshNutritionLab();
})();
