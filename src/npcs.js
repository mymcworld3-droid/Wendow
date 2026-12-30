// Every human extra is made from one of the three original hero GLBs at rest.
// The geometry, normals, smooth limb weights and skeleton are retained. We
// consolidate the detailed meshes by surface finish and share those buffers
// among matching costumes, keeping the crowd affordable on smaller devices.
import * as T from 'three';
import {clone as cloneSkin} from 'three/addons/utils/SkeletonUtils.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createFace} from './faces.js';
import {cue} from './story.js';

const sat=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=sat(x);return x*x*(3-2*x)};
const hex=(x)=>new T.Color(x);
const mixColor=(a,b,t)=>hex(a).lerp(hex(b),t);
const palette=(id,base,robe,lapel,thread,skin,hair,iris,tail=1)=>({id,base,robe,lapel,thread,skin,hair,iris,tail});
export const APPLICANT_PALETTES=[
 palette('travel-sage','lu','#4f7165','#8fae96','#c7bd91','#e8c9a8','#302821','#695140',.93),
 palette('travel-sand','lu','#92734f','#c2ac87','#d2b47b','#e6bd97','#34343a','#52646a',.74),
 palette('travel-clay','lu','#754d53','#ba8d8a','#d9b891','#d7a781','#292429','#826956',1.05),
 palette('silk-ochre','meng','#926841','#c5aa75','#ddc186','#f1d4b6','#302727','#9a793e',.82),
 palette('silk-jade','meng','#4d6671','#93b7b5','#d9d0b4','#e6c4a6','#1d2b30','#5d826d',.96),
 palette('silk-plum','yun','#8a6d81','#c6abbf','#e8cfa5','#ebcaa9','#30242b','#84627b',.82),
 palette('silk-moss','yun','#647b63','#b0c3a0','#dfd6b8','#e4c2a2','#303431','#6b7951',.91),
 palette('silk-russet','yun','#997366','#ddc5ad','#eecfac','#f2d8c3','#45322d','#8b6850',1.02)
];
export const CORE_PALETTES=[
 {...palette('core-tied','lu','#e2eae1','#426c66','#cbb77e','#e7c5a6','#242e31','#56776b',.90),core:true},
 {...palette('core-long','meng','#e2eae1','#426c66','#cbb77e','#edceb3','#283238','#657e85',.91),core:true},
 {...palette('core-flowing','yun','#e2eae1','#426c66','#cbb77e','#f0d5bb','#30343c','#797b8c',.95),core:true}
];
export const ELDER_PALETTE={...palette('elder','meng','#304f50','#a8b49f','#cabc87','#e4bd9c','#a5a4a0','#6e5846',.88),elder:true,core:true};
export const ALL_PALETTES=[...APPLICANT_PALETTES,...CORE_PALETTES,ELDER_PALETTE];

