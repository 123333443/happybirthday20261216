import * as T from './three.module.min.js';

const viewport = document.querySelector('#world');
const stage = document.querySelector('#stage');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const palette = {
  cream:0xffecd2, gold:0xe2a96d, ink:0x55403e, sage:0x78916d,
  forest:0x3c604d, blush:0xc97b82, wine:0x893b50, blue:0x4d7890
};
const clamp = v => Math.max(0,Math.min(1,v));
const smooth = v => {v=clamp(v);return v*v*(3-2*v);};
const mix = T.MathUtils.lerp;
let seed=3817;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const pick = list => list[Math.floor(rand()*list.length)];

const scene = new T.Scene();
const day = new T.Color(0xd5ae8d);
const dusk = new T.Color(0x524051);
const camera = new T.PerspectiveCamera(34,1,.1,110);
const model = new T.Group();
scene.add(model);
scene.fog = new T.FogExp2(day,.026);
const ambient = new T.HemisphereLight(0xffe0bf,0xa47975,2.1);
const key = new T.DirectionalLight(0xffc997,2.25);
key.position.set(-10,16,10);
key.castShadow=true;
key.shadow.mapSize.set(1536,1536);
Object.assign(key.shadow.camera,{left:-19,right:19,top:17,bottom:-17,near:.5,far:56});
key.shadow.normalBias=.018; key.shadow.bias=-.00037;
scene.add(ambient,key,key.target);
const rim = new T.DirectionalLight(0xb3c4e8,.55);
rim.position.set(2,6,-10);
scene.add(rim);

function canvas(w,h=w){
  return Object.assign(document.createElement('canvas'),{width:w,height:h});
}
function texture(c){
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}
const grainCanvas=canvas(256);
const gc=grainCanvas.getContext('2d');
gc.fillStyle='#f7f1e4'; gc.fillRect(0,0,256,256);
for(let i=0;i<9000;i++){
  gc.fillStyle=i%2?'#755f4420':'#ffffff65';
  const x=rand()*256,y=rand()*256;
  gc.fillRect(x,y,1+rand()*3,1);
}
const grain=texture(grainCanvas);
const materials=new Map();
function paper(color){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,map:grain,roughness:1}));
  return materials.get(color);
}
const kraft=paper(0x9d7259);
const printed = (map,extra={}) => new T.MeshStandardMaterial({map,roughness:1,...extra});
function mesh(parent,geometry,mat,x=0,y=0,z=0){
  const result=new T.Mesh(geometry,mat);
  result.position.set(x,y,z);
  result.castShadow=true;result.receiveShadow=true;
  parent.add(result);
  return result;
}
const cube=new T.BoxGeometry(1,1,1);
function box(parent,w,h,d,x,y,z,color){
  const m=mesh(parent,cube,typeof color==='number'?paper(color):color,x,y,z);
  m.scale.set(w,h,d);
  return m;
}
function group(parent,x=0,y=0,z=0){
  const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o;
}
function cut(points,thickness=.035){
  const path=new T.Shape();
  points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
  path.closePath();
  return new T.ExtrudeGeometry(path,{depth:thickness,bevelEnabled:false,curveSegments:8});
}
function card(parent,geo,color,x=0,y=0,z=0){
  return mesh(parent,geo,[paper(color),kraft],x,y,z);
}
function bar(parent,a,b,width,color){
  const p=new T.Vector3(...a),q=new T.Vector3(...b);
  const vector=q.clone().sub(p),mid=p.clone().add(q).multiplyScalar(.5);
  const m=box(parent,width,vector.length(),width,mid.x,mid.y,mid.z,color);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vector.normalize());
  return m;
}
const bindings=[];
function hinge(parent,x,z,at,y=.065){
  const root=group(parent,x,y,z);
  bindings.push({root,at});return root;
}
const book=group(model);
const pageColors=[0xa76d59,0xc8a179,0xe0bc92,0xead0a6];
pageColors.forEach((c,i)=>box(book,31-i*.20,.10,21-i*.16,0,-.46+i*.10,0,c));
box(book,31.4,.16,21.35,0,-.59,0,0x65354b);
for(let i=0;i<7;i++)box(book,30.55,.016,.035,0,-.37+i*.04,10.47,0x9e785f);
box(book,.12,.16,20.8,0,-.03,0,0xbe936d);

const map=canvas(2048,1400);
const ink=map.getContext('2d');
const uv=(x,z)=>[(x/31+.5)*2048,(z/21+.5)*1400];
function stroke(points,color,width){
  ink.beginPath();
  points.forEach(([x,z],i)=>{const [u,v]=uv(x,z);i?ink.lineTo(u,v):ink.moveTo(u,v);});
  ink.strokeStyle=color;ink.lineWidth=width;ink.lineJoin='round';ink.lineCap='round';ink.stroke();
}
const topWash=ink.createLinearGradient(0,0,1800,1400);
topWash.addColorStop(0,'#a9aa7d');topWash.addColorStop(.54,'#d6bc8f');topWash.addColorStop(1,'#a1a877');
ink.fillStyle=topWash;ink.fillRect(0,0,map.width,map.height);
for(let i=0;i<28000;i++){
  ink.fillStyle=pick(['#674b4011','#fff3d528','#565e3b16','#e6b57b30']);
  ink.fillRect(rand()*2048,rand()*1400,1+rand()*5,1+rand()*2);
}
const stream=Array.from({length:29},(_,i)=>{
  const z=-10.5+i*.75;return [5.8+Math.sin(z*.42)*1.1,z];
});
stroke(stream,'#e9d5a9',198);stroke(stream,'#587f86',163);stroke(stream,'#82a4a0',116);stroke(stream,'#719b9e',67);
for(let i=0;i<125;i++){
  const z=(rand()-.5)*20.7,x=5.8+Math.sin(z*.42)*1.1+(rand()-.5)*1.9;
  stroke([[x,z],[x+.036,z+.10+rand()*.35]],i%3?'#caddc470':'#5e818e80',1+rand()*2.7);
}
const lane=[[-14.8,5.9],[-11,5.3],[-7,2.8],[-3,2.2],[1.8,3.1],[5,3],[8.5,2.3],[14.8,2.3]];
stroke(lane,'#ad8469',154);stroke(lane,'#e8c49c',142);stroke(lane,'#ebd0a5',109);
stroke([[-7,3],[-6,-1.9],[-8,-6],[-13,-7]],'#e2c39a',107);
stroke([[10,2.2],[11,-.5],[12,-5],[14.5,-7]],'#dfbd94',113);
for(let i=0;i<160;i++){
  const x=(rand()-.5)*30,z=(rand()-.5)*19.8;
  if(Math.abs(x-(5.8+Math.sin(z*.42)*1.1))<1.45)continue;
  const [u,v]=uv(x,z);ink.fillStyle=pick(['#9b826353','#fce4b79c','#a57c7255','#71826350']);
  ink.beginPath();ink.ellipse(u,v,2+rand()*9,2+rand()*4,rand()*3,0,Math.PI*2);ink.fill();
}
ink.strokeStyle='#865e5680';ink.lineWidth=5;ink.strokeRect(17,17,2014,1366);
ink.strokeStyle='#f7e3be';ink.lineWidth=3;ink.strokeRect(26,26,1996,1348);
const top=mesh(model,new T.PlaneGeometry(30.96,20.94),printed(texture(map)),0,.012,0);
top.rotation.x=-Math.PI/2;
const table=box(scene,160,.3,160,0,-.85,0,0x845d65);table.castShadow=false;

const cover=group(model,0,.15,0);
box(cover,15.55,.18,21.4,7.78,0,0,0x73364f);
box(cover,14.98,.028,20.82,7.78,.107,0,0x9a5164);
const stamp=canvas(1000,1350),sc=stamp.getContext('2d');
sc.fillStyle='#884459';sc.fillRect(0,0,1000,1350);
sc.strokeStyle='#eac495';sc.lineWidth=4;sc.strokeRect(52,52,896,1246);
sc.strokeStyle='#d39b7a';sc.lineWidth=2;sc.strokeRect(69,69,862,1212);
sc.fillStyle='#ffe2b3';sc.textAlign='center';sc.font='58px SimSun,serif';sc.fillText('邓老师的',500,529);sc.font='84px SimSun,serif';sc.fillText('百合花生日小镇',500,665);
sc.font='32px Georgia,serif';sc.fillText('HAPPY BIRTHDAY',500,754);
const face=mesh(cover,new T.PlaneGeometry(14.99,20.83),printed(texture(stamp)),7.78,.123,0);
face.rotation.x=-Math.PI/2;

const glowCanvas=canvas(96), gg=glowCanvas.getContext('2d');
const halo=gg.createRadialGradient(48,48,0,48,48,48);
halo.addColorStop(0,'#ffe4a2e6');halo.addColorStop(.22,'#ffcd8766');halo.addColorStop(1,'#ffa86800');
gg.fillStyle=halo;gg.fillRect(0,0,96,96);
const glowMap=texture(glowCanvas);
const glows=[];
function glow(parent,x,y,z,s){
  const material=new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.23});
  const sprite=new T.Sprite(material);
  sprite.position.set(x,y,z);sprite.scale.setScalar(s);parent.add(sprite);
  glows.push(sprite);return sprite;
}
const lit=new T.MeshStandardMaterial({color:0xffdc91,emissive:0xffa342,emissiveIntensity:.48,roughness:1});
const tileMaps=new Map();
function tiles(base){
  if(tileMaps.has(base))return tileMaps.get(base);
  const c=canvas(320,192),a=c.getContext('2d');
  a.fillStyle='#'+base.toString(16).padStart(6,'0');a.fillRect(0,0,320,192);
  for(let row=0;row<8;row++)for(let column=-1;column<12;column++){
    const x=column*32+(row%2)*16,y=row*25;
    a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(x+16,y+30,x+32,y);
    a.fillStyle=pick(['#f8dfad17','#32284323','#f5bf9d24']);
    a.fill();a.strokeStyle='#ebc19a80';a.lineWidth=1.7;a.stroke();
  }
  for(let i=0;i<2100;i++){a.fillStyle=i%2?'#fff1c01b':'#3b2b3126';a.fillRect(rand()*320,rand()*192,2,1);}
  const map=printed(texture(c));tileMaps.set(base,map);return map;
}
function windowPane(parent,x,y,z,w=.55,h=.64){
  box(parent,w+.14,h+.16,.065,x,y,z,0x64454a);
  box(parent,w,h,.074,x,y,z+.04,lit);
  box(parent,.05,h,.1,x,y,z+.066,0x9e7358);
  box(parent,w,.047,.1,x,y,z+.066,0x9e7358);
  box(parent,w+.21,.067,.16,x,y-h*.55,z+.065,0xf4d3a6);
  glow(parent,x,y,z+.18,h*2.35);
}
function sign(parent,text,x,y,z,w){
  const c=canvas(512,128),a=c.getContext('2d');
  a.fillStyle='#773c53';a.fillRect(0,0,512,128);
  a.strokeStyle='#e1b986';a.lineWidth=5;a.strokeRect(8,8,496,112);
  a.fillStyle='#ffe8bb';a.font='54px SimSun,serif';a.textAlign='center';a.fillText(text,256,85);
  box(parent,w,.52,.1,x,y,z+.04,kraft);
  mesh(parent,new T.PlaneGeometry(w-.05,.47),printed(texture(c)),x,y,z+.101);
}
function house(x,z,w,d,h,roof,at,name){
  const p=hinge(model,x,z,at);
  const side=d*.5,slope=Math.hypot(side+.15,.94);
  box(p,w,h,d,0,h/2,0,0xe4bc90);
  for(let level=.16;level<h;level+=.22)box(p,w,.021,.03,0,level,side+.02,0xba8b72);
  for(const xWall of [-w/2,w/2]) {
    card(p,cut([[-side,0],[side,0],[0,.94]]),0xd39e78,xWall,h,0).rotation.y=Math.PI/2;
  }
  const front=box(p,w+.30,.085,slope,0,h+.47,side/2,tiles(roof));
  const back=box(p,w+.30,.085,slope,0,h+.47,-side/2,tiles(roof));
  front.rotation.x=Math.atan2(.94,side+.15);back.rotation.x=-front.rotation.x;
  box(p,w+.37,.11,.11,0,h+.95,0,0x64434c);
  box(p,.31,.73,.30,-w*.31,h+.79,-d*.19,0xa3685f);
  box(p,.42,.11,.41,-w*.31,h+1.19,-d*.19,0x704b51);
  for(const xWall of [-w*.31,w*.31])windowPane(p,xWall,h*.53,side,w*.22,.61);
  const sideDecor=group(p,w*.5,0,0);sideDecor.rotation.y=Math.PI/2;
  windowPane(sideDecor,0,h*.54,.04,.49,.56);
  box(p,.66,1.04,.11,0,.52,side+.06,0x617158);
  box(p,.85,.10,.38,0,.07,side+.20,0xbe9581);
  box(p,.055,.055,.06,.21,.47,side+.14,0xe8b46e);
  for(const dx of [-w*.47,w*.47])box(p,.087,h,.079,dx,h*.50,side+.048,0xf2d7a7);
  if(name){
    sign(p,name,0,h+.16,side+.10,w*.77);
    const awning=group(p,0,h-.16,side+.37);awning.rotation.x=.24;
    for(let n=0;n<9;n++)box(awning,w*.081,.07,.53,(n-4)*w*.081,0,0,n%2?0xefc79b:0xa95f71);
  }
  return p;
}
const post=house(-6.4,-.42,3.28,2.1,2.03,0x9e5360,5.7,'祝福邮局');
house(-10.2,-3.5,2.2,1.65,1.45,0x557388,.9);
house(-12.5,-.85,2.35,1.9,1.68,0x986251,1.25);
house(-3.0,-4.4,2.1,1.5,1.51,0x697f66,1.4);
house(-7.1,-6.8,2.55,1.8,1.6,0x746e92,1.45);
house(9.15,-4.3,2.3,1.6,1.52,0x5b7782,3.1);
house(12,-2.4,2.5,1.67,1.54,0x9f6969,3.22);
house(13.5,-5.5,2.06,1.45,1.39,0x697b62,3.4);

