import { asset } from './assets'
import { Container, Graphics, Sprite, Texture } from 'pixi.js'
import RAPIER from '@dimforge/rapier3d-compat'

type Pen = CanvasRenderingContext2D
type Paint = string | CanvasGradient
const ink = '#4b211f', white = '#fff9da'
const tau = Math.PI * 2
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const clamp = (x: number, min = 0, max = 1) => Math.max(min, Math.min(max, x))

// Paint the cartoon cels once at double size. Only sprite transforms run during play.
function art(w: number, h: number, draw: (c: Pen) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w * 2
  canvas.height = h * 2
  const c = canvas.getContext('2d')!
  c.scale(2, 2)
  c.translate(w / 2, h / 2)
  c.lineJoin = c.lineCap = 'round'
  draw(c)
  return Texture.from(canvas)
}

function path(c: Pen, d: string, fill: Paint | null, stroke = '', width = 2) {
  const p = new Path2D(d)
  if (fill) { c.fillStyle = fill; c.fill(p) }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p) }
  return p
}

function oval(c: Pen, x: number, y: number, rx: number, ry: number, fill: Paint, a = 0) {
  c.fillStyle = fill
  c.beginPath()
  c.ellipse(x, y, rx, ry, a, 0, tau)
  c.fill()
}

function shade(c: Pen, top: number, bottom: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, top, 0, bottom)
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col))
  return g
}

function drawTray(c: Pen) {
  oval(c, 0, 39, 145, 61, '#42131f34')
  oval(c, 0, 49, 134, 46, '#42131f55')
  path(c, 'M-149 -57 Q-153 -80 -129 -80 H129 Q153 -80 149 -57 L128 69 Q125 88 105 88 H-105 Q-125 88 -128 69Z', shade(c, -80, 88, '#ffefac','#edb567','#b36739'), ink, 4)
  path(c, 'M-140 -48 Q-143 -67 -124 -67 H124 Q143 -67 140 -48 L117 57 H-117Z', '#925339', ink, 2.5)
  path(c, 'M-138 -71 Q-133 -76 -123 -76 H30 M37 -76 H46 M102 -76 H121 Q143 -76 144 -67', null, white, 4)
  c.save()
  c.clip(path(c, 'M-147 -56 L-99 -76 L-71 -68 L70 -71 L119 -75 L148 -47 L134 -12 L139 31 L109 74 L51 66 L-81 72 L-126 63 L-144 27 L-136 -10Z', '#fff3d4', ink, 3))
  c.save()
  c.scale(1, .76)
  c.rotate(-.33)
  c.fillStyle = '#ef352377'
  for (let k = -210; k <= 210; k += 28) {
    c.fillRect(k, -200, 14, 400)
    c.fillRect(-200, k, 400, 14)
  }
  c.restore()
  path(c, 'M-148 -57 L-115 -34 L-108 55 L-141 42Z M142 -44 L119 -26 L112 53 L140 29Z', '#7a1a1a35')
  path(c, 'M-128 -38 L-122 -2 L-128 16 M125 31 L123 13 M128 -15 L131 -25', null, '#a4393055', 3)
  oval(c, 2, 13, 116, 65, '#771d1c4d')
  oval(c, 0, 13, 105, 61, '#61152388')
  c.restore()
  path(c, 'M-128 58 Q0 66 128 58 L127 71 Q124 88 105 88 H-105 Q-124 88 -127 71Z', '#dc894a', ink, 3.5)
  path(c, 'M-127 58 Q0 65 127 58 L126 67 Q0 75 -126 67Z', '#ffe8a7', '#8e432a')
  path(c, 'M-110 63 L-58 65 M-48 65 L-41 65 M70 65 L106 63', null, white, 3)
}

// Piece count, collision radius, and rendered width (in logical pixels).
const portions: Record<string, [number, number, number]> = {
  butter: [3, 12, 38], cheese: [11, 8, 39], beans: [20, 6.4, 23], bacon: [8, 9, 42],
  chicken: [8, 10, 38], onion: [7, 9, 38], chilli: [10, 9, 39], tuna: [8, 9, 38],
}
const pieces: Record<string, HTMLImageElement> = {}
let loading: Promise<void[]> | undefined

