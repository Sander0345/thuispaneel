import test from 'node:test';
import assert from 'node:assert/strict';
import {Controller} from '../web/controller.js';
import {weekRange,calendarLayout,agendaView,alarmView,plannerAction} from '../web/planner.js';
import {normalTime} from '../web/time-wheel.js';
const now=new Date('2026-12-11T12:00:00Z'),tz='Europe/Amsterdam';
const range=weekRange(now,tz);
const ev=(start,end,title='Voorbeeld')=>({title,start,end});
test('calendar navigates local Monday to Monday, including 167 and 169 hour weeks',()=>{
 assert.equal(range.first,'2026-12-07');assert.equal(range.after,'2026-12-14');assert.equal(range.start.toISOString(),'2026-12-06T23:00:00.000Z');
 assert.equal(weekRange(now,tz,-1).first,'2026-11-30');
 const dst=weekRange(new Date('2026-03-26T12:00:00Z'),tz), fall=weekRange(new Date('2026-10-22T12:00:00Z'),tz);
 assert.equal((dst.end-dst.start)/36e5,167);assert.equal((fall.end-fall.start)/36e5,169);
 assert.equal(weekRange(new Date('2026-12-06T23:50:00Z'),tz).first,'2026-12-07');
});
test('overlapping appointments share a column group; adjoining appointments get full width',()=>{
 const items=[ev('2026-12-09T08:00:00Z','2026-12-09T09:00:00Z'),ev('2026-12-09T08:15:00Z','2026-12-09T10:00:00Z'),ev('2026-12-09T10:00:00Z','2026-12-09T11:00:00Z')];
 const {columns}=calendarLayout(items,range,tz);assert.deepEqual(columns[2].map(x=>[x.col,x.total,x.start]),[[0,2,540],[1,2,555],[0,1,660]]);
});
test('multiday and overnight appointments are clipped per day and per week',()=>{
 let data=calendarLayout([ev('2026-12-05','2026-12-09','Vroeg'),ev('2026-12-08','2026-12-10','Midden'),ev('2026-12-09','2026-12-12','Later'),ev('2026-12-10T23:30:00','2026-12-11T00:45:00')],range,tz);
 assert.deepEqual(data.all.map(x=>[x.left,x.right,x.row]),[[0,2,0],[1,3,1],[2,5,0]]);
 assert.deepEqual(data.columns[3].map(x=>[x.start,x.end]),[[1410,1440]]);assert.deepEqual(data.columns[4].map(x=>[x.start,x.end]),[[0,45]]);
});
test('title and location in appointment details are escaped',()=>{
 let d=new Date();let r=weekRange(d,tz),event=ev(r.first,r.days[1],'<script>ongewenst</script>');event.location='<b>hier</b>';
 const c=new Controller(true),html=agendaView({c,weekEvents:[event],calChosen:0});
 assert.match(html,/&lt;script&gt;/);assert.match(html,/&lt;b&gt;/);assert.match(html,/Hele dag/);assert.doesNotMatch(html,/<script>|<b>hier/);
});
test('week service retrieves requested range through HA',async()=>{
 const c=new Controller(false);let path;c.hass={connected:true,states:{'input_text.tp_calendar':{state:'calendar.thuis'},'calendar.thuis':{state:'off'}},callApi:async(m,p)=>(path=p,[])};
 await c.agenda(range.start,range.end);const q=new URLSearchParams(path.split('?')[1]);assert.equal(q.get('start'),range.start.toISOString());assert.equal(q.get('end'),range.end.toISOString());
});
test('next, previous and today navigate and clear stale events',async()=>{let p={render(){},weekEvents:[1]};await plannerAction(p,'cal:next');assert.equal(p.weekOffset,1);assert.deepEqual(p.weekEvents,[]);await plannerAction(p,'cal:prev');assert.equal(p.weekOffset,0);await plannerAction(p,'cal:prev');await plannerAction(p,'cal:today');assert.equal(p.weekOffset,0)});
test('time wheel accepts 24-hour times, rejects invalid ones, and alarm has no step buttons',()=>{assert.equal(normalTime('0:00'),'00:00');assert.equal(normalTime('23:59'),'23:59');assert.equal(normalTime('24:00'),null);assert.equal(normalTime('07:60'),null);let c=new Controller(true),ui=alarmView({c,draft:{time:'06:45',enabled:true,duration:20,repeat:'Werkdagen'}});assert.match(ui,/<tp-time-wheel value="06:45"/);assert.match(ui,/Wekker opslaan/);assert.doesNotMatch(ui,/Minuut \+|Uur −|type="time"/);});
test('day headers open a list with touch targets for short or overlapping appointments',async()=>{
 let c=new Controller(true),r=weekRange(new Date(),tz),p={c,render(){},weekEvents:[ev(r.first+'T09:00:00',r.first+'T09:10:00','Korte afspraak')]};
 await plannerAction(p,'cal:day:0');assert.match(agendaView(p),/pl-dayentry/);await plannerAction(p,'cal:event:0');assert.match(agendaView(p),/aria-label="Afspraak"/);await plannerAction(p,'cal:close');assert.match(agendaView(p),/pl-day-dialog/);await plannerAction(p,'cal:close');assert.doesNotMatch(agendaView(p),/<dialog/);
});
