import assert from 'node:assert/strict';
import * as T from 'three';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createFace,facialDepth} from '../src/faces.js';
import {setupRig,poseLotusYun} from '../src/motion.js';
import {fromStory} from '../src/timing.js';
globalThis.ProgressEvent??=class{constructor(t,i){Object.assign(this,i)}};
let strokes=[],paths=[];
globalThis.document={createElement:()=>({width:512,height:512,getContext:()=>new Proxy({
 beginPath(){paths=[]},moveTo(...p){paths.push(p)},lineTo(...p){paths.push(p)},quadraticCurveTo(...p){paths.push(p)},bezierCurveTo(...p){paths.push(p)},ellipse(...p){paths.push(p)},
 stroke(){strokes.push({color:this.strokeStyle,paths:paths.slice()})},
 createLinearGradient(){return {addColorStop(){}}}
},{get:(o,k)=>o[k]??(()=>{})})})};
for(const [file,rich,yun] of [['lu_yang',false,false],['meng_jingzhou',true,false],['yun_zhi',false,true]]){
 const b=await readFile(new URL('../assets/'+file+'.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const head=scene.getObjectByName('Head'),scale=head.scale.clone(),f=createFace(scene,head,rich,yun);
 assert.ok(head.scale.equals(scale),'head proportions unchanged by face initialization');
 scene.updateMatrixWorld(true);
 const geom=f.face.geometry.attributes.position;
 for(let i=0;i<geom.count;i+=23)assert.ok(Math.abs(geom.getZ(i)-facialDepth(geom.getX(i),2.265+geom.getY(i)))<1e-6);
 const lips=new T.Box3();scene.traverse(o=>{if(o.name.includes('FacePreview_mouth')&&o.isMesh)lips.union(new T.Box3().setFromObject(o));});
 assert.ok(!lips.isEmpty());const lipY=lips.getCenter(new T.Vector3()).y;
 assert.ok(Math.abs(lipY-(2.55-365*.57/512))<.025,'Blender mouth matches web anatomy');
 for(let t=0;t<=244;t+=.5){strokes=[];f.draw(t,fromStory(t),{weight:1,x:19,y:12});
  for(const {paths} of strokes)for(const p of paths)assert.ok(p.every(Number.isFinite));
  if(t===0){const mouth=strokes.find(s=>s.color===(yun?'#85534e':'#49312c'));assert.ok(mouth);assert.ok(mouth.paths.flat().includes(364)||mouth.paths.flat().some(n=>n>=355&&n<=380));}
 }
 if(yun){const r=setupRig(scene);const q=f.face.quaternion.clone(),p=f.face.position.clone();for(let t=220.3;t<238;t+=.25){poseLotusYun(r,t,fromStory(t));assert.ok(head.scale.equals(scale)&&f.face.quaternion.equals(q)&&f.face.position.equals(p));}}
 console.log(file,'anatomical anchors, original head scale, facial attachment and expression bounds verified');
}
