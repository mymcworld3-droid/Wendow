import {chromium} from 'playwright';import {pathToFileURL} from 'node:url';
import {fromStory,toStory,fromLegacy,toLegacy,fadeAt,duration,cuts} from '../src/timing.js';import {dialogue} from '../src/story.js';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});let errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(pathToFileURL(process.cwd()+'/Block_Animation_Preview.html').href+'?capture');await p.waitForFunction(()=>window.cut?.ready);
const shots=[['angry',5.2],['strain',9.0],['surprised',12],['happy',16.9],['lu-seat',29.45],['lu-seated',30.15],['meng-tease',39.9],['cultivation',61.0],['confused',78.4],['parents',84],['yun-accepts',108.9],['yun-seat',114.8],['yun-seated',115.5],['reaction',116.1],['yun-greet',117.5],['suspicious',121.5],['cheat-shock',138.5],['skeptical',140.7],['smug',144.8],['knowing',148.1],['determined',163.2],['meng-confused',166.7],['reveal',174.4],['end',182.8]];
for(const [name,t] of shots){await p.evaluate(r=>window.cut.render(r),fromStory(t));await p.screenshot({path:'/tmp/v8-'+name+'.jpg',quality:85});}
for(let i=0,offset=0;i<cuts.length;i++){const c=cuts[i],a=c.start-offset;for(const dt of [0,.15,.32,.49,.64,.9]){await p.evaluate(r=>window.cut.render(r),a+dt);await p.screenshot({path:'/tmp/v8-cut'+i+'-'+dt+'.jpg',quality:75});}offset+=c.end-c.start-c.transition;}
for(const [a,z,who,en,zh] of dialogue){const mid=(a+z)/2,r=fromStory(mid);if(Math.abs(toStory(r)-mid)>.001)throw Error('cue was cut '+a);await p.evaluate(r=>window.cut.render(r),r);if(!(await p.locator('#sub-zh').innerText()).includes(zh))throw Error('subtitle missing '+a);}
console.log('duration',duration,'all',dialogue.length,'subtitles, errors',errors);await b.close();if(errors.length)process.exit(1);
