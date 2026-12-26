/* Nutrition Protocol: estimation of resting energy; never an intake prescription.
   Sources and design limits: NUTRITION.md. Pure functions; no network or tracking. */
(() => {
  'use strict';
  const levels=Object.freeze({
    'seated':Object.freeze([1.4,1.6]),
    'mixed':Object.freeze([1.6,1.8]),
    'active':Object.freeze([1.8,2.0])
  });
  const activityKeys=['seated','mixed','active','very-active'];
  const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
  const round100=n=>Math.round(n/100)*100;
  const noEstimate=(reason)=>({status:'review',reason,resting:null,maintenance:null});
  function assess(p){
    if(!p||!finite(p.age,13,100)||!Number.isInteger(p.age)||!finite(p.weight,30,300)||!finite(p.height,120,230)){
      return {status:'missing',reason:'Completa edad, peso y altura para revisar la referencia.',resting:null,maintenance:null};
    }
    if(p.age<19||p.age>78)return noEstimate('La fórmula se limita aquí a la edad de la muestra original. Consulta una pauta profesional.');
    if(p.energyContext!=='standard')return noEstimate('Sin una confirmación básica del contexto, es preferible una valoración profesional.');
    const bmi=p.weight/(p.height/100)**2;
    // Conservative product decision: do not extrapolate daily expenditure in profiles
    // with clinical complexity. This is not a diagnosis or a claim that BMI measures health.
    if(bmi<18.5||bmi>=30)return noEstimate('La estimación diaria es poco fiable en este perfil. Una valoración individual y, si procede, calorimetría indirecta son más adecuadas.');
    if(!['m','f'].includes(p.sex))return {status:'missing',reason:'Selecciona el dato fisiológico de la fórmula si deseas estimar el gasto en reposo.',resting:null,maintenance:null};
    if(p.activity==='very-active')return noEstimate('Una carga física muy elevada requiere valorar la disponibilidad energética y la recuperación de forma individual.');
    if(!Object.hasOwn(levels,p.activity))return {status:'missing',reason:'Indica la actividad habitual de todo el día, no solo el gimnasio.',resting:null,maintenance:null};
    const raw=10*p.weight+6.25*p.height-5*p.age+(p.sex==='m'?5:-161);
    if(!Number.isFinite(raw)||raw<=0)return noEstimate('Fuera del ámbito de esta referencia.');
    const [low,high]=levels[p.activity];
    return {status:'estimate',resting:round100(raw),maintenance:[Math.floor(raw*low/100)*100,Math.ceil(raw*high/100)*100],
      reason:'Mifflin–St Jeor + escenarios de actividad. Intervalo ilustrativo, no intervalo clínico, ni límite de ingesta. El gasto real puede quedar fuera.'};
  }
  function migrate(data){
    const p=data?.profile;
    if(!p||typeof p!=='object')return;
    if(finite(p.kcalGoal,1,100000))p.previousEstimate=p.kcalGoal;
    // Keep old values in the backup, but never reactivate prior calculated calorie prescriptions.
    p.kcalGoal=null;p.kcalGoalLabel=null;p.confirmed=false;
    if(!activityKeys.includes(p.activity))p.activity='';
    if(!['m','f'].includes(p.sex))p.sex='';
    if(!['standard','review'].includes(p.energyContext))p.energyContext='';
  }
  const slots=['DESAYUNO','ALMUERZO','CENA','SNACKS'];
  function records(day){
    return slots.flatMap(k=>Array.isArray(day?.mealLog?.[k])?day.mealLog[k].filter(x=>x&&typeof x==='object'):[]);
  }
  function coverage(day){
    const entries=records(day),known=entries.filter(e=>finite(e.kcal,0,100000));
    return {entries:entries.length,known:known.length,total:known.length?Math.round(known.reduce((sum,e)=>sum+e.kcal,0)*100)/100:null};
  }
  function recent(data,keys){
    const days=keys.map(key=>coverage(data?.days?.[key]));
    return {days:days.filter(d=>d.entries).length,entries:days.reduce((a,d)=>a+d.entries,0),known:days.reduce((a,d)=>a+d.known,0)};
  }
  function weightTrend(history,keys){
    const values=new Map();
    for(const e of (Array.isArray(history)?history:[]))if(e&&keys.includes(e.date)&&finite(e.weight,30,300))values.set(e.date,e.weight);
    const get=ks=>ks.filter(k=>values.has(k)).map(k=>values.get(k)).sort((a,b)=>a-b);
    const median=arr=>arr.length%2?arr[Math.floor(arr.length/2)]:(arr[arr.length/2-1]+arr[arr.length/2])/2;
    const previous=get(keys.slice(0,7)),current=get(keys.slice(7));
    return {previousCount:previous.length,currentCount:current.length,difference:previous.length>=2&&current.length>=2?Math.round((median(current)-median(previous))*10)/10:null};
  }
  window.wayneEnergy=Object.freeze({assess,migrate,coverage,recent,weightTrend,activityKeys:Object.freeze(activityKeys)});
})();
