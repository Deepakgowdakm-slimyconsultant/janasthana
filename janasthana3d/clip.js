const puppeteer=require('puppeteer-core');
const fs=require('fs');
const W=+process.env.W||960, H=+process.env.H||540;
const START=+process.argv[2]||0, COUNT=+process.argv[3]||10;
const TOTAL=+process.env.TOTAL||96, DUR=+process.env.DUR||8;
const DIR='/workspace/janasthana3d/clip';
fs.mkdirSync(DIR,{recursive:true});
(async()=>{
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--mute-audio']});
const p=await b.newPage();
await p.setViewport({width:W,height:H,deviceScaleFactor:1});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8123/janasthana3d/index.html',{waitUntil:'load',timeout:60000});
for(let i=0;i<120;i++){if(await p.evaluate(()=>!!(window.__j3d&&window.__j3d.ready)))break;await new Promise(r=>setTimeout(r,400));}
await p.evaluate(()=>{window.__j3d.hero();window.__j3d.captureMode();});
await new Promise(r=>setTimeout(r,2500));
const t0=Date.now();
for(let i=START;i<Math.min(START+COUNT,TOTAL);i++){
  const t=(i/TOTAL)*DUR;
  const angle=(i/TOTAL)*Math.PI*2*0.55;
  const data=await p.evaluate((a,tt)=>window.__j3d.renderOnce(a,tt), angle, t);
  const url=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',0.92));
  fs.writeFileSync(`${DIR}/f${String(i).padStart(4,'0')}.jpg`, Buffer.from(url.split(',')[1],'base64'));
}
const el=(Date.now()-t0)/1000;
console.log(JSON.stringify({done:Math.min(START+COUNT,TOTAL),secs:+el.toFixed(1),perFrame:+(el/Math.max(1,Math.min(COUNT,TOTAL-START))).toFixed(2),errs:errs.slice(-2)}));
await b.close();})();
