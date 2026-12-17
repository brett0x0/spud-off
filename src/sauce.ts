import { Container, Graphics, MeshPlane, Sprite, Texture } from 'pixi.js'
import { asset } from './assets'

const palette: Record<string, string[]> = {
  ketchup: ['#721327','#b61516','#f33118','#ff6541','#ffe5b0'],
  mayo: ['#9b501f','#e5ab51','#ffe397','#fff6c7','#ffffff'],
  hot: ['#971e13','#d1450b','#ff8013','#ffbc25','#fffba9'],
}
const pi = Math.PI
const clamp = (v: number, min=0, max=1) => Math.max(min, Math.min(max, v))
const rand = (a: number,b: number) => a + (b-a)*Math.random()
const inside = (x: number,y: number) => ((x-200)/111)**2 + ((y-576)/72.5)**2 <= 1
const onTray = (x: number,y: number) => Math.abs(y-576)<88 && Math.abs(x-200)<155-(y-576)*.13

type Dot = {x:number, y:number, r:number}
type Trail = { kind:string, plate:Dot[], board:Dot[] }
type Drop = Dot & { kind:string, vx:number, vy:number, z:number, vz:number, bounce:boolean, mark?:Trail }

// Each sauce travels at its own depth. Counter spills stay on the board.
// Group overlapping dabs into a single silhouette before painting highlights.
function surface(parent:Container, board:boolean) {
  const canvas = document.createElement('canvas')
  const w = board ? 400 : 368, h = board ? 260 : 216
  canvas.width = w*1.5
  canvas.height = h*1.5
  const pen = canvas.getContext('2d')!
  pen.scale(1.5,1.5)
  pen.translate(w*.5-200,board ? -453 : h*.5-576)
  const sprite = parent.addChild(new Sprite(Texture.from(canvas)))
  sprite.anchor.set(.5)
  sprite.scale.set(1/1.5)
  if (board) sprite.position.set(200,583)
  sprite.visible = false
  let dirty = false
  return {
    stain() { dirty=true },
    refresh(trails:Trail[]) {
      if(!dirty) return
      dirty=false
      sprite.visible=false
      pen.clearRect(0,435,400,300)
      for(const trail of trails) {
        const dots = board ? trail.board : trail.plate
        if(!dots.length) continue
        sprite.visible=true
        const colours=palette[trail.kind]
        for(let i=0;i<6;i++){
          const size=[1.11,1,.88,.76,.47,.158][i]
          const up=[-.32,-.04,.007,.106,.316,.443][i]
          pen.fillStyle=i===0 ? '#490d2252' : colours[i-1]
          pen.beginPath()
          for(let j=0;j<dots.length;j++){
            const {x,y,r}=dots[j]
            const radius=r*size
            const cx=x-up*r*.47, cy=y-up*r
            if(i===5 && r>5 && Math.cos(j*.57)<-.31) continue
            pen.moveTo(cx+radius,cy)
            pen.arc(cx,cy,radius,0,2*pi)
          }
          pen.fill()
        }
      }
      sprite.texture.source.update()
    }
  }
}

export class SauceStage {
  reducedMotion = false
  private trays = new Map<string,ReturnType<typeof surface>>()
  private counter
  private trails:Trail[]=[]
  private current?:Trail
  private drops:Drop[]=[]
  private bottles:Record<string,Texture>={}
  private bottle=new MeshPlane({texture:Texture.EMPTY,verticesX:2,verticesY:25})
  private jet=new Graphics()
  private beads=new Graphics()
  private gauge=new Graphics()
  private hit=false
  private miss=false
  private x=0
  private y=0
  private tx=0
  private ty=0
  private tilt=0
  private elapsed=0
  private spray=0
  private pooling=0
  private returning=-1
  private blast=-1
  private active=false
  private kind='ketchup'

  constructor(parent:Container,private stack:(kind:string)=>Container) {
    this.counter=surface(parent,true)
    parent.addChild(this.jet,this.beads,this.bottle,this.gauge)
    this.bottle.pivot.set(90,10)
    this.bottle.visible=false
  }

  async init() {
    await Promise.all(Object.keys(palette).map(async kind=>{
      const img=new Image()
      img.src=asset('./art/'+kind+'.webp')
      await img.decode()
      this.bottles[kind]=Texture.from(img)
    }))
  }

