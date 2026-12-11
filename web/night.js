import {escape as e} from './model.js?v=2.2';
import {icon} from './art.js?v=2.2';

const darkAt=1, brightAt=4, darkDelay=8000, brightDelay=3000, peekDelay=60000;

// A null reading means unknown. Never infer a light level from the clock, screen theme or weather.
export function luxNumber(value){
 if(value==null||typeof value==='boolean'||(typeof value==='string'&&!value.trim())||!['number','string'].includes(typeof value))return null;
 const n=Number(value);return Number.isFinite(n)&&n>=0?n:null;
}
export function isLuxEntity(entity,id=entity?.entity_id){
 if(!id?.startsWith('sensor.')||!entity)return false;
 const a=entity.attributes||{},u=String(a.unit_of_measurement||'').trim().toLowerCase();
 return (!a.device_class||a.device_class==='illuminance')&&(u==='lx'||u==='lux');
}

// Sensor thresholds need to be crossed for a few seconds. A touch never changes the alarm.
export class NightMode{
 constructor(){this.dim=false;this.manual=false;this.black=false;this.peekUntil=0;this.since=null;this.source='';}
 touch(now){this.manual=false;this.peekUntil=now+peekDelay;this.black=false;}
 blank(){this.manual=true;this.peekUntil=0;}
 update({active=true,wake=false,lux=null,source='',now=Date.now()}){
  if(!active){this.manual=false;this.dim=false;this.black=false;this.since=null;this.source='';return false}
  const n=luxNumber(lux);
  if(this.source!==source||n===null){this.dim=false;this.since=null;this.source=source;}
  const crosses=n!==null&&(this.dim?n>=brightAt:n<=darkAt);
  if(crosses){
   if(this.since===null)this.since=now;
   if(now-this.since>=(this.dim?brightDelay:darkDelay)){this.dim=!this.dim;this.since=null;}
  }else this.since=null;
  if(wake){this.manual=false;this.black=false;return false}
  this.black=now>=this.peekUntil&&(this.manual||this.dim);
  return this.black;
 }
}

// Most Cast receivers do not expose this Web API. Only sensor readings qualify.
export class ScreenLux{
 constructor(){this.sensor=null;this.tried=false;this.value=null;}
 start(scope=globalThis){
  if(this.tried)return;this.tried=true;
  if(!scope.isSecureContext||typeof scope.AmbientLightSensor!=='function')return;
  try{
   const sensor=new scope.AmbientLightSensor({frequency:1});this.sensor=sensor;
   sensor.onreading=()=>{this.value=luxNumber(sensor.illuminance)};
   sensor.onerror=()=>this.stop(false);sensor.start();
  }catch{this.stop(false)}
 }
 stop(reset=true){
  if(this.sensor){const s=this.sensor;this.sensor=null;s.onreading=null;s.onerror=null;try{s.stop()}catch{}}
  this.value=null;if(reset)this.tried=false;
 }
}
const state=new WeakMap();
function runtime(p){let rt=state.get(p);if(!rt){rt={mode:new NightMode(),screen:new ScreenLux()};state.set(p,rt)}return rt}
function appliedLux(c){
 if(c.demo||!c.online)return null;
 const id=c.map('lux'),entity=c.states[id];
 if(!isLuxEntity(entity,id))return null;
 const n=luxNumber(entity.state);return n===null?null:{lux:n,source:id};
}
export function nightTick(p,wake){
 const rt=runtime(p),active=p.nest&&p.page==='nest',dedicated=active&&p.cfg?.view==='nest'&&!p.c.demo;
 let real=null;
 if(dedicated){real=appliedLux(p.c);if(!real&&globalThis.document?.visibilityState!=='hidden')rt.screen.start();else rt.screen.stop()}
 else rt.screen.stop();
 const local=dedicated?rt.screen.value:null;
 const blank=rt.mode.update({active,wake,lux:real?.lux??local,source:real?.source||(local===null?'':'screen')});
 p.toggleAttribute?.('night-black',blank);
 const veil=p.q?.('.night-blank'),face=p.q?.('.night-face');
 if(!veil||!face)return;
 const hadBlankFocus=p.shadowRoot?.activeElement===veil;
 face.hidden=blank;veil.hidden=!blank;
 if(blank&&p.shadowRoot?.activeElement!==veil)veil.focus({preventScroll:true});
 if(!blank&&hadBlankFocus&&!wake)face.querySelector('[data-a="night:black"]')?.focus({preventScroll:true});
}
export function nightDisconnect(p){const rt=state.get(p);if(rt)rt.screen.stop();state.delete(p);p.removeAttribute?.('night-black')}
export function nightAct(p,action){
 if(action!=='night:black'&&action!=='night:peek')return false;
 if(!p.nest||p.page!=='nest')return true;
 const rt=runtime(p);if(action==='night:black')rt.mode.blank();else rt.mode.touch(Date.now());
 p.tick();return true;
}

const nbtn=(key,label,glyph,kind='')=>'<button type="button" class="night-button '+kind+'" data-a="'+key+'">'+icon(glyph,20)+'<span>'+label+'</span></button>';
export function nightView(p,photo){
 const black=runtime(p).mode.black,alarm=p.c.alarm,enabled=alarm?.enabled&&/^\d{2}:\d{2}$/.test(alarm.time);
 const wx=p.wx&&Date.now()-p.wx.seen<86400000?p.wx:null;
 // The image URL is supplied by the local, bundled weather asset resolver.
 const img=photo&&wx?'<img class="night-photo" src="'+e(photo)+'" alt="" aria-hidden="true" draggable="false">':'';
 const weather=wx?'<span class="night-weather">'+icon(wx.code===0?(wx.isDay?'sun':'moon'):'cloud',19)+e(wx.temp)+'°<span class="night-weather-label">'+e(wx.label)+'</span></span>':'';
 return '<main class="night-face"'+(black?' hidden':'')+'><div class="night-backdrop" aria-hidden="true">'+img+'<div class="night-wash"></div></div><header class="night-head"><div class="night-brand">'+icon('moon',21)+'<span>Nachtkast</span></div><div class="night-head-actions">'+p.badge()+nbtn('night:black','Scherm zwart','moon','night-dim')+'</div></header><section class="night-center"><p class="night-date">'+e(p.date())+'</p><h1 tabindex="-1" class="night-time" data-clock>'+e(p.time())+'</h1><div class="night-facts"><span class="night-alarm">'+icon('alarm',20)+e(enabled?'Wekker om '+alarm.time:'Wekker uit')+'</span>'+weather+'</div></section><footer class="night-foot"><div class="night-buttons">'+nbtn('nav:alarm','Wekker instellen','alarm','night-primary')+nbtn('nav:slaap','Slaapkamer','bed')+'</div><button type="button" class="night-home" data-a="leaveNest" aria-label="Woningoverzicht">'+icon('home',21)+'</button></footer></main><button type="button" class="night-blank" data-a="night:peek" aria-label="Toon de klok en bediening"'+(black?'':' hidden')+'></button>';
}
