import {chromium} from 'playwright';import {pathToFileURL} from 'node:url';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(pathToFileURL(process.cwd()+'/Block_Animation_Preview.html').href+'?capture');await p.waitForFunction(()=>window.cut?.ready,{timeout:30000});
for(const t of [2.4,4.8,5.35,8.4,9.4,12,16.8,21.6,23.6,24.1,24.62,25.15,25.65,26.2,26.85,28.1,30.4,34.4,40.3]){
 await p.evaluate(t=>window.cut.render(t),t);
 console.log(t,await p.evaluate(()=>Object.fromEntries(Object.entries(window.cut.luRig.errors).map(([k,v])=>[k,+v.toFixed(3)]))));
 await p.screenshot({path:'motion-'+t+'.jpg',quality:87});
}
console.log('bones',await p.evaluate(()=>Object.keys(window.cut.luRig.b)),'errors',errs);await b.close();if(errs.length)process.exit(1);