  get landed() {return this.hit}
  get spilled() {return this.miss}

  begin(kind:string,x:number,y:number) {
    if(!palette[kind])return
    const layer=this.stack(kind)
    if(!this.trays.has(kind))this.trays.set(kind,surface(layer,false))
    // Limit repeated off-target squirts without erasing a different condiment.
    const previous=this.trails.filter(t=>t.kind===kind)
    if(previous.length>=4) {
      this.trails.splice(this.trails.indexOf(previous[0]),1)
      this.trays.get(kind)!.stain()
      this.counter.stain()
    }
    this.current={kind,plate:[],board:[]}
    this.trails.push(this.current)
    this.kind=kind
    this.hit=this.miss=false
    this.elapsed=this.spray=this.pooling=0
    this.returning=this.blast=-1
    this.active=true
    this.bottle.texture=this.bottles[kind] || Texture.EMPTY
    this.bottle.alpha=1
    this.bottle.visible=true
    this.move(x,y)
    this.x=this.tx
    this.y=this.ty
    this.tilt=x<245?.66:-.66
    this.flow(0)
    this.splash(7)
    this.hold()
  }

  move(x:number,y:number) {
    if(!this.active)return
    this.tx=clamp(x,2,398)
    this.ty=clamp(y,453,710)
    if(inside(this.tx,this.ty))this.hit=true
    else this.miss=true
  }

  finish() {
    if(!this.active)return
    this.flow(0,true)
    this.splash(5)
    this.active=false
    this.returning=0
    this.jet.clear()
    this.gauge.clear()
    this.paint()
  }

  squirt(kind:string) {
    const phase=kind==='hot'?1.5:kind==='mayo'?-.8:0
    this.begin(kind,121,576+Math.sin(phase)*22)
    for(let i=1;i<=48;i++){
      this.move(121+i*3.28,576+Math.sin(phase+i*.307)*24)
      this.flow(.012,true)
      if(i%12===0)this.splash(2)
    }
    this.hold()
    this.finish()
  }

  undo(kind:string) {
    if(this.kind===kind)this.hide()
    this.trails=this.trails.filter(t=>t.kind!==kind)
    this.drops=this.drops.filter(d=>d.kind!==kind)
    this.beads.clear()
    this.trays.get(kind)?.stain()
    this.counter.stain()
    this.paint()
  }

  reset() {
    this.hide()
    this.trails=[]
    this.drops=[]
    this.hit=this.miss=false
    for(const tray of this.trays.values())tray.stain()
    this.counter.stain()
    this.beads.clear()
    this.paint()
  }

  private hide() {
    this.current=undefined
    this.active=this.bottle.visible=false
    this.blast=this.returning=-1
    this.jet.clear()
    this.gauge.clear()
  }

  private paint() {
    for(const [kind,tray] of this.trays)tray.refresh(this.trails.filter(t=>t.kind===kind))
    this.counter.refresh(this.trails)
  }

  private stamp(trail:Trail,x:number,y:number,r:number) {
    const tray=onTray(x,y)
    const dots=tray ? trail.plate : trail.board
    const last=dots[dots.length-1]
    if(last && Math.hypot(last.x-x,last.y-y)<1.2) last.r=Math.max(last.r,r)
    else if(dots.length<900)dots.push({x,y,r})
    ;(tray ? this.trays.get(trail.kind)! : this.counter).stain()
  }

  private flow(dt:number,snap=false) {
    if(!this.current)return
    // The lower end of a viscous stream lags behind the moving nozzle.
    const drag=snap||this.reducedMotion?1:1-Math.exp(-dt*26)
    const dx=(this.tx-this.x)*drag,dy=(this.ty-this.y)*drag
    const dist=Math.hypot(dx,dy)
    const n=Math.max(1,Math.ceil(dist/3.5))
    const pressure=clamp(this.elapsed/1.65)
    this.pooling=clamp(this.pooling+dt-dist*.032)
    const width=8.7+pressure*4.4+Math.sin(this.elapsed*24)*.84+this.pooling*7.8
    for(let i=1;i<=n;i++) {
      const x=this.x+dx*i/n,y=this.y+dy*i/n
      if(inside(x,y))this.hit=true
      else this.miss=true
      this.stamp(this.current,x,y,width+Math.sin((x+y)*.084)*.72)
    }
    this.x+=dx
    this.y+=dy
    // A heavy pour pools and then slumps down the cut face.
    if(this.pooling>.28){
      const t=(this.pooling-.28)/.72
      this.stamp(this.current,this.x+4*Math.sin(t*4),this.y+t*33,6+3*Math.cos(t*6))
    }
    this.spray+=dt*(10+pressure*17)+dist/29
    if(this.spray>=1){
      this.splash(Math.floor(this.spray))
      this.spray%=1
    }
  }

