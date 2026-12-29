import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createFace} from '../src/faces.js';
import {fromStory} from '../src/timing.js';
globalThis.ProgressEvent??=class{constructor(t,i){Object.assign(this,i)}};
const fills=[],stops=[];
globalThis.document={createElement:()=>({width:512,height:512,getContext:()=>new Proxy({fill(){fills.push(this.fillStyle)},createLinearGradient(){return {addColorStop(t,c){stops.push(c)}}}}, {get:(o,k)=>o[k]??(()=>{})})})};
async function model(){const b=await readFile(new URL('../assets/yun_zhi.glb',import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;}
const hero=await model(),mark=hero.getObjectByName('Mesh_FacePreview_forehead_seal');
assert.ok(mark?.isSkinnedMesh,'editable forehead seal on Blender model');
let silver=0;
hero.traverse(o=>{if(o.isMesh&&o.material?.name==='silver white hair'){const c=o.material.color;assert.ok(c.r>.65&&c.g>.7&&c.b>.8);silver++}});
assert.ok(silver>=8);
const face=createFace(hero,hero.getObjectByName('Head'),false,true);
assert.equal(mark.visible,false,'web face replaces static seal');
for(const t of [101,116,140,148.4,222,232]){
 fills.length=0;stops.length=0;face.draw(t,fromStory(t));assert.ok(fills.includes('#405c77'),'seal remains in expression '+t);
 // Eye colors are evaluated when the eyes are open, not during full blinks.
 if(face.expression.blink<.91)assert.ok(stops.includes('#8496bc'));
}
const npc=await model(),f=createFace(npc,npc.getObjectByName('Head'),false,true,{iris:'#668577',seed:5});
fills.length=0;f.draw(220,fromStory(220));assert.ok(!fills.includes('#405c77'),'NPC has no seal');
console.log('PASS: silver hair, editable and animated forehead seal, hero-only eye palette; NPC clean');
