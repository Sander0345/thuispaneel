import {rooms, spots, tvLights, fields, active, escape as esc} from './model.js?v=2.2';

const groups = {
  woon: { name:'Woonkamer', room:'woon', description:'4 spots', icon:'spots', tone:'wheat', keys:spots },
  gang: { name:'Gang', room:'gang', description:'Ganglamp', icon:'pendant', tone:'honey', keys:['gang'] },
  bad: { name:'Badkamer', room:'bad', description:'2 spots', icon:'spots', tone:'ice', keys:['b1','b2'] },
  slaap: { name:'Slaapkamer', room:'slaap', description:'2 spots en 1 lamp', icon:'lamp', tone:'lilac', keys:['s1','s2','slamp'] },
  tv: { name:'Tv-verlichting', room:'woon', description:'Ledstrip en 2 Play Bars', icon:'tvlight', tone:'orchid', keys:tvLights },
  fan: { name:'Plafondventilator', room:'slaap', description:'Slaapkamer', icon:'fan', tone:'mint', keys:['fan'] }
};
const homeOrder=['woon','fan','gang','bad','slaap','tv'];
const lampNames={w1:'Spot 1',w2:'Spot 2',w3:'Spot 3',w4:'Spot 4',b1:'Spot 1',b2:'Spot 2',s1:'Spot 1',s2:'Spot 2',slamp:'Slaapkamerlamp',gang:'Ganglamp',strip:'Ledstrip achter de tv',play1:'Hue Play links',play2:'Hue Play rechts'};
const roomName=id=>rooms.find(r=>r.key===id)?.name||'';
const attrs=(c,k)=>c.states?.[c.map(k)]?.attributes||{};
const trustedLevel=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
const cap=n=>Math.min(100,Math.max(0,Math.round(n)));
function ii(name,size=32){
 const glyphs={
 spots:'<g stroke-width="1.7"><path d="M3 8h26"/><path fill="currentColor" fill-opacity=".26" d="m6 8-.5 3.9 6.7 2.8 2.2-5.3L10.9 8Zm12.2 0-.8 4.1 6.5 2.7 2.5-5.2L23 8Z"/><path d="m5.5 11.9 6.7 2.8m5.2-2.6 6.5 2.7M7.5 18l-1.6 3.1m3.3-2.6-.5 3.2m11.5-3.5-1.6 3.1m3.3-2.5-.6 3.1"/></g>',
 pendant:'<path d="M16 3v6"/><path fill="currentColor" fill-opacity=".3" d="M6.5 19.5c2.4-5.2 5-9 9.5-9s7.1 3.8 9.5 9Z"/><path d="M5 20h22M13 21a3 3 0 0 0 6 0"/>',
 lamp:'<path fill="currentColor" fill-opacity=".29" d="M10 5.8h12l3 13.1H7Z"/><path d="M16 19v7m-6 1h12m-1-8v4"/>',
 tvlight:'<rect x="4" y="6" width="24" height="16" rx="3"/><path d="M11 26h10m-5-4v4"/><path d="M8 17.5V10h13" stroke-width="2.7" opacity=".8"/>',
 bulb:'<path fill="currentColor" fill-opacity=".24" d="M16 4a8 8 0 0 0-5.6 13.7c1.4 1.4 2.2 2.8 2.4 4.5h6.4c.2-1.7 1-3.1 2.4-4.5A8 8 0 0 0 16 4Z"/><path d="M13 25h6m-5 2.6h4"/>',
 fan:'<g class="t-blades" fill="currentColor" fill-opacity=".36"><path d="M15.2 13.7C11.6 9.1 12.5 3 17.9 3.4c3.1.3 4.7 1.9 2.9 4.4-2 2.5-2.8 4.3-2.9 6.2Z"/><path d="M18.5 15.3c5.8-1 10.6 2.8 7.7 7.2-1.8 2.6-4 3.1-5.1.3-1.2-2.9-2.3-4.5-3.9-5.5Z"/><path d="M14.7 18.5c-2.2 5.5-7.9 7.8-10.2 3-1.4-2.8-.8-5.1 2.3-4.7 3.1.6 5.2.4 6.8-.5Z"/><circle cx="16" cy="16" r="2.7" fill="currentColor" fill-opacity=".95"/></g>',
 more:'<g fill="currentColor" stroke="none"><circle cx="7.5" cy="16" r="1.9"/><circle cx="16" cy="16" r="1.9"/><circle cx="24.5" cy="16" r="1.9"/></g>',
 sun:'<circle cx="16" cy="16" r="5"/><path d="M16 4v3m0 18v3M4 16h3m18 0h3M7 7l2.2 2.2m13.6 13.6L25 25M7 25l2.2-2.2M22.8 9.2 25 7"/>',
 power:'<path d="M16 3v12M8.2 7.4a11 11 0 1 0 15.6 0"/>',
 tv:'<rect x="3" y="5" width="26" height="18" rx="3"/><path d="M16 23v4m-6 0h12"/>',
 apple:'<rect x="4" y="7" width="24" height="18" rx="5"/><path d="m14 12 6 4-6 4Z" fill="currentColor" stroke="none"/>',
 back:'<path d="m11 7 9 9-9 9"/>',close:'<path d="m8 8 16 16M8 24 24 8"/>'
 };
 return '<svg aria-hidden="true" focusable="false" width="'+size+'" height="'+size+'" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+(glyphs[name]||glyphs.bulb)+'</svg>';
}
export function lockFor(c,keys){
 return (['all','other'].includes(c.mode)&&keys.some(k=>spots.includes(k)||tvLights.includes(k)))
     ||(c.mode==='tv'&&keys.some(k=>tvLights.includes(k)));
}
export function dimmable(c,k){
 if(!c.available(k))return false;
 if(c.demo)return true;
 const a=attrs(c,k);
 if(Array.isArray(a.supported_color_modes))return a.supported_color_modes.some(m=>['brightness','color_temp','hs','xy','rgb','rgbw','rgbww','white'].includes(m));
 return trustedLevel(a.brightness);
}
// 0 means off. null means a lamp is on, but did not report a brightness.
export function groupLevel(c,keys){
 const levels=keys.filter(k=>c.available(k)&&c.state(k)==='on'&&dimmable(c,k)).map(k=>{
   const n=c.demo?c.mem.levels[k]??70:attrs(c,k).brightness;
   return trustedLevel(n)?(c.demo?cap(n):cap(n/2.55)):null;
 });
 if(!levels.length)return 0;
 const known=levels.filter(n=>n!==null);
 return known.length?Math.round(known.reduce((a,b)=>a+b,0)/known.length):null;
}
function fanInfo(c){
 const ready=c.available('fan'),on=ready&&active(c.state('fan')),a=attrs(c,'fan');
 const speed=ready&&(c.demo||((Number(a.supported_features)||0)&1)!==0);
 const max=speed?Math.min(100,Math.max(1,Math.round(100/(c.demo?100/3:Number(a.percentage_step)||1)))):100;
 const raw=c.demo?(c.mem.fanPct||67):a.percentage;
 const percentage=!on?0:trustedLevel(raw)?cap(raw):null;
 return {ready,on,speed,max,percentage,index:percentage===null?0:Math.round(percentage*max/100)};
}
function dimControl(id,label,value,ready,keys,kind='light',max=100){
 const number=value===null?'—':(kind==='fan'&&max<=12?(value===0?'Uit':'Stand '+value):value+'%');
 const fill=((value||0)/max*100).toFixed(1), attrLabel=(kind==='fan'?'Snelheid ':'Helderheid ')+label;
 return '<label class="t-dim'+(ready?'':' t-unavail')+'" data-dim-label>'+ii(kind==='fan'?'fan':'sun',16)+'<input type="range" id="'+esc(id)+'" data-tdim="'+esc(keys.join(','))+'" data-kind="'+kind+'" min="0" max="'+max+'" step="1" value="'+(value||0)+'" aria-label="'+esc(attrLabel)+'" aria-valuetext="'+esc(number)+'" style="--pct:'+fill+'%" '+(ready?'':'disabled')+'><output aria-hidden="true">'+number+'</output></label>';
}
function unavailableText(c,keys){return !c.demo&&keys.some(k=>!c.map(k))?'Niet gekoppeld':'Niet bereikbaar'}
function lightSpec(c,keys){const summary=c.lightSummary(keys),locked=lockFor(c,keys),dim=keys.filter(k=>dimmable(c,k)),level=groupLevel(c,dim);return {summary,locked,dim,level,blocked:!summary.ready||locked,on:summary.count>0}}
function tile(c,key,scope='home'){
 const g=groups[key],fan=key==='fan';
 const f=fan?fanInfo(c):null,l=fan?null:lightSpec(c,g.keys),on=fan?f.on:l.on,ready=fan?f.ready:l.summary.ready,locked=Boolean(l?.locked);
 const power=!ready?unavailableText(c,g.keys):locked?'Hue Sync':on?'Aan':'Uit';
 const mix=!fan&&ready&&!locked&&l.summary.count>0&&l.summary.count<l.summary.total;
 const sub=(mix?l.summary.count+' van '+l.summary.total+' aan':g.description);
 const disabled=!ready||locked,tag=fan?' fan-tile':'';
 const main='<button type="button" class="t-main" id="t-'+scope+'-'+key+'" data-tpower="'+key+'" data-thold="'+key+'" role="switch" aria-checked="'+on+'" aria-disabled="'+disabled+'" aria-label="'+esc(g.name+' '+(fan?'':'verlichting ')+power)+'"><span class="t-glyph">'+ii(g.icon,32)+'</span><span class="t-copy"><strong>'+(fan?'Plafond<wbr>ventilator':g.name)+'</strong><small>'+esc(sub)+' · '+esc(power)+'</small></span></button>';
 const more='<button type="button" class="t-more" data-topen="'+key+'" aria-label="Details van '+g.name+'" aria-haspopup="dialog">'+ii('more',20)+'</button>';
 const range=fan?(f.speed?dimControl('td-'+scope+'-'+key,g.name,f.index,ready,['fan'],'fan',f.max):''):l.dim.length?dimControl('td-'+scope+'-'+key,g.name,l.level,!disabled,l.dim):'';
 return '<article class="t-card tone-'+g.tone+tag+(on?' is-lit':'')+(disabled?' t-limited':'')+'">'+main+more+range+'</article>';
}
export function homeTiles(c){return '<div class="t-grid home-accessories">'+homeOrder.map(k=>tile(c,k)).join('')+'</div>'}
function media(c,k){
 const name=fields.find(x=>x.key===k)?.label||k,ok=c.available(k),on=ok&&active(c.state(k));
 return '<button class="t-media" data-a="device:'+k+'" role="switch" aria-checked="'+on+'" '+(ok?'':'disabled')+'>'+ii(k==='apple'?'apple':'tv',25)+'<span><strong>'+esc(name)+'</strong><small>'+(ok?(on?'Aan':'Uit'):unavailableText(c,[k]))+'</small></span>'+ii('power',17)+'</button>';
}
export function roomTiles(c,roomId){
 const keys=homeOrder.filter(k=>groups[k].room===roomId);
 if(!keys.length)return '';
 let html='<div class="t-grid room-accessories">'+keys.map(k=>tile(c,k,'kamer')).join('')+'</div>';
 if(roomId==='woon'){
   html+='<section class="t-module"><h2>Hue Sync</h2><p>Kies welke lampen het tv-beeld volgen.</p><div class="t-modes">'+[['off','Uit','Geen synchronisatie'],['tv','Tv-verlichting','Ledstrip en Play Bars'],['all','Hele woonkamer','Inclusief de 4 spots']].map(([m,title,sub])=>{
     const ok=c.demo||c.available('sync')&&(m==='off'||c.available('area')&&!!c.map(m==='tv'?'tvarea':'allarea'));
     return '<button type="button" class="t-mode" data-a="sync:'+m+'" aria-pressed="'+(c.mode===m)+'" '+(ok?'':'disabled')+'><strong>'+title+'</strong><small>'+sub+'</small></button>';
   }).join('')+'</div></section>';
 }
 if(roomId==='woon'||roomId==='slaap')html+='<section class="t-module"><h2>Media</h2><div class="t-medias">'+(roomId==='woon'?['lg']:['samsung','apple']).map(k=>media(c,k)).join('')+'</div></section>';
 return html;
}
function sheet(c,id){
 const g=groups[id],fan=id==='fan',light=fan?null:lightSpec(c,g.keys);
 let rows='';
 if(fan){
   const f=fanInfo(c);
   rows='<div class="t-item"><div class="t-item-head"><span class="t-mini">'+ii('fan',22)+'</span><div><strong>Ventilator</strong><small>'+(f.ready?(f.on?'Aan':'Uit'):unavailableText(c,['fan']))+'</small></div>'+switchButton('fan',f.on,!f.ready,'Ventilator')+'</div>'+(f.speed?dimControl('td-sheet-fan','ventilator',f.index,true,['fan'],'fan',f.max):'')+'</div>';
 }else{
   const groupDim=light.dim.length>0&&g.keys.length>1?'<div class="t-groupdim"><strong>Groep dimmen</strong>'+dimControl('td-sheet-groep',g.name,light.level,!light.blocked,light.dim)+'</div>':'';
   rows=groupDim+'<h3>'+(g.keys.length===1?'Lamp':'Losse lampen')+'</h3><div class="t-items">'+g.keys.map(k=>{
     const ready=c.available(k),isOn=ready&&c.state(k)==='on',isLocked=lockFor(c,[k]),keyName=lampNames[k]||k;
     const s=!ready?unavailableText(c,[k]):isLocked?'Volgt het tv-beeld':isOn?'Aan':'Uit';
     return '<div class="t-item"><div class="t-item-head"><span class="t-mini '+(isOn?'lit':'')+'">'+ii('bulb',22)+'</span><div><strong>'+esc(keyName)+'</strong><small>'+s+'</small></div>'+switchButton(k,isOn,!ready||isLocked,keyName)+'</div>'+(dimmable(c,k)?dimControl('td-sheet-'+k,keyName,groupLevel(c,[k]),ready&&!isLocked,[k]):'')+'</div>';
   }).join('')+'</div>';
 }
 return '<div class="t-sheet-in tone-'+g.tone+'"><header class="t-sheet-head"><span class="t-sheet-art">'+ii(g.icon,30)+'</span><div><small>'+esc(fan?'Slaapkamer':g.description)+'</small><h2 id="tp-sheet-title">'+esc(g.name)+'</h2></div><button class="t-close" type="button" data-tclose aria-label="Sluiten">'+ii('close',22)+'</button></header><div class="t-sheet-body">'+rows+'<button type="button" class="t-roomlink" data-troom="'+g.room+'">Open '+esc(roomName(g.room).toLowerCase())+ii('back',17)+'</button></div></div>';
}
function switchButton(key,on,blocked,label){return '<button type="button" class="t-switch" id="ts-'+key+'" data-tlamp="'+esc(key)+'" role="switch" aria-checked="'+!!on+'" aria-label="'+esc(label)+'" '+(blocked?'disabled':'')+'><span></span></button>'}

