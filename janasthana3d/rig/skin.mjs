import fs from 'node:fs';
const [,, inp, bonesFile, out] = process.argv;
const info = JSON.parse(fs.readFileSync(bonesFile,'utf8'));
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
let minY=1e9,maxY=-1e9; for(let v=0;v<nv;v++){const y=P[v*3+1]; if(y<minY)minY=y; if(y>maxY)maxY=y;}
const mn=[0,minY,0], H=maxY-minY;
// weld for weight solving
const map=new Map(),canon=[],remap=new Int32Array(nv);
for(let v=0;v<nv;v++){const k=Math.round(P[v*3]*1e4)+'_'+Math.round(P[v*3+1]*1e4)+'_'+Math.round(P[v*3+2]*1e4);let c=map.get(k);
 if(c===undefined){c=canon.length/3;map.set(k,c);canon.push(P[v*3],P[v*3+1],P[v*3+2]);}remap[v]=c;}
const W=new Float32Array(canon), nw=W.length/3;
const allBones=info.bones, nb=allBones.length;
const bones=allBones;
// clavicles are structural: they sit inside the chest and would steal torso verts
const skip=new Set(['LeftShoulder','RightShoulder']);
const solvable=[...Array(nb).keys()].filter(b=>!skip.has(bones[b].name));
// nearest bone segment per welded vertex
const lab=new Int16Array(nw).fill(-1);
function segD2(px,py,pz,hx,hy,hz,tx,ty,tz){
  const ex=tx-hx,ey=ty-hy,ez=tz-hz, vx=px-hx,vy=py-hy,vz=pz-hz;
  const ee=ex*ex+ey*ey+ez*ez; let t= ee>0 ? (vx*ex+vy*ey+vz*ez)/ee : 0; t=Math.max(0,Math.min(1,t));
  const dx=px-(hx+ex*t), dy=py-(hy+ey*t), dz=pz-(hz+ez*t);
  return dx*dx+dy*dy+dz*dz;
}
const hipLine=(bones.find(b=>b.name==='LeftUpLeg')||bones[0]).head[1];
const armX=(()=>{const a=bones.find(b=>b.name==='LeftArm'); return a? Math.abs(a.head[0])*0.85 : 1e9;})();
const init=new Float32Array(nw*nb);
for(let v=0;v<nw;v++){
  const ds=new Float32Array(nb); let best=Infinity;
  for(const b of solvable){const d=segD2(W[v*3],W[v*3+1],W[v*3+2],bones[b].head[0],bones[b].head[1],bones[b].head[2],bones[b].tail[0],bones[b].tail[1],bones[b].tail[2]);
    ds[b]=d; if(d<best){best=d;lab[v]=b;}}
  const cut=Math.max(best*9, 1e-8); let sum=0;
  const py=W[v*3+1];
  const belowHip = py < hipLine - 0.02*H;
  const inArm = Math.abs(W[v*3]) > armX && py > hipLine;
  for(const b of solvable){
    const nm=bones[b].name;
    // anatomical gate: nothing below the hip line binds to the spine, nothing in the arm binds to the torso
    if(belowHip && (nm==='Hips'||nm==='Spine'||nm==='Spine1'||nm==='Chest'||nm==='Neck'||nm==='Head')) continue;
    if(inArm && (nm==='Hips'||nm==='Spine'||nm==='Spine1'||nm==='Neck'||nm==='Head')) continue;
    if(ds[b]<=cut){ const w=1/((ds[b]+1e-9)*(ds[b]+1e-9)); init[v*nb+b]=w; sum+=w; } }
  if(sum>0) for(let b=0;b<nb;b++) init[v*nb+b]/=sum;
  else init[v*nb+lab[v]]=1;
}
// smooth the label field over the mesh graph
const nbr=new Array(nw); for(let i=0;i<nw;i++) nbr[i]=[];
const seen=new Set();
for(let t=0;t<nt;t++){
  const a=remap[I[t*3]],b=remap[I[t*3+1]],c=remap[I[t*3+2]];
  for(const [x,y] of [[a,b],[b,c],[c,a]]){
    const k=x<y?x+'_'+y:y+'_'+x; if(seen.has(k)) continue; seen.add(k);
    nbr[x].push(y); nbr[y].push(x);
  }
}
let wgt=init;
const PASSES=2;
for(let p=0;p<PASSES;p++){
  const nw2=new Float32Array(nw*nb);
  for(let v=0;v<nw;v++){
    const list=nbr[v];
    for(let b=0;b<nb;b++) nw2[v*nb+b]=0.45*wgt[v*nb+b];
    if(list.length){ const f=0.55/list.length;
      for(const u of list) for(let b=0;b<nb;b++) nw2[v*nb+b]+=f*wgt[u*nb+b];
    } else for(let b=0;b<nb;b++) nw2[v*nb+b]=wgt[v*nb+b];
  }
  wgt=nw2;
}
// rigid-bind each separate piece (cloth, hair, armour, spear) to one bone so it cannot smear
{
  const par=new Int32Array(nw); for(let i=0;i<nw;i++) par[i]=i;
  const find=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;};
  for(let t=0;t<nt;t++){const a=find(remap[I[t*3]]),b=find(remap[I[t*3+1]]),c=find(remap[I[t*3+2]]); if(b!==a)par[b]=a; if(c!==a)par[c]=a;}
  const groups=new Map();
  for(let v=0;v<nw;v++){const r=find(v); let a=groups.get(r); if(!a){a=[];groups.set(r,a);} a.push(v);}
  if(process.env.DBG) console.error('DBG components', groups.size, 'sizes', [...groups.values()].map(a=>a.length).sort((a,b)=>b-a).slice(0,6).join(','));
  let biggest=-1,bestN=0; for(const [r,list] of groups) if(list.length>bestN){bestN=list.length;biggest=r;}
  for(const [r,list] of groups){
    if(r===biggest) continue;
    if(list.length<150) continue;   // only the real cloth/hair/armour pieces; the mesh is a near-soup of tiny fragments
    let cx=0,cy=0,cz=0; for(const v of list){cx+=W[v*3];cy+=W[v*3+1];cz+=W[v*3+2];}
    cx/=list.length; cy/=list.length; cz/=list.length;
    if(process.env.DBG && list.length>1000) console.error('DBG big component', list.length);
    // cloth and hair ride the body, not a limb: a kilt bound to a thigh swings like a slab
    const torsoBones=['Hips','Spine','Spine1','Chest','Neck','Head'];
    const isHair = cy > mn[1]+0.78*H;
    const allow = isHair ? ['Head','Neck'] : (list.length>800 ? torsoBones : null);
    let bb=-1,bd=Infinity;
    for(const b of solvable){
      if(allow && !allow.includes(bones[b].name)) continue;
      const d=segD2(cx,cy,cz,bones[b].head[0],bones[b].head[1],bones[b].head[2],bones[b].tail[0],bones[b].tail[1],bones[b].tail[2]);
      if(d<bd){bd=d;bb=b;}
    }
    if(bb<0){ for(const b of solvable){const d=segD2(cx,cy,cz,bones[b].head[0],bones[b].head[1],bones[b].head[2],bones[b].tail[0],bones[b].tail[1],bones[b].tail[2]); if(d<bd){bd=d;bb=b;}} }
    for(const v of list){ for(let b=0;b<nb;b++) wgt[v*nb+b]=0; wgt[v*nb+bb]=1; }
  }
}
if(process.env.DBG){
  const groups2=[...new Set(Array.from({length:nw},(_,i)=>i))];
  let v0=-1,bd=1e9;
  for(let v=0;v<nw;v++){const d=(W[v*3+1]+0.23)**2+(W[v*3]-0.06)**2; if(d<bd){bd=d;v0=v;}}
  const row=[]; for(let b=0;b<nb;b++) if(wgt[v0*nb+b]>1e-4) row.push(bones[b].name+':'+wgt[v0*nb+b].toFixed(3));
  console.error('DBG knee vertex',v0,'row',row.join(' '));
  const nn=[]; for(let b=0;b<nb;b++) if(init[v0*nb+b]>1e-4) nn.push(bones[b].name+':'+init[v0*nb+b].toFixed(3));
  console.error('DBG init row', nn.join(' '));
  console.error('DBG neighbors', nbr[v0].length);
  let nbrTotal=0; for(let v=0;v<nw;v++) nbrTotal+=nbr[v].length; console.error('DBG avg neighbors', (nbrTotal/nw).toFixed(2));
}
// spear: force the whole shaft rigid to RightHand (it is welded into the body component)
{
  const rh=bones.findIndex(b=>b.name==='RightHand');
  if(rh>=0){
    const seed=[];
    for(let v=0;v<nw;v++){const x=W[v*3],y=W[v*3+1],z=W[v*3+2];
      if(x<-0.28&&x>-0.36&&y>-0.12&&y<0.38&&z>0.0&&z<0.20) seed.push(v);}
    if(seed.length>20){
      let cx=0,cy=0,cz=0; for(const v of seed){cx+=W[v*3];cy+=W[v*3+1];cz+=W[v*3+2];} cx/=seed.length;cy/=seed.length;cz/=seed.length;
      let a=0,b=0,c=0,d=0,e=0,f=0;
      for(const v of seed){const dx=W[v*3]-cx,dy=W[v*3+1]-cy,dz=W[v*3+2]-cz;a+=dx*dx;b+=dx*dy;c+=dx*dz;d+=dy*dy;e+=dy*dz;f+=dz*dz;}
      let vx=0,vy=1,vz=0;
      for(let k=0;k<40;k++){const nx=a*vx+b*vy+c*vz, ny=b*vx+d*vy+e*vz, nz=c*vx+e*vy+f*vz; const L=Math.hypot(nx,ny,nz)||1; vx=nx/L;vy=ny/L;vz=nz/L;}
      let n2=0;
      for(let v=0;v<nw;v++){const px=W[v*3]-cx,py=W[v*3+1]-cy,pz=W[v*3+2]-cz;
        const t=px*vx+py*vy+pz*vz; const qx=px-t*vx,qy=py-t*vy,qz=pz-t*vz;
        if(Math.hypot(qx,qy,qz)<0.075){ for(let b2=0;b2<nb;b2++) wgt[v*nb+b2]=0; wgt[v*nb+rh]=1; n2++; }}
      if(process.env.DBG) console.error('DBG spear forced',seed.length,n2,'axis',vx.toFixed(2),vy.toFixed(2),vz.toFixed(2));
    }
  }
}
// kilt: mostly Hips with a soft falloff onto the UpLegs, so a stride pushes it instead of the thigh cutting through
{
  const lu=bones.findIndex(b=>b.name==='LeftUpLeg'), ru=bones.findIndex(b=>b.name==='RightUpLeg'), hi=bones.findIndex(b=>b.name==='Hips');
  if(lu>=0&&ru>=0&&hi>=0){
    let nk=0;
    for(let v=0;v<nw;v++){
      const x=W[v*3],y=W[v*3+1],z=W[v*3+2];
      if(y>hipLine+0.06||y<hipLine-0.42) continue;
      const dL=segD2(x,y,z,bones[lu].head[0],bones[lu].head[1],bones[lu].head[2],bones[lu].tail[0],bones[lu].tail[1],bones[lu].tail[2]);
      const dR=segD2(x,y,z,bones[ru].head[0],bones[ru].head[1],bones[ru].head[2],bones[ru].tail[0],bones[ru].tail[1],bones[ru].tail[2]);
      let dom=0,dw=-1; for(let b=0;b<nb;b++){if(wgt[v*nb+b]>dw){dw=wgt[v*nb+b];dom=b;}}
      if(!['Hips','Spine','Spine1'].includes(bones[dom].name)) continue;
      const t=Math.min(1,Math.max(0,(hipLine+0.06-y)/0.30));
      const f=0.55*t*t;
      const side = dL<dR ? lu : ru;
      for(let b=0;b<nb;b++) wgt[v*nb+b]=0;
      wgt[v*nb+hi]=1-f; wgt[v*nb+side]=f;
      nk++;
    }
    if(process.env.DBG) console.error('DBG kilt verts',nk);
  }
}
// armour plates above the waist: each rigid piece to one bone, no blending
{
  const ok=['Chest','Spine1','Spine','Neck','LeftArm','RightArm','LeftForeArm','RightForeArm'];
  let np=0;
  for(let v=0;v<nw;v++){
    const x=W[v*3],y=W[v*3+1],z=W[v*3+2];
    if(y<hipLine+0.02) continue;
    let dom=0,dw=-1; for(let b=0;b<nb;b++){if(wgt[v*nb+b]>dw){dw=wgt[v*nb+b];dom=b;}}
    const nm=bones[dom].name; if(!ok.includes(nm)) continue;
    const d=Math.sqrt(segD2(x,y,z,bones[dom].head[0],bones[dom].head[1],bones[dom].head[2],bones[dom].tail[0],bones[dom].tail[1],bones[dom].tail[2]));
    if(d<0.05) continue;                 // skin sits on the bone; plates stand off it
    if(d>0.16) continue;                 // far field is hair and cloth, not plate
    for(let b=0;b<nb;b++) wgt[v*nb+b]=0;
    wgt[v*nb+dom]=1; np++;
  }
  if(process.env.DBG) console.error('DBG plates',np);
}
// keep 4 influences, normalise
const J=new Uint16Array(nv*4), Wt=new Float32Array(nv*4);
for(let v=0;v<nv;v++){
  const w=remap[v], row=[];
  for(let b=0;b<nb;b++){const x=wgt[w*nb+b]; if(x>1e-4) row.push([b,x]);}
  row.sort((a,b)=>b[1]-a[1]);
  const top=row.slice(0,4);
  let s=0; for(const t of top) s+=t[1];
  if(!top.length){J[v*4]=lab[w];Wt[v*4]=1;continue;}
  for(let k=0;k<4;k++){ if(k<top.length){J[v*4+k]=top[k][0];Wt[v*4+k]=top[k][1]/s;} else {J[v*4+k]=0;Wt[v*4+k]=0;} }
}
// ---- write skinned GLB ----
let binLen=bin.length; const parts=[Buffer.from(bin)];
function addBytes(bytes){const pad=(4-(binLen%4))%4; if(pad){parts.push(Buffer.alloc(pad));binLen+=pad;}
  const o=binLen; parts.push(bytes); binLen+=bytes.length; g.bufferViews.push({buffer:0,byteOffset:o,byteLength:bytes.length}); return g.bufferViews.length-1;}
