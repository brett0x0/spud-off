import { asset } from './assets'
// Each tuple addresses a line in a character's MP3. Times in seconds.
type Line = [caption: string, offset: number, duration: number]
const lines: Record<string, Record<string, Line[]>> = {
  gaz: {
    order: [
      ["Butter and cheese, boss. Make it structural.", 0.06, 2.971],
      ["Cheese. Butter. Load it like a skip!", 3.106, 2.776],
    ],
    success: [
      ["Now that's a proper load-bearing lunch!", 5.957, 2.633],
      ["Lovely. I'll need a forklift for that.", 8.665, 2.469],
    ],
    wrong: [
      ["Where's the rest of it? Am I on a diet?", 11.209, 2.912],
      ["Mate, I'd get fined for building that.", 14.196, 2.489],
    ],
    impatient: [
      ["Any chance before the scaffolding comes down?", 16.76, 3.253],
      ["Is the oven on its tea break?", 20.088, 2.349],
    ],
    splash: [
      ["Oi! That's my good high-vis!", 22.512, 2.275],
    ],
    heckle: [
      ["That last one needs planning permission!", 24.862, 2.761],
      ["I've seen tidier cement mixers!", 27.697, 2.625],
    ],
    spill: [
      ["That's the seagull's dinner sorted.", 30.397, 2.475],
    ],
    rob: [
      ["That's coming out of his wages!", 32.947, 2.164],
    ],
    foul: [
      ["That had better be sour cream.", 35.186, 2.499],
    ],
    shoo: [
      ["Get your own lunch, mate!", 37.76, 2.002],
    ],
  },
  pam: {
    order: [
      ["Hello, duck. Do me proud.", 0.06, 2.174],
      ["Mind the teeth, dear. They're on finance.", 2.309, 2.494],
    ],
    success: [
      ["Ooh! That's going in the family chat!", 4.877, 2.284],
      ["Marry me, love. I've got a bungalow.", 7.237, 2.437],
    ],
    wrong: [
      ["That's nearly as bad as my first husband.", 9.748, 2.555],
      ["I'll pop it in the raffle.", 12.379, 1.872],
    ],
    impatient: [
      ["I've had better service at the bloody post office.", 14.326, 3.026],
      ["Do hurry, love. I'm on a short lease!", 17.427, 2.315],
    ],
    splash: [
      ["That's my good cardigan, you menace!", 19.817, 2.305],
    ],
    heckle: [
      ["That poor soul actually paid for that?", 22.197, 2.517],
      ["Don't give me what they had. I'm still driving.", 24.789, 2.892],
    ],
    spill: [
      ["Five second rule, dear!", 27.755, 1.969],
    ],
    rob: [
      ["He's had it! Cheeky little sod.", 29.8, 2.307],
    ],
    foul: [
      ["Oh, sweetheart. That's not mayonnaise.", 32.182, 2.642],
    ],
    shoo: [
      ["Go on, give him what for!", 34.899, 1.979],
    ],
  },
  tyler: {
    order: [
      ["Big session today. Fuel me up!", 0.06, 2.145],
      ["Make it massive. It's leg day.", 2.28, 1.999],
    ],
    success: [
      ["That is a personal best, mate!", 4.355, 1.947],
      ["Mate, my biceps just applauded!", 6.377, 2.261],
    ],
    wrong: [
      ["My macros! You've absolutely ruined them!", 8.714, 2.504],
      ["This is why I bring a lunch box.", 11.292, 2.097],
    ],
    impatient: [
      ["Bro, my muscles are eating each other.", 13.465, 2.321],
      ["Three sets of waiting. Spot me?", 15.861, 2.108],
    ],
    splash: [
      ["Mate! Straight in the protein shake!", 18.044, 2.123],
    ],
    heckle: [
      ["Was that last one a cheat meal or a crime?", 20.242, 2.644],
      ["Mate, even the gull took a rest day!", 22.961, 2.185],
    ],
    spill: [
      ["That's a rep. Now pick it back up!", 25.221, 2.139],
    ],
    rob: [
      ["Oi! That's my protein!", 27.435, 1.652],
    ],
    foul: [
      ["Mate. That's a biohazard.", 29.162, 1.84],
    ],
    shoo: [
      ["Good reflexes! Train much?", 31.077, 1.968],
    ],
  },
  sharon: {
    order: [
      ["Come on, love. I'm on a double yellow.", 0.06, 2.085],
      ["Right! One for me. Kids can smell it.", 2.22, 2.287],
    ],
    success: [
      ["Gorgeous! That's getting eaten in the car.", 4.583, 2.295],
      ["Oh, lovely! The kids aren't touching that.", 6.953, 2.228],
    ],
    wrong: [
      ["That's going straight on the mums' group.", 9.255, 2.127],
      ["Darling, even my toddler would send that back.", 11.457, 2.459],
    ],
    impatient: [
      ["My parking runs out in thirty seconds, sunshine!", 13.991, 2.697],
      ["Any slower and I'll need a permit!", 16.764, 1.959],
    ],
    splash: [
      ["Brilliant! School photos in ten minutes!", 18.797, 2.404],
    ],
    heckle: [
      ["That last one looked like a soft play accident!", 21.276, 2.567],
      ["Have they come back for a refund yet?", 23.918, 2.131],
    ],
    spill: [
      ["That's it! Feed the pavement!", 26.124, 1.795],
    ],
    rob: [
      ["Someone's just nicked my lunch!", 27.994, 1.964],
    ],
    foul: [
      ["Right. Bin it. I'm ringing the council.", 30.033, 2.346],
    ],
    shoo: [
      ["Try that again, you flying rat!", 32.454, 1.958],
    ],
  },
  nigel: {
    order: [
      ["A jacket, please. Surprise me very slightly.", 0.06, 3.28],
      ["Your finest specimen, if you please.", 3.415, 2.724],
    ],
    success: [
      ["Good heavens. I may actually smile.", 6.214, 2.679],
      ["Exquisite. I shall tell both my friends.", 8.969, 2.987],
    ],
    wrong: [
      ["An ambitious interpretation of a potato.", 12.031, 3.521],
      ["Fascinating. Were you blindfolded?", 15.626, 2.74],
    ],
    impatient: [
      ["Is it still in the ground?", 18.442, 2.073],
      ["I see we're doing slow food.", 20.59, 2.508],
    ],
    splash: [
      ["Ah. A tasting menu for my tie.", 23.173, 2.744],
    ],
    heckle: [
      ["Was that last dish a cry for help?", 25.992, 2.745],
      ["Does the health inspector know about this?", 28.812, 2.848],
    ],
    spill: [
      ["An unconventional choice of plate.", 31.735, 2.695],
    ],
    rob: [
      ["I've just been mugged by a napkin.", 34.504, 2.67],
    ],
    foul: [
      ["A bold garnish. Straight in the bin.", 37.25, 2.695],
    ],
    shoo: [
      ["A rare display of competence.", 40.02, 2.446],
    ],
  },
  keith: {
    order: [
      ["Mine! Mine! Actually, no mayo.", 0.06, 2.535],
      ["No sauce! I'm wearing white!", 2.67, 2.307],
    ],
    success: [
      ["Five stars! I'd steal that again.", 5.052, 2.5],
      ["Mine! Tell the pigeons we're closed!", 7.627, 2.468],
    ],
    wrong: [
      ["One star! And that's for the bin.", 10.169, 2.292],
      ["I've had better off a windscreen!", 12.537, 2.229],
    ],
    impatient: [
      ["Chop chop! I'm double parked on a van.", 14.84, 2.548],
      ["My chips are getting cold!", 17.463, 2.037],
    ],
    splash: [
      ["I said no sauce! I'm waterproof, not stupid!", 19.575, 2.994],
    ],
    heckle: [
      ["I'll have what they dropped!", 22.643, 1.811],
      ["Oi! Is anyone eating that?", 24.529, 2.155],
    ],
    spill: [
      ["Mine! Finders keepers!", 26.76, 1.992],
    ],
    rob: [
      ["That'll do nicely.", 28.827, 1.515],
    ],
    foul: [
      ["Compliments of the chef!", 30.417, 1.873],
    ],
    shoo: [
      ["I've been framed!", 32.365, 1.631],
    ],
  },
}

