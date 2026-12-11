import test from 'node:test';
import assert from 'node:assert/strict';
import {NightMode,ScreenLux,nightTick,nightAct,nightDisconnect,nightView,isLuxEntity,luxNumber} from '../web/night.js';
import fs from 'node:fs';

test('lux requires a finite nonnegative reading, including real zero',()=>{
 for(const bad of [false,true,'',null,'  ','unavailable','unknown',-1,NaN,Infinity,[],{}])assert.equal(luxNumber(bad),null);
 assert.equal(luxNumber(0),0);assert.equal(luxNumber(' 0.4 '),.4);
 const ent=(cl,unit,id='sensor.x')=>({entity_id:id,attributes:{device_class:cl,unit_of_measurement:unit}});
 assert.equal(isLuxEntity(ent('illuminance','lx')),true);assert.equal(isLuxEntity(ent(null,'lux')),true);
 assert.equal(isLuxEntity(ent('temperature','lx')),false);assert.equal(isLuxEntity(ent('illuminance','fc')),false);assert.equal(isLuxEntity(ent('illuminance','lx','light.foo')),false);
});
test('blackout requires sustained darkness, hysteresis avoids flashing and light automatically restores',()=>{
 const n=new NightMode(),s=(lux,now)=>n.update({lux,source:'sensor.lux',now});
 assert.equal(s(.4,100),false);assert.equal(s(1.9,6000),false);
 assert.equal(s(1,10000),false);assert.equal(s(1,17999),false);assert.equal(s(1,18000),true);
 assert.equal(s(2,20000),true);assert.equal(s(5,21000),true);assert.equal(s(3.9,23500),true);
 assert.equal(s(4,24000),true);assert.equal(s(4,27000),false);
});
test('missing sensor never triggers auto-black and a lost sensor recovers a usable screen',()=>{
 const n=new NightMode();assert.equal(n.update({lux:null,now:0}),false);assert.equal(n.update({lux:null,now:100000}),false);
 n.update({lux:0,source:'a',now:110000});assert.equal(n.update({lux:0,source:'a',now:118000}),true);assert.equal(n.update({lux:null,source:'a',now:118001}),false);
});
test('manual blackout works without a sensor; tap reveals, actual dawn outranks manual as well as sensor darkness',()=>{
 const n=new NightMode();n.blank();assert.equal(n.update({lux:null,now:0}),true);
 n.touch(100);assert.equal(n.update({lux:null,now:100}),false);assert.equal(n.update({lux:null,now:90000}),false);
 n.update({lux:0,source:'a',now:100000});n.update({lux:0,source:'a',now:108000});n.touch(120000);
 assert.equal(n.update({lux:0,source:'a',now:179999}),false);assert.equal(n.update({lux:0,source:'a',now:180000}),true);
 n.blank();assert.equal(n.update({lux:0,source:'a',wake:true,now:180001}),false);
 assert.equal(n.update({active:false,lux:0,now:180002}),false);assert.equal(n.update({lux:null,now:180003}),false);
});
test('native ambient sensor uses actual readings only and releases denied or stopped sensors',()=>{
 let mock=null;class S{constructor(){mock=this}start(){this.started=true}stop(){this.stopped=true}}
 let s=new ScreenLux();s.start({isSecureContext:false,AmbientLightSensor:S});assert.equal(mock,null);
 s.stop();s.start({isSecureContext:true,AmbientLightSensor:S});assert.ok(mock.started);assert.equal(s.value,null);
 mock.illuminance=0;mock.onreading();assert.equal(s.value,0);mock.onerror();assert.equal(s.value,null);assert.ok(mock.stopped);assert.equal(mock.onreading,null);
 s.stop();s.start({isSecureContext:true,AmbientLightSensor:class{constructor(){throw Error('denied')}}});assert.equal(s.value,null);
});
function mockPanel(view='nest',demo=false){
 const attrs={};const p={cfg:{view},page:'nest',nest:true,c:{demo,online:true,map:()=> 'sensor.lux',states:{'sensor.lux':{state:'0',attributes:{device_class:'illuminance',unit_of_measurement:'lx'}}},alarm:{enabled:true,time:'07:30'}},date:()=>'vrijdag 11 december',time:()=>'05:00',badge:()=>'<span>Demo</span>',toggleAttribute:(k,v)=>attrs[k]=v,q:()=>null};p.tick=()=>nightTick(p,false);return [p,attrs];
}
test('only the dedicated Nest view consults lighting; the hallway does not use a sensor or change alarm',()=>{
 let [p]=mockPanel('home');p.c.map=()=>{throw Error('sensor accessed by hallway')};nightTick(p,false);p.nest=false;p.page='home';nightTick(p,false);assert.equal(nightAct(p,'night:black'),true);nightDisconnect(p);
 let [dedicated,a]=mockPanel();assert.equal(nightAct(dedicated,'night:black'),true);assert.equal(a['night-black'],true);nightTick(dedicated,true);assert.equal(a['night-black'],false);assert.equal(dedicated.c.alarm.time,'07:30');nightDisconnect(dedicated);
});
test('night clock shows subdued real weather with no invented measurement; blank screen uses an accessible full-frame button',()=>{
 const [p]=mockPanel();let s=nightView(p,'https://example.test/cloud.jpg');assert.doesNotMatch(s,/class="night-photo"/);assert.match(s,/Toon de klok en bediening/);assert.match(s,/data-clock/);
 p.wx={seen:Date.now(),temp:0,code:0,isDay:false,label:'Helder'};s=nightView(p,'https://example.test/sky.jpg');assert.match(s,/class="night-photo"/);assert.match(s,/0°/);
 const y=fs.readFileSync(new URL('../ha/thuispaneel.yaml',import.meta.url),'utf8');assert.match(y,/^  tp_lux:/m);
});
