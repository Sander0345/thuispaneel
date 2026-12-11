import test from 'node:test';
import assert from 'node:assert/strict';
import {Controller} from '../web/controller.js';
import {rooms} from '../web/model.js';
import {weekRange} from '../web/planner.js';
globalThis.HTMLElement=class {};
globalThis.window={};
globalThis.customElements={get(){return null},define(){}};
const {ThuisPaneel}=await import('../web/paneel.js');
function page(demo=true){
 const p=Object.create(ThuisPaneel.prototype);
 Object.assign(p,{cfg:{view:'home'},c:new Controller(demo),events:[],agMsg:'Geen afspraken',wxMsg:'Weer niet bereikbaar'});
 return p;
}
test('all pages render in demo and with a new unconfigured Home Assistant',()=>{
 for (const demo of [true,false]){
 const p=page(demo);for(const view of ['home','agenda','alarm','settings','weather','bedside'])assert.ok(p[view]().length>100,view);
 for(const room of rooms)assert.ok(p.room(room).includes(room.name));
 if(demo)assert.match(p.settings(),/installatie/i);else assert.match(p.settings(),/Pakket ontbreekt/);
 }});
test('unknown weather never presents a made-up temperature',()=>{let p=page();assert.match(p.home(),/Weer niet bereikbaar/);assert.doesNotMatch(p.weather(),/NaN|undefined/);});
test('event titles remain escaped HTML in the actual page',()=>{let p=page();let r=weekRange();p.events=[{start:r.first,end:r.days[2],title:'<button>voorbeeld</button>'}];assert.match(p.agenda(),/&lt;button&gt;/);assert.match(p.agenda(),/Hele dag/);});