const leafGeo=cut([[0,0],[.13,.26],[.47,.53],[.77,.56],[.66,.32],[.39,.13]],.021);
const petalGeo=cut([[0,0],[-.15,.18],[-.20,.38],[-.12,.57],[.03,.73],[.16,.58],[.21,.35],[.13,.14]],.023);
const treeGeo=cut([[0,0],[-.68,.11],[-.48,.38],[-.66,.39],[-.39,.68],[-.51,.69],[-.23,.91],[0,1.17],[.26,.89],[.48,.66],[.38,.64],[.66,.36],[.47,.34],[.67,.13]],.046);
function tree(x,z,height,at){
  const p=hinge(model,x,z,at);
  box(p,.12,height*.49,.11,0,height*.22,0,0x84604b);
  for(let i=0;i<2;i++){
    const cross=group(p,0,height*.15,0);cross.rotation.y=i*Math.PI/2+.24;
    cross.scale.set(height*.59,height*.73,height*.60);
    card(cross,treeGeo,i?0x506a57:0x64815f);
    const strip=card(cross,treeGeo,0x8f9c72,0,.042,.047);strip.scale.set(.76,.79,1);
    for(let j=0;j<3;j++){
      const twig=card(cross,leafGeo,0xb7af78,-.29+j*.06,.14+j*.197,.077);
      twig.scale.set(.56,.40,1);twig.rotation.z=-.16;
    }
  }
}
for(let i=0;i<36;i++){
  const x=(rand()-.5)*29,z=-9.75+rand()*3.1;
  if(z>-8&&Math.abs(x+7)<1.6)continue;
  tree(x,z,.8+rand()*2.1,.45+rand()*1.5);
}
for(const [x,z,h] of [[-14,3,2.5],[-13.5,7,2.25],[-9.2,7.4,1.7],[14,5,2.15],[12.9,8,2.4],[2.5,-4,1.8],[7.8,-6.5,1.7],[3.3,8,1.45],[-1.4,-4,1.55]])tree(x,z,h,1.2);
function flower(x,z,s,at){
  const p=hinge(model,x,z,at);
  p.scale.setScalar(s);
  p.rotation.y=(rand()-.5)*2.4;
  bar(p,[0,0,0],[.04,.84,.025],.042,0x557758);
  for(let j=0;j<2;j++){
    const l=card(p,leafGeo,j?0x94a77a:0x6e8e63,0,.13+j*.28,.04);
    l.scale.set(.66,.66,1);if(j===0)l.scale.x=-.66;
  }
  const bloom=group(p,.04,.81,.05);bloom.rotation.x=-.27;
  for(let j=0;j<6;j++){
    const angle=.42+(j-2.5)*.73;
    const petal=card(bloom,petalGeo,j%3===0?0xe4ad9f:0xffebce,0,0,j*.013);
    petal.rotation.z=angle;petal.rotation.x=(j%3-1)*.23;
    petal.scale.set(.61,.67+(j%2)*.12,1);
    const vein=card(petal,petalGeo,0xe6bdb0,0,.03,.025);vein.scale.set(.28,.63,1);
  }
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.083,y=.13+Math.sin(j)*.05,z=.21;
    bar(bloom,[0,0,.08],[x,y,z],.012,0xc9925f);
    box(bloom,.047,.026,.029,x,y,z,0xb56d49).rotation.z=(j-1)*.4;
  }
}
for(let i=0;i<39;i++){
  const x=-14+rand()*18,z=(i%2?4.8:-1.3)+rand()*2;
  flower(x,z,.38+rand()*.55,.65+i*.042);
}
for(let i=0;i<30;i++){
  const side=i%2?1:-1,angle=rand()*Math.PI*.92;
  const x=10.35+Math.cos(angle)*(.7+rand()*3),z=5.5+side*(.5+Math.sin(angle)*2.8);
  flower(x,z,.43+rand()*.56,12.7+i*.039);
}
for(const [x,z,s] of [[-13.7,7.5,1.45],[-10.8,8,1.15],[12.7,9.5,1.25],[14.2,7.7,1.5],[.4,7.4,1.20]])flower(x,z,s,1.7);

function lamp(x,z,at){
  const p=hinge(model,x,z,at);
  box(p,.39,.095,.36,0,.047,0,0xb7937b);
  box(p,.072,1.23,.07,0,.65,0,0x514a50);
  box(p,.26,.055,.28,0,1.37,0,0x594854);
  box(p,.18,.26,.18,0,1.22,0,lit);
  box(p,.25,.054,.25,0,1.07,0,0x714e53);
  glow(p,0,1.22,0,1.30);
}
for(const [x,z,a] of [[-12,4.55,1],[-8.8,3.15,1.5],[-5.2,3.82,2],[-1.2,2.25,2.4],[2.6,4.1,3.4],[8.6,3.34,5],[9.1,6.4,13.4],[12.8,6.1,14],[13.7,1.5,14.3]])lamp(x,z,a);

const bridge=hinge(model,5.96,2.75,2.3);
for(let i=0;i<23;i++){
  const x=(i-11)*.20;
  box(bridge,.195,.099,1.66,x,.15+.35*Math.cos(x*.64),0,i%3?0xbc845e:0xa77257);
}
for(const z of [-.78,.78]){
  for(let i=0;i<9;i++){
    const x=(i-4)*.54,y=.17+.35*Math.cos(x*.64);
    box(bridge,.104,.68,.10,x,y+.30,z,0x754e59);
    if(i<8){
      const y2=.17+.35*Math.cos((x+.54)*.64);
      for(const lift of [.27,.61])bar(bridge,[x,y+lift,z],[x+.54,y2+lift,z],.075,0x99675a);
    }
  }
}
function pennants(x,z,span,at){
  const p=hinge(model,x,z,at);
  for(const end of [-1,1])box(p,.086,2.0,.075,end*span/2,1,0,0x795957);
  const flag=cut([[0,0],[.23,0],[.115,-.32]],.02);
  for(let i=0;i<14;i++){
    const x=span*(i/13-.5),y=1.84+.45*(2*x/span)**2;
    card(p,flag,[0xc26a75,0xe5ac73,0x93a879,0xe4c496][i%4],x-.07,y,.046).rotation.z=(i-7)*.038;
    if(i<13){
      const x2=x+span/13,y2=1.84+.45*(2*x2/span)**2;
      bar(p,[x,y,0],[x2,y2,0],.024,0xc29070);
    }
  }
}
pennants(-6.3,1.27,3.6,6.2);

// Printed parterre on a stack of die-cut cardstock. The cake shares its centre.
const gardenX=10.35,gardenZ=1.18;
const terrace=hinge(model,gardenX,gardenZ,12.05,.045);
const tileArt=canvas(768);
const tileInk=tileArt.getContext('2d');
tileInk.fillStyle='#eed8ae';tileInk.fillRect(0,0,768,768);
for(let y=0;y<768;y+=48)for(let x=0;x<768;x+=48){
  const hue=pick(['#e1c5a1','#e7cca5','#d6b995','#f3deba','#e9d2ae']);
  tileInk.fillStyle=hue;tileInk.fillRect(x+1,y+1,46,46);
  if((x+y)%96===0){
    tileInk.fillStyle='#a4777055';tileInk.beginPath();
    tileInk.moveTo(x+24,y+12);tileInk.lineTo(x+36,y+24);tileInk.lineTo(x+24,y+36);tileInk.lineTo(x+12,y+24);tileInk.fill();
  }
}
for(let n=0;n<3700;n++){
  tileInk.fillStyle=n%2?'#80543e21':'#fff4d133';
  tileInk.fillRect(rand()*768,rand()*768,1+rand()*4,1);
}
for(const [radius,width,tone] of [[333,12,'#966c6666'],[308,4,'#f7e7c8'],[176,6,'#a77e7066'],[160,3,'#fff1ce']]){
  tileInk.beginPath();tileInk.arc(384,384,radius,0,Math.PI*2);
  tileInk.strokeStyle=tone;tileInk.lineWidth=width;tileInk.stroke();
}
const terraceMat=printed(texture(tileArt));
for(const [radius,y,color] of [[2.78,.035,0xa68670],[2.70,.095,0xc2a18b],[2.60,.151,0xe1c4a0]]){
  mesh(terrace,new T.CylinderGeometry(radius,radius,.07,48),paper(color),0,y,0);
}
const tilesTop=mesh(terrace,new T.CircleGeometry(2.58,64),terraceMat,0,.191,0);
tilesTop.rotation.x=-Math.PI/2;

const hedgeGeo=cut([[-.53,0],[-.54,.15],[-.41,.33],[-.26,.38],[-.16,.51],[.08,.54],[.24,.48],[.43,.35],[.51,.18],[.50,0]],.043);
const rosetteGeo=cut(Array.from({length:24},(_,i)=>{
  const a=i*Math.PI/12,r=i%2?.074:.117;
  return [Math.cos(a)*r,Math.sin(a)*r];
}),.026);
const pebbleGeo=cut([[-.41,0],[-.35,.12],[-.20,.21],[.04,.26],[.32,.18],[.52,0]],.042);
function cluster(x,z,s,at,angle=0,rose=false){
  const p=hinge(model,x,z,at);
  p.rotation.y=angle;p.scale.setScalar(s);
  const greens=rose?[0x537c61,0x76936a,0x9ba173]:[0x537760,0x819565,0xb5a677];
  for(let j=0;j<3;j++){
    const shape=card(p,hedgeGeo,greens[j],(j-1)*.19,0,j*.09);
    shape.scale.set(1.24-j*.20,1.09-j*.12,1);
  }
  for(let j=0;j<5;j++){
    const foliage=card(p,leafGeo,greens[(j+1)%3],-.45+j*.19,.15+(1-Math.abs(j-2)*.4)*.08,.30);
    foliage.scale.set(.25,.34,1);foliage.rotation.z=(j-2)*.35;
    const bloom=card(p,rosetteGeo,rose?pick([0xeab4a5,0xc5838e,0xf3d5ae]):pick([0xe4a879,0xd79571,0xe9c290]),-.36+j*.18,.29+Math.sin(j*1.4)*.1,.33);
    bloom.rotation.z=rand()*3;
  }
  return p;
}
for(let i=0;i<36;i++){
  const x=-14.6+(i%12)*1.51+rand()*.39;
  const row=Math.floor(i/12),z=[-2.0,5.4,7.22][row]+rand()*.75;
  if(row===0&&x>-8.3&&x<-4.6)continue;
  cluster(x,z,.54+rand()*.65,1.22+(x+14.6)*.23+row*.13,(rand()-.5)*1.8,rand()>.63);
  if(i%3===0){
    const stone=hinge(model,x+.30,z+.54,1.26+(x+14.6)*.24);
    card(stone,pebbleGeo,0xb39784);
    const facets=card(stone,pebbleGeo,0xd2b59b,.03,.025,.05);facets.scale.set(.72,.84,1);
  }
}
for(let i=0;i<15;i++){
  const a=.34+i*.31,x=gardenX+Math.cos(a)*3.22,z=gardenZ+Math.sin(a)*3.22;
  if(z>3.8 && x<10.8)continue;
  cluster(x,z,.70+rand()*.28,12.5+i*.076,-a+.9,true);
}
function balustrade(x,z,length,angle,at){
  const p=hinge(model,x,z,at);p.rotation.y=angle;
  for(const [y,h] of [[.07,.12],[.54,.07],[.60,.049]])box(p,length,h,.19,0,y,0,0xe7ccaa);
  for(let i=0;i<=9;i++){
    const x=(i/9-.5)*(length-.13);
    box(p,.095,.43,.10,x,.292,0,0xd0ad90);
    box(p,.127,.08,.13,x,.19,0,0xf0d6af);
    box(p,.117,.05,.12,x,.43,0,0xe6c8a7);
  }
}
balustrade(10.45,-1.81,4.1,.01,12.65);
balustrade(13.55,1.08,3.9,Math.PI/2,13.0);
balustrade(11.98,4.16,1.86,-.26,13.3);

