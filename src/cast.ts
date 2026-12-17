import { asset } from './assets'
import { Container, Graphics, Sprite, Texture } from 'pixi.js'

type Ctx = CanvasRenderingContext2D
type Eye = [outline: string, irisX: number, irisY: number, radius: number, lid: string]
interface Pose {
  // Each head and collar meet at the neck joint. Coordinates are in the source portrait.
  joint: [number, number]
  chin: string
  collar: string
  skin: string
  shade: string
  eyes: Eye[]
  brows: string[]
  smile: [x: number, y: number, width: number, rotation: number]
  zoom: number
  tempo: number
}

const ink = '#230d20'
const poses: Record<string, Pose> = {
  gaz: {
    joint: [257,310], zoom: .426, tempo: 4,
    chin: 'M0 293L132 294L165 269Q176 342 299 346Q389 331 403 280L512 286',
    collar: 'M0 303L143 303L159 293L190 317Q256 363 355 321L512 311',
    skin: '#ffb481', shade: '#da7355',
    eyes: [
      ['M214 187C214 149 267 152 263 188S214 212 214 187',241,187,10,'M214 186Q241 204 264 184'],
      ['M294 185C288 148 336 142 335 180Q336 195 323 198Q314 185 294 185',311,179,10,'M294 180Q317 191 335 174']
    ],
    brows: ['M199 168Q208 115 247 139Q270 157 275 141Q279 189 239 157Q220 143 199 168','M286 140L287 172L320 144L346 159Q332 99 297 140Z'],
    smile: [278,226,122,-.074]
  },
  pam: {
    joint: [266,335], zoom:.427, tempo:4.6,
    chin: 'M0 368L156 353L164 330Q205 374 261 361Q315 370 345 332L367 339L512 357',
    collar: 'M0 374L168 339L205 338L287 340L342 343L512 365',
    skin: '#ffb180', shade:'#de795c',
    eyes: [
      ['M194 237Q194 211 218 214C247 214 261 238 245 254Q227 259 208 257Q195 254 194 237',228,236,10,'M194 235Q221 255 252 237'],
      ['M284 235C280 209 313 188 330 206Q346 237 306 245Q287 246 284 235',306,225,10,'M285 229Q309 241 336 214']
    ],
    brows: ['M181 198Q191 128 252 196L216 178Z','M272 192Q278 120 326 178L294 167Z'],
    smile: [277,278,80,-.13]
  },
  tyler: {
    joint:[252,272], zoom:.426, tempo:5.4,
    chin:'M0 247L141 257L172 249L177 264L225 300Q251 329 298 296L341 238L512 238',
    collar:'M0 315L148 271L169 270L172 227L338 216L349 267L512 297',
    skin:'#c46738', shade:'#94422c',
    eyes:[
      ['M184 168C184 139 224 141 228 169S183 205 184 168',209,170,10,'M184 166Q200 181 227 166'],
      ['M262 154C262 125 306 119 308 152S264 185 262 154',282,156,10,'M262 154Q287 165 308 149']
    ],
    brows:['M166 154Q171 94 227 131L230 148L209 145L190 138Z','M243 120L249 144L296 116L317 128Q300 63 255 126Z'],
    smile: [251,207,103,-.20]
  },
  sharon: {
    joint:[285,366], zoom:.418, tempo:5,
    chin:'M0 440L104 435L131 405L149 373L167 380L172 403L215 403L232 365Q303 414 381 373L455 389L512 396',
    collar:'M0 431L135 411L240 402L241 381L336 390L339 397L512 385',
    skin:'#ffb080', shade:'#d66b49',
    eyes:[
      ['M246 258C247 224 304 234 308 263S247 293 246 258',278,260,11,'M247 258Q280 279 307 262'],
      ['M333 247Q331 216 355 216C381 217 378 263 355 265Q329 261 333 247',350,244,10,'M333 246Q354 257 374 233']
    ],
    brows:['M245 205L257 196L306 206L307 196Q319 236 271 215Z','M322 192L349 161L368 182L349 178L325 217Z'],
    smile: [325,303,72,-.10]
  },
  nigel: {
    joint:[250,272], zoom:.428, tempo:3.1,
    chin:'M0 296L195 301L214 276L249 317L335 356L413 334L512 324',
    collar:'M0 368L202 310L209 270L272 325L278 351L341 354L512 391',
    skin:'#ffb580', shade:'#d47154',
    eyes:[
      ['M225 175Q253 160 274 158Q280 189 254 196Q233 197 225 175',249,174,10,'M224 173Q248 166 274 156'],
      ['M296 151L333 148L331 176Q317 168 298 164Z',311,156,9,'M296 153L333 146']
    ],
    brows:['M186 145Q182 54 269 127L273 120L274 144L212 114Z','M283 117L286 142L322 113L336 115Q327 76 291 125Z'],
    smile: [301,260,38,-.06]
  },
  keith: {
    joint:[230,295], zoom:.443, tempo:6.7,
    chin:'M0 270L124 276L137 321Q252 364 358 317L336 263L512 260',
    collar:'M0 283L130 281L132 289L323 288L363 299L512 310',
    skin:'#fff6ef', shade:'#d8c6c2',
    eyes:[
      ['M166 171Q165 144 193 141L246 160Q251 195 211 198Q167 193 166 171',216,171,13,'M166 167Q199 192 247 170'],
      ['M268 151L292 132Q319 144 302 174Q280 185 272 173Z',286,161,9,'M270 162Q288 173 310 154']
    ],
    brows:[], smile:[196,209,198,0]
  }
}

