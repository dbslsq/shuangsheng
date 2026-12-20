const canvas=document.querySelector("canvas"),g=canvas.getContext("2d"),tau=Math.PI*2,{sin,cos,PI}=Math
g.scale(1.5,1.5)
g.lineCap=g.lineJoin="round"
let t=0,mx=-1,my=-1,targets=[],audio,muted=false
function at(x,y,r,fn,s=1){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);fn();g.restore()}
function fade(a,fn){g.save();g.globalAlpha*=Math.max(0,Math.min(1,a));fn();g.restore()}
function disk(x,y,r,c,ry=r){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,tau);g.fill()}
function ring(x,y,r,c,w=1,a=0,b=tau){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()}
function path(d,c,w=0){let p=new Path2D(d);if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
function line(x,y,u,v,c,w=1){path('M'+x+' '+y+'L'+u+' '+v,c,w)}
function glow(x,y,r,c){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');disk(x,y,r,f)}
function grad(y,h,...colors){let f=g.createLinearGradient(0,y,0,h);colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f}
function petal(x,y,r,w,h,c){at(x,y,r,()=>path('M0 0Q'+(-w)+' '+(-h*.55)+' 0 '+(-h)+'Q'+w+' '+(-h*.55)+' 0 0',c))}
function target(x,y,r,fn){targets.push({x,y,r,fn});return Math.hypot(mx-x,my-y)<r}
function point(e){
 let b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
 ;[mx,my]=innerWidth<innerHeight?[1200*y,760*(1-x)]:[1200*x,760*y]
}
function hit(){return targets.find(o=>Math.hypot(mx-o.x,my-o.y)<o.r)}
canvas.onpointermove=point
canvas.onpointerdown=e=>{point(e);if(e.button===0)hit()?.fn();if(e.pointerType==='touch')mx=my=-1}
function tone(n,delay=0,duration=.85){
 if(muted||!window.AudioContext)return
 audio??=new AudioContext()
 let a=audio,o=a.createOscillator(),v=a.createGain(),start=a.currentTime+delay
 o.frequency.value=220*2**(n/12);o.connect(v);v.connect(a.destination)
 v.gain.setValueAtTime(0,start);v.gain.linearRampToValueAtTime(.09,start+.018);v.gain.exponentialRampToValueAtTime(.0001,start+duration)
 o.start(start);o.stop(start+duration)
}
function icon(x,y,fn,d){
 let hot=target(x,y,33,fn)
 disk(x,y,25,hot?'#34526a':'#0a1c34aa');ring(x,y,25,'#fff0cf66')
 at(x,y,0,()=>path(d,'#fff0cf',2.4))
}
function controls(reset,other){
 icon(1144,54,reset,'M-10 -2A11 11 0 1 1 -8 8M-11 -11L-11 -1L-2 -3')
 icon(1068,54,()=>muted=!muted,'M-12 -4H-7L0 -10V10L-7 4H-12Z'+(muted?'M5 -4L13 4M5 4L13 -4':'M5 -5Q10 0 5 5M10 -9Q18 0 10 9'))
 icon(56,54,()=>location.href=other,'M-11 -6H11L5 -12M11 6H-11L-5 12')
}
function animate(render){
 function frame(){t=performance.now()/1000;targets=[];render();canvas.style.cursor=hit()?'pointer':'default';requestAnimationFrame(frame)}
 frame()
}