function gardenArch(x,z,at){
  const p=hinge(model,x,z,at);
  const xLeft=-1.13,xRight=1.13,y=1.57,r=1.13;
  for(const dx of [xLeft,xRight]){
    box(p,.30,.12,.30,dx,.078,0,0xe1c29f);
    box(p,.115,1.51,.118,dx,.79,0,0xc5a881);
    box(p,.18,.115,.15,dx,1.55,0,0xffe4b3);
  }
  for(let i=0;i<19;i++){
    const a=i*Math.PI/19,b=(i+1)*Math.PI/19;
    const point=(th,rr)=>[Math.cos(th)*rr,y+Math.sin(th)*rr,0];
    bar(p,point(a,r),point(b,r),.083,0xf2d3a1);
    bar(p,point(a,r-.14),point(b,r-.14),.044,0xc5a481);
    bar(p,point(a,r),point(a,r-.14),.032,0xd7b78c);
    if(i%2===0){
      const [px,py]=point(a,r);
      const greenery=card(p,leafGeo,0x7f976b,px,py,.11);greenery.scale.set(.32,.33,1);
      greenery.rotation.z=a;
      card(p,rosetteGeo,i%3===0?0xe8b0a4:0xecc795,px,py,.14);
    }
  }
  for(const direction of [-1,1])for(let i=0;i<5;i++){
    const green=card(p,leafGeo,i%2?0xa4a875:0x78906b,direction*1.14,.27+i*.26,.067);
    green.rotation.z=direction*.58;green.scale.set(.33,.42,1);
    card(p,rosetteGeo,0xd59aa0,direction*(1.02+.11*(i%2)),.39+i*.28,.11);
  }
  return p;
}
gardenArch(10.27,-1.34,13.12);
function topiary(x,z,at){
  const p=hinge(model,x,z,at);
  mesh(p,new T.CylinderGeometry(.24,.16,.33,10),paper(0xbd8c78),0,.165,0);
  mesh(p,new T.CylinderGeometry(.27,.27,.06,10),paper(0xe6bea0),0,.33,0);
  box(p,.066,.63,.064,0,.58,0,0x936b51);
  for(let j=0;j<3;j++){
    const trimming=group(p,0,.62,0);trimming.rotation.y=j*Math.PI/3;
    card(trimming,hedgeGeo,j%2?0x81976f:0x65906e).scale.set(.70,1.40,1);
    for(let i=0;i<3;i++){
      const leaf=card(trimming,leafGeo,0xa6ac73,-.22+i*.12,.13+i*.07,.048);
      leaf.scale.set(.24,.31,.85);leaf.rotation.z=i*.22;
    }
  }
}
for(const [x,z,a] of [[7.79,.02,12.9],[12.82,-.43,13.1],[7.81,3.70,13.2],[13.29,3.75,13.4]])topiary(x,z,a);
function bench(x,z,at,angle){
  const p=hinge(model,x,z,at);p.rotation.y=angle;
  for(const dx of [-.39,.39]){
    box(p,.065,.33,.31,dx,.18,0,0x775659);
    box(p,.045,.49,.05,dx,.43,-.15,0x775659);
  }
  for(let i=0;i<3;i++){
    box(p,.98,.047,.083,0,.34,-.096+i*.10,0xb98670);
    box(p,.98,.083,.046,0,.46+i*.086,-.17,0xd5a687);
  }
}
bench(8.16,-.92,13.22,.68);bench(12.55,2.55,13.31,-.53);
const service=hinge(model,12.12,.37,13.45);
mesh(service,new T.CylinderGeometry(.57,.54,.07,24),paper(0xf3dec0),0,.62,0);
mesh(service,new T.CylinderGeometry(.20,.25,.071,12),paper(0xc7a68d),0,.08,0);
box(service,.10,.51,.12,0,.30,0,0xcaab93);
for(const [x,z] of [[-.22,.15],[.21,.13],[-.24,-.19]]){
  mesh(service,new T.CylinderGeometry(.105,.09,.023,16),paper(0xe5c49f),x,.666,z);
  mesh(service,new T.CylinderGeometry(.065,.044,.106,12),paper(0xf4d9b8),x,.718,z);
  mesh(service,new T.CircleGeometry(.051,16),paper(0x9d635c),x,.772,z).rotation.x=-Math.PI/2;
}
const urn=hinge(model,7.96,1.14,13.5);
mesh(urn,new T.CylinderGeometry(.18,.20,.055,12),paper(0xc4a38c),0,.025,0);
mesh(urn,new T.CylinderGeometry(.15,.095,.33,12),paper(0xdfbd9d),0,.20,0);
mesh(urn,new T.CylinderGeometry(.29,.16,.16,16),paper(0xeacba7),0,.43,0);
for(let i=0;i<7;i++){
  const angle=i*2.4,x=Math.sin(angle)*.25,z=Math.cos(angle)*.21;
  const stem=group(urn,x,.5,z);stem.rotation.z=(i-3)*.23;
  box(stem,.025,.36,.028,0,.16,0,0x7d9868);
  card(stem,rosetteGeo,i%3?0xe7b6a1:0xf3d4a8,0,.39,0);
}

function hingedPath(){
  const tread=canvas(256,128),paint=tread.getContext('2d');
  paint.fillStyle='#dfbf96';paint.fillRect(0,0,256,128);
  for(let y=6;y<128;y+=28)for(let x=(y%56?4:21);x<256;x+=47){
    paint.fillStyle=pick(['#efcfaa','#e2ba95','#d8ae87','#efd4af']);
    paint.fillRect(x,y,42,23);
  }
  const treadMat=printed(texture(tread));
  for(let i=0;i<16;i++){
    const x=-10.55+i*.93,z=x<-6.3?mix(4.05,2.12,clamp((x+10.55)/4.25)):2.34;
    const at=i<5?1.88+i*.57:11.52+(i-5)*.225;
    const p=hinge(model,x,z-.37,at,.036); p.userData.tread=true;
    box(p,.81,.038,.80,0,.06,.41,0xbe9678);
    const face=mesh(p,new T.PlaneGeometry(.80,.79),treadMat,0,.081,.412);
    face.rotation.x=-Math.PI/2;
  }
}
hingedPath();

const plaza=hinge(model,10.35,1.18,12.5,.24);
const plateGeo=new T.CylinderGeometry(1.34,1.40,.14,48);
mesh(plaza,plateGeo,paper(0xf0d0aa),0,.09,0);
const cakeBody=group(plaza,0,.13,0);
const scallop=cut([[-.132,0],[-.13,-.15],[-.075,-.22],[.03,-.23],[.111,-.173],[.133,0]],.025);
for(const [radius,height,base,shade] of [[1.11,.44,0,0xbc6b79],[.85,.42,.43,0xd38f94],[.59,.36,.83,0xe8b0a2]]){
  mesh(cakeBody,new T.CylinderGeometry(radius,radius,height,36),paper(shade),0,base+height/2,0);
  mesh(cakeBody,new T.CylinderGeometry(radius+.025,radius+.025,.067,36),paper(palette.cream),0,base+height,0);
  mesh(cakeBody,new T.CylinderGeometry(radius+.012,radius+.012,.055,36),paper(0xf2beaa),0,base+.12,0);
  const count=Math.ceil(radius*24);
  for(let i=0;i<count;i++){
    const angle=i/count*Math.PI*2;
    const p=group(cakeBody,Math.sin(angle)*radius,base+height,.009+Math.cos(angle)*radius);
    p.rotation.y=angle;
    const frosting=card(p,scallop,palette.cream);frosting.scale.set(.95,.72,1);
    if(i%3===0){
      const starlet=mesh(p,new T.IcosahedronGeometry(.053,0),paper(0xad5669),0,-.285,.025);
      starlet.scale.set(1,.7,.46);
    }
  }
}
const flameGeo=cut([[0,0],[-.066,.052],[-.063,.114],[.012,.233],[.039,.144],[.081,.073],[.055,.02]],.022);
const candleFlames=[];
for(const [x,z,i] of [[-.31,.08,0],[0,-.13,1],[.31,.07,2]]){
  const p=group(cakeBody,x,1.19,z);
  mesh(p,new T.CylinderGeometry(.044,.047,.35+i%2*.08,12),paper(0xd98186),0,.18+i%2*.04,0);
  for(let j=0;j<3;j++)mesh(p,new T.CylinderGeometry(.047,.047,.025,12),paper(0xfce3b7),0,.08+j*.078,0);
  box(p,.021,.067,.02,0,.39+i%2*.08,0,0x61444b);
  const flame=group(p,0,.425+i%2*.08,0);
  mesh(flame,flameGeo,[lit,kraft]);
  glow(flame,0,.09,.025,.86);
  candleFlames.push(flame);
}
const candleLight=new T.PointLight(0xffa85e,7.0,4.9,2);
candleLight.position.set(10.35,2.16,1.73);scene.add(candleLight);
const laneLight=new T.PointLight(0xffb67a,5.4,5,2);
laneLight.position.set(-6.3,1.2,1.0);scene.add(laneLight);
const ribbonGeo=cut([[0,0],[.12,.15],[.36,.23],[.44,.12],[.36,-.08],[.22,-.11]],.032);
const ribbon=group(cakeBody,0,.23,1.115);
card(ribbon,ribbonGeo,0x91415c);
card(ribbon,ribbonGeo,0xa75065).scale.x=-1;
box(ribbon,.14,.17,.052,0,0,.055,0xc87685);
for(const [x,z,w,h,color] of [[8.5,.1,.40,.37,0xb9787e],[11.83,1.82,.56,.45,0xa987a5],[12.35,1.96,.38,.28,0x849471],[9.4,2.24,.34,.27,0xe4b77a],[-5.15,1.22,.32,.31,0xb86f79]]){
  const gift=hinge(model,x,z,x>0?13.2:6.4);gift.rotation.y=x*.43;
  box(gift,w,h,w,0,h/2,0,color);
  box(gift,w+.04,.065,w+.04,0,h,0,color);
  box(gift,w*.22,h+.01,w+.06,0,h/2,0,0xf1cd9b);
  box(gift,w+.06,.014,w*.22,0,h+.041,0,0xf1cd9b);
  card(gift,ribbonGeo,0xdba77c,0,h+.03,0).scale.set(.34,.36,.7);
  card(gift,ribbonGeo,0xe9bf93,0,h+.03,0).scale.set(-.34,.36,.7);
}
const mailbox=hinge(model,-4.55,1.46,6.0);
box(mailbox,.09,.80,.084,0,.40,0,0x71544f);
box(mailbox,.53,.45,.40,0,.98,0,0xa05963);
box(mailbox,.60,.08,.45,0,1.22,0,0x774652);
box(mailbox,.28,.035,.019,0,1.06,.208,0x512f3e);
box(mailbox,.31,.035,.027,0,1.11,.216,0xf1cda2);

function envelope(parent,w,color=0xffe2b2){
  const p=group(parent);
  box(p,w,w*.60,.035,0,0,0,color);
  const flap=cut([[-w*.50,0],[0,-w*.39],[w*.50,0]],.020);
  card(p,flap,0xe7b99a,0,w*.29,.024);
  mesh(p,new T.CylinderGeometry(w*.084,w*.084,.027,12),paper(0x9b4561),0,-w*.086,.06).rotation.x=Math.PI/2;
  return p;
}
const birdShape=cut([[-.36,.08],[-.27,.25],[-.12,.36],[.08,.37],[.20,.51],[.34,.49],[.40,.35],[.53,.30],[.38,.24],[.30,.08],[.04,-.04],[-.17,0],[-.44,-.04]],.036);
const wingShape=cut([[-.22,0],[-.05,.18],[.20,.27],[.24,.08],[.15,-.08],[-.06,-.10]],.025);
const birds=Array.from({length:3},(_,i)=>{
  const p=group(model);
  card(p,birdShape,[0x8da2a1,0xb998a1,0xd1af83][i]);
  const wing=card(p,wingShape,0xead5b9,-.05,.1,.056);
  box(p,.058,.05,.038,.291,.409,.044,0x423846);
  box(p,.24,.042,.12,.27,.49,0,0x7e435c);
  box(p,.15,.114,.09,.27,.55,0,0x9f576d);
  const letter=envelope(p,.29);letter.position.set(.47,.22,.025);letter.rotation.z=-.21;
  return {p,wing};
});
const starGeo=cut(Array.from({length:10},(_,i)=>{
  const angle=Math.PI/2+i*Math.PI/5,r=i%2?.40:1;
  return [Math.cos(angle)*r,Math.sin(angle)*r];
}),.10);
const stars=Array.from({length:48},(_,i)=>{
  const p=card(model,starGeo,i%3?0xffdb90:0xf0b39d);
  const x=(rand()-.5)*28,z=(rand()-.5)*18;
  const s=.041+rand()*.13;
  p.scale.setScalar(s);
  return {p,x,z,s,y:.85+rand()*4.9};
});
const letters=Array.from({length:7},(_,i)=>{
  const p=i%2?envelope(model,.35+i*.032):card(model,starGeo,0xe9bd70);
  if(i%2===0)p.scale.setScalar(.135);
  return p;
});
const smokeGeo=cut([[0,0],[-.14,.04],[-.17,.18],[-.07,.29],[.10,.30],[.19,.23],[.17,.12],[.13,.03]],.018);
const wisps=Array.from({length:5},()=>card(model,smokeGeo,0xc8b9c5));

