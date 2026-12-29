import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createFace} from '../src/faces.js';
import {fromStory} from '../src/timing.js';
globalThis.ProgressEvent??=class {constructor(t,i){Object.assign(this,i)}};
const stops=[],fills=[],paths=[];
globalThis.document={createElement:()=>({width:512,height:512,getContext:()=>new Proxy({
 fill(){fills.push(this.fillStyle)},bezierCurveTo(...a){assert.ok(a.every(Number.isFinite));paths.push(a)},
 createLinearGradient(){return {addColorStop(t,c){stops.push(c)}}}
},{get:(o,k)=>o[k]??(()=>{})})})};
for(const [name,rich,yun,iris,required] of [
 ['lu_yang',false,false,'#777b9e',['warm_tapered_ends','standing_inner_collar','sweeping_pointed_fringe']],
 ['meng_jingzhou',true,false,'#7187b2',['gold_diadem_braid','forehead_short_gold_charm','standing_inner_collar']],
 ['yun_zhi',false,true,'#8496bc',['draped_hair_chain','lotus_crown_petal','temple_chain']]]){
 const b=await readFile(new URL('../assets/'+name+'.glb',import.meta.url));
 const model=(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
 const names=[];model.traverse(o=>names.push(o.name));for(const n of required)assert.ok(names.some(x=>x.includes(n)),name+': '+n);
 const face=createFace(model,model.getObjectByName('Head'),rich,yun);
 let appeared=false,snapshots=[];
 for(const t of [0,5.7,17.2,37.1,80.4,109.65,125,140,181.3,232]){
  stops.length=0;fills.length=0;paths.length=0;face.draw(t,fromStory(t),{weight:1,x:7,y:-2});appeared||=stops.includes(iris);
  assert.ok(face.expression.gazeX!==undefined);snapshots.push(JSON.stringify(paths));
  if(yun)assert.ok(fills.includes('#405c77'));
 }
 assert.ok(appeared,'distinct iris palette');assert.ok(new Set(snapshots).size>3,'expression-driven contours vary');
 console.log(name,'role-specific iris, editable accessory and animated contours passed');
}
