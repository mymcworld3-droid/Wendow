import * as T from 'three';
// Forward gait is driven by distance travelled, so animated feet slow as the carriage stops.
export function createHorseMotion(wagon){
 const wheels=[],hips=[],knees=[],head=wagon.getObjectByName('HorseHeadPivot'),tail=wagon.getObjectByName('HorseTailPivot');
 wagon.traverse(o=>{if(o.name.startsWith('Wheel_'))wheels.push([o,o.quaternion.clone()]);else if(o.name.startsWith('HoofLeg_'))hips.push([o,o.quaternion.clone()]);else if(o.name.startsWith('HoofKnee_'))knees.push([o,o.quaternion.clone()]);});
 const hq=head?.quaternion.clone(),tq=tail?.quaternion.clone(),axis=new T.Vector3(1,0,0),up=new T.Vector3(0,1,0);
 return (t,z,speed)=>{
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
