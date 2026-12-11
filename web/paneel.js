import {rooms,all,spots,tvLights,fields,helper,valid,active,escape as e,parts,wakePhase,weatherURL,parseWeather} from './model.js?v=2.1';
import {Controller,read,write} from './controller.js?v=2.1';
import {icon} from './art.js?v=2.1';
import {installPoppins,atmosphere} from './atmosphere.js?v=2.1';
import {homeTiles, roomTiles, installTileControls} from './tiles.js?v=2.1';
import {agendaView,alarmView,bindPlanner,plannerAction} from './planner.js?v=2.1';
import {nightTick,nightAct,nightDisconnect,nightView,isLuxEntity} from './night.js?v=2.1';
import {freshWx,weatherBanner,fullWeather,masterButton,glance} from './overview.js?v=2.1';
import css from './styles.js?v=2.1';
import tileCSS from './tile-style.js?v=2.1';
import plannerCSS from './planner-style.js?v=2.1';
import nightCSS from './night-style.js?v=2.1';
const repo='https://github.com/Sander0345/thuispaneel#installatie',ic=icon;
const btn=(a,t,i='',cls='',disabled=false)=>'<button data-a="'+e(a)+'" class="btn '+cls+'" '+(disabled?'disabled':'')+'>'+(i?ic(i,17):'')+e(t)+'</button>';
const linkbtn=(a,t,i='arrow')=>'<button class="minilink" data-a="'+a+'">'+e(t)+ic(i,15)+'</button>';
const opt=(v,sel,t=v)=>'<option value="'+e(v)+'" '+(v===sel?'selected':'')+'>'+e(t)+'</option>';
const row=(text,ctrl,sub='')=>'<div class="settingrow"><div><strong>'+e(text)+'</strong>'+(sub?'<div class="small">'+e(sub)+'</div>':'')+'</div>'+ctrl+'</div>';
const panel=(t,body)=>'<section class="panel"><h2>'+e(t)+'</h2>'+body+'</section>';
const fmt=(d,opts,tz)=>new Intl.DateTimeFormat('nl-NL',{timeZone:tz,...opts}).format(d);
export class ThuisPaneel extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'});this.shadowRoot.innerHTML='<style>'+css+tileCSS+plannerCSS+nightCSS+'</style><div class="mount"></div><div class="overlay"></div><div role="status" aria-live="polite" class="feedback"></div>';this.q=s=>this.shadowRoot.querySelector(s);this.events=[];this.agMsg='Agenda laden…';this.wx=read('tp-weer-v1');this.wxMsg='Weer ophalen…';this.weatherStale=false;this.revision=0;this.noticeTimer=null;this.lastCal='';this.attempt=0;this.tileControls=installTileControls(this);
 this.shadowRoot.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(b&&!b.disabled)this.act(b.dataset.a)});
 this.shadowRoot.addEventListener('change',ev=>this.change(ev.target));this.refreshVisible=()=>{if(document.visibilityState==='visible'){this.tick();this.loadWeather();this.loadEvents()}};
 this.syncDemo=ev=>{if(this.c?.demo&&ev.key==='thuispaneel-demo-v1'){this.c.mem=new Controller(true).mem;this.render()}};
 }
 setConfig(config={}){this.cfg=config;this.toggleAttribute('nachtkast',config.view==='nest');this.weekOffset=0;this.weekEvents=[];this._weekKey='';this.c=new Controller(config.demo===true&&!this._hass);this.c.hass=this._hass;this.nest=config.view==='nest';this.page=this.nest?'nest':'home';this.demoView=!!this.c.demo;this.signature='';this.agKey='';this.draft=null;if(this.c.demo&&['agenda','alarm','weather'].includes(config.startPage))this.nav(config.startPage);else this.render();this.start()}
 set hass(v){this._hass=v;if(!this.c)return;this.c.hass=v;let signature=[this.c.online,...fields.map(f=>{let m=this.c.map(f.key);let x=this.c.states[m];return [m,x?.state,x?.attributes?.brightness,x?.attributes?.options,x?.attributes?.percentage,x?.attributes?.supported_features]}),this.c.alarm,this.c.alarmReady,v.user?.is_admin].map(o=>JSON.stringify(o)).join('|');if(this.signature!==signature){this.signature=signature;this.render()}const key=this.c.map('calendar')+'|'+this.c.online+'|'+this.c.states[this.c.map('calendar')]?.last_updated;if(this.agKey!==key){this.agKey=key;this.loadEvents()}}
 connectedCallback(){installPoppins(this.ownerDocument);this.start()}
 disconnectedCallback(){nightDisconnect(this);this.tileControls?.reset();clearInterval(this.ticker);this.ticker=null;clearTimeout(this.noticeTimer);document.removeEventListener('visibilitychange',this.refreshVisible);window.removeEventListener('storage',this.syncDemo)}
 start(){if(!this.isConnected||!this.c)return;if(!this.ticker){this.ticker=setInterval(()=>this.tick(),1000);document.addEventListener('visibilitychange',this.refreshVisible);window.addEventListener('storage',this.syncDemo)}this.loadEvents();this.loadWeather();this.tick()}
 getCardSize(){return this.nest?5:10}getGridOptions(){return {columns:'full',rows:'auto'}}
 async loadWeather(force=false){if(this.wxBusy||(!force&&Date.now()-this.attempt<15*60000))return;this.attempt=Date.now();this.wxBusy=true;let ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),9000);try{const r=await fetch(weatherURL,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error();this.wx=parseWeather(await r.json());write('tp-weer-v1',this.wx);this.wxMsg='';this.weatherStale=false}catch{this.wxMsg='Weer niet bereikbaar';this.weatherStale=true}finally{clearTimeout(timer);this.wxBusy=false;this.render()}}
 async loadEvents(){if(!this.c)return;let n=++this.revision;this.lastEvents=Date.now();try{const rows=await this.c.agenda();if(n!==this.revision)return;this.events=rows;this.agMsg=rows.length?'':'Geen afspraken in de komende zeven dagen.'}catch(err){if(n!==this.revision)return;this.events=[];this.agMsg=err.message||'Agenda niet bereikbaar.'}this.render()}
 tick(){if(!this.c)return;let d=new Date(),p=parts(d,this.c.timezone);this.shadowRoot.querySelectorAll('[data-clock]').forEach(x=>{if(x.textContent!==p.time)x.textContent=p.time});if(this.today&&p.date!==this.today){this.render();this.loadEvents()}this.today=p.date;
 if(Date.now()-this.lastEvents>300000)this.loadEvents();if(Date.now()-this.attempt>900000)this.loadWeather();
 const land=this.nest&&this.page==='nest',preview=land&&this.previewUntil>Date.now();let phase=this.cfg.view==='nest'&&this.c.alarmReady?wakePhase(d,this.c.alarm,this.c.timezone):null;
 if(preview)phase={progress:1-(this.previewUntil-Date.now())/15000,ring:false};let overlay=this.q('.overlay');
 nightTick(this,!!phase);
 if(!phase){if(overlay.childElementCount)overlay.replaceChildren();return}
 if(!overlay.childElementCount)overlay.innerHTML='<div class="wake"><div class="dawn"></div><div class="disc"></div><span class="caption"></span><span class="time"></span><strong></strong>'+btn('dismiss','Sluiten','close')+'</div>';
 let w=overlay.firstChild;w.style.setProperty('--phase',Math.max(0,phase.progress).toFixed(4));w.querySelector('.caption').textContent=preview?'Voorbeeld van 15 seconden':'Zonsopkomst';w.querySelector('.time').textContent=p.time;w.querySelector('strong').textContent=phase.ring?'Goedemorgen':'Rustig wakker worden';
 }
 notify(s){clearTimeout(this.noticeTimer);this.q('.feedback').textContent=s;this.noticeTimer=setTimeout(()=>this.q('.feedback').textContent='',5700)}
 nav(page){this.page=page;if(page==='alarm')this.draft={time:/^\d{2}:\d{2}$/.test(this.c.alarm.time)?this.c.alarm.time:'07:30',enabled:!!this.c.alarm.enabled,repeat:this.c.alarm.repeat||'Dagelijks',duration:this.c.alarm.duration||20};else this.draft=null;this.render();if(this.c.demo&&typeof window.scrollTo==='function')window.scrollTo(0,0);this.q('.shell')?.scrollTo?.(0,0);this.tick();this.q('.mount h1')?.focus({preventScroll:true});}
 badge(){return '<span class="badge '+(!this.c.demo&&this.c.online?'live':'')+'"><i class="dot"></i>'+(this.c.demo?'Demo':this.c.online?'Verbonden':'Offline')+'</span>'}
 header(){const link=(p,t,k)=>'<button class="navbtn '+(this.page===p?'sel':'')+'" data-a="nav:'+p+'" '+(this.page===p?'aria-current="page"':'')+'>'+ic(k,22)+'<span>'+t+'</span></button>';return '<aside class="rail"><button class="brand" data-a="nav:home" aria-label="Thuis, naar overzicht"><span class="mark">'+ic('home',24)+'</span></button><nav class="nav" aria-label="Hoofdnavigatie">'+link('home','Woning','home')+link('agenda','Agenda','cal')+link('alarm','Wekker','alarm')+'</nav><div class="rail-bottom">'+link('settings','Instellen','settings')+'</div></aside>'}
 render(){if(!this.c||this.tileControls?.deferRender())return;const root=this.q('.mount'),focus=this.shadowRoot.activeElement,focusKey=focus?.dataset.a||focus?.id||'';
 if(this.page==='nest')root.innerHTML=this.bedside();else {const body=this.page==='home'?this.home():this.page==='alarm'?this.alarm():this.page==='agenda'?this.agenda():this.page==='weather'?this.weather():this.page==='settings'?this.settings():this.room(rooms.find(r=>r.key===this.page)||rooms[0]);root.innerHTML='<div class="shell">'+this.header()+'<main class="main">'+body+'</main></div>'}
 bindPlanner(this);if(focusKey){const el=[...root.querySelectorAll('button,input,select')].find(x=>(x.dataset.a||x.id)===focusKey);el?.focus({preventScroll:true})}
 }
 date(){return fmt(new Date(),{weekday:'long',day:'numeric',month:'long'},this.c.timezone)}
 time(){return parts(new Date(),this.c.timezone).time}
 home(){return '<header class="mast"><div class="mast-title"><h1 tabindex="-1">Mijn woning</h1><p class="mast-date">'+e(this.date())+'</p></div><div class="head-right">'+this.badge()+'<time class="clocktop" data-clock>'+this.time()+'</time></div></header><div class="topgrid">'+weatherBanner(this)+masterButton(this.c)+'</div><div class="sect"><h2>Apparaten</h2><span class="sect-note">Houd een tegel ingedrukt voor details</span></div>'+homeTiles(this.c)+'<div class="sect"><h2>Vandaag</h2></div>'+glance(this)+'<footer class="foot"><span>'+(this.c.demo?'Demo · Apparaten en agenda zijn voorbeelden':'Via Home Assistant')+'</span>'+linkbtn('bedside','Open nachtkast','screen')+'</footer>'}
 details(t,body){return '<div class="details">'+linkbtn('nav:'+(this.nest?'nest':'home'),this.nest?'Naar nachtkast':'Naar overzicht','back')+'<h1 tabindex="-1">'+e(t)+'</h1>'+body+'</div>'}
 room(r){return this.details(r.name,roomTiles(this.c,r.key))}
 agenda(){return agendaView(this)}
 weather(){return fullWeather(this)}
 bedside(){return nightView(this,atmosphere(freshWx(this)).url)}
 alarm(){return alarmView(this)}
 settings(){const c=this.c;let b=panel('Home Assistant',c.demo?'<p class="info">Dit is de openbare demo. Installeer het dashboard in Home Assistant om je lampen, agenda en Nest Hub te kiezen.</p><a class="install" href="'+repo+'" target="_blank" rel="noopener noreferrer">Installatie openen ↗</a>':'<p class="info">Kies de apparaten die je al in Home Assistant hebt gekoppeld. De keuzes worden thuis bewaard en gelden ook voor het nachtkastje.</p>');
 if(!c.demo){if(!c.states[helper('gang')])b+=panel('Pakket ontbreekt','<a class="install" href="'+repo+'">Bekijk de installatie</a>');else if(!c.hass?.user?.is_admin)b+=panel('Apparaten koppelen','<p>Open deze pagina met een beheeraccount om apparaten te kiezen.</p>');else for(const group of [...new Set(fields.map(f=>f.section))]){b+=panel(group,fields.filter(f=>f.section===group).map(f=>{let cur=c.map(f.key),choices=f.domain==='option'?(c.states[c.map('area')]?.attributes?.options||[]).map(v=>[v,v]):Object.entries(c.states).filter(([id,ent])=>id.startsWith(f.domain+'.')&&(f.key!=='lux'||isLuxEntity(ent,id))).map(([id,s])=>[id,s.attributes.friendly_name||id]).sort((a,b)=>a[1].localeCompare(b[1],'nl'));
 return row(f.label,'<select id="map-'+f.key+'" aria-label="'+e(f.label)+'">'+opt('',cur,'Niet gekoppeld')+choices.map(([k,t])=>opt(k,cur,t)).join('')+'</select>')} ).join(''))}}
 b+=panel('Nachtstand','<p class="info">De Nest Hub regelt zelf de helderheid met Ambient EQ. Kies bij Slaapkamer een lichtsensor in lux voor automatische zwartstand. Zonder meting kun je op Scherm zwart tikken.</p>')+panel('Google Nest Hub','<p class="info">Toon de compacte slaapkamerweergave op je Hub. Voor Cast moet je Home Assistant-adres via HTTPS bereikbaar zijn.</p><div class="btns">'+btn('bedside','Nachtkast bekijken','screen')+(!c.demo?btn('cast','Toon op Nest Hub','cast','',!c.available('nest')):'')+'</div>')+panel('Gangknoppen',row('Thuiskomen','', 'Zet de ganglamp, vier woonkamerspots, ledstrip en beide Play Bars aan. Andere kamers blijven zoals ze zijn.')+row('Alles uit','','Stopt Hue Sync en schakelt de verlichting, gekoppelde tv’s, Apple TV en ventilator uit. De wekker blijft ingesteld.'));return this.details('Koppelingen',b)}
 async change(el){try{if(el.id==='wektijd'){if(this.draft)this.draft.time=el.value;return}if(el.id==='dimmer'){await this.c.lights(el.dataset.keys.split(','),true,+el.value);this.notify('Lichtsterkte ingesteld op '+el.value+'%.')}if(el.id.startsWith('map-')){if(el.id==='map-lux'&&el.value&&!isLuxEntity(this.c.states[el.value],el.value))throw Error('Kies een lichtsensor die lux doorgeeft.');await this.c.setMapping(el.id.slice(4),el.value);this.notify('Koppeling opgeslagen.')}}catch(err){this.notify(err.message||'Wijziging mislukt.')}this.render()}
 async act(str){if(nightAct(this,str))return;if(str.startsWith('cal:'))return plannerAction(this,str);if(this.busy)return;let [a,k,v]=str.split(':'),c=this.c;try{if(a==='nav'){this.nav(k);return}if(a==='bedside'||a==='leaveNest'){this.nest=a==='bedside';this.nav(this.nest?'nest':'home');return}
 if(a==='draft'){if(!this.draft)this.draft={...c.alarm};this.draft[k]=k==='enabled'?!this.draft.enabled:k==='duration'?Number(v):v;this.render();return}
 if(a==='refreshcal'){await this.loadEvents();return}if(a==='weather'){await this.loadWeather(true);return}
 if(a==='preview'){this.nest=true;this.previewUntil=Date.now()+15000;this.nav('nest');return}
 if(this.busy)return;this.busy=true;
 if(a==='stopnow'){let phase=wakePhase(new Date(),c.alarm,c.timezone);if(phase)await c.dismiss(phase.date);this.notify('Deze wekker gestopt.')}
 if(a==='savealarm'){const selected=this.q('.mount tp-time-wheel')?.value;if(/^\d{2}:\d{2}$/.test(selected))this.draft.time=selected;await c.saveAlarm(this.draft);this.nav(this.nest?'nest':'home');this.notify('Wekker opgeslagen.')}
 if(a==='dismiss'){let p=wakePhase(new Date(),c.alarm,c.timezone);if(!(this.previewUntil>Date.now())&&p)await c.dismiss(p.date);this.previewUntil=0;this.tick()}
 if(a==='quick'){await c.quick(k==='on');this.notify(k==='on'?'Gang en woonkamer aangezet.':'Alles uit aangevraagd.')}
 if(a==='lights'||a==='group'){let ks=a==='group'?rooms.find(r=>r.key===k).lights:k.split(',');await c.lights(ks,c.lightSummary(ks).count===0)}
 if(a==='device')await c.device(k,!active(c.state(k)));
 if(a==='sync'){await c.setMode(k);this.notify(k==='off'?'Beeldsynchronisatie gestopt.':'Hue-stand ingesteld.')}
 if(a==='cast'){await c.cast();this.notify('Nachtkast naar de Nest Hub gestuurd.')}
 }catch(err){this.notify(err.message||'Bediening mislukt. Controleer de verbinding.')}finally{this.busy=false;this.render();this.tick()}}
}
if(!customElements.get('thuis-paneel'))customElements.define('thuis-paneel',ThuisPaneel);
window.customCards=window.customCards||[];if(!window.customCards.some(c=>c.type==='thuis-paneel'))window.customCards.push({type:'thuis-paneel',name:'Thuispaneel',description:'Woningbediening en nachtkast.'});
