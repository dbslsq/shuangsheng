// Each of the four keys drives the same shaft in every active chamber.
const shafts=[[0,1,4,3],[1,2,5,4],[3,4,7,6],[4,5,8,7]]
const steps=[-1,1,-3,3]
const delta=[-1,-5,5,1]
function rotate(a,d){
 let b=a.split(''),q=shafts[d]
 q.forEach((j,k)=>b[q[(k+1)%4]]=a[j])
 return b.join('')
}
function fall(a,d,map){
 const b=a.slice(),v=delta[d]
 const order=a.map((_,i)=>i).sort((i,j)=>v*(a[j]-a[i]))
 for(let i of order){
  let p=b[i]
  for(;;){
   let j=p+v
   if(j<0||j>=25||Math.abs(j%5-p%5)>1||map[j]==='#'||b.includes(j))break
   p=j
  }
  b[i]=p
 }
 return b
}
function move(m,s,d){
 let p=(s.p+steps[d]+8)%8
 return {g:m.target?rotate(s.g,d):'',a:m.map?fall(s.a,d,m.map):[],p:m.dial?p:0,l:m.dial?s.l^(1<<p):0}
}
function initial(m){return {g:m.g||'',a:m.a||[],p:m.p||0,l:m.l||0}}
function matches(m,s){
 return [!m.target||m.target===s.g,!m.map||s.a.every((j,i)=>j===m.goals[i]),!m.dial||(s.l===255&&(m.home==null||s.p===m.home))]
}
function solved(m,s){return matches(m,s).every(Boolean)}
function stamp(s){return s.g+';'+s.a.join(',')+';'+s.p+';'+s.l}

const chambers=[
 {target:'111222333',g:'123312132'},
 {target:'112132233',g:'332322111'},
 {target:'123454321',g:'231214453'},
 {map:'...#........##...#..#....',a:[23,24],goals:[21,0]},
 {map:'.......#..#.....#....#.#.',a:[0,12],goals:[22,14]},
 {map:'...........#.........#...',a:[23,19,24],goals:[22,5,20]},
 {dial:true,l:70,p:5},
 {dial:true,l:131,p:3,home:0},
 {map:'...#........##...#..#....',a:[23,24],goals:[21,0],target:'112212222',g:'222112122'},
 {target:'332121123',g:'132123213',dial:true,l:153,p:5},
 {map:'...#........##...#..#....',a:[23,24],goals:[21,0],dial:true,l:70,p:5},
 {map:'.......#..#.....#....#.#.',a:[0,12],goals:[22,14],target:'111121111',g:'211111111',dial:true,l:70,p:5}
]
