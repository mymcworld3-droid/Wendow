import {clone as cloneNPCSource} from 'three/addons/utils/SkeletonUtils.js';
import {createNPCFactory} from './npcs.js';
import './style.css';
import {createFace} from './faces.js';
import {setupRig,animateLu,animateMeng,animateYun,animateAccessories} from './motion.js';
import {dialogue,cue,names,namesZh,formatTime,wagonZ,carriageVisible,carriageReveal,approachShot,approachShotEnd} from './story.js';
import {duration,toStory,fromStory,toLegacy,fadeAt} from './timing.js';
import {createLore} from './lore.js';
import {createHorseMotion} from './horse.js';
import {createFinale} from './finale.js';
import {auraState} from './aura.js';
import {createAttention} from './attention.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import luUrl from '../assets/lu_yang.glb?url';
import mengUrl from '../assets/meng_jingzhou.glb?url';
import yunUrl from '../assets/yun_zhi.glb?url';
import wagonUrl from '../assets/carriage_horse.glb?url';
import rainAudioUrl from '../assets/rain_ambience.mp3?url';
const $=id=>document.getElementById(id),holder=$('scene'),scene=new T.Scene();
scene.background=new T.Color('#627d87');scene.fog=new T.FogExp2('#627d87',.032);
const camera=new T.PerspectiveCamera(41,1,.1,160);
let renderer;
try {renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}
catch(error){
 const panel=document.createElement('div');panel.id='webgl-warning';
 panel.innerHTML='<strong>此瀏覽器未啟用 WebGL 2</strong><p>這是即時 3D 動畫，需要支援 WebGL 2 的瀏覽器。請在裝置本機的 Chrome、Safari 或 Edge 開啟，並確認硬體加速已啟用。</p><p lang="en">Live 3D rendering requires WebGL 2.</p>';
 holder.appendChild(panel);document.getElementById('title').style.display='none';document.querySelector('footer').querySelectorAll('button,select,input').forEach(x=>x.disabled=true);throw error;
}renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;holder.appendChild(renderer.domElement);
scene.add(new T.HemisphereLight(0xd9e8f4,0x716750,2.3));
const key=new T.DirectionalLight(0xffe9d2,2.65);key.position.set(-3,8,4);key.castShadow=true;key.shadow.mapSize.set(1536,1536);key.shadow.radius=3;Object.assign(key.shadow.camera,{left:-10,right:10,top:12,bottom:-12,near:.5,far:28});key.shadow.normalBias=.018;key.shadow.bias=-.00025;scene.add(key);
const edge=new T.DirectionalLight(0xc9e5f9,1.5);edge.position.set(4,3,-8);scene.add(edge);
const mat=(c,r=.85,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const groundMat=mat('#587047'), mudMat=mat('#635242',.48,.035), rockMat=mat('#6c7974'), grassMat=mat('#4a7650'), leafMat=mat('#41634c'), leafMat2=mat('#578669'), barkMat=mat('#514d39');
function mesh(g,m,x,y,z,rx=0,ry=0,rz=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);scene.add(o);return o}
// Deterministic mottled wet-earth colour, not a uniform flat grey road.
const earth=document.createElement('canvas');earth.width=earth.height=256;const ec=earth.getContext('2d');ec.fillStyle='#b4b09d';ec.fillRect(0,0,256,256);
let texseed=713;const tr=()=>{texseed=(1664525*texseed+1013904223)>>>0;return texseed/4294967296};
for(let i=0;i<9000;i++){const v=Math.floor(40+tr()*120);ec.fillStyle='rgba('+v+','+v+','+Math.floor(v*.88)+','+(.05+tr()*.24)+')';ec.beginPath();ec.ellipse(tr()*256,tr()*256,.3+tr()*6,.2+tr()*3,tr()*6.28,0,6.28);ec.fill();}
const routeEnd=wagonZ(184),routeLength=routeEnd+145,routeCenter=routeEnd/2;
const earthMap=new T.CanvasTexture(earth);earthMap.colorSpace=T.SRGBColorSpace;earthMap.wrapS=earthMap.wrapT=T.RepeatWrapping;earthMap.repeat.set(3,43*routeLength/110);earthMap.anisotropy=4;mudMat.map=earthMap;
const forestFloor=mesh(new T.PlaneGeometry(140,routeLength),groundMat,0,-.11,routeCenter,-Math.PI/2);forestFloor.receiveShadow=true;
const road=mesh(new T.PlaneGeometry(6.6,routeLength),mudMat,0,-.075,routeCenter,-Math.PI/2);road.receiveShadow=true;
let seed=12983;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const range=(a,b)=>a+(b-a)*rand();
function batch(g,m,base){
 const instances=[];
 // Fixed-world forest tiles. Deterministic variation of scale and x keeps
 // passing scenery natural rather than a visible repeating backdrop.
 for(let k=0;k<=Math.ceil((routeEnd+34)/64);k++){
  for(let i=0;i<base.length;i++){
   const v=base[i],j=k?Math.sin((i+1)*2.73+k*1.79):0;
   instances.push({...v,p:[v.p[0]+j*.35,v.p[1],v.p[2]+k*64],s:v.s?[v.s[0]*(1+j*.06),v.s[1]*(1+j*.035),v.s[2]*(1+j*.06)]:undefined});
  }
 }
 const im=new T.InstancedMesh(g,m,instances.length),o=new T.Object3D();instances.forEach((v,i)=>{o.position.set(...v.p);o.scale.set(...(v.s||[1,1,1]));o.rotation.set(...(v.r||[0,0,0]));o.updateMatrix();im.setMatrixAt(i,o.matrix);if(v.c)im.setColorAt(i,new T.Color(v.c));});scene.add(im);return im}
