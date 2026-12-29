// Expression poses are parameterized rather than swapping static face images.
// eyes: opening, width, lower-lid lift, brow height, inner-brow rise, asymmetry,
// smile, mouth tension, shock, horizontal/vertical gaze, pupil size.
const E={
 calm:[.94,1,0,0,0,0,.20,0,0,0,0,1],
 composed_authority:[.87,.99,.07,.03,-.10,.025,.25,.04,0,0,-.025,1],
 cheerful:[.78,1,.27,.10,-.02,.025,.85,0,0,.04,0,1.08],
 delighted:[.35,1.08,.73,.14,.02,.04,1,0,0,0,.06,1.1],
 polite:[.82,.98,.10,.05,.03,0,.44,0,0,.02,0,1.07],
 frustrated:[.60,.96,.18,-.24,-.44,.06,-.56,.85,.04,0,.08,.84],
 strain:[.26,.95,.65,-.18,-.38,.10,-.70,.95,.04,0,.20,.90],
 annoyed:[.54,.99,.16,-.19,-.30,-.09,-.35,.63,0,.13,.06,.9],
 astonished:[1.44,1.10,-.11,.53,.13,.03,-.04,.05,.95,0,-.08,.70],
 impressed:[1.21,1.06,-.05,.26,.12,.02,.22,.05,.43,0,-.12,.84],
 curious:[1.06,1.01,0,.14,.08,.30,.12,.17,.05,.20,-.04,.96],
 sheepish:[.77,.96,.17,.15,.32,-.08,.28,.20,0,-.28,.20,1.05],
 relieved:[.72,1,.28,.08,.13,0,.62,0,0,0,.11,1.08],
 confused:[.89,1.0,.03,.15,.28,.31,-.19,.35,.02,-.24,.10,.92],
 worried:[1.02,1,.06,.21,.42,-.06,-.30,.42,.13,-.08,.09,.9],
 suspicious:[.58,1.09,.08,-.10,-.18,.36,-.10,.39,0,.33,-.01,.87],
 determined:[.80,1.05,.09,-.10,-.28,.04,.10,.45,0,0,-.05,.91],
 confident:[.80,1.01,.14,.02,-.12,.20,.55,.08,0,.07,0,1],
 smug:[.57,1.06,.20,.05,-.05,.30,.72,.10,0,-.10,.03,.95],
 thoughtful:[.68,.97,.16,.05,.17,-.16,-.04,.25,0,-.28,.24,.93],
 knowing:[.67,1.05,.25,.02,-.02,.11,.69,.04,0,.08,.06,1.02],
 warm_amused:[.86,1,.13,.12,-.01,.15,.64,.02,0,.05,.01,1.04],
 earnest:[.97,1,.03,.16,.16,.06,.02,.18,.06,.07,-.01,.99],
 inquisitive:[1.04,1.01,.02,.18,.14,.22,.22,.10,.04,.12,-.03,1.01],
 wry:[.77,1.01,.16,.06,-.05,.25,.45,.09,0,-.08,.04,1],
 caught_off_guard:[1.24,1.02,-.03,.33,.17,.12,.01,.12,.52,0,-.04,.85],
 concerned:[.96,1.0,.04,.24,.39,.14,-.12,.25,.09,.03,0,.98]
};
// Sparse shot-motivated poses, blended using smooth easing between beats.
const tracks={
 lu:[[0,'calm'],[3.2,'annoyed'],[4.4,'frustrated'],[6.8,'frustrated'],[7.8,'annoyed'],[8.6,'strain'],[9.75,'strain'],[10.5,'relieved'],[11.2,'curious'],[12,'astonished'],[13.1,'impressed'],[15.2,'curious'],[17,'relieved'],[20,'sheepish'],[29,'relieved'],[30.7,'sheepish'],[33.2,'polite'],[36.3,'curious'],[37.4,'sheepish'],[39.8,'sheepish'],[43,'thoughtful'],[45,'determined'],[47,'impressed'],[69.8,'curious'],[73.9,'confused'],[76.1,'curious'],[79,'thoughtful'],[87.6,'curious'],[88.7,'confident'],[94.2,'confident'],[95.7,'delighted'],[98.3,'curious'],[105,'curious'],[112.8,'impressed'],[115.3,'astonished'],[116.8,'impressed'],[118.7,'suspicious'],[120.5,'suspicious'],[123.7,'worried'],[127,'thoughtful'],[131,'curious'],[134,'impressed'],[137.8,'curious'],[138.8,'confused'],[140.2,'worried'],[143.5,'curious'],[149,'thoughtful'],[156.8,'thoughtful'],[162.3,'determined'],[164,'determined'],[167.1,'confused'],[169,'determined'],[174.4,'confident'],[179.6,'confident'],[181.8,'cheerful'],[184,'curious'],[188,'impressed'],[197,'astonished'],[205,'worried'],[209,'thoughtful'],[219,'curious'],[225,'astonished'],[238,'astonished'],[242,'sheepish']],
 meng:[[0,'calm'],[13,'curious'],[15.1,'cheerful'],[16.9,'delighted'],[18.3,'cheerful'],[19.8,'polite'],[29,'cheerful'],[33.4,'cheerful'],[36.4,'curious'],[38.4,'smug'],[39.6,'delighted'],[41,'cheerful'],[44.1,'polite'],[47.8,'confident'],[53,'calm'],[57.7,'confident'],[59.6,'cheerful'],[62.1,'thoughtful'],[64.3,'confident'],[67.6,'determined'],[69.5,'curious'],[74.6,'curious'],[77.2,'confused'],[79.8,'worried'],[82.5,'frustrated'],[85.4,'confused'],[88.3,'curious'],[91.8,'impressed'],[94.5,'delighted'],[96.7,'cheerful'],[98.1,'astonished'],[99.2,'curious'],[100.4,'cheerful'],[105,'polite'],[113.9,'impressed'],[115.3,'astonished'],[116.8,'astonished'],[119,'polite'],[124,'confident'],[128.7,'curious'],[133.4,'smug'],[136.8,'confident'],[139.3,'concerned'],[143.4,'smug'],[147.5,'confident'],[151.4,'determined'],[156.1,'thoughtful'],[163.7,'astonished'],[165.7,'confused'],[168.5,'worried'],[171.9,'impressed'],[174.4,'delighted'],[175.2,'confident'],[179.8,'cheerful'],[183,'calm'],[190,'impressed'],[201,'delighted'],[208,'thoughtful'],[221,'curious'],[227,'astonished'],[238,'astonished'],[242,'worried']],
 yun:[[0,'calm'],[98,'calm'],[100.2,'curious'],[103.5,'impressed'],[107.2,'polite'],[109.6,'polite'],[114.5,'calm'],[116.4,'polite'],[119.5,'curious'],[123,'knowing'],[129,'calm'],[132,'polite'],[133.8,'curious'],[136.6,'thoughtful'],[139.3,'concerned'],[141,'curious'],[143.4,'thoughtful'],[146.1,'knowing'],[149,'knowing'],[151.4,'calm'],[156.5,'thoughtful'],[164.2,'impressed'],[168.2,'curious'],[173.7,'knowing'],[176.6,'calm'],[180.5,'knowing'],[182.5,'knowing'],[184,'knowing'],[201,'calm'],[219,'polite'],[226,'calm'],[229.9,'composed_authority'],[238,'knowing'],[242,'knowing']]
};
// Extra beats for the outgoing Meng: shifts in attention and intent while
// speaking or listening, each aligned with a conversational moment.
const mengBeats=[
 [16.2,'warm_amused'],[17.7,'polite'],[34.8,'inquisitive'],
 [37.3,'wry'],[40.8,'warm_amused'],[42.25,'inquisitive'],[45,'earnest'],
 [49.7,'warm_amused'],[52.1,'confident'],[72.1,'inquisitive'],[73.2,'inquisitive'],
 [78.7,'earnest'],[81.1,'wry'],[83.9,'thoughtful'],[86.4,'worried'],
 [90.1,'inquisitive'],[93.1,'warm_amused'],[95.8,'warm_amused'],
 [101.8,'polite'],[104.5,'warm_amused'],[117.8,'polite'],[121.1,'wry'],
 [125.9,'warm_amused'],[128.2,'inquisitive'],[130.2,'polite'],
 [134.8,'wry'],[136.0,'warm_amused'],[138.1,'caught_off_guard'],
 [140.9,'thoughtful'],[144.8,'warm_amused'],[146.7,'confident'],
 [152.8,'earnest'],[155.0,'confident'],[158.9,'concerned'],[161.3,'inquisitive'],
 [164.0,'caught_off_guard'],[166.6,'earnest'],[170.0,'thoughtful'],
 [172.1,'inquisitive'],[174.7,'warm_amused'],[177.9,'earnest'],
 [181.0,'warm_amused'],[202.3,'impressed'],[203.7,'warm_amused'],
 [224.0,'caught_off_guard'],[229.5,'worried'],[234.5,'caught_off_guard'],
 [239.2,'worried']
];
tracks.meng=[...tracks.meng,...mengBeats].sort((a,b)=>a[0]-b[0]);
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function expression(role,t){
 const a=tracks[role];let i=0;while(i+1<a.length&&a[i+1][0]<=t)i++;
 const cur=a[i],next=a[Math.min(i+1,a.length-1)],blend=ease((t-(next[0]-.48))/.48);
 const p=E[cur[1]],q=E[next[1]],v=p.map((x,j)=>x+(q[j]-x)*blend);
 // Role-specific emotional range, with distinct temperament rather than one
 // standardized cartoon reaction. Lucid, lively, and composed respectively.
 const baseline=[.94,1,0,0,0,0,.12,0,0,0,0,1];
 const strength=role==='yun'?[.43,.50,.43,.40,.39,.33,.46,.32,.25,.38,.45,.45]:
 role==='lu'?[.73,.77,.62,.67,.74,.64,.66,.68,.55,.72,.72,.78]:
 [.89,.83,.80,.84,.74,.72,.88,.64,.67,.78,.75,.8];
 v.forEach((x,j)=>v[j]=baseline[j]+(x-baseline[j])*strength[j]);
 if(role==='yun'){v[6]=Math.max(-.12,Math.min(.42,v[6]));v[8]=Math.min(.24,v[8]);}
 if(role==='lu'){v[8]=Math.min(.57,v[8]);v[6]=Math.min(.66,v[6]);}
 if(role==='meng'){
  // More nuance without giant mouths or sustained closed eyes.
  v[0]=Math.max(.49,Math.min(1.27,v[0]+.018*Math.sin(t*1.37)));
  v[2]=Math.min(.49,v[2]);v[3]=Math.max(-.22,Math.min(.39,v[3]+.022*Math.sin(t*.83)));
  v[5]=Math.max(-.28,Math.min(.30,v[5]+.025*Math.sin(t*1.1)));
  v[6]=Math.max(-.52,Math.min(.76,v[6]));v[8]=Math.min(.65,v[8]);
  if(cur[1]==='smug')v[6]=Math.min(.60,v[6]);
 }

 return {name:cur[1],open:v[0],width:v[1],lid:v[2],brow:v[3],inner:v[4],asym:v[5],smile:v[6],tension:v[7],shock:v[8],gx:v[9],gy:v[10],pupil:v[11]};
}
