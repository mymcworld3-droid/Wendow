import * as T from 'three';
export function sanctuary(scene){
 const tau=Math.PI*2,blocks=[],o=new T.Object3D(),colors=['#173e45','#29605c','#bc8841','#833d32','#e4d6ae','#596f73','#f6ca79'];
 function beam(x,y,z,w,h,d,c,rz=0,rx=0){blocks.push([x,y,z,w,h,d,c,rz,rx])}
 function hall(x,y,z,s,levels){
  for(let l=0;l<levels;l++){
   const b=(a,u,v,w,h,d,c,rz=0,rx=0)=>beam(x+a*s,y+u*s,z+v*s,w*s,h*s,d*s,c,rz,rx);
   b(0,0,0,9,.5,6,5); b(0,1.7,0,7,3,4,3);
   for(let i=-3;i<=3;i++){
    b(i,1.8,-2.04,.78,2.1,.1,6);
    for(let j=-1;j<=1;j++)b(i+j*.23,1.8,-2.13,.055,2.15,.09,0);
    b(i,1.8,-2.16,.84,.09,.09,0);
   }
   for(let i=-4;i<=4;i+=2){b(i,1.68,-2.5,.26,3.3,.28,3);b(i,3,-2.5,.68,.27,.6,2)}
   b(0,3.3,0,10,.36,6,0);
   for(let i=-12;i<=12;i++){
    let t=i/12,k=Math.pow(t,6);
    for(let side of [-1,1]){
     b(i*.47,4.16+.56*k,side*1.8,.49,.23,4,1,0,side*.39);
     b(i*.47,3.42+.56*k,side*3.62,.49,.13,.22,2)
    }
   }
   b(0,4.96,0,11.8,.24,.3,2);y+=4.85*s;s*=.79
  }
  beam(x,y+.8*s,z,.24*s,2.2*s,.24*s,2)
 }
 for(let i=0;i<39;i++){
  let z=21+i*.76,h=(i+1)*.255;
  beam(0,h/2,z,14,h,.79,4);beam(0,h,z-.33,14,.045,.1,5);
  for(let side of [-1,1]){
   let x=side*6.8;
   beam(x,h+.65,z,.22,.18,.87,4,0,-.324);
   if(i%3===0){beam(x,h+.52,z,.44,1.35,.44,4);beam(x,h+1.21,z,.54,.14,.54,2)}
  }
 }
 for(let s of [-1,1]){
  for(let i=0;i<11;i++){
   let x=s*13,z=i*2-2;
   beam(x,.55,z,.37,1.1,.37,4);beam(x,1.12,z,.55,.17,.55,2);
   if(i<10)beam(x,.78,z+1,.26,.19,2,4)
  }
  for(let i=0;i<3;i++){
   let x=s*(14+i*9),z=30+i*9,y=3+i*5;
   beam(x,y/2,z,10,y,8,5);hall(x,y,z,.89+i*.14,i===1?4:2)
  }
  hall(s*19,0,-10,1.35,3);hall(s*14,0,12,.84,2);
  for(let z of [4,12,19]){
   let x=s*10.8;beam(x,4,z,.14,8,.14,2);beam(x,7.7,z,2.4,.1,.1,2);
   beam(x,5.8,z,1.7,3.7,.09,0);
   for(let a of [-.75,.75])beam(x+a,5.8,z-.06,.055,3.6,.05,2);
   for(let a of [-1,1])beam(x+a*.19,5.9,z-.09,.075,1.35,.05,6,a*.32)
  }
 }
 hall(0,10,51,2.1,3);
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),blocks.length);
 blocks.forEach(([x,y,z,w,h,d,c,rz,rx],i)=>{o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.scale.set(w,h,d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(colors[c]))});mesh.receiveShadow=true;scene.add(mesh);
 const sky=new T.Mesh(new T.SphereGeometry(119,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{pressure:{value:0}},vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;uniform float pressure;void main(){vec3 d=normalize(v);float a=max(dot(d,normalize(vec3(-.47,.58,1.))),0.);vec3 c=mix(vec3(1.,.88,.65),vec3(.09,.38,.61),smoothstep(.0,.82,d.y));vec3 sky=c+vec3(1.,.74,.36)*(pow(a,26.)*.63+pow(a,950.)*2.);sky=mix(sky,sky*vec3(.58,.73,.84),pressure*.66);gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
 }` }));scene.add(sky);
 const ink=new T.MeshBasicMaterial({color:0x365e61}),gilt=new T.MeshBasicMaterial({color:0xf1cb7b});
 function seal(parent,R,y,flat){
  let group=new T.Group();parent.add(group);if(flat)group.rotation.x=-Math.PI/2;group.position.y=y;
  for(let r of [.28,.33,.82,.87,1]){
   let m=new T.Mesh(new T.RingGeometry((r-.009)*R,r*R,144),flat&&r<1?ink:gilt);group.add(m)
  }
  const pts=[];
  for(let j=0;j<16;j++)for(let side of [-1,1])for(let i=0;i<24;i++)for(let k of [i,i+1]){
   const u=k/24,a=j*tau/16+side*.177*Math.sin(u*Math.PI),r=R*(.33+.49*u);
   pts.push(r*Math.cos(a),r*Math.sin(a),0)
  }
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));group.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:flat?0x547872:0xffdf90})));return group
 }
 const floor=seal(scene,5.9,.012,true);floor.position.z=10;
 const halo=seal(scene,16,25,false);halo.position.z=37.8;halo.rotation.y=Math.PI;
 const falls=[];
 for(let s of [-1,1]){
  const m=new T.Mesh(new T.PlaneGeometry(3.3,18),new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{t:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float t;void main(){float k=sin(v.x*83.+sin(v.y*7.+t)*.9);float f=sin(v.y*31.+t*5.+k*4.+v.x*9.);gl_FragColor=vec4(.78,.95,1.,(.54+.13*k+.12*f)*smoothstep(0.,.14,min(v.x,1.-v.x))*smoothstep(0.,.22,v.y));}`}));
  m.position.set(s*31,9,40);scene.add(m);falls.push(m);
  const cliff=new T.Mesh(new T.CylinderGeometry(4,7,18,9),new T.MeshStandardMaterial({color:0x587877,flatShading:true}));cliff.position.set(s*31,9,47);scene.add(cliff);
  m.rotation.x=.16;m.position.z=41.5;
 }
 return (t,pressure=0)=>{sky.material.uniforms.pressure.value=pressure;halo.rotation.z=-.016*t;falls.forEach(m=>m.material.uniforms.t.value=t)}
}
