import { Container, Graphics, Sprite, Texture } from 'pixi.js'
import { drawPiece, preloadPieces } from './food'

type Pen=CanvasRenderingContext2D
type Point={x:number,y:number}
const ink='#271329',cream='#fffaf1',shade='#c8c7db',red='#eb3b31'
const {sin,cos,PI}=Math
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const ease=(t:number)=>{t=clamp(t);return t*t*(3-2*t)}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const blend=(a:Point,b:Point,t:number)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)})
function offset(a:Point,x:number,y:number,r:number,k=1) {
  return {x:a.x+(cos(r)*x-sin(r)*y)*k,y:a.y+(sin(r)*x+cos(r)*y)*k}
}

// Each rigid part has its own pivot in drawing coordinates. Rasterise just
// once at 3x so the same textures work from distant approach to close-up.
function paint(x:number,y:number,w:number,h:number,fn:(c:Pen)=>void) {
  const cv=document.createElement('canvas')
  cv.width=w*3; cv.height=h*3
  const c=cv.getContext('2d')!
  c.scale(3,3); c.translate(x,y)
  c.lineJoin='round'; c.lineCap='round'
  fn(c)
  const s=new Sprite(Texture.from(cv))
  s.anchor.set(x/w,y/h)
  s.scale.set(1/3)
  return s
}
function path(c:Pen,d:string,fill:string,width=0,line=ink) {
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(width){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
}
function oval(c:Pen,x:number,y:number,a:number,b:number,fill:string,width=0) {
  c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI)
  c.fillStyle=fill;c.fill()
  if(width){c.strokeStyle=ink;c.lineWidth=width;c.stroke()}
}

function wing(parent:Container,far:boolean){
  const upper=parent.addChild(new Container())
  const elbow=upper.addChild(new Container())
  elbow.position.set(23,-28)
  // Primary and secondary feathers overlap the elbow in both directions.
  elbow.addChild(paint(17,38,85,67,c=>{
    path(c,'M-12 0Q12 -30 62 -32Q59 -25 44 -17Q59 -22 58 -18Q51 -9 34 -6Q49 -7 45 -2Q36 6 20 6Q36 9 28 14Q17 21 4 16Q11 26 1 22L-13 15Z','#384057',3)
    path(c,'M-10 1Q1 -18 34 -25Q39 -23 24 -13Q38 -18 34 -12Q30 -6 19 -3Q33 -5 27 1Q23 6 10 6Q24 9 17 12Q9 16 -10 10Z',far?'#a8aec4':'#eef0f7')
    path(c,'M-8 7Q8 -3 10 -1Q7 6 2 7Q19 3 10 10Q6 13 -10 12','#919bb3')
    path(c,'M36 -24L51 -29M39 -13L47 -16M30 -1L36 -2','',2.5,'#fff9e7')
  }))
  upper.addChild(paint(17,35,55,55,c=>{
    path(c,'M-10 5Q-17 -13 15 -27Q22 -32 28 -28Q34 -25 29 -19Q39 -18 28 -9Q36 -7 25 1Q31 6 15 10Q10 19 0 15Q-9 13 -10 5Z',far?'#939ab9':'#c1c8d8',3)
    path(c,'M-8 3Q-10 -13 21 -26Q28 -27 24 -21L17 -15Q30 -20 22 -11L12 -5Q25 -7 16 -1L5 4Q12 7 5 8Q-5 11 -8 3',far?'#d8dce8':'#fffdf3')
    path(c,'M10 12Q20 2 23 7M19 4Q31 -5 27 0','',2,'#758099')
  }))
  return {upper,elbow}
}

function foot(){
  return paint(6,9,39,32,c=>{
    path(c,'M-1 -2L5 -3L15 6Q22 4 29 9L26 11L29 15L24 15L24 19Q11 16 11 10Z','#fb9620',2.6)
    path(c,'M17 9L24 10M16 12L21 14','',1.7,'#ffdf6c')
  })
}