function recolor(material,p){
 const n=material.name.toLowerCase(),r=p.robe,a=p.lapel,h=p.hair,t=p.thread;
 if(n.includes('skin'))return hex(p.skin);
 if(n==='hair curved highlights')return mixColor(h,'#dbe3e5',p.elder?.35:.15);
 if(n.includes('black hair')||n==='silver white hair')return hex(h);
 if(n==='robe'||n==='moon-white silk')return hex(r);
 if(n==='lapel'||n==='pale blue silk')return hex(a);
 if(n==='pants'||n==='trousers'||n==='white inner robe')return mixColor(r,p.core?'#f6f2df':'#424449',p.core?.4:.57);
 if(n==='boots'||n==='white embroidered shoes')return hex(p.core&&!p.elder?'#697b72':'#514940');
 if(n==='ivory inner robe')return hex(p.core?'#fcf6e7':'#e9e2d2');
 if(n==='silk facing')return mixColor(r,a,.58);
 if(n==='tonal woven embroidery')return mixColor(a,t,.43);
 if(n==='deep collar binding')return mixColor(a,'#25373d',.42);
 if(n==='light woven piping'||n==='braided silk cord')return mixColor(a,t,.5);
 if(n==='trim'||/gold thread|silver silk trim|embroidered thread|metal|gold relief|silver hair/.test(n))return hex(t);
 if(/jade|gemstone/.test(n))return hex(p.core?'#7ba79b':p.iris);
 return material.color.clone();
}
function kind(material){
 const n=material.name.toLowerCase();
 return material.metalness>.25?'metal':/hair|skin|jade|gemstone/.test(n)?'smooth':'cloth';
}
function tagColors(g,c){
 const n=g.attributes.position.count,v=new Float32Array(n*3);
 for(let i=0;i<n;i++){v[3*i]=c.r;v[3*i+1]=c.g;v[3*i+2]=c.b;}
 g.setAttribute('color',new T.BufferAttribute(v,3));return g
}
function rigid(g,index,c){
 const n=g.attributes.position.count,ix=new Uint8Array(n*4),w=new Float32Array(n*4);
 for(let i=0;i<n;i++){ix[4*i]=index;w[4*i]=1;}
 g.deleteAttribute('uv');g.setAttribute('skinIndex',new T.BufferAttribute(ix,4));g.setAttribute('skinWeight',new T.BufferAttribute(w,4));
 return tagColors(g,c);
}
// Sculpted tapering beard locks follow the same elliptical-ring construction
// as the hero hair. They are genuine volume and leave the speaking mouth clear.
function beardLock(points,width,depth){
 const c=new T.CubicBezierCurve3(...points.map(p=>new T.Vector3(...p))),verts=[],idx=[],N=18,K=12;
 for(let i=0;i<=N;i++){
  const t=i/N,pt=c.getPoint(t),tan=c.getTangent(t),s=new T.Vector3(0,0,1).cross(tan).normalize(),n=tan.clone().cross(s).normalize();
  const taper=(.37+.63*Math.sin(Math.PI*Math.min(1,t*1.15)))*Math.max(.025,1-t*t*t);
  for(let j=0;j<K;j++){
   const a=j*2*Math.PI/K,q=pt.clone().addScaledVector(s,width*taper*Math.cos(a)).addScaledVector(n,depth*taper*Math.sin(a));verts.push(...q.toArray());
   if(i<N){const a0=i*K+j,b0=i*K+(j+1)%K;idx.push(a0,b0,a0+K,b0,b0+K,a0+K)}
  }
 }
 for(let j=1;j<K-1;j++)idx.push(0,j+1,j,N*K,N*K+j,N*K+j+1);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();return g
}
function buildTemplate(source,p){
 // Clone before the main characters are animated. The source asset is never
 // edited, and each later actor receives its own skeleton.
 const model=cloneSkin(source),parts=[],buckets={cloth:[],smooth:[],metal:[]};
 model.updateMatrixWorld(true);model.traverse(o=>{if(o.isMesh)parts.push(o)});
 const boneSkin=parts.find(o=>o.isSkinnedMesh).skeleton,root=parts[0].parent;
 const headIndex=boneSkin.bones.findIndex(b=>b.name==='Head'),torsoIndex=boneSkin.bones.findIndex(b=>b.name==='Torso');
 let retained=0,triangles=0;
 for(const o of parts){
  // Use the same animated face decal as the protagonists. Mud and a few
  // heroine-specific dangling ornaments are omitted for clean sect dress.
  const drop=/FacePreview|AnimatedFace|Mesh_mud_|temple_chain|lilac_bead|pendant_tip|V16_Detail_Ornament|V21_gold_diadem|V21_diadem_bead|V21_crown_blue_drop|V21_forehead_|V21_silver_blue_temple|V21_draped_hair|V21_hair_chain_node|V21_silver_hair_pin|V21_lotus_crown_petal|V30_forehead_gold_chain|V30_gold_ponytail_hairpin|V30_gold_hairpin_finial|V30_silver_hair_pin|V30_silver_pin_flower|V30_pin_flower_pearl/.test(o.name);
  if(!drop&&o.isSkinnedMesh){
   const g=o.geometry.clone();
   g.deleteAttribute('uv');
   // Alter only hair lengths below the head; the round face and all joints
   // keep the exact shared geometry, and the topknot remains attached.
   if(/ponytail|long_back|long_hair|loose_back_strand|shoulder_veil|shoulder_side_lock/.test(o.name)&&p.tail!==1){
    const a=g.attributes.position;
    for(let i=0;i<a.count;i++)if(a.getY(i)<2.64)a.setY(i,2.64+(a.getY(i)-2.64)*p.tail);
    a.needsUpdate=true;g.computeVertexNormals();
   }
   tagColors(g,recolor(o.material,p));buckets[kind(o.material)].push(g);retained++;triangles+=g.index.count/3;
  }
  o.removeFromParent();
 }
 if(p.elder){
  // The beard is attached to exactly the same Head joint as the hair.
  for(let i=0;i<7;i++){
   const x=(i-3)*.042,y=2.125-Math.abs(i-3)*.014;
   const a=beardLock([[x,y,.355],[x*1.1,2.03,.397],[x*.55,1.945,.407],[x*.16,1.84+Math.abs(i-3)*.029,.369]],.055,.032);
   buckets.smooth.push(rigid(a,headIndex,hex(i%2?'#d2d0c9':'#a4a39e')));
  }
 }
 if(p.core){
  // Every core disciple has a common sect badge, inset into the robe.
  const ring=new T.TorusGeometry(.061,.009,8,24).translate(-.345,1.69,.375);
  const stone=new T.OctahedronGeometry(.043,0).scale(.82,1.15,.40).translate(-.345,1.69,.395);
  // OctahedronGeometry is non-indexed. Index it for the shared geometry path.
  if(!stone.index)stone.setIndex(Array.from({length:stone.attributes.position.count},(_,i)=>i));
  buckets.metal.push(rigid(ring,torsoIndex,hex(p.thread)));buckets.smooth.push(rigid(stone,torsoIndex,hex('#82a99b')));
 }
 const finishes={cloth:{roughness:.73,metalness:0},smooth:{roughness:.52,metalness:.04},metal:{roughness:.39,metalness:.47}};
 for(const [type,list] of Object.entries(buckets)){
  if(!list.length)continue;
  // Some primitive skins use unsigned-byte joint indices; normalize all
  // to the same attribute type before merging.
  for(const geo of list){const a=geo.attributes.skinIndex;if(!(a.array instanceof Uint8Array))geo.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(a.array),4));}
  const merged=mergeGeometries(list);
  if(!merged)throw Error('Unable to merge NPC surface: '+p.id+' '+type);
  merged.computeBoundingBox();merged.computeBoundingSphere();
  // The actual skinned bounds vary slightly with a salute or nod.
  merged.boundingSphere.radius+=.55;merged.boundingBox.expandByScalar(.3);
  const mesh=new T.SkinnedMesh(merged,new T.MeshStandardMaterial({vertexColors:true,...finishes[type]}));mesh.name='NPC_'+p.id+'_'+type;
  root.add(mesh);mesh.bind(boneSkin,new T.Matrix4());mesh.receiveShadow=true;
  mesh.boundingSphere=merged.boundingSphere.clone();mesh.boundingBox=merged.boundingBox.clone();
  for(const geo of list)geo.dispose();
 }
 model.name='NPC_template_'+p.id;model.userData={base:p.base,retained,triangles,palette:p.id};
 return model
}

