import {Container,Graphics,Sprite} from 'pixi.js'
import type {Customer} from './cast'
import type {FoodStage} from './food'

import type {Who} from './shift'
const routines={
 gaz:{beats:[.92],speed:11,end:2.42,gag:'ONE AND DONE!'},
 pam:{beats:[.82,1.29,1.76],speed:18,end:2.96,gag:'TEETH STILL IN!'},
 tyler:{beats:[.72,1.28,1.84],speed:23,end:3.06,gag:'THREE REPS!'},
 sharon:{beats:[.61,.94,1.27,1.60],speed:29,end:2.6,gag:'PARKING’S UP!'},
 nigel:{beats:[1.73,2.36],speed:8,end:3.62,gag:'NOTES OF… POTATO.'},
 keith:{beats:[1.55],speed:9,end:3.38,gag:'TRAY AND ALL!'}
}
const unit=(x:number)=>Math.max(0,Math.min(1,x))
const ease=(x:number)=>unit(x)**2*(3-2*unit(x))
const {sin,cos,PI}=Math
type Scoop={kind:string,group:Container,t:number,offset:number}
export class Lunch {
 private ink=new Graphics()
 private throat=new Graphics()
 private who:Who='gaz'
 private gag=false
 get duration(){return routines[this.who].end}
 private scoops:Scoop[]=[]
 private debris:{s:Sprite,vx:number,vy:number,t:number}[]=[]
 private elapsed=-1
 private cheese=false
 private stain=''
 private fall=-1
 private direction=1
 private angle=0
 private speed=0
 private bites=0
 get count(){return this.scoops.length}
 get falling(){return this.fall>=0}
 constructor(private stage:Container,private food:FoodStage,private face:Customer){
  stage.addChild(this.ink,this.throat)
 }
 reset(){
  this.clearTower()
  this.food.plateView.mask=null;this.throat.clear()
  this.face.lean=this.face.nod=this.face.gulp=0
  for(const {s} of this.debris)s.destroy()
  this.debris=[];this.elapsed=-1;this.stain='';this.ink.clear()
  this.face.bite=this.face.chew=0
 }
 private clearTower(){
  for(const {group} of this.scoops)group.destroy({children:true})
  this.scoops=[];this.fall=-1;this.angle=this.speed=0
 }
 remove(kind:string){
  for(const b of this.scoops)if(b.kind===kind)b.group.destroy({children:true})
  this.scoops=this.scoops.filter(b=>b.kind!==kind)
 }
 scoop(kind:string,x:number){
  if(this.falling)return
  const group=this.food.stack(kind).addChild(new Container())
  group.zIndex=500+this.count
  const offset=Math.max(-35,Math.min(35,x-200))
  this.scoops.push({kind,group,t:0,offset})
  this.speed+=offset*.012+(Math.random()-.5)*.65
  for(let i=0;i<10;i++){
   const p=group.addChild(this.food.piece(kind))
   p.anchor.set(.5);p.rotation=Math.random()*3
   p.scale.set((kind==='beans'?26:39)*(1+Math.random()*.3)/p.texture.width)
   p.position.set((i%5-2)*(24-this.count*1.2)+Math.random()*8,Math.floor(i/5)*13+Math.random()*7)
  }
 }
 scatter(kind:string,x:number,y:number,n:number,power:number){
  if(this.face.reducedMotion)return
  for(let i=0;i<n;i++){
   const s=this.stage.addChild(this.food.piece(kind))
   s.anchor.set(.5);s.position.set(x,y);s.scale.set((9+power*.035)*(.45+Math.random())/s.texture.width)
   this.debris.push({s,vx:(Math.random()-.5)*power*1.6,vy:-Math.random()*power,t:0})
  }
 }
 eat(items:string[],who:Who){
  this.who=who;this.gag=false
  this.elapsed=0;this.bites=0;this.cheese=items.includes('cheese')
  this.stain=[...items].reverse().find(k=>['hot','ketchup','mayo','beans','chilli'].includes(k))||''
 }
 update(dt:number,voice:number,fx:(name:string)=>void){
  const n=this.count, calm=this.face.reducedMotion
  if(n){
   this.speed+=(-14*this.angle-2.6*this.speed+n*.84*sin(this.scoops[0].t*6))*dt
   this.angle+=this.speed*dt
   if(n>=5&&!this.falling&&this.scoops[n-1].t>.43&&this.elapsed<0){
    this.fall=0;this.direction=this.angle<0?-1:1;fx('collapse')
   }
   if(this.falling)this.fall+=dt
   this.scoops.forEach(({group,offset},i)=>{
    const t=this.scoops[i].t+=dt,h=(i+1)*25
    const f=Math.max(0,this.fall-(n-i)*.038)
    const tilt=calm?0:this.angle*(i+1)/n+this.direction*ease(f/.46)*1.6
    group.rotation=tilt
    group.x=offset*.53+sin(tilt)*h+this.direction*f*90
    group.y=-17-cos(tilt)*h-(calm?0:120*(1-unit(t/.29))**2)+f*f*245
    group.alpha=1-ease((f-.32)/.31)
   })
   if(this.fall>.92)this.clearTower()
  }
  const t=this.elapsed
  const who=this.who,{beats,speed,end,gag}=routines[who]
  const bird=who==='keith', last=beats[beats.length-1]
  const after=t-last,active=t>=0&&t<end
  const hit=beats.reduce((v,b)=>Math.max(v,Math.exp(-(((t-b+.085)*8)**2))),0)
  const swallow=bird?ease((t-.47)/.43)*(1-ease((t-1.51)/.23)):0
  const pulse=sin(PI*unit((after-.08)/.87))
  const inspect=who==='nigel'?sin(PI*unit((t-.36)/1.15)):0
  this.face.gulp=swallow
  this.face.bite=active?Math.max(hit,swallow):0
  this.face.chew=active&&t>beats[0]?Math.abs(sin((t-beats[0])*speed))*(1-this.face.bite):0
  this.face.lean=active?bird?-swallow*.26+.22*pulse:who==='gaz'?-.28*pulse:who==='pam'?.15*sin(t*8):who==='tyler'?.08*cos(t*11):who==='sharon'?.2*sin(t*13):.32*inspect-.15*pulse:0
  this.face.nod=active?bird?18*swallow-21*pulse:who==='gaz'?-23*pulse:who==='tyler'?18*sin(t*11):who==='sharon'?7*sin(t*19):who==='pam'?-10*pulse:12*inspect:0
  this.face.update(dt,voice)
  const g=this.ink.clear()
  if(t>=0){
   this.elapsed+=dt
   const {x,y}=this.face.lips,p=this.food.plateView
   const travel=ease(t/.51)
   const pull=beats.reduce((v,b,i)=>i===beats.length-1?v:Math.max(v,sin(PI*unit((t-b)/(beats[i+1]-b)))),0)
   const finish=ease(after/.34)
   const size=(who==='gaz'?.54:.42)-.16*this.bites/beats.length
   const gap=who==='tyler'?84:who==='sharon'?21:who==='pam'?38:52
   const sway=who==='pam'?sin(t*9)*20:who==='sharon'?sin(t*16)*12:who==='nigel'?inspect*42:0
   p.position.set(200+(x-200+sway)*travel,123+(y-453+24-123)*travel+pull*gap+finish*102+inspect*42)
   p.scale.set(1-travel*(1-size))
   p.alpha=1-finish
   p.rotation=calm?0:sin(travel*PI)*.24-pull*.16+sway*.006
   if(bird){
    // The tray slides through a moving clipping plane at the beak.
    const slide=ease((t-.91)/.72)
    p.position.set(200+(x+59-200)*travel-slide*145,123+(y+26-453-123)*travel+16*(1-slide))
    p.scale.set(1-.59*travel,(1-.59*travel)*(1-.52*slide))
    p.rotation=calm?0:-.19*travel+.28*slide
    p.alpha=1-ease((t-1.52)/.14)
    if(t>.62&&t<1.7){
     this.throat.clear().rect(x-9,0,420,800).fill(0xffffff)
     p.mask=this.throat
    }else if(p.mask){p.mask=null;this.throat.clear()}
    if(after>.05&&after<1){
     const d=unit((after-.05)/.95),r=sin(PI*d)
     const bx=x-33,by=y+26+72*d
     g.ellipse(bx,by,39*r,22*r).fill(0xfffbec).stroke({width:3,color:0x342139})
     g.roundRect(bx-28*r,by-10*r,56*r,20*r,6*r).fill(0xefa677).stroke({width:2,color:0x793e38})
     g.moveTo(bx-23*r,by-6*r).lineTo(bx+23*r,by-6*r).stroke({width:4,color:0xffefcb})
    }
   }
   if(this.bites<beats.length&&t>=beats[this.bites]){
    this.bites++
    if(!bird)this.food.bite()
    fx('chomp');this.scatter(this.cheese?'cheese':'butter',x,y,bird?18:who==='gaz'?24:6,who==='gaz'?232:139)
   }
   if(!this.gag&&after>(bird?.93:.35)){
    this.gag=true;fx('!'+gag)
    fx(bird?'toot':who==='gaz'?'plop':who==='sharon'?'tap':'coin')
   }
   if(inspect>.05){
    const lx=x+28,ly=y-24
    g.moveTo(lx+13,ly+13).lineTo(lx+35,ly+40).stroke({width:8,color:0x43263d})
    g.circle(lx,ly,20).fill({color:0x97edff,alpha:.4}).stroke({width:4,color:0xe5a326})
    g.arc(lx,ly,14,3.5,4.55).stroke({width:3,color:0xffffff})
   }
   if(who==='gaz'&&after>0&&after<.8&&!calm){
    for(let j=-1;j<=1;j+=2)g.moveTo(x+j*44,y-10).lineTo(x+j*(55+after*39),y-22).stroke({width:5,color:0xffcf33})
   }
   if(who==='pam'&&after>.15&&after<1.08){
    const cx=x+38,cy=y-after*48
    g.circle(cx-5,cy,7).circle(cx+5,cy,7).moveTo(cx-12,cy).lineTo(cx,cy+16).lineTo(cx+12,cy).fill(0xff4772)
   }
   if(who==='sharon'&&t>.36&&after<.48){
    const cx=x-63,cy=y+17
    g.roundRect(cx-6,cy-23,12,46,5).fill(0x48283a)
    g.circle(cx,cy,14).fill(0xfff4d8).stroke({width:3,color:0x4d2537})
    g.moveTo(cx,cy-9).lineTo(cx,cy).lineTo(cx+10*sin(t*10),cy-10*cos(t*10)).stroke({width:2,color:0xc91c36})
   }
   if(who==='tyler'&&t>.4&&after<.59){
    for(let j=0;j<3;j++)g.circle(x-20+j*20,y-71,7).fill(j<this.bites?0x76ec61:0xfffaeb).stroke({width:2,color:0x351f30})
   }
   if(this.cheese&&pull>.03&&!calm){
    for(let i=-1;i<=1;i++){
     for(const [width,color] of [[6,0xcd6b12],[3.4,0xffe772]])
      g.moveTo(x+i*5,y).quadraticCurveTo(x+12+i*17,y+pull*56,p.x+i*14,p.y+453).stroke({width,color})
    }
   }
   if(this.stain&&this.bites){
    const color=this.stain==='mayo'?0xffecc2:this.stain==='hot'?0xf35d14:0xc32918
    for(const side of [-1,1]){
     const cx=x+side*23,cy=y+3
     const d=unit((t-.74)*1.4)
     g.ellipse(cx,cy,12,5).fill(color).circle(cx+side*11,cy-7,3).fill(color)
     g.moveTo(cx,cy).lineTo(cx,cy+15*d).stroke({width:6,color,cap:'round'})
     g.circle(cx-4,cy-2,2).fill(0xffddaa)
    }
   }
  }
  this.debris=this.debris.filter(d=>{
   d.t+=dt;d.vy+=635*dt;d.s.x+=d.vx*dt;d.s.y+=d.vy*dt;d.s.rotation+=dt*9
   d.s.alpha=unit((.86-d.t)*4)
   if(d.t>.86){d.s.destroy();return false}return true
  })
 }
}