  private splash(count:number) {
    if(this.reducedMotion)return
    for(let i=0;i<count && this.drops.length<56;i++) {
      const a=rand(0,pi*2),speed=rand(48,163)
      this.drops.push({kind:this.kind,x:this.x,y:this.y,r:rand(1.9,5.1),
        vx:Math.cos(a)*speed,vy:Math.sin(a)*speed*.63,z:2,vz:rand(66,191),
        bounce:false,mark:this.current})
    }
  }

  private particles(dt:number) {
    const g=this.beads.clear()
    for(let i=this.drops.length-1;i>=0;i--) {
      const p=this.drops[i]
      p.x+=p.vx*dt
      p.y+=p.vy*dt
      p.z+=p.vz*dt-536*dt*dt
      p.vz-=1072*dt
      if(p.z<=0){
        if(p.mark && !p.bounce && p.vz < -130){
          p.z=0
          p.bounce=true
          p.vz*=-.37
          p.vx*=.54
          p.vy*=.54
        }else{
          if(p.mark)this.stamp(p.mark,p.x,p.y,p.r*1.1)
          this.drops.splice(i,1)
          continue
        }
      }
      const {x,r}=p,y=p.y-p.z,c=palette[p.kind]
      const stretch=r*(1+clamp(Math.abs(p.vz)/380))
      if(p.mark)g.ellipse(x,p.y+1,r*1.2,.5*r).fill({color:0x541827,alpha:.2})
      g.ellipse(x,y,r,stretch).fill(c[0])
        .ellipse(x,y-.45,.79*r,.79*stretch).fill(c[2])
        .circle(x-.25*r,y-.35*stretch,.35*r).fill(c[4])
    }
  }

  private stream(x:number,y:number,width:number,bend:number){
    const g=this.jet.clear(),c=palette[this.kind]
    const nx=this.bottle.x,ny=this.bottle.y
    const dx=x-nx,dy=y-ny
    for(let i=0;i<4;i++){
      const offset=[0,0,-.13,-.24][i]*width
      const py=ny+offset
      g.moveTo(nx,py)
        .bezierCurveTo(nx+dx*.32+bend,py+dy*.19,
          nx+dx*.65-bend*.6,py+dy*.62+8,x,py+dy)
        .stroke({width:width*[1,.81,.46,.14][i],color:c[[0,2,3,4][i]],cap:'round'})
    }
  }

  // Pinch the middle of the plastic while the displaced liquid swells the
  // shoulder and base. The cap stays rigid around the nozzle pivot.
  private pinch(force:number) {
    const {buffer}=this.bottle.geometry.getAttribute('aPosition')
    for(let j=0;j<=24;j++) {
      const t=clamp((j-8)/16)
      const strain=force*Math.sin(pi*t)
      const half=90+strain*(26*Math.cos(2*pi*t)+5)
      buffer.data[j*4]=90-half
      buffer.data[j*4+2]=90+half
    }
    buffer.update()
  }