const q=new T.Quaternion(),euler=new T.Euler();
function twist(npc,name,x=0,y=0,z=0){
 const item=npc.bones[name];if(item)item.b.quaternion.copy(item.rest).multiply(q.setFromEuler(euler.set(x,y,z)));
}
export function createNPCFactory(sources,{faces=true}={}){
 const cache=new Map();let serial=0;
 function spawn(p,{parent=null,x=0,y=0,z=0,yaw=0,scale=1,kind='applicant',seed=serial++}={}){
  if(!cache.has(p.id))cache.set(p.id,buildTemplate(sources[p.base],p));
  const g=cloneSkin(cache.get(p.id));g.name='NPC_'+kind+'_'+seed;g.scale.setScalar(scale);
  const bones={};g.traverse(o=>{if(o.isBone)bones[o.name]={b:o,rest:o.quaternion.clone()}});
  // Create the decal in the untransformed template frame. As with the
  // leads, Head.attach then keeps it exactly on the curved face.
  g.scale.setScalar(1);g.updateMatrixWorld(true);
  const face=faces?createFace(g,bones.Head.b,p.base==='meng',p.base==='yun',{seed,kind,iris:p.iris,elder:!!p.elder,resolution:p.elder?768:384}):null;
  g.position.set(x,y,z);g.rotation.y=yaw;g.scale.setScalar(scale);if(parent)parent.add(g);
  // Dynamic SkinnedMesh bounds use local space. Cloned actor scales do not
  // change the shared geometry, and no pose can modify another actor.
  g.traverse(o=>{if(o.isSkinnedMesh){o.castShadow=kind==='elder';o.receiveShadow=true;}});
  return {g,bones,face,seed,kind,palette:p,baseY:y,baseYaw:yaw,lastFaceFrame:null};
 }
 return {spawn,cache};
}

