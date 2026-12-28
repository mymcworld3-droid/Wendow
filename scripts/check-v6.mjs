import {chromium} from 'playwright'; import {pathToFileURL} from 'node:url';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
await p.goto(pathToFileURL(process.cwd()+'/Block_Animation_Preview.html').href+'?capture');await p.waitForFunction(()=>window.cut?.ready,{timeout:30000});
for(const t of [6.2,16.8,33.8,49.5,59.4,62.4,65.4,68.4,71.4,74.4,77.4,80.4,85.2,93.2,133.5,156.8,198.4]){
 await p.evaluate(t=>window.cut.render(t),t);await p.screenshot({path:'/tmp/v6-'+t+'.jpg',quality:85});console.log(t);
}
console.log('duration',await p.evaluate(()=>window.cut.duration),'errors',errors);
await b.close();if(errors.length)process.exit(1);
