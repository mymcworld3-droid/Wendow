import * as T from 'three';
// Forward gait is driven by distance travelled, so animated feet slow as the carriage stops.
export function createHorseMotion(wagon){
 const wheels=[],hips=[],knees=[],head=wagon.getObjectByName('HorseHeadPivot'),tail=wagon.getObjectByName('HorseTailPivot');
 wagon.traverse(o=>{if(o.name.startsWith('Wheel_'))wheels.push([o,o.quaternion.clone()]);else if(o.name.startsWith('HoofLeg_'))hips.push([o,o.quaternion.clone()]);else if(o.name.startsWith('HoofKnee_'))knees.push([o,o.quaternion.clone()]);});
 const hq=head?.quaternion.clone(),tq=tail?.quaternion.clone(),axis=new T.Vector3(1,0,0),up=new T.Vector3(0,1,0);

 const faces=[], ears=[];
 const find=name=>wagon.getObjectByName(name)||wagon.getObjectByName(T.PropertyBinding.sanitizeNodeName(name));
 for(const suffix of ['', '.001']){
  const eye=find('glossy eye'+suffix), glint=find('eye sparkle'+suffix);
  if(!eye)continue;
  const sign=Math.sign(eye.position.x), base=eye.position.clone();
  const pupil=eye.clone(); pupil.name='HorsePupil'+suffix; eye.parent.add(pupil);
  eye.material=eye.material.clone(); eye.material.color.set('#e5ded0'); eye.material.roughness=.65;
  const brow=pupil.clone(); brow.name='HorseLid'+suffix; eye.parent.add(brow);
  brow.material=brow.material.clone(); brow.material.color.set('#56545a');
  faces.push({eye,pupil,brow,glint,base,sign});
  for(const name of ['ear','ear inner']){const o=find(name+suffix);if(o)ears.push({o,q:o.quaternion.clone(),sign});}
 }
 return (t,z,speed)=>{
  const pulse=(x,c,w)=>Math.exp(-Math.pow((x-c)/w,2));
  const roll=pulse(t%19,12,.48), blink=pulse(t%6.7,3.4,.095);
  for(const {eye,pupil,brow,glint,base,sign} of faces){
   const open=Math.max(.045,.43+.035*Math.sin(t*1.1)-.41*blink);
   eye.scale.set(1,open,1.05); eye.position.copy(base); eye.position.x+=sign*.018;
   pupil.scale.set(.48,Math.max(.025,open*.88),.42); pupil.position.copy(eye.position); pupil.position.x+=sign*.031; pupil.position.y+=.013*roll; pupil.position.z+=.026*roll-.012;
   brow.scale.set(.48,.13,1.13); brow.position.copy(eye.position); brow.position.x+=sign*.025; brow.position.y+=.085*open; brow.rotation.x=-.09;
   if(glint){glint.visible=blink<.65;glint.position.copy(pupil.position);glint.position.x+=sign*.019;glint.position.y+=.008;glint.scale.set(.6,.38,.6);}
  }
  for(const {o,q,sign} of ears){o.quaternion.copy(q);o.rotateZ(sign*(.035*Math.sin(t*1.7+sign)+.11*pulse(t%13,8,.3)));}

  const travelled=z+19,amount=Math.min(1,Math.max(0,speed/.3));
  wheels.forEach(([o,q])=>o.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(axis,travelled/.68)));
  hips.forEach(([o,q],i)=>{
    const phase=travelled*4.25+[0,Math.PI,Math.PI*.85,Math.PI*1.85][i%4];
    const swing=Math.sin(phase)*.30*amount;
    o.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(axis,swing));
  });
  knees.forEach(([o,q],i)=>{
    const phase=travelled*4.25+[0,Math.PI,Math.PI*.85,Math.PI*1.85][i%4];
    const bend=Math.max(0,Math.sin(phase+.75))*.52*amount;
    o.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(axis,-bend));
  });
  if(head)head.quaternion.copy(hq).multiply(new T.Quaternion().setFromAxisAngle(axis,.045*Math.sin(travelled*4.25)*amount+.025*Math.sin(t*1.2)));
  if(tail)tail.quaternion.copy(tq).multiply(new T.Quaternion().setFromAxisAngle(up,.18*Math.sin(t*2.0)+.09*Math.sin(travelled*4)));
 };
}
