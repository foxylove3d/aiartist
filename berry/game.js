let demo=location.search==='?demo'
document.body.classList.toggle('embedded',demo)
const $=s=>document.querySelector(s),board=$('#board'),popup=$('#popup')
const names=['Клубника','Черника','Звезда','Лист','Ежевика','Полосатая клубника','Молоток','Леденец','Перемешать']
const pos=n=>n%3*50+'% '+Math.floor(n/3)*50+'%',random=()=>Math.floor(Math.random()*5),wait=t=>new Promise(r=>setTimeout(r,t))
let a=[],selected=-1,tool=-1,stock,level=1,moves,goal,total,busy=false,coins=0,down
const color=i=>a[i]===5?0:a[i]
function swap(i,j){[a[i],a[j]]=[a[j],a[i]]}
function scan(){
 const hit=new Set(),special=[]
 for(let d of [1,7])for(let i=0;i<49;i++){
  const room=d===1?7-i%7:7-Math.floor(i/7)
  if(room<3||room<7&&color(i-d)===color(i))continue
  let k=1
  while(k<room&&color(i+k*d)===color(i))k++
  if(k<3)continue
  for(let n=0;n<k;n++)hit.add(i+n*d)
  if(k>=4)special.push(i+d)
 }
 return {hit,special}
}
function possible(){
 for(let i=0;i<49;i++)for(let d of [1,7]){
  if(i+d>=49||d===1&&i%7===6)continue
  swap(i,i+d);const ok=scan().hit.size;swap(i,i+d)
  if(ok)return [i,i+d]
 }
}
function fresh(){
 do{
  a=[]
  for(let i=0;i<49;i++)do{a[i]=random()}while(i%7>1&&a[i]===a[i-1]&&a[i]===a[i-2]||i>=14&&a[i]===a[i-7]&&a[i]===a[i-14])
 }while(!possible())
}
const cells=Array.from({length:49},(_,i)=>{
 const b=document.createElement('button');b.innerHTML='<i></i>';board.append(b)
 b.onpointerdown=e=>{down=i;b.setPointerCapture(e.pointerId)}
 b.onpointercancel=()=>down=null
 b.onpointerup=e=>{
  const j=cells.indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest('button'))
  if(down===i&&j>=0){if(j!==i&&tool<0&&!busy)selected=i;play(j)}
  down=null
 }
 b.onclick=e=>{if(!e.detail)play(i)}
 return b
})
const tools=[0,1,2].map(n=>{
 const b=document.createElement('button');$('footer').append(b)
 b.innerHTML='<i class="ui"></i><i class="tool"></i><b></b>'
 b.children[1].style.backgroundPosition=pos(6+n)
 b.title=names[6+n];b.setAttribute('aria-label',b.title)
 b.onclick=()=>{
  if(busy||!stock[n])return
  selected=-1;tool=tool===n?-1:n
  if(n===2){stock[n]--;tool=-1;fresh()}
  draw(['Нажми на одну фишку','Выбери цвет для удаления'][tool]||'Собери три в ряд')
 }
 return b
})
function draw(text){
 cells.forEach((b,i)=>{
  b.firstChild.style.backgroundPosition=pos(a[i]);b.classList.toggle('chosen',selected===i);b.setAttribute('aria-label',names[a[i]])
 })
 tools.forEach((b,n)=>{b.lastChild.textContent=stock[n];b.disabled=!stock[n];b.classList.toggle('chosen',tool===n)})
 $('#level').textContent='Уровень '+level
 $('#moves').textContent=moves;$('#coins').textContent=coins
 $('#red').textContent=goal[0]||'✓';$('#blue').textContent=goal[1]||'✓'
 const progress=1-(goal[0]+goal[1])/total
 $('#fill').style.width=progress*100+'%'
 document.querySelectorAll('.track i').forEach((el,i)=>el.style.filter=progress*3+.001>=i+1?'':'grayscale(1)')
 if(text!==undefined)$('#note').textContent=demo&&!text.startsWith('Комбо')?'Автоигра':text
}
function start(){
 popup.close();fresh();goal=[Math.min(18,9+level*3),Math.min(21,12+level*3)]
 total=goal[0]+goal[1];moves=Math.max(18,25-level);stock=[3,2,1];selected=tool=-1
 draw('Меняй соседние фишки местами')
}
async function play(i){
 if(busy||popup.open)return
 let pack
 if(tool>=0){
  pack={hit:new Set(tool===0?[i]:a.flatMap((_,j)=>color(j)===color(i)?[j]:[])),special:[]}
  stock[tool]--;tool=-1
 }else{
  const j=selected
  if(j===i){selected=-1;draw();return}
  if(j<0||Math.abs(j%7-i%7)+Math.abs(Math.floor(j/7)-Math.floor(i/7))!==1){selected=i;draw();return}
  busy=true;selected=-1;draw()
  const x=(i%7-j%7)*100,y=(Math.floor(i/7)-Math.floor(j/7))*100
  swap(i,j);pack=scan()
  const ok=pack.hit.size>0
  for(const [k,s] of [[j,1],[i,-1]])cells[k].animate([{transform:'none'},{transform:'translate('+x*s+'%,'+y*s+'%)'}],{duration:145,iterations:ok?1:2,direction:'alternate'})
  await wait(ok?145:290)
  if(!ok){swap(i,j);busy=false;draw('Нужны три одинаковые фишки');return}
  moves--
 }
 busy=true;draw('')
 let chain=0
 while(pack.hit.size){
  const {hit,special}=pack
  for(const k of hit)if(a[k]===5)for(let l=0;l<7;l++)hit.add(k-k%7+l)
  for(const k of hit){
   if(color(k)<2)goal[color(k)]=Math.max(0,goal[color(k)]-1)
   cells[k].firstChild.animate([{transform:'scale(1)'},{transform:'scale(1.18)',filter:'brightness(1.6)'},{transform:'scale(0)'}],240)
  }
  chain++;await wait(235)
  for(const k of hit)a[k]=-1
  for(const k of special)a[k]=5
  for(let col=0;col<7;col++){
   let dest=42+col
   for(let k=dest;k>=0;k-=7)if(a[k]>=0){
    a[dest]=a[k]
    if(dest!==k)fall(dest,(dest-k)/7)
    dest-=7
   }
   for(;dest>=0;dest-=7){a[dest]=random();fall(dest,1+Math.floor(dest/7))}
  }
  draw(chain>1?'Комбо ×'+chain:'');await wait(270);pack=scan()
 }
 busy=false
 if(demo&&(!moves||!goal.some(Boolean))){
  if(!goal.some(Boolean)){coins+=100+moves*5;level=level%9+1}
  start()
  return
 }
 if(!goal[0]&&!goal[1]){coins+=100+moves*5;draw();message('Победа!','Награда — '+(100+moves*5)+' монет','Дальше',()=>{level++;start()})}
 else if(!moves)message('Ходы закончились','Попробуй ещё раз','Повторить',start)
 else if(!possible()){fresh();draw('Поле обновлено')}
}
function fall(k,n){cells[k].firstChild.animate([{transform:'translateY(-'+n*90+'%)'},{transform:'none'}],{duration:260,easing:'ease-out'})}
function message(title,text,label,fn){
 popup.querySelector('strong').textContent=title;popup.querySelector('p').textContent=text
 $('#go').textContent=label;$('#go').onclick=fn;$('#restart').hidden=title!=='Пауза'
 $('#restart').style.display=title==='Пауза'?'block':'none';popup.showModal()
}
popup.oncancel=e=>{e.preventDefault();if(!$('#restart').hidden)popup.close()}
$('#restart').onclick=start
$('#pause').onclick=()=>{if(!busy)message('Пауза','Собери нужные ягоды. Четыре фишки дают полосатую клубнику, которая очищает ряд. Молоток убирает фишку, леденец — весь цвет.','Продолжить',()=>popup.close())}
start()

let generation=0
function switchMode(auto){
 demo=auto
 const token=++generation
 document.body.classList.toggle('demo',demo)
 for(const el of [board,$('footer'),$('#pause')])el.inert=demo
 $('#mode').textContent=demo?'▶ Играть':'↻ Вернуть автоигру'
 selected=tool=-1
 draw('Меняй соседние фишки местами')
 if(demo)autoplay(token)
}
async function autoplay(token){
 while(token===generation){
  await wait(850)
  if(token!==generation)return
  if(busy||document.hidden)continue
  const options=[]
  for(let i=0;i<49;i++)for(const d of [1,7]){
   if(i+d>=49||d===1&&i%7===6)continue
   swap(i,i+d)
   const {hit}=scan()
   if(hit.size)options.push({i,j:i+d,score:[...hit].filter(k=>goal[color(k)]).length+Math.random()*2})
   swap(i,i+d)
  }
  if(!options.length){fresh();draw('');continue}
  const {i,j}=options.sort((a,b)=>b.score-a.score)[0]
  selected=i;draw('')
  await wait(320)
  if(token!==generation)return
  await play(j)
 }
}
$('#mode').onclick=()=>switchMode(!demo)
if(demo)switchMode(true)