const asBuf=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
const bvJ=addBytes(asBuf(J)), bvW=addBytes(asBuf(Wt));
// inverse bind matrices
const ibm=new Float32Array(nb*16);
for(let b=0;b<nb;b++){const h=bones[b].head;
  ibm[b*16]=1;ibm[b*16+5]=1;ibm[b*16+10]=1;ibm[b*16+12]=-h[0];ibm[b*16+13]=-h[1];ibm[b*16+14]=-h[2];ibm[b*16+15]=1;}
const bvIBM=addBytes(asBuf(ibm));
const accBase=g.accessors.length;
g.accessors.push(
 {bufferView:bvJ,componentType:5123,count:nv,type:'VEC4'},
 {bufferView:bvW,componentType:5126,count:nv,type:'VEC4'},
 {bufferView:bvIBM,componentType:5126,count:nb,type:'MAT4'}
);
prim.attributes.JOINTS_0=accBase; prim.attributes.WEIGHTS_0=accBase+1;
// bone nodes
const nodeBase=g.nodes.length;
const idxOf=new Map();
bones.forEach((b,i)=>{g.nodes.push({name:b.name,children:[]}); idxOf.set(b.name,nodeBase+i);});
bones.forEach((b,i)=>{
  const n=g.nodes[nodeBase+i];
  if(b.parent){ const p=idxOf.get(b.parent); const ph=bones.find(x=>x.name===b.parent).head;
    n.translation=[b.head[0]-ph[0], b.head[1]-ph[1], b.head[2]-ph[2]];
    g.nodes[p].children.push(nodeBase+i);
  } else n.translation=[b.head[0],b.head[1],b.head[2]];
});
const skinIndex=g.skins? g.skins.length : 0;
g.skins=g.skins||[];
g.skins.push({joints:bones.map((b,i)=>nodeBase+i), inverseBindMatrices:accBase+2, skeleton:idxOf.get('Hips')});
// attach skin to the mesh node(s)
const meshNodes=g.nodes.filter(n=>n.mesh!==undefined);
for(const n of meshNodes) n.skin=skinIndex;
const hipsNode=idxOf.get('Hips');
g.scenes[0].nodes.push(hipsNode);
const binOut=Buffer.concat(parts);
g.buffers=[{byteLength:binOut.length}];
const jsonStr=JSON.stringify(g);
const jsonBuf=Buffer.from(jsonStr+' '.repeat((4-(Buffer.byteLength(jsonStr)%4))%4));
const binBuf=Buffer.concat([binOut,Buffer.alloc((4-(binOut.length%4))%4)]);
const total=12+8+jsonBuf.length+8+binBuf.length;
const head=Buffer.alloc(12); head.writeUInt32LE(0x46546c67,0); head.writeUInt32LE(2,4); head.writeUInt32LE(total,8);
const jh=Buffer.alloc(8); jh.writeUInt32LE(jsonBuf.length,0); jh.writeUInt32LE(0x4e4f534a,4);
const bh=Buffer.alloc(8); bh.writeUInt32LE(binBuf.length,0); bh.writeUInt32LE(0x004e4942,4);
fs.writeFileSync(out, Buffer.concat([head,jh,jsonBuf,bh,binBuf]));
const used=new Set(); for(let v=0;v<nv*4;v++) used.add(J[v]);
console.log(JSON.stringify({verts:nv,joints:nb,bonesUsed:used.size,out}));