function drawTorso(c:Pen){
  path(c,'M-31 -20Q-19 -31 22 -16Q33 -11 54 -9Q51 -4 43 -3C36 7 20 23 -5 22Q-40 22 -31 -20',cream,3.3)
  path(c,'M-29 6Q-17 15 2 11Q35 6 44 -7L48 -7Q32 16 5 20Q-20 25 -29 6',shade)
  path(c,'M-13 -11Q5 -26 39 -9L24 -5Q33 0 14 1Q16 8 2 3Q-10 7 -13 -11','#a8afc9')
  path(c,'M-28 -9Q-4 -5 -7 -18Q-10 -26 -21 -23Z','#ff7566')
  path(c,'M-34 -15L-27 10Q-16 12 -3 -13L-6 -20Z',red,2.8)
  path(c,'M-29 -13L-21 7M-17 -14L-13 -5M-29 -1L-7 -15','',4,'#fff9edb0')
}

function drawHead(c:Pen){
  path(c,'M-31 2C-36 -29 -4 -38 14 -24Q28 -19 29 -3L24 -5Q34 3 31 10L25 7L26 16L20 13C12 27 -12 26 -26 16Q-31 10 -31 2',cream,3)
  path(c,'M23 0L26 5L20 4L23 10L17 9Q7 21 -17 17Q-8 25 10 19L20 11L23 12L21 4Z',shade)
  oval(c,-27,-7,8.2,10,'#fff',2.8)
  oval(c,-6,-7,14.3,12.8,'#fff',2.8)
  oval(c,4,7,5,2.1,'#ffb2a2')
  path(c,'M7 4L9 2M11 3L13 1','',1.45,'#d88084')
}

function hat(c:Pen) {
  oval(c,2,-16,5,3,'#5d678e',2.5)
  path(c,'M-30 -1Q-21 -10 15 -9Q21 -3 11 -1Q-7 5 -30 2Z','#262a44',3)
  path(c,'M-23 -4C-14 -17 20 -24 24 -10Q36 10 20 7Q4 -2 -23 -4Z','#475278',2.8)
  path(c,'M-19 -6Q0 -17 17 -14L25 -2Q9 -10 -19 -6','#7484ad')
  path(c,'M-3 -6Q2 -13 14 -15M10 0Q20 -6 24 -6','',1.7,'#33354d')
  path(c,'M-12 -8L-1 -12','',2,'#9aadd5')
}

function bill(c:Pen) {
  path(c,'M-64 11Q-62 -8 -42 -2C-30 2 -27 4 -21 -1Q-15 10 -4 9Q-18 16 -43 9Q-53 7 -64 11Z','#ffab0e',2.9)
  path(c,'M-60 8Q-52 1 -35 6Q-23 10 -18 9Q-27 11 -40 8Q-53 5 -60 8','#f2780d')
  path(c,'M-57 3Q-50 -2 -44 1','',2.7,'#fff8bd')
  oval(c,-33,4,1.9,1.1,'#bf5119')
}

function feather(){
  return paint(14,8,29,17,c=>{
    path(c,'M-11 5Q-8 -8 12 -5Q9 -1 5 0Q10 0 3 3Q-1 6 -11 5Z',cream,1.5)
    path(c,'M-12 6Q-1 0 6 -2','',1.6,'#9597ad')
  })
}
function splatDrop(){
  return paint(16,29,32,45,c=>{
    path(c,'M0 -25Q2 -14 8 -8C25 15 -18 23 -13 -3Q-9 -11 -5 -9Q-8 -17 0 -25Z','#fff8ce',2.9)
    path(c,'M-3 -16Q-1 -10 5 -6C19 9 -11 15 -10 -2Q-8 -9 -4 -6Z','#7f4a25',1.4)
    path(c,'M-5 1Q-7 4 -2 5','',3,'#ffcc7d')
    oval(c,4,1,1.6,2.1,'#4d2b1e')
  })
}

const origin={x:0,y:0}
const spud={x:200,y:576}
const neck={x:-29,y:-13}
const beak={x:-53,y:10}
const eject=1.54
const end=2.7
const roost={x:159,y:396}
const centre={x:294,y:343}
const morsels=['butter','beans','cheese','bacon','chilli','chicken','tuna','onion']

