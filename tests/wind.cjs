const vm=require('node:vm'), fs=require('node:fs'),assert=require('node:assert/strict')
const scripts=['river','wind'].map(f=>fs.readFileSync('docs/wind/'+f+'.js','utf8')).join('\n')
const context={assert,console,localStorage:{},canvas:{addEventListener(){}},animate(){},tone(){},t:10}
vm.runInNewContext(scripts+`
shower();touch(1);puff();shower();night=true;touch(2);chime();touch(1);puff();puff();shower();night=false;touch(0);chime();chime()
assert(finale)
function send(n,dirs,source=2){
 for(let [i,d] of Object.entries(dirs)){
  assert(!locked(+i))
  for(let k=0;k<4&&rot[i]!==d;k++)turn(+i)
  assert.equal(rot[i],d)
 }
 night=!!n
 while(cloud*2!==source)puff()
 shower();chime();saveWind()
 t+=6
}
function check(i){
 assert.equal(chapter,i)
 if(scene.song){
  assert.notEqual(echo,null)
  for(let j of scene.song)strike(j)
 }
 assert(finale,'chapter '+(i+1)+' '+buds)
 console.log(i+1,'ok')
 if(i<9)start(i+1)
}
start(1)
send(0,{7:3,6:3});resume();assert(bank[5]);send(1,{7:1,8:1});check(1)
send(0,{1:2,11:3},0);send(1,{4:3,3:2,8:2,13:1},4);check(2)
send(1,{2:3,1:2,6:3});send(0,{2:1,3:2,8:1});send(0,{8:2,13:3});send(1,{});check(3)
send(0,{6:2,7:1,8:2});check(4)
send(0,{0:2},0);send(0,{0:1,1:2},0);send(1,{},0);send(0,{4:3,3:2,8:2},4);check(5)
send(0,{2:3,1:3});send(0,{2:2,7:3,6:2,11:3});send(0,{7:1,8:1});send(1,{8:2,13:1});check(6)
send(0,{2:1,1:2,3:2,6:3,8:1});send(0,{6:2,11:1});send(1,{});check(7)
send(0,{2:1,1:3,3:1,0:2,4:2,5:2,9:2});send(0,{2:2,7:2});send(1,{});check(8)
send(0,{2:1,1:3,3:1});send(0,{1:2,3:2,5:2,13:1});send(0,{2:2,7:2});send(1,{});check(9)
assert(complete)
`,context)