// FoodStage and Gull can initialise together without fetching each asset twice.
export function preloadPieces() {
  return loading ??= Promise.all(Object.keys(portions).map(async kind => {
    pieces[kind] = await loadSkin('piece-'+kind)
  }))
}

export function drawPiece(c: Pen, kind: string) {
  const img = pieces[kind]
  const w = Math.min(36,32*img.width/img.height), h = w*img.height/img.width
  c.drawImage(img,-w/2,-h/2,w,h)
}
type Bit = {
  kind: string, body: RAPIER.RigidBody, sprite: Sprite, shadow: Sprite, size: number,
  angle: number, spin: number, flip: number, time: number, hit: number, spilled: boolean, batch: { lost: boolean }
}
type Fleck = { kind:string, s:Sprite, x:number, y:number, dx:number, dy:number, at:number, turn:number }

function sprite(parent: Container, tex: Texture) {
  const s = parent.addChild(new Sprite(tex))
  s.anchor.set(.5)
  s.scale.set(.5)
  return s
}

function steam(c: Pen) {
  path(c, 'M1 29 C-20 11 15 4 -1 -27 C28 -3 -8 12 1 29Z', shade(c,-28,29,'#ffffff22','#fffde3','#ffffff66'))
}

function star(c: Pen) {
  path(c, 'M0 -13 Q2 -2 11 0 Q2 2 0 13 Q-2 2 -11 0 Q-2 -2 0 -13Z', '#fffde5','#ffbc30',1.5)
}

function chefKnife(c: Pen) {
  c.translate(-82,-4)
  const blade = 'M0 0 Q28 -13 90 -13 L95 -7 L95 15 Q39 24 0 0Z'
  const handle = 'M100 -13 Q133 -8 157 -13 Q164 -14 164 -7 L164 5 Q163 13 157 11 Q137 5 105 8 L98 3Z'
  c.save()
  c.translate(0,7)
  path(c, blade+' '+handle, '#27132866','#27132833',4)
  c.restore()
  path(c, blade, shade(c,-13,15,'#f3fcff','#aed5ea','#698ba8','#fff'), '#251e31', 3)
  path(c, 'M8 0 Q36 13 90 8 L90 14 Q41 21 8 0Z', '#faffff')
  path(c, 'M22 -4 L40 -8 L30 4 L15 1Z M54 -10 L59 -10 L44 7 L38 6Z M64 -10 L78 -10 L62 7 L48 8Z','#ffffffbb')
  path(c, 'M35 -7 Q58 -11 86 -11', null, '#fff', 2)
  path(c, handle, shade(c,-12,10,'#636c84','#31334b','#160f28'), '#200f20', 3)
  path(c, 'M110 -8 Q132 -5 157 -9', null, '#9299aa', 3)
  for(const x of [116,137,154]) {
    oval(c,x,-1,4,4,'#180f20')
    oval(c,x,-2,3.2,3.2,'#e89a45')
    oval(c,x-.5,-3,2.2,1.8,'#fff3b8')
  }
  path(c,'M88 -13 Q96 -18 104 -13 L104 8 Q100 14 91 14Z', shade(c,-13,14,'#fff','#c9dfed','#667f94','#b6cedc'), '#241a2a', 2.5)
}

function splitLine(c: Pen) {
  path(c,'M-101 0 L-74 -5 L-59 -4 L-46 -7 L-27 -5 L-2 -8 L12 -6 L30 -7 L45 -5 L72 -5 L99 0 L71 5 L51 4 L38 6 L19 5 L1 8 L-17 5 L-35 7 L-44 5 L-68 5Z',
    shade(c,-7,7,'#bc5d14','#ffe488','#fff4b9','#f4a332'), '#572016', 2.5)
  path(c,'M-47 0 L-30 1 L-20 -1 M-7 -1 L1 -2 L16 -1 M35 0 L48 -1',null,'#fff8d3',3)
}