export class Gull {
  reducedMotion=false
  private stage=new Container()
  private bird=new Container()
  private head=new Container()
  private eyes=new Container()
  private brows=new Container()
  private bill=new Container()
  private near!:ReturnType<typeof wing>
  private far!:ReturnType<typeof wing>
  private tail!:Sprite
  private cap!:Sprite
  private ribbon!:Sprite
  private legs:Sprite[]=[]
  private snacks=new Map<string,Sprite>()
  private prize?:Sprite
  private jaw!:Sprite
  private throat=new Graphics()
  private flash!:Sprite
  private lids!:Sprite
  private shine!:Sprite
  private shadow!:Sprite
  private drop!:Sprite
  private flecks:Sprite[]=[]
  private feathers:Sprite[]=[]
  private after:Sprite[]=[]
  private goal=spud
  private age=end
  private foul=false
  private escapedAt=-1
  private escapeFrom=origin
  private escapeAngle=0
  private launchPoint=origin

  constructor(parent:Container){
    parent.addChild(this.stage)
    this.stage.visible=false
  }

  async init(){
    await preloadPieces()
    const {stage,bird,head}=this
    this.shadow=stage.addChild(paint(70,15,140,30,c=>{
      oval(c,0,0,67,14,'#44202a34')
      oval(c,0,0,47,10,'#32152b32')
    }))
    for(let i=0;i<3;i++){
      this.after.push(stage.addChild(paint(2,4,75,8,c=>path(c,'M0 0Q2 -4 72 0Q2 4 0 0','#fff4b3',1.4))))
    }
    stage.addChild(bird)
    this.far=wing(bird,true)
    this.far.upper.position.set(-6,-10)
    this.tail=bird.addChild(paint(5,17,48,37,c=>{
      path(c,'M0 -5L38 -15L32 -5L40 -4L28 3L34 7L3 12Z',cream,3)
      path(c,'M10 4L34 -4L21 3L25 5L9 8',shade)
    }))
    this.tail.position.set(31,-4)
    for(let i=0;i<2;i++){
      const leg=bird.addChild(foot())
      leg.position.set(i?13:1,i?12:15)
      this.legs.push(leg)
    }
    bird.addChild(paint(36,30,96,57,drawTorso))
    this.ribbon=bird.addChild(paint(7,24,54,44,c=>{
      path(c,'M0 1Q5 -18 35 -17Q28 -5 19 0L42 8Q19 19 0 1',red,2.5)
      path(c,'M11 -10L19 -2M20 -14L26 -9M12 2L9 6M24 4L20 10','',4,'#fff3e5')
      oval(c,1,0,5,6,'#ff5341',2)
    }))
    this.ribbon.position.set(-3,-14)
    this.near=wing(bird,false)
    this.near.upper.position.set(11,-3)
    bird.addChild(head)
    bird.addChild(paint(40,25,53,51,c=>{
      path(c,'M-34 6Q-19 14 -6 -12L0 -9Q-4 7 -20 21Q-31 18 -34 6Z',red,2.6)
      path(c,'M-29 10L-22 18M-19 7L-14 13M-11 -2L-7 2M-28 13L-10 4','',3.7,'#fff8ebc9')
      oval(c,-5,-11,5,4,red,2)
    }))
    head.position.set(neck.x,neck.y)
    head.addChild(paint(40,34,78,63,drawHead))
    head.addChild(this.eyes)
    this.eyes.addChild(paint(36,18,42,33,c=>{
      oval(c,-29,-7,3.9,5,ink)
      oval(c,-9,-7,6.5,7,ink)
      oval(c,-11,-10,2.2,2.2,'white')
      oval(c,-30,-9,1.35,1.35,'white')
    }))
    this.lids=head.addChild(paint(40,28,56,38,c=>{
      oval(c,-27,-7,7.1,9,cream)
      oval(c,-6,-7,13.2,11.7,cream)
      path(c,'M-33 -8Q-28 -2 -21 -8M-19 -7Q-5 2 5 -9','',2.7)
    }))
    head.addChild(this.brows)
    this.brows.addChild(paint(39,28,54,35,c=>{
      path(c,'M-37 -18Q-32 -19 -25 -12L-22 -14Q-22 -6 -28 -11ZM-21 -15Q-20 -10 -12 -14Q1 -24 8 -13Q2 -16 -9 -10Q-22 -4 -21 -15',ink,1)
    }))
    this.cap=head.addChild(paint(35,24,69,35,hat))
    this.cap.position.set(1,-24)
    head.addChild(this.throat)
    this.jaw=head.addChild(paint(58,7,65,23,c=>{
      path(c,'M-53 -3Q-26 2 0 -2Q-17 12 -35 4L-53 0Z','#ff921a',2.9)
      path(c,'M-37 0Q-24 3 -10 1Q-22 7 -37 0','#ffc024')
    }))
    this.jaw.position.set(-4,10)
    head.addChild(this.bill)
    this.bill.position.set(beak.x,beak.y)
    for(const kind of [...morsels,'fork','knife']){
      const morsel=paint(43,43,86,86,c=>{
        if(morsels.includes(kind)){drawPiece(c,kind);return}
        c.rotate(-.6)
        path(c,'M-5 0L-6 36Q0 43 6 36L5 0Z','#b43426',2)
        path(c,kind==='fork'?'M-3 1L-3 -12L-10 -18L-10 -38L-6 -38L-5 -22L-2 -22L-2 -38L2 -38L2 -22L5 -22L6 -38L10 -38L10 -18L3 -12L3 1Z':'M-5 1L-5 -40Q12 -33 11 1Z','#daeffe',2)
      })
      this.bill.addChild(morsel)
      this.snacks.set(kind,morsel)
      morsel.visible=false
    }
    head.addChild(paint(70,10,75,33,bill))
    this.flash=stage.addChild(paint(44,44,88,88,c=>{
      for(let i=0;i<8;i++){
        path(c,'M-3 -24L2 -38L4 -25L-1 -19Z','#ffdd21',1.5)
        c.rotate(PI*.25)
      }
    }))
    this.shine=head.addChild(paint(14,17,28,34,c=>{
      path(c,'M0 -15Q1 -2 13 0Q1 2 0 15Q-1 1 -13 0Q-1 -2 0 -15','#ffffe3',1.6,'#ffb600')
    }))
    this.shine.position.set(-10,-8)
    this.drop=stage.addChild(splatDrop())
    for(let i=0;i<10;i++) {
      this.flecks.push(stage.addChild(paint(6,9,12,18,c=>oval(c,0,0,4,6,i%3?'#fff4c4':'#a7562b',2))))
      if(i<6)this.feathers.push(stage.addChild(feather()))
    }
    this.reset()
  }

