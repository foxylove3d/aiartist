let h=0,current=0,list=[]
function slide(d){
 h=(h+d+3)%3
 eyes.hidden=true
 artwork.src=h===0?pinkRender:'assets/'+(3+h)+'.webp'
 hero.parentElement.style.background=['#e297cc','#40d2c2','#cf6d97'][h]
 counter.textContent='0'+(h+1)+' / 03'
}
const imagePath=id=>'assets/'+id+(id>=201?'.jpg':'.webp')
const creamIds=['v5','v6','v7']
const groups={'AI':[],'Игры':[],'3D Модели':[101,104,105,107,108,109,110,111,114,116,118,120,121,122,124],'3D Cartoon':[4,5,3,6,7,8,9,10,11,12,13],'Видео':['v0','v1','v2',...creamIds,'v3','v4','v8'],'Традиционная живопись':[201, 202, 203, 204, 205, 206, 207, 208]}
const group=id=>Object.keys(groups).find(k=>groups[k].includes(id))
const title=id=>group(id)+' / '+String(groups[group(id)].indexOf(id)+1).padStart(2,'0')
const video=id=>typeof id==='string'

const order=['Видео','AI','Игры','3D Cartoon','3D Модели','Традиционная живопись']
list=order.flatMap(label=>groups[label])
for(const label of order){
 const section=document.createElement('div')
 section.className=label==='Видео'?'collection reels':'collection'
 if(label==='Традиционная живопись')section.id='painting'
 if(label==='3D Cartoon')section.id='cartoon'
 if(label==='3D Модели')section.id='models'
 if(label!=='Видео')section.innerHTML=`<h3>${label}</h3>`
 const link=document.createElement('button')
 link.textContent=label
 link.onclick=()=>section.scrollIntoView({behavior:'smooth'})
 filters.append(link)
 grid.append(section)
 if(label==="AI"){mountJournal(section);mountWardrobe(section)}
 if(label==="Игры")mountGames(section)
 for(const id of groups[label]){
  const item=document.createElement(video(id)?'div':'figure')
  if(section.id==='painting')item.style.setProperty('--ratio',.75)
  section.append(item)
  let target=item
  if(video(id)){
   item.className='clip'
   const relay=creamIds.includes(id)
   item.innerHTML=`<video muted ${relay?'preload="auto"':'autoplay loop'} playsinline poster="assets/${id}.jpg" src="assets/${id}.mp4"></video><button></button>`
   const [v,b]=item.children
   target=v
   const update=()=>{
    b.setAttribute('aria-pressed',String(!v.muted))
    b.title=(v.muted?'Включить':'Выключить')+' звук · '+title(id)
    b.setAttribute('aria-label',b.title)
    b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="${v.muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q6 7 0 14'}"/></svg>`
   }
   update()
   b.onclick=()=>{
    v.muted=!v.muted
    update()
    if(relay)syncCream()
    else v.play().catch(()=>{})
   }
  }else item.innerHTML=`<div><img loading="lazy" src="${imagePath(id)}" alt="${title(id)}"></div><figcaption>${title(id)}<span>↗</span></figcaption>`
  target.tabIndex=0
  target.setAttribute('role','button')
  target.setAttribute('aria-label','Открыть '+title(id))
  target.onclick=()=>show(list.indexOf(id))
  target.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();target.click()}}
 }
}
const clips=[...grid.querySelectorAll('video')]
const cream=creamIds.map(id=>clips[groups.Видео.indexOf(id)])
const beatMs=6000
let creamVisible=false, startedAt=null, elapsed=0, creamFrame=0
function tickCream(){
 const time=performance.now()-startedAt
 const slot=Math.floor(time/beatMs)
 const active=slot%cream.length
 cream.forEach((v,i)=>{
  if(i!==active){
   if(!v.paused)v.pause()
   // Prepare the next clip while the previous one holds its last frame.
   if(i===(active+1)%cream.length && v.currentTime>0 && !v.seeking)v.currentTime=0
   return
  }
  if(!Number.isFinite(v.duration) || !v.duration)return
  const rate=v.duration*1000/beatMs
  const target=(time%beatMs)/1000*rate
  if(v.playbackRate!==rate)v.playbackRate=rate
  if(!v.seeking && Math.abs(v.currentTime-target)>.1)v.currentTime=target
  if(v.paused && (!v.ended || target<.2)){
   v.play().catch(error=>{
    if(error.name==='NotAllowedError' && !v.muted)v.nextElementSibling.click()
   })
  }
 })
 creamFrame=requestAnimationFrame(tickCream)
}
function syncCream(){
 if(!creamVisible || viewer.open || document.hidden){
  if(startedAt!==null){
   elapsed=performance.now()-startedAt
   startedAt=null
   cancelAnimationFrame(creamFrame)
   cream.forEach(v=>v.pause())
  }
 }else if(startedAt===null){
  startedAt=performance.now()-elapsed
  tickCream()
 }
}
new IntersectionObserver(([entry])=>{
 creamVisible=entry.isIntersecting
 syncCream()
}).observe(cream[1])
document.addEventListener('visibilitychange',syncCream)
function show(i){
 current=(i+list.length)%list.length
 const id=list[current]
 clips.forEach(v=>v.pause())
 media.innerHTML=video(id)?`<video controls autoplay ${clips[groups.Видео.indexOf(id)].muted?"muted":""} playsinline src="assets/${id}.mp4"></video>`:`<img src="${imagePath(id)}" alt="${title(id)}">`
 caption.textContent=title(id)
 if(!viewer.open)viewer.showModal()
 syncCream()
}
viewer.onclose=()=>{
 media.replaceChildren()
 clips.filter(v=>!cream.includes(v)).forEach(v=>v.play().catch(()=>{}))
 syncCream()
}
viewer.onkeydown=e=>{if(e.target.tagName!=='VIDEO'&&['ArrowLeft','ArrowRight'].includes(e.key))show(current+(e.key==='ArrowLeft'?-1:1))}


;(()=>{
const btn=document.createElement('button')
btn.id='runner'
btn.setAttribute('aria-label','Кот прыгает сам. Нажмите, чтобы играть вручную и прыгать')
btn.innerHTML='<canvas width="400" height="84"></canvas>'
document.querySelector('#contact').append(btn)
const c=btn.firstChild.getContext('2d')
const cat=['010000010','011111110','011111110','011010100','011111110','001111100','101111110','111111110','001111110','001100110']
const canvas=btn.firstChild
let w,spikes=[],y=0,v=0,score=0,manual=false,last=0,time=0,reset=0
function resize(){
 w=btn.clientWidth
 const d=Math.min(devicePixelRatio,2)
 canvas.width=w*d;canvas.height=92*d;c.setTransform(d,0,0,d,0,0)
 spikes=[{x:Math.min(w-25,360)}]
 y=v=0
}
new ResizeObserver(resize).observe(btn)
resize()
function tick(t){
 const dt=Math.min(.033,(t-last)/1000)
 last=t;time+=dt
 const speed=Math.min(355,215+w*.06+score*3)
 if(reset&&t>=reset){manual=false;reset=score=0;resize()}
 if(!reset){
  for(const a of spikes){
   a.x-=speed*dt
   if(!manual&&!a.done&&!y&&a.x<=30+speed*.31)v=325
   if(a.x<7&&!a.done){a.done=true;score++}
  }
  v-=1000*dt;y=Math.max(0,y+v*dt)
  if(manual&&spikes.some(a=>a.x<48&&a.x>12&&y<20))reset=t+1200
  if(spikes[0].x<-25)spikes.shift()
  if(!spikes.length||spikes.at(-1).x<w-390)spikes.push({x:Math.max(w,(spikes.at(-1)?.x||0)+350)+Math.random()*70})
 }
 c.clearRect(0,0,w,92)
 c.fillStyle='#151515'
 c.fillRect(0,82,w,2)
 c.font='bold 12px monospace'
 c.fillText(reset?'УПС!':manual?'ПРЫЖОК · КЛИК':'АВТО · КЛИК ДЛЯ ИГРЫ',75,15)
 c.fillText(String(score).padStart(3,'0'),w-28,15)
 for(const a of spikes)for(let i=0;i<6;i++)c.fillRect(Math.round(a.x)+10-i*2,58+i*4,4+4*i,4)
 c.fillStyle='white'
 c.fillRect(36,Math.round(60-y),16,5)
 c.fillStyle='#151515'
 cat.forEach((row,j)=>[...row].forEach((a,i)=>{
 if(a==='1')c.fillRect(27+i*3+(j===9&&!y?Math.floor(time*10)%2*3:0),Math.round(52-y)+j*3,3,3)
 }))
 requestAnimationFrame(tick)
}
btn.onclick=()=>{if(!reset){manual=true;if(!y)v=325}}
requestAnimationFrame(tick)
})()

;(()=>{
for(const name of document.querySelectorAll('h1, #contact h2')){
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
const lines=name.innerText.trim().split(/\n+/)
name.setAttribute('aria-label',lines.join(' '))
name.replaceChildren()
lines.forEach((line,i)=>{
 if(i)name.append(document.createElement('br'))
 for(const char of line){
  const letter=document.createElement('span')
  letter.textContent=char
  name.append(letter)
 }
})
const letters=[...name.children].filter(el=>el.tagName==='SPAN')
function clear(){letters.forEach(el=>el.style.transform='')}
name.onpointermove=e=>{
 const box=letters[0].offsetParent.getBoundingClientRect()
 const radius=parseFloat(getComputedStyle(name).fontSize)*1.12
 for(const el of letters){
  const dx=box.left+el.offsetLeft+el.offsetWidth/2-e.clientX
  const dy=box.top+el.offsetTop+el.offsetHeight/2-e.clientY
  const f=Math.exp(-3*(dx*dx+dy*dy)/(radius*radius))
  el.style.transform=`translate(${dx*f*.52}px,${dy*f*.33}px) scale(${1+.38*f})`
 }
}
name.onpointerleave=name.onpointercancel=clear; }
})()

;(()=>{
 const photo=document.getElementById('artwork')
 const layer=document.getElementById('eyes')
 const ctx=layer.getContext('2d')
 const centers=[435,967]
 let ready=false, pointer=null, frame=0
 const gaze=centers.map(()=>[0,0])
 function prepare(){
  if(h!==0||!photo.naturalWidth)return
  if(!ready){
   ctx.drawImage(photo,0,0,1400,1400)
   // Reconstruct the shaded whites underneath the original pupils.
   for(const cx of [417,999]){
    const patch=ctx.getImageData(cx-90,580,181,132)
    const data=patch.data
    for(let y=0;y<132;y++){
     const row=y*181*4
     for(let x=1;x<180;x++){
      const blend=Math.min(1,Math.max(0,(90-Math.hypot(x-90,y-82))/15))
      const t=x/180
      for(let k=0;k<3;k++){
       const i=row+x*4+k
       const shade=data[row+k]*(1-t)+data[row+720+k]*t
       data[i]+=(shade-data[i])*blend
      }
     }
    }
    ctx.putImageData(patch,cx-90,580)
   }
   ready=true
  }
  layer.hidden=false
  schedule()
 }
 const base=document.createElement('canvas')
 base.width=1400;base.height=1400
 let cached=false
 function schedule(){if(!frame&&ready&&!h)frame=requestAnimationFrame(draw)}
 function draw(){
  frame=0
  if(h||layer.hidden)return
  if(!cached){base.getContext('2d').drawImage(layer,0,0);cached=true}
  const box=layer.getBoundingClientRect()
  const scale=Math.max(box.width,box.height)/1400
  centers.forEach((cx,i)=>{
   const dx=pointer?(pointer.x-box.left-box.width/2)/scale+700-cx:0
   const dy=pointer?(pointer.y-box.top-box.height/2)/scale+700-660:0
   const dist=Math.hypot(dx,dy,190)
   const target=pointer?[dx/dist*88,dy/dist*(dy<0?91:39)-11]:[i?32:-18,0]
   const pos=gaze[i]
   for(let j=0;j<2;j++){
    pos[j]+=(target[j]-pos[j])*.16
    if(Math.abs(target[j]-pos[j])>.15)schedule()
   }
   const x=cx+pos[0],y=660+pos[1]
   ctx.save()
   ctx.beginPath();ctx.rect(cx-190,460,380,252);ctx.clip()
   ctx.drawImage(base,cx-190,460,380,252,cx-190,460,380,252)
   const color=ctx.createRadialGradient(x+59,y-64,0,x+32,y-36,130)
   color.addColorStop(0,'#c39687');color.addColorStop(.52,'#9b5247');color.addColorStop(1,'#763b39')
   ctx.fillStyle=color
   ctx.shadowColor='#362747aa';ctx.shadowOffsetX=-5;ctx.shadowOffsetY=4;ctx.shadowBlur=6
   ctx.beginPath();ctx.arc(x,y,70,0,2*Math.PI);ctx.fill()
   ctx.restore()
  })
 }
 photo.addEventListener('load',prepare)
 photo.src=pinkRender
 window.addEventListener('pointermove',e=>{pointer={x:e.clientX,y:e.clientY};schedule()},{passive:true})
 function rest(){pointer=null;schedule()}
 document.documentElement.addEventListener('pointerleave',rest)
 window.addEventListener('blur',rest)
 window.addEventListener('resize',schedule)
 window.addEventListener('scroll',schedule,{passive:true})
})()





function mountJournal(section){
 section.id='journal'
 const project=document.createElement('div')
 project.className='edition'
 section.append(project)
 project.innerHTML=`
 <div class="issueTitle"><small>VIBE JOURNAL / 2070</small><h3>Поколение зумеров</h3></div>
 <div class="desk"><div class="book"></div></div>
 <div class="pager"><button aria-label="Листать назад">←</button><span aria-live="polite"></span><button aria-label="Листать вперёд">→</button></div>
 <dialog class="reader" aria-label="Просмотр журнала и исходников"><button class="dismiss" aria-label="Закрыть">×</button><img alt=""><p></p><div class="pager"><button aria-label="Назад">←</button><span></span><button aria-label="Вперёд">→</button></div></dialog>`
 const book=project.querySelector('.book'), reader=project.querySelector('dialog')
 const [prev,next,close,left,right]=project.querySelectorAll('button')
 const [count,index]=project.querySelectorAll('span')
 let step=0,n=1,source=false
 function zoom(i,src=false){
  source=src
  const total=src?9:6
  n=(i+total-1)%total+1
  const img=reader.querySelector('img')
  img.src='assets/'+(src?'source':'page')+n+'.webp'
  img.alt=(src?'Исходник ':'Страница ')+n
  reader.querySelector('p').textContent=src?(n<=7?'Базовая генерация нейро-бабушки — пример персонажа для дальнейшей работы.':n===8?'Исходник для окружения — дом.':'Подбор одежды и аксессуаров для персонажа.'):'VIBE Journal · Поколение зумеров, 2070'
  index.textContent=n+' / '+total
  if(!reader.open)reader.showModal()
 }
 close.onclick=()=>reader.close()
 left.onclick=()=>zoom(n-1,source)
 right.onclick=()=>zoom(n+1,source)
 reader.onkeydown=e=>{if(e.key==='ArrowLeft')left.click();if(e.key==='ArrowRight')right.click()}
 for(let i=0;i<3;i++){
  const leaf=document.createElement('div')
  leaf.className='leaf'
  book.append(leaf)
  for(const page of [2*i+1,2*i+2]){
   const face=document.createElement('button')
   face.className='paper'
   face.innerHTML=`<img src="assets/page${page}.webp" alt="Увеличить страницу ${page}">`
   face.onclick=()=>zoom(page)
   leaf.append(face)
  }
 }
 const badge=document.createElement('button')
 badge.className='sticker'
 badge.textContent='Потри страницу, чтоб увидеть этапы работы'
 badge.onclick=()=>zoom(1,true)
 book.append(badge)
 function turn(to){
  step=to
  book.style.transform='translateX('+(step===0?-25:step===3?25:0)+'%)'
  book.querySelectorAll('.leaf').forEach((leaf,i)=>{
   leaf.style.transform=i<step?'rotateY(-180deg)':'rotateY(0deg)'
   leaf.style.zIndex=i<step?i+1:3-i
   leaf.children[0].inert=i!==step
   leaf.children[1].inert=i!==step-1
  })
  badge.hidden=step!==0
  prev.disabled=!step;next.disabled=step===3
  count.textContent=['01','02 — 03','04 — 05','06'][step]+' / 06'
 }
 prev.onclick=()=>turn(step-1)
 next.onclick=()=>turn(step+1)
 turn(0)
}



function mountGames(section){
 section.id='games'
 section.insertAdjacentHTML('beforeend',`<div class="gamecard"><iframe title="Berry Boom" src="berry/play.html?demo"></iframe><div><b>Berry Boom</b><a href="berry/index.html">UI-kit ↗</a></div></div><div class="gamecard"><iframe title="UFO Delivery" src="ufo/index.html"></iframe><div><b>UFO Delivery</b><a href="ufo/atlas.png">Концепт ↗</a></div></div><div class="gamecard"><iframe title="Hidden Evidence" src="evidence/index.html"></iframe><div><b>Hidden Evidence</b><a href="evidence/concept.png">Концепт ↗</a></div></div>`)
}





;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const puzzles=['cartoon','models','painting'].map(id=>{
  const grid=document.getElementById(id)
  grid.style.background='transparent'
  grid.style.overflow='clip'
  grid.style.isolation='isolate'
  return {grid,tiles:Array.from(grid.children).slice(id==="painting"?1:0)}
 })
 let pending=false
 function assemble(){
  pending=false
  const height=innerHeight
  const layouts=puzzles.map(({grid,tiles})=>({rect:grid.getBoundingClientRect(),tiles,cols:Math.round(grid.clientWidth/tiles[0].offsetWidth),start:tiles[0].offsetTop-grid.offsetTop,step:tiles[0].offsetHeight}))
  for(const {rect,tiles,cols,start,step} of layouts){
   const side=step
   const finish=Math.min(height*.62,Math.max(0,height-side-24))
   tiles.forEach((tile,i)=>{
    const row=Math.floor(i/cols), col=i%cols
    const seed=(i*7+row*3)%11
    const top=rect.top+start+side*row
    const delay=(seed/10)*.24
    const progress=(height-top)/(height-finish)
    const p=reduced.matches||tile.matches(':focus-visible')?1:Math.max(0,Math.min(1,(progress-delay)/(1-delay)))
    const gap=1-p*p*(3-2*p)
    const dx=(col<cols/2?-1:1)*(28+seed*3)
    const dy=(i%3===1?-1:1)*(20+seed*2)
    tile.style.transform=gap?'translate('+dx*gap+'%,'+dy*gap+'%) rotate('+(i%2?1:-1)*(8+seed)*gap+'deg) scale('+(1-.32*gap)+')':''
    tile.style.opacity=gap?String(.12+.88*p):''
   })
  }
 }
 function queue(){if(!pending){pending=true;requestAnimationFrame(assemble)}}
 addEventListener('scroll',queue,{passive:true})
 addEventListener('resize',queue)
 addEventListener('load',queue)
 reduced.addEventListener('change',queue)
 const observer=new ResizeObserver(queue)
 for(const {grid} of puzzles){
  observer.observe(grid)
  grid.addEventListener('focusin',queue)
  grid.addEventListener('focusout',queue)
 }
 assemble()
})()

function mountWardrobe(section){
 const box=document.createElement('div')
 box.id='tryon'
 section.append(box)
 box.innerHTML=`<div class="mirror"></div><div class="wardrobe">
 <small>✳ AI-примерочная</small><h3>Одна модель,<br>сотни образов</h3>
 <p>Выбери комплект</p><div class="looks"></div>
 </div>`
 const mirror=box.querySelector('.mirror')
 const labels=['Кардиган','Спорт','Костюм','Дублёнка','Вестерн']
 const photos=labels.map((label,i)=>{
  const photo=new Image()
  photo.alt=label
  photo.src='assets/studio'+i+['.jpg','.png','.jpg','.jpg','.png'][i]
  mirror.append(photo)
  return photo
 })
 const buttons=[]
 for(let i=0;i<labels.length;i++){
  const btn=document.createElement('button')
  btn.innerHTML=`<img src="assets/set${i}.png" alt="" loading="lazy">${labels[i]}`
  box.querySelector('.looks').append(btn)
  buttons.push(btn)
 }
 function choose(index){
  photos.forEach((photo,i)=>{
   photo.classList.toggle('wear',i===index)
   photo.setAttribute('aria-hidden',i!==index)
   buttons[i].setAttribute('aria-pressed',i===index)
  })
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>choose(i))
 choose(0)
 const watch=new IntersectionObserver(([entry])=>box.classList.toggle('arrived',entry.isIntersecting),{threshold:0.1})
 watch.observe(box)
}
