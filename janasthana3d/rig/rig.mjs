import fs from 'node:fs';
const [,, inp, mode, out] = process.argv;   // mode: bones | skin
const buf = fs.readFileSync(inp);
let off=12,g=null,bin=null;
while(off<buf.length){const len=buf.readUInt32LE(off),t=buf.readUInt32LE(off+4);const c=buf.subarray(off+8,off+8+len);
 if(t===0x4e4f534a)g=JSON.parse(c.toString('utf8'));else if(t===0x004e4942)bin=c;off+=8+len+((4-(len%4))%4);}
const CT={5121:1,5123:2,5125:4,5126:4},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
const dv=new DataView(bin.buffer,bin.byteOffset);
function acc(i){const a=g.accessors[i],bv=g.bufferViews[a.bufferView];const comps=NC[a.type],b=CT[a.componentType],st=bv.byteStride||comps*b,base=(bv.byteOffset||0)+(a.byteOffset||0);const o=new Float32Array(a.count*comps);
 for(let v=0;v<a.count;v++)for(let c=0;c<comps;c++){const p=base+v*st+c*b;o[v*comps+c]=a.componentType===5126?dv.getFloat32(p,true):a.componentType===5125?dv.getUint32(p,true):a.componentType===5123?dv.getUint16(p,true):dv.getUint8(p);}return o;}
const prim=g.meshes[0].primitives[0];
const P=acc(prim.attributes.POSITION), I=Array.from(acc(prim.indices),v=>v|0);
const nv=P.length/3, nt=I.length/3;

// ---- weld (analysis space) ----
const map=new Map(),canon=[],remap=new Int32Array(nv);
for(let v=0;v<nv;v++){const k=Math.round(P[v*3]*1e4)+'_'+Math.round(P[v*3+1]*1e4)+'_'+Math.round(P[v*3+2]*1e4);let c=map.get(k);
 if(c===undefined){c=canon.length/3;map.set(k,c);canon.push(P[v*3],P[v*3+1],P[v*3+2]);}remap[v]=c;}
