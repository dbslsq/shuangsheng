const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
let env={assert,console}
vm.runInNewContext(fs.readFileSync('docs/inverse/model.js','utf8')+`
function shortest(m){
 const start=initial(m),seen=new Set([stamp(start)])
 let q=[start]
 for(let d=0;q.length;d++){
  const next=[]
  for(const s of q){
   if(solved(m,s))return d
   for(let i=0;i<4;i++){
    const v=move(m,s,i),k=stamp(v)
    if(!seen.has(k)){seen.add(k);next.push(v)}
   }
  }
  q=next
 }
 throw Error('unsolvable')
}
chambers.forEach((m,i)=>{
 let d=shortest(m)
 console.log(i+1,d)
 assert.equal(d,[5,6,8,11,13,17,7,9,13,12,15,19][i])
})
`,env)