const trunks=[],canopies=[],leaves=[],rocks=[],grasses=[],mudpatch=[],bamboo=[];
for(let i=0;i<150;i++){
 let side=rand()<.5?-1:1,x=side*range(7,27),z=range(-40,40),h=range(4,10);
 trunks.push({p:[x,h*.42,z],s:[range(.18,.44),h,.24],r:[0,0,range(-.10,.10)]});
 for(let j=0;j<3;j++)canopies.push({p:[x+range(-1,1),h+range(-.8,.8),z+range(-1,1)],s:[range(1.5,3.6),range(1,2.2),range(1.2,3.1)],r:[0,rand()*6.28,0],c:rand()<.5?'#a2bc8f':'#83ad8c'});
}
for(let i=0;i<110;i++){let x=(rand()<.5?-1:1)*range(6.5,12),z=range(-30,32),h=range(3,7);bamboo.push({p:[x,h/2,z],s:[.068,h,.068],r:[range(-.05,.05),0,range(-.1,.1)]});for(let j=0;j<3;j++)leaves.push({p:[x+range(-.5,.5),h*(.6+j*.15),z+range(-.4,.4)],s:[range(.4,.9),.09,.16],r:[0,rand()*6.28,range(-.5,.5)]})}
for(let i=0;i<55;i++){let x=(rand()<.5?-1:1)*range(4.65,6.45),z=range(-32,32),h=range(2.1,5.5);bamboo.push({p:[x,h/2,z],s:[.075,h,.075],r:[range(-.025,.025),0,range(-.07,.07)]});for(let j=0;j<2;j++)leaves.push({p:[x+range(-.25,.25),h*(.69+j*.2),z+range(-.2,.2)],s:[range(.3,.75),.075,.13],r:[0,rand()*6.28,range(-.4,.4)]})}
for(let i=0;i<300;i++){const x=(rand()<.5?-1:1)*range(3.45,12),z=range(-34,34);grasses.push({p:[x,.14,z],s:[.15,range(.12,.55),.15],r:[0,rand()*6.28,range(-.35,.35)]});}
for(let i=0;i<80;i++){rocks.push({p:[(rand()<.5?-1:1)*range(3.25,9),.02,range(-32,32)],s:[range(.2,.82),range(.12,.52),range(.3,1.1)],r:[0,rand()*6.28,0]})}
for(let i=0;i<140;i++){mudpatch.push({p:[range(-3.1,3.1),-.068,range(-30,30)],s:[range(.12,.7),range(.1,.65),1],r:[-Math.PI/2,0,rand()*6.28],c:rand()<.6?'#a89a83':'#625748'})}
batch(new T.CylinderGeometry(1,1,1,7),barkMat,trunks);batch(new T.IcosahedronGeometry(1,1),leafMat,canopies);batch(new T.CylinderGeometry(1,1,1,6),grassMat,bamboo);batch(new T.IcosahedronGeometry(1,1),leafMat2,leaves);batch(new T.ConeGeometry(1,1,3),grassMat,grasses);batch(new T.DodecahedronGeometry(1,0),rockMat,rocks);batch(new T.CircleGeometry(1,12),mat('#4b4b41',.25,.18),mudpatch);
// Fine stylized grass clusters, individually shaped blades rather than solid cones.
function tuftGeometry(){
 const v=[],ix=[];
 for(let i=0;i<7;i++){
  const a=i*2.399,rx=Math.cos(a),rz=Math.sin(a),bx=rx*(i%3)*.07,bz=rz*(i%3)*.07,h=.32+(i%4)*.08,w=.032+(i%2)*.013,k=v.length/3;
  v.push(bx-rz*w,0,bz+rx*w,bx+rz*w,0,bz-rx*w,bx+rx*.075+rz*w*.6,h*.55,bz+rz*.075-rx*w*.6,bx+rx*.075-rz*w*.6,h*.55,bz+rz*.075+rx*w*.6,bx+rx*.19,h,bz+rz*.19);
  ix.push(k,k+1,k+2,k,k+2,k+3,k+3,k+2,k+4);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
const tufts=[],tuftMat=mat('#e0e7ba',.93);tuftMat.side=T.DoubleSide;
for(let i=0;i<1200;i++){
 const sign=rand()<.5?-1:1,x=sign*range(3.45,8.5),z=range(-32,32),q=range(.60,1.3);
 tufts.push({p:[x,-.08,z],s:[q,q*range(.64,1.12),q],r:[0,rand()*6.28,0],c:['#769d50','#4d743d','#a7ba6a','#658d46'][i%4]});
}
batch(tuftGeometry(),tuftMat,tufts).receiveShadow=true;
const puddleMat=mat('#587078',.13,.42);puddleMat.transparent=true;puddleMat.opacity=.72;
const puddles=[];for(let i=0;i<15;i++){const x=range(-2.85,2.85),z=range(-20,20),sx=range(.33,1),sy=range(.3,1.2);const p=mesh(new T.CircleGeometry(1,32),puddleMat,x,-.064,z,-Math.PI/2);p.scale.set(sx,sy,1);puddles.push({x,z,sx,sy});}
// Additional fixed-world rain puddles, along the entire route.
const originalPuddles=puddles.slice();
for(let k=1;k<=Math.ceil((routeEnd+22)/40);k++)for(const p of originalPuddles){
 const o=mesh(new T.CircleGeometry(1,24),puddleMat,p.x,-.064,p.z+40*k,-Math.PI/2);o.scale.set(p.sx,p.sy,1);
}
puddles.push({x:1.25,z:.25,sx:1,sy:.65});let heroP=mesh(new T.CircleGeometry(1,32),puddleMat,1.25,-.063,.25,-Math.PI/2);heroP.scale.set(1,.65,1);
const rippleG=new T.RingGeometry(.88,1,24),ripples=[];
for(let i=0;i<46;i++){const p=puddles[i%puddles.length],m=new T.MeshBasicMaterial({color:0xb9dce0,transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide});const r=mesh(rippleG,m,p.x+range(-p.sx*.3,p.sx*.3),-.06,p.z+range(-p.sy*.3,p.sy*.3),-Math.PI/2);ripples.push({r,z0:r.position.z,offset:rand()*2,scale:range(.15,.5)})}
const rainCount=2100, rainPos=new Float32Array(rainCount*6),rainSeeds=[];
for(let i=0;i<rainCount;i++)rainSeeds.push([range(-13,13),range(0,12),range(-25,45),range(.15,.40),range(6,11)]);
const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(rainPos,3).setUsage(T.DynamicDrawUsage));const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xb8d1d4,transparent:true,opacity:.36,depthWrite:false}));rain.frustumCulled=false;scene.add(rain);
const loader=new GLTFLoader();const [l,m,y,w]=await Promise.all([luUrl,mengUrl,yunUrl,wagonUrl].map(x=>loader.loadAsync(x)));
const lu=l.scene,meng=m.scene,yun=y.scene,wagon=w.scene;const npcs=createNPCFactory({lu:cloneNPCSource(lu),meng:cloneNPCSource(meng),yun:cloneNPCSource(yun)});const lore=createLore();scene.add(lu,wagon,meng,yun);
const rig=(o)=>{const b={};o.traverse(x=>{if(x.isBone)b[x.name]={o:x,q:x.quaternion.clone()}});return b},lb=rig(lu),mb=rig(meng),yb=rig(yun);
const luFace=createFace(lu,lb.Head.o),mengFace=createFace(meng,mb.Head.o,true),yunFace=createFace(yun,yb.Head.o,false,true);
const W= wagon.getObjectByName('Carriage'), H=wagon.getObjectByName('Horse');W.scale.x=1.45;const carRestPos=W.position.clone(),carRestQ=W.quaternion.clone(),rollAxis=new T.Vector3(0,0,1);
const luRig=setupRig(lu),mengRig=setupRig(meng),yunRig=setupRig(yun);[lu,meng,yun,wagon].forEach(o=>o.traverse(m=>{if(m.isMesh&&m.name!=='AnimatedFace'){m.castShadow=true;m.receiveShadow=true;}}));
for(const z of [-2.60,1.43]){const lamp=new T.PointLight(0xffc36c,9,5.5,2);lamp.position.set(1.83,3.62,z);wagon.add(lamp);}
const cabinFill=new T.PointLight(0xffedda,5.2,5.2,2);cabinFill.position.set(0,3.91,-.7);wagon.add(cabinFill);
const sc=document.createElement('canvas');sc.width=sc.height=128;const ctx=sc.getContext('2d');let gr=ctx.createRadialGradient(64,64,8,64,64,64);gr.addColorStop(0,'rgba(0,0,0,.66)');gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,128,128);const shmat=new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false});const shadow=(x,z,sx,sz)=>{let o=mesh(new T.PlaneGeometry(sx,sz),shmat,x,-.043,z,-Math.PI/2);return o};const luShadow=shadow(0,0,1.9,1.65),carShadow=shadow(0,0,3.8,5.2),horseShadow=shadow(0,0,1.9,3.1);const yunShadow=shadow(0,0,1.8,1.55);const animateHorse=createHorseMotion(wagon);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const cam=(p,target,fov=40)=>{camera.position.set(...p);camera.lookAt(...target);camera.fov=fov;camera.updateProjectionMatrix()};
const attention=createAttention({lu:{model:lu,rig:luRig,face:luFace},meng:{model:meng,rig:mengRig,face:mengFace},yun:{model:yun,rig:yunRig,face:yunFace}});
const finale=createFinale({camera,renderer,lu,meng,yun,wagon,luRig,mengRig,yunRig,luFace,mengFace,yunFace,animateHorse,carriage:W,carRestPos,carRestQ,npcs});
function display(t,real){
 $('title').style.opacity=String((1-smooth((t-2.25)/1.1))*smooth(t/.45));
 $('end').style.opacity=String(smooth((t-242.5)/.65));
 const active=cue(t);$('sub').classList.toggle('narration',active?.[2]==='narrator');
 $('sub-en').textContent=active?(active[2]==='narrator'?active[3]:(names[active[2]]?names[active[2]]+'  •  ':'')+'“'+active[3]+'”'):'';
 $('sub-zh').textContent=active?((namesZh[active[2]]?namesZh[active[2]]+'：':'')+active[4]):'';
 $('sub').hidden=!active;$('seek').value=real;$('time').textContent=formatTime(real)+' / '+formatTime(duration);
}
function render(real){
 real=clamp(real,0,duration);const t=toStory(real);
 $('aura-shadow').style.opacity=String(.82*auraState(t).darkness);
 const carriageOn=carriageVisible(t);wagon.visible=meng.visible=carriageOn;carShadow.visible=horseShadow.visible=carriageOn;
 if(t>=186.8){
  lore.draw(toLegacy(real),t);
  const boardingFade=smooth((t-199.22)/.36)*smooth((200.25-t)/.4);
  $('cut-fade').style.opacity=String(boardingFade);
  soundtrack.volume=Math.max(0,(1-smooth((t-186.8)/3))*.75);
  finale.render(t,real);display(t,real);return;
 }
 for(const o of [lu,meng,yun,wagon])if(o.parent!==scene)scene.add(o);
 const vision=lore.draw(toLegacy(real),t);
 const fade=fadeAt(real);$('cut-fade').style.opacity=String(fade);
 soundtrack.volume=(vision?.55:1)*(1-.12*fade)*(1-.80*smooth((t-184)/2.4));
 camera.filmOffset=0;
 const wagz=wagonZ(t),speed=Math.max(0,(wagonZ(toStory(Math.min(duration,real+.025)))-wagonZ(toStory(Math.max(0,real-.025))))/.05);
 const movement=clamp(speed/1.35),distance=wagz+2.2;
 const bob=movement*(.034*Math.sin(distance*5.4)+.011*Math.sin(distance*12.1));
 const roll=movement*(.011*Math.sin(distance*2.7)+.004*Math.sin(distance*5.5));
 const rq=new T.Quaternion().setFromAxisAngle(rollAxis,roll);
 W.position.copy(carRestPos);W.position.y+=bob;W.quaternion.copy(carRestQ).premultiply(rq);
 function seatedSway(model){const pivot=new T.Vector3(-.72+carRestPos.x,carRestPos.y,wagz+carRestPos.z);model.position.sub(pivot).applyQuaternion(rq).add(pivot);model.position.y+=bob;model.quaternion.premultiply(rq);model.updateMatrixWorld(true);}

 const {x:lux,y:luy,z:luz}=animateLu(luRig,t,wagz,real);animateMeng(mengRig,t,wagz,real);animateYun(yunRig,t>=107.4&&t<=109.65?107.39:t,wagz,real);
 seatedSway(meng);if(t>=30.1)seatedSway(lu);if(t>=115.25)seatedSway(yun);
 luShadow.position.set(lux,-.043,luz);luShadow.visible=t<27;carShadow.position.set(-.72,-.043,wagz-.6);horseShadow.position.set(-.72,-.043,wagz+4.2);wagon.position.set(-.72,0,wagz);animateHorse(t,wagz,speed);
 yunShadow.visible=t>=98&&t<109.66;yunShadow.position.set(yun.position.x,-.043,yun.position.z);
 const gaze=attention.apply(t,real);animateAccessories(luRig,'lu',t,real);animateAccessories(mengRig,'meng',t,real);animateAccessories(yunRig,'yun',t,real);luFace.draw(t,real,gaze.lu);mengFace.draw(t,real,gaze.meng);if(yun.visible)yunFace.draw(t,real,gaze.yun);
 // Camera key/fill lights follow the moving carriage; the forest remains a real scene.
 const lightZ=t<carriageReveal?luz:luz+(wagz-luz)*smooth((t-carriageReveal)/2.4);
 key.position.set(-3,8,lightZ+4);key.target.position.set(0,0,lightZ);key.target.updateMatrixWorld();edge.position.set(4,3,lightZ-8);
 if(vision){camera.filmOffset=-12.7;cam([2.10,3.30,wagz+.38],[-.63,3.10,wagz-2.12],40);}
 else if(t<3.7)cam([6.2-t*.47,3.15-t*.20,luz+6.1-t*.43],[lux,1.35,luz+.2],42);
 else if(t<5.6)cam([lux+3.4,1.90,luz+3.8],[lux,1.35,luz],39);
 else if(t<7.7)cam([lux+1.12,2.12,luz+2.85],[lux,2.08,luz],38);
 else if(t<carriageReveal)cam([lux+2.2,1.33,luz+2.2],[lux,.87,luz],42);
 // Keep Lu in the foreground and the approaching horse in the rear lane.
 // A single wide shot makes the distance shrink continuously before the close-up.
 else if(t<approachShotEnd){const shot=approachShot(t);cam(shot.position,shot.target,shot.fov);}

 else if(t<15)cam([4.3,2.50,wagz+8.90],[-.65,2.12,wagz+4.3],46);
 else if(t<20.1)cam([2.85,3.40,wagz+.03],[-.63,3.15,wagz-2.12],39);
 else if(t<23.5)cam([lux+2.5,2.25,luz+2.9],[lux,1.28,luz],43);
 else if(t<27.3){const rise=smooth((t-23.5)/3.8);cam([5.3,3.0+.62*rise,wagz+4.50],[1.12,1.60+.46*rise,wagz+.61],45);}
 else if(t<30.2)cam([2.3,3.28,wagz-.55],[-.08,2.68,wagz+1.12],54);
 else if(t<43){
  const a=cue(t);if(a?.[2]==='lu')cam([1.90,3.20,wagz-.70],[-.05,3.13,wagz+1.19],43);
  else cam([1.94,3.30,wagz+.28],[-.63,3.10,wagz-2.12],42);
 }else if(t<97.7){
  const a=cue(t);if(t>=47.5&&t<53){cam([6.5,3.1,wagz+5.55],[-.72,2.25,wagz+1.3],45);}
  else if(a?.[2]==='lu'||a?.[2]==='narrator')cam([1.73,3.25,wagz-.65],[-.06,3.12,wagz+1.19],38);
  else if(a?.[2]==='meng')cam([2.10,3.30,wagz+.38],[-.63,3.10,wagz-2.12],40);
  else cam([4.8,3.08,wagz-.25],[-.52,2.65,wagz-.40],48);
 }else if(t<100.2)cam([4.6,2.35,wagz+7.7],[-.72,2.25,wagz+4.55],46);
 else if(t<106.8)cam([4.1,2.70,yun.position.z+3.5],[yun.position.x-.6,1.95,yun.position.z],43);
 else if(t<109.66)cam([yun.position.x-1.55,2.36,yun.position.z+2.65],[yun.position.x,2.19,yun.position.z],38);
 else if(t<111.55)cam([5.2,3.27,wagz+4.25],[1.13,2.02,wagz+.66],46);
 else if(t<115.75)cam([3.7,3.18,wagz+.20],[-1.25,2.67,wagz-.45],43);
 else if(t<116.4)cam([1.82,3.20,wagz-.65],[-.05,3.13,wagz+1.19],39);
 else if(t<183.4){
  const a=cue(t);
  if((t>=137.65&&t<139.2)||(t>=162.15&&t<163.5))cam([1.82,3.20,wagz-.65],[-.05,3.13,wagz+1.19],38);
  else if(t>=147.35&&t<148.8)cam([.84,3.23,wagz-.35],[-1.79,3.13,wagz-.58],37);
  else if(t>=173.55&&t<175)cam([2.05,3.30,wagz+.03],[-.63,3.10,wagz-2.12],39);
  else if(t>=156&&t<162.15)cam([3.75,3.8,wagz+.20],[-.50,2.50,wagz-.45],45);
  else if(a?.[2]==='yun')cam([.84,3.23,wagz-.35],[-1.79,3.13,wagz-.58],40);
  else if(a?.[2]==='lu')cam([1.82,3.20,wagz-.65],[-.05,3.13,wagz+1.19],39);
  else if(a?.[2]==='meng')cam([2.05,3.30,wagz+.03],[-.63,3.10,wagz-2.12],41);
  else cam([4.75,3.20,wagz-.10],[-.70,2.75,wagz-.35],50);
 }else if(t<184)cam([.84,3.23,wagz-.35],[-1.79,3.13,wagz-.58],40);else cam([1.82,3.20,wagz-.65],[-.05,3.13,wagz+1.19],37);
 camera.position.y+=bob*.27 + .021*Math.sin(real*.67);camera.translateX(.018*Math.sin(real*.53));if(!vision&&t>30.2&&t<183.4){camera.fov-=.35+.4*Math.sin(real*.39);camera.updateProjectionMatrix();}
 const rainCenter=t>=30.1?wagz+2.2:0;
 for(let i=0;i<rainCount;i++){let [x,y,z,len,v]=rainSeeds[i];z+=rainCenter;let Y=((y-t*v)%12+12)%12;let j=i*6;const dx=x+.1*Y;const inside=carriageOn&&Y<4.30&&Math.abs(dx+.72)<1.88&&z>wagz-2.80&&z<wagz+1.58;const dryYun=t>=98&&t<109.66&&Math.hypot(dx-yun.position.x,z-yun.position.z)<.83&&Y<3.6;if(inside||dryYun)Y=-10;rainPos[j]=x+.10*Y;rainPos[j+1]=Y;rainPos[j+2]=z;rainPos[j+3]=x+.10*(Y+len);rainPos[j+4]=Y+len;rainPos[j+5]=z+.03;}
 rainGeo.attributes.position.needsUpdate=true;
 for(let {r,z0,offset,scale} of ripples){r.position.z=z0+(t>=30.1?Math.max(0,Math.round((wagz-z0)/40))*40:0);let k=(t+offset)%1.6/1.6;r.scale.setScalar(.03+k*scale);r.material.opacity=.32*(1-k)}
 display(t,real);renderer.render(scene,camera);
}
function resize(){renderer.setSize(holder.clientWidth,holder.clientHeight,false);camera.aspect=holder.clientWidth/holder.clientHeight;camera.updateProjectionMatrix();render(current)}
const soundtrack=new Audio(rainAudioUrl);soundtrack.preload='auto';soundtrack.loop=true;
let current=0,paused=true,rate=1,last=performance.now(),capture=new URLSearchParams(location.search).has('capture');if(capture){document.body.classList.add('capture');paused=true;}else $('play').textContent='▶';
const start=()=>{if(current>=duration)current=0;paused=false;last=performance.now();soundtrack.currentTime=current%(soundtrack.duration||28);soundtrack.play().catch(()=>{});$('play').textContent='❚❚'};const stop=()=>{paused=true;soundtrack.pause();$('play').textContent='▶'};$('play').onclick=()=>paused?start():stop();$('replay').onclick=()=>{current=0;render(0);start()};$('seek').oninput=e=>{current=Number(e.target.value);stop();soundtrack.currentTime=current%(soundtrack.duration||28);render(current)};$('full').onclick=()=>document.documentElement.requestFullscreen?.();$('chapter').onchange=e=>{current=+e.target.value;stop();soundtrack.currentTime=current%(soundtrack.duration||28);render(current);};$('speed').onchange=e=>{rate=+e.target.value;soundtrack.playbackRate=rate;};
$('language').onchange=e=>{ $('sub').dataset.mode=e.target.value; document.body.dataset.subtitle=e.target.value; };
$('seek').max=duration;
for(const option of $('chapter').options){option.value=String(fromStory(Number(option.dataset.story)));}
new ResizeObserver(resize).observe(holder);resize();window.cut={render,duration,ready:true,attention,lu,meng,yun,wagon,luFace,mengFace,yunFace,luRig,mengRig,yunRig,carriage:W,wagonZ,poseAt(real){const t=toStory(real),z=wagonZ(t);animateLu(luRig,t,z);animateMeng(mengRig,t,z);animateYun(yunRig,t,z);return {...luRig.errors};}};
renderer.setAnimationLoop(()=>{const now=performance.now();if(!paused){current=Math.min(duration,current+rate*(now-last)/1000);render(current);if(current>=duration)stop();}last=now;});