  reset(){
    this.stage.visible=false
    this.age=end
    this.escapedAt=-1
    if(this.prize)this.prize.visible=false
    this.bird.position.set(-180,-180)
  }
  get position():Point {
    return {x:this.bird.x,y:this.bird.y}
  }
  steal(x:number,y:number,kind:string,foul:boolean){
    this.reset()
    this.goal={x,y}
    this.age=0
    this.foul=foul
    // Launch coordinates are evaluated at the exact keyframe. A slow frame
    // crossing 1.54 s must not move the start of the falling trajectory.
    const angle=.18+.17*sin((eject-1.29)/.36*PI)
    const bob=this.reducedMotion?0:5*cos(eject*PI*7.5+1.8)
    this.launchPoint=offset({x:roost.x,y:roost.y+bob},42,5,angle,this.reducedMotion?.92:.98)
    this.prize=this.snacks.get(kind)
    this.stage.visible=true
    this.update(0)
  }
  shoo(){
    if(this.age>=1||this.escapedAt>=0)return
    this.escapeFrom=this.position
    this.escapeAngle=this.bird.rotation
    this.escapedAt=this.age
    this.foul=false
  }

  // Position the bird by its beak tip during the strike, so a hit is exact
  // regardless of the chosen topping, frame rate, angle of dive or scale.
  private pose() {
    const t=this.age, r=this.reducedMotion, chased=this.escapedAt>=0
    const away=t-this.escapedAt
    const dive=ease((t-.63)/.37)
    const lift=ease((t-1.035)/.415)
    const depart=ease((t-(this.foul?1.72:1.48))/(this.foul?.93:1.02))
    const dip=dive*(1-lift)
    const beat=t*PI*(chased?11:7.5)+lift*1.8
    const flare=ease((t-.84)/.14)*(1-ease((t-1.01)/.12))
    const strain=this.foul?sin(clamp((t-1.29)/.36)*PI):0
    const shoo=chased?ease(away/.12):0
    const swing=.5+.5*sin(beat)
    const flap=mix(r?.32+.12*sin(t*8):swing,.08,flare)
    const delayed=mix(r?.5:.5+.5*sin(beat-.74),.2,flare)
    this.near.upper.rotation=-.28+flap*1.88
    this.far.upper.rotation=-.9+flap*1.32
    this.near.elbow.rotation=-.42+delayed*1.13-flap*.42
    this.far.elbow.rotation=-.54+delayed*.91
    this.near.upper.scale.x=.91+Math.abs(flap-.5)*.32
    this.far.upper.scale.set(.83,.84)
    this.tail.rotation=-.12+.17*flap-.4*strain+.21*dip
    this.ribbon.rotation=r?0:.16*cos(beat*.7)-.4*dip+.24*strain
    this.legs.forEach((leg,i)=>{leg.rotation=.05+.9*dip+.28*sin(beat*.6+i*2)-.4*shoo})
    const stolen=!chased&&t>=1
    const smug=stolen?ease((t-1.12)/.16):0
    const gape=chased?.48:stolen?.30:.5*ease((t-.73)/.12)*(1-ease((t-.93)/.07))
    this.jaw.rotation=-gape
    this.throat.clear()
    if(gape>.01){
      const h=9+gape*34
      this.throat.moveTo(-5,10).quadraticCurveTo(-18,13,-44,8)
        .quadraticCurveTo(-37,h-4,-40,h).lineTo(-5,10).fill(0x531229)
      this.throat.moveTo(-11,11).quadraticCurveTo(-26,11,-31,h-2)
        .lineTo(-29,h).lineTo(-11,11).fill(0xfb665e)
    }
    this.bill.rotation=.15*sin(beat*.42)
    if(this.prize){
      this.prize.visible=stolen
      this.prize.scale.set((1+.35*sin(clamp((t-1)/.28)*PI))/3)
      this.prize.y=stolen?5*ease((t-1)/.1):0
    }
    const blink=!chased&&((t>.95&&t<1.06)||(t>1.415&&t<1.56&&this.foul))
    this.eyes.visible=!blink
    this.lids.visible=blink
    this.eyes.position.set(-2+3*smug,2+1.4*dip-4*shoo)
    this.brows.position.set(0,-4*smug-7*shoo+1.2*dip)
    this.brows.rotation=.18*smug
    this.cap.y=-24-2*flap-8*sin(shoo*PI)-3*flare
    this.cap.rotation=-.07+.11*flap+.16*dip+.31*shoo
    this.shine.visible=stolen&&t>1.31&&t<1.69&&!r
    this.shine.scale.set(Math.abs(sin((t-1.31)*PI/.38))/3)
    this.shine.rotation=t*5

    const pitch=chased?mix(this.escapeAngle,.51,shoo):-.16-.45*dip+.34*lift+.26*depart+.17*strain
    const nod=-.14-.49*dip+.30*smug+.38*shoo
    const scale=r?.92:.80+.18*ease(t/.48)+.1*dip+.1*sin(shoo*PI)-.27*depart
    this.bird.rotation=pitch
    this.head.rotation=nod
    this.bird.scale.set(scale)
    const joint=offset(origin,neck.x,neck.y,pitch,scale)
    const forward=offset(joint,beak.x,beak.y,pitch+nod,scale)
    const strike={x:this.goal.x-forward.x,y:this.goal.y-forward.y}
    let place:Point
    if(chased) {
      const f=clamp(away/.58)
      place={x:mix(this.escapeFrom.x,565,f**1.5),y:this.escapeFrom.y-230*f-30*sin(f*PI)}
    }else if(t<.63){
      const f=clamp(t/.63)
      place={x:mix(493,centre.x,1-(1-f)**2)+10*sin(PI*f*2),y:mix(276,centre.y,f)+45*sin(PI*f)-19*sin(PI*f*2)}
    }else if(t<1.45){
      place=blend(blend(centre,strike,dive),roost,lift)
      place.x+=18*sin(dive*PI)-22*sin(lift*PI)
    }else{
      place=blend(roost,{x:-180,y:253},depart)
      place.y-=49*sin(depart*PI)
    }
    if(!r)place.y+=5*cos(beat)*(1-dip)
    this.bird.position.set(place.x,place.y)
    this.bird.alpha=r?ease(t/.19):1
    this.shadow.position.set(mix(place.x,this.goal.x,dip),this.goal.y+13)
    this.shadow.scale.set((.43+.57*dip)/3,(.51+.49*dip)/3)
    this.shadow.alpha=(.27+.73*dip)*(1-shoo)
    const speed=chased?.8:Math.max(1-ease(t/.33),sin(PI*dive),sin(PI*lift),sin(PI*depart))
    this.after.forEach((streak,i)=>{
      streak.visible=!r&&speed>.42
      streak.alpha=speed*.87
      streak.rotation=pitch*.9
      streak.position.set(place.x+48+i*14,place.y-18+19*i)
      streak.scale.set(speed*(.27+i*.05),.37)
    })
  }

