'use strict';
const byId = id => document.getElementById(id);
const film = byId('film');
const ctx = film.getContext('2d');
const tau = Math.PI * 2;
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const paper = '#fff0d6';
let g = ctx;

function shape(d, fill, edge = '#775044', width = 2) {
  const path = new Path2D(d);
  g.fillStyle = fill; g.fill(path);
  if (edge) { g.strokeStyle = edge; g.lineWidth = width; g.lineJoin = 'round'; g.stroke(path); }
}
function oval(x,y,rx,ry,color,angle=0) {
  g.beginPath(); g.ellipse(x,y,rx,ry,angle,0,tau); g.fillStyle=color; g.fill();
}
function line(d,color,width=2) {
  g.strokeStyle=color; g.lineWidth=width; g.lineCap='round'; g.stroke(new Path2D(d));
}
function words(value,x,y,size,color) {
  g.fillStyle=color; g.font=size+'px "Songti SC",SimSun,serif'; g.textAlign='center'; g.fillText(value,x,y);
}
function piece(x,y,size,fold,draw,night=0) {
  const angle = clamp(fold) * Math.PI/2 + Math.sin(clamp(fold)*Math.PI*3)*.12*(1-clamp(fold));
  g.save(); g.translate(x,y);
  oval(size*17,size*4,size*39,size*7,night?'#23284155':'#805b4939',-.08);
  g.transform(size,0,-Math.cos(angle)*size*.30,Math.max(.025,Math.sin(angle))*size,0,0);
  draw(); g.restore();
}
function lily() {
  line('M0 0 Q-6 -40 1 -85','#52674e',5);
  shape('M-3 -22 Q-34 -19 -40 -46 Q-15 -48 -3 -22','#87996a','#55664f');
  shape('M-3 -39 Q12 -67 33 -62 Q31 -44 -3 -39','#a6aa75','#55664f');
  shape('M0 -80 Q-41 -74 -43 -109 Q-18 -100 -11 -96 Q-32 -130 -24 -144 Q-4 -128 1 -107 Q11 -142 27 -143 Q31 -124 16 -102 Q28 -117 48 -119 Q49 -93 16 -83 Q13 -73 0 -80','#fff2dc','#a07a65');
  shape('M0 -82 Q-22 -91 -23 -103 Q-9 -104 0 -92 Q17 -109 30 -103 Q23 -87 0 -82','#efc8b7',null);
  line('M0 -84L-13 -107 M2 -86L2 -112 M5 -86L19 -108','#ae824d',2);
  for(const [x,y] of [[-13,-107],[2,-112],[19,-108]]) oval(x,y,3,2,'#b47750',-.5);
}
function star(x,y,s,color='#f8d98b') {
  g.save(); g.translate(x,y); g.scale(s,s);
  shape('M0 -10 L2.5 -3 L10 0 L2.5 3 L0 10 L-2.5 3 L-10 0 L-2.5 -3Z',color,null); g.restore();
}
function envelope(open=false) {
  shape('M-34 -29 L34 -29 L34 12 L-34 12Z','#fff0ce','#9f745d');
  if(open) {
    shape('M-34 -29 L0 -54 L34 -29Z','#d9a387','#9f745d');
    shape('M-19 -46 L20 -43 L19 -14 L-20 -16Z','#fffae9','#c68e7a');
  }
  line('M-34 11 L0 -13 L34 11 M-34 -29 L0 -6 L34 -29','#c18c72',1.7);
  oval(0,-7,6,6,'#a45262'); star(0,-7,.37,'#f9d6bf');
}
function person(walk=0,open=false,wish=false) {


  shape('M-25 -48 Q-52 -53 -51 -104 Q-51 -146 -22 -157 Q-4 -164 9 -158 Q45 -159 50 -117 L54 -56 Q35 -43 14 -54Z','#563b36');
  shape('M-30 -17 Q-33 -63 -21 -78 Q0 -89 25 -77 Q39 -54 32 -17 Q2 -7 -30 -17Z','#8c3850','#693447');
  shape('M-22 -69 Q2 -51 25 -70 L20 -76 L-20 -77Z','#af5361',null);
  shape('M-38 -119 Q-38 -143 -10 -149 Q12 -152 34 -135 L39 -111 Q38 -80 12 -74 Q-18 -70 -32 -92 Q-42 -106 -38 -119Z','#efbd9f','#845949');
  oval(-25,-99,8,4,'#df9387'); oval(26,-98,8,4,'#df9387');
  shape('M-47 -104 Q-52 -144 -22 -155 Q-4 -164 9 -156 Q43 -160 48 -113 Q46 -59 53 -55 Q31 -55 29 -77 Q38 -113 23 -126 Q13 -133 9 -147 Q0 -133 -23 -127 Q-43 -115 -35 -74 Q-34 -60 -48 -57 Q-39 -78 -47 -104Z','#66453b','#4d3531');
  line('M-43 -126 Q-29 -152 1 -152 M16 -148 Q38 -140 43 -113','#a97761',2.5);
  line('M-24 -114 Q-17 -117 -10 -114 M10 -114 Q17 -117 24 -114','#704e42',1.7);
  if(wish) line('M-24 -107 Q-18 -103 -12 -107 M12 -107 Q18 -103 24 -107','#493438',2);
  else { oval(-17,-107,4.4,3.6,'#493438'); oval(17,-107,4.4,3.6,'#493438'); oval(-16,-108,1,1,'#fff6e3'); oval(18,-108,1,1,'#fff6e3'); }
  line('M-1 -102 Q-4 -97 1 -97','#bc806b',1.3);
  shape('M-12 -92 Q0 -89 13 -93 Q9 -84 1 -84 Q-8 -84 -12 -92Z','#fff3e4','#9c5c60',1.4);
  if(!wish) {
    g.save(); g.translate(4,-35); g.scale(.71,.71); envelope(open); g.restore();
    oval(-22,-32,7,6,'#efbd9f'); oval(29,-32,7,6,'#efbd9f');
  } else {
    oval(-5,-51,8,12,'#efbd9f',-.52); oval(5,-51,8,12,'#f2c3a7',.52);
  }
}
function postal() {
  shape('M-113 0 L-113 -130 L63 -130 L63 0Z','#df957e');
  shape('M63 0 L118 -29 L118 -137 L63 -130Z','#bc6c65');
  shape('M-134 -120 L-31 -200 L77 -124 L66 -115Z','#934653');
  shape('M-31 -200 L21 -215 L131 -139 L77 -124Z','#b7676b');
  for(let n=0;n<4;n++) line('M'+(-19+n*25)+' '+(-196+n*17)+' l48 -14','#d08781',2);
  shape('M-55 0 L-55 -68 Q-28 -98 -5 -68 L-5 0Z','#73494b');
  for(const x of [-89,32]){
    shape('M'+(x-16)+' -64 h32 v34 h-32Z','#fff1cf');
    line('M'+x+' -63 v32 M'+(x-15)+' -47 h30','#ae7667',2);
  }
  shape('M-88 -114 h118 v29 h-118Z','#f6d9a7');
  words('祝福邮局',-29,-94,20,'#633d39');
}
function bird() {
  shape('M-17 0 L-29 -2 L-20 -15 Q-14 -35 7 -26 Q27 -22 21 -9 Q14 6 -17 0Z','#91a5a4','#586f75');
  shape('M-20 -12 Q-9 -23 2 -13 Q-6 -2 -20 -12Z','#bcc5b3','#677b80');
  shape('M1 -28 L4 -41 L17 -39 L20 -28Z','#8a465a'); line('M-2 -28L23 -27','#543947',3);
  shape('M21 -19 L36 -13 L21 -10Z','#e8b36e','#ac754b'); oval(13,-19,2,2,'#493438');
  g.save(); g.translate(25,-5); g.scale(.19,.19); envelope(); g.restore();
}
function cake(glow,blown) {
  shape('M-120 0 Q-143 -9 -118 -17 L124 -17 Q148 -6 119 0Z','#dcc0a4');
  for(const [w,y,h,fill] of [[108,-13,53,'#c57478'],[73,-63,44,'#df9e9b'],[49,-106,35,'#e7b3a3']]){
    shape('M'+(-w)+' '+y+' v'+(-h)+' q'+w+' -17 '+2*w+' 0 v'+h+' q'+(-w)+' 23 '+(-2*w)+' 0Z',fill);
    shape('M'+(-w)+' '+(y-h)+' q'+w+' -18 '+2*w+' 0 v11 q'+(-w*.5)+' 18 '+(-w)+' 4 q'+(-w*.5)+' 16 '+(-w)+' -2Z','#fff0d7','#b77d72');
    for(let i=-2;i<=2;i++) oval(i*w*.31,y-9,3,3,'#f4d7bd');
  }
  for(const [i,x] of [-27,0,27].entries()){
    const y=-155-i%2*8;
    shape('M'+(x-4)+' -145 v'+(y+145-18)+' h8 V-145Z','#e9be8e','#ab775d');
    if(!blown){
      oval(x,y-27,15+glow*7,17+glow*8,'#ffe48b50');
      shape('M'+x+' '+(y-20)+' q-12 -4 0 -19 q13 16 0 19Z','#f7d77d','#cf9252');
    }
  }
}
const grain=document.createElement('canvas');
grain.width=220; grain.height=220;
const ink=grain.getContext('2d');
let seed=43;
const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
for(let i=0;i<3900;i++){
  ink.fillStyle=i%2?'#6e4e3b16':'#fff7de30';
  ink.fillRect(random()*220,random()*220,1+random()*2,1);
}
const stars=Array.from({length:46},()=>[random()*920+20,random()*287+15,random()*.65+.28]);
const beds=Array.from({length:45},(_,i)=>{
  const row=Math.floor(i/9), col=i%9;
  return [34+col*113+random()*51,351+row*77+random()*39,.28+row*.13+random()*.22];
}).sort((a,b)=>a[1]-b[1]);
function texture() {
  g.fillStyle=g.createPattern(grain,'repeat'); g.fillRect(0,0,g.canvas.width,g.canvas.height);
}
function cover() {
  g=byId('portrait').getContext('2d');
  for(let i=0;i<13;i++) oval(280+(i%3-1)*34,234+i*3,170-i*4,143-i*3,i%2?'#dda18812':'#ebba8c17',-.31);
  for(const [x,y,s] of [[59,340,1.1],[112,310,.73],[445,324,1.33],[507,369,.88],[168,383,.57],[387,395,.77]]) piece(x,y,s,1,lily);
  piece(274,385,2.02,1,()=>person());
  g.save(); g.translate(285,313); g.scale(1.5,1.5); envelope(); g.restore();
  oval(236,316,14,11,'#efbd9f'); oval(331,315,14,11,'#efbd9f');
  star(147,130,1.1,'#c48b71'); star(423,94,.8,'#b77d63'); star(468,179,.65,'#b77d63');
  texture(); g=ctx;
}
function ground(night){
  const sky=g.createLinearGradient(0,0,0,720);
  sky.addColorStop(0,night?'#323552':'#f1cead'); sky.addColorStop(1,night?'#72627c':'#fae8c9');
  g.fillStyle=sky;g.fillRect(-500,-500,1960,1720);
  shape('M-80 373 Q100 186 288 341 Q485 423 651 298 Q798 209 1040 346 V840 H-80Z',night?'#615e79':'#a6a77c',null);
  shape('M-80 420 Q188 270 330 386 Q456 470 673 358 Q859 274 1050 419 V840 H-80Z',night?'#777281':'#bfb38d',null);
  shape('M-80 506 Q193 333 382 457 Q516 548 717 425 Q927 351 1050 486 V840 H-80Z',night?'#77767f':'#d2c6a0',null);
  shape('M225 788 Q242 670 400 574 Q615 453 627 368 Q645 418 565 496 Q408 615 504 788Z',night?'#a38d96':'#edc6a7',null);
  line('M294 728 Q298 659 440 574 Q581 485 615 409',night?'#d7adb1':'#f9dfbd',3);
}
const openingDelay=2.75;

