// Figuras originales. Cabeza, postura y zona de esfuerzo en coordenadas 100 x 100.
const moves = [
 ['Sentadilla|Sentadillas|Squat|Squats|Sentadilla con barra','Cuádriceps y glúteos','Flexiona las rodillas y la cadera. Empuja el suelo para volver.',52,17,'M49 29L29 59 67 60 60 89H73M49 29L73 36H89','M29 59L67 60'],
 ['Flexión|Flexiones|Flexiones de brazos|Push up|Push ups|Pushups','Pectoral y tríceps','Baja el pecho y empuja manteniendo el tronco alineado.',85,50,'M7 86L38 68 72 52 62 68 72 86H82M7 86H15','M51 62L72 52 62 68'],
 ['Dominada|Dominadas|Pull up|Pull ups|Pullups','Dorsales y bíceps','Tira de los codos hacia abajo y desciende con control.',50,21,'M12 9H88M24 9L17 37 39 34H61L83 37 76 9M50 34V62L41 90M50 62L59 90','M39 34L50 53 61 34M17 37L39 34M61 34L83 37'],
 ['Plancha|Plancha abdominal|Plancha (seg)|Plank','Abdominales y hombros','Apoya los antebrazos y mantén la cadera alineada.',84,60,'M6 88L38 74 71 61 70 88H93','M34 76L57 67'],
 ['Zancada|Zancadas|Lunges|Lunge','Glúteos y cuádriceps','Desciende con el tronco estable. Vuelve y cambia de pierna.',44,16,'M44 28V58H76V89H87M44 58L24 86 5 78M44 29L56 45 44 51','M24 86L44 58H76'],
 ['Peso muerto|Deadlift|Peso muerto con barra','Glúteos e isquiotibiales','Acerca la carga al cuerpo y extiende la cadera.',69,22,'M60 32L24 55 54 68 49 90H65M60 32L62 76M53 76H71','M35 48L24 55 54 68'],
 ['Press de banca|Press banca|Bench press','Pectoral y tríceps','Con los pies apoyados, empuja la barra sobre el pecho.',18,58,'M6 71H67M31 59H69L88 68 85 91H94M35 59V19M15 19H55','M53 59H35V40'],
 ['Elevaciones laterales|Laterales|Elevación lateral|Lateral raises','Deltoides laterales','Eleva los brazos hacia los lados con los codos ligeramente flexionados.',50,17,'M7 36L29 30H71L93 36M50 30V62L35 91M50 62L65 91','M24 31L38 30M62 30L76 31'],
 ['Curl de bíceps|Curl bíceps|Curl de biceps con mancuernas|Biceps curl','Bíceps','Mantén el codo cerca del torso al flexionar el brazo.',42,15,'M42 28V62L37 91M42 62L52 91M42 28L48 55 70 36M65 31L75 41','M42 28L48 55'],
 ['Press militar|Shoulder press|Overhead press','Deltoides y tríceps','Empuja la carga hacia arriba y baja de forma controlada.',50,28,'M20 8H80M29 8L31 34 50 40 69 34 71 8M50 40V65L38 91M50 65L62 91','M31 34L50 40 69 34'],
 ['Remo con barra|Barbell row','Dorsales y espalda media','Inclina el torso desde la cadera y lleva la barra hacia el abdomen.',73,32,'M61 37L24 54 49 66 44 89H58M61 37L32 32 50 57M44 57H56','M61 37L38 47'],
 ['Puente de glúteos|Glute bridge|Puente','Glúteos','Eleva la pelvis con los pies apoyados y vuelve despacio.',13,80,'M25 81L49 61 73 43 84 85H95M25 81H51','M39 70L56 56'],
 ['Elevación de gemelos|Gemelos|Calf raises','Gemelos','Eleva los talones y vuelve lentamente al apoyo.',49,14,'M49 26V56L45 80 61 90M49 28L64 47 81 47','M49 59L45 78']
];
function normalizeMove(s){
 return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
function localMove(name){return moves.find(m=>m[0].split('|').some(a=>normalizeMove(a)===normalizeMove(name)));}
function sketch(m){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','motion');svg.setAttribute('viewBox','0 0 100 100');
 svg.setAttribute('role','img');svg.setAttribute('aria-label',m[0].split('|')[0]+' · '+m[1]);
 svg.innerHTML=`<g fill="none" stroke="var(--text)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 94H93" opacity=".23" stroke-width="2"/><circle cx="${m[3]}" cy="${m[4]}" r="7" fill="var(--text)" stroke-width="1"/><path d="${m[5]}"/><path stroke="currentColor" stroke-width="8" d="${m[6]}"/></g>`;
 return svg;
}
const libraryMenu=document.getElementById('browseMove');
libraryMenu.add(new Option('Selecciona un ejercicio',''));
moves.forEach((m,i)=>libraryMenu.add(new Option(m[0].split('|')[0],i)));
libraryMenu.onchange=()=>{
 const preview=document.getElementById('browsePreview');
 preview.replaceChildren();
 const m=moves[libraryMenu.value];
 if(m)preview.append(sketch(m),document.createTextNode(m[1]+'. '+m[2]));
};
const remoteMoves=new Map();
async function lookupMove(name,signal){
 const key=normalizeMove(name);
 if(!key)return;
 if(remoteMoves.has(key))return remoteMoves.get(key);
 const get=async path=>{
   const r=await fetch('https://wger.de/api/v2/'+path,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!r.ok)throw Error('wger');
   return r.json();
 };
 for(const language of ['es','en']){
   const data=await get('exercise/search/?language='+language+'&format=json&term='+encodeURIComponent(name));
   const hit=data.suggestions?.find(x=>normalizeMove(x.value)===key);
   const id=Number(hit?.data?.base_id??hit?.data?.id);
   if(!Number.isSafeInteger(id)||id<1)continue;
   const info=await get('exerciseinfo/'+id+'/?format=json');
   if(!info.translations?.some(t=>normalizeMove(t.name)===key||t.aliases?.some(a=>normalizeMove(a.alias)===key)))continue;
   let photo;
   const candidate=info.images?.find(i=>Number(i.license?.id??i.license)===3&&/^https:\/\/wger\.de\//.test(i.image));
   if(candidate){
     try{
       const licence=await get('license/3/?format=json');
       if(/creativecommons\.org\/publicdomain\/zero\//i.test(licence.url)||/CC0/i.test(licence.short_name))photo=candidate;
     }catch{ /* La ficha y los músculos siguen disponibles sin foto. */ }
   }
   const result={id,name:hit.value,photo,muscles:info.muscles?.map(m=>m.name).filter(Boolean).join(', ')};
   remoteMoves.set(key,result);return result;
 }
}
let activeLookup;
async function showMove(name){
 const el=id=>document.getElementById(id);
 activeLookup?.abort();
 const request=activeLookup=new AbortController();
 const panel=el('exerciseGuideContent'),image=el('exerciseGuideImg'),link=el('exerciseGuideLink');
 const loading=el('exerciseGuideLoading'),empty=el('exerciseGuideEmpty');
 panel.querySelector('.motion')?.remove();
 image.hidden=link.hidden=loading.hidden=empty.hidden=panel.hidden=true;
 image.removeAttribute('src');el('catalog').open=false;
 libraryMenu.value='';libraryMenu.onchange();
 const m=localMove(name);
 if(m){
   panel.prepend(sketch(m));panel.hidden=false;
   el('exerciseGuideName').textContent=m[1];el('exerciseGuideDesc').textContent=m[2];return;
 }
 const basic=window.basicGuide?.(name);
 if(basic){
   panel.hidden=false;
   el('exerciseGuideName').textContent=basic.muscles;
   el('exerciseGuideDesc').textContent=basic.cue;
   return;
 }
 loading.hidden=false;
 const timer=setTimeout(()=>request.abort(),5500);
 try{
   const match=await lookupMove(name,request.signal);
   if(request!==activeLookup||sessionExerciseIndex===null||!match)return;
   panel.hidden=false;
   el('exerciseGuideName').textContent=match.name;
   el('exerciseGuideDesc').textContent=match.muscles?'Músculos · '+match.muscles:'Consulta la ficha para ver el movimiento.';
   link.hidden=false;link.href='https://wger.de/en/exercise/'+match.id+'/view/';
   link.textContent='Ficha de wger ';
   if(match.photo){
     image.onerror=()=>{image.hidden=true;};
     image.alt=match.name;image.referrerPolicy='no-referrer';image.hidden=false;image.src=match.photo.image;
     link.textContent='wger · CC0 · '+(match.photo.license_author||'Ver fuente')+' ';
   }
 }catch{}finally{
   clearTimeout(timer);
   if(request===activeLookup){loading.hidden=true;empty.hidden=!panel.hidden;}
 }
}
