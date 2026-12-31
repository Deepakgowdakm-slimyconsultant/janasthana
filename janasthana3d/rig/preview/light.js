const puppeteer=require('/workspace/node_modules/puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 for(const L of ['0.65','0.8']){
  const p=await b.newPage(); await p.setViewport({width:800,height:800}); await p.setCacheEnabled(false);
  await p.goto('http://127.0.0.1:8755/pose.html?m=mrig7.glb&view=play-q&pose=kneebend&light='+L+'&n='+Date.now(),{waitUntil:'domcontentloaded'});
  for(let i=0;i<40;i++){const d=await p.evaluate(()=>window.__done||null); if(d) break; await new Promise(r=>setTimeout(r,300));}
  await p.screenshot({path:'/downloads/L'+L+'-rama-q.png'}); await p.close(); console.log('shot',L);
 }
 await b.close();
})();