function portraitCut(img){
  const c=canvas(660,905),p=c.getContext('2d');
  const outline=new Path2D('M92 686 C125 630 121 515 131 442 C132 324 167 224 242 157 C314 96 416 83 474 110 C533 98 603 149 643 242 C696 353 716 480 717 608 C718 669 704 748 676 795 C697 835 696 891 681 923 C593 977 456 1010 333 1004 C237 1000 165 978 112 940 C109 883 120 835 145 793 C105 789 76 775 61 746 C104 748 121 727 129 699 Z');
  p.translate(0,-106);
  p.scale(.925,1);
  p.clip(outline);
  p.drawImage(img,0,0,1448,1086);
  return c;
}
function coverArt(cutout){
  const c=document.querySelector('#coverPaper'),p=c.getContext('2d');
  p.clearRect(0,0,560,440);
  const grad=p.createRadialGradient(290,213,24,290,213,210);
  grad.addColorStop(0,'#eebc8c72');grad.addColorStop(.68,'#c3896b23');grad.addColorStop(1,'#e8a77b00');
  p.fillStyle=grad;p.fillRect(0,0,560,440);
  p.strokeStyle='#dfac786e';p.lineWidth=1;
  p.beginPath();p.ellipse(284,228,167,175,-.04,0,Math.PI*2);p.stroke();
  p.beginPath();p.ellipse(284,228,173,181,-.04,0,Math.PI*2);p.stroke();
  function bloom(x,y,angle,s){
    p.save();p.translate(x,y);p.rotate(angle);p.scale(s,s);
    p.strokeStyle='#9eab7e';p.lineWidth=3;p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(12,-62,0,-112);p.stroke();
    for(const [h,dir] of [[-28,1],[-59,-1]]){
      p.save();p.translate(0,h);p.scale(dir,1);
      p.fillStyle='#9fa97a';p.fill(new Path2D('M0 0 Q10 -25 35 -27 Q30 -6 0 0'));
      p.strokeStyle='#c6bf95';p.lineWidth=1;p.stroke(new Path2D('M0 0 Q15 -12 30 -24'));p.restore();
    }
    p.translate(0,-111);
    for(let j=0;j<6;j++){
      p.save();p.rotate(j*1.047+.22);
      const tint=p.createLinearGradient(0,0,0,-44);
      tint.addColorStop(0,'#ca8f87');tint.addColorStop(.42,'#f1ceaf');tint.addColorStop(1,'#fff0d2');
      p.fillStyle=tint;p.strokeStyle='#d6a889';p.lineWidth=.8;
      const petal=new Path2D('M0 0 C-22 -13 -13 -41 0 -48 C20 -37 19 -12 0 0');
      p.fill(petal);p.stroke(petal);
      p.strokeStyle='#bf89826b';p.stroke(new Path2D('M0 -4 Q-4 -24 1 -42'));p.restore();
    }
    for(let j=0;j<5;j++){
      const x=(j-2)*7,y=-14+Math.abs(j-2)*4;
      p.strokeStyle='#b9794f';p.lineWidth=1.4;p.beginPath();p.moveTo(0,5);p.lineTo(x,y);p.stroke();
      p.fillStyle='#c28451';p.beginPath();p.ellipse(x,y,3.5,2.1,.3,0,Math.PI*2);p.fill();
    }
    p.restore();
  }
  for(const args of [[135,373,-.46,1.15],[114,359,-.90,.85],[420,382,.51,1.32],[457,354,.91,.82],[165,369,-.32,.70],[397,362,.31,.82]]) bloom(...args);
  p.save();p.shadowColor='#291b29a0';p.shadowBlur=21;p.shadowOffsetY=9;p.drawImage(cutout,150,48,264,362);p.restore();
  p.save();p.translate(283,347);p.rotate(-.13);
  p.shadowColor='#4c2635a0';p.shadowBlur=14;p.shadowOffsetY=7;
  p.fillStyle='#f8dcb0';p.fillRect(-92,-47,184,94);
  p.shadowBlur=0;p.shadowOffsetY=0;
  p.strokeStyle='#b48469';p.lineWidth=1.7;p.strokeRect(-92,-47,184,94);
  p.fillStyle='#eac69b';p.fill(new Path2D('M-92 -47 L0 15 L92 -47Z'));
  p.stroke(new Path2D('M-92 -47 L0 15 L92 -47 M-92 47 L-26 4 M92 47 L26 4'));
  p.fillStyle='#984b62';p.beginPath();p.arc(0,10,14,0,Math.PI*2);p.fill();
  p.strokeStyle='#f3be9c';p.stroke(new Path2D('M-5 14Q4 4 5 1 M-5 6Q-2 10 0 10 M3 7Q6 5 9 6'));p.restore();
  for(const [x,y] of [[139,124],[432,119],[104,178],[462,209],[180,66],[410,68],[83,280],[486,277]]){
    p.strokeStyle='#edcd9c';p.lineWidth=1;p.beginPath();p.moveTo(x-4,y);p.lineTo(x+4,y);p.moveTo(x,y-5);p.lineTo(x,y+5);p.stroke();
  }
  c.hidden=false;document.querySelector('#portrait').style.opacity='0';
}
function makeHero(cutout){
  const root=group(model);
  const body=group(root);
  // The original watercolour ends at the sweater hem.


  const map=texture(cutout);
  const width=1.66,height=width*905/660;
  const silhouette=new T.PlaneGeometry(width,height);
  for(const z of [.005,.047]){
    const print=new T.MeshStandardMaterial({map,alphaTest:.56,side:T.DoubleSide,roughness:1});
    mesh(body,silhouette,print,0,height/2-.012,z);
  }
  const letter=envelope(body,.46);letter.position.set(.30,.34,.14);letter.rotation.z=.14;
  return {root,body,letter};
}

let hero=null,renderer=null,ready=false;
const shot = [
  {t:0,p:[.5,31,26],a:[4,0,0]},
  {t:1.5,p:[.0,30,25],a:[2,0,0]},
  {t:3.1,p:[-6.7,6.8,11.8],a:[-7.4,.78,1.82]},
  {t:6.1,p:[-4.3,6.1,11.4],a:[-7.5,1.04,1.6]},
  {t:8.1,p:[-2.7,5.4,8.1],a:[-6.1,1.18,1]},
  {t:11.8,p:[-2.0,5.3,7.8],a:[-5.77,1.25,.75]},
  {t:13.9,p:[7.8,8.4,10.4],a:[5.2,.72,1.92]},
  {t:15.8,p:[12.9,6.6,10.8],a:[10.4,.93,1.10]},
  {t:20.6,p:[12.55,5.9,9.4],a:[10.35,1.15,1.05]},
  {t:23.5,p:[11.6,15,16.3],a:[2.1,.52,.6]},
  {t:27,p:[4.4,32.5,28.8],a:[0,1,0]}
];
function shoot(t){
  let index=shot.findIndex(s=>s.t>=t);
  if(index<1)index=1;
  const a=shot[index-1],b=shot[index];
  const k=smooth((t-a.t)/(b.t-a.t));
  camera.position.set(...a.p.map((v,i)=>mix(v,b.p[i],k)));
  const target=new T.Vector3(...a.a.map((v,i)=>mix(v,b.a[i],k)));
  const mobile=viewport.clientWidth<600;
  camera.fov=mobile?43:34;
  if(t>24)camera.fov+=mix(0,mobile?20:14,smooth((t-24)/3));
  camera.updateProjectionMatrix();camera.lookAt(target);
}
const pos=new T.Vector3();
const color=new T.Color();
let priorW=0,priorH=0;
let bookAtRest=false;
function play(t){
  if(!ready)return false;
  if(viewport.hidden){viewport.hidden=false;document.querySelector('#film').hidden=true;}
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return true;
  if(t>=40 && bookAtRest && w===priorW && h===priorH){
    celebrate(reduceMotion?12.65+(t-35)*.26:t-35);
    return true;
  }
  bookAtRest=t>=40;
  if(w!==priorW||h!==priorH){
    renderer.setSize(w,h,false);camera.aspect=w/h;priorW=w;priorH=h;
  }
  const night=smooth((t-19.5)/4.2);
  scene.background=color.copy(day).lerp(dusk,night);
  scene.fog.color.copy(scene.background);
  ambient.color.set(0xffe0bf).lerp(new T.Color(0xc8aecb),night);
  ambient.intensity=mix(1.72,1.03,night);
  key.intensity=mix(1.9,.56,night);
  rim.intensity=mix(.39,.95,night);
  lit.emissiveIntensity=mix(.39,1.34,night);
  cover.rotation.z=Math.PI*smooth((t-.13)/1.28);
  cover.visible=t<1.73;
  for(const {root,at} of bindings){
    const u=clamp((t-at)/1.06);
    const spring=Math.sin(u*Math.PI*4)*.20*(1-u);
    root.rotation.x=reduceMotion?0:root.userData.tread?
      (1-smooth(u))*Math.PI*.34-spring*.68:
      (1-smooth(u))*-Math.PI*.49-spring;
    root.visible=at<=t || (reduceMotion&&t>1);
  }
  shoot(reduceMotion?(t<7?5.1:t<13.5?9:t<21?17:27):t);
  if(hero){
    const stroll=smooth((t-1.75)/5.2),cross=smooth((t-11.7)/4.22);
    const x=mix(-10.2,-6.1,stroll)+cross*15.0;
    const z=mix(3.9,1.71,stroll)+Math.sin(cross*Math.PI)*1.43;
    const travelling=(stroll>0&&stroll<1)||(cross>0&&cross<1);
    hero.root.position.set(x,.095+(travelling&&!reduceMotion?Math.abs(Math.sin(t*10))*.047:0),z);
    hero.root.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z);
    hero.body.rotation.z=travelling&&!reduceMotion?Math.sin(t*10)*.048:0;
    hero.letter.rotation.x=-.53*smooth((t-9.0)/1.1);
    hero.letter.visible=t<15.6;
    hero.root.visible=t>=1.68;
  }
  for(const [i,{p,wing}] of birds.entries()){
    const u=clamp((t-7.35-i*.38)/3.75);
    p.visible=u>0&&u<1;
    p.position.set(mix(2.7,-7.8,u),2.5+Math.sin(u*Math.PI)*1.65+i*.42,1.42-i*.57);
    p.rotation.y=Math.PI+i*.13;wing.rotation.x=reduceMotion?0:Math.sin(t*14+i)*.9;
  }
  for(const [i,p] of letters.entries()){
    const u=clamp((t-9.25-i*.16)/3.0);
    p.visible=u>0&&u<1;
    p.position.set(-6.1+(i-3)*u*.72,1.16+u*(2.7+i%2*.73),1.92+.23*i*u);
    p.rotation.set(.16,i*.48+t*.37,.24*Math.sin(t*3+i));
  }
  const fire=t>=12.5&&t<21;
  candleLight.intensity=fire?5.4+Math.sin(t*17)*.68:0;
  laneLight.intensity=4+night*5;
  for(const [i,p] of candleFlames.entries()){
    p.visible=fire;
    p.scale.y=1+Math.sin(t*20+i)*.16;
  }
  for(const [i,p] of wisps.entries()){
    const s=clamp((t-19.25-i*.13)/1.8);
    p.visible=false;
    p.position.set(10.27+Math.sin(s*4+i)*.11,1.78+s*.61,1.22+i*.09);
    p.scale.setScalar(.36+Math.sin(s*Math.PI)*.31);
  }
  for(const [i,{p,x,z,s,y}] of stars.entries()){
    const u=smooth((t-20.15-i*.036)/2.1);
    p.visible=u>0;
    p.position.set(x,.44+y*u,z);
    p.rotation.set(0,.65+Math.sin(t+i)*.24,.12*Math.sin(t+i));
    p.scale.setScalar(s*(.78+Math.sin(t*2.1+i)*.20));
  }
  for(const sprite of glows){
    sprite.material.opacity=mix(.16,.52,night);
    sprite.getWorldPosition(pos);
    if(pos.y<.32)sprite.material.opacity*=.25;
  }
  theatre(Math.min(t,35));
  curtainCall(t);
  updateBatches();
  renderer.render(scene,camera);
  return true;
}


// Share draw calls between repeated cardstock pieces, while retaining each hinge's transform.
const hiddenMatrix=new T.Matrix4().makeTranslation(0,-100,0);
const batches=[];
function batchPaper(){
  const buckets=new Map();
  model.updateMatrixWorld(true);
  model.traverse(object=>{
    if(!object.isMesh || object.matrixWorld.determinant()<0)return;
    const materials=Array.isArray(object.material)?object.material:[object.material];
    const key=object.geometry.id+':'+materials.map(mat=>mat.id).join(',');
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(object);
  });
  for(const sources of buckets.values()){
    if(sources.length<4)continue;
    const first=sources[0];
    const batch=new T.InstancedMesh(first.geometry,first.material,sources.length);
    batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;
    batch.frustumCulled=false;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(batch);
    for(const obj of sources)obj.layers.disable(0);
    batches.push({batch,sources});
  }
}
function updateBatches(){
  model.updateMatrixWorld(true);
  for(const {batch,sources} of batches){
    let index=0;
    for(const obj of sources){
      let node=obj;
      while(node&&node.visible)node=node.parent;
      batch.setMatrixAt(index++,node?hiddenMatrix:obj.matrixWorld);
    }
    batch.instanceMatrix.needsUpdate=true;
  }
}