function tile(w:number, h:number, paint:(ctx:Ctx)=>void) {
  const canvas=document.createElement('canvas')
  canvas.width=w; canvas.height=h
  const ctx=canvas.getContext('2d')!
  ctx.lineJoin='round'; ctx.lineCap='round'
  paint(ctx)
  return Texture.from(canvas)
}

function path(ctx:Ctx,d:string,colour:string,line=0) {
  const shape=new Path2D(d)
  ctx.fillStyle=colour; ctx.fill(shape)
  if(line) { ctx.lineWidth=line; ctx.strokeStyle=ink; ctx.stroke(shape) }
}

function layer(parent:Container, texture:Texture,x=0,y=0) {
  const sprite=new Sprite(texture)
  sprite.position.set(x,y)
  parent.addChild(sprite)
  return sprite
}

// Each eye has a bespoke silhouette. Cache a few small gaze and eyelid cels
// so that neither a new texture nor a new stencil mask is needed during play.
function gaze(p:Pose, look:number, down=0) {
  return tile(254,175,c=>{
    c.translate(-138,-115)
    for(const [d,x,y,r,lid] of p.eyes) {
      c.save()
      const shape=new Path2D(d)
      c.clip(shape)
      if(look===3) {
        c.fillStyle=p.skin; c.fill(shape)
      } else {
        c.fillStyle='#fffcfb'; c.fill(shape)
        c.beginPath()
        c.ellipse(x+look*7,y+down,r+1,r+3,-.08,0,Math.PI*2)
        c.fillStyle=ink; c.fill()
        c.beginPath(); c.arc(x+look*7-3,y+down-4,2.8,0,Math.PI*2)
        c.fillStyle='#fff'; c.fill()
      }
      c.restore()
      if(look===3) { c.strokeStyle=ink; c.lineWidth=7; c.stroke(new Path2D(lid)) }
    }
  })
}

function vowel(width:number, amount:number, cross:boolean, skin:string) {
  return tile(166,102,c=>{
    const r=width/2
    const lip=width*.16
    const open=amount*(width*.39+9)
    c.translate(83,20)
    if(cross&&width>38) {
      const mask=`M${-r-4} -1Q0 ${lip*2.25} ${r+4} -1Q0 ${lip*3.5} ${-r-4} -1`
      path(c,mask,skin)
      c.strokeStyle=skin; c.lineWidth=9; c.stroke(new Path2D(mask))
    }
    if(cross)c.translate(0,lip+3)
    const mid=cross?-7:lip
    const top=mid*2-open*.32
    const bottom=mid*2+open*1.68
    const d=`M${-r} 0Q0 ${top} ${r} 0Q0 ${bottom} ${-r} 0`
    c.save()
    c.clip(new Path2D(d))
    path(c,d,'#541426')
    path(c,`M${-r} 0Q0 ${top+24} ${r} 0V-30H${-r}Z`,'#fffaf2')
    c.fillStyle='#ff6878'; c.beginPath()
    c.ellipse(-3,bottom*.5+4,r*.73,16,0,0,2*Math.PI); c.fill()
    c.restore()
    c.strokeStyle=ink; c.lineWidth=5; c.stroke(new Path2D(d))
  })
}