  private debris(){
    const t=this.age
    const chase=this.escapedAt>=0
    const d=chase?t-this.escapedAt:t-1
    const p=chase?this.escapeFrom:this.goal
    const motion=!this.reducedMotion
    this.flash.visible=d>=0&&d<.28
    this.flash.position.set(p.x,p.y)
    this.flash.scale.set((motion?.14+d*1.2:.30))
    this.flash.rotation=d*1.7
    this.flash.alpha=1-clamp((d-.08)*5)
    this.feathers.forEach((s,i)=>{
      s.visible=motion&&d>=0&&d<1
      if(!s.visible)return
      const x=(i%2?1:-1)*(63+10*i)
      s.position.set(p.x+x*(d+.3)+9*sin(d*10+i),p.y-15-(120+25*i)*d+242*d*d)
      s.rotation=sin(7*d+i)*1.43
      s.alpha=1-ease((d-.55)/.45)
      s.scale.set((.20+.025*i)*(1-d*.45))
    })
    this.drop.visible=this.foul&&t>=eject&&t<2
    const progress=clamp((t-eject)/(2-eject))
    if(this.drop.visible){
      this.drop.position.set(mix(this.launchPoint.x,spud.x,progress),mix(this.launchPoint.y,spud.y,progress**2))
      this.drop.scale.set((.67+progress*.4)/3,(.65+progress*.78)/3)
      this.drop.rotation=.18*cos(progress*9)
    }
    this.flecks.forEach((s,i)=>{
      const age=t-2
      const trail=age<0&&i<3&&progress>.22
      s.visible=this.foul&&motion&&(trail||age>=0&&age<.49)
      if(!s.visible)return
      if(trail){
        s.position.set(this.drop.x-9+i*7,this.drop.y-18-i*9)
        s.scale.set((1-i*.25)*.26)
        s.rotation=.16
        s.alpha=.85
      }else{
        const angle=(i-4.5)*.46
        s.position.set(spud.x+sin(angle)*196*age,spud.y-(143+79*cos(angle))*age+585*age*age)
        s.rotation=angle+age*4
        s.alpha=1-ease((age-.12)/.33)
        s.scale.set(.4-age*.6)
      }
    })
  }
  update(dt:number){
    if(!this.stage.visible)return
    this.age+=dt
    if(this.age>=end||(this.escapedAt>=0&&this.age-this.escapedAt>=.58)){this.reset();return}
    this.pose()
    this.debris()
  }
}