// Each spread has its own set, paper palette, and reveal.
const beforeTheatres=new Set(model.children);
const gardenBindings=new Map(bindings.filter(({root,at})=>root.position.x>7.60&&root.position.z>-2.2&&root.position.z<4.8&&at>=12.05).map(({root,at})=>[root,at]));
const theatreLook=[
  {sky:0xdbb7a0,table:0x896f66,fill:0xffe5c1,key:0xffd2a4,energy:1.9},
  {sky:0x8d5c60,table:0x593845,fill:0xffdcc5,key:0xffc391,energy:2.05},
  {sky:0xd4ae8a,table:0x986e5a,fill:0xffedcc,key:0xffcb9b,energy:1.96},
  {sky:0x292942,table:0x42384e,fill:0xb2b8ec,key:0xffd3a0,energy:.72}
];
const acts=theatreLook.map(()=>group(model));
const stageFolds=[];
function reveal(parent,x,y,z,delay,span=.85,axis='x'){
  const root=group(parent,x,y,z);
  stageFolds.push({root,delay,span,axis});
  return root;
}
function chipFloor(parent,w,d,hue,trim){
  box(parent,w+.28,.14,d+.24,0,-.12,0,trim);
  box(parent,w,.066,d,0,-.032,0,hue);
  for(const sign of [-1,1]){
    box(parent,w-.28,.013,.033,0,.004,sign*(d/2-.18),trim);
    box(parent,.033,.013,d-.30,sign*(w/2-.18),.004,0,trim);
  }
}
const cloudGeo=cut([[-1,0],[-.99,.18],[-.82,.39],[-.49,.42],[-.32,.68],[-.11,.77],[.13,.72],[.35,.46],[.61,.45],[.85,.27],[1,0]],.043);
function plaque(parent,label,x,y,z,w,h,back,front){
  const image=canvas(768,192),pen=image.getContext('2d');
  pen.fillStyle='#'+back.toString(16).padStart(6,'0');pen.fillRect(0,0,768,192);
  pen.strokeStyle='#e7be88';pen.lineWidth=3;pen.strokeRect(11,11,746,170);
  pen.font='76px SimSun,serif';pen.textAlign='center';
  pen.fillStyle='#'+front.toString(16).padStart(6,'0');pen.fillText(label,384,122);
  const board=printed(texture(image));
  box(parent,w,h,.06,x,y,z,back);
  mesh(parent,new T.PlaneGeometry(w-.04,h-.04),board,x,y,z+.033);
}
function archRail(parent,cx,cy,z,r,width,color,steps=22){
  for(let i=0;i<steps;i++){
    const a=i/steps*Math.PI,b=(i+1)/steps*Math.PI;
    bar(parent,[cx+r*Math.cos(a),cy+r*Math.sin(a),z],[cx+r*Math.cos(b),cy+r*Math.sin(b),z],width,color);
  }
}
function lilyLane(){
  const set=acts[0];
  set.position.set(10.35,.06,0);
  const walkway=group(set);
  const tiles=new T.CylinderGeometry(1,1,.063,8);
  for(let i=0;i<18;i++){
    const x=-.45+.60*Math.sin(i*.30),z=10.05-i*.372;
    const slab=reveal(walkway,x,.05,z,.2+i*.19,.67);
    const tile=mesh(slab,tiles,paper(i%3?0xedd1a0:0xe4bd91));tile.scale.set(.59,1,.30);
    for(const side of [-1,1]){
      const branch=reveal(set,x+side*(1.04+rand()*.48),.045,z+.06,i*.20+.06,.8);
      branch.rotation.y=side*.32+(rand()-.5)*.73;
      const height=.63+rand()*.60;
      branch.scale.setScalar(height);
      for(const [dx,h] of [[-.26,.91],[0,1.34],[.24,1.07]]){
        bar(branch,[0,0,0],[dx,h-.29,.08],.034,0x608065);
        for(let j=0;j<6;j++){
          const p=card(branch,petalGeo,j%3?0xfce9c9:0xe6b3ab,dx,h-.30,.07+j*.014);
          p.rotation.z=(j-2.5)*.71;p.scale.set(.54,.53,1);
          const vein=card(p,petalGeo,0xe3b6a3,0,.035,.025);vein.scale.set(.21,.68,1);
        }
        for(let j=0;j<3;j++){
          bar(branch,[dx,h-.30,.14],[dx+(j-1)*.082,h-.105,.24],.015,0xbe8b53);
          box(branch,.032,.023,.024,dx+(j-1)*.082,h-.103,.25,0xa86d46);
        }
      }
      for(let j=0;j<5;j++){
        const leaf=card(branch,leafGeo,j%2?0x95a675:0x668665,(j-2)*.105,.10+j%3*.15,.12);
        leaf.rotation.z=(j-2)*.51;leaf.scale.set(.48,.52,1);
        if(j%2===0)card(branch,rosetteGeo,0xe5b298,(j-2)*.17,.17,.14).scale.setScalar(.56);
      }
    }
  }
  const petals=Array.from({length:17},(_,i)=>{
    const p=card(set,petalGeo,i%3?0xf6d5b5:0xda9c98);p.scale.setScalar(.115+rand()*.11);
    return p;
  });
  return petals;
}
const lilyPetals=lilyLane();

function buildPostalStage(){
  const set=acts[1];
  chipFloor(set,12.3,9,0xb98675,0xf0ca9d);
  for(let i=0;i<12;i++)for(let j=0;j<7;j++){
    const x=(i-5.5)*.96,z=(j-3)*.98;
    box(set,.915,.014,.93,x,.015,z,pick([0xc28b7b,0xdcac88,0xd6a185,0xe2b38e]));
  }
  for(const [x,w,h,color] of [[-4.54,2.25,3.15,0x834655],[-2.12,2.82,4.06,0xb16966],[.76,3.09,4.88,0x995261],[3.75,2.65,3.67,0xd09176]]){
    const frontage=reveal(set,x,0,-2.63,.14+(x+5)*.071,.75);
    box(frontage,w,h,.78,0,h/2,0,color);
    for(let y=.2;y<h;y+=.20)box(frontage,w-.08,.016,.02,0,y,.399,0xd09480);
    const pediment=card(frontage,cut([[-w*.56,0],[0,.77],[w*.56,0]],.075),0xf2cd9d,0,h,.43);
    card(frontage,cut([[-w*.43,0],[0,.53],[w*.43,0]],.03),color,0,h+.034,.51);
    for(const dx of [-w*.32,w*.32]){
      box(frontage,.08,h,.063,dx*1.39,h/2,.455,0xe8b894);
      windowPane(frontage,dx,h*.72,.439,.47,.72);
    }
    if(x===.76){
      plaque(frontage,'祝福邮局',0,h*.53,.49,w*.82,.49,0x68374c,0xffe0aa);
      const arch=group(frontage,0,0,.46);
      archRail(arch,0,1.32,0,.64,.11,0xecca9b);
      for(const k of [-1,1])box(arch,.097,1.38,.105,k*.64,.70,0,0xecca9b);
      box(arch,1.11,1.38,.045,0,.70,.04,0x69435c);
      for(let n=0;n<6;n++)box(arch,.05,1.22,.07,(n-2.5)*.18,.72,.08,0xa67170);
      glow(arch,0,1.46,.17,1.9);
    }else{
      const awning=group(frontage,0,h*.41,.68);awning.rotation.x=.28;
      for(let n=0;n<9;n++)box(awning,w*.102,.067,.62,(n-4)*w*.101,0,0,n%2?0xf3c797:0x813e58);
      windowPane(frontage,0,h*.22,.43,w*.47,h*.28);
    }
  }
  for(const x of [-4.75,4.54]){
    const postbox=reveal(set,x,.04,1.26,.36,.6);
    box(postbox,.72,1.17,.62,0,.60,0,0x893b53);
    box(postbox,.83,.12,.75,0,1.18,0,0xd7a372);
    box(postbox,.37,.08,.04,0,.9,.32,0x4d3040);
    plaque(postbox,'信',0,.53,.32,.30,.26,0x8f4058,0xffddad);
  }
  const stand=reveal(set,0,.04,1.18,.47,.9);
  box(stand,1.48,.13,.88,0,.66,0,0xdab088);
  for(const x of [-.60,.60])for(const z of [-.31,.31])box(stand,.078,.60,.078,x,.33,z,0x75465a);
  const giant=group(stand,0,1.04,0);
  box(giant,1.36,.87,.042,0,0,0,0xf5d7a3);
  const flap=group(giant,0,.43,.034);
  card(flap,cut([[-.68,0],[0,-.64],[.68,0]],.029),0xe3ae90);
  const seal=mesh(flap,new T.CylinderGeometry(.118,.118,.033,16),paper(0xa8536d),0,-.40,.048);
  seal.rotation.x=Math.PI/2;
  const postPrint=canvas(640,180),letterInk=postPrint.getContext('2d');
  letterInk.font='bold 118px SimSun,serif';
  letterInk.fillStyle='#71384f';letterInk.textAlign='center';
  letterInk.fillText('生日快乐',320,129);
  const inscription=printed(texture(postPrint),{alphaTest:.28});
  const printing=mesh(giant,new T.PlaneGeometry(1.14,.322),inscription,0,-.129,.101);
  printing.castShadow=false;
  const cascade=Array.from({length:19},(_,i)=>{
    const p=i%3===0?card(set,starGeo,0xf3cd83):envelope(set,.18+i%4*.068);
    if(i%3===0)p.scale.setScalar(.13);
    return p;
  });
  return {flap,cascade};
}
const postalStage=buildPostalStage();
function openingDiorama(){
  const miniature=group(model);
  for(const letter of postalStage.cascade)letter.visible=false;
  const smallPost=acts[1].clone(true);
  smallPost.position.set(5.25,.09,-2.6);
  smallPost.scale.setScalar(.62);
  miniature.add(smallPost);
  const road=group(miniature,3.92,.078,3.45);
  for(let i=0;i<13;i++){
    const x=-5.15+i*.69,z=.13*Math.cos(i*.42);
    const stone=box(road,.62,.075,.51,x,.035,z,i%2?0xdcb692:0xf2d3a9);
    stone.rotation.y=Math.sin(i*.41)*.23;
    for(const side of [-1,1]){
      const branch=group(road,x,0,z+side*(.63+i%3*.13));
      branch.rotation.y=side*.55;
      box(branch,.039,.47,.042,0,.24,0,0x648562);
      for(let n=0;n<5;n++){
        const petal=card(branch,petalGeo,n%2?0xf6dec0:0xeac0af,0,.43,.018*n);
        petal.rotation.z=(n-2)*.71;petal.scale.set(.35,.41,1);
      }
      const leaf=card(branch,leafGeo,0x84a07d,0,.18,0);
      leaf.scale.set(.51,.42,1);
    }
  }
  const garden=group(miniature,10.27,.08,3.51);
  mesh(garden,new T.CylinderGeometry(1.48,1.56,.13,28),paper(0xd4bc97),0,.07,0);
  for(const [r,h,y,tone] of [[.83,.26,.23,0xbc7880],[.63,.27,.46,0xd59c99],[.42,.23,.67,0xe9c7ab]]){
    mesh(garden,new T.CylinderGeometry(r,r,h,24),paper(tone),0,y,0);
    mesh(garden,new T.CylinderGeometry(r+.027,r+.027,.069,24),paper(0xffe9c6),0,y+h*.47,0);
  }
  for(const x of [-.22,0,.22]){
    box(garden,.055,.34,.054,x,.94,.04,0xc57582);
    card(garden,flameGeo,0xffce79,x,1.09,.056).scale.setScalar(.61);
  }
  const moonSet=group(miniature,10.81,.08,-4.94);
  box(moonSet,2.69,.078,2.18,0,.02,0,0x546180);
  const nightMoon=mesh(moonSet,new T.CircleGeometry(.62,26),paper(0xeecb91),0,.98,0);
  mesh(moonSet,new T.CircleGeometry(.58,26),paper(0x586484),.28,1.13,.018);
  for(let i=0;i<8;i++){
    const starlet=card(moonSet,starGeo,0xe5c397,(i-3.5)*.27,.36+(i%3)*.43,.11);
    starlet.scale.setScalar(.091);
  }
  for(const [x,z] of [[1.3,5.9],[7.32,6.0],[11.91,.66],[12.1,-2.3],[2.2,-6.3],[6.1,-6.22],[-.8,3.85],[-1.6,-5.72]]){
    const p=group(miniature,x,.045,z);
    box(p,.086,.47,.092,0,.23,0,0x79604e);
    for(let i=0;i<2;i++){
      const b=card(p,treeGeo,i?0x9aad79:0x718969,0,.22,0);b.rotation.y=i*Math.PI/2;b.scale.set(.71,.96,1);
    }
  }
  return miniature;
}
const miniatureBook=openingDiorama();


