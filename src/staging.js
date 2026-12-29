// Geometry shared by the choreography, the lights and the shot list.
// Yun stops ahead of the disciple formation; the two wings leave an open aisle.
export const YUN_START=Object.freeze({x:1.1,y:0,z:1});
export const YUN_STAGE=Object.freeze({x:1.1,y:5.18,z:11.85});
export function discipleStation(i){
 const side=i<5?-1:1,rank=i<5?4-i:i-5;
 return {x:YUN_STAGE.x+side*(2.9+2.24*rank),y:5.1+.19*rank,z:15.05+.47*rank,yaw:Math.PI+side*.20,scale:1.01+(i%3)*.025};
}
