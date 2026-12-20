/*
 Grid indices are row-major. Ports use clockwise quarter turns from north.
 A source takes rain only at a cup. Each pulse carries a day or night bit.
*/
const scenes=[
 null,
 {cups:[2],map:['..2..','S103M','.....']},
 {cups:[0,4],map:['10.32','.2.0.','S1.3M']},
 {cups:[2],map:['.120.','S0.2M','.1B3.'],prisms:[1,8]},
 {cups:[2],map:['..2..','.0F0.','.S.M.'],prisms:[8],pairs:[[11,13]],song:[11,13,13,11]},
 {cups:[0,4],map:['01.23','0B.13','S..M.'],gears:[[0,5],[4,9]],prisms:[8]},
 {cups:[2],map:['S1210','.310M','M0.2S'],locks:{6:0,8:10,13:9},prisms:[3,7]},
 {cups:[2],map:['.0F0.','S1.2M','.0B0.'],pairs:[[5,9]],prisms:[3,11],locks:{12:5}},
 {cups:[2],map:['21F03','02132','S1B3M'],gears:[[1,8],[3,6]],locks:{7:10,12:14},prisms:[9,11],pairs:[[10,14]]},
 {cups:[2],map:['S0F3M','1F0F2','M3B1S'],prisms:[3,5,13],gears:[[1,8],[3,6]],locks:{6:0,8:4,12:10},pairs:[[0,4],[10,14]],song:[0,4,12,10,14,12]}
]
let chapter=0,unlocked=1,scene,cells,rot,buds,bank,flow,echo,played,flash,used,complete=false
const px=i=>340+130*(i%5),py=i=>300+130*Math.floor(i/5)
const aim=(i,d)=>{let j=i+[-5,1,5,-1][d];return j<0||j>=15||Math.abs(i%5-j%5)>1?-1:j}
const flower=i=>'SMB'.includes(cells[i]),need=i=>({S:1,M:2,B:3})[cells[i]]
const full=i=>buds[i]===need(i)
const locked=i=>scene.locks?.[i]!=null&&!bank[scene.locks[i]]
const ports=i=>cells[i]==='F'?[rot[i],(rot[i]+2)%4]:[rot[i]]
const colorOf=b=>b===1?sun:b===2?moon:ivory
const notes=[0,2,4,5,7,9,11,12,14,16,17,19,21,23,24]
function saveWind(){
 try{localStorage.windV2=JSON.stringify({chapter,unlocked,complete,night,cloud,wind,rot,buds,bank,wet,plant,flies,seed:seed?.i})}catch{}
}
function start(n,s){
 reset();chapter=n;scene=scenes[n];cells=scene?.map.join('')||''
 rot=Array.from(cells,c=>c==='F'?0:Number(c)||0)
 buds=Array(15).fill(0);bank=Array(15).fill(false)
 flow=[];echo=null;played=0;flash=null;used=-10
 if(s){
  night=s.night;shade=+night;cloud=from=s.cloud;wind=s.wind
  if(n){rot=s.rot;buds=s.buds;bank=s.bank}
  else{wet=s.wet;plant=s.plant;flies=s.flies;if(s.seed!=null)seed={i:s.seed,old:s.seed,born:-2,start:-2}}
 }
 saveWind()
}
function resume(){
 let s
 try{s=JSON.parse(localStorage.windV2)}catch{}
 if(s&&Number.isInteger(s.chapter)&&s.chapter>=0&&s.chapter<scenes.length){
  unlocked=s.unlocked;complete=s.complete;start(s.chapter,s)
 }else start(0)
}
function turn(i){
 if(locked(i)){mark(px(scene.locks[i]),py(scene.locks[i]));tone(-7);return}
 let group=scene.gears?.find(a=>a.includes(i))||[i]
 for(let j of group)rot[j]=(rot[j]+1)%4
 tone(2+rot[i]*3);mark(px(i),py(i))
}
function water(){
 rain=used=t;spin=cloud;flow=[]
 let source=cloud*2
 tone(17);tone(12,.12)
 if(!scene.cups.includes(source)){mark(px(source),257);tone(-10,.25);return}
 let queue=[[source,night?2:1,0,-1]],seen=new Set(),hits={}
 for(let [i,b,step,origin] of queue){
  if(i<0||cells[i]==='.'||seen.has(i+':'+b))continue
  seen.add(i+':'+b)
  flow.push({i,b,step,origin})
  if(locked(i))continue
  if(flower(i)){hits[i]=(hits[i]||0)|b;continue}
  if(scene.prisms?.includes(i))b=3-b
  for(let d of ports(i))queue.push([aim(i,d),b,step+1,i])
 }
 for(let k of Object.keys(hits)){
  let i=+k,pair=scene.pairs?.find(a=>a.includes(i))
  if(pair&&!pair.every(j=>hits[j]&need(j)))continue
  let next=buds[i]|(need(i)&hits[i])
  if(next!==buds[i]){buds[i]=next;tone(notes[i],.1*flow.find(f=>f.i===i).step+.2,1.3)}
 }
}
function sing(){
 echo=t;played=0;flash=null
 scene.song.forEach((i,k)=>tone(notes[i],.45+k*.66,.57))
}
function strike(i){
 if(!scene.song||echo===null||t<echo+.45+scene.song.length*.66){mark(px(i),py(i));tone(notes[i]);return}
 flash={i,time:t};tone(notes[i])
 if(i!==scene.song[played]){tone(-12,.15);played=0;echo=null;mark(1060,272);return}
 played++
 if(played===scene.song.length)win()
}
function win(){
 finale=t;seed=null
 unlocked=Math.max(unlocked,Math.min(chapter+1,scenes.length-1))
 if(chapter===scenes.length-1)complete=true
 saveWind()
 ;[0,4,7,12,16,19,24,28].forEach((n,i)=>tone(n,.3+i*.23,2.8))
}
function harvest(){
 let all=true
 for(let i=0;i<15;i++)if(flower(i)){
  if(full(i))bank[i]=true
  else all=false
 }
 if(all){
  if(scene.song)sing()
  else win()
 }
}
function node(i){
 let x=px(i),y=py(i),c=cells[i]
 if(c==='.')return
 let hot=target(x,y,51,()=>locked(i)?turn(i):flower(i)?strike(i):turn(i))
 island(x,y+24,.44)
 disk(x,y,38,ink);ring(x,y,38,hot?ivory:'#cca371',3)
 if(scene.cups.includes(i)){
  path('M'+(x-25)+' 248q25 26 50 0',ink,10)
  path('M'+(x-25)+' 247q25 26 50 0',cloud*2===i?moon:ivory,5)
 }
 if(locked(i)){
  for(let j=-1;j<=1;j++)petal(x,y+26,j*.8,28,54,'#73b878')
  disk(x,y,12,ink);symbol(x,y,need(scene.locks[i])-1,.7);return
 }
 if(flower(i)){
  let b=need(i),clr=colorOf(b),hit=full(i)
  if(hit)glow(x,y,64,clr+'99')
  for(let j=0;j<10;j++)petal(x,y,j*PI/5,hit?21:11,hit?43:33,hit?clr:'#64877a')
  disk(x,y,22,ink)
  if(b===3)for(let j=0;j<2;j++){
   disk(x-10+j*20,y,9,buds[i]&(1<<j)?colorOf(1<<j):'#555572');symbol(x-10+j*20,y,j,.5)
  }
  else {ring(x,y,20,clr,2);symbol(x,y,b-1,1)}
  if(hit&&!bank[i])moth(x+15*sin(t*2+i),y-47+4*cos(t*3),clr,.63)
  if(bank[i])disk(x,y+30,5,ivory)
  return
 }
 if(scene.gears?.some(a=>a.includes(i)))for(let j=0;j<12;j++)at(x,y,j*PI/6,()=>line(0,36,0,42,'#e88461',7))
 for(let d of ports(i))at(x,y,d*PI/2,()=>{
  line(0,0,0,-43,'#6dcacc',9)
  path('M-11 -33L0 -46L11 -33',ivory,5)
 })
 disk(x,y,14,'#206176')
 if(scene.prisms?.includes(i)){

  at(x,y,0,()=>{path('M0 -19L-15 0L0 19Z',sun);path('M0 -19L15 0L0 19Z',moon)})
 }else disk(x,y,6,ivory)
}
function links(){
 for(let i=0;i<15;i++)if(cells[i]!=='.'&&!flower(i)&&!locked(i))
  for(let d of ports(i)){
   let j=aim(i,d)
   if(j>=0&&cells[j]!=='.'){
    line(px(i),py(i),px(j),py(j),'#203955bb',10)
    line(px(i),py(i),px(j),py(j),'#8bc5c5',3)
   }
  }
 for(let [a,b] of [...scene.pairs||[],...scene.gears||[]]){
  let c=flower(a)?ivory:'#ed8553'
  g.setLineDash([4,7])
  path('M'+px(a)+' '+py(a)+'Q'+(px(a)+px(b))/2+' '+(Math.max(py(a),py(b))+148)+' '+px(b)+' '+py(b),c,3)
  g.setLineDash([])
 }
 for(let [i,j] of Object.entries(scene.locks||{}))if(locked(+i)){
  line(px(i),py(i),px(j),py(j),'#39654f',4)
  for(let k=1;k<6;k++)petal(px(i)+(px(j)-px(i))*k/6,py(i)+(py(j)-py(i))*k/6,k%2?1:-1,8,20,'#529763')
 }
}
function river(){
 if(t-used<.8&&!scene.cups.includes(spin*2))fade(1-(t-used)/.8,()=>{
  for(let i=0;i<13;i++){
   let x=X[spin]+sin(i*51)*62,y=215+(t-used)*360+i*6
   line(x,y,x,y+18,moon,3)
  }
 })
 links()
 for(let i=0;i<15;i++)node(i)
 for(let {i,b,step,origin} of flow){
  let f=(t-used-.1*step)*3
  if(f<0||f>2.6)continue
  let x=px(i),y=py(i),u=origin<0?x:px(origin),v=origin<0?205:py(origin)
  fade(1-f/2.6,()=>{
   line(u,v,u+(x-u)*Math.min(1,f),v+(y-v)*Math.min(1,f),colorOf(b),9)
   if(f>1)ring(x,y,24+12*f,colorOf(b),4)
  })
 }
 if(scene.song&&echo!==null){
  let f=(t-echo-.45)/.66,k=Math.floor(f)
  if(k>=0&&k<scene.song.length){
   let i=scene.song[k]
   glow(px(i),py(i),92,'#fff9c9ee');ring(px(i),py(i),42+20*(f-k),ivory,5)
  }
  scene.song.forEach((i,j)=>{
   let x=600+(j-(scene.song.length-1)/2)*36
   disk(x,72,9,ink);ring(x,72,9,ivory)
   if(j<played||j===k)disk(x,72,6,ivory)
  })
 }
 if(flash&&t-flash.time<.45)fade(1-(t-flash.time)/.45,()=>ring(px(flash.i),py(flash.i),50,ivory,5))
}
function chapters(){
 for(let i=0;i<scenes.length;i++){
  let x=600+(i-4.5)*58
  disk(x,706,13,'#182442aa')
  if(i<=unlocked){
   if(target(x,706,28,()=>start(i))||i===chapter)ring(x,706,18,ivory,2)
   disk(x,706,i===chapter?8:5,i===chapter?sun:ivory)
   if(complete&&i===9)ring(x,706,11,sun)
  }
 }
}


