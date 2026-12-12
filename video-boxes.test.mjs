import {test} from 'node:test';import assert from 'node:assert/strict';import {inspectBoxes} from './video-boxes.mjs';
function box(type,size=8){const a=new Uint8Array(8);new DataView(a.buffer).setUint32(0,size);a.set([...type].map(c=>c.charCodeAt(0)),4);return a}
test('valid boxes',async()=>assert.deepEqual((await inspectBoxes(new Blob([box('moov'),box('mdat')]))).map(x=>x.type),['moov','mdat']));
test('reject invalid length',async()=>assert.rejects(inspectBoxes(new Blob([box('moov',99)]))));
test('reject missing media',async()=>assert.rejects(inspectBoxes(new Blob([box('moov')]))));
test('zero size final box',async()=>assert.equal((await inspectBoxes(new Blob([box('moov'),box('mdat',0),new Uint8Array(4)])))[1].size,12));