function dropping(c: Pen) {
  oval(c,0,9,35,12,'#371d3477')
  path(c,'M-24 0 Q-40 -13 -41 -4 Q-40 2 -31 4 Q-48 13 -29 16 Q-17 13 -15 16 Q-16 23 -5 22 Q8 16 16 19 Q29 23 29 12 Q45 16 42 7 Q42 3 29 1 Q40 -11 29 -10 L18 -6 Z', '#d4d9c7', '#46352b', 2.4)
  path(c, 'M-22 5 Q-28 -1 -18 -8 Q-23 -15 -11 -20 Q-9 -27 2 -29 Q10 -31 9 -37 Q24 -27 16 -16 Q23 -14 21 -6 Q34 5 17 10 Q7 16 -3 11 Q-11 16 -22 5Z', shade(c,-26,11,'#ffffff','#fffce7','#d9dfca'), '#3a322e', 2.8)
  path(c,'M-18 -8 Q-10 -4 3 -9 M-11 -19 Q2 -16 9 -21 M18 -5 Q14 -2 8 -2',null,'#96a18e',2)
  path(c,'M-11 1 Q-5 -5 1 0 Q8 -4 9 3 Q6 6 5 12 Q1 16 -1 10 Q-1 4 -5 7 Q-14 7 -11 1Z', '#95bc35','#454f23',2)
  oval(c,-5,1,2.5,1.5,'#e3ee8a')
  oval(c,-30,-15,3,4,'#fffcdb',-.56)
  oval(c,34,-18,2.5,4,'#fffcdb',.52)
}

type Axis = 'x'|'y'
type Slice = { axis: Axis, reverse: boolean, at: number }

async function loadSkin(name: string) {
  const img = new Image()
  img.src = asset('./art/' + name + '.webp')
  await img.decode()
  return img
}

// World axes are X along the counter, Z towards the cook and Y up.
const unit = 50, surface = .69, step = 1 / 60
export class FoodStage {
  reducedMotion = false
  private world!: RAPIER.World
  private plate = new Container()
  private pot = new Container()
  private skin = new Container()
  private peel = new Graphics()
  private quarters: Sprite[] = []
  private middle?: Sprite
  private layer = new Container()
  private ingredients = new Map<string,Container>()
  private sequence = 0

  stack(kind:string) {
    let group=this.ingredients.get(kind)
    if(!group){
      group=this.layer.addChild(new Container({label:kind,sortableChildren:true}))
      this.ingredients.set(kind,group)
    }
    group.zIndex=++this.sequence
    return group
  }
  private puffs: Sprite[] = []
  private glints: Sprite[] = []
  private cuts: Slice[] = []
  private seams: Sprite[] = []
  private clip = new Graphics()
  private knife = new Container()
  private flare: Sprite
  private dirt: Sprite
  private soiled = -1
  private bin?: { x: number, y: number, at: number }
  private refill = false
  private textures: Record<string, Texture> = {}
  private bits: Bit[] = []
  private flecks: Fleck[] = []
  private strings = new Graphics()
  private now = 0
  private spare = 0
  private opened = -1
  private launch = -1
  private shine = -1
  private onSpill: (x: number, y: number) => void

  constructor(parent: Container, onSpill: (x: number, y: number) => void) {
    this.onSpill = onSpill
    parent.addChild(this.plate)
    this.plate.position.set(200, 123)
    sprite(this.plate, art(320, 204, drawTray)).scale.set(.555)
    this.plate.addChild(this.pot)
    this.pot.y = -3
    this.layer.sortableChildren = true
    this.plate.addChild(this.layer)
    this.stack('cheese').addChild(this.strings)
    this.strings.zIndex = 103
    const mist = art(36, 64, steam), sparkle = art(26, 30, star)
    for(let i = 0; i < 5; i++) {
      this.puffs.push(sprite(this.plate, mist))
      this.glints.push(sprite(this.plate, sparkle))
    }
    this.plate.addChild(this.knife)
    sprite(this.knife, art(180,58,chefKnife)).anchor.set(8/180,25/58)
    this.flare = sprite(this.knife, sparkle)
    this.dirt = sprite(this.plate, art(96,84,dropping))
    this.textures.shadow = art(48, 28, c => oval(c,0,0,20,11,'#691a16'))
    this.textures.melt = art(48, 28, c => {
      path(c,'M-22 -2 Q-24 -10 -6 -10 Q8 -15 14 -8 Q27 -7 21 2 Q25 10 10 9 Q0 14 -8 9 Q-23 11 -22 -2Z',
        shade(c,-10,10,'#fff282','#ffce0f','#ffb511'),'#e3840f',1.4)
      path(c,'M-18 -4 Q-16 -7 -10 -7 M9 6 Q16 7 18 3',null,'#fffbc1',2.2)
    })
    for (const [name, color, edge] of [
      ['beans','#ff7513','#b8310d'],['chilli','#e7460e','#962011'],
      ['butter','#ffda1b','#df8c09'],['chicken','#f8bc52','#bf4c14'],
      ['tuna','#ffb087','#c85838'],['bacon','#ee4728','#85211f']
    ]) {
      this.textures[name+'Fleck'] = art(16,16,c=>{
        if(name==='beans'||name==='chilli'||name==='butter') {
          path(c,'M0 7 Q-8 -1 -4 -5 Q0 -9 4 -5 Q8 -1 0 7Z',color,edge,1.5)
          oval(c,-1,-3,2,1.2,'#fff4ab',-.65)
        } else {
          path(c,'M-6 -2 L-2 -5 L6 -3 L4 4 L-2 3Z',color,edge,1.5)
          path(c,'M-3 -2 L2 -1',null,'#ffdfae',1.5)
        }
      })
      if(name==='beans'||name==='chilli') this.textures[name+'Pool'] = art(48,28,c=>{
        path(c,'M-22 0 Q-23 -8 -12 -7 Q-3 -14 6 -9 Q18 -12 20 -4 Q28 5 12 7 Q4 12 -4 9 Q-18 12 -17 6 Q-22 5 -22 0Z',
          shade(c,-10,9,color,edge),edge,1.5)
        path(c,'M-18 0 Q-17 -4 -10 -4 M12 4 Q17 3 18 1',null,'#ffc76e',1.8)
      })
    }
    this.reset()
  }

