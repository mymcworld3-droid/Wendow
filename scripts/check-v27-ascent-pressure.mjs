import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {auraState,ascentShot,createRevealAura,AURA_BEGIN,HALO_BEGIN,AURA_END} from '../src/aura.js';
import {lotusPath,lotusAnchor,LOTUS_COUNT,setupRig,poseLotusYun,animateAccessories} from '../src/motion.js';
import {createLotusPath} from '../src/lotus.js';
import {fromStory} from '../src/timing.js';
globalThis.ProgressEvent??=class{constructor(t,i){Object.assign(this,i)}};
const w=new T.Scene(),fx=createLotusPath(w),a=createRevealAura(w);
assert.equal(auraState(AURA_BEGIN-.1).darkness,0);
assert.ok(auraState(AURA_BEGIN+.4).darkness>.1);
assert.ok(auraState(AURA_BEGIN+1).level>.38);
let previous=0;
for(let t=AURA_BEGIN;t<230.38;t+=.05){
 const s=auraState(t);assert.ok(s.darkness>=previous-1e-9);previous=s.darkness;
 a.update(t,lotusPath(t));if(t<HALO_BEGIN)assert.equal(a.halo.visible,false);
}
assert.ok(auraState(228.8).darkness>.75);
assert.equal(auraState(232.05).darkness,1);
assert.equal(auraState(AURA_END).darkness,0);
for(let j=0;j<LOTUS_COUNT;j++){
 const p=lotusAnchor(j),f=fx.flowers[j];
 assert.equal(f.wave.parent,w);
 fx.update(p.t-.02);assert.equal(f.wave.visible,false);
 fx.update(p.t+.18);assert.ok(f.wave.visible&&f.waveCore.material.opacity>0);
 const s=f.wave.scale.x;
 fx.update(p.t+.65);assert.ok(f.wave.visible&&f.wave.scale.x>s);
 assert.ok(f.wave.position.distanceTo(new T.Vector3(p.x,p.y-.105,p.z))<1e-7);
 fx.update(p.t+1.36);assert.equal(f.wave.visible,false);
}
const sig=t=>{fx.update(t);a.update(t,lotusPath(t));return JSON.stringify([auraState(t),fx.flowers.map(f=>[f.wave.visible,f.wave.scale.x,f.waveCore.material.opacity]),a.halo.visible]);};
const initial=sig(225.9);sig(235);sig(0);assert.equal(sig(225.9),initial);
const b=await readFile(new URL('../assets/yun_zhi.glb',import.meta.url));
const yun=(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;w.add(yun);
const rig=setupRig(yun),cam=new T.PerspectiveCamera(40,16/9,.1,160);
let maxY=-1,minY=1,maxX=0;
for(let t=AURA_BEGIN;t<230.4;t+=.04){
 poseLotusYun(rig,t,fromStory(t));animateAccessories(rig,'yun',t,fromStory(t));
 const s=ascentShot(t,lotusPath(t));cam.position.set(...s.position);cam.lookAt(...s.target);cam.fov=s.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 const c=yun.position.clone().add(new T.Vector3(0,3.25,0)).project(cam),f=yun.position.clone().add(new T.Vector3(0,.12,0)).project(cam),h=rig.b.Head.o.getWorldPosition(new T.Vector3()).project(cam);
 maxY=Math.max(maxY,c.y);minY=Math.min(minY,f.y);maxX=Math.max(maxX,Math.abs(h.x));
 assert.ok(c.y<.96&&f.y>-.96&&Math.abs(h.x)<.28,'ascent framing '+t+' '+c.y+' '+f.y+' '+h.x);
}
console.log('PASS: early pressure, progressive darkness, halo reserved for reveal, 9 world-anchored expanding waves, deterministic seeks, full-figure ascent framing', {maxY,minY,maxX,ascentPlayback:fromStory(AURA_BEGIN)});
