import test from 'node:test';
import assert from 'node:assert/strict';
import {Controller} from '../web/controller.js';
import {all,parseWeather} from '../web/model.js';
import {masterButton,powerState,photoLayer,weatherBanner} from '../web/overview.js';
test('one home switch reflects lights and electronics, and preserves bedroom when arriving', async()=>{
 const c=new Controller(true);await c.quick(false);assert.equal(powerState(c).on,false);assert.match(masterButton(c),/data-a="quick:on"/);
 await c.quick(true);assert.equal(powerState(c).on,true);assert.match(masterButton(c),/data-a="quick:off"/);assert.equal(c.state('s1'),'off');await c.quick(false);await c.device('fan',true);assert.equal(powerState(c).on,true);
 assert.equal(all.every(k=>c.state(k)==='off'),true);
});
test('weather banner uses a real photo for supported codes and a rain layer only for rain',()=>{
 assert.match(photoLayer({code:61,isDay:false}),/photos\/rain.webp/);assert.match(photoLayer({code:61,isDay:false}),/class="rainfall"/);assert.match(photoLayer({code:45,isDay:true}),/photos\/fog.webp/);assert.doesNotMatch(photoLayer(null),/<img/);
});
test('hourly input is validated and daily fallback remains available',()=>{
 const w=parseWeather({current:{temperature_2m:4,weather_code:3,is_day:1},daily:{time:['2026-12-11'],temperature_2m_min:[0],temperature_2m_max:[6],weather_code:[3]},hourly:{time:['2026-12-11T13:00','2026-12-11T14:00'],temperature_2m:[0,null],weather_code:[3,45],is_day:[1,1]}});
 assert.equal(w.hours.length,1);assert.equal(w.hours[0].temp,0);assert.equal(w.days[0].code,3);
 assert.match(weatherBanner({wx:w,c:new Controller(true)}),/Culemborg/);
});
test('the browser loads one version of all dashboard modules after an upgrade',async()=>{
 const fs=await import('node:fs/promises');const folder=new URL('../web/',import.meta.url),entry=await fs.readFile(new URL('../index.html',import.meta.url),'utf8'),ver=entry.match(/paneel\.js\?v=([\d.]+)/)[1];
 for(const file of (await fs.readdir(folder)).filter(f=>f.endsWith('.js'))){
 const src=await fs.readFile(new URL(file,folder),'utf8');for(const m of src.matchAll(/(?:\bfrom\s+|\bimport\s+)['"](\.\/[^'"]+\.js[^'"]*)['"]/g))assert.ok(m[1].endsWith('?v='+ver),file+' imports '+m[1]);}
});
