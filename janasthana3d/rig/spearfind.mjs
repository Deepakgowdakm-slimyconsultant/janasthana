import fs from 'fs';
const buf=fs.readFileSync('/workspace/rig/rak-rigged.glb');
let off=12,g=null,bin=null;
while(off<buf.length){const len=buf.readUInt32LE(off),t=buf.readUInt32LE(off+4),c=buf.subarray(off+8,off+8+len);
 if(t===0x4e4f534a)g=JSON.parse(c.toString('utf8')); else bin=c; off+=8+len+((4-(len%4))%4);}
const dv=new DataView(bin.buffer,bin.byteOffset,bin.byteLength);
const CT={5121:['getUint8',1],5123:['getUint16',2],5125:['getUint32',4],5126:['getFloat32',4]};
const NC={SCALAR:1,VEC3:3,VEC4:4,MAT4:16};
function acc(i){const a=g.accessors[i],bv=g.bufferViews[a.bufferView],[fn,sz]=CT[a.componentType],n=NC[a.type];
 const base=(bv.byteOffset||0)+(a.byteOffset||0),stride=bv.byteStride||sz*n,out=[];
 for(let k=0;k<a.count;k++){const r=[];for(let c=0;c<n;c++)r.push(dv[fn](base+k*stride+c*sz,true));out.push(n===1?r[0]:r);}return out;}
const pa=g.meshes[0].primitives[0].attributes;
const P=acc(pa.POSITION),J=acc(pa.JOINTS_0),W=acc(pa.WEIGHTS_0);
const names=g.skins[0].joints.map(i=>g.nodes[i].name);
const idx=n=>names.indexOf(n);
// bone head positions: from IBMs (translate)
const IBM=acc(g.skins[0].inverseBindMatrices);
const head=n=>{const i=names.indexOf(n);const m=IBM[i];return [-m[12],-m[13],-m[14]];};
const seg=(p,a,b)=>{const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2];const vx=p[0]-a[0],vy=p[1]-a[1],vz=p[2]-a[2];
 const ee=ex*ex+ey*ey+ez*ez;let t=ee>0?(vx*ex+vy*ey+vz*ez)/ee:0;t=Math.max(0,Math.min(1,t));
 return Math.hypot(p[0]-(a[0]+ex*t),p[1]-(a[1]+ey*t),p[2]-(a[2]+ez*t));};
const RH=head('RightHand'), RF=head('RightForeArm'), RA=head('RightArm');
// welded dedupe
const seen=new Set(); const cand=[];
for(let i=0;i<P.length;i++){const p=P[i]; const k=p.map(v=>Math.round(v*1e5)).join(',');
 if(seen.has(k))continue; seen.add(k);
 let bi=0,bw=-1;for(let c=0;c<4;c++){if(W[i][c]>bw){bw=W[i][c];bi=J[i][c];}}
 const nm=names[bi]; if(!nm||!nm.startsWith('Right'))continue;
 const dArm=Math.min(seg(p,RH,RF),seg(p,RF,RA));
 if(dArm>0.045 && p[0]<-0.15) cand.push({p,i,nm,w:bw,d:+dArm.toFixed(3)});
}
console.log('candidates',cand.length);
const bb=(arr,c)=>[Math.min(...arr.map(o=>o.p[c])).toFixed(2),Math.max(...arr.map(o=>o.p[c])).toFixed(2)];
console.log('bbox x',bb(cand,0),'y',bb(cand,1),'z',bb(cand,2));
const h={};for(const c of cand)h[c.nm]=(h[c.nm]||0)+1;console.log(JSON.stringify(h));
// coarse y histogram
const yh={};for(const c of cand){const k=(Math.floor(c.p[1]*10)/10).toFixed(1);yh[k]=(yh[k]||0)+1;}
console.log('yhist',JSON.stringify(Object.entries(yh).sort((a,b)=>a[0]-b[0])));