  async init() {
    const [whole, open] = await Promise.all([loadSkin('whole'), loadSkin('open'), RAPIER.init(), preloadPieces()])
    for(const name of Object.keys(portions)) {
      const tex = this.textures[name] = Texture.from(pieces[name])
      tex.source.autoGenerateMipmaps = true
      tex.source.mipmapFilter = 'linear'
    }
    this.middle = sprite(this.pot, art(238, 174, c => c.drawImage(open, -119, -87, 238, 174)))
    this.pot.addChild(this.skin, this.peel)
    // Crop at exact pixel boundaries so the four cels join seamlessly before the cut.
    for(let i=0; i<4; i++) {
      const x = (i%2)*106, y = Math.floor(i/2)*77
      const quarter = art(106, 77, c => c.drawImage(whole, -53-x, -38.5-y, 212, 154))
      this.quarters.push(sprite(this.skin, quarter))
    }
    const seam = art(212, 24, splitLine)
    this.seams = [sprite(this.pot,seam),sprite(this.pot,seam)]
    this.seams[1].rotation = Math.PI/2
    this.seams[1].scale.x = .37
    this.pot.addChild(this.clip)
    this.update(0)
    this.world = new RAPIER.World({ x: 0, y: -25, z: 0 })
    this.world.timestep = step
    // Low curved lip along the jacket catches most loose pieces while still
    // letting a shaky throw spill. The cut surface is open at the top.
    const shape: number[] = [], triangles: number[] = []
    for(let i=0; i<24; i++) {
      const x = 1.99*Math.cos(i*tau/24), z = 1.18*Math.sin(i*tau/24)
      shape.push(x*.82, surface, z*.82, x, surface+.096, z, x*1.09, 0, z*1.15)
      const j = i*3, next = (j+3)%72
      if (i>0 && next!==0) triangles.push(0, next, j)
      for(let k=0; k<2; k++) {
        const a = j+k, b = next+k
        triangles.push(a,b,a+1,b,b+1,a+1)
      }
    }
    this.world.createCollider(RAPIER.ColliderDesc.trimesh(new Float32Array(shape), new Uint32Array(triangles)).setFriction(1).setRestitution(.18))
    this.world.createCollider(RAPIER.ColliderDesc.cuboid(6, .1, 4).setTranslation(0,-.1,0))
  }

  private remove(bit: Bit) {
    this.world.removeRigidBody(bit.body)
    bit.sprite.destroy()
    bit.shadow.destroy()
  }

  reset() {
    for(const b of this.bits) this.remove(b)
    for(const p of this.flecks) p.s.destroy()
    this.flecks.length = 0
    this.strings.clear()
    this.bits.length = 0
    this.now = this.spare = 0
    this.launch = this.opened = this.shine = this.soiled = -1
    this.bin = undefined
    this.refill = false
    this.cuts = []
    this.update(0)
  }

