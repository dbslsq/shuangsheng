const X=[340,600,860],sun='#ffb43b',moon='#92f7ff',ivory='#fff5cd',ink='#263156'
let night,shade,cloud,from,blow,wind,rain,wet,plant,seed,flies,bell,finale,spin,ripple
function reset(){
 night=false;shade=0;cloud=from=1;wind=1;blow=rain=bell=spin=-20
 wet=[false,false,false];plant=[false,true,false];seed=null;flies=[0,0,0];finale=0;ripple=null
}
reset()
const age=start=>Math.max(0,Math.min(1,(t-start)/.8)),smooth=x=>x*x*(3-2*x)
function mark(x,y){ripple={x,y,t}}
function puff(){
 if(finale)return
 if(cloud===0)wind=1
 if(cloud===2)wind=-1
 from=cloud;cloud+=wind;blow=t
 if(seed){seed.old=seed.i;seed.i=Math.min(2,Math.max(0,seed.i+wind));seed.start=t}
 tone(-7);tone(0,.09)
}
function shower(){
 if(chapter)return water()
 if(finale)return
 rain=t;spin=cloud
 for(let i=0;i<6;i++)tone(17-i*2,i*.07,.42)
 if(seed&&seed.i===cloud)land()
 if(plant[cloud])wet[cloud]=true
}
function land(){
 if(!seed)return
 let i=seed.i
 if(i!==1){plant[i]=true;seed=null;tone(5);mark(X[i],475)}
 else {mark(600,300);tone(-3)}
}
function awake(i){return wet[i]&&(i===1||night===(i===2))}
function touch(i){
 if(finale)return
 mark(X[i],wet[i]?374:465)
 if(!awake(i)){tone(-10);return}
 if(i===1){
  if(!seed&&(!plant[0]||!plant[2]))seed={old:1,i:1,start:t,born:t}
  tone(12);tone(19,.14)
 }else if(!flies[i]){flies[i]=1;tone(i===0?12:16);tone(24,.12)}
 else tone(7)
}
function chime(){
 if(finale)return
 bell=t;tone(7,0,2);tone(19,.02,2)
 if(chapter)return harvest()
 if(flies[0]===2&&flies[2]===2)win()
 else for(let i of [0,2])if(flies[i]===1&&awake(i))flies[i]=2
}
function symbol(x,y,i,s=1){
 at(x,y,0,()=>{
  if(!i){disk(0,0,7,ivory);for(let j=0;j<8;j++)at(0,0,j*PI/4,()=>line(0,11,0,15,ivory,2))}
  else path('M4 -13A13 13 0 1 0 12 6Q-4 8 4 -13',ivory)
 },s)
}
function sky(){
 g.fillStyle=grad(0,760,'#438dba','#ffca96','#ffe8b5');g.fillRect(0,0,1200,760)
 fade(shade,()=>{
  g.fillStyle=grad(0,760,'#131337','#55468a','#e58ca6');g.fillRect(0,0,1200,760)
  for(let i=0;i<130;i++)fade(.62+.35*sin(t+i),()=>disk(i*197%1200,i*97%480,1+i%3*.45,ivory))
 })
 for(let i=0;i<14;i++){
  let x=(i*367+t*(3+i%4))%1700-250,y=214+i*83%460
  disk(x,y,100+i*5,'#fffad829',7);disk(x+36,y-9,61,'#fffad824',10)
 }
 for(let i=0;i<3;i++){
  let d='M0 770'
  for(let x=-40;x<=1250;x+=32)d+='L'+x+' '+(455+i*94+sin(x*.014+i)*54+cos(x*.026+i)*33+18*sin(x))
  path(d+'L1200 770Z',['#74588642','#524d804f','#3339696b'][i])
 }
 let hot=target(370,87,59,()=>{night=!night;tone(night?-5:7);tone(night?2:14,.15)})
 glow(370,87,105,'#fff0aeaa')
 if(hot)ring(370,87,53,ivory)
 fade(1-shade,()=>{disk(370,87,35,ivory);for(let i=0;i<16;i++)at(370,87,i*PI/8+t*.09,()=>line(0,42,0,48,ivory,2))})
 fade(shade,()=>symbol(370,87,2,3))
}
function island(x,y,s){
 at(x,y,0,()=>{
  path('M-109 0L-90 49L-56 61L-43 93L-12 116L9 153L31 96L70 75L104 0Z',grad(0,146,'#623e57','#28274a'))
  path('M-109 0L-35 12L-52 59L-90 49Z','#ad6460')
  path('M-35 12L8 22L-12 116L-43 93L-52 59Z','#834b59')
  path('M8 22L63 9L31 96L9 153Z','#513455')
  path('M63 9L108 0L70 75L31 96Z','#332948')
  for(let i=0;i<6;i++){
   let u=-82+i*31
   path('M'+u+' 0q-16 24 -6 '+(34+i*13),'#285059',3)
   for(let j=0;j<i+2;j++)petal(u-9,20+j*14,2.5+j%2*1.4,10,17,j%2?'#44867b':'#64a17a')
  }
  disk(0,0,110,'#244358',24);disk(0,-6,109,'#468579',22);disk(0,-10,102,'#9bbe75',17)
  for(let i=0;i<26;i++){
   let u=sin(i*431)*95
   if(Math.abs(u)>41)petal(u,-5+sin(i)*8,sin(i*13)*.8,7,10+i%6*4,i%2?'#387871':'#dee888')
  }
 },s)
}
function mill(){
 island(130,463,.76)
 path('M83 453L109 311L150 311L175 453Z','#f9cf91')
 path('M133 311L150 311L175 453H145Z','#c77158')
 path('M91 325L129 268L167 325Z','#8a3946')
 path('M113 454V425A15 15 0 0 1 143 425V454Z',ink)
 line(130,269,130,172,ink,4)
 at(130,174,0,()=>{
  g.scale(cloud===2?-1:cloud===0?1:wind,1)
  path('M0 0Q23 '+(12*sin(t*4))+' 54 9L0 22Z','#ec6244')
  disk(0,0,5,sun)
 })
 let h=target(130,315,104,puff)
 at(130,315,t*.1+smooth(age(blow))*PI*1.5,()=>{
  for(let i=0;i<4;i++)at(0,0,i*PI/2,()=>{
   path('M0 -22L-23 -32L-27 -96L0 -87Z',h?ivory:'#fff0bf')
   path('M0 -75L-26 -84L-27 -96L0 -87Z','#e86c47')
   line(0,0,0,-96,'#6b4051',4)
  })
 })
 disk(130,315,14,ink);disk(130,315,9,sun)
 if(age(blow)<1)fade(sin(age(blow)*PI),()=>{
  for(let i=0;i<24;i++){
   let x=600+wind*(age(blow)*870-430)+sin(i)*230,y=178+i*37%150
   line(x,y,x+55,y,ivory,2)
  }
 })
}
function tower(){
 island(1061,463,.82)
 path('M1015 454L1026 301H1096L1107 454Z',ink)
 path('M1024 454L1034 330H1085L1091 454Z','#533e63')
 for(let i of [0,2]){
  let y=369+i*26,c=i?moon:sun
  disk(1060,y,21,ink);ring(1060,y,20,c,2)
  if(chapter?[...cells].every((c,j)=>!flower(j)||!(need(j)&(i?2:1))||full(j)):flies[i]===2){glow(1060,y,56,c+'dd');disk(1060,y,17,c)}
  symbol(1060,y,i,.83)
 }
 for(let x of [1020,1100])line(x,319,x,216,ink,9)
 path('M997 234Q1045 215 1060 165Q1076 215 1123 234Z','#86374b')
 line(998,234,1122,234,sun,5);disk(1060,165,7,sun)
 target(1060,395,58,chime)
 let h=target(1060,275,67,chime)
 at(1060,238,sin((t-bell)*18)*(1-age(bell))*.42+.04*sin(t*2),()=>{
  disk(0,65,9,'#c66647')
  path('M-31 60Q-20 53 -20 27A20 20 0 0 1 20 27Q20 53 31 60Z',h?ivory:'#ffbe49')
  path('M0 7Q17 15 11 35L18 59H31Q20 49 20 27Q20 6 0 7','#d97844')
  line(-31,60,31,60,ivory,4)
 })
 if(age(bell)<1)fade(1-age(bell),()=>ring(1060,273,35+700*age(bell),ivory,3))
 if(chapter?[...cells].some((c,i)=>flower(i)&&full(i)&&!bank[i])||[...cells].every((c,i)=>!flower(i)||full(i)):flies[0]===2&&flies[2]===2)glow(1060,274,70+10*sin(t*4),'#ffdf7688')
}
function moth(x,y,c,s){
 at(x,y,.16*sin(6*t),()=>{
  glow(0,0,44,c+'aa')
  for(let a of [-1,1]){
   petal(0,0,a*(.42+.69*sin(t*9)**2),19,26,c)
   petal(0,0,a*2,12,16,ivory)
  }
  disk(0,0,3,ink,8)
 },s)
}
function garden(i){
 const x=X[i],c=[sun,ivory,moon][i]
 island(x,503,1)
 disk(x,487,51,'#684357',12)
 if(i!==1){disk(x,534,20,ink);ring(x,534,20,c,2);symbol(x,534,i)}
 let y=wet[i]?371:467
 let h=target(x,y,wet[i]?64:53,()=>touch(i))
 if(!plant[i]){
  ring(x,468,11,ivory,1.5);line(x,478,x,486,ivory,1)
  return
 }
 if(!wet[i]){
  disk(x,477,11,'#ffdf81',14)
  line(x,480,x,456,'#235856',4)
  petal(x,466,-.9,21,35,'#297565');petal(x,460,.9,22,38,'#7acc77')
  if(h)glow(x,460,54,'#fffbc477')
  return
 }
 let a=spin===i?age(rain):1
 at(x,485,0,()=>{
  path('M0 0Q-15 -49 0 -115','#215153',7)
  for(let j=0;j<4;j++)petal(-6,-j*17-13,(j%2?1:-1)*1.06,28,52-j*5,j%2?'#26756a':'#41a379')
  at(0,-114,.09*sin(t*2+i),()=>{
   if(awake(i)){
    glow(0,0,h?86:63,c+'99')
    if(i===1){
     for(let j=0;j<26;j++)at(0,0,j*2.4+t*.07,()=>{
      let z=27+j%5*4
      line(0,0,0,-z,ivory,1.3);disk(0,-z,5,ivory)
     })
    }else for(let j=0;j<12;j++){
     petal(0,0,j*PI/6,24,49,c)
     petal(0,0,j*PI/6+.23,12,30,ivory)
    }
    disk(0,0,16,'#763c52');disk(0,0,10,c)
    if(i!==1&&!flies[i])moth(0,0,c,.68)
   }else{
    for(let j=-1;j<=1;j++)petal(0,16,j*.45,28,56,c)
    symbol(0,-10,i)
   }
  })
 },.15+.85*smooth(a))
 if(flies[i]){
  let f=flies[i]===2?smooth(age(bell)):0
  let u=x+48*sin(t*2+i),v=awake(i)?299+14*sin(t*3):416
  if(f<1)moth(u+(1060-u)*f,v+(369+i*26-v)*f-120*sin(PI*f),c,awake(i)?1:.57)
 }
}
function weather(){
 let x=X[from]+(X[cloud]-X[from])*smooth(age(blow)),y=(chapter?171:188)+sin(t*2)*5
 let hot=target(x,y,77,shower)
 at(x,y,0,()=>{
  disk(0,15,94,'#819aba',24)
  for(let [u,v,r] of [[-59,1,31],[46,-6,39],[-9,-18,52],[78,7,20]]){
   disk(u,v,r,hot?ivory:'#fff8e9')
  }
  disk(0,9,86,hot?ivory:'#fff8e9',23)
  for(let i=-1;i<=1;i++)disk(i*26,49+4*sin(t*3+i),3,'#b1faff',6)
 })
 if(!chapter&&age(rain)<1)for(let i=0;i<45;i++){
  let f=age(rain)*1.75-(i%10)*.072
  if(f>0&&f<1){
   let u=X[spin]+sin(i*36)*73,v=225+f*260
   line(u,v,u-3,v+15,'#d9ffff',2)
  }
 }
 if(seed){
  let v=smooth(age(seed.start)),u=X[seed.old]+(X[seed.i]-X[seed.old])*v
  let y=279+64*(1-age(seed.born))+sin(t*3)*6
  target(u,y,39,land)
  glow(u,y,49,'#fff1bfbf')
  at(u,y,sin(t*3)*.2,()=>{
   disk(0,10,7,'#9a473a',11);line(0,5,0,-5,ivory,3)
   for(let j=-3;j<=3;j++)at(0,-4,j*.36,()=>{line(0,0,0,-26,ivory,2);disk(0,-26,4,ivory)})
  })
 }
}
function finish(){
 let z=t-finale
 fade(z/2,()=>{g.fillStyle='#151839be';g.fillRect(0,0,1200,760)})
 for(let i=0;i<64;i++){
  let a=i*2.4+z*.27,r=(100+i*79%356)*Math.min(1,z*.54)
  glow(600+r*cos(a),357+r*.67*sin(a),8+i%3*4,i%2?'#ffda80ee':'#95ffffee')
 }
 let f=smooth(Math.min(1,z*.62))
 for(let i of [0,2])moth(1060+(600+157*cos(z+i*PI/2)-1060)*f,369+i*26+(355+125*sin(z+i*PI/2)-369-i*26)*f,i?moon:sun,1+f)
 at(600,357,z*.17,()=>{
  for(let i=0;i<20;i++)petal(0,0,i*PI/10,27,105,i%2?moon:sun)
  disk(0,0,47,ink);symbol(-19,0,0,1.15);symbol(18,0,2,1.15)
 },f)
}
resume()
canvas.addEventListener('pointerdown',()=>{if(!finale)saveWind()})
animate(()=>{
 shade+=(Number(night)-shade)*.06
 sky()
 if(chapter){
  g.fillStyle=['','#2b968928','#4354a52c','#a35c8c33','#3a236144','#4077882f','#1e644934','#a8423433','#11385542','#42206355'][chapter]
  g.fillRect(0,0,1200,760)
 }
 mill();tower()
 if(chapter)river()
 else [0,1,2].forEach(garden)
 weather()
 if(ripple)fade(1-age(ripple.t),()=>ring(ripple.x,ripple.y,8+60*age(ripple.t),ivory,2))
 if(finale){finish();targets=[]}
 if(finale&&t-finale>2.8&&chapter<scenes.length-1)start(chapter+1)
 chapters()
 controls(()=>start(finale&&chapter===scenes.length-1?0:chapter),'../voyage/index.html')
})


