import {escape as esc, parts, wakePhase} from './model.js?v=2.2';
import {icon} from './art.js?v=2.2';
import './time-wheel.js?v=2.2';

const DAY=86400000, DATE=/^\d{4}-\d{2}-\d{2}$/, TIME=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
const civil=d=>new Date(d+'T12:00:00Z');
const pad=n=>String(n).padStart(2,'0');
const dayFmt=(d,opts)=>new Intl.DateTimeFormat('nl-NL',{...opts,timeZone:'UTC'}).format(civil(d));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
export const addDays=(d,n)=>new Date(civil(d).valueOf()+n*DAY).toISOString().slice(0,10);
export function monday(date){return addDays(date,-((civil(date).getUTCDay()+6)%7))}
const dateOnly=z=>typeof z==='string'&&DATE.test(z);
const labelTime=n=>pad(Math.floor(n/60))+':'+pad(Math.floor(n%60));
const toned=['cyan','mint','purple','amber','rose'];
const tone=(v)=>toned.includes(v)?v:'cyan';
const go=(a,t,i='',cls='')=>'<button type="button" class="pl-btn '+cls+'" data-a="'+esc(a)+'">'+(i?icon(i,18):'')+esc(t)+'</button>';
const back=p=>!p.nest?'':'<button type="button" class="pl-back" data-a="nav:'+(p.nest?'nest':'home')+'">'+icon('back',15)+(p.nest?'Naar nachtkast':'Naar overzicht')+'</button>';

// Convert a wall date to a UTC boundary without assuming that every civil week has 168 hours.
export function zonedStart(day,tz){
 const want=Date.parse(day+'T00:00:00Z');let guess=want;
 for(let i=0;i<5;i++){const p=parts(new Date(guess),tz);const actual=Date.parse(p.date+'T'+p.time+':00Z');const delta=want-actual;if(!delta)break;guess+=delta}
 return new Date(guess);
}
export function weekRange(now=new Date(),tz='Europe/Amsterdam',offset=0){
 const first=addDays(monday(parts(now,tz).date),7*(Number(offset)||0)),after=addDays(first,7);
 return {first,after,start:zonedStart(first,tz),end:zonedStart(after,tz),days:Array.from({length:7},(_,i)=>addDays(first,i))};
}
function stamp(raw,tz){
 if(typeof raw!=='string')return null;
 if(dateOnly(raw))return {d:raw,m:0};
 // Floating local times in CalDAV remain in their stated wall time.
 const plain=/^(\d{4}-\d\d-\d\d)T(\d\d):(\d\d)(?::\d\d(?:\.\d+)?)?$/.exec(raw);
 if(plain)return {d:plain[1],m:+plain[2]*60+(+plain[3])};
 const dt=new Date(raw);if(!Number.isFinite(+dt))return null;
 const p=parts(dt,tz);return {d:p.date,m:Math.floor(p.minutes)};
}
function overlapColumns(chunks){
 const sorted=[...chunks].sort((a,b)=>a.start-b.start||b.end-a.end||a.id-b.id);
 let cluster=[],ends=[],unionEnd=-1;
 const flush=()=>{for(const r of cluster)r.total=ends.length;cluster=[];ends=[]};
 for(const r of sorted){if(cluster.length&&r.start>=unionEnd){flush();unionEnd=-1}
 let slot=ends.findIndex(t=>t<=r.start);if(slot<0)slot=ends.length;ends[slot]=r.end;
 r.col=slot;cluster.push(r);unionEnd=Math.max(unionEnd,r.end)}
 flush();return sorted;
}
export function calendarLayout(rows,range,tz){
 const cols=range.days.map(()=>[]),all=[],available=[];
 rows.forEach((v,id)=>{const a=stamp(v.start,tz),b=stamp(v.end,tz);if(!a||!b)return;
 const info={id,title:v.title||'Afspraak',tone:tone(v.tone),a,b,allDay:dateOnly(v.start),location:v.location||''};
 if(b.d<range.first||a.d>=range.after)return;
 if(info.allDay){const left=range.days.findIndex(d=>d>=a.d),last=range.days.filter(d=>d<b.d).length;
 if(last>left&&left>=0)all.push({...info,left,right:last});
 }else{range.days.forEach((d,i)=>{if(d<a.d||d>b.d)return;const start=d===a.d?a.m:0,end=d===b.d?b.m:1440;
 if(end>start)cols[i].push({...info,start,end});else if(d===a.d&&a.d===b.d&&a.m===b.m)cols[i].push({...info,start,end:Math.min(1440,start+15)});
 })}
 });
 const allSorted=all.sort((a,b)=>a.left-b.left||b.right-a.right||a.id-b.id);
 for(const r of allSorted){let row=available.findIndex(t=>t<=r.left);if(row<0)row=available.length;available[row]=r.right;r.row=row}
 return {columns:cols.map(overlapColumns),all:allSorted,allRows:Math.max(1,available.length)};
}
const weekNum=d=>{const x=civil(d);x.setUTCDate(x.getUTCDate()+3-((x.getUTCDay()+6)%7));const y=new Date(Date.UTC(x.getUTCFullYear(),0,1,12));return Math.floor(((x-y)/DAY)/7)+1};
const fmtDate=d=>dayFmt(d,{weekday:'long',day:'numeric',month:'long'});
function detailInfo(v,tz){const a=stamp(v?.start,tz),b=stamp(v?.end,tz);if(!a||!b)return '';if(dateOnly(v.start)){let last=addDays(b.d,-1);return cap(fmtDate(a.d))+(last>a.d?' – '+fmtDate(last):'')+' · Hele dag'}
 return a.d===b.d?cap(fmtDate(a.d))+' · '+labelTime(a.m)+' – '+labelTime(b.m):cap(fmtDate(a.d))+' '+labelTime(a.m)+' – '+fmtDate(b.d)+' '+labelTime(b.m)}
