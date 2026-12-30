import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {roadShot,heldSpeaker,applyShot,REELS_ASPECT} from '../src/cinematography.js';
import {dialogue,wagonZ} from '../src/story.js';
import {setupRig,animateLu,animateMeng,animateYun} from '../src/motion.js';
import {fromStory} from '../src/timing.js';
globalThis.ProgressEvent??=class{constructor(t,i){Object.assign(this,i)}};
async function model(name){const b=await readFile(new URL('../assets/'+name+'.glb',import.meta.url));return(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;}
const [lu,meng,yun]=await Promise.all(['lu_yang','meng_jingzhou','yun_zhi'].map(model));
function names(m){const n=[];m.traverse(o=>n.push(o.name));return n;}
const mn=names(meng),yn=names(yun);
assert.equal(mn.filter(n=>n.includes('V30_curtain_fringe')).length,8);
assert.equal(mn.filter(n=>n.includes('V30_forehead_gold_chain_link')).length,11);
assert.equal(mn.filter(n=>n.includes('V30_high_ponytail')).length,3);
assert.equal(mn.filter(n=>n.includes('V30_gold_ponytail_hairpin')).length,1);
assert.ok(!mn.some(n=>/diadem|azure_crown|small_crown_jade|blue_asymmetric_swept/.test(n)));
assert.ok(!yn.some(n=>/crescent_crown|crown_amethyst|lotus_crown_petal|draped_hair_chain/.test(n)));
assert.equal(yn.filter(n=>n.includes('V30_silver_pin_flower')).length,6);
assert.equal(yn.filter(n=>n.includes('V30_pin_flower_pearl')).length,2);
assert.equal(yn.filter(n=>n.includes('V30_silver_hair_pin')).length,1);
const rigs={lu:setupRig(lu),meng:setupRig(meng),yun:setupRig(yun)},cam=new T.PerspectiveCamera(48,REELS_ASPECT,.1,160);
for(let t=45.9;t<47.49;t+=.025){
 const w=wagonZ(t),p=animateLu(rigs.lu,t,w,fromStory(t));animateMeng(rigs.meng,t,w,fromStory(t));
 const shot=roadShot(t,{wagz:w,lux:p.x,luz:p.z});
 assert.equal(heldSpeaker(t),'lu');assert.equal(shot.kind,'lu');applyShot(cam,shot);cam.updateMatrixWorld(true);
 const center=rigs.lu.b.Head.o.getWorldPosition(new T.Vector3()).project(cam);
 assert.ok(Math.abs(center.x)<.25 && Math.abs(center.y)<.70);
}
let maxY=-1,minX=1,maxX=-1;
for(const c of dialogue.filter(c=>c[2]==='meng'&&c[0]>=30.2&&c[1]<97.7||c[2]==='meng'&&c[0]>=116.4&&c[1]<186.8||c[2]==='yun'&&c[0]>=116.4&&c[1]<186.8)){
 for(const t of [c[0]+.03,(c[0]+c[1])/2,c[1]-.03]){
  const w=wagonZ(t),p=animateLu(rigs.lu,t,w,fromStory(t));animateMeng(rigs.meng,t,w,fromStory(t));animateYun(rigs.yun,t,w,fromStory(t));
  const s=roadShot(t,{wagz:w,lux:p.x,luz:p.z,vision:false});
  if(s.kind!==c[2])continue;
  const char=c[2]==='meng'?meng:yun;applyShot(cam,s);cam.updateMatrixWorld(true);char.updateMatrixWorld(true);
  char.traverse(o=>{
   if(!o.isSkinnedMesh||!/V30_(gold_ponytail_hairpin|gold_hairpin_finial|gathered_ponytail_base|ponytail_cloth_tie|silver_hair_pin|silver_pin_flower|pin_flower_pearl)/.test(o.name))return;
   const a=o.geometry.attributes.position;
   for(let i=0;i<a.count;i+=3){
    const v=new T.Vector3().fromBufferAttribute(a,i);o.applyBoneTransform(i,v);o.localToWorld(v);v.project(cam);
    maxY=Math.max(maxY,v.y);minX=Math.min(minX,v.x);maxX=Math.max(maxX,v.x);
   }
  });
 }
}
assert.ok(maxY<.99&&minX>-.99&&maxX<.99,'hairpin clipped: '+[minX,maxX,maxY]);
console.log('PASS: new hair and jewellery, Lu backstory held to next cue, ornament portrait bounds',minX.toFixed(3),maxX.toFixed(3),maxY.toFixed(3));
