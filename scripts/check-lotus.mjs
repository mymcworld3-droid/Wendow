import assert from 'node:assert/strict';
import * as T from 'three';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {setupRig,animateYun,animateAccessories,poseLotusYun,lotusAnchor,LOTUS_COUNT} from '../src/motion.js';
import {createLotusPath} from '../src/lotus.js';
import {fromStory} from '../src/timing.js';
import {wagonZ,dialogue} from '../src/story.js';
globalThis.ProgressEvent??=class{constructor(t,i){Object.assign(this,i)}};
const b=await readFile(new URL('../assets/yun_zhi.glb',import.meta.url));
const yun=(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
const r=setupRig(yun),world=new T.Scene(),fx=createLotusPath(world);world.add(yun);
assert.equal(r.skirt.length,4);assert.equal(fx.flowers.length,LOTUS_COUNT);
for(const {o,attr} of r.skirt){
 const w=o.geometry.attributes.skinWeight;
 assert.ok(attr.count>200);
 for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-4);
}
let worst=0;
for(let j=1;j<LOTUS_COUNT-1;j++){
 const a=lotusAnchor(j),t=a.t;
 poseLotusYun(r,t,fromStory(t));fx.update(t);
 const foot=r.b['Foot_'+a.side].o.getWorldPosition(new T.Vector3());
 const error=foot.distanceTo(new T.Vector3(a.x,a.y+.145,a.z));worst=Math.max(worst,error);
 assert.ok(error<.025,'foot contact '+j+': '+error);
 assert.ok(fx.flowers[j].g.visible&&fx.flowers[j].g.scale.x>.98);
 fx.update(t-.30);assert.ok(fx.flowers[j].g.visible,'bloom precedes contact');
}
function signature(t){
 if(t<220.3)animateYun(r,t,wagonZ(t),fromStory(t));else poseLotusYun(r,t,fromStory(t));
 animateAccessories(r,'yun',t,fromStory(t));fx.update(t);yun.updateMatrixWorld(true);
 const out=[];
 for(const {o,attr} of r.skirt)for(let i=0;i<attr.count;i+=7){
  const p=o.getVertexPosition(i,new T.Vector3());assert.ok(p.toArray().every(Number.isFinite));out.push(...p.toArray());
 }
 return out;
}
let a=signature(224.15);for(let t=220.3;t<=238;t+=.10)signature(t);
signature(116);signature(100);assert.deepEqual(signature(224.15),a);
assert.equal(dialogue.length,64);
console.log('PASS: four skirt surfaces, '+(LOTUS_COUNT-2)+' exact lotus contacts; worst ankle target error '+worst.toFixed(4)+'; 178 sampled motion frames and deterministic seek');