const arrowButton=(dir,title)=>'<button type="button" class="pl-iconbtn" data-a="cal:'+dir+'" aria-label="'+title+'">'+icon(dir==='prev'?'back':'arrow',19)+'</button>';
export function agendaView(p){
 const tz=p.c.timezone,now=new Date(),range=weekRange(now,tz,p.weekOffset||0),today=parts(now,tz),pending=p._weekKey&&p._weekKey.split('|')[0]!==range.first;
 const rows=pending?[]:(p.weekEvents??p.events??[]),msg=pending?'Week laden…':(p.weekMessage??(rows.length?'':p.agMsg)),layout=calendarLayout(rows,range,tz),base=range.days[3],month=cap(dayFmt(base,{month:'long'}));
 const head=range.days.map((d,i)=>{const td=d===today.date;return '<button type="button" data-a="cal:day:'+i+'" aria-label="Afspraken '+esc(fmtDate(d))+'" class="pl-dayhead '+(td?'pl-today ':'')+(i>4?'pl-weekend':'')+'" '+(td?'aria-current="date"':'')+'><span>'+dayFmt(d,{weekday:'short'}).replace('.','')+'</span><b>'+Number(d.slice(8))+'</b></button>'}).join('');
 const alle=layout.all.map(r=>'<button type="button" data-a="cal:event:'+r.id+'" class="pl-allitem pl-'+r.tone+'" style="grid-column:'+(r.left+1)+'/'+(r.right+1)+';grid-row:'+(r.row+1)+'" aria-label="'+esc(r.title+', hele dag')+'">'+esc(r.title)+'</button>').join('');
 const hours=Array.from({length:24},(_,n)=>'<span style="top:'+(n/24*100)+'%">'+pad(n)+':00</span>').join('');
 const cols=layout.columns.map((list,i)=>{let l=list.map(x=>{const width=100/x.total,wsmall=(x.end-x.start)<50;
 return '<button type="button" class="pl-event pl-'+x.tone+(wsmall?' pl-short':'')+'" style="top:'+(x.start/1440*100)+'%;height:max(16px,calc('+((x.end-x.start)/1440*100)+'% - 1px));left:calc('+(x.col*width)+'% + 1px);width:calc('+width+'% - 2px)" data-a="cal:event:'+x.id+'" aria-label="'+esc(x.title+', '+fmtDate(range.days[i])+', '+labelTime(x.start)+' tot '+labelTime(x.end))+'"><b>'+esc(x.title)+'</b><small>'+labelTime(x.start)+' – '+labelTime(x.end)+'</small></button>'}).join('');
 return '<div class="pl-daycol '+(i>4?'pl-weekend':'')+'">'+l+(range.days[i]===today.date?'<i class="pl-now" aria-label="Huidige tijd" style="top:'+(today.minutes/1440*100)+'%"></i>':'')+'</div>'}).join('');
 const picked=rows[p.calChosen];
 // A real HTML dialog gives keyboard users Escape and returns to the selected event on close.
 const localDay=Number.isInteger(p.calDay)&&p.calDay>=0&&p.calDay<7?p.calDay:null;
 const dayItems=localDay==null?[]:[...layout.all.filter(v=>v.left<=localDay&&v.right>localDay),...layout.columns[localDay]];
 const dayDialog=localDay==null?'':'<dialog class="pl-dialog pl-day-dialog" aria-label="Afspraken van de dag"><div class="pl-dialog-cap">Dagagenda<button type="button" data-a="cal:close" class="pl-iconbtn" aria-label="Sluiten">'+icon('close',18)+'</button></div><h2>'+esc(cap(fmtDate(range.days[localDay])))+'</h2>'+(dayItems.length?dayItems.map(v=>'<button type="button" class="pl-dayentry" data-a="cal:event:'+v.id+'"><i class="pl-dot pl-'+v.tone+'"></i><span>'+esc(v.title)+'</span><small>'+(v.allDay?'Hele dag':labelTime(v.start))+'</small></button>').join(''):'<p>Geen afspraken.</p>')+'</dialog>';
 const dialog=picked?'<dialog class="pl-dialog" aria-label="Afspraak"><div class="pl-dialog-cap"><i class="pl-dot pl-'+tone(picked.tone)+'"></i>Afspraak<button class="pl-iconbtn" type="button" data-a="cal:close" aria-label="Sluiten">'+icon('close',18)+'</button></div><h2>'+esc(picked.title)+'</h2><p>'+esc(detailInfo(picked,tz))+'</p>'+(picked.location?'<p>'+esc(picked.location)+'</p>':'')+'</dialog>':dayDialog;
 return '<section class="pl-week">'+back(p)+'<div class="pl-toolbar"><div><p class="pl-kicker">Agenda <span>·</span> Week '+weekNum(range.first)+'</p><h1 tabindex="-1">'+month+' <em>'+base.slice(0,4)+'</em></h1></div><div class="pl-seek">'+arrowButton('prev','Vorige week')+go('cal:today','Vandaag')+arrowButton('next','Volgende week')+'</div></div><div class="pl-frame" aria-label="Weekagenda"><div class="pl-width"><div class="pl-stickyhead"><div class="pl-head"><div class="pl-corner"></div>'+head+'</div><div class="pl-all"><div class="pl-alabel">Hele dag</div><div class="pl-allgrid" style="grid-template-rows:repeat('+layout.allRows+',minmax(24px,auto))">'+alle+'</div></div></div><div class="pl-calendarbody"><div class="pl-hours">'+hours+'</div>'+cols+'</div></div></div><div class="pl-caption"><span>'+(p.c.demo?'Voorbeeldagenda':'Home Assistant')+'</span><span role="status">'+esc(msg||'')+'</span></div>'+dialog+'</section>'
}
export function alarmView(p){
 const c=p.c,a=p.draft||c.alarm,t=TIME.test(a.time)?a.time:'07:30',enabled=Boolean(a.enabled),options=(key,set,suf='')=>'<div class="pl-options">'+set.map(x=>'<button type="button" data-a="draft:'+key+':'+x+'" class="'+(a[key]===x?'pl-choice':'')+'" aria-pressed="'+(a[key]===x)+'">'+esc(x+suf)+'</button>').join('')+'</div>';
 const preview=p.nest?go('preview','Test zonsopkomst','sunrise'):go('bedside','Bekijk nachtkast','screen');
 return '<section class="pl-alarm">'+back(p)+'<div class="pl-toolbar"><div><p class="pl-kicker">Slaapkamer <span>·</span> Google Nest Hub</p><h1 tabindex="-1">Wekker</h1></div></div><div class="pl-alarm-layout"><div class="pl-clockcard"><div class="pl-clockhead"><span class="pl-alarmlabel">'+icon('alarm',20)+' Wektijd</span><button type="button" class="pl-alarmswitch" role="switch" aria-label="Wekker aan" aria-checked="'+enabled+'" data-a="draft:enabled"><span>'+ (enabled?'Aan':'Uit')+'</span><i></i></button></div><tp-time-wheel value="'+t+'"></tp-time-wheel></div><div class="pl-prefs"><section><div class="pl-prefhead">'+icon('cal',19)+'<h2>Herhalen</h2></div>'+options('repeat',['Dagelijks','Werkdagen','Weekend'])+'</section><section><div class="pl-prefhead">'+icon('sunrise',20)+'<h2>Zonsopkomst</h2></div><p>Je slaapkamerlicht wordt vóór de wekker langzaam helderder.</p>'+options('duration',[10,20,30],' min')+'</section></div></div><div class="pl-alarmfooter">'+(wakePhase(new Date(),c.alarm,tzOf(p))?go('stopnow','Deze wekker stoppen','alarm'):'')+preview+'<button type="button" data-a="savealarm" class="pl-btn pl-primary" '+(!c.alarmReady?'disabled':'')+'>'+icon('check',18)+'Wekker opslaan</button></div><p class="pl-note">'+(!c.alarmReady?'Installeer eerst het wekkerpakket.':c.demo?'Demo. De wekker maakt geen geluid.':'Geluid alleen op de Google Nest Hub.')+'</p></section>';
}
const tzOf=p=>p.c.timezone;
async function loadWeek(p,range,key){
 const n=p._weekVersion=(p._weekVersion||0)+1;p._weekKey=key;p.weekLoadedAt=Date.now();p.weekMessage='Week laden…';
 try {const result=await p.c.agenda(range.start,range.end);if(p._weekVersion!==n)return;p.weekEvents=result;p.weekMessage=result.length?'':'Geen afspraken deze week.'}
 catch(err){if(p._weekVersion!==n)return;p.weekEvents=[];p.weekMessage=err?.message||'Agenda niet bereikbaar.'}
 if(p.page==='agenda'&&p.isConnected!==false)p.render();
}
export function bindPlanner(p){
 const root=p.q?.('.mount');if(!root)return;
 if(p.page==='alarm'){const wheel=root.querySelector('tp-time-wheel');wheel?.addEventListener('tp-time-change',ev=>{if(p.draft&&TIME.test(ev.detail?.value))p.draft.time=ev.detail.value});return}
 if(p.page!=='agenda')return;
 const tz=p.c.timezone,range=weekRange(new Date(),tz,p.weekOffset||0),calendar=p.c.map('calendar');
 const key=[range.first,tz,p.c.demo?'demo':calendar,p.c.online,p.c.states[calendar]?.last_updated].join('|');
 if(p._weekKey!==key||!p.weekLoadedAt||Date.now()-p.weekLoadedAt>5*60000)loadWeek(p,range,key);
 const frame=root.querySelector('.pl-frame'),hours=root.querySelector('.pl-hours');
 if(frame&&hours){const row=hours.getBoundingClientRect().height/24;
 frame.scrollTop=p.calScroll??Math.max(1,row*7);frame.scrollLeft=p.calLeft||0;
 frame.addEventListener('scroll',()=>{p.calScroll=frame.scrollTop;p.calLeft=frame.scrollLeft},{passive:true})}
 const dial=root.querySelector('.pl-dialog');if(dial){
 const close=()=>p.act('cal:close');dial.addEventListener('cancel',ev=>{ev.preventDefault();close()});dial.addEventListener('click',ev=>{if(ev.target===dial){const r=dial.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)close()}});
 if(typeof dial.showModal==='function')dial.showModal();else dial.setAttribute('open','');
 }else if(p._returnCalFocus!=null){root.querySelector('[data-a="cal:'+p._returnCalFocus+'"]')?.focus({preventScroll:true});p._returnCalFocus=null}
}
export async function plannerAction(p,action){
 const [,kind,id]=action.split(':');
 if(kind==='day'&&/^[0-6]$/.test(id)){p.calDay=Number(id);p.calChosen=null;p.render();return}
 if(kind==='event'&&/^\d+$/.test(id)){p.calChosen=Number(id);p.render();return}
 if(kind==='close'){if(p.calChosen!=null){p._returnCalFocus='event:'+p.calChosen;p.calChosen=null}else{p._returnCalFocus='day:'+p.calDay;p.calDay=null}p.render();return}
 if(['prev','next','today'].includes(kind)){p.weekOffset=kind==='today'?0:(p.weekOffset||0)+(kind==='next'?1:-1);p.calChosen=null;p.calDay=null;p.weekEvents=[];p.weekMessage='Week laden…';p.weekLoadedAt=0;p.render()}
}
