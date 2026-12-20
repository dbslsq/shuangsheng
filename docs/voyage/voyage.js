const white='#fff4cf',gold='#ffc46d',dark='#172139',mint='#65f5d2',colors=['#34445e','#ff646b','#60ee96','#ffde60','#61aaff','#ff81ea','#68f4ff','#fffde6']
const pitches=[0,4,7,9,12,16,19,24]
let s,level,max=0,won=0,started,pulse,drag=null,lastSave='',lastMove=-2,originCell,beam
const ease=x=>Math.min(1,Math.max(0,x)),mix=(a,b,x)=>a+(b-a)*ease(x)
function rect(x,y,w,h,c,r=0){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()}
function poly(points,c,w=0){path('M'+points.map(p=>p.join(' ')).join('L')+'Z',c,w)}
function star(x,y,r,c,n=4){
 let a=[]
 for(let i=0;i<2*n;i++){let q=PI*i/n,z=i%2?r*.32:r;a.push([x+z*sin(q),y-z*cos(q)])}
 poly(a,c)
}
function spark(x,y,c=gold,n=7){pulse={x,y,c,start:t};tone(n)}
function aura(x,y,r,c=gold){glow(x,y,r*1.8,c+'44');ring(x,y,r+3*sin(t*3),c+'99',2)}
function day(...c){rect(0,0,1200,760,grad(0,760,...c))}
function dust(count=75){
 for(let i=1;i<count;i++)fade(.5+.36*sin(t*1.5+i),()=>disk(i*337%1200+7*sin(t*.4+i),i*91%640+8*cos(t+i),i%3*.72+.65,white))
}
function ridge(y,h,c,seed){
 let a=[[0,760]]
 for(let x=0;x<1250;x+=42)a.push([x,y+h*(sin(x*.011+seed)+.45*cos(x*.04+seed)+.35*sin(x*77))])
 poly([...a,[1240,760]],c)
}
function bolt(x,y,r=6){disk(x,y,r,dark);ring(x,y,r,gold,1.5);line(x-r*.4,y+r*.4,x+r*.4,y-r*.4,gold,1.4)}
function save(){
 let json=JSON.stringify({level,max,s})
 if(lastSave!==json){try{localStorage.voyage1=json}catch{}lastSave=json}
}
function begin(i,stored){
 level=i;won=0;started=t;drag=null;pulse=null;lastMove=-2;
 s=stored?.s??{round:0,got:[],weights:0,light:0,cell:i===5?8:20,route:[0]}

 save()
}
function victory(){
 if(won)return
 won=t;s.finished=true;max=Math.max(max,level+1)
 ;[0,7,12,16,19,24].forEach((a,i)=>tone(a,i*.13,1.8))
 save()
}
function stage(){s.round++;s.got=[];s.route=[0];tone(12);tone(19,.14);started=t}
function frameButton(x,y,r,fn,c){
 let hot=target(x,y,r+9,fn)
 disk(x,y,r+4,dark);ring(x,y,r+1,c,2)
 if(hot||sin(t*3)>.6)ring(x,y,r+6,c+'77',2)
}
function fireButton(x,y,r,fn,c){
 frameButton(x,y,r,fn,c)
 disk(x,y,r-5,grad(y-r,y+r,c,'#b55647'));ring(x,y,r-9,white+'88',2)
 star(x,y,r*.55,white)
}
function starsBar(n){
 for(let i=0;i<n;i++)star(600+(i-(n-1)/2)*39,54,13,i<s.got.length?gold:'#ffffff50')
}
// The moving light samples the same position that was last painted.
function harbor(){
 day('#101e43','#4b5d8c','#fe9e83');dust()
 glow(888,154,150,'#ffdf9d77');disk(888,154,53,white)
 ridge(352,46,'#37436b',3);ridge(392,30,'#253558',12)
 rect(0,410,1200,350,grad(410,760,'#2e7190','#0b1a36'))
 for(let i=0;i<200;i++){
  let u=i*427%1240-45+12*cos(t+i),v=415+i*29%340
  line(u,v,u+20+i%58,v,Math.abs(u-865)<55?'#ffdc9866':'#82dfef38',2)
 }
 let boats=s.round?[215,485,734,1015]:[300,900]
 beam=600+465*sin((t-started)*(s.round?1.22:.85)-1.35)
 let bx=beam,near=boats.findIndex((x,i)=>!s.got.includes(i)&&Math.abs(bx-x)<74)
 poly([[600,172],[bx-69,482],[bx+69,482]],grad(165,487,'#fff7c5ad','#fff2b338'))
 disk(bx,479,72,'#fffbc442',14)
 line(0,404,1200,404,'#e6e1bd55',2)
 for(let i=0;i<boats.length;i++){
  let x=boats[i],lit=s.got.includes(i),hit=near===i
  target(x,432,86,shoot)
  at(x,472+5*sin(t*2+i),.045*sin(t*1.8+i),()=>{
   if(lit||hit)glow(0,-39,97,lit?'#ffbc5fbf':'#fff7d97f')
   path('M-62 -14L57 -14L38 11H-36Z',dark)
   line(-55,-10,49,-10,gold,3);line(-7,-98,-7,-14,white,3)
   path('M-13 -88Q-59 -43 -48 -22H-13Z',lit?gold:'#bedce4')
   path('M-1 -83L39 -22H-1Z',lit?'#ff8773':'#7995bc')
   star(-7,-105,hit?20:14,lit?gold:hit?white:'#b3ddff')
   if(!lit)ring(-7,-105,22,hit?gold:'#fff9dd80',2)
  })
 }
 poly([[542,397],[574,185],[626,185],[658,397]],white)
 for(let i=0;i<3;i++)poly([[568-i*10,226+60*i],[632+i*10,226+60*i],[638+i*10,258+60*i],[562-i*10,258+60*i]],'#e65b51')
 path('M502 413L538 378L638 372L698 413Z',dark)
 rect(550,188,100,13,dark,4);path('M545 136L600 93L655 136Z',dark);line(600,94,600,76,gold,3)
 glow(600,165,88,'#fff6a1dd');disk(600,166,26,white);target(600,164,58,shoot)
 if(near>=0)aura(600,606,54)
 fireButton(600,606,44,shoot,near>=0?gold:'#dc8358')
 starsBar(boats.length)
 function shoot(){
  if(near<0||s.got.includes(near)){spark(bx,473,'#bce7ff',-8);return}
  s.got.push(near);spark(boats[near],366,gold,7+s.got.length*3)
  if(s.got.length===boats.length){if(s.round)victory();else stage()}
 }
}
function weightValue(){return [1,2,4].reduce((sum,w,i)=>sum+((s.weights>>i&1)*w),0)}
function weights(y){
 for(let i=0;i<3;i++){
  let x=level===5?473+i*116:435+i*165,on=s.weights>>i&1,v=1<<i
  let hot=target(x,y,52,()=>{
   s.weights^=1<<i;tone(1+i*4)
   if(level===1){
    let k=weightValue(),order=s.round?[2,7,4,1,6]:[1,3,5]
    if(k===order[s.got.length]){
     s.got.push(k);spark(824,147+k*58,white,10+k)
     if(s.got.length===order.length){if(s.round)victory();else stage()}
    }
   }
  })
  at(x,y+(on?6:-5),0,()=>{
   disk(0,33,48,'#0b142866',9)
   ring(0,-24,14,on?gold:white,7)
   path('M-27 -20H27L43 31H-43Z',on?'#b36339':dark)
   path('M-27 -20H27L43 31H-43Z',hot||on?gold:'#aa8c6e',3)
   for(let a=0;a<v;a++)disk((a-(v-1)/2)*13,6,4.5,on?white:gold)
   if(on)line(-28,41,28,41,gold,4)
  })
 }
}
function desert(){
 day('#412659','#eb7360','#ffd791')
 glow(230,205,212,'#ffd18088');disk(230,205,84,'#ffdd98')
 for(let i=0;i<3;i++)path('M0 '+(403+i*63)+'Q315 '+(240+i*120)+' 622 '+(435+i*60)+'T1200 '+(410+i*84)+'V760H0Z',['#ce6551','#934456','#442744'][i])
 for(let x of [76,147,1040,1117]){
  let y=320+66*sin(x)
  rect(x-18,y,36,362,'#3a2542')
  rect(x-28,y,56,22,'#3a2542',4);poly([[x-19,y],[x,y-55],[x+19,y]],'#3a2542')
 }
 dust(43)
 let order=s.round?[2,7,4,1,6]:[1,3,5],k=weightValue()
 for(let i=0;i<8;i++){
  let y=147+i*58;line(433,y,818,y,'#ffefcd42',1.6);disk(820,y,4,white)
  if(i===order[s.got.length]){aura(823,y,28);star(823,y,22,white)}
  else if(s.got.includes(i))star(823,y,14,gold)
 }
 at(582,147+k*58+sin(t*2)*3,0,()=>{
  for(let i of [-1,1])line(i*36,-25,i*20,9,white,2)
  disk(0,-56,61,'#ffcd74',58);disk(0,-56,43,'#cf5344',58);disk(0,-56,18,'#ffe9a6',58)
  rect(-30,-8,60,23,dark,5);line(-31,-8,31,-8,gold,4)
  for(let j=0;j<k;j++)disk((j-(k-1)/2)*7,4,2.4,gold)
 })
 weights(627)
}
// Each filter adds one primary light. The windows keep completed mixtures.
function jewel(x,y,r,b){
 disk(x,y,r+3,dark);ring(x,y,r,gold,2)
 for(let i=0;i<3;i++)at(x,y,i*tau/3,()=>{petal(0,0,0,r*.85,r*.91,b>>i&1?colors[1<<i]:'#46526a')})
 disk(x,y,r*.44,colors[b]);ring(x,y,r*.44,white,1.5)
}
function glass(){
 day('#17142e','#42275c','#0e172e')
 for(let i=0;i<9;i++){
  let x=i*150
  at(x,540,0,()=>{
   path('M-63 0V-312Q-63 -383 0 -433Q63 -383 63 -312V0Z','#283567')
   path('M-63 0V-312Q-63 -383 0 -433Q63 -383 63 -312V0Z','#ae8b69',4)
   for(let j=0;j<5;j++)poly([[0,-j*70],[-52,-36-j*70],[0,-72-j*70],[52,-36-j*70]],['#79558a','#395687','#52528a'][(j+i)%3])
  })
 }
 dust()
 let order=[3,6,5,7,4],want=order[s.got.length]
 for(let j=0;j<5;j++){
  let x=360+j*120
  if(j===s.got.length)aura(x,117,49,white)
  if(j<s.got.length)star(x,117,29,colors[order[j]])
  else jewel(x,117,36,order[j])
 }
 disk(600,352,175,dark);ring(600,352,164,gold,3)
 for(let j=0;j<16;j++)petal(600,352,j*PI/8+t*.036,52,157,colors[s.light])
 glow(600,352,151,colors[s.light]+'aa')
 if(s.light===want)aura(600,352,85,white)
 frameButton(600,352,75,()=>{
  if(s.light!==want){spark(600,352,'#ffa18c',-6);return}
  spark(360+s.got.length*120,117,colors[want],9+s.got.length*3)
  s.got.push(want)
  if(s.got.length===order.length)victory()
 },gold)
 jewel(600,352,71,s.light)
 for(let i=0;i<3;i++){
  let x=365+i*235,c=colors[1<<i],on=s.light>>i&1
  if(on){line(x,583,600,460,c,5);glow(x,583,86,c+'88')}
  frameButton(x,583,47,()=>{s.light^=1<<i;tone(4+i*5)},on?white:c)
  disk(x,583,on?41:28,c)
  if(on)star(x,583,16,white)
 }
}
const floes=[
 ['.*#..','...#.','..**.','#...*','....#'],
 ['.*.*#','.*.#*','##...','.....','....#']
]
const dirs=[[0,-1],[1,0],[0,1],[-1,0]]
function board(){
 let final=level===5
 return final?{n:3,x:113,y:480,w:70,map:'....#....'}:{n:5,x:388,y:132,w:106,map:floes[s.round].join('')}
}
function glide(i,d){
 let {n,map}=board(),[dx,dy]=dirs[d],u=i%n+dx,v=Math.floor(i/n)+dy
 return u<0||u>=n||v<0||v>=n||map[v*n+u]==='#'?i:v*n+u
}
const keys={0:1,2:2,6:4}
function slide(d){
 if(won||!(level===3||level===5)||glide(s.cell,d)===s.cell)return
 let {map,n,w,x,y}=board()
 originCell=s.cell;lastMove=t
 while(glide(s.cell,d)!==s.cell){
  s.cell=glide(s.cell,d)
  if(map[s.cell]==='*'&&!s.got.includes(s.cell)){
   s.got.push(s.cell);spark(x+w*(s.cell%n),y+w*Math.floor(s.cell/n),mint,10+2*s.got.length)
  }
 }
 if(level===5&&keys[s.cell])s.light^=keys[s.cell]
 tone(4+s.cell%7)
 if(level===3&&s.got.length===map.split('*').length-1){
  if(s.round)victory()
  else {stage();s.cell=20;lastMove=-3}
 }
 save()
}
function iceGrid(){
 let {map,n,w,x,y}=board(),k=w/106
 let xy=i=>[x+w*(i%n),y+w*Math.floor(i/n)]
 for(let i=0;i<n*n;i++){
  let [u,v]=xy(i),c=map[i]
  rect(u-w*.47,v-w*.47,w*.94,w*.94,c==='#'?dark:level===5?'#30405b':'#8cdbdc',12)
  if(c==='#'){poly([[u-w*.4,v+w*.28],[u,v-w*.39],[u+w*.41,v+w*.28]],'#44658d');continue}
  if(level===3){
   line(u-w*.38,v-w*.18,u-w*.18,v-w*.38,'#dffcff',4)
   if(c==='*'&&!s.got.includes(i)){disk(u,v,28,'#378398');star(u,v,25,white)}
  }else if(keys[i]){
   let b=keys[i]
   disk(u,v,23,colors[b]);if(s.light&b)ring(u,v,29,white,3)
  }
  let dx=u-xy(s.cell)[0],dy=v-xy(s.cell)[1]
  if((dx===0)!==(dy===0)){
   let d=dx>0?1:dx<0?3:dy>0?2:0
   if(glide(s.cell,d)!==s.cell){
    let hot=target(u,v,w*.49,()=>slide(d))
    if(hot)ring(u,v,w*.39,white,3)
    if(Math.abs(dx+dy)===w)disk(u,v+w*.34,3+sin(t*4),white)
   }
  }
 }
 let [u,v]=xy(s.cell),[a,b]=xy(originCell??s.cell),z=ease((t-lastMove)*4)
 at(mix(a,u,z),mix(b,v,z),0,()=>{
  if(level===5){disk(0,0,28,dark);ring(0,0,29,white,4);star(0,0,23,colors[s.light]===colors[0]?white:colors[s.light]);return}
  disk(0,8,41,'#21546755',35)
  disk(0,-2,34,dark,40);disk(0,6,27,white,30)
  for(let j of [-1,1]){disk(j*12,-9,5,dark);disk(j*16,33,11,gold,6)}
  poly([[-8,0],[8,0],[0,8]],'#e3854d')
  line(-29,14,30,14,'#ed594c',10);line(20,15,34,30,'#ed594c',9)
 },k)
}
function glacier(){
 day('#0f375f','#6bd3c8','#bedee5')
 for(let i=0;i<38;i++){
  let x=i*33
  line(x,0,x+110,170+64*sin(i*.24+t*.5),'#74ffcb17',25)
 }
 dust();ridge(355,117,'#a4e9ed',4);ridge(459,98,'#5286ac',7);ridge(617,39,'#244660',2)
 rect(318,62,564,564,'#183b59',34)
 iceGrid()
 for(let i=0;i<2;i++)star(260,304+i*60,22,i<=s.round?white:'#08294655')
}
const webs=[
 {nodes:[[311,500],[600,192],[889,500],[600,346]],edges:[[0,1],[1,2],[2,3],[3,0],[0,2]]},
 {nodes:[[290,541],[293,270],[600,129],[907,270],[910,541],[600,402]],edges:[[0,1],[1,2],[2,3],[3,4],[4,0],[0,5],[5,3],[1,5],[5,4],[1,3]]},
 {nodes:[[600,3,3],[320,1,5],[408,6,6],[795,0,7],[901,5,4]],edges:[[0,1],[1,2],[2,0],[0,3],[3,4],[4,0]]}
]
const last=()=>s.route[s.route.length-1]
function used(a,b){
 return s.route.some((v,i,r)=>i&&((r[i-1]===a&&v===b)||(r[i-1]===b&&v===a)))
}
function possible(web,a,b){return web.edges.some(e=>e.includes(a)&&e.includes(b))&&a!==b&&!used(a,b)}
function trace(i){
 let web=webs[level===5?2:s.round]
 if(!possible(web,last(),i)){if(i===s.route.at(-2)&&level===4)back();else tone(-8);return}
 s.route.push(i);tone(pitches[s.route.length%8])
 if(s.route.length>web.edges.length){
  if(level===4&&!s.round)stage()
  else victory()
 }
}
function back(){if(s.route.length>1){s.route.pop();tone(-4);save()}}
function trails(web,points){
 for(let [a,b] of web.edges){
  let done=used(a,b)
  line(...points[a],...points[b],done?gold:'#ccf7df66',done?6:3)
  if(done){
   let k=(t*.6+a*.2)%1
   disk(mix(points[a][0],points[b][0],k),mix(points[a][1],points[b][1],k),4,white)
  }
 }
}
function forest(){
 day('#0a1a32','#18625a','#082433');dust()
 for(let i=0;i<20;i++){
  let x=i*79-100
  at(x,740,.12*sin(i),()=>{
   path('M-41 0Q10 -375 -25 -810H6Q28 -289 41 0Z','#08183155')
   for(let h=0;h<9;h++)petal(0,-h*84,h%2?1:-1,36,89,'#102d365e')
  })
 }
 for(let i=0;i<140;i++){
  let x=i*43%1200,y=(i*127%500)+133
  if(x<190||x>1010||y>580)petal(x,y+95,sin(i)*1.1,57,110,i%2?'#164a44':'#0c353b')
  fade(.4+.39*sin(t+i),()=>disk(x+16*sin(t+i),y+12*cos(i+t),2,gold))
 }
 let web=webs[s.round]
 trails(web,web.nodes)
 web.nodes.forEach(([x,y],i)=>{
  let current=i===last(),ok=possible(web,last(),i)
  target(x,y,50,()=>trace(i))
  disk(x,y,29,'#102338');ring(x,y,30,ok?white:'#7ba29c',2)
  if(current){glow(x,y,87,'#ffd29199');aura(x,y,40)}
  star(x,y,current?26:17,current?gold:ok?white:'#749999',5)
 })
 if(s.route.length>1)icon(142,54,back,'M-12 -4H4Q14 -4 11 6Q9 11 1 11M-5 -11L-12 -4L-5 3')
}
function flight(){
 day('#0b1736','#5d4077','#f79887');dust(164)
 ridge(413,45,'#4e406b',7);ridge(459,29,'#252946',4)
 let web=webs[2],Y=k=>112+k*39,pts=web.nodes.map(([x,k])=>[x,Y(k)])
 let y=Y(weightValue())
 beam=600+375*sin((t-started)*1.03)
 let pick=web.nodes.findIndex(([x,k,b],i)=>possible(web,last(),i)&&k===weightValue()&&b===s.light&&Math.abs(beam-x)<68)
 for(let i=0;i<8;i++){
  line(228,Y(i),972,Y(i),i===weightValue()?'#fff2dd66':'#ffffff14',1)
  for(let j=0;j<i;j++)disk(143+j*9,Y(i),2.8,gold)
 }
 trails(web,pts)
 web.nodes.forEach(([x,k,b],i)=>{
  if(possible(web,last(),i))aura(x,Y(k),35,colors[b])
  jewel(x,Y(k),29,b)
  if(i===last()){ring(x,Y(k),40,white,3);star(x,Y(k)-43,11,white)}
  target(x,Y(k),40,shoot)
 })
 let col=s.light?colors[s.light]:white
 line(beam-45,y,beam+45,y,col,3);ring(beam,y,30,col,3);line(beam,y-39,beam,y+39,col,2)
 path('M0 415Q585 454 1200 415V760H0Z','#101b32')
 path('M0 415Q585 454 1200 415',gold,6)
 rect(61,435,244,234,'#18263d',26)
 iceGrid()
 weights(561)
 jewel(343,550,33,s.light)
 for(let j=0;j<8;j++)disk(480+j*31,489,7,j<weightValue()?gold:'#445068')
 line(760,553,893,553,'#6a5771',8)
 line(760,553,893,553,col,2)
 if(pick>=0)aura(952,553,66,col)
 fireButton(952,553,55,shoot,pick>=0?col:'#bd7854')
 for(let x of [38,1162])for(let y of [460,646])bolt(x,y)
 if(s.route.length>1)icon(142,54,back,'M-12 -4H4Q14 -4 11 6Q9 11 1 11M-5 -11L-12 -4L-5 3')
 function shoot(){
  if(pick<0){spark(beam,y,col,-7);return}
  spark(...pts[pick],col,16);trace(pick)
 }
}
function closing(){
 let f=ease((t-won)*1.2)
 fade(f,()=>{
  day('#101327','#382957','#b65867');dust(144)
  ridge(565,80,'#2d213f',3);ridge(664,48,'#15172c',5)
  if(level===5){
   let x=600+180*sin((t-won)*.4),y=331+23*sin(t)
   glow(x,y,302,'#ffc74e6b')
   at(x,y,-.05,()=>{
    for(let i of [-1,1])line(i*106,43,i*42,110,white,3)
    path('M-198 0L-254 -71L-236 2L-254 61Z','#ec725a')
    disk(0,0,210,gold,94);disk(0,0,209,'#d55550',64);disk(0,0,209,'#ffdf93',35)
    rect(-71,103,142,43,dark,19)
    for(let i=-2;i<=2;i++)disk(i*24,122,7,white)
    for(let i=-2;i<=2;i++)star(i*55,0,20,dark)
   })
  }else{
   glow(600,363,215,'#ffc76d99')
   for(let i=0;i<6;i++)star(600+120*cos(i*PI/3+t),363+120*sin(i*PI/3+t),16,gold)
   star(600,363,87,white,6)
  }
 })
}
const scenes=[harbor,desert,glass,glacier,forest,flight]
function init(){
 let v
 try{v=JSON.parse(localStorage.voyage1)}catch{}
 if(v&&scenes[v.level]){
  max=v.max
  if(v.s.finished&&v.level===5){begin(5,v);won=-3}
  else if(v.max>v.level&&v.s.finished)begin(v.level+1)
  else begin(v.level,v)
 }else begin(0)
}
init()
canvas.addEventListener('pointerdown',e=>{
 if(won)return
 point(e)
 drag=[mx,my];canvas.setPointerCapture(e.pointerId)
 save()
})
canvas.onpointerup=e=>{
 if(drag&&!won&&(level===3||level===5)){
  point(e)
  let dx=mx-drag[0],dy=my-drag[1],{n,w,x,y}=board()
  if(Math.hypot(dx,dy)>32&&Math.hypot(drag[0]-x-w*(s.cell%n),drag[1]-y-w*Math.floor(s.cell/n))<w*.5)
   slide(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0)
 }
 drag=null
}
canvas.onpointercancel=()=>drag=null
onkeydown=e=>{
 let d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key)
 if(d>=0)slide(d)
 if(e.key==='z'&&!won&&(level===4||level===5))back()
}
animate(()=>{
 if(won&&level<5&&t-won>1.85)begin(level+1)
 scenes[level]()
 if(pulse){
  let {x,y,start,c}=pulse,q=ease((t-start)*1.6)
  if(q<1)fade(1-q,()=>{ring(x,y,18+q*89,c,3);for(let i=0;i<10;i++)star(x+82*q*cos(i*2.4),y+82*q*sin(i*2.4),8,c)})
 }
 if(won){targets=[];closing()}
 for(let i=0;i<6;i++){
  let x=600+(i-2.5)*68
  disk(x,706,18,'#101a32cc')
  if(i<=max){
   if(target(x,706,30,()=>begin(i))||i===level)ring(x,706,22,white,2)
   if(i<max)star(x,706,13,gold)
   else disk(x,706,6,white)
  }else ring(x,706,6,'#717080',2)
 }
 controls(()=>begin(won&&level===5?0:level),'../inverse/index.html')
})