// All motion is absolute in story time, so rewinding is reproducible.
export function poseNPC(a,t,real=t){
 const phase=a.seed*1.173,u=real+phase,kind=a.kind,breath=Math.sin(u*1.72+.4*Math.sin(u*.51)),shift=Math.sin(u*.64),notice=ease((t-220.1-(a.seed%5)*.11)/2.0);
 const bow=kind==='disciple'?ease((t-228.35-(a.seed%4)*.045)/.68)*(1-ease((t-230.0)/.83)):0;
 const active=cue(t),speech=kind==='elder'&&active?.[2]==='elder'?ease((t-active[0])/.30)*ease((active[1]-t)/.30):0;
 const gaze=kind==='elder'?-.16*speech+.29*notice:kind==='disciple'?.08*shift+.15*Math.sin(u*.33):.13*Math.sin(u*.42)+notice*(a.g.position.x>0?-.28:.28);
 twist(a,'Pelvis',0,.012*shift,.009*shift);
 twist(a,'Torso',.018*breath+.33*bow+(kind==='flyer'?.07:0),.023*shift,.02*shift);
 twist(a,'Head',kind==='disciple'?-.045-.075*bow+.025*breath:kind==='flyer'?-.05:-.04-.27*notice+.027*breath+speech*.035*Math.sin(u*3.1),gaze,.02*shift);
 const lift=speech*(.43+.10*Math.sin(real*2.5));
 // Relative quaternions use the shared armature's downward arm axes.
 twist(a,'Arm_L',-.03-.46*bow-(kind==='flyer'?.10:0),0,.06+.42*bow);
 twist(a,'Arm_R',-.04-.47*bow-lift-(kind==='flyer'?.10:0),.015*shift,-.06-.42*bow-.13*speech);
 twist(a,'Forearm_L',-.12-1.05*bow+.035*breath,.07*bow,.05*bow);
 twist(a,'Forearm_R',-.12-1.05*bow-.49*speech+.03*shift,-.09*bow,-.05*bow);
 twist(a,'Hand_L',0,-.12*bow,.07*bow);twist(a,'Hand_R',0,.12*bow,-.07*bow);
 twist(a,'Leg_L',kind==='flyer'?-.13:0,0,.015);twist(a,'Leg_R',kind==='flyer'?.09:0,0,-.015);
 twist(a,'Shin_L',kind==='flyer'?.09:0);twist(a,'Shin_R',kind==='flyer'?.11:0);
 twist(a,'HairTail',(kind==='flyer'?.115:.035)*Math.sin(u*2.5),.05*Math.cos(u*1.53),.045*Math.sin(u*1.86));
 twist(a,'Ornament_L',.035*Math.sin(u*2.1),0,.03*shift);twist(a,'Ornament_R',.033*Math.sin(u*2.1+1),0,-.03*shift);
 a.g.position.y=a.baseY+(kind==='disciple'?.07*Math.sin(u*1.35):0);
 a.g.updateMatrixWorld(true);
 return {bow,speech,notice};
}
const v=new T.Vector3();
export function drawNPCFace(a,t,real,camera){
 if(!a.face||!a.g.visible||a.g.parent?.visible===false)return;
 const distance=a.g.getWorldPosition(v).distanceTo(camera.position);
 const fps=a.kind==='elder'?24:distance<9?15:distance<20?8:3;
 const f=Math.floor(real*fps+a.seed*.137),key=fps+':'+f;
 if(a.lastFaceFrame===key)return;
 a.lastFaceFrame=key;a.face.draw(t,real,{x:Math.sin(real*.77+a.seed*1.8)*8,y:a.kind==='disciple'?1:-6*ease((t-220.3)/2),weight:1});
}
