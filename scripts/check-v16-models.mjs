import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {setupRig,animateLu,animateMeng,animateYun,animateAccessories} from '../src/motion.js';
import {wagonZ,dialogue} from '../src/story.js';
import {fromStory} from '../src/timing.js';
globalThis.ProgressEvent ??= class ProgressEvent {constructor(type,init){this.type=type;Object.assign(this,init)}};
for(const [file,role,pose] of [['lu_yang','lu',animateLu],['meng_jingzhou','meng',animateMeng],['yun_zhi','yun',animateYun]]){
 const b=await readFile(new URL('../assets/'+file+'.glb',import.meta.url));
 const scene=(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
 const r=setupRig(scene),details=[];
 scene.traverse(o=>{if(o.isMesh&&o.name.startsWith('V16_Detail_'))details.push(o)});
 assert.ok(details.length>=18,file+' detail count');
 const covered=new Set();
 for(const m of details){
  assert.ok(m.isSkinnedMesh,m.name+' must be skinned');
  const pos=m.geometry.attributes.position,w=m.geometry.attributes.skinWeight,ix=m.geometry.attributes.skinIndex;
  assert.ok(pos&&w&&ix,'complete skin geometry');
  for(let i=0;i<pos.count;i++){
   assert.ok([pos.getX(i),pos.getY(i),pos.getZ(i)].every(Number.isFinite));
   assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-4);
   let bn=m.skeleton.bones[ix.getX(i)].name;
   assert.ok(m.name.includes(bn),m.name+' attached to '+bn);
   covered.add(bn);
  }
 }
 for(const bn of ['Head','Torso','Pelvis','Forearm_L','Forearm_R',...(role==='yun'?[]:['Leg_L','Leg_R']),'Foot_L','Foot_R'])assert.ok(covered.has(bn),file+' missing '+bn);
 if(role==='yun'){assert.ok(covered.has('Ornament_L')&&covered.has('Ornament_R'));assert.equal(r.skirt.length,4,'four new layered skirt surfaces replace the separate thigh panels');}
 let checked=0;
 for(const t of [0,7.7,20,35,98,109.65,127,156,191,220.3,235]){
  pose(r,t,wagonZ(t),fromStory(t));animateAccessories(r,role,t,fromStory(t));scene.updateMatrixWorld(true);
  for(const m of details){
   const n=m.geometry.attributes.position.count;
   for(const i of [0,Math.floor(n/2),n-1]){
    const v=new T.Vector3();m.getVertexPosition(i,v);m.localToWorld(v);
    assert.ok(v.toArray().every(Number.isFinite));checked++;
   }
  }
 }
 console.log(file,details.length,'detail collections,',covered.size,'correct bone attachments,',checked,'animated geometry samples checked');
}
assert.equal(dialogue.length,64);
console.log('PASS: V16 costume detail meshes are skinned through walking, seated, listening and finale poses; 64 dialogue cues unchanged');
