import { asset } from './assets'
import './style.css'
import './counter.css'
import { addProps } from './counter'
import { $,icon,buildWorld,instructions } from './views'
import { names,sauces,label,newShift,review,stars,money } from './shift'
import { createScene,BOARD } from './scene'
import { GameAudio } from './audio'
import { tools,follow,releaseTools } from './tools'

buildWorld();addProps();tools()
const game=$('game'),world=$('world'),modal=$('modal'),audio=new GameAudio()
const controls=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-food]'))
const btn=(id:string)=>$<HTMLButtonElement>(id)
const save=(key:string,value:string)=>{try{localStorage.setItem('spud-'+key,value)}catch{}}
const read=(key:string)=>{try{return localStorage.getItem('spud-'+key)}catch{return null}}
let reduced=(read('reduced')??String(matchMedia('(prefers-reduced-motion: reduce)').matches))==='true'
let muted=read('mute')==='true'
let best=Number(read('best'))||0
let clock=0, last=0, captionEnd=0, lastSpill=-5, hintEnd=0
let orders=newShift(), index=0, order=orders[0]
let items:string[]=[], aimed=new Set<string>()
let time=0, spills=0, total=0, tips=0, accurate=0, misses=0
let previousBad=false, impatient=false, heckled=false, pendingSpill=false, loud=false
let mashCount=0,lastMash=-1,strokeStart:{x:number,y:number}|null=null
let paused=false, phase:'home'|'split'|'cut'|'mash'|'cook'|'dirty'|'discard'|'empty'|'fresh'|'fly'|'rating'|'transition'|'end'='home'
type Axis='x'|'y'
let cutAxis:Axis|null=null, queuedCut=false, secondStroke=false
let attack:{kind:string,start:number,foul:boolean,bitten:boolean,toot:boolean,dropped:boolean,x:number,y:number,flying:boolean}|null=null
let raidAt=Infinity,raidDone=false, foulCount=0, shoutEnd=0, trayTime=0
let splashAt=0, blastKind='', soundAt=0, verdict=''
let waitServe=false, platedAt=0, waste=0
let jam='',pumps=0,hotUntil=0,tool='',toolTime=0,exploded=false
const spare=document.createElement('button')
spare.id='spare';spare.className='chunk green';spare.hidden=true
world.appendChild(spare)
spare.onclick=()=>{
 if(paused||!tool)return
 tool='';spare.hidden=true;audio.sfx('fresh');updateOrder()
}
function lunchSound(name:string){
 if(name.startsWith('!')){shout(name.slice(1),1.1);return}
 if(name!=='collapse'){audio.sfx(name);return}
 spills++;audio.sfx('splat');shout('Avalanche!')
 scene.lunch.scatter(stealable().at(-1)||'cheese',200,470,20,265)
}
let due=0, currentSpeaker='', flightStart=0
let scene:Awaited<ReturnType<typeof createScene>>
let press:{kind:string,sx:number,sy:number,x:number,y:number,id:number,started:number,lastDab:number,moved:boolean,poured:boolean}|null=null
const ready=createScene(spilled).then(s=>{scene=s;setMotion();return true}).catch(e=>{console.error(e);return false})
function layout(){
 const w=window.innerWidth,h=window.innerHeight
 const bounds=getComputedStyle(document.body)
 const top=parseFloat(bounds.paddingTop),btm=parseFloat(bounds.paddingBottom)
 const available=h-top-btm, width=Math.min(w,available/1.76), height=Math.min(available,width*2.32)
 game.style.top=top+available/2+'px'
 game.style.transform='scale('+width/400+','+height/800+') translate(-50%,-50%)'
}
layout()
window.addEventListener('resize',layout)
function setMotion(){
 game.classList.toggle('reduced',reduced)
 if(scene){scene.food.reducedMotion=reduced;scene.customer.reducedMotion=reduced;scene.sauce.reducedMotion=reduced;scene.gull.reducedMotion=reduced}
}
function sound(){
 audio.setMuted(muted)
 document.querySelectorAll('.sound').forEach(b=>{b.innerHTML=icon(muted?'mute':'sound');b.setAttribute('aria-pressed',String(!muted))})
}
function toggleSound(){
 muted=!muted;save('mute',String(muted));sound();audio.unlock();audio.sfx('tap')
}
setMotion();sound()
document.querySelectorAll('.sound').forEach(b=>b.addEventListener('click',toggleSound))
function showModal(content:string){
 modal.innerHTML='<div class="dialog" role="dialog" aria-modal="true">'+content+'</div>';modal.hidden=false
 world.inert=true;$('cover').inert=true
}
function hideModal(){
 modal.hidden=true;modal.replaceChildren();world.inert=false;$('cover').inert=false
}
function help(){
 showModal(instructions+'<button class="chunk green" id="done">Got it!</button>')
 btn('done').onclick=()=>paused?pauseScreen():hideModal()
}
document.querySelector<HTMLButtonElement>('.help')!.onclick=help
function pauseScreen(){
 paused=true;cancel();audio.setPaused(true)
 world.getAnimations({subtree:true}).forEach(a=>a.pause())
 showModal(`<h1>On a break</h1>
 <div class="settings">
 <button id="noise">Sound<span>${muted?'Off':'On'}</span></button>
 <button id="motion">Reduced motion<span>${reduced?'On':'Off'}</span></button>
 <button id="rules">How to play<span>?</span></button></div>
 <button id="resume" class="chunk green">Resume</button>
 <button id="title" class="minor">Leave shift</button>`)
 btn('noise').onclick=()=>{toggleSound();pauseScreen()}
 btn('rules').onclick=help
 btn('motion').onclick=()=>{reduced=!reduced;save('reduced',String(reduced));setMotion();pauseScreen()}
 btn('resume').onclick=resume
 btn('title').onclick=()=>{
  showModal('<h1>Clock off?</h1><p class="note">You’ll lose this shift’s earnings.</p><button id="stay" class="chunk green">Keep playing</button><button id="quit" class="minor">Leave shift</button>')
  btn('stay').onclick=resume;btn('quit').onclick=home
 }
}
function resume(){
 paused=false;hideModal();audio.setPaused(false);audio.unlock();last=performance.now()
 world.getAnimations({subtree:true}).forEach(a=>{if(a.playState==='paused')a.play()})
}
function home(){
 audio.stopVoice();audio.music(false);phase='home';resume();world.classList.remove('active');$('cover').hidden=false
}
btn('pause').onclick=pauseScreen
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&phase!=='home'&&phase!=='end'&&!paused)pauseScreen()
})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(!modal.hidden && $('done'))btn('done').click()
  else if(paused)resume()
  else if(phase!=='home'&&phase!=='end')pauseScreen()
 }
})
function finish(){
 phase='end';audio.music(false);audio.sfx('end');audio.stopVoice()
 const record=total>best
 if(record){best=total;save('best',String(best))}
 const rating=stars(accurate)
 showModal(`<h1>Shift over!</h1>
 <div class="stars" aria-label="${rating} out of 3 stars">${[0,1,2].map(i=>icon('star').replace('<svg','<svg class="'+(rating>i?'on':'')+'"')).join('')}</div>
 <div class="bill"><p>Perfect orders<span>${accurate} / 6</span></p>
 <p>Spuds binned<span>${waste}</span></p><p>Food sales<span>${money(total-tips)}</span></p>
 <p>Tips<span>${money(tips)}</span></p><p>Takings<span>${money(total)}</span></p></div>
 <div>${record?'New high score!':'Personal best · '+money(best)}</div>
 <button id="again" class="chunk green">Play again</button><button id="title" class="minor">Main menu</button>`)
 btn('again').onclick=begin;btn('title').onclick=home
}
async function begin(){
 audio.unlock();audio.sfx('tap')
 const start=btn('start'),original=start.innerHTML
 start.disabled=true
 const timer=setTimeout(()=>{start.textContent='Heating up…'},300)
 const ok=await ready
 clearTimeout(timer);start.disabled=false
 if(!ok){
  showModal('<h1>Oven’s out!</h1><p>Couldn’t load the kitchen. Check your connection and enable WebGL.</p><button id="retry" class="chunk green">Reload</button>')
  btn('retry').onclick=()=>location.reload()
  return
 }
 start.innerHTML=original
 hideModal();$('cover').hidden=true;world.classList.add('active')
 orders=newShift();index=total=tips=accurate=misses=0;previousBad=false
 clock=0;lastSpill=-5;foulCount=waste=0;last=performance.now();audio.music(true)
 newOrder();requestAnimationFrame(frame)
}
btn('start').onclick=begin
function newOrder(){
 mashCount=0;lastMash=-1;cancel()
 scene.lunch.reset();$('utensil').hidden=true
 jam='';pumps=0;exploded=false;hotUntil=0;tool='';spare.hidden=true
 world.classList.remove('heating','eating')
 order=orders[index];phase='split';time=0;spills=0;items=[];aimed.clear()
 impatient=heckled=pendingSpill=loud=false;hintEnd=0;captionEnd=0;currentSpeaker=''
 $('pay').textContent='';$('fx').replaceChildren();$('mess').replaceChildren()
 $('progress').textContent=(index+1)+' / 6';$('cash').textContent=money(total)
 $('name').textContent=names[order.who]
 const queue=$<HTMLImageElement>('queue')
 queue.src=asset('./cast/'+(orders[index+1]?.who||'gaz')+'.png');queue.hidden=index===5
 $('meter').classList.remove('late');$('meter').style.transform='scaleX(1)'
 const ticket=$('ticket')
 pop(ticket)
 cutAxis=null;attack=null;raidAt=Infinity;raidDone=false;queuedCut=false
 splashAt=0;waitServe=false;platedAt=0;shoutEnd=0;verdict=''
 world.classList.remove('raid')
 $('yell').textContent='';$('stink').hidden=$('slap').hidden=$('shoo').hidden=$('oven').hidden=true;$('bin').className=''
 scene.gull.reset();scene.sauce.reset();scene.food.fresh();scene.customer.show(order.who)
 audio.sfx('fresh')
 if(index===3){
  raidDone=true
  tool=Math.random()<.5?'fork':'knife';toolTime=clock
  $('utensil').hidden=false;$('utensil').className=tool
  scene.gull.steal(205,570,tool,false);audio.sfx('wings')
 }
 if(index===4){hotUntil=clock+4.8;world.classList.add('heating')}
 updateOrder()
 speak(previousBad&&index<5?'heckle':'order')
 if(index===5)shout('The food critic!',1.4)
}
function pop(el:HTMLElement){
 if(!reduced)el.animate([{scale:'.76',opacity:.2},{scale:'1.06',offset:.65},{scale:'1',opacity:1}],{duration:270,easing:'ease-out'})
}
function speak(event:string,who=order.who){
 currentSpeaker=who
 const {text,duration}=audio.playVoice(who,event)
 const caption=$('caption')
 caption.textContent=who===order.who?text:names[who]+': '+text
 captionEnd=clock+Math.max(1.75,duration+.2)
 if(who===order.who)scene.customer.react(event==='foul'?'wrong':event==='rob'?'spill':event==='shoo'?'success':event)
 else if(!reduced)$('queue').animate([{transform:'translate(0,0)'},{transform:'translate(42px,-30px) rotate(18deg)',offset:.15},{transform:'translate(38px,-25px) rotate(15deg)',offset:.8},{transform:'translate(0,0)'}],{duration:duration*1000})
 pop(caption)
}
function hint(text:string,forTime:number){
 $('hint').textContent=text;hintEnd=clock+forTime
}
function defaultHint(){
 if(tool)return 'Oi! That’s my '+tool+'!'
 if(hotUntil)return 'Cut now or it’ll blow!'
 if(exploded&&phase==='dirty')return 'Bin the burnt spud!'
 const extras=items.filter(k=>!order.wants.includes(k))
 if(phase==='split')return cutAxis?(cutAxis==='x'?'2/2   Cut down':'2/2   Cut across'):'1/2   Drag the knife across'
 if(phase==='mash')return 'Mash with the fork · '+mashCount+'/3'
 if(phase==='dirty')return 'Bin it! That’s bird poo!'
 if(phase==='empty')return 'Back to the oven!'
 if(attack)return attack.bitten?'':'Slap the counter!'
 if(pumps&&phase==='cook')return 'Tap '+label(jam)+' ×'+pumps+' to unclog!'
 if(waitServe)return 'Watch the skies!'
 if(phase!=='cook')return ''
 if(extras.length)return 'Tap '+label(extras[0])+' to remove'
 if(items.length===order.wants.length)return 'Serve or drag on extra scoops!'
 if(order.wants.some(k=>!items.includes(k)&&!sauces.includes(k)))return index===5?'Keith wants no sauce!':'Drag or tap your toppings'
 return 'Hold & drag to drizzle!'
}
function updateOrder(){
 for(const id of ['knife','fork']){
  $(id).hidden=!['split','cut','mash'].includes(phase)||tool===id||(id==='knife'&&phase==='cut')
  $(id).classList.toggle('active',phase===(id==='knife'?'split':'mash'))
 }
 world.classList.toggle('raid',!!attack)
 $('wants').innerHTML=order.wants.map(k=>`<div class="want ${items.includes(k)?'done':''}" data-want="${k}"><i>${icon('tick')}</i><img src="${asset('./art/'+k+'.webp')}" alt="">${label(k)}</div>`).join('')
 for(const button of controls){
  const key=button.dataset.food!
  button.classList.toggle('jammed',key===jam&&pumps>0)
  button.classList.toggle('added',items.includes(key))
  button.classList.toggle('wrong',!order.wants.includes(key))
  button.setAttribute('aria-pressed',String(items.includes(key)))
 }
 $('cutguide').hidden=phase!=='split'||!!tool
 $('cutguide').classList.toggle('vertical',cutAxis==='x')
 btn('undo').disabled=!items.length||phase!=='cook'||!!attack||waitServe
 const send=btn('serve'),dirty=phase==='dirty'
 send.classList.toggle('ready',phase==='cook'&&review(order,items,1,0,0).perfect)
 send.classList.toggle('binIt',dirty)
 send.classList.toggle('locked',phase!=='cook'&&!dirty&&phase!=='empty')
 send.innerHTML=dirty?'Bin it!':phase==='empty'?'Grab!':'Serve '+icon('arrow')
 $('bin').classList.toggle('urge',dirty)
 $('bin').hidden=phase==='empty'||phase==='rating'||phase==='transition'
 $('oven').hidden=phase!=='empty'
 $('stink').hidden=!dirty
 btn('meal').setAttribute('aria-label',phase==='mash'?'Mash potato':phase==='split'?cutAxis?'Make second cut':'Make first cut':dirty?'Drag to bin':'Flick potato up to serve')
 hintEnd=0;$('hint').textContent=defaultHint()
}
function split(dx=0,dy=0){
 if(tool)return
 const tap=Math.hypot(dx,dy)<13
 const crossing=cutAxis==='x'?Math.abs(dy)>46:cutAxis==='y'&&Math.abs(dx)>60
 const axis:Axis=tap||crossing?(cutAxis==='x'?'y':'x'):Math.abs(dx)>=Math.abs(dy)?'x':'y'
 if(phase==='cut'){
  if(!secondStroke&&axis!==cutAxis)queuedCut=true
  return
 }
 if(phase!=='split')return
 if(axis===cutAxis){
  hint(axis==='x'?'Now cut down the middle!':'Now cut across!',1.3)
  pop($('cutguide'));return
 }
 secondStroke=!!cutAxis
 hotUntil=0;world.classList.remove('heating')
 cutAxis=axis;phase='cut';due=clock+.60
 scene.food.cut(axis,(axis==='x'?dx:dy)<0,!tap)
 if(!tap&&!secondStroke)due=clock+.08
 audio.sfx(secondStroke?'split':'cut')
 updateOrder()
}
function clearItem(kind:string){
 scene.lunch.remove(kind)
 items=items.filter(k=>k!==kind);aimed.delete(kind)
 if(sauces.includes(kind))scene.sauce.undo(kind)
 else scene.food.undo(kind)
}
function remove(kind:string){
 if(phase!=='cook'||attack||waitServe||!items.includes(kind))return
 clearItem(kind);audio.sfx('undo');updateOrder()
}
btn('undo').onclick=()=>remove(items[items.length-1])
function serve(){
 if(phase==='dirty'){discard();return}
 if(phase==='empty'){reload();return}
 if(phase==='split'){hint('Make both cuts first!',1.35);audio.sfx('error');return}
 if(phase==='cook'&&attack&&!attack.bitten){
  waitServe=true;hint('Slap to save your order!',1);return
 }
 if(phase!=='cook'||press||attack||splashAt||scene.lunch.falling||scene.lunch.count>=5)return
 if(canRaid()&&stealable().length){
  waitServe=true;raidAt=Math.max(clock,platedAt+.42);updateOrder();return
 }
 waitServe=false;phase='fly';flightStart=clock;scene.lunch.eat(items,order.who);audio.sfx('serve')
 world.classList.add('eating')
 updateOrder()
}
btn('serve').onclick=serve
function discard(){
 if(tool||attack||press||!['split','mash','cook','dirty'].includes(phase))return
 hotUntil=0;pumps=0;world.classList.remove('heating','burnt')
 phase='discard';trayTime=clock;waste++;waitServe=false
 $('bin').className='opened';$('yell').textContent=''
 scene.food.discard(354,195);audio.sfx('serve')
 items=[];aimed.clear();updateOrder()
}
function reload(){
 if(phase!=='empty')return
 mashCount=0
 phase='fresh';trayTime=clock
 audio.sfx('fresh');scene.food.fresh();scene.sauce.reset()
 cutAxis=null;queuedCut=false;secondStroke=false
 updateOrder()
}
btn('bin').onclick=discard
btn('oven').onclick=reload
function cycleTray(){
 const elapsed=clock-trayTime
 if(phase==='discard'){
  if(elapsed>.48&&$('bin').classList.contains('opened')){
   $('bin').className='shut';audio.sfx('bin');burst(354,649,'#e9e5c3',7)
  }
  if(elapsed>.93){
   phase='empty';scene.lunch.reset();scene.sauce.reset();$('bin').className='';updateOrder()
  }
 }else if(phase==='fresh'&&elapsed>.5){phase='split';updateOrder()}
}
function shout(text:string,seconds=.98){
 $('yell').textContent=text;shoutEnd=clock+seconds;pop($('yell'))
 $('yell').classList.toggle('robbery',text.startsWith('Nicked'))
}
function changeOrder(){
 phase='transition';due=clock+(reduced?.05:.31)
 if(!reduced)$('rail').animate([{transform:'translateY(-110%)'},{transform:'translateY(0)',offset:.42},{transform:'translateY(0)',offset:.52},{transform:'translateY(-110%)'}],{duration:650,easing:'ease-in-out'})
 audio.sfx('fresh')
}
function pay(){
 world.classList.remove('eating')
 phase='rating'
 const result=review(order,items,Math.max(0,1-time/order.seconds),spills,aimed.size)
 const {perfect,tip,paid,missing,extras}=result
 previousBad=!perfect;total+=paid;tips+=tip
 if(perfect)accurate++
 else misses++
 $('cash').textContent=money(total);pop($('cash'))
 audio.sfx(perfect?'coin':'error')
 verdict=perfect?'success':'wrong'
 const info=perfect?'Includes '+money(tip)+' tip':[
   missing.length?'Missing '+missing.map(label).join(', '):'',
   extras.length?'Unwanted '+extras.map(label).join(', '):''
 ].filter(Boolean).join('\n')
 $('pay').innerHTML=(perfect?'Spot on! ':'Oops! ')+'+'+money(paid)+'<small>'+info+'</small>'
 pop($('pay'))
 if(perfect)burst(200,535,'#ffd434',18)
 due=Math.max(clock,captionEnd)
}
function effect(node:HTMLElement,keys:Keyframe[],duration:number){
 $('fx').appendChild(node)
 const animation=node.animate(keys,{duration,easing:'ease-out',fill:'forwards'})
 animation.onfinish=()=>node.remove()
}
function burst(x:number,y:number,color:string,n:number){
 if(reduced)return
 for(let i=0;i<n;i++){
  const el=document.createElement('i'),dx=Math.random()*256-128,dy=-120*Math.random()-30
  Object.assign(el.style,{left:x+'px',top:y+'px',background:color})
  effect(el,[{transform:'translate(0,0)'},{transform:'translate('+dx*.75+'px,'+dy+'px)',offset:.48},{transform:'translate('+dx+'px,40px)',opacity:0}],430+Math.random()*310)
 }
}
function canRaid(){
 return !raidDone&&index>0&&index<5&&(index!==3||loud||spills>0)
}
function stealable(){return items.filter(k=>!sauces.includes(k))}
function spilled(_x:number,_y:number){
 if(phase!=='cook'||clock-lastSpill<1.4||attack)return
 spills++;lastSpill=clock
 if(canRaid())raidAt=Math.min(raidAt,clock+.67)
 else pendingSpill=true
}
function tryRaid(){
 if(!canRaid()||press||attack||clock<raidAt||splashAt||clock<platedAt+.41||scene.lunch.count>=5)return
 const possible=stealable()
 if(!possible.length){raidAt=Infinity;waitServe=false;return}
 const kind=possible[Math.floor(Math.random()*possible.length)]
 const point=scene.food.locate(kind)??{x:200,y:123}
 const foul=index===2||(index===4&&foulCount===0)||index===3&&Math.random()<.55
 raidDone=true;raidAt=Infinity
 attack={kind,start:clock+.62,foul,bitten:false,toot:false,dropped:false,...point,flying:false}
 audio.sfx('wings');audio.sfx('gull')
 $('slap').hidden=false
 updateOrder()
}
function shoo(){
 if(!attack||attack.bitten||paused)return
 if(attack.flying)scene.gull.shoo()
 attack=null;$('slap').hidden=$('shoo').hidden=true
 audio.sfx('wings');shout('Leg it, Keith!')
 if(clock>=captionEnd&&!waitServe)speak('shoo')
 updateOrder()
 if(waitServe)serve()
}
btn('shoo').onpointerdown=e=>{e.preventDefault();e.stopPropagation();shoo()}
btn('shoo').onclick=shoo
btn('slap').onpointerdown=e=>{
 if(!attack||attack.bitten||paused)return
 e.preventDefault()
 const {x,y}=point(e)
 burst(x,y,'#fff2ae',10)
 if(!reduced)$('board').animate([{translate:'0 5px'},{translate:'0 -3px'},{translate:'0 0'}],{duration:190})
 audio.sfx('bin');shoo()
}
btn('slap').onclick=shoo
function animateRaid(){
 if(!attack)return
 const age=clock-attack.start
 const shadow=btn('slap').querySelector('svg')!
 const sweep=reduced?1:Math.min(1,(age+.62)/.93)
 shadow.style.transform='translate('+(attack.x-97+290*(1-sweep)**2)+'px,'+(attack.y-54-55*(1-sweep))+'px) scaleY('+(reduced?1:.78+.22*Math.cos(age*19))+')'
 shadow.style.opacity=String(.55*Math.min(1,Math.max(0,1-age*1.5)))
 if(age<0)return
 if(!attack.flying){
  attack.flying=true
  scene.gull.steal(attack.x,attack.y+BOARD,attack.kind,attack.foul)
  $('shoo').hidden=false
 }
 const {x,y}=scene.gull.position
 $('shoo').style.transform='translate('+x+'px,'+y+'px)'
 if(!attack.bitten&&age>=1){
  attack.bitten=true;$('slap').hidden=$('shoo').hidden=true;waitServe=false
  audio.sfx('chomp');clearItem(attack.kind);updateOrder()
  shout('Nicked your '+label(attack.kind)+'!',1)
  if(!attack.foul){speak('rob');attack=null;updateOrder();return}
  scene.customer.react('spill')
 }
 if(attack.foul&&!attack.toot&&age>=1.52){audio.sfx('toot');attack.toot=true}
 if(attack.foul&&!attack.dropped&&age>=2){
  attack.dropped=true;foulCount++;phase='dirty';audio.sfx('plop')
  scene.food.poop(200,123);burst(200,576,'#fcffdb',10)
  shout('PLOP!',1.18);speak('foul');attack=null;updateOrder()
 }
}
function recoil(kind:string){
 spills++;scene.sauce.recoil();loud=true;audio.sfx('splat')
 splashAt=clock+.18;blastKind=kind
}
function sauceHit(){
 splashAt=0
 scene.customer.sauceKind=blastKind;speak('splash')
 burst(125,165,blastKind==='mayo'?'#fff4c9':blastKind==='hot'?'#eb5114':'#ce2427',20)
 hint('Sauce everywhere!',1.6)
}
function point(e:PointerEvent){
 const b=game.getBoundingClientRect()
 return {x:(e.clientX-b.left)*400/b.width,y:(e.clientY-b.top)*800/b.height}
}
function cancel(){
 releaseTools();strokeStart=null
 if(press?.poured)endSauce(false)
 press=null;$('ghost').hidden=true
}
function down(e:PointerEvent,kind:string){
 if(paused||press||!e.isPrimary||e.button!==0||attack||waitServe)return
 if(tool||scene.lunch.falling)return
 if(phase==='cook'&&sauces.includes(kind)&&index===1&&(!jam||jam===kind&&pumps)){
  const bottle=e.currentTarget as HTMLElement
  if(!jam){jam=kind;pumps=2;shout('Bottle jam!')}
  else if(--pumps===0){
   audio.sfx('splat');scene.sauce.squirt(kind);startItem(kind,false);shout('Unblocked!')
  }
  audio.sfx('tap');pop(bottle);updateOrder();return
 }
 if(kind==='meal'||kind==='knife'||kind==='fork'){
  if(!['split','cut','mash','cook','dirty'].includes(phase))return
  if(kind!=='meal'&&phase!==(kind==='knife'?'split':'mash')){hint(defaultHint(),1);return}
 }else if(phase!=='cook'){
  if(phase==='split'){hint('Make both cuts first!',1);pop($('cutguide'))}
  else if(phase==='dirty')pop($('bin'))
  return
 }
 const {x,y}=point(e)
 if(kind==='meal')strokeStart={x,y}
 press={kind,x,y,sx:x,sy:y,started:clock,lastDab:-1,moved:false,poured:false,id:e.pointerId}
 ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
 if(kind!=='meal'&&kind!=='knife'&&kind!=='fork')$('ghost').querySelector('img')!.src=asset('./art/'+kind+'.webp')
}
function mash(x=200+(mashCount-1)*43,y=576){
 if(phase!=='mash'||clock-lastMash<.14)return
 lastMash=clock;mashCount++
 scene.food.mash(Math.max(-64,Math.min(64,x-200)),Math.max(-24,Math.min(24,y-576)))
 audio.sfx('drop');burst(x,y,'#ffedb9',4)
 if(!reduced){
  const fork=$('fork')
  if(fork.classList.contains('held'))fork.animate([{translate:'0 -14px'},{translate:'0 7px'},{translate:'0 0'}],{duration:150})
  else{
   const jab=fork.cloneNode(true) as HTMLElement
   jab.removeAttribute('id');jab.removeAttribute('style');jab.inert=true
   Object.assign(jab.style,{left:(x-24)+'px',top:(y-3)+'px',rotate:'26deg',pointerEvents:'none'})
   effect(jab,[{translate:'-30px -42px',opacity:0},{translate:'0 6px',opacity:1,offset:.44},{translate:'-12px -26px',opacity:0}],190)
  }
 }
 if(mashCount===3){phase='cook';audio.sfx('fresh')}
 updateOrder()
}
function move(e:PointerEvent){
 if(paused||!scene||phase==='home')return
 const {x,y}=point(e)
 scene.customer.lookAt(x-9,y-59)
 if(!press||press.id!==e.pointerId)return
 press.x=x;press.y=y
 if(Math.hypot(press.sx-x,press.sy-y)>8)press.moved=true
 if(press.moved&&(phase==='split'||phase==='mash')){
  const inside=Math.hypot((x-200)/121,(y-575)/90)<1.12
  if(!strokeStart&&inside)strokeStart={x,y}
  follow(phase==='mash',x,y,strokeStart?.x??press.sx,strokeStart?.y??press.sy)
  if(phase==='mash'&&inside&&Math.hypot(x-(strokeStart?.x??x),y-(strokeStart?.y??y))>32){
   mash(x,y);strokeStart={x,y}
   if(mashCount===3)cancel()
  }
  return
 }
 if(press.moved&&press.kind!=='meal'){
  if(sauces.includes(press.kind)){pour();return}
  const ghost=$('ghost')
  ghost.hidden=false
  ghost.style.left=x+'px';ghost.style.top=y+'px'
 }
}
function landing(x:number,y:number){
 const dx=x-200,dy=y-BOARD-123
 const ratio=Math.hypot(dx/135,dy/99)
 const f=Math.max(1,Math.hypot(dx/85,dy/37))
 return {good:ratio<=1.22,bullseye:ratio<=.62,x:200+dx/f,y:123+dy/f}
}
function startItem(kind:string,aim:boolean){
 if(!items.includes(kind)){
  items.push(kind);if(aim)aimed.add(kind)
  if(!sauces.includes(kind)){
   platedAt=clock;audio.sfx('drop')
   if(canRaid()&&stealable().length>=2)raidAt=Math.min(raidAt,clock+.89+Math.random()*.68)
  }
  updateOrder()
 }
}
function tapItem(kind:string){
 if(phase!=='cook'||attack||waitServe)return
 if(items.includes(kind)){remove(kind);return}
 startItem(kind,false)
 if(sauces.includes(kind)){
  scene.sauce.squirt(kind);audio.sfx('squeeze')
 }else{
  const i=items.length-1
  scene.food.drop(kind,200+Math.sin(i*2.45)*37,123+Math.cos(i*2.45)*13)
 }
}
function pour(){
 if(!press||!sauces.includes(press.kind)||phase!=='cook')return
 const {kind,x,y,started,moved,poured}=press
 if(!moved&&clock-started<.2)return
 if(moved&&y>666&&!poured)return
 const px=moved?x:200+Math.sin((clock-started-.2)*6)*65
 const py=moved?y:576+Math.cos((clock-started)*16)*21
 if(!poured){
  if(items.includes(kind))remove(kind)
  press.poured=true;press.lastDab=clock
  scene.sauce.begin(kind,px,py)
  audio.sfx('squeeze');soundAt=clock+.41
 }else scene.sauce.move(px,py)
 if(clock>soundAt){audio.sfx('squeeze');soundAt=clock+.43}
 if(clock-press.lastDab>=1.65){endSauce(true);cancel()}
}
function endSauce(blast:boolean){
 if(!press||!press.poured)return
 const {kind,x,y,moved}=press
 press.poured=false
 if(blast)recoil(kind)
 else scene.sauce.finish()
 if(scene.sauce.landed)startItem(kind,moved&&landing(x,y).bullseye)
 else hint('That’s the counter!',1.1)
 if(scene.sauce.spilled)spilled(x,y-BOARD)
}
function up(e:PointerEvent){
 if(!press||press.id!==e.pointerId)return
 move(e)
 if(!press)return
 const {kind,moved,x,y,sx,sy,poured}=press
 const start=strokeStart
 cancel()
 if(phase==='mash'){
  if(!moved)mash()
  else if(start)mash(x,y)
  return
 }
 if(phase==='split'){
  if(!moved)split()
  else if(start&&Math.hypot(x-start.x,y-start.y)>30)split(x-start.x,y-start.y)
  else hint('Drag over the potato',1)
  return
 }
 if(kind==='meal'){
  if(phase==='cut')split(x-sx,y-sy)
  else if(x>300&&y>599)discard()
  else if(phase==='dirty')pop($('bin'))
  else if(sy-y>46)serve()
  else hint('Swipe up or tap Serve',1.25)
  return
 }
 if(poured)return
 if(!moved){tapItem(kind);return}
 if(sauces.includes(kind))return
 const target=landing(x,y)
 if(!target.good){
  if(y>=BOARD-8){spilled(x,y-BOARD);hint('Aim for the spud!',1.3);burst(x,y,'#efac38',6)}
  return
 }
 if(items.includes(kind)){
  if(scene.lunch.count>=5)return
  scene.lunch.scoop(kind,target.x);audio.sfx('drop')
  hint(scene.lunch.count>=4?'It’s gonna topple!':'Extra scoop ×'+scene.lunch.count,1.2)
  return
 }
 startItem(kind,target.bullseye)
 scene.food.drop(kind,target.x,target.y)
}
for(const el of [...controls,btn('meal'),btn('knife'),btn('fork')]){
 const k=el.dataset.food??el.id
 el.onpointerdown=e=>down(e,k)
 el.onclick=e=>{
  if(e.detail!==0||paused)return
  if(phase==='mash')mash()
  else if(phase==='split'||phase==='cut')split()
  else if(k==='meal')serve()
  else tapItem(k)
 }
}
world.onpointermove=move;world.onpointerup=up
world.onpointercancel=e=>{if(press?.id===e.pointerId)cancel()}
function tickPatience(dt:number){
 time+=dt
 const fraction=Math.max(0,1-time/order.seconds)
 $('meter').style.transform='scaleX('+fraction+')'
 if(fraction<.28)$('meter').classList.add('late')
 if(clock<captionEnd||attack||waitServe||press?.poured||splashAt)return
 if(pendingSpill){pendingSpill=false;speak('spill')}
 else if(!impatient&&fraction<.28){impatient=true;speak('impatient')}
 else if(!heckled&&index<5&&time>7&&(loud||misses>0||spills>0)){
  heckled=true;speak('heckle',orders[index+1].who)
 }
}
function frame(now:number){
 if(phase==='end'||phase==='home')return
 requestAnimationFrame(frame)
 if(paused)return
 const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;clock+=dt
 if(captionEnd&&clock>=captionEnd){captionEnd=0;$('caption').textContent='';currentSpeaker=''}
 if(shoutEnd&&clock>=shoutEnd){shoutEnd=0;$('yell').textContent=''}
 if(hintEnd&&clock>=hintEnd){hintEnd=0;$('hint').textContent=defaultHint()}
 if(splashAt&&clock>=splashAt)sauceHit()
 if(tool&&clock-toolTime>=1&&spare.hidden){
  $('utensil').hidden=true
  audio.sfx('gull');shout('Nicked my '+tool+'!')
  spare.textContent='Grab spare '+tool;spare.hidden=false
 }
 if(hotUntil&&clock>=hotUntil){
  cancel();hotUntil=0;exploded=true;phase='dirty'
  world.classList.remove('heating');world.classList.add('burnt')
  scene.food.split();scene.food.scorch();scene.lunch.scatter('butter',200,568,32,480)
  burst(200,560,'#ff8d16',30);audio.sfx('bin');audio.sfx('splat')
  scene.customer.react('wrong');shout('KABOOM!');updateOrder()
 }
 if(phase==='cook'||phase==='split'){
  tickPatience(dt);pour()
  if(phase==='cook')tryRaid()
 }else if(phase==='cut'&&clock>=due){
  phase=secondStroke?'mash':'split'
  if(queuedCut){queuedCut=false;split()}else updateOrder()
 }else if(phase==='discard'||phase==='fresh')cycleTray()
 else if(phase==='fly'&&clock-flightStart>scene.lunch.duration)pay()
 else if(phase==='rating'&&clock>=due&&verdict){
  speak(verdict);verdict='';due=captionEnd+.12
 }else if(phase==='rating'&&clock>=due){
  if(++index===orders.length){finish();return}
  changeOrder()
 }else if(phase==='transition'&&clock>=due)newOrder()
 scene.render(dt,currentSpeaker===order.who?audio.getMouth():0,lunchSound)
 animateRaid()
}
if(import.meta.env.PROD&&!window.spudAssets&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
