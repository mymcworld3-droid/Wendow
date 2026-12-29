import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {auraState,createRevealAura,revealShot,AURA_BEGIN,AURA_END,REVEAL_BEAT,VERDICT_BEAT} from '../src/aura.js';
import {setupRig,poseLotusYun,lotusPath,animateAccessories} from '../src/motion.js';
import {dialogue} from '../src/story.js';
import {fromStory} from '../src/timing.js';
globalThis.ProgressEvent??=class{constructor(t,i){Object.assign(this,i)}};
const b=await readFile(new URL('../assets/yun_zhi.glb',import.meta.url));
const {scene:yun}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
const world=new T.Scene();world.add(yun);
const rig=setupRig(yun),a=createRevealAura(world);
assert.equal(a.root.parent,world);assert.notEqual(a.root.parent,yun);
const sample=t=>{
 const pos=lotusPath(t);a.update(t,pos);world.updateMatrixWorld(true);
 assert.ok(a.root.position.distanceTo(new T.Vector3(pos.x,pos.y,pos.z))<1e-8);
 assert.equal(a.root.visible,auraState(t).level>.0001);
 const state=[];a.root.traverse(o=>{
  assert.ok([...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()].every(Number.isFinite));
  state.push(o.visible,...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray());
  if(o.geometry){const p=o.geometry.attributes.position;if(p)assert.ok(p.array.every(Number.isFinite));}
  if(o.material?.uniforms?.alpha)state.push(o.material.uniforms.alpha.value);
  if(typeof o.material?.opacity==='number')state.push(o.material.opacity);
  if(o.isLight){assert.ok(o.intensity>=0&&o.intensity<11);state.push(o.intensity);}
 });state.push(...a.stars.geometry.attributes.position.array);return state;
};
for(const t of [0,115,186,AURA_BEGIN, AURA_END,244]){sample(t);assert.equal(a.root.visible,false);}
assert.ok(auraState(230.8).level>.95);
assert.ok(auraState(REVEAL_BEAT).power>auraState(REVEAL_BEAT-1).power+.16);
assert.ok(auraState(VERDICT_BEAT).power>auraState(VERDICT_BEAT-1).power+.08);
for(const beat of [REVEAL_BEAT,VERDICT_BEAT]){
 sample(beat-.01);assert.equal(a.ripples.filter(r=>r.beat===beat)[0].g.visible,false);
 sample(beat+.1);const r=a.ripples.find(r=>r.beat===beat);assert.ok(r.g.visible&&r.core.opacity>0);const scale=r.g.scale.x;
 sample(beat+.6);assert.ok(r.g.scale.x>scale);
 sample(beat+1.26);assert.equal(r.g.visible,false);
}
const camera=new T.PerspectiveCamera(42,16/9,.1,160);
for(let t=230.4;t<238.1;t+=.08){
 poseLotusYun(rig,t,fromStory(t));animateAccessories(rig,'yun',t,fromStory(t));sample(t);
 const shot=revealShot(t);camera.position.set(...shot.position);camera.lookAt(...shot.target);camera.fov=shot.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 const root=yun.position,head=rig.b.Head.o.getWorldPosition(new T.Vector3()).project(camera),
 crown=root.clone().add(new T.Vector3(0,3.25,0)).project(camera),feet=root.clone().add(new T.Vector3(0,.12,0)).project(camera);
 assert.ok(Math.abs(head.x)<.14&&Math.abs(head.y)<.83,'head composition '+t);
 if(shot.kind==='verdict-wide')assert.ok(crown.y<.92&&feet.y>-.94,'full-figure verdict shot '+t);
 if(shot.kind==='declaration-close')assert.ok(crown.y<.99,'close-up crown '+t);
 // Aura lies deeper than the face, so the head/torso depth-occlude the rings.
 const halo=a.halo.getWorldPosition(new T.Vector3()).project(camera);
 assert.ok(halo.z>head.z&&Math.abs(halo.x)<.3);
}
const sig=sample(232.27);sample(238.8);sample(0);assert.deepEqual(sample(232.27),sig);
assert.equal(dialogue.length,64);assert.ok(dialogue.find(x=>x[0]===230.4&&x[2]==='yun'));assert.ok(dialogue.find(x=>x[0]===233.9&&x[2]==='yun'));
console.log('PASS: 2 timed aura accents, world-anchored halo behind character, deterministic particle/ribbon state, low-angle camera framing, no pre/post reveal visibility, 64 cues');
