'use strict';
const assert=require('node:assert/strict');
global.window={};require('./brokers.js');
const entries=window.PRIVACY_BROKERS;
assert.ok(Array.isArray(entries)&&entries.length>=8);
const ids=new Set();
const kinds=new Set(['registry','listing','deletion','sale-optout','privacy-guide']);
const methods=new Set(['form','portal','instructions']);
function checkedUrl(value){const u=new URL(value);assert.equal(u.protocol,'https:');assert.ok(!u.username&&!u.password&&!u.hash&&u.hostname.includes('.'));}
for(const e of entries){
 assert.match(e.id,/^[a-z][a-z0-9-]{2,80}$/);assert.ok(!ids.has(e.id));ids.add(e.id);
 assert.ok(e.name&&e.notes.en&&e.notes.ar&&e.regions.length);checkedUrl(e.source);assert.match(e.verified,/^\d{4}-\d{2}-\d{2}$/);
 assert.ok(e.actions.length);for(const a of e.actions){assert.ok(kinds.has(a.kind));assert.ok(methods.has(a.method));checkedUrl(a.url);}
}
assert.deepEqual(entries.find(x=>x.id==='california-drop').regions,['CA-US']);
console.log('Catalog valid: '+entries.length+' sourced entries.');
