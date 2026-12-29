import assert from 'node:assert/strict';
import {expression} from '../src/expressions.js';
import {dialogue} from '../src/story.js';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
globalThis.ProgressEvent??=class {constructor(t,i){Object.assign(this,i)}};
for(const [role,file] of [['lu','lu_yang'],['meng','meng_jingzhou'],['yun','yun_zhi']]){
 const buffer=await readFile(new URL('../assets/'+file+'.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength),'');
 let iris=null;scene.traverse(o=>{if(o.material?.name==='neutral iris L')iris=o.material.color;});
 assert.ok(iris,role+' iris');
 if(role==='lu')assert.ok(iris.r>iris.g*1.8&&iris.g>iris.b);
 else if(role==='meng')assert.ok(iris.b>iris.g*2&&iris.g>iris.r*2);
 else assert.ok(iris.b>iris.g&&iris.g>iris.r&&iris.r>.25);
}
const seen=new Set();
for(let t=0;t<=244;t+=.025){
 const e=expression('meng',t);seen.add(e.name);
 assert.ok(Object.values(e).slice(1).every(Number.isFinite));
 assert.ok(e.open>=.49&&e.open<=1.27&&e.lid<=.49&&e.smile<=.76&&e.shock<=.65);
}
for(const name of ['warm_amused','earnest','inquisitive','wry','caught_off_guard'])assert.ok(seen.has(name));
assert.ok(Math.abs(expression('meng',37.4).smile-expression('meng',79).smile)>.12);
assert.equal(dialogue.length,64);
console.log('PASS: three distinct Blender iris colors, five nuanced Meng reaction poses, bounded emotional range across 9760 samples, all 64 cues intact');