const effects: Record<string, [number, number]> = {
  tap: [0.115, 0.211],
  split: [0.403, 0.663],
  drop: [1.143, 0.363],
  squeeze: [1.583, 0.513],
  serve: [2.173, 0.643],
  coin: [2.893, 0.663],
  error: [3.633, 0.623],
  gull: [4.333, 0.773],
  splat: [5.183, 0.693],
  end: [5.953, 2.123],
  undo: [8.153, 0.386],
  cut: [8.616, 0.563],
  bin: [9.256, 0.713],
  fresh: [10.046, 0.653],
  wings: [10.776, 1.003],
  chomp: [11.856, 0.453],
  plop: [12.386, 0.743],
  toot: [13.206, 0.673],
}

type Voice = { node: AudioBufferSourceNode; gain: GainNode; start: number; offset: number; duration: number }

export class GameAudio {
  private ctx?: AudioContext
  private master?: GainNode
  private backing?: GainNode
  private song?: AudioBufferSourceNode
  private wantsMusic = false
  private muted = false
  private paused = false
  private current?: Voice
  private speechId = 0
  private previous = new Map<string, number>()
  private lastFx = new Map<string, number>()
  private files = new Map<string, Promise<ArrayBuffer | null>>()
  private buffers = new Map<string, Promise<AudioBuffer | null>>()

  constructor() {
    // Fetch compressed assets early. Hold only two decoded voices at a time.
    for (const key of ['kitchen', ...Object.keys(lines), 'music']) {
      this.files.set(key, fetch(asset('./audio/' + key + '.mp3'))
        .then(r => r.ok ? r.arrayBuffer() : null)
        .catch(() => null))
    }
  }

