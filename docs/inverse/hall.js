const ivory='#fff0c8',brass='#dca766',ink='#091420',jade='#70f6d2'
const gems=['', '#f88668','#6ce1da','#ffce59','#c89aff','#92db7b']
let n,m,s,old,unlocked=0,log=[],index=0,won=-1,changed=-5,action=-1,backwards=false,hover=-1
let active=[],layout=[]
const clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,f)=>a+(b-a)*f
function save(){
 try{localStorage.inverse1=JSON.stringify({n,unlocked,log,index})}catch{}
}
function start(i,data){
 n=i;m=chambers[n];s=initial(m);won=-1;changed=-5;action=-1
 log=data?.log||[];index=data?.index||0
 for(let j=0;j<index;j++)s=move(m,s,log[j])
 old=s
 if(solved(m,s)){
  if(n<11)return start(n+1)
  won=t-4
 }
 active=[m.target,m.map,m.dial].map((a,i)=>a?i:-1).filter(i=>i>=0)
 layout=active.map((id,k)=>({id,x:600+(k-(active.length-1)/2)*(active.length===2?502:388),y:284,z:[0,1,.96,.81][active.length]}))
 save()
}
function loadGame(){
 let v
 try{v=JSON.parse(localStorage.inverse1)}catch{}
 if(v&&chambers[v.n]){unlocked=v.unlocked;start(v.n,v)}
 else start(0)
}
function play(d,redo=false){
 if(won>=0)return
 old=s;s=move(m,s,d)
 if(!redo){log.length=index;log.push(d)}
 index++;changed=t;action=d;backwards=false
 tone([0,4,7,11][d],0,.56)
 const a=matches(m,old),b=matches(m,s)
 if(solved(m,s)){
  won=t;unlocked=Math.max(unlocked,n+1)
  ;[0,4,7,12,16,19,24].forEach((v,i)=>tone(v,i*.11,1.9))
 }else if(active.some(i=>!a[i]&&b[i]))tone(19,.12)
 save()
}
function undo(){
 if(!index||won>=0)return
 action=log[--index];old=s;s=initial(m)
 for(let i=0;i<index;i++)s=move(m,s,log[i])
 changed=t;backwards=true;tone(-4);save()
}
function redo(){if(index<log.length)play(log[index],true)}
function box(x,y,w,h,r,c,stroke=0){
 g.beginPath();g.roundRect(x,y,w,h,r)
 if(stroke){g.strokeStyle=c;g.lineWidth=stroke;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function polygon(a,c,w=0){path('M'+a.map(p=>p.join(' ')).join('L')+'Z',c,w)}
function glint(x,y,r,c){at(x,y,0,()=>path('M0 -1Q.05 -.05 1 0Q.05 .05 0 1Q-.05 .05 -1 0Q-.05 -.05 0 -1',c),r)}
function screw(x,y){disk(x,y,6,brass);line(x-2,y+2,x+2,y-2,ink,2)}
function outline(x,y,r,b,c,w=0){
 if(b==2){if(w)ring(x,y,r,c,w);else disk(x,y,r,c);return}
 let sides=[0,4,0,3,6,5][b],p=[]
 for(let j=0;j<sides;j++)p.push([x+r*sin(tau*j/sides),y-r*cos(tau*j/sides)])
 polygon(p,c,w)
}
function jewel(x,y,r,b){
 let c=gems[b]
 glow(x,y,r*1.55,c+'50')
 outline(x,y+4,r,b,'#030b12')
 outline(x,y,r,b,grad(y-r,y+r,ivory,c,ink))
 outline(x,y,r*.72,b,c)
 outline(x,y,r*.97,b,ivory+'aa',1.4)
 outline(x,y,r*.49,b,'#17233555')
 glint(x-r*.2,y-r*.32,r*.32,ivory)
}
function emblem(id,x,y,r,c){
 at(x,y,0,()=>{
  if(id===0){
   for(let i=0;i<4;i++)at(0,0,i*PI/2,()=>path('M0 -1L.38 -.4L0 -.13L-.38 -.4Z',c))
  }else if(id===1){
   path('M0 -1Q1.3 .68 0 .94Q-1.3 .68 0 -1',c);disk(-.16,.22,.16,ink)
  }else{disk(0,0,.84,c);disk(.32,-.26,.72,ink);glint(.46,-.32,.44,c)}
 },r)
}
function backdrop(){
 let id=active.length===1?active[0]:3
 let c=['#13544f','#124266','#493464','#623447'][id]
 box(0,0,1200,760,0,grad(0,760,'#050d1a',c,'#06101d'))
 glow(600,275,585,c+'d0')
 for(let i=0;i<80;i++){
  let x=(i*347)%1200,y=(i*133)%760
  fade(.32+.23*sin(i+t*.8),()=>glint(x,y+6*sin(t+i),1+i%5,ivory))
 }
 for(let j=0;j<2;j++)at(600,285,0,()=>{
  g.scale(j?-1:1,1)
  for(let k=0;k<6;k++)path('M-600 '+(k*19+72)+'Q-430 '+(-35+k*22)+' -265 '+(95+k*14)+'T0 '+(70+k*13),'#f0c99022',1.5)
  path('M-582 -186V155L-470 267H-288M-570 -153V145L-460 255H-324','#c5a16a88',1.8)
  path('M-580 355V431H-450M-570 380V421H-486','#cfb38377',2)
  if(id===3)return
  at(-393,0,0,()=>{
   for(let r of [84,94,125])ring(0,0,r,'#f2c48233')
   for(let i=0;i<32;i++)at(0,0,i*PI/16,()=>line(0,97,0,i%4?102:119,brass+'55',2))
   if(id===0){
    for(let side of [-1,1])for(let i=0;i<5;i++)at(0,-26,side*(1.02+i*.28),()=>{
     petal(0,0,0,35,133-i*10,'#072730')
     petal(0,0,0,23,124-i*10,i%2?'#257267':'#ac8554')
     line(0,0,0,-110+i*10,ink,1.6)
    })
    disk(0,0,27,brass,54);disk(0,1,23,'#0c3e40',49)
    line(0,-29,0,49,brass,2);ring(0,-46,16,brass,4)
    disk(0,-87,20,gems[1]);ring(0,-87,27,brass)
   }else if(id===1){
    for(let i=-3;i<=3;i++)path('M'+i*11+' 3q-24 40 -4 72t-11 75','#87dfdb80',3)
    path('M-73 18Q-64 -115 0 -103Q64 -115 73 18Q0 -20 -73 18',grad(-103,18,'#68d9cf','#183a59'))
    for(let i=-2;i<=2;i++)path('M0 -102Q'+i*23+' -62 '+i*29+' 10',brass+'88',2)
    for(let i=0;i<9;i++)ring(70*sin(i*73),-138-(i*33+t*6)%80,i%4+2,'#afffff66')
   }else{
    disk(0,0,63,grad(-68,60,ivory,brass));disk(17,-9,59,'#201f39')
    glint(11,2,39,ivory)
    for(let i=0;i<5;i++)at(0,0,i*tau/5+t*.08,()=>glint(0,94,13,ivory))
   }
  })
 })
}
function frame(id,done){
 box(-208,-208,416,426,44,'#040a1488')
 box(-208,-208,416,416,44,grad(-210,210,'#af8050','#f3d299','#765239'))
 box(-203,-203,406,406,40,'#101b28')
 box(-193,-193,386,386,34,grad(-195,195,'#091421','#172f39'))
 box(-193,-193,386,386,34,done?jade:'#6c5745',done?4:2)
 for(let a of [-1,1])for(let b of [-1,1])screw(a*185,b*185)
 disk(0,-207,26,ink);ring(0,-207,26,done?jade:brass,2)
 emblem(id,0,-207,18,done?jade:ivory)
 if(done){glow(0,-207,50,jade+'88');glint(0,206,17,jade)}
}
function cell(i){return [(i%3-1)*117,(Math.floor(i/3)-1)*117]}
function gearKey(d){
 let x=d%2?58.5:-58.5,y=d>=2?58.5:-58.5
 disk(x,y,21,ink);ring(x,y,19,brass,2)
 ring(x,y,10,ivory,2,-PI,PI*.62)
 polygon([[x-7,y+4],[x+1,y+11],[x-9,y+14]],ivory)
}
function gears(f){
 for(let i=0;i<9;i++){
  let [x,y]=cell(i),b=+m.target[i],c=gems[b]
  box(x-54,y-54,108,108,20,'#060f1d')
  box(x-51,y-51,102,102,18,c+'25')
  box(x-51,y-51,102,102,18,c,s.g[i]==b?4:1)
  outline(x,y,44,b,c,2.2)
  outline(x+37,y-37,7,b,c)
  if(s.g[i]==b)glint(x-36,y+36,8,jade)
 }
 for(let i=0;i<9;i++){
  let [x,y]=cell(i)
  if(f<1&&shafts[action].includes(i)){
   let u=action%2?58.5:-58.5,v=action>=2?58.5:-58.5
   let a=(backwards?1:-1)*(1-f)*PI/2,dx=x-u,dy=y-v
   x=u+dx*cos(a)-dy*sin(a);y=v+dx*sin(a)+dy*cos(a)
  }
  jewel(x,y,30,+s.g[i])
 }
 for(let d=0;d<4;d++){
  if(hover===d)box((d%2?0:-178),(d>=2?0:-178),178,178,20,ivory,3)
  gearKey(d)
 }
}
function pos(i){return [(i%5-2)*71,(Math.floor(i/5)-2)*71]}
function basin(f){
 for(let i=0;i<25;i++){
  let [x,y]=pos(i)
  box(x-33,y-33,66,66,10,'#091525')
  if(m.map[i]==='#'){
   box(x-32,y-32,64,64,10,grad(y-32,y+32,'#99806a','#46373b'))
   box(x-25,y-25,50,50,6,'#3f4149');screw(x,y)
  }else disk(x,y,2.5,'#466270')
 }
 m.goals.forEach((j,k)=>{
  let [x,y]=pos(j)
  outline(x,y,29,k+1,gems[k+1],3)
  if(s.a[k]===j)glow(x,y,45,jade+'99')
 })
 s.a.forEach((j,k)=>{
  let [x,y]=pos(j),[u,v]=pos(old.a[k])
  if(f<1)line(u,v,x,y,gems[k+1]+'66',6)
  jewel(lerp(u,x,f),lerp(v,y,f),21,k+1)
 })
}
function clockFace(f){
 for(let r of [91,102,142,174])ring(0,0,r,'#cda97580',1.5)
 for(let i=0;i<64;i++)at(0,0,i*tau/64,()=>line(0,104,0,i%4===0?118:109,brass,2))
 for(let i=0;i<8;i++){
  let a=i*PI/4,x=142*sin(a),y=-142*cos(a),lit=s.l>>i&1
  disk(x,y,34,ink);ring(x,y,31,brass,2)
  if(lit)glow(x,y,52,'#ffd372b0')
  glint(x,y,lit?28:16,lit?ivory:'#536279')
  if(i===m.home){ring(x,y,38,jade,3);polygon([[x-9,y+39],[x+9,y+39],[x,y+51]],jade)}
 }
 let p=s.p-(f<1?steps[action]*(backwards?-1:1)*(1-f):0)
 at(0,0,p*PI/4,()=>{
  path('M0 -119L-15 -18L0 46L15 -18Z',jade);line(0,0,0,-84,ink,2)
 })
 disk(0,0,28,ink);ring(0,0,26,brass,3);emblem(2,0,0,19,ivory)
}
function glyph(id,d,x,y,c){
 at(x,y,0,()=>{
  if(id===0){
   for(let i=0;i<4;i++)box((i%2)*18-16,Math.floor(i/2)*18-16,14,14,3,d===i?c:'#415363')
  }else if(id===1){
   at(0,0,[-PI/2,0,PI,PI/2][d],()=>path('M0 17V-17M-12 -4L0 -17L12 -4',c,4))
  }else{
   if(steps[d]<0)g.scale(-1,1)
   path('M-17 -6Q0 -25 17 -6L16 -16M17 -6L7 -6',c,3)
   let a=Math.abs(steps[d])
   for(let k=0;k<a;k++)disk((k-(a-1)*.5)*12,10,4,c)
  }
 })
}
function button(d){
 let x=600+(d-1.5)*184,y=567,pressed=action===d&&t-changed<.2
 let hot=Math.abs(mx-x)<84&&Math.abs(my-y)<43
 // Overlapping hit circles give each wide key a continuous touch area.
 for(let i=-1;i<=1;i++)target(x+i*45,y,43,()=>play(d))
 at(x,y+(pressed?4:0),0,()=>{
  box(-83,-38,166,84,19,'#040b13')
  box(-82,-39,164,78,18,grad(-40,40,hot?ivory:brass,'#694b36'))
  box(-79,-36,158,72,16,grad(-36,36,hot?'#416367':'#233b48',ink))
  active.forEach((id,j)=>glyph(id,d,(j-(active.length-1)/2)*49,0,pressed?jade:ivory))
  if(active.length===1)for(let x of [-59,59])screw(x,0)
 })
}
function seek(to){
 if(won>=0||to===index)return
 index=to;s=initial(m)
 for(let j=0;j<index;j++)s=move(m,s,log[j])
 old=s;changed=-5;action=-1;tone(7);save()
}
function bar(){
 icon(142,54,undo,'M-12 -4H4Q14 -4 11 6Q9 11 1 11M-5 -11L-12 -4L-5 3')
 icon(216,54,redo,'M12 -4H-4Q-14 -4 -11 6Q-9 11 -1 11M5 -11L12 -4L5 3')
 if(!index)disk(142,54,26,ink+'b0')
 if(index>=log.length)disk(216,54,26,ink+'b0')
 const first=Math.max(0,index-10),len=Math.min(14,log.length-first)
 for(let i=0;i<len;i++){
  let x=600+(i-(len-1)*.5)*42
  if(won<0&&target(x,648,21,()=>seek(first+i+1)))ring(x,648,19,ivory,2)
  at(x,648,0,()=>glyph(active[0],log[first+i],0,0,first+i<index?goldColor:'#687688'),.62)
  if(first+i===index-1)disk(x,665,2.5,jade)
 }
 for(let i=0;i<chambers.length;i++){
  let x=600+(i-5.5)*56
  disk(x,706,14,ink)
  if(i<=unlocked){
   if(i===n||target(x,706,26,()=>start(i)))ring(x,706,18,ivory,2)
   if(i<unlocked)glint(x,706,13,jade)
   else disk(x,706,6,brass)
  }else ring(x,706,6,'#455466',2)
 }
 controls(()=>start(won>=0&&n===11?0:n),'../index.html')
}
function ending(){
 let z=t-won
 fade(z*.85,()=>{
  box(0,0,1200,760,0,'#040b19ed')
  glow(600,323,340,'#b2673766')
  for(let j=0;j<3;j++)at(600,323,(j%2?-1:1)*z*.16,()=>{
   let r=114+j*55
   ring(0,0,r,brass,2)
   for(let i=0;i<12;i++)at(0,0,i*PI/6,()=>glint(0,r,10+j*4,j===1?jade:ivory))
  })
  for(let i=0;i<3;i++)at(600,323,i*tau/3,()=>{
   disk(0,-67,40,ink);ring(0,-67,40,brass,2);emblem(i,0,-67,26,ivory)
  })
  glint(600,323,26,jade)
 })
}
const goldColor='#ffd89a'
loadGame()
onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
 let d=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key)
 if(d>=0){play(d);e.preventDefault()}
 if(e.key==='z')undo()
 if(e.key==='y')redo()
}
animate(()=>{
 if(won>=0&&t-won>1.7&&n<11)start(n+1)
 backdrop()
 let f=clamp((t-changed)*4.3);f=f*f*(3-2*f)
 let done=matches(m,s)
 hover=[0,1,2,3].find(d=>Math.abs(mx-600-(d-1.5)*184)<84&&Math.abs(my-567)<44)
 for(let {id,x,y,z} of layout){
  if(id===0)for(let d=0;d<4;d++){
   if(target(x+(d%2?58.5:-58.5)*z,y+(d>=2?58.5:-58.5)*z,36*z,()=>play(d)))hover=d
  }
  at(x,y,0,()=>{
   frame(id,done[id])
   ;[gears,basin,clockFace][id](f)
  },z)
 }
 for(let d=0;d<4;d++)button(d)
 if(won>=0){
  targets=[]
  if(n===11)ending()
  else for(let p of layout)fade(1-(t-won)/1.7,()=>ring(p.x,p.y,50+(t-won)*200,jade,3))
 }
 bar()
})