  get plateView(): Container { return this.plate }
  piece(kind:string){return new Sprite(this.textures[kind])}
  scorch(){this.pot.tint=0x683523}
  bite(){
    const chunks=this.bits.filter((b,i)=>i%2===0)
    for(const b of chunks)this.remove(b)
    this.bits=this.bits.filter((_,i)=>i%2!==0)
  }

  mash(x:number,y:number){
    const marks=this.pot.addChild(new Graphics())
    marks.label='mash'
    marks.position.set(x,y)
    for(let i=-1;i<=1;i++){
      marks.ellipse(i*13,4+i*i*3,19,11).fill(0xffce63)
      marks.ellipse(i*13,1+i*i*3,18,10).fill(0xfff3c7)
      marks.moveTo(i*9,-5).lineTo(i*9-3,9).stroke({width:3,color:0xf0c575,cap:'round'})
    }
  }
  cut(axis: Axis, reverse: boolean,manual=false) {
    if(this.cuts.some(c=>c.axis === axis) || this.opened>=0) return
    this.cuts.push({axis, reverse, at:this.now-(manual?.6:0)})
    if(this.cuts.length===2) this.opened = this.shine = this.now+.23
  }

  split() {
    if (this.opened < 0) this.opened = this.shine = this.now
  }

  discard(x: number, y: number) {
    this.bin = { x, y, at:this.now }
  }

  fresh() {
    for(const child of [...this.pot.children])if(child.label==='mash')child.destroy()
    this.pot.tint=0xffffff
    this.reset()
    this.refill = true
    this.update(0)
  }

  poop(x: number, y: number) {
    this.plate.addChild(this.dirt)
    this.dirt.position.set(x-200, y-123)
    this.soiled = this.now
    this.update(0)
  }

  locate(kind: string): { x:number, y:number } | null {
    let closest: Bit | undefined, d = Infinity
    for(const b of this.bits) {
      if(b.kind!==kind || b.spilled || !b.sprite.visible || b.hit<0) continue
      const r = Math.hypot(b.sprite.x,b.sprite.y)
      if(r < d) { closest = b; d = r }
    }
    return closest ? {x:closest.sprite.x+200,y:closest.sprite.y+123} : null
  }

  serve() {
    this.launch = this.shine = this.now
  }

