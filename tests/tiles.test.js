import test from 'node:test';
import assert from 'node:assert/strict';
import {Controller} from '../web/controller.js';
import {homeTiles, roomTiles, lockFor, dimmable, groupLevel, HoldGesture, HOLD_MS} from '../web/tiles.js';
import {spots,tvLights,demoState} from '../web/model.js';

const demo=()=>{const c=new Controller(true);c.mem=demoState();return c};
function live() {
 const c=new Controller(false),calls=[];
 const state=(id,value,attributes={})=>c.hass.states[id]={state:value,attributes};
 c.hass={connected:true,states:{},callService:async(...a)=>calls.push(a)};
 const link=(key,id,value,attrs)=>{state('input_text.tp_'+key,id);state(id,value,attrs)};
 return {c,link,calls};
}
test('six separate power tiles and accessible detail buttons, with grouped dimmers on the overview',()=>{
 const html=homeTiles(demo());
 assert.equal((html.match(/data-tpower="/g)||[]).length,6);
 assert.equal((html.match(/aria-haspopup="dialog"/g)||[]).length,6);
 assert.match(html,/data-tpower="fan"[^>]+aria-label="Plafondventilator/);
 assert.match(html,/data-tdim="w1,w2,w3,w4"/);
 assert.match(html,/data-tdim="s1,s2,slamp"/);
 assert.match(html,/data-tdim="strip,play1,play2"/);
 assert.match(html,/data-tdim="fan" data-kind="fan"/);
});
test('TV-only sync leaves living room spots actionable and locks only the entertainment group',()=>{
 const c=demo();c.mem.sync='tv';assert.equal(lockFor(c,spots),false);assert.equal(lockFor(c,tvLights),true);
 assert.match(homeTiles(c),/data-tpower="tv"[^>]+aria-disabled="true"/);
 assert.match(homeTiles(c),/data-tpower="woon"[^>]+aria-disabled="false"/);
 c.mem.sync='other';assert.equal(lockFor(c,spots),true);c.mem.sync='all';assert.equal(lockFor(c,spots),true);assert.equal(lockFor(c,['s1']),false);
});
test('group brightness uses values reported by the active lights and never invents live values',()=>{
 const {c,link}=live();link('w1','light.a','on',{supported_color_modes:['color_temp'],brightness:255});
 link('w2','light.b','on',{supported_color_modes:['brightness'],brightness:128});
 link('w3','light.c','off',{supported_color_modes:['hs']});
 link('w4','light.d','on',{supported_color_modes:['onoff']});
 assert.equal(dimmable(c,'w4'),false);assert.equal(groupLevel(c,spots),75);
 delete c.hass.states['light.a'].attributes.brightness;assert.equal(groupLevel(c,['w1']),null);
 assert.equal(groupLevel(c,['w3']),0);
});
test('per-lamp and group dimming change exactly the chosen lights',async()=>{
 const c=demo();await c.lights(['s1','s2','slamp'],true,32);await c.lights(['s1'],true,84);assert.equal(c.mem.levels.s1,84);assert.equal(c.mem.levels.s2,32);assert.equal(c.mem.levels.slamp,32);assert.equal(groupLevel(c,['s1','s2','slamp']),49);
});
test('fan percentage uses native HA action and is absent on binary fans',async()=>{
 const {c,calls,link}=live();link('fan','fan.plafond','off',{supported_features:16});
 assert.doesNotMatch(homeTiles(c),/data-tdim="fan"/);await assert.rejects(c.setFanLevel(67));assert.equal(calls.length,0);
 c.hass.states['fan.plafond'].attributes={supported_features:49,percentage_step:33.333};
 assert.match(homeTiles(c),/data-tdim="fan" data-kind="fan" min="0" max="3"/);
 await c.setFanLevel(67);assert.deepEqual(calls,[['fan','set_percentage',{entity_id:'fan.plafond',percentage:67}]]);
 await assert.rejects(c.setFanLevel(101));await assert.rejects(c.setFanLevel(-3));
});
test('press-hold opens once and consumes the compatibility click, but a normal tap remains a toggle',()=>{
 let tick,cleared=false,names=[];const gesture=new HoldGesture(k=>names.push(k),{set(fn,ms){assert.equal(ms,HOLD_MS);tick=fn;cleared=false;return 1},clear(){cleared=true}});
 gesture.start('slaap',3,10,20);gesture.finish(3);assert.ok(cleared);assert.equal(gesture.consume(),false);
 gesture.start('woon',4,10,20);tick();gesture.finish(4);assert.deepEqual(names,['woon']);assert.equal(gesture.consume(),true);assert.equal(gesture.consume(),false);
 gesture.start('tv',5,0,0);gesture.move(6,90,90);assert.equal(cleared,false);gesture.move(5,0,15);assert.equal(cleared,true);assert.equal(gesture.consume(),true);
});
test('room controls keep living room sync scenes, TV control and dedicated bedroom fan',()=>{
 const c=demo();assert.match(roomTiles(c,'woon'),/data-a="sync:all"/);assert.match(roomTiles(c,'woon'),/data-a="device:lg"/);assert.match(roomTiles(c,'slaap'),/data-a="device:apple"/);assert.match(roomTiles(c,'slaap'),/data-tpower="fan"/);assert.equal(roomTiles(c,'unknown'),'');
});