const W=new Float32Array(canon), nw=W.length/3;
// ---- largest welded component = the body ----
const par=new Int32Array(nw);for(let i=0;i<nw;i++)par[i]=i;
const find=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;};
for(let t=0;t<nt;t++){const a=find(remap[I[t*3]]),b=find(remap[I[t*3+1]]),c=find(remap[I[t*3+2]]);if(b!==a)par[b]=a;if(c!==a)par[c]=a;}
const cnt=new Map();for(let v=0;v<nw;v++){const r=find(v);cnt.set(r,(cnt.get(r)||0)+1);}
let bestRoot=-1,bestN=-1;for(const [r,n] of cnt)if(n>bestN){bestN=n;bestRoot=r;}
const body=[];for(let v=0;v<nw;v++)if(find(v)===bestRoot)body.push(v);
let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
for(const v of body)for(let a=0;a<3;a++){const x=W[v*3+a];if(x<mn[a])mn[a]=x;if(x>mx[a])mx[a]=x;}
const H=mx[1]-mn[1];
const y2=(f)=>mn[1]+f*H;
// ---- feet: bottom slice split by x sign ----
const foot={};
for(const side of [1,-1]){
  const sel=body.filter(v=>W[v*3+1]<y2(0.035)&&Math.sign(W[v*3]||1)===side);
  const c=[0,0,0];for(const v of sel){c[0]+=W[v*3];c[1]+=W[v*3+1];c[2]+=W[v*3+2];}
  foot[side]=c.map(x=>x/sel.length);
}
// ---- crotch: lowest y where the legs merge across x=0 ----
let crotchY=null;
for(let f=0.30;f<0.58;f+=0.005){
  const y=y2(f), sel=body.filter(v=>Math.abs(W[v*3+1]-y)<0.006*H);
  const left=sel.filter(v=>W[v*3]>0.012*H).length, right=sel.filter(v=>W[v*3]<-0.012*H).length, mid=sel.filter(v=>Math.abs(W[v*3])<=0.012*H).length;
  if(mid>4 && left>4 && right>4){crotchY=y;break;}
}
if(crotchY===null)crotchY=y2(0.46);
// ---- torso widths ----
// torso-only half width: the contiguous run of x that contains the centre line
function torsoHalf(f){
  const y=y2(f), xs=[];
  for(const v of body) if(Math.abs(W[v*3+1]-y)<0.01*H) xs.push(W[v*3]);
  xs.sort((a,b)=>a-b);
  let lo=xs[0],hi=xs[0];
  const runs=[]; let cur=[xs[0],xs[0]];
  for(let i=1;i<xs.length;i++){ if(xs[i]-xs[i-1]>0.012*H){ runs.push(cur); cur=[xs[i],xs[i]]; } else cur[1]=xs[i]; }
  runs.push(cur);
  let pick=runs.find(r=>r[0]<=0.005*H&&r[1]>=-0.005*H) || runs.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];
  return Math.max(Math.abs(pick[0]),Math.abs(pick[1]));
}
const shoulderHalf=Math.max(torsoHalf(0.68), torsoHalf(0.62));
// ---- arm region PCA per side ----
function fitLine(pts){
  const n=pts.length; let c=[0,0,0]; for(const p of pts){c[0]+=p[0];c[1]+=p[1];c[2]+=p[2];} c=c.map(x=>x/n);
  let xx=0,xy=0,xz=0,yy=0,yz=0,zz=0;
  for(const p of pts){const a=p[0]-c[0],b=p[1]-c[1],d=p[2]-c[2];xx+=a*a;xy+=a*b;xz+=a*d;yy+=b*b;yz+=b*d;zz+=d*d;}
  let v=[1,0,0];
  for(let it=0;it<64;it++){
    const nx=xx*v[0]+xy*v[1]+xz*v[2], ny=xy*v[0]+yy*v[1]+yz*v[2], nz=xz*v[0]+yz*v[1]+zz*v[2];
    const l=Math.hypot(nx,ny,nz)||1; v=[nx/l,ny/l,nz/l];
  }
  return {c, v};
}
const arms={};
for(const side of [1,-1]){
  const pts=[];
  for(let f=0.44;f<=0.735;f+=0.004){
    const y=y2(f), xs=[];
    for(const v of body) if(Math.abs(W[v*3+1]-y)<0.008*H) xs.push(v);
    if(xs.length<6) continue;
    const sorted=xs.map(v=>W[v*3]).sort((a,b)=>a-b);
    const runs=[]; let cur=[sorted[0],sorted[0]];
    for(let i=1;i<sorted.length;i++){ if(sorted[i]-sorted[i-1]>0.015*H){runs.push(cur);cur=[sorted[i],sorted[i]];} else cur[1]=sorted[i]; }
    runs.push(cur);
    if(runs.length<2) continue;
    const torso=runs.find(r=>r[0]<=0.005*H&&r[1]>=-0.005*H);
    let pick=null;
    for(const r of runs){
      if(torso && r===torso) continue;
      const mid=(r[0]+r[1])/2;
      if(Math.sign(mid)!==side) continue;
      if(!pick || Math.abs(mid)>Math.abs((pick[0]+pick[1])/2)) pick=r;
    }
    if(!pick) continue;
    for(const v of xs) if(W[v*3]>=pick[0]&&W[v*3]<=pick[1]) pts.push([W[v*3],W[v*3+1],W[v*3+2]]);
  }
  const {c,v}=fitLine(pts);
  let tmin=1e9,tmax=-1e9;
  for(const p of pts){const t=(p[0]-c[0])*v[0]+(p[1]-c[1])*v[1]+(p[2]-c[2])*v[2];if(t<tmin)tmin=t;if(t>tmax)tmax=t;}
  const at=t=>[c[0]+v[0]*t,c[1]+v[1]*t,c[2]+v[2]*t];
  // proximal end = closer to body centre
  const e0=at(tmin), e1=at(tmax);
  const near = Math.hypot(e0[0],e0[1]-y2(0.6),e0[2]) < Math.hypot(e1[0],e1[1]-y2(0.6),e1[2]) ? tmin : tmax;
  const far = near===tmin ? tmax : tmin;
  arms[side]={shoulder:at(near+0.16*(far-near)), elbow:at(near+0.54*(far-near)), wrist:at(near+0.87*(far-near)), tip:at(far), v, len:Math.abs(far-near), n:pts.length};
}
// ---- legs: hip from the crotch, ankle from the foot cloud, knee from the leg centroid ----
function torsoRunAt(f){
  const y=y2(f), xs=[];
  for(const v of body) if(Math.abs(W[v*3+1]-y)<0.01*H) xs.push(W[v*3]);
  if(!xs.length) return null;
  xs.sort((a,b)=>a-b);
  const runs=[]; let cur=[xs[0],xs[0]];
  for(let i=1;i<xs.length;i++){ if(xs[i]-xs[i-1]>0.015*H){runs.push(cur);cur=[xs[i],xs[i]];} else cur[1]=xs[i]; }
  runs.push(cur);
  return runs.find(r=>r[0]<=0.005*H&&r[1]>=-0.005*H) || runs.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];
}
function zTorso(f){
  const run=torsoRunAt(f); if(!run) return 0;
  const y=y2(f); let s=0,n=0;
  for(const v of body) if(Math.abs(W[v*3+1]-y)<0.012*H && W[v*3]>=run[0] && W[v*3]<=run[1]){ s+=W[v*3+2]; n++; }
  return n? s/n : 0;
}
const legs={};
const hipJointY=mn[1]+0.49*H;
for(const side of [1,-1]){
  const fx=foot[side][0], fz=foot[side][2];
  const ankleY=mn[1]+0.055*H;
  const hip=[side*0.052*H, hipJointY, zTorso(0.52)];
  const ankle=[fx, ankleY, fz-0.005*H];
  const ky=mn[1]+0.27*H;   // knee at anatomical height, not the midpoint of a guessed chain
  let sx=0,sy=0,sz=0,n=0;
  for(const v of body){ const y=W[v*3+1];
    if(Math.abs(y-ky)<0.02*H && Math.abs(W[v*3]-fx)<0.09*H && y<hip[1] && y>ankleY){ sx+=W[v*3]; sy+=y; sz+=W[v*3+2]; n++; } }
  const knee = n? [sx/n, sy/n, sz/n] : [ (hip[0]+ankle[0])/2, ky, (hip[2]+ankle[2])/2 ];
  legs[side]={ankle, knee, hip, n};
}
// ---- spine landmarks ----
const hipY=hipJointY, spineY=y2(0.545), spine1Y=y2(0.615), chestY=y2(0.68), neckY=y2(0.775), headY=y2(0.835);
const zAt=(f)=>zTorso(f);
const zc=zAt(0.60);
const B=(name,parent,head,tail)=>B.bones.push({name,parent,head,tail});
B.bones=[];
// smooth the torso depth: a straight fit through the level samples, so the spine cannot kink
const lv=[0.50,0.545,0.615,0.68,0.775,0.84].map(f=>[y2(f), zAt(f)]);
let sy=0,sz=0; for(const [y,z] of lv){sy+=y;sz+=z;} sy/=lv.length; sz/=lv.length;
let num=0,den=0; for(const [y,z] of lv){num+=(y-sy)*(z-sz);den+=(y-sy)*(y-sy);}
const slope=den?num/den:0;
const zLine=(f)=>sz+slope*(y2(f)-sy);
const zHip=zLine(0.50), zSpine=zLine(0.545), zSpine1=zLine(0.615), zChest=zLine(0.68), zNeck=zLine(0.775), zHead=0.5*(zLine(0.84)+zAt(0.84));
B('Hips',null,[0,hipY,zHip],[0,spineY,zSpine]);
B('Spine','Hips',[0,spineY,zSpine],[0,spine1Y,zSpine1]);
B('Spine1','Spine',[0,spine1Y,zSpine1],[0,chestY,zChest]);
B('Chest','Spine1',[0,chestY,zChest],[0,neckY,zNeck]);
B('Neck','Chest',[0,neckY,zNeck],[0,headY,zHead]);
B('Head','Neck',[0,headY,zHead],[0,mx[1],zHead]);
for(const side of [1,-1]){
  const S=side>0?'Left':'Right', a=arms[side], l=legs[side];
  B(S+'Shoulder','Chest',[side*0.03*H, chestY+0.03*H, zc], a.shoulder);
  B(S+'Arm',S+'Shoulder',a.shoulder,a.elbow);
  B(S+'ForeArm',S+'Arm',a.elbow,a.wrist);
  B(S+'Hand',S+'ForeArm',a.wrist,a.tip);
  B(S+'UpLeg','Hips',l.hip,l.knee);
  B(S+'Leg',S+'UpLeg',l.knee,l.ankle);
  const fwd=0.045*H, baseZ=l.ankle[2]+fwd;
  B(S+'Foot',S+'Leg',l.ankle,[l.ankle[0], mn[1]+0.02*H, baseZ]);
  B(S+'ToeBase',S+'Foot',[l.ankle[0], mn[1]+0.02*H, baseZ],[l.ankle[0], mn[1]+0.018*H, baseZ+0.045*H]);
}
const info={file:inp,tris:nt,verts:nv,welded:nw,bodyVerts:body.length,H,mn,mx,crotchY,shoulderHalf,arms,legs,bones:B.bones};
fs.writeFileSync(out, JSON.stringify(info,null,1));
console.log(JSON.stringify({tris:nt,H:H.toFixed(3),crotch:(crotchY/H).toFixed(3),shHalf:(shoulderHalf/H).toFixed(3),
  armLen:[(arms[1].len/H).toFixed(3),(arms[-1].len/H).toFixed(3)], bones:B.bones.length,
  hip:[(hipY/H).toFixed(2)], knee1:[(legs[1].knee[1]/H).toFixed(3)], elbow1:arms[1].elbow.map(x=>(x/H).toFixed(2))}));
