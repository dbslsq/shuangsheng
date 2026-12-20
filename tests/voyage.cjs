const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const noop=()=>{},g=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
let ctx={assert,console,document:{querySelector:()=>({style:{},addEventListener:noop,getContext:()=>g})},performance:{now:()=>1000},window:{},requestAnimationFrame:noop,localStorage:{},Path2D:class{}}
vm.runInNewContext(['docs/water.js','docs/voyage/voyage.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')+`
function press(x,y){
 targets=[];scenes[level]();mx=x;my=y
 assert(hit(),'miss '+level+' '+x+','+y)
 hit().fn();save()
}
function checked(){
 assert(won,'level '+level+' '+JSON.stringify(s))
 console.log('passed',level+1)
 t+=3
 if(level<5)begin(level+1)
}
for(let x of [300,900,215,485,734,1015]){
 t=started+(Math.asin((x-600)/465)+1.35)/(s.round?1.22:.85)
 press(600,606)
}
checked()
function load(k){
 for(let i=0;i<3;i++)if((s.weights^k)&1<<i)press(level===5?473+i*116:435+i*165,level===5?561:627)
}
for(let k of [1,3,5,2,7,4,1,6])load(k)
checked()
for(let b of [3,6,5,7,4]){
 for(let j=0;j<3;j++)if((s.light^b)&1<<j)press(365+235*j,583)
 press(600,352)
}
checked()
function move(str){
 for(let d of str){
  let {x,y,n,w}=board(),i=glide(s.cell,+d)
  press(x+i%n*w,y+Math.floor(i/n)*w)
  t+=.4
 }
}
move('1031230');init();assert.equal(s.round,1);move('1030132121010');checked()
for(let i of [1,2,3,0,2,1,2,3,1,5,3,4,5,0,4])press(...webs[s.round].nodes[i])
checked()
for(let [j,seq] of ['30','13','20','2','01','2032'].entries()){
 let [x,k,b]=webs[2].nodes[[1,2,0,3,4,0][j]]
 move(seq);assert.equal(s.light,b)
 load(k);t=started+(Math.asin((x-600)/375)+tau*(j+1))/1.03
 press(952,553)
 assert.equal(s.route.length,j+2)
}
checked()
`,ctx)