  drop(kind: string, x: number, y: number) {
    if (!this.world || !portions[kind]) return
    const [count, size] = portions[kind]
    const batch = { lost: false }
    const group=this.stack(kind)
    const direction = x < 200 ? 1 : -1
    // Keep the budget predictable if a player keeps scooping the same bin.
    while (this.bits.length + count > 90) this.remove(this.bits.shift()!)
    for(let i=0; i<count; i++) {
      const r = size / unit * rand(.75,1.2)
      const a = 2.4*i + rand(.36,.62)
      const reach = Math.sqrt((i+.2)/count)
      const startY = rand(2.4, 3.15) + reach * .4
      const time = Math.sqrt((startY - surface - r) * 2 / 25)
      const speedX = direction * rand(.65, 1.8), speedZ = rand(.25, 1)
      const tx = (x-200)/unit + reach * (kind==='butter' ? .78 : 1.10) * Math.cos(a)
      const tz = (y-123)/34 + reach * .62 * Math.sin(a)
      const flipping = kind==='bacon'||kind==='onion'
      const body = this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(tx - speedX*time, startY, tz - speedZ*time)
        .setLinvel(speedX, 0, speedZ)
        .setAngvel({x:flipping ? rand(16,24) : rand(-3,3), y:rand(-3,3), z:rand(-3,3)})
        .setCcdEnabled(true).setAngularDamping(flipping ? 1.9 : 6).setLinearDamping(.7))
      const collider = kind === 'beans'
        ? RAPIER.ColliderDesc.ball(r)
        : RAPIER.ColliderDesc.cuboid(r * 1.09, r * .55, r * .77)
      const bounce = kind==='beans' ? .51 : kind==='butter' ? .18 : kind==='onion' ? .43 : .31
      this.world.createCollider(collider.setRestitution(bounce).setFriction(.9), body)
      const shadow = sprite(group, this.textures.shadow)
      const piece = sprite(group, this.textures[kind])
      shadow.visible = piece.visible = false
      this.bits.push({ kind, body, sprite: piece, shadow, angle: rand(-.48,.48), spin: rand(-5,5), flip:Math.random()<.5?1:-1,
        size:r*unit, time:this.now, hit:-1, spilled:false, batch })
    }
  }

  undo(kind: string) {
    for(const b of this.bits) if (b.kind === kind) this.remove(b)
    this.bits = this.bits.filter(b => b.kind !== kind)
    for(const p of this.flecks) if (p.kind === kind) p.s.destroy()
    this.flecks = this.flecks.filter(p => p.kind !== kind)
    if(kind==='cheese') this.strings.clear()
  }

  private scatter(b: Bit) {
    const tex = this.textures[b.kind+'Fleck']
    if(!tex || this.reducedMotion || this.flecks.length>35) return
    for(const sign of [-1,1]) {
      const s = sprite(this.layer,tex)
      s.scale.set(rand(.21,.4))
      s.zIndex = Number.MAX_SAFE_INTEGER
      this.flecks.push({s,kind:b.kind,x:b.sprite.x,y:b.sprite.y,at:this.now,
        dx:sign*rand(38,125),dy:rand(78,163),turn:rand(-9,9)})
    }
  }

  private animateDetails() {
    for(let i=this.flecks.length-1;i>=0;i--) {
      const f = this.flecks[i], t = this.now-f.at, life = t*355/f.dy
      if(life>=1) { f.s.destroy(); this.flecks.splice(i,1); continue }
      f.s.position.set(f.x+f.dx*t, f.y-f.dy*t+355*t*t)
      f.s.rotation = f.turn*t
      f.s.alpha = clamp((1-life)*4)
    }
    // New shreds pull elastic ribbons off their neighbours, then melt into place.
    if(!this.bits.some(b=>b.kind==='cheese' && (this.now-b.time)<1.6)) return
    this.strings.clear()
    let last: Bit | undefined
    for(const b of this.bits) {
      if(b.kind!=='cheese'||b.spilled) continue
      if(last && last.batch===b.batch && (last.hit>=0 || b.hit>=0)) {
        const a = last.sprite, z = b.sprite
        const dist = Math.hypot(z.x-a.x,z.y-a.y)
        if(dist<145) {
          const age = this.now-b.time
          const mx = (a.x+z.x)*.5, my = (a.y+z.y)*.5 + Math.min(27,dist*.35)
          const width = clamp((1.48-age)*1.65)*Math.min(6.5,397/Math.max(1,dist))
          if(width>.6) {
            this.strings.moveTo(a.x,a.y).quadraticCurveTo(mx,my,z.x,z.y).stroke({width,color:0xe8840d})
            this.strings.moveTo(a.x,a.y-1).quadraticCurveTo(mx,my-1,z.x,z.y-1).stroke({width:width*.62,color:0xffe868})
          }
        }
      }
      last = b
    }
  }

  private positionBit(b: Bit) {
    const {sprite:s, shadow, body} = b
    const {x, y, z} = body.translation()
    const age = this.now-b.time
    s.position.set(x*unit, z*34 - (y-surface)*37)
    if (b.hit < 0 && (y < surface + .28 || body.linvel().y > .1)) {
      b.hit = this.now
      body.setLinearDamping(1.94)
      body.setAngularDamping(6)
      this.scatter(b)
    }
    const onMash = x*x/4 + z*z/1.42 <= 1.08
    const ground = onMash ? surface : 0
    const h = Math.max(0, y-ground)
    if (!b.spilled && !onMash && y < .4) {
      b.spilled = true
      if (!b.batch.lost) {
        b.batch.lost = true
        this.onSpill(s.x+200, s.y+123)
      }
    }
    const off = b.spilled && (Math.abs(s.x)>159 || Math.abs(s.y)>94 || age > 2.4)
    s.visible = shadow.visible = !off
    if (off) return
    s.alpha = b.spilled ? clamp((2.4-age)*3) : clamp(age*16)
    const since = b.hit < 0 ? 0 : this.now-b.hit
    const impact = b.hit < 0 ? 0 : Math.cos(since*39)*Math.exp(-since*11)
    const melt = b.kind === 'butter' && !b.spilled ? clamp((age-.5)*.43) : 0
    const [,radius,width] = portions[b.kind]
    const size = width/s.texture.width * b.size/radius * (1+h*.09)
    const squash = this.reducedMotion ? 0 : impact*.27
    const pose = body.rotation()
    const tilt = !this.reducedMotion && (b.kind==='bacon'||b.kind==='onion')
      ? .82*(1-Math.abs(1-2*(pose.x*pose.x+pose.z*pose.z)))*Math.exp(-since*19) : 0
    s.scale.set(b.flip*size*(1+squash+melt*.11), size*(1-squash-melt*.24)*(1-tilt))
    const roll = this.reducedMotion ? 0 : pose.y
    s.rotation = b.angle + roll + b.spin * (age-since+.07*(1-Math.exp(-since*14))) * (b.kind === 'cheese' ? 1 : .28)
    s.zIndex = b.hit < 0 ? 300+y : 130 + z*30 + y*28
    shadow.position.set(s.x, z*34 + (surface-ground)*37+3)
    shadow.scale.set(b.size/42*(1+.99*melt+.15*h))
    if(melt>0) shadow.texture = this.textures.melt
    shadow.alpha = s.alpha * (melt + (1-melt)*.36/(1+h))
    if((b.kind==='beans'||b.kind==='chilli') && b.hit>=0 && !b.spilled) {
      shadow.texture = this.textures[b.kind+'Pool']
      shadow.position.y -= b.size*.42
      shadow.rotation = b.angle*.41
      shadow.scale.set(b.size/23*(1.20+impact*.3))
      shadow.alpha = s.alpha*.91
    }
  }

  private animateCuts(t: number) {
    const latest = this.cuts[this.cuts.length-1]
    const age = !latest || this.reducedMotion ? 1 : this.now-latest.at
    const u = clamp((age-.065)/.37)
    const stroke = u*u*(3-2*u)
    this.knife.visible = age<.55
    this.seams.forEach((s,i) => {
      const cut = this.cuts.find(c=>c.axis===(i?'y':'x'))
      s.visible = !!cut && t<.24
      const moving = cut && latest===cut && age<.44
      if (moving) {
        const sign = cut.reverse ? -1 : 1
        const start = -110*sign, tip = (2*stroke-1)*sign*(i ? 74 : 103)
        const taper = tip-sign*Math.min(15, Math.abs(tip-start))
        this.clip.clear().poly(i
          ? [-12,start,-12,taper,0,tip,12,taper,12,start]
          : [start,-12,taper,-12,tip,0,taper,12,start,12]).fill(0xffffff)
        s.mask = this.clip
      } else if(s.mask) {
        s.mask = null
        this.clip.clear()
      }
      s.alpha = clamp((.24-t)*20)
    })
    if(!this.knife.visible) return
    const horizontal = latest.axis==='x'
    const sign = latest.reverse ? -1 : 1
    const lift = 1-clamp(Math.min(age/.08, (.55-age)/.125))
    const edge = sign*(2*stroke-1)
    this.knife.position.set(horizontal ? edge*103 : 0, (horizontal ? -3 : edge*74)-24*lift)
    this.knife.alpha = clamp(Math.min(age,.55-age)*16)
    const side = horizontal ? -sign : 1
    this.knife.scale.set(side,1)
    this.knife.rotation = side*(-(horizontal ? .61 : .35)+.09*Math.sin(u*tau)-.29*lift)
    this.flare.position.set(8+74*stroke, 2+7*stroke)
    this.flare.scale.set(.72*Math.sin(Math.PI*u))
    this.flare.rotation = u*3
  }

  private animateTray() {
    const p = this.plate
    p.rotation = 0
    p.x = 200
    if(this.bin) {
      const u = clamp((this.now-this.bin.at)/.6)
      const travel = u*u*(3-2*u)
      const arc = Math.sin(u*Math.PI)
      p.x += (this.bin.x-200)*travel
      p.y = 123 + (this.bin.y-123)*travel - (this.reducedMotion ? 0 : 79*arc)
      if(!this.reducedMotion) p.rotation = Math.sign(this.bin.x-200)*tau*travel
      p.scale.set(1-.98*travel)
      p.alpha = clamp((1-u)*7)
    } else if(this.refill && this.now<.5) {
      const u = clamp(this.now/.5)
      p.alpha = clamp(7*u)
      const spring = this.reducedMotion ? 0 : (1-u)**3*Math.cos(5*u)
      p.x -= 372*spring
      p.y = this.reducedMotion ? 123 : 123 - Math.sin(Math.PI*u)*18 + Math.sin(tau*u)*9
      p.rotation = -.14*spring
      p.scale.set(1-.43*spring)
    } else {
      const flight = this.launch < 0 ? 0 : clamp((this.now-this.launch)/.55)
      p.y = 123 + (this.reducedMotion ? 0 : Math.sin(flight*tau)*12-flight*flight*330)
      p.scale.set(this.reducedMotion ? 1 : 1-flight*flight*.67)
      p.alpha = clamp((1-flight)*(this.reducedMotion ? 1 : 6))
    }
    this.dirt.visible = this.soiled>=0
    if(this.dirt.visible) {
      const u = this.now-this.soiled
      const impact = this.reducedMotion ? 0 : .48*Math.exp(-u*8)*Math.cos(u*32)
      this.dirt.scale.set(.5+impact*.5,.5-impact*.5)
    }
  }

  update(dt: number) {
    this.now += dt
    if (this.bits.length) {
      this.spare += Math.min(dt, .1)
      while(this.spare >= step) {
        this.world.step()
        this.spare -= step
      }
      for (const b of this.bits) this.positionBit(b)
    }
    this.animateDetails()

    const t = this.opened < 0 ? 0 : this.reducedMotion ? 1 : Math.max(0,this.now-this.opened)
    this.animateCuts(t)
    // Two perpendicular slices, then the skin separates on four independent pivots.
    const pop = clamp((t-.19)/.31)
    if (this.middle) {
      this.middle.visible = t>.06
      const bounce = Math.cos(pop*Math.PI*2.3)
      this.middle.scale.set(.5*(1 - (bounce>0 ? .27 : .15)*Math.pow(1-pop,2)*bounce))
    }
    const peeling = t>.18 && t<.36
    if (peeling) {
      this.peel.clear()
      this.skin.mask = this.peel
    } else if(this.skin.mask) {
      this.skin.mask = null
      this.peel.clear()
    }
    const gap = (axis: Axis) => {
      const cut = this.cuts.find(c=>c.axis===axis)
      return cut ? 2.5*(this.reducedMotion ? 1 : clamp((this.now-cut.at-.34)*13)) : 0
    }
    const across = gap('x'), down = gap('y')
    this.quarters.forEach((q, i) => {
      const u = clamp((t-.185-i*.004)/.105)
      const spread = u*(2-u)
      const dx = i%2 ? 1 : -1, dy = i<2 ? -1 : 1
      q.visible = u<1
      q.x = dx*(53 + down + 13*spread)
      q.y = dy*(38.5 + across + 10*spread) - 4*Math.sin(u*Math.PI)
      q.rotation = -dx*dy*spread*.075
      if (peeling && q.visible) {
        // Expose more flesh from the inside out as each corner folds back.
        const r = Math.pow(u, 1.3)
        const x = dx*132, y = dy*101
        this.peel.poly([x, y, x, 0, x*r, 0, x*r*.76, y*r*.62, x*r*.48, y*r*.8, 0, y*r, 0, y]).fill(0xffffff)
      }
    })

    this.animateTray()
    this.puffs.forEach((s, i) => {
      const phase = (i*.4+this.now*.68)%1
      s.visible = !this.reducedMotion && (t > .19 || i < 3)
      s.x = Math.sin(phase*tau+i)*6 + ((i*3)%5-2) * 27
      const burst = Math.sin(clamp((t-.18)/.55)*Math.PI) + (this.refill ? Math.sin(clamp(this.now/.68)*Math.PI) : 0)
      s.y = (t>.19 ? -30 : -47)-phase*59-13*burst
      s.alpha = Math.sin(phase*Math.PI) * (t>.19 ? .65+.25*burst : .44)
      s.scale.set((i%2 ? -1 : 1)*(.22+.27*phase), .23+.35*phase)
    })
    this.glints.forEach((s,i) => {
      const phase = clamp((this.now-this.shine-i*.039-(this.launch < 0 ? .19 : 0))/.5)
      s.visible = phase > 0 && phase < 1 && !this.reducedMotion
      s.position.set((i-2)*(39+14*phase), -35-33*phase-Math.cos(i*4)*16)
      s.scale.set(Math.sin(phase*Math.PI)*.55)
      s.rotation = phase*2
    })
  }
}