// Two finger poses share a wrist pivot. The forearm extends below the counter.
function gesture(p:Pose,thumb:boolean) {
  return tile(180,350,c=>{
    path(c,'M44 100L6 336H152L115 107Z',p.skin,8)
    path(c,'M81 140Q76 222 46 301L142 303L111 140Z',p.shade)
    const digit=thumb?'M86 86Q117 58 119 22C124 -5 170 4 149 73L130 123':'M71 87L61 28C58 1 94 -7 98 30L107 93'
    path(c,digit+'Q146 98 132 134Q131 177 82 175Q17 171 25 110Q28 78 71 87Z',p.skin,8)
    path(c,'M31 122Q41 157 89 146L132 132Q111 190 53 161Z',p.shade)
    for(let i=0;i<3;i++) {
      c.save()
      c.translate(30-i*2,72+i*23)
      path(c,'M7 0Q-14 12 5 25L45 31C65 31 71 5 50 3Z',p.skin,6)
      c.restore()
    }
    if(!thumb) path(c,'M130 128Q149 73 89 78C65 81 70 110 93 109L99 114',p.skin,6)
    path(c,'M37 84Q38 77 53 80L61 83Q47 83 37 90Z','#fff6db')
  })
}

const lowerBill='M197 211C272 258 364 185 428 230Q390 229 331 262Q254 308 197 211Z'

function buildRig(who:string,image:HTMLImageElement) {
  const p=poses[who]
  const bird=who==='keith'
  const [w,h]=[image.width,image.height]
  const [nx,ny]=p.joint
  const root = new Container()
  root.pivot.set(256,h-16)
  const cropped=(c:Ctx,d:string)=>{
    c.save(); c.clip(new Path2D(d)); c.drawImage(image,0,0); c.restore()
  }
  layer(root,tile(w,h,c=>{
    // Occluded parts of the neck become visible during a nod.
    if(who==='gaz') path(c,'M156 317L163 260L341 267L348 345Q234 407 156 317Z',p.shade,6)
    if(who==='sharon') path(c,'M244 414L246 342L334 345L336 407Z',p.shade,6)
    if(who==='nigel') path(c,'M213 331L202 232L276 263L267 351Z',p.shade,6)
    cropped(c,p.collar+'L512 521H0Z')
  }))
  const head=new Container()
  head.pivot.set(nx,ny)
  head.position.set(nx,ny)
  root.addChild(head)
  const brows = p.brows.map(b=>tile(240,150,c=>{
    c.translate(-140,-80)
    cropped(c,b)
    // Separate the dark ink from the skin inside each brow's attachment.
    const patch=c.getImageData(0,0,240,150)
    for(let j=0;j<patch.data.length;j+=4)
      patch.data[j+3]*=unit((152-patch.data[j])/56)
    c.putImageData(patch,0,0)
  }))
  layer(head,tile(w,h,c=>{
    cropped(c,p.chin+'L512 0H0Z')
    for(const tex of brows) {
      const patch=tile(240,150,ctx=>{
        ctx.drawImage(tex.source.resource,0,0)
        ctx.globalCompositeOperation='source-in'
        ctx.fillStyle=p.skin
        ctx.fillRect(0,0,240,150)
      })
      for(const [x,y] of [[140,80],[139,80],[141,80],[140,79],[140,81]]) c.drawImage(patch.source.resource,x,y)
      patch.destroy(true)
    }
    if(bird) {
      c.globalCompositeOperation='destination-out'
      path(c,'M197 212C272 258 364 185 428 230L434 285L245 286L213 252Z','#000')
      c.globalCompositeOperation='source-over'
      path(c,'M196 210L209 297L329 297L316 247Z','#fff5ea')
      path(c,'M196 208Q244 236 302 224Q234 246 196 208','#fda50b')
    }
  }))
  const browBones=brows.map((tex,i)=>{
    const s=layer(head,tex)
    s.pivot.set(75+i*98,80)
    s.position.set(215+i*98,160)
    return s
  })
  const looks=[...[-1,0,1,3].map(l=>gaze(p,l)), ...[-1,0,1].map(l=>gaze(p,l,7))]
  const eyes=layer(head,looks[1],138,115)
  const [mx,my,mw,angle]=p.smile
  let mouth:Sprite
  const cavity=bird?head.addChild(new Graphics()):null
  const lips:Texture[]=[]
  if(bird) {
    mouth=layer(head,tile(w,h,c=>{
      path(c,lowerBill,'#ffaf00',6)
      path(c,'M236 254C282 283 353 228 416 228Q386 229 324 262Q275 287 236 254','#ec7002')
    }),mx,my)
    mouth.pivot.set(mx,my)
  } else {
    for(let i=0;i<10;i++) lips.push(vowel(mw,(i%5)*.25,i>=5,p.skin))
    mouth=layer(head,lips[0],mx,my)
    mouth.pivot.set(83,20)
    mouth.rotation=angle
  }
  const hand=bird?null:layer(root,gesture(p,true))
  if(hand) hand.pivot.set(77,226)
  const raised=bird?null:gesture(p,false)
  const thumb=hand?.texture
  // Physical splatter stays attached to the cheek even while the customer recoils.
  const stain= (base:string,shine:string) => tile(151,161,c=>{
    path(c,'M21 54C-1 27 18 10 49 32C62 31 73 0 87 10Q97 11 88 39Q101 42 122 29C151 23 159 59 122 62Q95 68 111 90C125 115 100 122 91 95C83 70 68 88 72 128Q70 166 55 141L49 90C45 67 28 102 19 88Q11 80 29 67Z',base,5)
    path(c,'M24 45Q19 21 50 40Q31 37 24 45M61 38Q81 7 79 25Q66 30 61 38',shine)
  })
  const stains: Record<string,Texture>={mayo:stain('#fff0cb','#fffdf3'),hot:stain('#fa621a','#ffc72f'),ketchup:stain('#ea3b1d','#ffa461')}
  const splat=layer(head,stains.ketchup,mx-75,my-52)
  splat.pivot.set(69,54)
  splat.visible=false
  const symbol=layer(head,tile(88,90,c=>{
    path(c,'M25 4Q45 40 78 20L85 44Q54 51 70 79L45 85Q44 46 10 65L4 43Q34 42 9 13Z','#fc533a',5)
    path(c,'M32 23Q42 35 64 34Q50 41 52 61Q44 45 24 50Q39 43 32 23','#ffefb9')
  }),bird?146:who==='nigel'?125:112,bird?107:117)
  symbol.pivot.set(44,45)
  symbol.visible=false
  return {root,p,head,brows:browBones,eyes,looks,mouth,lips,hand,raised,thumb,splat,stains,symbol,bird,cavity}
}

