import assert from 'node:assert/strict';
import * as T from 'three';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {setupRig,poseLotusYun,lotusPath,LOTUS_START,LOTUS_ARRIVE} from '../src/motion.js';
import {fromStory} from '../src/timing.js';
globalThis.ProgressEvent??=class{constructor(t,i){Object.assign(this,i)}};
const buf=await readFile(new URL('../assets/yun_zhi.glb',import.meta.url));
const {scene}=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
const r=setupRig(scene),v=()=>new T.Vector3(),at=o=>o.getWorldPosition(v());
let maxBend=0,maxSwing=0,aligned=0,total=0;
function pose(t){poseLotusYun(r,t,fromStory(t));return ['L','R'].map(side=>{const {A,C,D}=r.chain['Arm_'+side];const upper=at(C).sub(at(A)),lower=at(D).sub(at(C)),wrist=at(D).sub(at(A));return {bend:upper.angleTo(lower),wrist};});}
for(let t=LOTUS_START+.5;t<LOTUS_ARRIVE-.55;t+=.025){
 const p=pose(t),phase=lotusPath(t).p*Math.PI;
 for(const {bend,wrist} of p){
  maxBend=Math.max(maxBend,bend);maxSwing=Math.max(maxSwing,Math.abs(wrist.z));
  assert.ok(bend<.24,'elbow almost straight '+bend);
  assert.ok(wrist.y<-.80,'hands below shoulders');
  assert.ok(Math.abs(wrist.z)<.13,'small pendulum swing');
 }
 const step=Math.cos(phase);
 if(Math.abs(step)>.25){total++;if((p[0].wrist.z-p[1].wrist.z)*step<0)aligned++;}
}
assert.ok(maxSwing>.06);assert.ok(aligned/total>.95,'arms counterbalance alternating steps');
const sig=t=>pose(t).map(p=>[p.bend,...p.wrist.toArray()]);
const a=sig(224.2);sig(235);sig(221);assert.deepEqual(sig(224.2),a);
console.log('PASS: relaxed elbow, downward wrist, subtle opposite-foot swing; max elbow bend '+(maxBend*180/Math.PI).toFixed(1)+' degrees, max forward/back wrist offset '+maxSwing.toFixed(3)+'m, deterministic seek');
