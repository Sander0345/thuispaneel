export const rooms=[
 {key:'woon',name:'Woonkamer',icon:'sofa',desc:'4 spots en tv-verlichting',lights:['w1','w2','w3','w4','strip','play1','play2'],color:'blue'},
 {key:'gang',name:'Gang',icon:'door',desc:'1 lamp',lights:['gang'],color:'sand'},
 {key:'bad',name:'Badkamer',icon:'bath',desc:'2 spots',lights:['b1','b2'],color:'aqua'},
 {key:'slaap',name:'Slaapkamer',icon:'bed',desc:'2 spots en 1 lamp',lights:['s1','s2','slamp'],color:'lilac'}
];
export const spots=rooms[0].lights.slice(0,4), tvLights=rooms[0].lights.slice(4), all=rooms.flatMap(r=>r.lights), welcome=[...rooms[1].lights,...rooms[0].lights];
export const fields=[
 ...rooms.flatMap(r=>r.lights.map((key,i)=>({key,section:r.name,domain:'light',label:({strip:'Ledstrip achter de tv, 55 inch',play1:'Hue Play links',play2:'Hue Play rechts',gang:'Ganglamp',slamp:'Slaapkamerlamp'})[key]||('Spot '+(i+1))}))),
 ...[['lg','Woonkamer','LG tv','media_player'],['samsung','Slaapkamer','Samsung tv','media_player'],['apple','Slaapkamer','Apple TV','media_player'],['fan','Slaapkamer','Plafondventilator','fan'],['nest','Slaapkamer','Google Nest Hub','media_player'],['lux','Slaapkamer','Lichtsensor slaapkamer','sensor'],['sync','Hue Sync','Beeldsynchronisatie','switch'],['area','Hue Sync','Entertainmentruimte','select'],['tvarea','Hue Sync','Ruimte met alleen tv-verlichting','option'],['allarea','Hue Sync','Ruimte met alle woonkamerspots','option'],['calendar','Agenda','Agenda','calendar']].map(([key,section,label,domain])=>({key,section,label,domain}))
];
export const helper=k=>'input_text.tp_'+k;
export const valid=s=>s!=null&&!['unknown','unavailable',''].includes(s);
export const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const demoState=()=>({on:Object.fromEntries(all.map(k=>[k,['w1','w2','w3','w4','gang'].includes(k)])),levels:{},devices:{lg:false,samsung:false,apple:false,fan:false},sync:'off',time:'07:30',enabled:false,repeat:'Dagelijks',duration:20});
export const active=(state)=>valid(state)&&!['off','standby','idle_off'].includes(state);
export function parts(now=new Date(),tz='Europe/Amsterdam'){
 const p=Object.fromEntries(new Intl.DateTimeFormat('sv-SE',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,x.value]));
 return {date:p.year+'-'+p.month+'-'+p.day,time:p.hour+':'+p.minute,minutes:Number(p.hour)*60+Number(p.minute)+Number(p.second)/60};
}
export function fits(day,repeat){return repeat==='Werkdagen'?day>=1&&day<=5:repeat==='Weekend'?day===0||day===6:true}
export function wakePhase(now,alarm,tz='Europe/Amsterdam'){
 if(!alarm.enabled||!/^\d\d:\d\d$/.test(alarm.time))return null;
 const p=parts(now,tz), [h,m]=alarm.time.split(':').map(Number), cur=new Date(p.date+'T12:00:00Z');
 for(const offset of [0,1]){
 const date=new Date(cur.getTime()+offset*86400000), day=date.toISOString().slice(0,10),left=offset*1440+h*60+m-p.minutes;
 if(fits(date.getUTCDay(),alarm.repeat)&&left<=alarm.duration&&left> -5&&alarm.dismissed!==day)return {progress:Math.min(1,Math.max(0,1-left/alarm.duration)),ring:left<=0,date:day};
 }return null;
}
export function weatherLabel(c){return c===0?'Helder':c===1?'Licht bewolkt':c===2?'Halfbewolkt':c===3?'Bewolkt':[45,48].includes(c)?'Mist':c>=95?'Onweer':(c>=71&&c<=77)||[85,86].includes(c)?'Sneeuw':(c>=51&&c<=57)?'Motregen':c>=61&&c<=82?'Regen':'Wisselend'}
export const weatherURL='https://api.open-meteo.com/v1/forecast?latitude=51.96&longitude=5.23&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=Europe%2FAmsterdam&forecast_days=5';
export function parseWeather(v){
 const c=v.current,d=v.daily;if(!Number.isFinite(c?.temperature_2m)||!Number.isFinite(c.weather_code)||!d?.time?.length||!d.time.every((_,i)=>[d.temperature_2m_min?.[i],d.temperature_2m_max?.[i],d.weather_code?.[i]].every(Number.isFinite)))throw Error('Geen meetgegevens');
 return {temp:Math.round(c.temperature_2m),label:weatherLabel(c.weather_code),code:c.weather_code,isDay:c.is_day===1,seen:Date.now(),time:c.time,hours:(v.hourly?.time||[]).map((time,i)=>({time,temp:v.hourly.temperature_2m?.[i],code:v.hourly.weather_code?.[i],day:v.hourly.is_day?.[i]===1})).filter(h=>Number.isFinite(h.temp)&&Number.isFinite(h.code)),days:d.time.map((date,i)=>({date,min:Math.round(d.temperature_2m_min[i]),max:Math.round(d.temperature_2m_max[i]),rain:d.precipitation_probability_max?.[i],code:d.weather_code[i],label:weatherLabel(d.weather_code[i])}))};
}
export function eventRows(list){
 const when=x=>x?.dateTime||x?.date||x;
 return list.map(e=>({title:String(e.summary||'Afspraak'),start:when(e.start),end:when(e.end)})).filter(e=>typeof e.start==='string'&&typeof e.end==='string').sort((a,b)=>a.start.localeCompare(b.start));
}