  private hold() {
    const p=clamp(this.elapsed/1.65), motion=this.reducedMotion?0:1
    const pulse=Math.sin(this.elapsed*(16+p*8))*motion
    const tilt=this.tilt+motion*(.026+p*p*p*.078)*Math.sin(this.elapsed*36)
    const h=49+4*pulse
    const s=this.bottle
    s.position.set(this.tx+h*Math.sin(tilt),this.ty-h*Math.cos(tilt))
    s.rotation=pi+tilt
    s.scale.set(.53,.53*(1+.026*pulse))
    this.pinch(.31+.44*p+.26*pulse)
    this.stream(this.x,this.y,10+4*p+pulse*1.62,4*pulse)
    const g=this.gauge.clear()
    // Keep the gauge beside the bottle, clear of the ingredient illustration.
    const x=clamp(s.x+59*Math.cos(tilt)+45*Math.sin(tilt),23,377)
    const y=s.y+59*Math.sin(tilt)-45*Math.cos(tilt)
    const alarm=p>.77
    g.circle(x,y,19).fill('#321932').circle(x,y,16.4).fill('#fff3c7')
    const a=pi*.78
    const ax=x+12*Math.cos(a),ay=y+12*Math.sin(a)
    g.moveTo(ax,ay).arc(x,y,12,a,a+1.44*pi).stroke({width:5,color:0xe6b979,cap:'round'})
    if(p>0)g.moveTo(ax,ay).arc(x,y,12,a,a+1.44*pi*p).stroke({width:5.5,color:alarm?0xea2512:0x079974,cap:'round'})
    const needle=a+1.44*pi*p
    g.moveTo(x,y).lineTo(x+Math.cos(needle)*11,y+Math.sin(needle)*11)
      .stroke({color:0x361636,width:3,cap:'round'}).circle(x,y,3).fill(0x361636)
    if(alarm){
      g.moveTo(x,y-39).lineTo(x,y-28).stroke({width:8,color:0x471327,cap:'round'})
        .moveTo(x,y-39).lineTo(x,y-28).stroke({width:4,color:0xffda00,cap:'round'})
        .circle(x,y-21,4).fill(0x471327).circle(x,y-21,2).fill(0xffda00)
    }
  }

  recoil() {
    if(!this.current)return
    this.finish()
    this.returning=-1
    this.blast=0
    this.bottle.visible=true
    this.pinch(0)
    this.miss=true
  }

  private rocket(dt:number) {
    this.blast+=dt
    const t=this.blast
    if(t>.77){this.hide();return}
    const s=this.bottle,turn=clamp(t/.134)
    const launch=clamp((t-.088)/.65)
    const ease=turn*(2-turn)
    const motion=this.reducedMotion?0:1
    const x=this.tx+(276-this.tx)*ease+launch*launch*193*motion
    const y=this.ty+(463-this.ty)*ease+launch*launch*278*motion
    s.position.set(x,y)
    const angle=Math.atan2(130-x,y-160)
    s.rotation=(this.tilt-pi)*(1-ease)+angle*ease+Math.max(0,t-.41)*12*motion
    s.scale.set(.54+Math.sin(t*63)*.045*motion,.54)
    s.alpha=clamp((.77-t)*5)
    if(t>=.46){this.jet.clear();return}
    const u=clamp(t/.18)
    const tx=this.tx+(130-this.tx)*u,ty=this.ty+(160-this.ty)*u
    const bend=(12+Math.sin(t*36)*22)*motion
    this.stream(tx,ty,(14+5*Math.sin(t*51))*clamp((.46-t)*12),bend)
    if(motion&&this.drops.length<52){
      const f=Math.random()
      this.drops.push({kind:this.kind,x:x+(tx-x)*f+rand(-11,11),y:y+(ty-y)*f+68,z:68,
        vx:rand(-136,32),vy:rand(-182,-30),vz:rand(20,75),r:rand(2,7),bounce:false})
    }
  }

  update(dt:number){
    if(this.active){
      this.elapsed+=dt
      this.tilt+=(clamp((200-this.tx)*.014,-.84,.84)-this.tilt)*(1-Math.exp(-10*dt))
      this.flow(dt)
      this.hold()
    }else if(this.blast>=0)this.rocket(dt)
    else if(this.returning>=0){
      this.returning+=dt
      const p=clamp(this.returning/.18)
      this.pinch(.5*Math.exp(-p*5)*Math.cos(p*9))
      this.bottle.alpha=1-p*p
      if(!this.reducedMotion){
        this.bottle.rotation+=dt*2.1
        this.bottle.y-=dt*166
        this.bottle.scale.set(.53*(1-p**3)*(1+.12*Math.sin(pi*2*p)))
      }
      if(p===1)this.hide()
    }
    if(this.drops.length || this.beads.visible){
      this.particles(dt)
      this.beads.visible=this.drops.length>0
    }
    this.paint()
  }
}
