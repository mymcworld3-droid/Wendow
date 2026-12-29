import {sanctuary} from './sanctuary.js';
import * as T from 'three';
import {animateLu,animateMeng,animateYun,finalePose,animateAccessories} from './motion.js';
import {cue} from './story.js';
import {createAttention,idleBeat} from './attention.js';
const clamp=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,u)=>a+(b-a)*u;
const TAU=Math.PI*2;
export function createFinale({camera,renderer,lu,meng,yun,wagon,luRig,mengRig,yunRig,luFace,mengFace,yunFace,animateHorse,carriage,carRestPos,carRestQ}){
 const world=new T.Scene();world.background=new T.Color('#b0d9ed');world.fog=new T.Fog('#cbdedb',58,151);
 const hemi=new T.HemisphereLight('#fff4db','#6f9082',2.2);world.add(hemi);
 const sun=new T.DirectionalLight('#fff1cd',3.4);sun.position.set(-14,25,-11);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:.5,far:70});sun.shadow.normalBias=.027;sun.shadow.bias=-.0003;sun.shadow.radius=3;world.add(sun);world.add(sun.target);
 const fill=new T.DirectionalLight('#c5e8df',1);fill.position.set(16,10,20);world.add(fill);
 const mat=(c,r=.8,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const gold=mat('#c69e55',.45,.4),jade=mat('#235b59'),dark=mat('#283b45'),wood=mat('#78473b'),stone=mat('#b7c3b3'),cream=mat('#e9dfc4'),white=mat('#f9f0da'),pink=mat('#e7b7a8'),leaf=mat('#577d63'),grass=mat('#8aa27a');
 function M(geom,material,x,y,z,parent=world){let o=new T.Mesh(geom,material);o.position.set(x,y,z);parent.add(o);return o;}
 function box(w,h,d,material,x,y,z,parent=world){return M(new T.BoxGeometry(w,h,d),material,x,y,z,parent)}
 function cyl(rt,rb,h,material,x,y,z,parent=world,n=9){return M(new T.CylinderGeometry(rt,rb,h,n),material,x,y,z,parent)}
 function group(x,y,z,parent=world){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
 let seed=97631;const r=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const ground=M(new T.PlaneGeometry(260,200),grass,0,-.12,45);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;
 const road=M(new T.PlaneGeometry(12,46),mat('#c6bca2'),0,-.09,-1);road.rotation.x=-Math.PI/2;
 const plaza=box(35,.40,28,stone,0,-.23,10);plaza.receiveShadow=true;
 // A patterned stone court, with subtle grout and natural color variation.
 const tileMat=mat('#ffffff',.86),tiles=new T.InstancedMesh(new T.BoxGeometry(1.15,.035,1.55),tileMat,30*17),tile=new T.Object3D();
 for(let i=0;i<30*17;i++){const x=i%30,z=Math.floor(i/30);tile.position.set(-16.85+x*1.17+((z%2)*.10),-.012,-3.2+z*1.60);tile.updateMatrix();tiles.setMatrixAt(i,tile.matrix);tiles.setColorAt(i,new T.Color(['#b6bfae','#c6c9b9','#aebbaa','#cbd0be'][i%4]));}
 tiles.receiveShadow=true;world.add(tiles);
 // Bright, sculpted cloud puffs beyond the mountain gate.
 const cloudMat=mat('#f8f4e7',.98),cloudPuffs=new T.InstancedMesh(new T.SphereGeometry(1,18,12),cloudMat,54),cp=new T.Object3D();
 for(let j=0;j<9;j++)for(let i=0;i<6;i++){const a=j*2.12;cp.position.set(Math.sin(a)*58+(i-2.5)*2.5,29+(j%4)*6+Math.sin(i*Math.PI/5)*1.6,28+(j%3)*27);cp.scale.set(3.5+Math.sin(i)*1.25,1.1+Math.sin(i*Math.PI/5)*1.1,2.1);cp.updateMatrix();cloudPuffs.setMatrixAt(j*6+i,cp.matrix);}
 

 // Terraced mountain access and a symmetrical original gate.
 const updateSanctuary=sanctuary(world);
 // Huge angular mountains with layered facets and soft distance fog.
 const rockColors=['#627d77','#748e83','#8da79a','#5f7a77','#85978e'];
 function peak(x,z,h,w,d,k){
  // Connected irregular cliff mesh: no stacked floating segments.
  const N=9,levels=[0,.17,.34,.50,.68,.83,1],rad=[1,.86,.63,.69,.43,.26,.035];
  const verts=[],colors=[],idx=[],col=new T.Color();
  for(let j=0;j<levels.length;j++)for(let i=0;i<N;i++){
   let a=i*TAU/N+k*.63,variation=.78+.35*Math.sin(i*3.71+k*1.5)+.12*Math.cos(j*2.2+i);
   let rr=rad[j]*variation;verts.push(x+Math.cos(a)*w*.56*rr+(j/6)*w*.14*Math.sin(k),levels[j]*h+(j===0?0:Math.sin(i*2.1+k+j)*h*.025),z+Math.sin(a)*d*.55*rr);
   col.set(rockColors[(k+i%3)%5]).lerp(new T.Color('#bac8b5'),levels[j]*.23);colors.push(col.r,col.g,col.b);
  }
  for(let j=0;j<levels.length-1;j++)for(let i=0;i<N;i++){let n=(i+1)%N,a=j*N+i,b=j*N+n,c=(j+1)*N+i,d=(j+1)*N+n;idx.push(a,c,b,b,c,d);}
  let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.setIndex(idx);geom.computeVertexNormals();
  M(geom,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.93}),0,0,0);
 }
 [[-34,60,44,24,18],[24,66,48,28,21],[0,67,64,34,24],[-17,49,35,19,15],[39,51,31,18,14],[-53,77,46,22,19],[55,88,63,28,20],[-10,95,69,35,25]].forEach((p,i)=>peak(...p,i));
 function roof(w,d,h,y,z,x=0,parent=world){
  // Tiered upswept tiled roof made from shaped sloping planar facets.
  const verts=[-w/2,0,-d/2,w/2,0,-d/2,w/2,0,d/2,-w/2,0,d/2,-w*.32,h,0,w*.32,h,0];
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex([0,4,5,0,5,1,1,5,2,2,5,4,2,4,3,3,4,0]);geo.computeVertexNormals();
  const rr=M(geo,new T.MeshStandardMaterial({color:'#245c58',side:T.DoubleSide,roughness:.8}),x,y,z,parent);
  for(const side of [-1,1]){box(w+.5,.16,.24,gold,x,y+.06,z+side*d/2,parent);for(let j=0;j<16;j++){let xx=x-w/2+(j+.5)*w/16;let a=box(.07,.06,d*.51,j%2?jade:gold,xx,y+h*.5,z+side*d*.25,parent);a.rotation.x=side*(Math.atan2(h,d/2));}}
  box(w*.66,.2,.22,gold,x,y+h,z,parent);
  for(const side of [-1,1]){let tip=box(1.1,.17,.24,gold,x+side*(w/2+.35),y+.25,z-d/2,parent);tip.rotation.z=side*.45;}
 }
 function gate(x,z,s=1){
  const g=group(x,2.19,z);g.scale.setScalar(s);
  for(const xx of [-5.5,-2.65,2.65,5.5]){box(1.2,.44,1.2,stone,xx,.22,0,g);cyl(.33,.40,5.8,wood,xx,3.15,0,g);box(.92,.22,.92,gold,xx,5.72,0,g);}
  box(12,.6,1.1,wood,0,5.55,0,g);roof(13.4,4.4,1.9,6,0,0,g);box(5.1,1.2,.35,dark,0,5.0,-.8,g);
  const cv=document.createElement('canvas');cv.width=1024;cv.height=250;const c=cv.getContext('2d');c.fillStyle='#203f3f';c.fillRect(0,0,1024,250);c.strokeStyle='#d4ae61';c.lineWidth=12;c.strokeRect(12,12,1000,226);c.fillStyle='#f6d89b';c.textAlign='center';c.font='bold 104px Georgia';c.fillText('DAO-SEEKING',512,108);c.font='60px "Noto Sans CJK TC", serif';c.fillText('問 道 宗',512,200);
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;M(new T.PlaneGeometry(5,1.23),new T.MeshBasicMaterial({map:tx}),0,5,-1.0,g).rotation.y=Math.PI;
 }
 gate(0,27,1.74);
 // Mountain cypresses and flowering trees.
 for(let i=0;i<72;i++){let x=(r()<.5?-1:1)*(16+r()*35),z=-15+r()*60,h=2+r()*3.5;
  cyl(.13,.24,h,wood,x,h*.5,z);for(let j=0;j<3;j++){let oo=M(new T.IcosahedronGeometry(1,1),i%8===0?pink:leaf,x+(r()-.5)*.8,h*.65+j*.68,z);oo.scale.set(1.2-j*.16,.85,1.1-j*.13);}
 }
 // Large golden wards suspended in front of the peaks.
 const ward=group(0,25,38);const wardMat=new T.MeshBasicMaterial({color:'#e7bb60',transparent:true,opacity:.89,depthWrite:false,side:T.DoubleSide});
 for(const rad of [17.7,19,22.0])M(new T.TorusGeometry(rad,.12,5,96),wardMat,0,0,0,ward);
 for(let k=0;k<24;k++){let a=TAU*k/24;const glyph=group(Math.sin(a)*20.6,Math.cos(a)*20.6,0,ward);glyph.rotation.z=-a;let o=M(new T.TorusGeometry(.46,.055,4,4),wardMat,0,0,0,glyph);o.rotation.z=Math.PI/4;box(.06,.7,.06,wardMat,0,0,0,glyph);}
 // Mist ribbons as soft transparent billboards.
 let cv=document.createElement('canvas');cv.width=256;cv.height=64;let c=cv.getContext('2d');c.scale(1,.25);let gr=c.createRadialGradient(128,128,0,128,128,125);gr.addColorStop(0,'rgba(255,255,245,.62)');gr.addColorStop(1,'rgba(255,255,245,0)');c.fillStyle=gr;c.fillRect(0,0,256,256);let cloudTex=new T.CanvasTexture(cv);
 const clouds=[];for(let i=0;i<15;i++){let o=M(new T.PlaneGeometry(15+r()*23,3+r()*4),new T.MeshBasicMaterial({map:cloudTex,transparent:true,depthWrite:false,opacity:.53,side:T.DoubleSide}),-38+r()*76,16+r()*35,42+r()*30);clouds.push([o,o.position.x]);}
 // Weather boundary: drifting rain behind the golden entry curtain, never in the sunny plaza.
 const rainGroup=group(0,0,-23),rg=new T.BufferGeometry(),rp=new Float32Array(1200*6);
 const seeds=Array.from({length:1200},()=>[(r()-.5)*41,r()*14,-r()*18,r()*.25+.22,5+r()*5]);
 rg.setAttribute('position',new T.BufferAttribute(rp,3));const rainLines=new T.LineSegments(rg,new T.LineBasicMaterial({color:'#c8e0e7',transparent:true,opacity:.72}));rainGroup.add(rainLines);
 const veil=M(new T.PlaneGeometry(47,17),new T.MeshBasicMaterial({color:'#3d5868',transparent:true,opacity:.43,side:T.DoubleSide,depthWrite:false}),0,8.5,-23.5);
 const vmat=new T.MeshBasicMaterial({color:'#f6d798',transparent:true,opacity:.65,side:T.DoubleSide,depthWrite:false});
 for(const x of [-18,18])cyl(.07,.07,16,vmat,x,8,-23);
 // Small original block-style extras, with distinct patterned robes and articulated arms.
 const skin=mat('#e5bc92'),hair=mat('#292c35'),eye=mat('#252c30');
 function person(x,y,z,color,yaw=0,elder=false){
  const g=group(x,y,z);g.rotation.y=yaw;const robe=mat(color),trim=elder?gold:cream;
  const body=group(0,0,0,g);box(.74,1.05,.43,robe,0,1.16,0,body);box(.86,.12,.48,trim,0,.92,0,body);
  let lap=box(.09,.5,.04,trim,-.11,1.50,.235,body);lap.rotation.z=.55;lap=box(.09,.5,.04,trim,.10,1.50,.237,body);lap.rotation.z=-.55;
  for(let j of [-1,1]){box(.30,.65,.34,robe,j*.205,.38,0,body);box(.32,.16,.42,dark,j*.205,.08,.06,body);}
  let head=group(0,1.85,0,body);cyl(.32,.30,.64,skin,0,.04,0,head,24);cyl(.30,.35,.20,hair,0,.33,-.015,head,24);box(.62,.41,.15,hair,0,.095,-.27,head);
  for(let j of [-1,1]){box(.055,.085,.025,eye,j*.128,.055,.30,head);}
  box(.10,.025,.023,eye,0,-.10,.318,head);cyl(.14,.19,.19,hair,0,.49,0,head);
  if(elder)box(.22,.28,.06,white,0,-.22,.29,head);
  const arms=[];for(let j of [-1,1]){let a=group(j*.49,1.59,0,body);box(.25,.58,.32,robe,0,-.27,0,a);box(.18,.14,.23,skin,0,-.59,0,a);arms.push(a);}
  return {g,body,head,arms};
 }
 const crowd=[];const robeColors=['#805d53','#466b7a','#6e6752','#7d7e9c','#50786d','#a77b55'];
 for(let i=0;i<26;i++){let side=i%2?1:-1,x=side*(4.8+(i%5)*1.15+r()*.6),z=1+Math.floor(i/5)*2.55+r()*.8;let o=person(x,0,z,robeColors[i%6],(r()-.5)*.47,false);o.g.scale.setScalar(.83+r()*.18);crowd.push(o);}
 const elder=person(3.4,0,-1.1,'#596d67',-.56,true);
 const disciples=[];for(let i=0;i<10;i++){let x=(i-4.5)*2.6,y=5.1+Math.abs(i-4.5)*.22,z=14+Math.abs(i-4.5)*.55;let o=person(x,y,z,'#eef1dc',Math.PI,false);o.g.scale.setScalar(1.06);disciples.push([o,y]);}
 // Floating sword conveyances and winged spirit silhouettes for the establishing shot.
 const flyers=[];
 for(let i=0;i<9;i++){const g=group(0,0,0);let sword=box(.26,.10,2.7,gold,0,0,0,g);let blade=M(new T.ConeGeometry(.30,1.0,4),cream,0,0,1.75,g);blade.rotation.x=Math.PI/2;let rider=person(0,.12,-.15,robeColors[i%6],0,false);g.add(rider.g);rider.g.position.set(0,.12,-.15);rider.g.scale.setScalar(.7);flyers.push(g);}
 const birds=[];
 for(let i=0;i<3;i++){const g=group(0,0,0);let b=M(new T.SphereGeometry(1,10,7),white,0,0,0,g);b.scale.set(.32,.32,.91);
  const neck=cyl(.10,.15,.76,white,0,.32,.66,g);neck.rotation.x=.48;
  M(new T.SphereGeometry(.16,8,6),white,0,.66,.88,g);let beak=M(new T.ConeGeometry(.065,.40,5),gold,0,.64,1.12,g);beak.rotation.x=Math.PI/2;
  let wings=[];for(const side of [-1,1]){const w=group(side*.25,.07,0,g);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,0,.42,side*1.65,0,.05,side*2.1,0,-.45,side*.58,0,-.34,0,0,-.45],3));geo.setIndex([0,1,2,0,2,3,0,3,4]);geo.computeVertexNormals();M(geo,new T.MeshStandardMaterial({color:'#f8f2d9',side:T.DoubleSide}),0,0,0,w);wings.push(w);}
  birds.push([g,wings]);}
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const sh=shadowCanvas.getContext('2d');const sg=sh.createRadialGradient(64,64,10,64,64,62);sg.addColorStop(0,'rgba(43,48,39,.52)');sg.addColorStop(1,'rgba(43,48,39,0)');sh.fillStyle=sg;sh.fillRect(0,0,128,128);
 const sombra=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false});
 const mkShadow=(x,z,sx,sz)=>{const m=M(new T.PlaneGeometry(sx,sz),sombra,x,.015,z);m.rotation.x=-Math.PI/2;return m;};
 crowd.forEach(a=>mkShadow(a.g.position.x,a.g.position.z,1.6,1.1));mkShadow(3.4,-1.1,1.6,1.1);
 const heroShadows=[mkShadow(-.85,-.9,1.8,1.4),mkShadow(-2.7,-1,1.8,1.4),mkShadow(1.1,1,1.8,1.4)];
 const lotusMat=mat('#fffaf0',.39),lotusTint=mat('#f4c6cf',.5),lotusCore=mat('#d7bd72',.4);
 const lotuses=[];for(let j=0;j<8;j++){const g=group(0,0,0);let center=M(new T.SphereGeometry(.25,10,7),lotusCore,0,.07,0,g);center.scale.y=.25;
  for(let k=0;k<18;k++){let a=k<10?k*TAU/10:(k-10)*TAU/8+.2;let o=M(new T.SphereGeometry(1,10,6),k%2?lotusMat:lotusTint,Math.sin(a)*.45,.14,Math.cos(a)*.45,g);o.scale.set(.20,.14,.58);o.rotation.y=a;o.rotation.x=-.24;if(k>=10){o.scale.set(.17,.095,.36);o.rotation.x=-.55;o.position.multiplyScalar(.64);o.position.y=.20;} }
  const ring=M(new T.TorusGeometry(.9,.024,5,32),vmat,0,.015,0,g);ring.rotation.x=Math.PI/2;lotuses.push(g);}
 // A warm amber pool of light around the lotus ascent, with drifting motes.
 const motes=[];for(let i=0;i<45;i++){let o=M(new T.SphereGeometry(.035+r()*.025,5,4),vmat,0,0,0);motes.push(o);}
 const attention=createAttention({lu:{model:lu,rig:luRig,face:luFace},meng:{model:meng,rig:mengRig,face:mengFace},yun:{model:yun,rig:yunRig,face:yunFace}});
 const mount=()=>{for(const o of [lu,meng,yun,wagon])if(o.parent!==world)world.add(o);};
 const cam=(p,q,fov=42)=>{camera.position.set(...p);camera.lookAt(...q);camera.fov=fov;camera.filmOffset=0;camera.updateProjectionMatrix();};
 function render(t,real){
  mount();updateSanctuary(t);const s=sm((t-186.8)/12.0),wz=mix(-21,-5.5,s);
  carriage.position.copy(carRestPos);carriage.quaternion.copy(carRestQ);wagon.position.set(-1.2,0,wz);animateHorse(t,wz, t<198.8?1.65:0);
  const daylight=sm((t-186.8)/1.2);hemi.intensity=1.35+.65*daylight;sun.intensity=1.1+1.85*daylight;
  for(let i=0;i<seeds.length;i++){let [x,y,z,len,v]=seeds[i],yy=((y-t*v)%14+14)%14,j=i*6;rp[j]=x+.1*yy;rp[j+1]=yy;rp[j+2]=z;rp[j+3]=x+.1*(yy+len);rp[j+4]=yy+len;rp[j+5]=z+.02;}rg.attributes.position.needsUpdate=true;
  ward.rotation.z=(t-186)*.012;for(let i=0;i<clouds.length;i++){let [o,x]=clouds[i];o.position.x=x+Math.sin(t*.09+i)*4;}
  for(let i=0;i<flyers.length;i++){let g=flyers[i],p=((t-186.8)*.075+i*.115)%1;g.position.set((i%2?1:-1)*(35*(1-p)+5+i*.35),10+i%4*3+5*p,-8+62*p);g.rotation.y=(i%2?-.51:.51);g.visible=t<200;}
  birds.forEach(([g,w],i)=>{const f=((t-186.8)*.08+i*.26)%1;g.visible=t<199.8;g.position.set(-29+f*54,13+i*3+Math.sin(f*Math.PI)*2,1+f*33);g.rotation.y=1.02;w.forEach((o,j)=>o.rotation.z=(j?1:-1)*Math.sin(t*4.0+i)*.44);});
  const onGround=t>=199.8;heroShadows.forEach(o=>o.visible=onGround);heroShadows[2].visible=onGround&&t<220.5;
  if(onGround) wagon.position.set(-7.8,0,-6.8);
  if(!onGround){
   animateLu(luRig,184,wz,real);animateMeng(mengRig,184,wz,real);animateYun(yunRig,184,wz,real);
  }else{
   const u=sm((t-199.8)/1.1),glZ=-.9;
   finalePose(luRig,{role:'lu',real,x:-.85,y:0,z:glZ,yaw:t<218.4?.14:.65,time:t,look:t<209?.10:.28,pitch:t<205?-.24:t<218.4?-.03:-.32,gesture:cue(t)?.[2]==='lu'?.37:0});
   finalePose(mengRig,{role:'meng',real,x:-2.7,y:0,z:-1.0,yaw:.33,time:t,look:t<219?.34:.46,pitch:t<205?-.28:-.22,gesture:cue(t)?.[2]==='meng'?.75:0});
   const flight=clamp((t-220.3)/8.5),k=flight*7,fy=k*.74,fz=1.0+k*1.76;
   const fly=t>=220.3&&t<228.8,turn=sm((t-227.5)/1.6),yaw=mix(0,Math.PI,turn);
   finalePose(yunRig,{role:'yun',real,x:1.1,y:fy,z:fz,yaw,time:t,kind:fly?'walk':'stand',pitch:0,gesture:t>=230.4&&t<237.9?.55:0});
   for(let j=0;j<8;j++){let g=lotuses[j],q=clamp((k-j+.9)*1.8);g.visible=t>=220.3&&q>0&&(j===7||t<232.3);g.position.set(1.1+(j%2?.22:-.22),j*.74-.045,1.0+j*1.76);g.scale.setScalar(sm(q)*(1-(j===7?0:1)*sm((t-229)/3.3)));}
   for(let i=0;i<motes.length;i++){let a=i*2.399+t*1.1,m=motes[i];m.visible=t>220.3&&t<232.4;m.position.set(1.1+Math.cos(a)*(.35+i%6*.16),fy+((i*.17+t*.21)%2.1),fz+Math.sin(a)*(.4+i%5*.15));}
  }
  if(!onGround){lotuses.forEach(g=>g.visible=false);motes.forEach(g=>g.visible=false)}
  for(let i=0;i<disciples.length;i++){const [o,y]=disciples[i];o.g.position.y=y+.055*Math.sin(t*1.8+i);const bow=sm((t-228.8)/.7)*(1-sm((t-230.0)/.65));o.body.rotation.x=.28*bow+.018*Math.sin(real*.95+i);o.head.rotation.y=.17*Math.sin(real*.36+i*.7);o.head.rotation.x=.025*Math.sin(real*.84+i);o.arms[0].rotation.x=-.64*bow+.025*Math.sin(real*.85+i);o.arms[1].rotation.x=-.64*bow+.025*Math.sin(real*.82+i*1.7);}
  for(let i=0;i<crowd.length;i++){let a=crowd[i];a.head.rotation.x=-.06-.28*sm((t-222)/3);a.head.rotation.y=.16*Math.sin(real*.54+i)+.06*Math.sin(real*.92+i*1.7);a.body.rotation.z=.021*Math.sin(real*.73+i*.65);a.arms[0].rotation.x=.06*Math.sin(real*.86+i);a.arms[1].rotation.x=.045*Math.sin(real*.79+i*1.4);}
  elder.arms[0].rotation.x=cue(t)?.[2]==='elder'?-.68+.12*Math.sin(t*3):0;
  const gaze=attention.apply(t,real,{mode:onGround?'gate':'arrival',elder:elder.head.getWorldPosition(new T.Vector3())});
  animateAccessories(luRig,'lu',t,real);animateAccessories(mengRig,'meng',t,real);animateAccessories(yunRig,'yun',t,real);
  luFace.draw(t,real,gaze.lu);mengFace.draw(t,real,gaze.meng);yunFace.draw(t,real,gaze.yun);
  if(t<189.8)cam([12.5,5.5,wz-6.0],[-2.3,3.4,wz+1.5],53);
  else if(t<196.9){let u=sm((t-189.8)/7.1);cam([10-10*u,5+6*u,-21+8*u],[0,13+7*u,37],55);}
  else if(t<199.8)cam([8.5,3.6,wz+7],[-1,2.0,wz+1.4],48);
  else if(t<204.7)cam([.3,2.55,3.7],[-2.45,1.45,-1],39);
  else if(t<209.8)cam([.2,2.18,2.3],[-.85,1.68,-.9],37);
  else if(t>=212.2&&t<216.4)cam([-.6,2.3+(t-212.2)*.52,1.6],[0,6.8,15],48);
  else if(t<218.4)cam([2.5,2.4,2.8],[3.4,1.65,-1.1],37);
  else if(t<220.3)cam([2.5,2.15,4.45],[-.1,1.55,-.2],40);
  else if(t<225.0){let f=clamp((t-220.3)/8.5);cam([6.0,2.6+f*4.8,-2+f*8],[1.1,1.35+f*5.2,1.0+f*12.3],47);}
  else if(t<230.4){let f=clamp((t-220.3)/8.5);cam([8-6*sm((t-225)/4.9),4.3+f*2,-3+f*5],[.5,5.8,13],49);}
  else if(t<238.1)cam([2.5,7.4,7.4],[1.1,6.95,13.32],40);
  else if(t<239.6)cam([-.15,2.2,3.0],[-1.8,1.6,-.95],46);
  else if(t<242.5)cam([1.7,7.0,8.0],[1.1,6.95,13.32],37);
  else cam([10.0,6.0,-6.0],[0,12,25],53);
  renderer.render(world,camera);
 }
 return {render,world};
}
