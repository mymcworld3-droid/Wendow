import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {setupRig,animateLu,animateMeng,animateYun,animateAccessories} from '../src/motion.js';
import {wagonZ,dialogue} from '../src/story.js';
import {fromStory} from '../src/timing.js';
globalThis.ProgressEvent ??= class ProgressEvent {constructor(type,init){this.type=type;Object.assign(this,init)}};
const load=async name=>{const b=await readFile(new URL('../assets/'+name+'.glb',import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene};
for(const [file,role,anim] of [['lu_yang','lu',animateLu],['meng_jingzhou','meng',animateMeng],['yun_zhi','yun',animateYun]]){
 const model=await load(file),r=setupRig(model);
 assert.ok(r.b.HairTail);
 if(role==='yun')assert.ok(r.b.Ornament_L&&r.b.Ornament_R);
 const t=role==='yun'?125:45;
 const take=(time)=>{anim(r,time,wagonZ(time),fromStory(time));animateAccessories(r,role,time,fromStory(time));return r.b.HairTail.o.quaternion.toArray()};
 const a=take(t),b=take(t+1),c=take(t);
 assert.ok(a.every(Number.isFinite));assert.notDeepEqual(a,b);assert.deepEqual(a,c);console.log(file,'secondary hair motion and deterministic seek passed');
}
const w=await load('carriage_horse'),c=w.getObjectByName('Carriage');
assert.ok(c&&w.getObjectByName('Horse'));
let lattice=0; c.traverse(o=>{if(o.name.includes('window_lattice_rail'))lattice++});
assert.ok(lattice>=12,'new window lattice exists');
assert.equal(dialogue.length,64);
console.log('PASS: detailed carriage, original horse and 64 subtitle cues');