let start=0, savedAt=0, raf=0, time=0, paused=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

function draw(elapsed) {
  const t=elapsed<1.45+openingDelay?elapsed*1.45/(1.45+openingDelay):elapsed-openingDelay;
  const index=t<7?0:t<13.5?1:t<21?2:t<27?3:t<35?4:5;
  byId('wish1').hidden=!(index===3 && t>=22.45);
  byId('wish2').hidden=!(index===4 && t>=29.65);
  document.querySelectorAll('#chapters button').forEach((button,i)=>button.setAttribute('aria-current',String(i===index)));
  const shown=window.renderPaperTown?.(t);
  const status=byId('renderStatus');
  status.hidden=Boolean(shown);
  const message=window.paperTownUnavailable?'这个浏览器暂时无法播放 3D 贺卡。':'正在展开贺卡…';
  if(status.textContent!==message)status.textContent=message;
}

function frame(now) {
  time=(now-start)/1000;
  draw(time);
  if(!paused)raf=requestAnimationFrame(frame);

}
function restart(){
  cancelAnimationFrame(raf);paused=false;time=0;start=performance.now();
  byId('pause').disabled=false;byId('pause').textContent='暂停';
  const book=byId('book');book.classList.remove('turn');void book.offsetWidth;book.classList.add('turn');
  draw(0);raf=requestAnimationFrame(frame);
}
byId('pause').addEventListener('click',()=>{
  paused=!paused;
  if(paused){savedAt=performance.now();cancelAnimationFrame(raf);}
  else{start+=performance.now()-savedAt;raf=requestAnimationFrame(frame);}
  byId('pause').textContent=paused?'继续':'暂停';
});
byId('replay').addEventListener('click',restart);
document.querySelectorAll('#chapters button').forEach(button=>button.addEventListener('click',()=>{
  restart();
  time=Number(button.dataset.time)+openingDelay;
  start-=time*1000;
  draw(time);
}));

const player=byId('song');
const arrangement=byId('arrangement');
let wanted=null;
let revision=0;
function showMusicState(on){
  const button=byId('music');
  button.textContent=on?'Ⅱ 暂停音乐':'♪ 试听音乐';
  button.setAttribute('aria-pressed',String(on));
}
function setMusic(on){
  const current=++revision;
  wanted=on;
  if(!on){
    player.pause();
    showMusicState(false);
    return;
  }
  if(player.dataset.version!==arrangement.value){
    player.pause();
    player.src=arrangement.selectedOptions[0].dataset.src;
    player.dataset.version=arrangement.value;
  }
  player.volume=.74;
  showMusicState(true);
  player.play().catch(()=>{
    if(current!==revision)return;
    wanted=false;
    showMusicState(false);
    byId('music').textContent='♪ 再次播放';
  });
}
arrangement.addEventListener('change',()=>setMusic(true));
byId('music').addEventListener('click',()=>setMusic(!wanted));
byId('open').addEventListener('click',()=>{
  if(wanted===null)setMusic(true);
  byId('cover').hidden=true;byId('story').hidden=false;
  restart();byId('pause').focus();
});
cover();









