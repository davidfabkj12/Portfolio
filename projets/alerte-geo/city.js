const c=document.querySelector('canvas'), g=c.getContext('2d')
g.scale(2,2)
let seed=57
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function point(x,y,h=0){return [404+(x-y)*.87,302+(x+y)*.48-h]}
function shape(pts,color,line,width=.65){
 g.beginPath();pts.forEach(p=>g.lineTo(...p))
 if(color){g.closePath();g.fillStyle=color;g.fill()}
 if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke()}
}
function floor(x,y,w,d,h,color,line){
 shape([[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(p=>point(...p,h)),color,line)
}
function box(x,y,w,d,h,base=0,roof='#fffefa',left='#e6e3db',right='#c7c6c1'){
 const a=point(x,y+d,h+base),b=point(x+w,y+d,h+base),e=point(x+w,y,h+base),f=point(x+w,y+d,base)
 shape([a,b,f,point(x,y+d,base)],left,'#bdbab2')
 shape([b,e,point(x+w,y,base),f],right,'#bdbab2')
 floor(x,y,w,d,h+base,roof,'#c7c4bc')
}
function tree(x,y){
 const [a,b]=point(x,y),r=3+rand()*5
 g.fillStyle='#bbb9ad';g.beginPath();g.ellipse(a+4,b,7,2.5,0,0,7);g.fill()
 shape([[a,b],[a,b-10]],null,'#858379',1.5)
 const grad=g.createRadialGradient(a-r*.6,b-13,1,a,b-10,r*1.25)
 grad.addColorStop(0,'#e3e6d4');grad.addColorStop(1,'#969e89')
 g.fillStyle=grad;g.beginPath();g.ellipse(a,b-10,r,r*1.26,0,0,7);g.fill()
}
const red='#ef3928'
for(let sum=-10;sum<=10;sum++)for(let i=-5;i<=5;i++){
 const j=sum-i,x=i*104+13,y=j*104+13
 if(Math.abs(j)>5)continue
 floor(x-13,y-13,104,104,0,'#e4e2dc')
 for(let k=0;k<100;k+=13){
 floor(x-13+k,y-13,7,1,0,'white');floor(x-13,y-13+k,1,7,0,'white')}
 box(x-2,y-2,82,82,2)
 const station=i===-2&&j===0
 const park=(i===0&&j===-1)||rand()<.14&&!station
 if(park){
 floor(x+2,y+2,74,74,2,'#d5d9c7')
 for(let t=0;t<22;t++)tree(x+4+rand()*70,y+5+rand()*68)
 }else{
 const n=station?1:rand()<.45?2:3
 for(let u=0;u<n;u++)for(let v=0;v<n;v++){
 const a=x+4+u*72/n,b=y+4+v*72/n,w=station?63:72/n-5-rand()*6,d=station?51:72/n-6-rand()*4
 const h=station?42:8+Math.floor(rand()*4)*7+(j<-1&&rand()<.23?36:0)
 floor(a+5,b-3,w+6,d+2,2,'#bfbbb245')
 box(a,b,w,d,h,2)
 floor(a+2,b+2,w-4,d-4,h+2,'#efede7','#ddd9d1')
 if(station){floor(a+26,b+8,10,35,h+3,red);floor(a+13,b+20,36,11,h+3,red)}
 else if(rand()<.62)box(a+3,b+3,w*.4,d*.3,3,h+2)
 for(let z=6;z<h;z+=7){
 for(let k=3;k<w-3;k+=6)shape([point(a+k,b+d,z),point(a+k+3,b+d,z)],null,'#b1b1ac',2.6)
 for(let k=3;k<d-3;k+=6)shape([point(a+w,b+k,z),point(a+w,b+k+3,z)],null,'#929591',2.6)
 }
 }}
 for(let k=0;k<4;k++)tree(x+rand()*76,y+76)
}
const path=[[-160,104],[-104,104],[-104,208],[104,208],[104,0],[0,0]]
g.lineJoin=g.lineCap='round'
for(const [color,width] of [['white',10],[red,6]])shape(path.map(p=>point(...p)),null,color,width)
function dot(x,y,r,col){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=col;g.fill()}
const [a,b]=point(...path[0])
dot(a,b,10,'white');dot(a,b,7,red)
g.save();g.translate(404,302);g.scale(1,.48)
for(const r of [99,70,42]){dot(0,0,r,'#ff36211c');g.strokeStyle='#ef392896';g.lineWidth=1.5;g.stroke()}
g.restore()
dot(404,302,12,'white');dot(404,302,8,red)
