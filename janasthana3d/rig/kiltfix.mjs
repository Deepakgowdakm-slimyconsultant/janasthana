import fs from 'fs';
const [,,src,out]=process.argv;
const buf=fs.readFileSync(src);
let off=12,g=null,bin=null;
while(off<buf.length){const len=buf.readUInt32LE(off),t=buf.readUInt32LE(off+4),c=buf.subarray(off+8,off+8+len);
 if(t===0x4e4f534a)g=JSON.parse(c.toString('utf8')); else bin=Buffer.from(c); off+=8+len+((4-(len%4))%4);}
const dv=new DataView(bin.buffer,bin.byteOffset,bin.byteLength);
const CT={5121:['getUint8',1],5123:['getUint16',2],5125:['getUint32',4],5126:['getFloat32',4]};
const NC={SCALAR:1,VEC3:3,VEC4:4,MAT4:16};
function accInfo(i){const a=g.accessors[i],bv=g.bufferViews[a.bufferView];const [fn,sz]=CT[a.componentType],n=NC[a.type];
 return {a,bv,fn,sz,n,base:(bv.byteOffset||0)+(a.byteOffset||0),stride:bv.byteStride||sz*n};}
function read(i){const {a,fn,sz,n,base,stride}=accInfo(i);const o=[];
 for(let k=0;k<a.count;k++){const r=[];for(let c=0;c<n;c++)r.push(dv[fn](base+k*stride+c*sz,true));o.push(n===1?r[0]:r);}return o;}
const pa=g.meshes[0].primitives[0].attributes;
const P=read(pa.POSITION), J=read(pa.JOINTS_0), W=read(pa.WEIGHTS_0);
const skin=g.skins[0], names=skin.joints.map(i=>g.nodes[i].name);
const IBM=read(skin.inverseBindMatrices);
const head=n=>{const i=names.indexOf(n);const m=IBM[i];return [-m[12],-m[13],-m[14]];};
const seg=(p,a,b)=>{const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2];const vx=p[0]-a[0],vy=p[1]-a[1],vz=p[2]-a[2];
 const ee=ex*ex+ey*ey+ez*ez;let t=ee>0?(vx*ex+vy*ey+vz*ez)/ee:0;t=Math.max(0,Math.min(1,t));
 const cx=a[0]+ex*t,cy=a[1]+ey*t,cz=a[2]+ez*t;const dx=p[0]-cx,dy=p[1]-cy,dz=p[2]-cz;
 return {d:Math.hypot(dx,dy,dz),q:[cx,cy,cz],dir:[dx,dy,dz]};};
const caps=[[head('LeftUpLeg'),head('LeftLeg')],[head('RightUpLeg'),head('RightLeg')]];
// thigh surface radius = p90 of UpLeg-bound skin distance to its own bone
const radii=[];
for(let i=0;i<P.length;i++){
 let dom=0,dw=-1; for(let k=0;k<4;k++){if(W[i][k]>dw){dw=W[i][k];dom=J[i][k];}}
 const nm=names[dom]; if(dw<0.6||(nm!=='LeftUpLeg'&&nm!=='RightUpLeg')) continue;
 const c=nm==='LeftUpLeg'?caps[0]:caps[1];
 radii.push(seg(P[i],c[0],c[1]).d);
}
radii.sort((a,b)=>a-b);
const R=radii[Math.floor(radii.length*0.9)]*1.02;
// move kilt cloth out of the leg volume, once per welded position
const key=p=>p.map(v=>Math.round(v*1e5)).join(',');
const done=new Map(); let moved=0;
for(let i=0;i<P.length;i++){
 let dom=0,dw=-1; for(let k=0;k<4;k++){if(W[i][k]>dw){dw=W[i][k];dom=J[i][k];}}
 if(!['Hips','Spine','Spine1'].includes(names[dom])) continue;
 const k=key(P[i]);
 if(done.has(k)){const d=done.get(k); if(d){P[i][0]+=d[0];P[i][1]+=d[1];P[i][2]+=d[2];} continue;}
 let delta=null;
 const p=[P[i][0],P[i][1],P[i][2]];
 for(let it=0;it<6;it++){
   let any=false;
   for(const c of caps){
     const s=seg(p,c[0],c[1]);
     if(s.d<R-1e-5){const L=Math.hypot(...s.dir)||1;const push=(R-s.d);
       p[0]+=s.dir[0]/L*push; p[1]+=s.dir[1]/L*push; p[2]+=s.dir[2]/L*push; any=true;}
   }
   if(!any) break;
 }
 if(Math.hypot(p[0]-P[i][0],p[1]-P[i][1],p[2]-P[i][2])>1e-6) delta=[p[0]-P[i][0],p[1]-P[i][1],p[2]-P[i][2]];
 done.set(k,delta);
 if(delta){P[i][0]+=delta[0];P[i][1]+=delta[1];P[i][2]+=delta[2];moved++;}
}
// write positions back
const pi=accInfo(pa.POSITION);
for(let k=0;k<P.length;k++)for(let c=0;c<3;c++) dv.setFloat32(pi.base+k*pi.stride+c*4,P[k][c],true);
// rewrite bin chunk
const binLen0=bin.length;
let body=bin;
const parts=[];
parts.push(body);
fs.writeFileSync(out, Buffer.alloc(0));
// rebuild glb: header + json chunk + bin chunk
const jsonStr=JSON.stringify(g);
let jsonBuf=Buffer.from(jsonStr,'utf8');
const jpad=(4-(jsonBuf.length%4))%4; if(jpad) jsonBuf=Buffer.concat([jsonBuf,Buffer.alloc(jpad,0x20)]);
const bpad=(4-(bin.length%4))%4; if(bpad) body=Buffer.concat([body,Buffer.alloc(bpad)]);
const total=12+8+jsonBuf.length+8+body.length;
const outBuf=Buffer.alloc(total);
outBuf.writeUInt32LE(0x46546c67,0); outBuf.writeUInt32LE(2,4); outBuf.writeUInt32LE(total,8);
outBuf.writeUInt32LE(jsonBuf.length,12); outBuf.writeUInt32LE(0x4e4f534a,16); jsonBuf.copy(outBuf,20);
outBuf.writeUInt32LE(body.length,20+jsonBuf.length); outBuf.writeUInt32LE(0x004e4942,24+jsonBuf.length); body.copy(outBuf,28+jsonBuf.length);
fs.writeFileSync(out,outBuf);
console.log(JSON.stringify({R:+R.toFixed(4),movedWelded:moved,out,bytes:outBuf.length}));
