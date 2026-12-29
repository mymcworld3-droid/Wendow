import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createNPCFactory,ALL_PALETTES,APPLICANT_PALETTES,CORE_PALETTES,ELDER_PALETTE,poseNPC,drawNPCFace} from '../src/npcs.js';
import {createFinale} from '../src/finale.js';
import {setupRig} from '../src/motion.js';
import {createHorseMotion} from '../src/horse.js';
import {createFace} from '../src/faces.js';
import {dialogue} from '../src/story.js';
import {fromStory} from '../src/timing.js';
globalThis.ProgressEvent??=class{constructor(type,init){Object.assign(this,init)}};
// Minimal canvas for CPU-side scene integration. This verifies all calls and
// texture update paths, without claiming to render WebGL.
const gradient={addColorStop(){}};
const context=new Proxy({}, {get:(o,k)=>o[k]??((k==='createLinearGradient'||k==='createRadialGradient')?()=>gradient:()=>{})});
globalThis.document={createElement:()=>({width:512,height:512,getContext:()=>context})};
const loader=new GLTFLoader();
async function load(name){
 const b=await readFile(new URL('../assets/'+name+'.glb',import.meta.url));
 return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene
}
const sources={lu:await load('lu_yang'),meng:await load('meng_jingzhou'),yun:await load('yun_zhi')};
const factory=createNPCFactory(sources);
const skinMeshes=o=>{const a=[];o.traverse(x=>{if(x.isSkinnedMesh)a.push(x)});return a};
let tri=0;
for(const p of ALL_PALETTES){
 const a=factory.spawn(p,{seed:3,kind:p.elder?'elder':p.core?'disciple':'applicant'}),b=factory.spawn(p,{seed:4});
 const ms=skinMeshes(a.g),ns=skinMeshes(b.g);
 assert.ok(ms.length<=3&&ms.length>0,p.id+' consolidated draw calls');
 assert.equal(a.g.userData.base,p.base);
 assert.ok(a.g.userData.retained>=75,p.id+' high detail geometry retained');
 assert.ok(a.g.userData.triangles>=22000,p.id+' full detailed mesh');
 for(const j of ['Head','Torso','HairTail','Arm_L','Forearm_L','Leg_L','Shin_L'])assert.ok(a.bones[j],p.id+' '+j);
 assert.notEqual(a.bones.Head.b,b.bones.Head.b);
 assert.ok(a.face.face.parent===a.bones.Head.b);
 for(let i=0;i<ms.length;i++){
  const m=ms[i],n=ns[i];assert.equal(m.geometry,n.geometry);assert.notEqual(m.skeleton,n.skeleton);
  assert.ok(m.skeleton.bones.every(x=>x===a.bones[x.name].b));
  for(const key of ['position','normal','skinIndex','skinWeight','color'])assert.ok(m.geometry.attributes[key]);
  const w=m.geometry.attributes.skinWeight,idx=m.geometry.attributes.skinIndex;
  for(let j=0;j<w.count;j++){
   assert.ok(Math.abs(w.getX(j)+w.getY(j)+w.getZ(j)+w.getW(j)-1)<1e-4);
   assert.ok([idx.getX(j),idx.getY(j),idx.getZ(j),idx.getW(j)].every(q=>q<m.skeleton.bones.length));
  }
  tri+=m.geometry.index.count/3;
 }
 const camera=new T.PerspectiveCamera();camera.position.set(0,2,4);
 const otherHead=b.bones.Head.b.quaternion.toArray();
 function signature(t){
  poseNPC(a,t,fromStory(t));
  drawNPCFace(a,t,fromStory(t),camera);
  const values=[];
  for(const m of ms){
   const n=m.geometry.attributes.position.count;
   for(const i of [0,Math.floor(n/3),Math.floor(n*.8),n-1]){
    const v=new T.Vector3();m.getVertexPosition(i,v);m.localToWorld(v);assert.ok(v.toArray().every(Number.isFinite));values.push(...v.toArray());
   }
  }
  return values
 }
 const v1=signature(210.9),v2=signature(229.4),v3=signature(210.9);
 assert.notDeepEqual(v1,v2);assert.deepEqual(v1,v3);assert.deepEqual(b.bones.Head.b.quaternion.toArray(),otherHead);
 assert.ok(Number.isFinite(a.face.expression.voice));
 if(p.elder){poseNPC(a,212,fromStory(212));a.face.draw(212,fromStory(212));assert.ok(a.face.expression.voice>0,'elder speech is animated');}
 console.log(p.id,a.g.userData.retained,'original parts,',ms.length,'skin batches,',a.g.userData.triangles,'triangles')
}
const [lu,meng,yun,wagon]=await Promise.all(['lu_yang','meng_jingzhou','yun_zhi','carriage_horse'].map(load));
const camera=new T.PerspectiveCamera(41,16/9,.1,160),carriage=wagon.getObjectByName('Carriage');
const luFace=createFace(lu,lu.getObjectByName('Head')),mengFace=createFace(meng,meng.getObjectByName('Head'),true),yunFace=createFace(yun,yun.getObjectByName('Head'),false,true);
let rendered=0;
const finale=createFinale({camera,renderer:{render(world,cam){world.updateMatrixWorld(true);assert.ok(cam.matrixWorld.elements.every(Number.isFinite));rendered++;}},lu,meng,yun,wagon,
 luRig:setupRig(lu),mengRig:setupRig(meng),yunRig:setupRig(yun),luFace,mengFace,yunFace,animateHorse:createHorseMotion(wagon),carriage,carRestPos:carriage.position.clone(),carRestQ:carriage.quaternion.clone(),npcs:factory});
assert.equal(finale.cast.length,46);
assert.equal(finale.cast.filter(a=>a.kind==='disciple').length,10);assert.equal(finale.cast.filter(a=>a.kind==='flyer').length,9);
const shots=[187.8,193.4,200.5,211.4,213.7,218.6,223,229.25,230.7,238,242];
for(const t of shots){finale.render(t,fromStory(t));finale.world.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name));}
assert.equal(rendered,shots.length);assert.equal(dialogue.length,64);
const disciple=finale.cast.find(a=>a.kind==='disciple');
assert.ok(poseNPC(disciple,229.25,fromStory(229.25)).bow>.8);
console.log('PASS:',finale.cast.length,'fully rigged NPCs,',tri,'triangles across 12 shared variants;',shots.length,'scene samples; 64 subtitles unchanged');
