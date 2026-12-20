const $=s=>document.querySelector(s),c=$('canvas').getContext('2d'),img=new Image()
c.imageSmoothingEnabled=false
const mode=$('#mode'),resume=$('#resume'),held=new Set(),clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
let auto=true,paused=false,end=false,x=525,t=0,last=0,beam=false,energy=1,score=0,count=0,time=60,combo=0,plane=-200,stun=0,flash=0,tip=0,locked=false
let cows=[]
function reset(){
 time=60;score=count=combo=stun=flash=0;plane=-220;energy=1;locked=false;end=paused=false;resume.hidden=true
 cows=[{x:510,y:0,v:24},{x:855,y:0,v:-33}]
}
reset()
function toggle(){
 auto=!auto;held.clear()
 if(end)reset()
 paused=false;resume.hidden=true;tip=auto?0:4
 mode.textContent=auto?'▶ Играть':'↻ Вернуть автоигру'
}
mode.onclick=toggle
function pause(){
 if(end){reset();return}
 held.clear();paused=!paused;resume.hidden=!paused;resume.textContent='▶ ПРОДОЛЖИТЬ'
}
$('#pause').onclick=resume.onclick=pause
const keys={ArrowLeft:'l',ArrowRight:'r',Space:'fire',KeyA:'l',KeyD:'r'}
onkeydown=e=>{if(auto||e.target===mode&&e.code==='Enter')return
 if(keys[e.code]){e.preventDefault();held.add(keys[e.code])}
 if(e.code==='Escape'&&!e.repeat)pause()}
