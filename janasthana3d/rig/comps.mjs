import fs from 'fs';
const buf=fs.readFileSync(process.argv[2]);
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
const P=acc(pa.POSITION), I=acc(pa.indices!==undefined?pa.indices:pa.INDICES||0), J=acc(pa.JOINTS_0), W=acc(pa.WEIGHTS_0);
const names=g.skins[0].joints.map(i=>g.nodes[i].name);
const tri=I.length/3;
// union-find over shared vertex index (mesh is unwelded; use welded key by rounded pos)
const key=p=>p.map(v=>Math.round(v*1e5)).join(',');
const map=new Map(); const rep=new Array(P.length);
for(let i=0;i<P.length;i++){const k=key(P[i]); if(!map.has(k))map.set(k,i); rep[i]=map.get(k);}
const par=Array.from({length:P.length},(_,i)=>i);
const find=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;};
const uni=(a,b)=>{a=find(a);b=find(b);if(a!==b)par[b]=a;};
for(let t=0;t<tri;t++){const a=rep[I[t*3]],b=rep[I[t*3+1]],c=rep[I[t*3+2]];uni(a,b);uni(b,c);}
const groups=new Map();
for(let t=0;t<tri;t++){const r=find(rep[I[t*3]]); if(!groups.has(r))groups.set(r,{tris:0,verts:new Set()}); const G=groups.get(r); G.tris++; G.verts.add(I[t*3]);G.verts.add(I[t*3+1]);G.verts.add(I[t*3+2]);}
const list=[...groups.values()].map(G=>{let mn=[9,9,9],mx=[-9,-9,-9];const dom={};
 for(const v of G.verts){for(let c=0;c<3;c++){mn[c]=Math.min(mn[c],P[v][c]);mx[c]=Math.max(mx[c],P[v][c]);}
  let bi=0,bw=-1;for(let k=0;k<4;k++){if(W[v][k]>bw){bw=W[v][k];bi=J[v][k];}} const nm=names[bi]||('?'+bi); dom[nm]=(dom[nm]||0)+1;}
 return {tris:G.tris,verts:G.verts.size,ext:mx.map((v,i)=>+(v-mn[i]).toFixed(3)),ctr:mn.map((v,i)=>+((v+mx[i])/2).toFixed(3)),dom};});
list.sort((a,b)=>b.tris-a.tris);
console.log('total tris',tri,'comps',list.length);
for(const c of list.slice(0,14)) console.log(c.tris, 'ext',JSON.stringify(c.ext),'ctr',JSON.stringify(c.ctr),'dom',JSON.stringify(c.dom).slice(0,160));
