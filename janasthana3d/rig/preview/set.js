const puppeteer=require('/workspace/node_modules/puppeteer-core');
const [glb,prefix]=process.argv.slice(2);
const jobs=[['play-front','kneebend'],['play-q','kneebend'],['play-side','kneebend'],['knee','kneebend'],['elbow','bend'],['play-q','spear']];
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 for(const [v,pose] of jobs){
  const p=await b.newPage(); await p.setViewport({width:800,height:800}); await p.setCacheEnabled(false);
  await p.goto('http://127.0.0.1:8755/pose.html?m='+glb+'&view='+v+'&pose='+pose+'&n='+Date.now(),{waitUntil:'domcontentloaded'});
  for(let i=0;i<40;i++){const d=await p.evaluate(()=>window.__done||null); if(d) break; await new Promise(r=>setTimeout(r,300));}
  const mv=await p.evaluate(()=>window.__pushMoved);
  await p.screenshot({path:'/downloads/'+prefix+'-'+pose+'-'+v+'.png'}); await p.close();
  console.log(v,pose,'moved',mv);
 }
 await b.close();
})();
