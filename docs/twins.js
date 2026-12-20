const maps=[
["...../...../.SoG./...../.....","...../...../.SoG./...../....."],
["...../.ooG./.o.../.S.../.....","...../.ooG./.o.../.S.../....."],
["...../...../SooG./...../.....","...../...../.SG../...../....."],
["...../...../SooGo/...../.....","...../...../SoGo./...../....."],
["...../.ooG./.o.../.S.../.....","...../...G./...o./.Soo./....."],
["..G../..o../Soooo/....o/....o","....G/....o/Soooo/..o../..o.."],
["...../..*../..o../.SoG./.....","...../..*../..o../.SoG./....."],
["...../.*oo./...o./.SoG./.....","...../.ooG./.o.../.So*./....."],
["*oo../..o../SoooG/o..o./oooo.","..ooG/..o.o/Soooo/..o../..oo*"],
["..*../..o../GoooS/o.o../ooo..","Gooo./...o./Soooo/.o..o/.*ooo"],
["*oooG/o...o/ooS.o/..o.o/..oo*","Goo.*/..o.o/..Soo/..o../*oooo"],
["*.ooG/o.o.o/ooS.o/o...o/ooo*o","oo*oo/o...o/G.So./o.o../*oo.."]
]
const colors=['#ffba66','#61f3dd'],cream='#fff2c9',dx=[-1,1,-5,5]
let level,unlocked=0,board,state,prev,past,won,moved,dir,end
try{unlocked=Math.min(11,Math.max(0,parseInt(localStorage.twins)||0))}catch{}
function begin(i){
 level=i;unlocked=Math.max(i,unlocked)
 try{localStorage.twins=unlocked}catch{}
 board=maps[i].map(m=>m.replaceAll('/',''))
 state=prev=board.map(m=>[m.indexOf('S'),0]);past=[];won=0;moved=-1;dir=1;end=false
}
begin(unlocked)
function next(s,p,d){
 let j=p+dx[d]
 return !board[s][j]||board[s][j]==='.'||Math.abs(p%5-j%5)>1?p:j
}
function open(s,b){return [...board[s]].every((c,j)=>c!=='*'||b&(1<<j))}
function swim(d){
 if(won)return
 let q=state.map(([p,b],s)=>{let j=next(s,p,d);return [j,board[s][j]==='*'?b|1<<j:b]})
 if(q.every(([j],s)=>j===state[s][0]))return
 past.push([state,d]);prev=state;state=q;dir=d;moved=t
 tone([0,4,7,9,12][(q[0][0]+q[1][0])%5])
 if(q.every(([j,b],s)=>board[s][j]==='G'&&open(s,b))){
  won=t;[7,12,16,19].forEach((n,i)=>tone(n,i*.14,1.6))
 }
}
function undo(){if(!won&&past.length){prev=state;[state,dir]=past.pop();dir^=1;moved=t;tone(-5)}}
onkeydown=e=>{
 let d=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key)
 if(d>=0)swim(d)
 if(e.key==='z')undo()
 if(e.key==='r')begin(end?0:level)
}
function bloom(x,y,c,k){
 at(x,y,t*.05,()=>{
  for(let i=0;i<8;i++){petal(0,0,i*PI/4,20,33,c+'bb');petal(0,0,i*PI/4+.4,11,20,cream)}
  disk(0,0,8,'#14313d');ring(0,0,6,c,2)
 },k)
}
function fish(x,y,c,r,k=1){
 glow(x,y,65,c+'77')
 at(x,y,r,()=>{
  for(let a of [-1,1]){
   petal(-12,0,-PI/2+a*.39+.18*sin(t*6),13,27,c+'cd')
   petal(6,a*4,-PI/2+a*.85,10,18,c+'cc')
  }
  path('M-23 0C7 -16 21 -10 22 0C21 10 7 16 -23 0',cream)
  disk(5,0,6,c);disk(-4,2,3,c)
  for(let a of [-1,1])disk(15,a*4,1.9,'#102636')
 },k)
}
function shore(m,s){
 const X=i=>s?1092-i%5*98:108+i%5*98,Y=i=>180+98*Math.floor(i/5)
 let [p,b]=state[s],[old,was]=prev[s],c=colors[s],a=Math.min(1,(t-moved)*5),f=a*a*(3-2*a),goal=m.indexOf('G')
 for(let i=0;i<25;i++)if(m[i]!=='.')for(let d of [1,3]){
  let j=next(s,i,d)
  if(i!==j){line(X(i),Y(i),X(j),Y(j),c+'22',7);line(X(i),Y(i),X(j),Y(j),c+'aa',1.6)}
 }
 for(let i=0;i<25;i++)if(m[i]!=='.'){
  let x=X(i),y=Y(i),d=dx.findIndex((_,d)=>next(s,p,d)===i&&p!==i)
  disk(x,y,10,'#10313a');ring(x,y,10,c,1.5);disk(x,y,d>=0?5:3,d>=0?cream:c)
  if(d>=0&&!won){
   let z=t%1.6/1.6
   fade(1-z,()=>ring(x,y,12+19*z,c))
   glow(x,y,36,c+'66')
   if(target(x,y,45,()=>swim(d)))ring(x,y,36,cream,2)
  }
  if(i===goal){
   ring(x,y,38,c+'99');glow(x,y,76,c+'55')
   if(open(s,b))bloom(x,y,c,p===i?1.2:1)
   else for(let j=-1;j<=1;j++)petal(x,y+13,j*.4,18,36,c+'cc')
  }
  if(m[i]==='*'){
   let z=b>>i&1?(was>>i&1?1:Math.min(1,(t-moved)*1.5)):0
   if(z<1)at(x+(X(goal)-x)*z,y+(Y(goal)-y)*z-52*sin(z*PI),t*.45,()=>{
    glow(0,0,40,'#fff5bcaa');for(let k=0;k<4;k++)petal(0,0,k*PI/2,10,21,cream)
   })
  }
 }
 let r=dir<2?(dir===s?PI:0):dir===2?-PI/2:PI/2
 let n=old===p?sin(a*PI)*10:0
 if(t-moved<.65)fade(1-(t-moved)/.65,()=>ring(X(old),Y(old),16+(t-moved)*54,c))
 fish(X(old)+(X(p)-X(old))*f+cos(r)*n,Y(old)+(Y(p)-Y(old))*f+sin(r)*n+2*sin(t*3),c,r)
 if(won)fade(1-(t-won)/1.4,()=>ring(X(p),Y(p),42+120*(t-won),cream,2))
}
function pond(){
 g.fillStyle=grad(0,760,'#081729','#13454a');g.fillRect(0,0,1200,760)
 glow(600,280,550,'#248e9455')
 for(let i=0;i<430;i++){
  let x=i*397%1200,y=i*107%760
  line(x,y,x+35,y,'#ade5d415')
  if(i%3===0){x=600+sin(i*73)*21;y=113+i*1.25;line(x-16,y,x+16,y,'#ffe5a62a')}
 }
 for(let i=0;i<86;i++){
  let x=i*367%1200,y=i%2?655+135*sin(i)**2:100-133*sin(i)**2
  if(Math.abs(x-600)<245||y<110&&(x<130||x>920))continue
  at(x,y,0,()=>{
   g.scale(1,.63);g.rotate(i*42)
   g.beginPath();g.moveTo(0,0);g.arc(0,0,64,.25,6);g.closePath();g.fillStyle=grad(-64,64,'#216259','#061c2b');g.fill()
   for(let j=.45;j<6;j+=.5)line(0,0,61*cos(j),61*sin(j),'#b4edbd22')
  },.55+.72*sin(i*27)**2)
 }
 glow(600,68,100,'#ffe0ac55');disk(600,68,29,cream);ring(600,68,36,cream+'88')
}
pond()
const bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height;bg.getContext('2d').drawImage(canvas,0,0)
animate(()=>{
 g.drawImage(bg,0,0,1200,760)
 for(let i=0;i<90;i++)fade(.52+.44*sin(i+t*2),()=>disk(i*317%1180+9*sin(t+i),(i*73+760-t*4%760)%760,1+i%2,cream))
 if(won&&t-won>1.45){if(level===11)end=true;else begin(level+1)}
 if(!end)board.forEach(shore)
 else{
  bloom(600,355,cream,2)
  colors.forEach((c,s)=>{let a=t*.7+PI*s;fish(600+154*cos(a),355+154*sin(a),c,a+PI/2,1.7)})
 }
 controls(()=>begin(end?0:level),'wind/index.html')
 if(past.length&&!won)icon(992,54,undo,'M-12 -4H4Q14 -4 11 6Q9 11 1 11M-5 -11L-12 -4L-5 3')
 maps.forEach((_,i)=>{
  let x=600+(i-5.5)*42
  disk(x,701,level===i?5:3,i<=unlocked?cream:'#557986')
  if(i<=unlocked&&(target(x,701,21,()=>begin(i))||level===i))ring(x,701,12,cream)
 })
})