function cakeCurtain(){
  const set=acts[2];set.position.set(10.35,.045,1.18);
  const back=reveal(set,0,0,-3.05,.12,.8);
  for(const [r,col,z] of [[4.55,0xaf9c85,-.10],[4.0,0xc6b089,.0],[3.35,0xe9c997,.13]]){
    for(const direction of [-1,1]){
      const wall=card(back,cloudGeo,col,direction*(r-.73),0,z);
      wall.scale.set(2.42,2.07,1);
    }
  }
  const marble=group(back,0,0,-.02);
  for(const x of [-3.43,-2.47,2.47,3.43]){
    box(marble,.28,3.0,.34,x,1.5,0,0xe7c9a3);
    for(const y of [.12,2.88])box(marble,.42,.18,.43,x,y,0,0xf8dfb2);
    for(const part of [-.074,0,.074])box(marble,.021,2.64,.024,x+part,1.5,.18,0xf1d8ae);
  }
  for(const x of [-3,3])archRail(marble,x,2.85,0,.62,.14,0xefcf9f);
  for(let row=0;row<4;row++){
    for(let i=0;i<16;i++){
      const a=(i/15)*Math.PI;
      const x=Math.cos(a)*(3.9+row*.24),z=-.82-Math.sin(a)*(1.67+row*.17);
      const p=card(set,rosetteGeo,row%2?0xf5d0a6:0xc9828d,x,.48+row*.11,z);
      p.scale.setScalar(.78+rand()*.58);p.rotation.z=rand();
    }
  }
  const lamps=[];
  for(const [x,z] of [[-3.22,-1.66],[3.33,-1.72],[-2.68,2.29],[2.88,2.11]]){
    const lantern=reveal(set,x,0,z,1.04,.6);
    mesh(lantern,new T.CylinderGeometry(.27,.34,.136,12),paper(0xd9b28b),0,.08,0);
    box(lantern,.074,1.06,.08,0,.66,0,0xc1946b);
    box(lantern,.23,.30,.23,0,1.24,0,lit);
    box(lantern,.34,.072,.34,0,1.42,0,0xb27f68);
    lamps.push(glow(lantern,0,1.22,.15,1.58));
  }
  return lamps;
}
const gardenLamps=cakeCurtain();

function nightTheatre(){
  const set=acts[3];
  chipFloor(set,13,9.7,0x3f496a,0x9f7d83);
  const stageRing=mesh(set,new T.CylinderGeometry(2.29,2.45,.20,48),paper(0x7a676f),0,.13,.15);
  const inside=mesh(set,new T.CylinderGeometry(2.13,2.13,.083,48),paper(0x515b79),0,.265,.15);
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16;
    const p=card(set,starGeo,0xcba77f,Math.sin(a)*1.90,.312,.15+Math.cos(a)*1.90);
    p.scale.setScalar(i%4?.07:.12);p.rotation.x=-Math.PI/2;
  }
  const hill=reveal(set,0,0,-3.12,.12,.9);
  for(const [x,y,z,s,tone] of [[-2.7,0,-.30,3.84,0x363b5d],[2.84,0,-.29,3.66,0x49486c],[-3.4,0,.64,2.97,0x666183],[3.3,0,.78,2.48,0x6f6583]]){
    const layer=card(hill,cloudGeo,tone,x,y,z);layer.scale.set(s,2.59,1);
  }
  const moon=reveal(set,2.48,2.76,-2.32,.36,1.32,'z');
  const crescent=new T.Shape();
  crescent.moveTo(.38,1.35);crescent.bezierCurveTo(-1.74,1.51,-1.93,-1.04,.08,-1.31);
  crescent.bezierCurveTo(.65,-1.40,1.17,-.86,1.24,-.47);
  crescent.bezierCurveTo(-.17,-1.04,-.91,.32,.38,1.35);
  const moonGeo=new T.ExtrudeGeometry(crescent,{depth:.086,bevelEnabled:false,curveSegments:22});
  
  const moonInk=new T.MeshStandardMaterial({color:0xffebba,emissive:0xffcb76,roughness:1});
  mesh(moon,moonGeo,[moonInk,kraft]);
  const aureole=glow(moon,-.39,.02,.18,4.5);
  const moonlight=new T.PointLight(0xffdc91,13,9,2);
  moonlight.position.set(2.21,3.23,-.76);set.add(moonlight);
  const fillLight=new T.PointLight(0xa6caff,10,8,2);
  fillLight.position.set(-2.1,2.4,2.25);set.add(fillLight);

  glow(moon,-.30,-.15,-.055,3.88);
  for(let j=0;j<3;j++){
    const a=card(moon,starGeo,0xffdf9b,.56+j*.34,.36-j*.34,.14);a.scale.setScalar(.16-j*.02);
  }
  for(const [x,z] of [[-4.28,.4],[-3.47,1.53],[4.34,.55],[4.0,2.67]]){
    const tower=reveal(set,x,0,z,.81+rand()*.5,.7);
    box(tower,.23,.84,.23,0,.42,0,0xb79090);
    mesh(tower,new T.CylinderGeometry(.36,.20,.26,8),paper(0xdab68f),0,.87,0);
    mesh(tower,new T.CylinderGeometry(.39,.39,.06,12),paper(0xe9c6a0),0,1.02,0);
    glow(tower,0,1.25,.08,.97);
    card(tower,starGeo,0xeaca8e,0,1.16,.035).scale.setScalar(.24);
  }
  const constellation=[
    [-4.2,2.78],[-3.16,3.35],[-2.33,2.84],[-1.45,3.39],[-.72,2.67],
    [-1.20,1.80],[-2.25,1.10],[-3.35,1.69],[-4.2,2.78]
  ];
  const lines=constellation.slice(1).map(([x,y],i)=>{
    const [a,b]=constellation[i];
    return bar(set,[a,b,-2.04],[x,y,-2.04],.017,0xd4ac87);
  });
  const points=constellation.slice(0,-1).map(([x,y])=>{
    const p=card(set,starGeo,0xf9dc9b,x,y,-2.02);
    p.scale.setScalar(.16);
    return {p,x,y};
  });
  const dust=Array.from({length:42},(_,i)=>{
    const p=card(set,starGeo,i%3?0xecc98f:0xcbacc2);
    return {p,x:(rand()-.5)*11,z:(rand()-.5)*7,s:.025+rand()*.081,y:.5+rand()*3.2};
  });
  
  const twinkles=[...points,...dust].map(({p},i)=>{
    const light=glow(set,0,0,0,i<8?.89:.52);
    const ink=new T.MeshBasicMaterial({color:0xffdf9d});
    p.material=[ink,kraft];
    return {light,ink,p};
  });
  return {points,lines,dust,twinkles,moonInk,aureole,moonlight};
}
const observatory=nightTheatre();

// A paper reading room for computational jurisprudence.
const research=group(model);
chipFloor(research,13.7,9.7,0x83919a,0xc9ac8b);
const library=reveal(research,0,0,-3.05,.11,1.04);
box(library,12.9,4.68,.32,0,2.30,0,0x4b6274);
for(const x of [-4.95,-3.47,3.47,4.95]){
  box(library,1.42,4.38,.24,x,2.22,.22,0x354b61);
  for(let j=0;j<6;j++){
    const y=.31+j*.70;
    box(library,1.44,.066,.34,x,y,.31,0xbf9471);
    for(let n=0;n<7;n++){
      const spine=box(library,.10+rand()*.072,.25+rand()*.27,.16,x+(n-3)*.175,y+.25,.39,pick([0x9c5f69,0x768f94,0xd0a77d,0xc89480,0xb6a68d]));
      spine.rotation.z=(rand()-.5)*.24;
    }
  }
}

box(library,13.04,.12,.56,0,4.55,.16,0xdbb482);
box(library,12.98,.058,.52,0,4.42,.16,0x906a56);
const windows=group(library,0,0,.18);
windows.scale.y=1.62;
for(const x of [-1.27,1.27]){
  archRail(windows,x,1.63,.08,.68,.099,0xdab998);
  box(windows,1.26,1.29,.07,x,1.00,0,lit);glow(windows,x,1.47,.09,1.22);
  box(windows,.056,1.64,.11,x,1.18,.10,0x745b60);
  for(const y of [.42,1.11,1.63])box(windows,1.37,.053,.11,x,y,.11,0xb38370);
}
const forwardOffset=.58;
const desk=reveal(research,0,.033,1.40+forwardOffset,.24,.78);
box(desk,5.10,.18,2.59,0,.54,0,0xb28870);
for(const x of [-2.25,2.25])for(const z of [-.96,.96])box(desk,.16,.47,.16,x,.25,z,0x6b5358);
for(const side of [-1,1]){
  box(desk,2.48,.095,1.64,side*1.21,.691,-.11,0x874e61);
  for(let i=0;i<6;i++)box(desk,2.41-i*.022,.023,1.56-i*.022,side*1.18,.737+i*.021,-.11,0xe7cfa5);
}
const noteGrid=canvas(640,420),ng=noteGrid.getContext('2d');
ng.fillStyle='#f3e2b8';ng.fillRect(0,0,640,420);
ng.strokeStyle='#86a4a572';ng.lineWidth=1;
for(let i=16;i<640;i+=24){ng.beginPath();ng.moveTo(i,0);ng.lineTo(i,420);ng.stroke();}
for(let i=16;i<420;i+=24){ng.beginPath();ng.moveTo(0,i);ng.lineTo(640,i);ng.stroke();}
ng.strokeStyle='#ad8173';ng.lineWidth=3;ng.strokeRect(23,21,594,378);
for(const side of [-1,1]){
  const p=mesh(desk,new T.PlaneGeometry(2.27,1.48),printed(texture(noteGrid)),side*1.15,.864,-.12);
  p.rotation.x=-Math.PI/2;
}
// Cut-paper objects for law, scholarship and computing. Speak through silhouettes.
const justice=reveal(research,-.22,.86,.21+forwardOffset,.55,.88);
mesh(justice,new T.CylinderGeometry(.44,.53,.11,20),paper(0xc7a178),0,.062,0);
mesh(justice,new T.CylinderGeometry(.31,.36,.086,20),paper(0xe2bc85),0,.148,0);
box(justice,.11,1.42,.084,0,.85,0,0xcca376);
const scaleCrown=card(justice,rosetteGeo,0xe4ba80,0,1.65,.027);
scaleCrown.scale.setScalar(.83);
const scaleBeam=group(justice,0,1.37,.014);
bar(scaleBeam,[-1.05,0,0],[1.05,0,0],.069,0xe3be88);
const dishes=cut([[-.39,0],[-.28,-.14],[-.11,-.20],[.12,-.20],[.29,-.12],[.39,0]],.063);
for(const x of [-1.04,1.04]){
  const pan=group(scaleBeam,x,0,0);
  for(const side of [-1,1])bar(pan,[0,-.04,0],[side*.34,-.58,.034],.019,0xddb681);
  card(pan,dishes,0xcda37e,0,-.57,.012);
  box(pan,.76,.040,.07,0,-.57,.064,0xf3d7a2);
}

const stationery=group(desk,0,.918,.65);
stationery.rotation.y=-.11;
box(stationery,1.06,.025,.89,0,0,0,0xb77766);
const writing=canvas(512,420),penInk=writing.getContext('2d');
penInk.fillStyle='#ffebc5';penInk.fillRect(0,0,512,420);
penInk.strokeStyle='#d1a975';penInk.lineWidth=5;penInk.strokeRect(14,14,484,392);
penInk.fillStyle='#917263';
for(let i=0;i<5;i++)penInk.fillRect(53,71+i*51,[320,388,352,381,209][i],8);
penInk.fillStyle='#cd9b52';penInk.beginPath();
for(let i=0;i<10;i++){
  const a=i*Math.PI/5-Math.PI/2,r=i%2?19:44;
  penInk.lineTo(107+r*Math.cos(a),339+r*Math.sin(a));
}
penInk.fill();
penInk.fillStyle='#a84c57';penInk.beginPath();penInk.arc(415,332,38,0,Math.PI*2);penInk.fill();
penInk.strokeStyle='#edba84';penInk.lineWidth=4;penInk.beginPath();penInk.arc(415,332,28,0,Math.PI*2);penInk.stroke();
const letterFace=mesh(stationery,new T.PlaneGeometry(1.028,.862),printed(texture(writing)),0,.015,0);
letterFace.rotation.x=-Math.PI/2;
const fountain=group(desk,.87,.94,.54);
fountain.rotation.y=.32;
function penPart(radius,tip,length,z,tone){
  const part=mesh(fountain,new T.CylinderGeometry(radius,tip,length,12),paper(tone),0,0,z);
  part.rotation.x=Math.PI/2;
}
penPart(.039,.053,.62,-.06,0x233846);
penPart(.059,.057,.25,-.33,0x1b3545);
penPart(.06,.06,.034,-.20,0xe7bd70);
penPart(.042,.044,.038,.25,0xe7bd70);
penPart(.005,.043,.16,.35,0xe4b16a);
box(fountain,.018,.015,.18,0,.055,-.33,0xe9c480);

const bookStack=reveal(research,1.81,.84,.17+forwardOffset,.81,1.06,'z');
for(const [i,tone] of [0x885d75,0x557c86,0x966271,0x547061].entries()){
  const b=group(bookStack,0,i*.17,0);
  b.rotation.y=(i-1.5)*.12;b.rotation.z=(i%2?1:-1)*.075;
  box(b,1.06,.149,.66,0,.076,0,tone);
  box(b,.993,.099,.63,0,.076,.032,0xe4c9a3);
  box(b,1.09,.034,.68,0,.137,.014,tone);
  for(let n=0;n<4;n++)box(b,.93,.008,.022,0,.042+n*.019,.354,0xb29177);
}
const cap=group(bookStack,0,.77,0);
box(cap,.49,.21,.40,0,.04,0,0x353e60);
box(cap,.79,.047,.74,0,.16,0,0x43466a).rotation.y=Math.PI/4;
bar(cap,[0,.18,0],[.49,.16,.027],.020,0xe5bd78);
bar(cap,[.49,.16,.027],[.49,-.04,.027],.023,0xdba375);

