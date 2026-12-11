import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {atmosphere, installPoppins} from '../web/atmosphere.js';

test('WMO weather maps to local WebP files and appropriate motion', () => {
  for (const [code,isDay,kind,motion] of [
    [0,true,'clear','none'], [1,true,'partial','none'], [2,true,'partial','none'],
    [0,false,'night','none'], [3,false,'clouds','none'], [45,true,'fog','none'],
    [48,false,'fog','none'], [63,false,'rain','rain'], [82,true,'rain','rain'],
    [71,true,'snow','snow'], [86,true,'snow','snow'], [95,false,'storm','rain']
  ]) {
    const f=atmosphere({code,isDay});
    assert.equal(f.kind,kind); assert.equal(f.motion,motion); assert.equal(f.night,!isDay);
    assert.equal(readFileSync(new URL(f.url)).toString('ascii', 8, 12),'WEBP');
  }
  for(const w of [null, {}, {code:100}]) assert.equal(atmosphere(w).url, null);
});

test('fonts register once per document with all four real local WOFF2 weights', () => {
  const fonts=[];
  const doc={defaultView:{ FontFace: class {constructor(f,s,d){this.src=s;this.weight=d.weight;this.family=f;}}},fonts:{add:f=>fonts.push(f)}};
  assert.equal(installPoppins(doc),true); assert.equal(installPoppins(doc),true);
  assert.deepEqual(fonts.map(f=>f.weight),['400','500','600','700']);
  for (const f of fonts) {
    assert.equal(f.family,'Thuis Poppins');
    const href=f.src.match(/url\("([^"]+)"\)/)[1];
    assert.equal(readFileSync(new URL(href)).toString('ascii',0,4),'wOF2');
  }
});
