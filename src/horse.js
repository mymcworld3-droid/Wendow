import * as T from 'three';
// Forward gait is driven by distance travelled, so animated feet slow as the carriage stops.
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
// The old steed senses the vastly stronger stranger before the passengers do.
// Separate a sudden startle from the slower wary recovery; no tears or violence.
export function horseAlarm(t){
 const rise=ease((t-97.15)/.40),fade=1-ease((t-100.55)/2.5);
 const startled=rise*fade,flinch=Math.exp(-Math.pow((t-99.64)/.25,2));
 const wary=ease((t-99.5)/.65)*(1-ease((t-107.0)/1.35));
 return {startled,flinch,wary};
}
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
  const {startled,flinch,wary}=horseAlarm(t);
  const roll=pulse(t%19,12,.48)*(1-startled), blink=pulse(t%6.7,3.4,.095)*(1-.95*startled);
  for(const {eye,pupil,brow,glint,base,sign} of faces){
   const open=Math.max(.045,.43+.035*Math.sin(t*1.1)-.41*blink+.57*startled+.12*wary);
   eye.scale.set(1,open,1.05); eye.position.copy(base); eye.position.x+=sign*.018;
   pupil.scale.set(.48-.18*startled,Math.max(.025,open*(.88-.59*startled)),.42-.14*startled); pupil.position.copy(eye.position); pupil.position.x+=sign*.031; pupil.position.y+=.013*roll+.009*startled; pupil.position.z+=.026*roll-.012-.040*startled-.017*wary;
   brow.scale.set(.48,.13-.045*startled,1.13); brow.position.copy(eye.position); brow.position.x+=sign*.025; brow.position.y+=.085*open+.022*startled; brow.rotation.x=-.09+.23*startled;
   if(glint){glint.visible=blink<.65;glint.position.copy(pupil.position);glint.position.x+=sign*.019;glint.position.y+=.008;glint.scale.set(.6-.22*startled,.38-.12*startled,.6-.22*startled);}
  }
  for(const {o,q,sign} of ears){o.quaternion.copy(q);o.rotateZ(sign*(.035*Math.sin(t*1.7+sign)+.11*pulse(t%13,8,.3)+.26*startled));o.rotateX(.18*startled+.14*flinch);}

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
  if(head){
   head.quaternion.copy(hq).multiply(new T.Quaternion().setFromAxisAngle(up,.59*startled+.20*wary));
   head.rotateX(.045*Math.sin(travelled*4.25)*amount+.025*Math.sin(t*1.2)-.16*startled-.095*flinch+.018*startled*Math.sin(t*36));
   head.rotateZ(-.035*startled*Math.sin(t*19));
  }
  if(tail){tail.quaternion.copy(tq).multiply(new T.Quaternion().setFromAxisAngle(up,(.18*Math.sin(t*2.0)+.09*Math.sin(travelled*4))*(1-.7*startled)));tail.rotateX(.15*startled+.08*wary);}
 };
}
