import { chromium } from 'playwright'; import { pathToFileURL } from 'node:url';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});let errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(pathToFileURL(process.cwd()+'/Block_Animation_Preview.html').href+'?capture');await p.waitForFunction(()=>window.cut?.ready,{timeout:30000});
for(const t of [13.6,16.8,24.9,28.1,34.4,50,60.0,75,90,95.5,99.2,104.3,107.1,109.2,111.1,114.2,117.5,120.8,125.5,132.5,136.4,140.8,157.2,164.1,171.2,182.8]){
 await p.evaluate(t=>window.cut.render(t),t);console.log('check',t,await p.evaluate(()=>Object.fromEntries(Object.entries(window.cut.luRig.errors).map(([k,v])=>[k,+v.toFixed(3)]))));
 await p.screenshot({path:'review-'+t+'.jpg',quality:85});
}
console.log('duration',await p.evaluate(()=>window.cut.duration),'yun bones',await p.evaluate(()=>Object.keys(window.cut.yunRig.b).length),'errors',errors);await b.close();if(errors.length)process.exit(1);