const robot=reveal(research,3.41,.04,1.80+forwardOffset,1.12,.91);
robot.rotation.y=-.27;
const porcelain=0xf4daba,teal=0x416b71,brass=0xd6a060;
const head=group(robot,0,1.53,0);
const shell=cut([[-.54,-.21],[-.44,-.34],[.44,-.34],[.54,-.21],[.54,.20],[.41,.34],[-.41,.34],[-.54,.20]],.33);
card(head,shell,porcelain,0,0,-.16);
const visor=card(head,shell,0x254351,0,0,.18);
visor.scale.set(.80,.74,.11);
const robotEyes=[];
for(const side of [-1,1]){
  box(head,.11,.23,.21,side*.57,0,0,brass);
  const eye=mesh(head,new T.CircleGeometry(.064,20),new T.MeshBasicMaterial({color:0xffefad}),side*.19,.04,.225);
  robotEyes.push(eye);
  bar(head,[0,-.14,.23],[side*.08,-.10,.23],.016,0xe7b975);
  box(robot,.26,.26,.24,side*.21,.23,0,teal);
  box(robot,.35,.15,.38,side*.21,.09,.04,porcelain);
  bar(robot,[side*.36,1.05,0],[side*.62,.79,.12],.154,teal);
  bar(robot,[side*.62,.79,.12],[side*.41,.66,.49],.145,porcelain);
  box(robot,.16,.19,.115,side*.37,.68,.51,brass);
}
box(head,.041,.21,.043,0,.422,0,teal);
mesh(head,new T.IcosahedronGeometry(.078,1),lit,0,.57,0);
box(robot,.76,.81,.43,0,.77,0,porcelain);
box(robot,.35,.14,.23,0,1.21,0,teal);
const chip=group(robot,0,.37,.32);
chip.scale.setScalar(.81);

box(chip,.95,.69,.073,0,.49,0,0x375666);
box(chip,.57,.41,.053,0,.49,.065,0x729690);
box(chip,.32,.22,.031,0,.49,.103,0x496f74);
for(let i=0;i<6;i++){
  const y=.255+i*.095;
  for(const s of [-1,1]){
    bar(chip,[s*.46,y,.037],[s*.59,y,.037],.022,0xe5bc80);
    bar(chip,[s*.59,y,.037],[s*.74,y+(i%2?.09:-.09),.037],.018,0xc4ad80);
    const dot=mesh(chip,new T.IcosahedronGeometry(.031,0),lit,s*.75,y+(i%2?.09:-.09),.042);
    dot.scale.set(1,1,.48);
  }
}
const codeTags=Array.from({length:9},(_,i)=>{
  const root=group(research);
  const tone=[0xf1d099,0xc5a7aa,0x9ab7ad][i%3];
  if(i%3===0)card(root,starGeo,tone).scale.setScalar(.115);
  if(i%3===1){
    const leaf=card(root,leafGeo,tone);leaf.scale.setScalar(.37);leaf.rotation.z=.65;
  }
  if(i%3===2){
    const a=[-.15,-.04,0],b=[0,.10,.027],c=[.17,-.035,0];
    bar(root,a,b,.02,tone);bar(root,b,c,.02,tone);
    for(const [x,y,z] of [a,b,c])mesh(root,new T.IcosahedronGeometry(.042,0),paper(tone),x,y,z);
  }
  return root;
});

const lantern=group(desk,-2.05,.72,-.59);
box(lantern,.41,.067,.37,0,0,0,0x80606b);
bar(lantern,[0,0,0],[0,.86,0],.064,0xa18070);
bar(lantern,[0,.86,0],[.28,.99,0],.06,0xa18070);
mesh(lantern,new T.CylinderGeometry(.22,.35,.29,14),paper(0xb79073),.36,.83,0);
glow(lantern,.36,.67,.14,1.28);
const readingStars=Array.from({length:26},(_,i)=>{
  const x=(rand()-.5)*9.29,z=-2.19+rand()*4.8,y=1.8+rand()*2.27;
  const root=group(research,x,y,z);
  const shape=card(root,starGeo,i%4?0xf1cc86:0xffeac0);
  const size=.043+rand()*.083;
  if(i%6===0)glow(root,0,0,0,.31);
  return {root,shape,size,y};
});

const constellations=group(acts[3]);
for(const side of [-1,1]){
  for(let i=0;i<8;i++){
    const x=side*(2.94+rand()*1.68),z=.7+i*.36;
    const vase=reveal(constellations,x,.045,z,.78+i*.08,.76);
    const fan=card(vase,cloudGeo,i%2?0x626890:0x7c7497,0,0,-.03);
    fan.scale.set(.41,.48,1);
    for(let j=0;j<3;j++){
      const stem=card(vase,leafGeo,j%2?0x8492af:0x7e83a9,(j-1)*.20,.065,.036);
      stem.rotation.z=(j-1)*.50;stem.scale.set(.58,.60,1);
      card(vase,starGeo,j%2?0xe6bd9d:0xf1d594,(j-1)*.18,.36+j%2*.16,.065).scale.setScalar(.068);
    }
  }
}
for(let i=0;i<8;i++){
  const x=-5.54+i*1.52,y=3.83+Math.cos(i*.72)*.60;
  const hanging=reveal(constellations,x,y,-2.67,i*.09,.72,'z');
  bar(hanging,[0,0,0],[0,-.44,0],.012,0xcba784);
  card(hanging,starGeo,i%2?0xe7c28e:0xccb1b3,0,-.50,0).scale.setScalar(.15+i%3*.035);
}

const dissolve=document.querySelector('#pageTurn');
function theatre(t){
  const act=t<7?1:t<13.5?0:t<21?2:t<27?3:4;
  const time=t-[7,0,13.5,21,27][act];
  const cuts=[1.45,7,21,27];
  const nearest=cuts.reduce((a,b)=>Math.abs(t-a)<Math.abs(t-b)?a:b);
  const turn=Math.max(0,1-Math.abs(t-nearest)/(nearest===1.45?.21:.39));
  dissolve.style.opacity=reduceMotion?'0':String(turn);
  dissolve.style.transform='translateX('+Math.sign(nearest-t)*(1-turn)*38+'%) skewY(-7deg)';
  const intro=t<1.45;
  const garden=act===0||act===2;
  for(const object of beforeTheatres){
    object.visible=object===cover?intro:object===book||object===top?intro||garden:
      garden&&(gardenBindings.get(object)??Infinity)<=t;
  }
  acts.forEach((set,i)=>set.visible=!intro&&(i===act||garden&&(i===0||i===2)));
  research.visible=act===4;
  const look=act===4?{sky:0x9b7b79,table:0x86655f,fill:0xffe0ba,key:0xffc781,energy:2.15}:garden?theatreLook[2]:theatreLook[act];
  scene.background=color.set(look.sky);
  scene.fog.color.copy(scene.background);
  ambient.color.set(look.fill);ambient.intensity=act===4?2.06:act===3?1.46:1.82;
  key.color.set(look.key);key.intensity=look.energy;
  table.material.color.setHex(look.table);
  miniatureBook.visible=intro;
  if(intro){
    const flight=reduceMotion?.72:smooth(t/1.45);
    const closeP=[5.25+5.4*.62,.09+5*.62,-2.6+12.7*.62];
    const closeA=[5.25+.1*.62,.09+1.72*.62,-2.6-.65*.62];
    camera.position.set(...[4.6,32,28.4].map((v,i)=>mix(v,closeP[i],flight)));
    camera.lookAt(...[3.9,.16,.1].map((v,i)=>mix(v,closeA[i],flight)));
    camera.fov=viewport.clientWidth<600?44:37;camera.updateProjectionMatrix();
    cover.rotation.z=Math.PI*mix(.55,.81,flight);
    for(const flame of candleFlames)flame.visible=false;
    return;
  }

  for(const {root,delay,span,axis} of stageFolds){
    let set=root;
    while(set.parent!==model&&set.parent)set=set.parent;
    const clock=set===acts[0]?t-7:set===acts[2]?t-12.04:time;
    const u=clamp((clock-delay)/span);
    root.visible=clock>=delay||reduceMotion;
    root.rotation[axis]=reduceMotion?0:(1-smooth(u))*(-Math.PI*.41)-Math.sin(u*12)*.17*(1-u);
  }
  const motion=reduceMotion?.67:smooth(time/[6.5,6.55,7.5,3.65,8][act]);
  const path=[
    [[9.07,5.11,14.25],[13.29,7.69,11.76],[10.17,.33,6.15],[10.43,.98,1.32]],
    [[5.4,5.0,12.7],[3.18,3.65,8.2],[.1,1.72,-.65],[.05,1.81,-.05]],
    [[13.29,7.69,11.76],[12.88,7.70,10.74],[10.43,.98,1.32],[10.39,1.01,1.17]],
    [[.35,3.33,7.32],[1.76,4.68,9.72],[.16,1.92,-.25],[0,1.89,-.08]],
    [[4.10,5.35,12.04],[1.02,4.58,11.22],[.02,1.11,.79],[.12,1.31,.97]]
  ][act];
  camera.position.set(...path[0].map((v,i)=>mix(v,path[1][i],motion)));
  camera.lookAt(...path[2].map((v,i)=>mix(v,path[3][i],motion)));

  if(act===2&&!reduceMotion){
    const push=smooth((time-4.08)/2.87);
    camera.position.lerp(new T.Vector3(11.34,3.37,5.55),push);
    const focus=new T.Vector3(...path[2].map((v,i)=>mix(v,path[3][i],motion)));
    camera.lookAt(focus.lerp(new T.Vector3(10.35,1.19,1.19),push));
  }
  camera.fov=(viewport.clientWidth<600?44:37)+(garden?7:act===3?3:act===4?8:0);
  camera.updateProjectionMatrix();

  if(hero){
    const journey=reduceMotion?.7:smooth(time/(act===0?6.5:4.3));
    const route=[
      [9.76,8.38,9.29,3.49],[-3.15,2.29,-1.44,1.48],
      [9.29,3.49,8.85,2.55],[-.82,1.46,-.63,.60],
      [-3.95,1.75+forwardOffset,-3.58,1.70+forwardOffset]
    ][act];
    const x=mix(route[0],route[2],journey),z=mix(route[1],route[3],journey);
    hero.root.visible=true;
    hero.root.scale.setScalar([.57,1,mix(.57,.76,journey),.91,.79][act]);
    hero.root.position.set(x,act===3?.305:.092,z);
    hero.root.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z);
    hero.body.rotation.z=reduceMotion?0:Math.sin(t*7.8)*.034*(1-journey);
    hero.letter.visible=act===1&&time<3.0;
  }
  const wave=reduceMotion?0:t;
  for(const [i,p] of lilyPetals.entries()){
    p.position.set(-.40+Math.sin(i+wave*.67)*2.32,1.32+Math.cos(i+wave*.52)*.81,4.0+(i%9)*.58);
    p.rotation.set(wave*.7+i,Math.sin(wave+i),i*.48);
  }
  const open=smooth((time-2.16)/.84);
  postalStage.flap.rotation.x=-Math.PI*.85*open;

  for(const [i,p] of postalStage.cascade.entries()){
    const u=clamp((time-2.80-i*.066)/2.95);
    p.visible=u>0&&u<1;
    p.position.set((i-9)*.43*u,1.68+Math.sin(Math.PI*u)*1.4+u*(i%4)*.45,.92+u*(i%3)*.70);
    p.rotation.set(.16*i+u,1.11*u+i*.51,Math.sin(u*5+i)*.57);
  }
  for(const [i,m] of birds.entries()){
    const u=clamp((time-3.1-i*.26)/2.5);
    m.p.visible=act===1&&u>0&&u<1;
    m.p.position.set(4.6-u*8.1,2.11+Math.sin(u*3.14)*(1.72-i*.22),.48+i*.32);
  }
  candleLight.intensity=garden&&t>=12.5?7.4+Math.sin(t*17)*.52:0;
  laneLight.intensity=0;
  for(const [i,s] of gardenLamps.entries())s.material.opacity=garden?.34+.13*Math.sin(wave*3+i):.11;
  for(const [i,{p,x,y}] of observatory.points.entries()){
    const u=smooth((time-.98-i*.19)/.85);
    p.visible=u>0;p.position.set(x,y-.93*(1-u),-2.0);p.rotation.z=u*.42;
  }
  for(const [i,l] of observatory.lines.entries())l.visible=time>1.92+i*.19;
  for(const [i,{p,x,z,s,y}] of observatory.dust.entries()){
    const u=smooth((time-i*.044)/1.9);
    p.visible=u>0;p.position.set(x,.35+y*u,z);
    p.rotation.y=.55+Math.sin(wave*.8+i)*.38;p.scale.setScalar(s*(.89+Math.sin(wave*2.1+i)*.14));
  }

  if(act===3){
    const beat=.5+.5*Math.sin(wave*2.28);
    observatory.moonInk.emissiveIntensity=.51+beat*.49;
    observatory.aureole.material.opacity=.26+.33*beat;
    observatory.moonlight.intensity=12+beat*4.5;
    for(const [i,{light,ink,p}] of observatory.twinkles.entries()){
      const pulse=(.5+.5*Math.sin(wave*(2.2+i%5*.37)+i*2.39))**3;
      light.visible=p.visible;
      light.position.copy(p.position);light.position.z+=.06;
      light.material.opacity=.13+.83*pulse;
      ink.color.setRGB(1+.4*pulse,.54+.46*pulse,.19+.62*pulse);
    }
  }
  if(act===4){
    head.rotation.z=Math.sin(wave*1.62)*.047;
    for(const eye of robotEyes)eye.scale.y=reduceMotion?1:1-.9*Math.exp(-(((time%3.35)-1.6)**2)/.006);
  }
  for(const [i,{root,shape,size,y}] of readingStars.entries()){
    root.visible=act===4&&time>.72+i*.058;
    root.position.y=y+(reduceMotion?0:Math.sin(wave*.92+i)*.11);
    const pulse=.69+.35*(.5+.5*Math.sin(wave*3.8+i*.93));
    shape.scale.setScalar(size*pulse);
    shape.rotation.y=reduceMotion?.28:.5+Math.sin(wave*.51+i)*.39;
  }
  scaleBeam.rotation.z=reduceMotion?0:Math.sin(time*2.2)*Math.exp(-time*.50)*.155;
  for(const [i,p] of codeTags.entries()){
    const raised=smooth((time-1.62-i*.23)/1.23);
    p.visible=raised>0;
    p.position.set((i%2?1:-1)*(1.9+(i%4)*.38),1.15+raised*(.54+i*.18),.97+Math.cos(i)*.52);
    p.rotation.z=Math.sin(wave*1.9+i)*.083;
  }
}