onkeyup=e=>held.delete(keys[e.code])
onblur=()=>held.clear()
for(const id of ['l','r','fire']){
 const b=$('#'+id)
 b.onpointerdown=e=>{if(auto||paused||end)return;b.setPointerCapture(e.pointerId);held.add(id)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>held.delete(id)
 b.oncontextmenu=e=>e.preventDefault()
}
function step(dt){
 t+=dt;time-=dt;flash-=dt;stun-=dt;tip-=dt
 plane+=dt*(180+count*9)
 if(plane>1200)plane=-350
 let target=cows.reduce((a,b)=>a.y>b.y||a.y===b.y&&Math.abs(a.x-x)<Math.abs(b.x-x)?a:b)
 let dir=auto?clamp((target.x-x)/15,-1,1):Number(held.has('r'))-Number(held.has('l'))
 x=clamp(x+dir*dt*510,175,875)
 if(Math.abs(x-plane)<170&&stun<0){stun=1.1;energy=Math.max(0,energy-.22);combo=0}
 if(energy>.34)locked=false
 beam=stun<=0&&!locked&&(auto?Math.abs(target.x-x)<106:held.has('fire'))
 energy=clamp(energy+dt*(beam?-.145:.32),0,1)
 if(!energy)locked=true
 let grabbed=false
 for(const cow of [target,...cows.filter(o=>o!==target)]){
  if(beam&&!grabbed&&Math.abs(x-cow.x)<150){
   grabbed=true;cow.y+=dt*.64;cow.x+=(x-cow.x)*dt*5
  }else if(cow.y>0)cow.y=Math.max(0,cow.y-dt*1.25)
  else{
   cow.x+=cow.v*dt
   if(cow.x<90||cow.x>960)cow.v*=-1
  }
  if(cow.y>=1){
   count++;combo=Math.min(5,combo+1);score+=combo*100;flash=1
   cow.y=0;cow.x=x>525?115:935;cow.v=x>525?45:-45
  }
 }
 if(count>=8||time<=0){
  if(auto)reset()
  else{end=true;resume.hidden=false;resume.innerText=(count>=8?'ПОБЕДА!':'ВРЕМЯ ВЫШЛО')+'\n'+score+' ОЧКОВ\n\n↻ ЕЩЁ РАЗ'}
 }
}
const blit=(sx,sy,w,h,dx=sx,dy=sy,dw=w,dh=h)=>c.drawImage(img,sx,sy,w,h,dx,dy,dw,dh)
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function text(str,x,y,size,color='#fff08c'){
 c.font='900 '+size+'px monospace';c.textAlign='center';c.fillStyle=color;c.fillText(str,x,y)
}
function sprite(path,x,y,scale,ox,oy,flip=false){
 c.save();c.translate(x,y);c.scale(flip?-scale:scale,scale);c.translate(-ox,-oy)
 c.clip(path);c.drawImage(img,0,0);c.restore()
}
const ufo=new Path2D('M263 580L293 554 357 528 389 520 Q398 389 524 386 Q649 390 660 521 L723 535 782 579 743 612 653 629 614 650 555 660 471 660 403 641 300 613Z')
const cow=new Path2D('M420 870L453 849 450 825 469 835 499 832 492 811 512 819 520 833 544 822 548 840 528 853 540 884 578 866 615 878 595 841 599 815 620 811 624 837 609 848 632 884 627 906 649 925 634 940 613 926 609 958 585 952 573 938 540 962 515 998 492 985 507 958 486 965 473 978 454 965 471 941 454 938 456 915 440 891 461 876 425 882Z')
const graze=new Path2D('M795 1225 L798 1198 816 1175 802 1162 822 1160 841 1139 919 1133 945 1145 960 1210 943 1203 932 1226 911 1226 898 1204 875 1190 862 1225 838 1225 832 1216Z')
function paint(){
 rect(0,0,1050,1785,'#03041b')
 for(let i=0;i<115;i++)rect(i*317%1045,330+i*171%700,i%4+2,4,Math.sin(t*3+i)>.3?'#fffbd9':'#4569ac')
 blit(840,360,170,102,815,390)
 // Repeat distant ridges behind the play area.
 for(let k=0;k<4;k++){
  c.save();c.translate(k*263+(k%2?263:0),0);c.scale(k%2?-1:1,1)
  blit(0,779,255,177,0,1000,263,211);c.restore()
 }
 for(let k=0;k<5;k++)blit(782,957,94,174,k*210,1208,211,182)
 for(let k=0;k<5;k++)blit(0,1140,218,134,k*210,1390,211,166)
 blit(0,960,241,180,0,1210)
 blit(869,880,181,255,869,1135)
 blit(0,1275,1050,221,0,1557,1050,228)
 const sy=650+Math.sin(t*3)*11
 if(beam){
  c.save();c.beginPath();c.moveTo(x-54,sy+80);c.lineTo(x+54,sy+80);c.lineTo(x+225,1490);c.lineTo(x-225,1490);c.closePath();c.clip()
  rect(x-230,sy,460,900,'#00ff9990')
  for(let i=0;i<58;i++)rect(x-220+i*173%440,1490-(i*137+t*315)%800,5,17,'#bcff9b')
  rect(x-230,1477,460,10,'#baff89');c.restore()
 }
 for(const o of cows){
  if(o.y)sprite(cow,o.x,1440-o.y*690,.87-o.y*.46,533,905)
  else sprite(graze,o.x,1430+Math.sin(t*6)*3,1,875,1180)
 }
 if(stun>0)c.globalAlpha=.5+.4*Math.sin(t*25)
 sprite(ufo,x,sy,.81,523,525);c.globalAlpha=1
 blit(83,412,158,99,plane-80,502)
 if(flash>0)text('×'+combo,clamp(x+174,100,950),880+flash*60,74)
 if(stun>0)text('⚡ −20%',x,875,48,'#ff7388')
 blit(0,0,1050,329)
 for(const [cx,w,str] of [[212,290,String(score).padStart(5,'0')],[542,235,String(Math.ceil(time)).padStart(3,'0')],[853,220,count+'/8']]){
  rect(cx-w/2,192,w,51,'#04041a');text(str,cx,236,55)
 }
 rect(276,276,692,37,'#03041b')
 for(let i=0;i<10;i++)rect(289+i*67,279,54,30,i<energy*10?'#60ffb3':'#29405a')
 if(tip>0){rect(100,935,850,65,'#04041aed');text('← → ДВИЖЕНИЕ · УДЕРЖИВАЙ BEAM',525,980,38)}
 for(let i=0;i<1785;i+=5)rect(0,i,1050,1,'#0002')
}
function tick(now){
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(!paused&&!end){step(dt);paint()}
 requestAnimationFrame(tick)
}
img.onload=()=>requestAnimationFrame(tick)
img.src='atlas.png'