  private load(key: string) {
    const cached = this.buffers.get(key)
    if (cached) return cached
    const ctx = this.ctx!
    const peers = [...this.buffers.keys()].filter(id => id in lines)
    if (key in lines && peers.length >= 2) this.buffers.delete(peers[0])
    const file = this.files.get(key)!
    const decoded = file.then(bytes => bytes && ctx.decodeAudioData(bytes.slice(0))).catch(() => null)
    this.buffers.set(key, decoded)
    return decoded
  }

  unlock() {
    if (!this.ctx) {
      if (typeof AudioContext === 'undefined') return
      try {
        this.ctx = new AudioContext({ latencyHint: 'interactive', sampleRate: 32000 })
      } catch {
        try { this.ctx = new AudioContext() } catch { return }
      }
      const ctx = this.ctx
      this.master = ctx.createGain()
      this.master.gain.value = this.muted ? 0 : 0.85
      this.master.connect(ctx.destination)
      this.backing = ctx.createGain()
      this.backing.gain.value = 0.32
      this.backing.connect(this.master)
      void this.load('kitchen')
      void this.load('gaz')
      if (this.wantsMusic) this.music(true)
    }
    if (!this.paused && this.ctx.state !== 'running') {
      void this.ctx.resume().catch(() => {})
    }
  }

  setMuted(value: boolean) {
    this.muted = value
    this.master?.gain.setTargetAtTime(value ? 0 : 0.85, this.ctx!.currentTime, 0.009)
  }

  setPaused(value: boolean) {
    this.paused = value
    const ctx = this.ctx
    if (ctx) void (value ? ctx.suspend() : ctx.resume()).catch(() => {})
  }

  music(on: boolean) {
    this.wantsMusic = on
    if (!on) {
      this.song?.stop()
      this.song = undefined
      return
    }
    if (!this.ctx || this.song) return
    void this.load('music').then(buffer => {
      if (!buffer || !this.wantsMusic || this.song) return
      const node = this.ctx!.createBufferSource()
      node.buffer = buffer
      node.loop = true
      node.connect(this.backing!)
      node.start()
      this.song = node
    })
  }

  playVoice(who: string, event: string) {
    const choices = lines[who]?.[event]
    if (!choices) return { text: '', duration: 0 }
    const key = who + '/' + event
    const previous = this.previous.get(key)
    const index = previous === undefined
      ? Math.floor(Math.random() * choices.length)
      : (previous + 1) % choices.length
    this.previous.set(key, index)
    const [text, offset, duration] = choices[index]
    this.stopVoice()
    const ctx = this.ctx
    const id = this.speechId
    if (ctx) void this.load(who).then(buffer => {
      if (id !== this.speechId || !buffer) return
      const node = ctx.createBufferSource()
      const gain = ctx.createGain()
      node.buffer = buffer
      node.connect(gain).connect(this.master!)
      const start = ctx.currentTime
      this.current = { node, gain, start, offset, duration }
      this.backing!.gain.setTargetAtTime(0.135, start, 0.035)
      node.onended = () => {
        if (this.current?.node !== node) return
        this.current = undefined
        this.backing!.gain.setTargetAtTime(0.32, ctx.currentTime, 0.19)
      }
      node.start(start, offset, duration)
    })
    return { text, duration }
  }

  stopVoice() {
    ++this.speechId // cancel pending decodes, too
    if (!this.current) return
    // A sudden interruption (e.g. a sauce hit midway through a word) can click.
    const now = this.ctx!.currentTime
    this.current.gain.gain.setTargetAtTime(0, now, 0.004)
    this.current.node.stop(now + 0.025)
    this.current = undefined
    this.backing!.gain.setTargetAtTime(0.32, now, 0.19)
  }

  getMouth() {
    const v = this.current
    if (!v || this.paused) return 0
    // Read before the mute gain so silent play still has lip sync.
    const t = this.ctx!.currentTime - v.start
    if (t < 0 || t >= v.duration) return 0
    const pcm = v.node.buffer!
    const data = pcm.getChannelData(0)
    const i = Math.floor((v.offset + t) * pcm.sampleRate)
    const end = Math.min(data.length, i + Math.ceil(0.048 * pcm.sampleRate))
    let power = 0
    for (let j = i; j < end; j += 4) power += data[j] ** 2
    return Math.min(1, Math.sqrt(4 * power / Math.max(1, end - i)) * 5.5)
  }

  sfx(name: string) {
    const cue = effects[name]
    const ctx = this.ctx
    if (!cue || !ctx || this.muted || this.paused) return
    const now = ctx.currentTime
    if (now - (this.lastFx.get(name) ?? -1) < (name === 'squeeze' ? 0.31 : 0.06)) return
    this.lastFx.set(name, now)
    void this.load('kitchen').then(buffer => {
      if (!buffer || this.paused || ctx.currentTime - now > 0.3) return
      const node = ctx.createBufferSource()
      const gain = ctx.createGain()
      node.buffer = buffer
      gain.gain.value = name === 'end' ? 0.63 : 0.36
      node.playbackRate.value = name === 'end' ? 1 : 0.95 + Math.random() * 0.1
      node.connect(gain).connect(this.master!)
      node.start(0, ...cue)
    })
  }
}