const unit=(x:number)=>Math.max(0,Math.min(1,x))
const spring=(x:number)=>1-Math.exp(-5.5*x)*Math.cos(x*9)
const sin=Math.sin
type Rig=ReturnType<typeof buildRig>

export class Customer {
  nod=0
  lean=0
  gulp=0
  bite=0
  chew=0
  get lips(){
    const rig=this.current!
    const [x,y]=rig.p.smile
    return rig.head.toGlobal({x:x+(rig.bird?92:0),y:y+(rig.bird?22:12)})
  }
  sauceKind='ketchup'
  reducedMotion=false
  private rigs: Record<string,Rig>={}
  private current?:Rig
  private clock=0
  private since=0
  private beat='order'
  private volume=0
  private target=0
  private down=false
  private attention=0
  constructor(private parent:Container){}
  async init() {
    await Promise.all(Object.keys(poses).map(async who=>{
      const image=new Image()
      image.src=asset('./cast/'+who+'.png')
      await image.decode()
      this.rigs[who]=buildRig(who,image)
    }))
  }
  show(who:string) {
    if(this.current) this.current.root.removeFromParent()
    const actor=this.rigs[who]
    this.current=actor
    if(!actor) return
    this.parent.addChild(actor.root)
    this.clock=this.volume=this.target=this.attention=0
    this.react('order')
    this.update(0,0)
  }
  react(event:string) {
    this.since=0
    this.beat=event
  }
  lookAt(x:number,y:number) {
    this.target=Math.max(-1,Math.min(1,(x-110)/90))
    this.down=y>165
    this.attention=.64
  }
  update(dt:number,mouth:number) {
    const rig=this.current
    if(!rig) return
    this.clock+=dt
    this.since+=dt
    this.attention-=dt
    this.volume+=(unit(mouth)-this.volume)*(1-Math.exp(-dt*33))
    const {root,p,head,eyes,looks,hand,brows,lips,splat,symbol}=rig
    const t=this.clock, s=this.since, event=this.beat
    const motion=this.reducedMotion?0:1
    const entry=motion?spring(Math.min(1,t/.68)):1
    const angle=t*p.tempo*motion
    const breath=sin(angle)
    const emphasis=unit(s*9)*unit(2.2-s)
    const annoyed=event==='wrong'||event==='splash'||event==='impatient'
    const joy=event==='success'
    const alarm=event==='splash'||event==='spill'
    const jump=motion*Math.exp(-5*s)*sin(14*s)
    const shock=alarm&&motion?Math.exp(-4*s)*sin(21*s):0
    const bounce=joy&&motion?Math.abs(sin(s*9))*Math.exp(-1.45*s):0
    const shake=annoyed&&motion?sin(30*s)*Math.exp(-2.5*s):0
    const look=this.attention>0?this.target:event==='heckle'?-.95*emphasis:sin(angle*.7)*.62
    const energy=Math.max(this.volume,this.bite,this.chew*.24)
    const shift=motion*(joy?-.15:annoyed?.105:event==='heckle'?-.23:0)
    root.position.set(110-150*(1-entry)+shake*6,215+Math.max(0,1-entry)*62-bounce*3)
    root.scale.set(p.zoom*(1-breath*.005-shock*.08),p.zoom*(1+breath*.009+energy*.009+shock*.085))
    root.rotation=.011*sin(angle*.65)+shift*.27*emphasis
    root.alpha=unit(entry*1.5)
    // Neck has a slower follow-through than shoulders. Speech gives small,
    // irregular head nods and the eyes lead a glance at the player or queue.
    head.position.set(p.joint[0]+look*5*motion+8*shake,p.joint[1]-4*breath+energy*7*motion-8*jump-14*bounce)
    head.rotation=motion*(.024*sin(angle-.7)+shift*.48*emphasis+shake*.083+look*.035-shock*.18)
    head.scale.set(1+this.bite*.13+this.chew*.09,1+this.bite*.11-this.chew*.055)
    head.rotation+=this.lean*motion
    head.y+=motion*this.nod
    head.y+=motion*(this.bite*12+this.chew*7)
    head.rotation+=motion*.078*(this.bite-this.chew)
    const cycle=(t+.12)%(2.2+p.tempo*.13)
    const shut=this.chew>.92||cycle<.103||(alarm&&s<.28)||(joy&&s<.30)
    const glance=this.attention>0&&this.down?4:0
    eyes.texture=looks[shut?3:glance+(look<-.48?0:look>.48?2:1)]
    for(let i=0;i<brows.length;i++) {
      const brow=brows[i]
      brow.y=160-3*energy+2*breath+emphasis*(annoyed?2:joy?-7:i===0?-7:-1)
      brow.rotation=emphasis*(i?1:-1)*(annoyed?-.105:joy?.085:.022)
    }
    if(rig.cavity) {
      // The lower beak hinges directly at the base of the bill.
      const jaw=.29*energy+.62*this.gulp+.11*Math.max(0,shock)
      rig.mouth.rotation=jaw
      const d=175*jaw
      rig.cavity.clear()
      if(jaw>.006) {
        rig.cavity.moveTo(197,210).bezierCurveTo(261,253,357,201,387,220)
          .quadraticCurveTo(369,222+d*.38,380-d*.2,222+d)
          .quadraticCurveTo(257,278+d*.45,197,210).fill(0x541426).stroke({color:ink,width:4})
        rig.cavity.moveTo(233,232+d*.28).quadraticCurveTo(288,222,341,228+d*.72)
          .lineTo(284,254+d*.6).fill(0xff6a79)
      }
    } else {
      const cross=annoyed&&emphasis>.132
      const level=Math.round(4*unit(energy*1.7+(joy?.48*emphasis:0)))
      rig.mouth.visible=level>0||cross
      rig.mouth.scale.set(1+this.bite*.5,1+this.bite*.72)
      rig.mouth.texture=lips[level+(cross?5:0)]
    }
    if(hand) {
      const gesturing=joy||annoyed||event==='heckle'
      const raised=gesturing&&motion?Math.max(0,spring(s/.4))*unit((2.1-s)*3):0
      hand.visible=raised>.05
      if(hand.visible) {
        hand.texture=joy?rig.thumb!:rig.raised!
        hand.position.set(91+sin(angle*2)*8,742-307*raised-24*bounce-energy*23)
        hand.rotation=.06+.22*sin(s*13)*emphasis+shake*.16
      }
    }
    symbol.visible=annoyed&&s<1.9
    if(symbol.visible) {
      symbol.rotation=motion*sin(s*23)*.17
      symbol.scale.set(motion?spring(s/.26)*unit((1.9-s)*4):1)
    }
    splat.visible=event==='splash'&&s<2.3
    if(splat.visible) {
      splat.texture=rig.stains[this.sauceKind]
      splat.scale.set(motion?spring(s/.24):1)
      splat.alpha=unit((2.3-s)*2)
      splat.y=p.smile[1]-52+motion*s*s*16
    }
  }
}