export const HOLD_MS=500;
export class HoldGesture {
 constructor(open,clock={set:(fn,ms)=>setTimeout(fn,ms),clear:id=>clearTimeout(id)}){this.open=open;this.clock=clock;this.press=null;this.block=false;}
 start(key,id,x,y){this.cancel();this.block=false;this.press={key,id,x,y,timer:this.clock.set(()=>{if(!this.press)return;this.block=true;this.press.timer=null;this.open(key)},HOLD_MS)}}
 move(id,x,y){const p=this.press;if(!p||id!==p.id)return;if(Math.hypot(x-p.x,y-p.y)>9){this.block=true;this.cancel()}}
 finish(id){if(this.press?.id===id)this.cancel()}
 cancel(){if(this.press?.timer!=null)this.clock.clear(this.press.timer);this.press=null}
 consume(){const was=this.block;this.block=false;return was}
}

export function installTileControls(host){
 const root=host.shadowRoot, shell=document.createElement('div');
 shell.className='t-sheets';root.append(shell);
 let openId='',returnKey='',dialog=null,dragging=false,postponed=false,working=false;
 const focusSafe=node=>{try{node?.focus({preventScroll:true})}catch{node?.focus()}};
 const redraw=()=>{if(!dialog?.open||!openId||dragging)return;let body=dialog.querySelector('.t-sheet-body'),scroll=body?.scrollTop||0,previous=root.activeElement,wasInside=dialog.contains(previous),selector=previous?.id?'#'+previous.id:previous?.hasAttribute('data-tclose')?'[data-tclose]':previous?.hasAttribute('data-troom')?'[data-troom]':'';
   dialog.innerHTML=sheet(host.c,openId);dialog.querySelector('.t-sheet-body').scrollTop=scroll;if(wasInside)focusSafe(selector&&dialog.querySelector(selector)||dialog.querySelector('[data-tclose]'));
 };
 const cleanup=()=>{if(dialog){dialog.remove();dialog=null}openId='';root.querySelector('.mount')?.removeAttribute('inert');if(returnKey)focusSafe(root.querySelector('[data-topen="'+returnKey+'"]'));returnKey=''};
 const close=()=>{if(!dialog)return;if(typeof dialog.close==='function'&&dialog.open)dialog.close();cleanup()};
 function open(key){
   if(!groups[key]||!host.c)return;
   if(dialog)close();openId=key;returnKey=key;
   dialog=document.createElement('dialog');dialog.className='t-sheet';dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','tp-sheet-title');
   dialog.innerHTML=sheet(host.c,key);shell.append(dialog);
   const inst=dialog;
   dialog.addEventListener('cancel',ev=>{ev.preventDefault();close()});dialog.addEventListener('close',()=>{if(dialog===inst)cleanup()});
   try {if(typeof dialog.showModal!=='function')throw Error();dialog.showModal()}catch{dialog.setAttribute('open','');dialog.classList.add('t-sheet-fallback');root.querySelector('.mount')?.setAttribute('inert','')}
   focusSafe(dialog.querySelector('[data-tclose]'));
 }
 const gesture=new HoldGesture(open);
 root.addEventListener('pointerdown',ev=>{
   if(ev.button!==0||ev.isPrimary===false){gesture.cancel();return}
   // A new physical gesture must never inherit a consumed long press.
   gesture.consume();
   if(ev.target.closest('[data-tdim]')){dragging=true;try{ev.target.setPointerCapture(ev.pointerId)}catch{}window.addEventListener('blur',release,{once:true})}
   const t=ev.target.closest('[data-thold]');if(t)gesture.start(t.dataset.thold,ev.pointerId,ev.clientX,ev.clientY)
 },true);
 root.addEventListener('pointermove',ev=>gesture.move(ev.pointerId,ev.clientX,ev.clientY),true);
 function release(ev){if(ev.type==='pointercancel')gesture.cancel();else gesture.finish(ev.pointerId);if(dragging){window.removeEventListener('blur',release);dragging=false;if(postponed){postponed=false;setTimeout(()=>{if(host.isConnected){host.render();redraw()}},0)}}}
 root.addEventListener('pointerup',release,true);root.addEventListener('pointercancel',release,true);root.addEventListener('lostpointercapture',ev=>{if(dragging&&ev.target.hasAttribute?.('data-tdim'))release(ev)},true);
 root.addEventListener('scroll',()=>{if(gesture.press){gesture.block=true;gesture.cancel()}},true);
 root.addEventListener('pointerleave',ev=>{if(gesture.press&&ev.pointerType==='mouse'){gesture.block=true;gesture.cancel()}},true);
 root.addEventListener('contextmenu',ev=>{if(ev.target.closest('[data-thold]'))ev.preventDefault()});
 async function perform(task){if(working)return;working=true;try{await task()}catch(err){host.notify(err.message||'Bediening mislukt.')}finally{working=false;host.render();redraw()}}
 root.addEventListener('click',ev=>{
   // Mobile Safari may deliver this click to the sheet now under the same finger.
   if(ev.detail!==0&&gesture.consume()){ev.preventDefault();ev.stopImmediatePropagation();return}
   const el=ev.target.closest('[data-topen],[data-tpower],[data-tclose],[data-tlamp],[data-troom]');
   if(ev.target===dialog){if(!ev.target.closest('.t-sheet-in'))close();return}
   if(!el||el.disabled)return;
   const d=el.dataset;ev.preventDefault();ev.stopImmediatePropagation();
   if('tclose' in d){close();return}
   if(d.troom){close();host.nav(d.troom);return}
   if(d.topen){open(d.topen);return}
   if(el.getAttribute('aria-disabled')==='true'){open(d.tpower);return}
   if(d.tpower){const g=groups[d.tpower];if(g)perform(()=>d.tpower==='fan'?host.c.device('fan',!fanInfo(host.c).on):host.c.lights(g.keys,!host.c.lightSummary(g.keys).count));return}
   if(d.tlamp){const k=d.tlamp;if(k==='fan')perform(()=>host.c.device('fan',!fanInfo(host.c).on));else if(lampNames[k])perform(()=>host.c.lights([k],host.c.state(k)!=='on'))}
 },true);
 root.addEventListener('keydown',ev=>{
   if(ev.key==='Escape'&&dialog){ev.preventDefault();close();return}
   const t=ev.target.closest('[data-thold]');
   if(t&&(ev.key==='ContextMenu'||(ev.key==='F10'&&ev.shiftKey))){ev.preventDefault();open(t.dataset.thold);return}
   if(ev.key==='Tab'&&dialog?.open){const tabs=[...dialog.querySelectorAll('button:not(:disabled),input:not(:disabled)')];if(!tabs.length)return;
     if(ev.shiftKey&&root.activeElement===tabs[0]){ev.preventDefault();focusSafe(tabs[tabs.length-1])}else if(!ev.shiftKey&&root.activeElement===tabs[tabs.length-1]){ev.preventDefault();focusSafe(tabs[0])}}
 });
 root.addEventListener('input',ev=>{
   const el=ev.target;if(!el.hasAttribute('data-tdim'))return;
   const v=Number(el.value),max=Number(el.max),label=el.dataset.kind==='fan'&&max<=12?(v===0?'Uit':'Stand '+v):v+'%';
   el.style.setProperty('--pct',(100*v/max)+'%');el.setAttribute('aria-valuetext',label);const out=el.parentElement.querySelector('output');if(out)out.value=label;
 },true);
 root.addEventListener('change',ev=>{
   const el=ev.target;if(!el.hasAttribute('data-tdim'))return;
   ev.stopImmediatePropagation();const value=Number(el.value);
   if(el.dataset.kind==='fan'){perform(()=>host.c.setFanLevel(cap(100*value/Number(el.max))));return}
   const keys=el.dataset.tdim.split(',');if(keys.length&&keys.every(k=>lampNames[k]))perform(()=>host.c.lights(keys,value>0,value>0?cap(value):undefined))
 },true);
 const mount=root.querySelector('.mount');if(mount&&typeof MutationObserver==='function'){const observer=new MutationObserver(()=>{if(openId)redraw()});observer.observe(mount,{childList:true})}
 return {open,close,reset(){window.removeEventListener('blur',release);gesture.cancel();dragging=false;postponed=false;close()},deferRender(){if(!dragging)return false;postponed=true;return true}};
}
