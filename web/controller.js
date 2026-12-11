import {all,spots,tvLights,demoState,helper,valid,active,fields,welcome,eventRows} from './model.js?v=2.2';
const store='thuispaneel-demo-v1';
export function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
export function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
export class Controller{
 constructor(demo=false){this.demo=demo;this.mem=Object.assign(demoState(),demo?read(store):{});}
 save(){if(this.demo)write(store,this.mem)}
 get states(){return this.hass?.states||{}}
 get online(){return !!this.hass&&this.hass.connected!==false&&this.hass.connection?.connected!==false}
 get timezone(){return this.demo?'Europe/Amsterdam':this.hass?.config?.time_zone||'Europe/Amsterdam'}
 val(id){return this.states[id]?.state}
 map(key){let s=this.val(helper(key));return valid(s)?s:''}
 available(k){return this.demo||this.online&&valid(this.val(this.map(k)))}
 state(k){return this.demo?(this.mem.on[k]??this.mem.devices[k]??false)?'on':'off':this.val(this.map(k))}
 lightSummary(keys){const known=keys.filter(k=>this.available(k));return {count:keys.filter(k=>this.available(k)&&this.state(k)==='on').length,total:keys.length,ready:known.length===keys.length}}
 get mode(){if(this.demo)return this.mem.sync;if(!this.available('sync'))return 'missing';if(this.state('sync')!=='on')return 'off';const cur=this.state('area');return cur===this.map('tvarea')?'tv':cur===this.map('allarea')?'all':'other'}
 get alarm(){if(this.demo)return this.mem;return {time:(this.val('input_datetime.tp_wekker')||'').slice(0,5),enabled:this.val('input_boolean.tp_wekker_actief')==='on',repeat:this.val('input_select.tp_herhaling'),duration:Number(this.val('input_select.tp_lichtduur'))||20,dismissed:this.val('input_text.tp_gestopt')}}
 get alarmReady(){return this.demo||this.online&&['input_datetime.tp_wekker','input_boolean.tp_wekker_actief','input_select.tp_herhaling','input_select.tp_lichtduur','script.tp_bewaar_wekker'].every(id=>valid(this.val(id)))}
 async call(domain,service,data={}){if(!this.online)throw Error('Geen verbinding met Home Assistant.');return this.hass.callService(domain,service,data)}
 require(keys){if(!keys.every(k=>this.available(k)))throw Error('Koppel eerst alle apparaten voor deze bediening. Controleer ook of ze bereikbaar zijn.')}
 async lights(keys,on,level){
 this.require(keys);if((['all','other'].includes(this.mode)&&keys.some(k=>spots.includes(k)||tvLights.includes(k)))||(this.mode==='tv'&&keys.some(k=>tvLights.includes(k))))throw Error('Stop eerst de beeldsynchronisatie.');
 if(this.demo){keys.forEach(k=>{this.mem.on[k]=on;if(level)this.mem.levels[k]=level});this.save();return}
 await this.call('light',on?'turn_on':'turn_off',{entity_id:keys.map(k=>this.map(k)),...(on&&level?{brightness_pct:level}:{})});
 }
 async device(key,on){this.require([key]);if(this.demo){this.mem.devices[key]=on;this.save();return}
 const domain=fields.find(x=>x.key===key).domain;await this.call(domain,on?'turn_on':'turn_off',{entity_id:this.map(key)})}
 async setFanLevel(value){
 this.require(['fan']);
 if(!Number.isInteger(value)||value<0||value>100)throw Error('Kies een snelheid van 0 tot 100 procent.');
 if(this.demo){this.mem.devices.fan=value>0;if(value>0)this.mem.fanPct=value;this.save();return}
 if(!((Number(this.states[this.map('fan')]?.attributes?.supported_features)||0)&1))throw Error('Deze ventilator ondersteunt alleen aan en uit.');
 await this.call('fan','set_percentage',{entity_id:this.map('fan'),percentage:value})
 }
 async stopSync(){
 if(this.demo){this.mem.sync='off';this.save();return}
 if(!this.map('sync'))return;this.require(['sync']);if(this.state('sync')==='off')return;
 await this.call('switch','turn_off',{entity_id:this.map('sync')});
 for(let i=0;i<32;i++){if(this.state('sync')==='off')return;await wait(250)}throw Error('Hue Sync reageert nog niet. Probeer het opnieuw.')
 }
 async setMode(mode){
 if(mode==='off')return this.stopSync();if(!['tv','all'].includes(mode))throw Error('Onbekende stand.');
 if(this.demo){this.mem.sync=mode;(mode==='all'?[...spots,...tvLights]:tvLights).forEach(k=>this.mem.on[k]=true);this.save();return}
 this.require(['area','sync']);const name=this.map(mode==='all'?'allarea':'tvarea');
 if(!name||!this.states[this.map('area')]?.attributes?.options?.includes(name))throw Error('Kies de twee bestaande Hue-ruimtes bij Koppelingen.');
 await this.stopSync();await this.call('select','select_option',{entity_id:this.map('area'),option:name});
 for(let i=0;i<32&&this.state('area')!==name;i++)await wait(250);
 if(this.state('area')!==name)throw Error('De entertainmentruimte is nog niet bevestigd.');
 await this.call('switch','turn_on',{entity_id:this.map('sync')})
 }
 async quick(on){
 const keys=on?welcome:all;this.require(keys);await this.stopSync();await this.lights(keys,on);
 if(!on){let fail=[];for(const k of ['lg','apple','samsung','fan']){if(!this.demo&&!this.map(k))continue;try{if(!this.available(k))throw Error();if(active(this.state(k)))await this.device(k,false)}catch{fail.push(fields.find(f=>f.key===k).label)}}if(fail.length)throw Error('Licht uit aangevraagd. Controleer '+fail.join(', ')+'.')}
 }
 async setMapping(key,value){
 let f=fields.find(f=>f.key===key);if(!f||this.demo)throw Error('Apparaten kies je in Home Assistant.');if(!this.states[helper(key)])throw Error('Installeer eerst het Home Assistant-pakket.');
 if(value&&(f.domain==='option'?!this.states[this.map('area')]?.attributes?.options?.includes(value):!value.startsWith(f.domain+'.')||!this.states[value]))throw Error('Ongeldige keuze.');
 if(value&&f.domain==='light'&&fields.some(x=>x.domain==='light'&&x.key!==key&&this.map(x.key)===value))throw Error('Deze lamp is al toegewezen.');
 if(value&&f.domain==='option'&&this.map(key==='tvarea'?'allarea':'tvarea')===value)throw Error('Kies twee verschillende ruimtes.');
 await this.call('input_text','set_value',{entity_id:helper(key),value});
 }
 async saveAlarm(a){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(a.time)||!['Dagelijks','Werkdagen','Weekend'].includes(a.repeat)||![10,20,30].includes(a.duration))throw Error('Controleer de wektijd en de lichtduur.');
 if(this.demo){Object.assign(this.mem,a,{dismissed:''});this.save();return}if(!this.alarmReady)throw Error('Het wekkerpakket is nog niet beschikbaar.');
 if(a.enabled){this.require(['s1','s2','slamp','nest'])}
 await this.call('script','tp_bewaar_wekker',{tijd:a.time+':00',herhaling:a.repeat,duur:String(a.duration),aan:a.enabled})
 }
 async dismiss(date){if(this.demo){this.mem.dismissed=date;this.save();return}await this.call('script','tp_stop_wekker',{dag:date})}
 async cast(){this.require(['nest']);await this.call('cast','show_lovelace_view',{entity_id:this.map('nest'),dashboard_path:'thuis-paneel',view_path:'nachtkast'})}
 async agenda(now=new Date(),until=null){
 const from=new Date(now.valueOf()),end=until?new Date(until.valueOf()):new Date(now.valueOf()+7*86400000);
 if(this.demo){
   const dates=new Intl.DateTimeFormat('sv-SE',{timeZone:this.timezone,year:'numeric',month:'2-digit',day:'2-digit'});
   const anchor=new Date(dates.format(new Date())+'T12:00:00Z');anchor.setUTCDate(anchor.getUTCDate()-(anchor.getUTCDay()+6)%7);
   const day=n=>new Date(+anchor+n*86400000).toISOString().slice(0,10);
   const templates=[
     [0,1,'10:00','11:30','Weekplanning','purple'],[0,1,'13:00','14:15','Samen lunchen','mint'],
     [1,1,'09:00','10:00','Hardlopen','amber'],[1,1,'14:00','16:00','Werkplaats','cyan'],
     [2,1,'11:00','12:00','Koffie met een vriend','mint'],[2,1,'16:00','17:00','Sporten','amber'],
     [3,1,'09:30','11:00','Projectoverleg','purple'],[3,1,'10:30','12:00','Inloopspreekuur','cyan'],
     [4,1,'13:00','14:30','Werkplaats','cyan'],[4,1,'18:30','20:00','Samen eten','rose'],
     [5,1,'10:00','11:00','Boodschappen','mint'],[6,1,'12:00','14:00','Familielunch','rose'],
     [5,2,'','','Weekend vrij','purple']
   ];
   const first=dates.format(from),last=dates.format(end);
   return templates.map(([d,duration,s,e,title,tone])=>({title,tone,start:day(d)+(s?'T'+s+':00':''),end:s?day(d)+'T'+e+':00':day(d+duration)}))
    .filter(x=>x.end.slice(0,10)>=first&&x.start.slice(0,10)<=last)
    .filter(x=>{const at=dt=>new Intl.DateTimeFormat('sv-SE',{timeZone:this.timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(dt).replace(' ','T');
        const stamp=s=>s.length===10?s+'T00:00:00':s;
        return stamp(x.end)>at(from)&&stamp(x.start)<at(end)})
    .sort((a,b)=>a.start.localeCompare(b.start));
 }
 if(!this.map('calendar'))throw Error('Kies je agenda bij Koppelingen.');this.require(['calendar']);
 const args=new URLSearchParams({start:from.toISOString(),end:end.toISOString()});const rows=await this.hass.callApi('GET','calendars/'+encodeURIComponent(this.map('calendar'))+'?'+args);return rows.flatMap(row=>eventRows([row]).map(event=>({ ...event,...(typeof row.location==='string'&&row.location?{location:row.location}:{}) }))).sort((a,b)=>a.start.localeCompare(b.start));
 }
}
