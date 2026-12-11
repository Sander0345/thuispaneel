import {all,welcome,parts,active,escape as e} from './model.js?v=2.2';
import {icon} from './art.js?v=2.2';
import {atmosphere} from './atmosphere.js?v=2.2';

const shortDay=(date,tz)=>new Intl.DateTimeFormat('nl-NL',{weekday:'short',timeZone:tz}).format(new Date(date+'T12:00:00Z')).replace('.','');
const degree=n=>Number.isFinite(n)?Math.round(n)+'°':'—';
const trace=(path,fill,stroke,width=1.6)=>'<path d="'+path+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>';
export function skyIcon(code,day=true,size=24){
 const cloud=trace('M6.5 18.3a4.4 4.4 0 0 1-.7-8.8 6.4 6.4 0 0 1 11.6-1.6 5.2 5.2 0 1 1 2.3 10.4z','#c8d8e6','#e8f1fb',1.1);
 const sun=trace('M12 2v2m0 16v2M2 12h2m16 0h2M4.6 4.6l1.5 1.5m11.8 11.8 1.5 1.5M4.6 19.4l1.5-1.5M17.9 6.1l1.5-1.5','none','#ffcb71')+'<circle cx="12" cy="12" r="4.65" fill="#ffca74"/>';
 const moon=trace('M19.2 15.8A8 8 0 0 1 8.5 5a8.6 8.6 0 1 0 10.7 10.8z','#f2e3be','#f1e7c9',1);
 const fog=cloud+trace('M4 20.2h14m-11 3h14','none','#b7c8c8',1.45);
 const rain=cloud+trace('m8 20-1 2.4m6-2.4-1.1 2.4m6.1-2.4L17 22.4','none','#88c9ff',1.7);
 const snow=cloud+'<g fill="#e1f4ff"><circle cx="7" cy="21" r="1.15"/><circle cx="12" cy="22.2" r="1.25"/><circle cx="17" cy="20.5" r="1.15"/></g>';
 const mixed='<g transform="translate('+ (day?'7 -1':'7 -1')+') scale(.76)">'+(day?sun:moon)+'</g><g transform="translate(-1 4) scale(.86)">'+cloud+'</g>';
 let p=code==null?trace('M7 12h10','none','#a6b0bd'):code===0?(day?sun:moon):code<=2?mixed:code===3?cloud:[45,48].includes(code)?fog:code>=95?cloud+trace('m13.5 16-3 5.5h2l-1.2 3 5.5-7h-3l1-1.5z','#ffd07a','none'):[71,73,75,77,85,86].includes(code)?snow:rain;
 return '<svg class="skyicon" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 25 25">'+p+'</svg>'
}
export function freshWx(host){return host.wx&&Array.isArray(host.wx.days)&&Date.now()-host.wx.seen<86400000?host.wx:null}
export function photoLayer(w,className=''){
 const a=atmosphere(w);
 return '<span class="wx-photo '+e(className)+(a.night?' wx-night':'')+'" aria-hidden="true">'+(a.url?'<img alt="" draggable="false" style="object-position:'+e(a.position||'50% 50%')+'" src="'+e(a.url)+'">':'')+'</span><span class="wx-shade" aria-hidden="true"></span>'+(a.motion==='rain'?'<span class="rainfall" aria-hidden="true"></span>':'');
}
export function weatherBanner(host,detail=false){
 const w=freshWx(host),now=new Date(),tz=host.c.timezone,local=parts(now,tz),hourly=w?.hours?.filter(h=>h.time>local.date+'T'+local.time).slice(0,4)||[];
 const cells=hourly.length>=3?hourly.map(h=>[h.time.slice(11,13)+'u',h.code,h.day,h.temp]):(w?.days||[]).slice(1,5).map(d=>[shortDay(d.date,tz),d.code??null,true,d.max]);
 let chart=cells.map(([label,code,day,num])=>'<span class="forecell"><span>'+e(label)+'</span>'+skyIcon(code,day,21)+'<b>'+degree(num)+'</b></span>').join('');
 return (detail?'<div class="wx-banner">':'<button class="wx-banner" data-a="nav:weather" aria-label="Weersverwachting voor Culemborg">')+photoLayer(w)+'<span class="wx-inner"><span class="currentwx"><span class="wplace">'+icon('pin',14)+'Culemborg</span><strong class="bigtemp">'+(w?degree(w.temp):'—')+'</strong><span class="condition">'+(w?e(w.label):e(host.wxMsg||'Weer ophalen…'))+'</span>'+(w?'<span class="hilo">'+(host.weatherStale?'Laatste meting · ':'')+'H '+degree(w.days[0]?.max)+'　L '+degree(w.days[0]?.min)+'</span>':'')+'</span>'+(chart?'<span class="wx-strip">'+chart+'</span>':'')+'</span>'+(detail?'</div>':'</button>')
}
export function powerState(c){
 const lights=c.lightSummary(all);
 const any=lights.count>0||['lg','apple','samsung','fan'].some(k=>c.available(k)&&active(c.state(k)))||['tv','all','other'].includes(c.mode);
 return {on:any,ready:any?lights.ready:c.lightSummary(welcome).ready};
}
export function masterButton(c){
 const {on,ready}=powerState(c);
 const label=on?'Alles uit':'Thuiskomen',sub=on?'Licht, tv en ventilator uit':'Gang en woonkamer aan';
 return '<button class="master '+(on?'powered':'')+'" role="switch" aria-checked="'+on+'" aria-label="Hoofdschakelaar, '+label+'" data-a="quick:'+(on?'off':'on')+'" '+(ready?'':'disabled')+'><span class="master-top"><span class="power-medallion">'+icon('power',26)+'</span><span class="master-track" aria-hidden="true"><i></i></span></span><span class="master-label">'+label+'</span><span class="master-sub">'+(ready?sub:'Apparaten nog niet beschikbaar')+'</span></button>'
}
export function miniEvent(event,tz,now){
 if(!event?.start)return null;const fullday=event.start.length===10,d=fullday?new Date(event.start+'T12:00:00Z'):new Date(event.start);
 if(!Number.isFinite(+d))return null;const p=parts(d,tz),today=parts(now,tz),day=fullday?event.start:p.date;
 const label=day===today.date?'Vandaag':fmtDay(d,tz);
 return {title:String(event.title||'Afspraak'),time:fullday?label+' · Hele dag':label+' · '+p.time}
}
const fmtDay=(d,tz)=>new Intl.DateTimeFormat('nl-NL',{timeZone:tz,weekday:'short',day:'numeric',month:'short'}).format(d);
export function glance(host){const a=host.c.alarm,f=miniEvent(host.events?.[0],host.c.timezone,new Date());
 const mini=(act,i,k,v,sub)=>'<button class="glance" data-a="'+act+'"><span class="glance-icon '+i+'">'+icon(i,23)+'</span><span class="glance-body"><span>'+e(k)+'</span><strong>'+e(v)+'</strong><small>'+e(sub)+'</small></span>'+icon('arrow',15)+'</button>';
 return '<div class="glances">'+mini('nav:agenda','cal','Agenda',f?.title||'Geen afspraak',f?.time||host.agMsg||'Open weekoverzicht')+mini('nav:alarm','alarm','Slaapkamerwekker',a.enabled?a.time:'Wekker uit',a.enabled?a.repeat+' · Google Nest Hub':'Google Nest Hub · Slaapkamer')+'</div>';
}
export function fullWeather(host){
 const w=freshWx(host);
 const date=new Intl.DateTimeFormat('nl-NL',{weekday:'long',day:'numeric',month:'short',timeZone:host.c.timezone});
 return host.details('Weer',weatherBanner(host,true)+(w?'<section class="panel"><h2>Komende vijf dagen</h2>'+w.days.map(d=>'<div class="daily"><strong>'+e(date.format(new Date(d.date+'T12:00:00Z')))+'</strong>'+skyIcon(d.code,true,24)+'<span>'+e(d.label)+'</span><span class="daily-rain">'+(Number.isFinite(d.rain)?d.rain+'%':'')+'</span><b>'+degree(d.min)+' / '+degree(d.max)+'</b></div>').join('')+'</section>':'<p class="info">'+e(host.wxMsg)+'</p>')+'<div class="wx-credit"><button class="btn" data-a="weather">'+icon('cloud',17)+' Vernieuwen</button><span>'+(w?'Meting '+e(w.time?.replace('T',' '))+' · ':'')+'<a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a></span></div>')
}