batchPaper();
const portrait=new Image();
portrait.onload=()=>{
  const original=portraitCut(portrait);
  coverArt(original);
  hero=makeHero(original);
};
portrait.src='portrait-reference.png';
try {
  renderer=new T.WebGLRenderer({canvas:viewport,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.19;
  ready=true;
  window.renderPaperTown=play;
  viewport.addEventListener('webglcontextlost',()=>{
    ready=false;viewport.hidden=true;window.paperTownUnavailable=true;
  });
} catch {
  viewport.hidden=true;
}













// The reading room sits on the final spread. Its two boards meet at the spine.
const binding=group(scene,0,-.19,0);
const movingBoard=group(binding);
const nightBlue=new T.Color(0x70576a);
const warmDesk=new T.Color(0x86655f);
const darkDesk=new T.Color(0x825c68);
for(const side of [-1,1]){
  const board=side===1?binding:movingBoard;
  box(board,7.12,.17,10.1,side*3.56,-.21,0,0x793b53);
  for(let i=0;i<5;i++){
    box(board,6.97,.047,9.91,side*3.485,-.106+i*.05,0,i%2?0xf3d6af:0xc4a281);
  }
  box(board,6.93,.024,9.86,side*3.465,.136,0,0xf1d8ae);
}
const backArt=mesh(movingBoard,new T.PlaneGeometry(7.02,10.01),printed(texture(stamp)),-3.56,-.302,0);
backArt.rotation.x=Math.PI/2;
backArt.rotation.z=Math.PI;
const skyShow=document.querySelector('#skyShow');
const skyInk=skyShow.getContext('2d');
const glints=Array.from({length:195},()=>[rand(),rand(),rand(),rand()*6.28]);
const hues=['#ffb65c','#ff668e','#6cd6ff','#ffe789','#c9a0ff','#66edc6','#ff915b'];
const volleySeconds=13.2;
const bursts=Array.from({length:66},(_,i)=>{
  const kind=['willow','heart','peony','rings','palm','star','dahlia'][i%7];
  const at=3.84+i*.20+rand()*.082;
  const x=i%5===0?.25+rand()*.50:i%2?.042+rand()*.31:.65+rand()*.308;
  const y=i%5===0?.07+rand()*.10:.07+rand()*.57;
  const color=hues[(i+Math.floor(i/7))%hues.length];
  const radius=(i%3===0?.15:.088)+rand()*.109;
  const duration=kind==='willow'?4.65:3.18+rand()*.58;
  const count=kind==='palm'?48:kind==='rings'?112:92;
  const rays=Array.from({length:count},(_,j)=>{
    const angle=(j+rand()*.32)*Math.PI*2/count;
    let a=angle, r=.78+rand()*.26;
    if(kind==='rings')r=(j%2?.61:1)+rand()*.026;
    if(kind==='willow')r=.68+rand()*.36;
    if(kind==='peony')r=j%3===0?.36+rand()*.17:r;
    if(kind==='palm'){a=Math.floor(j/6)*Math.PI/4+rand()*.075;r=.52+rand()*.58;}
    if(kind==='dahlia')r=.54+.49*Math.abs(Math.sin(angle*4));
    if(kind==='star'){
      const sector=angle*5/Math.PI;
      const corner=k=>[(k%2?.45:1)*Math.sin(k*Math.PI/5),-(k%2?.45:1)*Math.cos(k*Math.PI/5)];
      const k=Math.floor(sector),p=corner(k),q=corner(k+1);
      return [mix(p[0],q[0],sector-k)*radius,mix(p[1],q[1],sector-k)*radius,.92+rand()*.08,rand()*6.28];
    }
    if(kind==='heart'){
      const dy=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);
      return [Math.sin(a)**3*radius,-dy*radius/16,.86+rand()*.14,rand()*6.28];
    }
    return [Math.cos(a)*r*radius,Math.sin(a)*r*radius,.78+rand()*.22,rand()*6.28];
  });
  return {x,y,at,color,rays,kind,duration};
});
const stencil=canvas(1080,280);
const typeInk=stencil.getContext('2d',{willReadFrequently:true});
typeInk.textAlign='center';typeInk.textBaseline='middle';
typeInk.font='bold 229px "STKaiti","KaiTi","Microsoft YaHei",sans-serif';
typeInk.fillStyle='#fff0bd';
for(let i=0;i<4;i++)typeInk.fillText('生日快乐'[i],135+i*270,144);
const pixels=typeInk.getImageData(0,0,1080,280).data;
const sparks=[];
for(let y=3;y<278;y+=5)for(let x=3;x<1078;x+=5){
  if(pixels[(y*1080+x)*4+3]<105)continue;
  const index=Math.floor(x/270);
  sparks.push([x+rand()*2,y+rand()*2,index,rand()*6.28,rand()*.17]);
}
function flare(x,y,r,tone,strength){
  const gradient=skyInk.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,tone);gradient.addColorStop(1,'transparent');
  skyInk.globalAlpha=strength;skyInk.fillStyle=gradient;
  skyInk.fillRect(x-r,y-r,r*2,r*2);
}
function celebrate(seconds){
  const w=skyShow.width,h=skyShow.height;
  const g=skyInk,side=Math.min(w,h);
  g.clearRect(0,0,w,h);
  const veil=g.createLinearGradient(0,0,0,h);
  veil.addColorStop(0,'#50445f');veil.addColorStop(.47,'#744d65bb');veil.addColorStop(.82,'#e19b7c29');veil.addColorStop(1,'#6a405525');
  g.fillStyle=veil;g.globalAlpha=smooth(seconds/3.75);g.fillRect(0,0,w,h);
  g.globalCompositeOperation='lighter';
  for(const [x,y,size,phase] of glints){
    g.globalAlpha=(.4+.3*Math.sin(seconds*2+phase))*smooth(seconds/3.2);
    g.fillStyle='#ffe1ae';g.fillRect(x*w,y*h,1.4+size,1.4+size);
  }
  for(const {x,y,at,color,rays,kind,duration} of bursts){
    const elapsed=seconds-at+.73;
    if(elapsed<0)continue;
    const cycle=Math.floor(elapsed/volleySeconds);
    const age=elapsed%volleySeconds-.73;
    if(age>duration)continue;
    const cx=(cycle%2?1-x:x)*w;
    const cy=(y+.034*Math.sin(cycle*2.41+at))*h;
    const tone=cycle?hues[(cycle+Math.floor(at*9))%hues.length]:color;
    if(age<0){
      const lift=-age/.73;
      const top=cy+lift*lift*(h*.94-cy);
      const offset=lift*.032*side*Math.sin(at*7);
      g.globalAlpha=.78;g.strokeStyle=tone;g.lineWidth=Math.max(1,side*.0024);
      g.beginPath();g.moveTo(cx+offset,top);g.lineTo(cx+offset*1.12,top+side*.047);g.stroke();
      flare(cx+offset,top,side*.017,tone,.67);continue;
    }
    const u=age/duration;
    const willow=kind==='willow',palm=kind==='palm';
    const gravity=willow?.022:palm?.017:.0068;
    const previous=Math.max(0,age-(willow?.38:palm?.28:.115));
    const distance=1-Math.exp(-age*2.82),trail=1-Math.exp(-previous*2.82);
    const fall=side*gravity*age*age,tailFall=side*gravity*previous*previous;
    flare(cx,cy,side*.15,tone,.52*Math.exp(-age*5.8));
    g.strokeStyle=tone;g.lineCap='round';g.lineWidth=side*(palm?.0041:.0028);
    for(const [dx,dy,life,phase] of rays){
      if(u>=life)continue;
      const px=cx+dx*side*distance,py=cy+dy*side*distance+fall;
      const behindTitle=seconds>6&&py>h*.19&&py<h*.49&&px>w*.10&&px<w*.90;
      const twinkle=.72+.28*Math.cos(age*16+phase);
      g.globalAlpha=(1-(u/life)**1.55)*twinkle*(behindTitle?.24:.82);
      g.beginPath();g.moveTo(cx+dx*side*trail,cy+dy*side*trail+tailFall);g.lineTo(px,py);g.stroke();
      g.fillStyle=phase<2?'#fff3c9':tone;
      const dot=side*(.0029+twinkle*.0021);
      g.fillRect(px-dot/2,py-dot/2,dot,dot);
      if(willow&&phase>3)g.fillRect(px,py+dot*2,dot*.59,dot*.59);
    }
  }
  const scale=Math.min(w*.85/1080,h*.34/280);
  const left=(w-1080*scale)/2,base=h*.337-140*scale;
  for(let i=0;i<4;i++){
    const age=seconds-6.05-i*.43;
    const cx=left+(135+i*270)*scale,cy=base+140*scale;
    if(age<-.67)continue;
    if(age<0){
      const lift=cy+(h*.85-cy)*(-age/.67)**1.65;
      flare(cx,lift,24,'#ffe392',1);
      g.fillStyle='#fff6cf';g.fillRect(cx-1.5,lift,3,28);
    }else{
      flare(cx,cy,150*scale,'#ffb040',.66*Math.exp(-age*3));
      const glow=smooth((age-.56)/.41);
      g.globalAlpha=.38*glow;g.shadowBlur=16*scale;g.shadowColor='#ffb145';
      g.drawImage(stencil,i*270,0,270,280,left+i*270*scale,base,270*scale,280*scale);
      g.shadowBlur=0;
    }
  }
  for(const [x,y,index,phase,delay] of sparks){
    const age=seconds-6.05-index*.43-delay;
    if(age<0)continue;
    const u=clamp(age/.85);
    const expansion=1-(1-u)**3+Math.sin(u*Math.PI)*.11;
    const cx=135+index*270;
    const px=left+(cx+(x-cx)*expansion)*scale,py=base+(140+(y-140)*expansion)*scale;
    const power=.71+.29*Math.sin(phase+age*6);
    g.globalAlpha=power;g.fillStyle=phase<3.5?'#ffe293':'#fff8cd';
    const radius=(3.1+power*1.85)*scale;
    g.fillRect(px-radius*.5,py-radius*.5,radius,radius);
  }
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
}
function curtainCall(t){
  const elapsed=t-35;
  const active=elapsed>=0;
  binding.visible=active;
  skyShow.hidden=!active;
  research.scale.y=1;
  table.visible=true;
  if(!active)return;
  if(skyShow.width!==viewport.width||skyShow.height!==viewport.height){
    skyShow.width=viewport.width;skyShow.height=viewport.height;
  }
  const clock=reduceMotion?12.65+elapsed*.26:elapsed;
  const pull=smooth(clock/3.68);
  const fold=smooth((clock-.45)/2.65);
  const shut=smooth((clock-1.51)/3.43);
  for(const {root,axis} of stageFolds){
    if(root.parent===research)root.rotation[axis]=-(Math.PI/2)*fold;
  }
  research.scale.y=Math.max(.005,1-smooth((fold-.42)/.58));
  research.visible=fold<1;
  if(hero){
    hero.root.scale.y=.79*(1-fold);
    hero.root.visible=fold<1;
  }
  movingBoard.rotation.z=-Math.PI*shut;
  movingBoard.position.y=.33*shut;
  binding.position.x=-3.56*shut;
  const finalDistance=viewport.clientWidth<600?25:23;
  camera.position.set(mix(1.02,2.85,pull),mix(4.58,finalDistance*.74,pull),mix(11.22,finalDistance*.9,pull));
  camera.lookAt(mix(.12,0,pull),mix(1.31,4.25,pull),mix(.97,-1.59,pull));
  camera.fov=mix(viewport.clientWidth<600?52:45,42,pull);
  camera.updateProjectionMatrix();
  scene.background.lerp(nightBlue,pull);
  scene.fog.color.copy(scene.background);
  table.material.color.copy(warmDesk).lerp(darkDesk,pull);
  ambient.intensity=mix(2.06,1.87,pull);
  key.intensity=mix(2.15,1.95,pull);
  celebrate(clock);
}



