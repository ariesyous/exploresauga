import type { Player } from './world.ts'

// Everything is synthesized, so sound adds no downloads. Browsers only allow
// it after a tap or a key press. Nothing is created before then.
type Loop = { gain: GainNode; filter?: BiquadFilterNode; tone?: OscillatorNode[] }

export class Sound {
  on = true
  volume = 0.7
  private context?: AudioContext
  private master?: GainNode
  private noise?: AudioBuffer
  private engine?: Loop
  private tyres?: Loop
  private wind?: Loop
  private city?: Loop
  private water?: Loop
  private step = 0
  private bird = 4
  constructor() {
    const wake = () => this.unlock()
    for (const event of ['pointerup', 'keydown', 'touchend']) addEventListener(event, wake, { passive: true })
    document.addEventListener('visibilitychange', () => this.level())
  }
  private unlock() {
    if (!this.on) return
    try {
      if (!this.context) this.create()
      if (this.context!.state === 'suspended' && !document.hidden) this.context!.resume().catch(() => {})
    } catch (error) {
      // A browser without audio still plays everything else.
      console.warn('Sound is unavailable', error)
      this.on = false
    }
  }
  private create() {
    const context = (this.context = new AudioContext())
    this.master = context.createGain()
    this.master.gain.value = 0
    const limiter = context.createDynamicsCompressor()
    this.master.connect(limiter).connect(context.destination)
    // Brown noise: soft enough for wind, tyres, water and distant traffic.
    const noise = (this.noise = context.createBuffer(1, context.sampleRate * 3, context.sampleRate))
    const samples = noise.getChannelData(0)
    let last = 0
    for (let i = 0; i < samples.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
      samples[i] = last * 3.5
    }
    // Blend the end into the start so the loop has no click.
    const fade = 2000
    for (let i = 0; i < fade; i++) {
      const t = i / fade
      samples[samples.length - fade + i] = samples[samples.length - fade + i] * (1 - t) + samples[i] * t
    }
    this.wind = this.hiss('bandpass', 420, 0.6)
    this.tyres = this.hiss('lowpass', 500, 0.3)
    this.city = this.hiss('lowpass', 210, 0.3)
    this.water = this.hiss('bandpass', 760, 0.5)
    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 300
    const gain = context.createGain()
    gain.gain.value = 0
    const tone = (['sawtooth', 'triangle', 'sine'] as const).map((type, i) => {
      const oscillator = context.createOscillator()
      oscillator.type = type
      oscillator.detune.value = [0, 7, -5][i]
      oscillator.connect(filter)
      oscillator.start()
      return oscillator
    })
    filter.connect(gain).connect(this.master)
    this.engine = { gain, filter, tone }
    this.level()
  }
  private hiss(type: BiquadFilterType, frequency: number, q: number): Loop {
    const context = this.context!
    const source = context.createBufferSource()
    source.buffer = this.noise!
    source.loop = true
    const filter = context.createBiquadFilter()
    filter.type = type
    filter.frequency.value = frequency
    filter.Q.value = q
    const gain = context.createGain()
    gain.gain.value = 0
    source.connect(filter).connect(gain).connect(this.master!)
    source.start(0, Math.random() * 2)
    return { gain, filter }
  }
  private ease(param: AudioParam, value: number, seconds = 0.12) {
    param.setTargetAtTime(value, this.context!.currentTime, seconds)
  }
  private quiet = false
  /** Fade out for menus and photo tours without losing the player's setting. */
  pause(quiet: boolean) {
    if (quiet === this.quiet) return
    this.quiet = quiet
    this.level()
  }
  level() {
    if (this.on && !this.context) return
    if (!this.context || !this.master) return
    const silent = !this.on || this.quiet || document.hidden
    this.ease(this.master.gain, silent ? 0 : this.volume ** 2, 0.06)
    // A hidden tab should not keep the phone's audio hardware awake.
    if (document.hidden) this.context.suspend().catch(() => {})
    else if (this.on) this.context.resume().catch(() => {})
  }
  toggle(on = !this.on) {
    this.on = on
    if (on) this.unlock()
    this.level()
  }
  update(
    p: Player,
    dt: number,
    { lake, night, traveled }: { lake: number; night: number; traveled: number },
  ) {
    if (!this.context || !this.on || this.quiet || this.context.state !== 'running') return
    const speed = Math.abs(p.speed)
    const engine = this.engine!
    if (p.driving) {
      // Five gears. The note climbs through each one and drops at the change.
      const gears = [0, 4.5, 9, 14, 19, 24]
      const gear = gears.filter((v) => speed >= v).length - 1
      const low = gears[gear],
        high = gears[gear + 1] ?? low + 6
      const revs = gear ? 0.45 + 0.5 * ((speed - low) / (high - low)) : 0.2 + 0.72 * (speed / high)
      const pitch = 34 + 62 * revs
      engine.tone!.forEach((o, i) => this.ease(o.frequency, pitch * [1, 1.5, 2][i], 0.05))
      this.ease(engine.filter!.frequency, 170 + 620 * revs, 0.08)
      this.ease(engine.gain.gain, 0.05 + 0.075 * revs)
    } else this.ease(engine.gain.gain, p.mode === 2 && speed > 0.1 ? 0.018 : 0)
    if (p.mode === 2)
      engine.tone!.forEach((o, i) => this.ease(o.frequency, (90 + speed * 26) * (1 + i), 0.05))
    const rolling = p.driving ? speed / 22 : p.mode === 1 || p.mode === 2 ? speed / 14 : 0
    this.ease(this.tyres!.gain.gain, Math.min(1, rolling) * (p.braking && speed > 4 ? 0.55 : 0.36))
    this.ease(this.tyres!.filter!.frequency, 320 + speed * 42)
    const air = p.flying ? 0.16 + 0.6 * Math.min(1, speed / 60) : 0.05 + 0.2 * Math.min(1, speed / 22)
    this.ease(this.wind!.gain.gain, air, 0.3)
    this.ease(this.wind!.filter!.frequency, 300 + speed * 13 + (p.flying ? p.altitude * 0.7 : 0), 0.3)
    const low = Math.max(0, 1 - p.altitude / 190)
    this.ease(this.city!.gain.gain, 0.3 * low * (1 - 0.55 * night), 0.5)
    // Small waves come and go every few seconds near the shore.
    const swell = 0.55 + 0.45 * Math.sin(this.context.currentTime * 0.9)
    this.ease(this.water!.gain.gain, 0.34 * lake * low * swell, 0.5)
    if (p.mode === 0 && traveled > 0) {
      this.step += traveled
      if (this.step > 0.72) {
        this.step = 0
        this.thud(0.05, 260 + Math.random() * 120, 0.16)
      }
    }
    this.bird -= dt
    if (this.bird < 0) {
      this.bird = 5 + Math.random() * 13
      if (night < 0.5 && p.altitude < 40 && speed < 9) this.chirp()
    }
  }
  private thud(length: number, frequency: number, loudness: number) {
    const context = this.context!,
      now = context.currentTime
    const source = context.createBufferSource()
    source.buffer = this.noise!
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = frequency
    const gain = context.createGain()
    gain.gain.setValueAtTime(loudness, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + length * 2)
    source.connect(filter).connect(gain).connect(this.master!)
    source.start(now, Math.random() * 2, length * 2.5)
  }
  private note(frequency: number, at: number, length: number, loudness: number, slide = 1) {
    const context = this.context!,
      now = context.currentTime + at
    const oscillator = context.createOscillator()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(frequency, now)
    oscillator.frequency.exponentialRampToValueAtTime(frequency * slide, now + length)
    const gain = context.createGain()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(loudness, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + length)
    oscillator.connect(gain).connect(this.master!)
    oscillator.start(now)
    oscillator.stop(now + length + 0.05)
  }
  private chirp() {
    const pitch = 2700 + Math.random() * 1500
    for (let i = 0; i < 2 + Math.random() * 4; i++) this.note(pitch, i * 0.13, 0.085, 0.022, 1.25)
  }
  /** Card found, gate passed, or a finished drive or round of photos. */
  chime(kind: 'card' | 'gate' | 'finish') {
    if (!this.context || !this.on || this.context.state !== 'running') return
    const notes = { card: [659, 880, 1319], gate: [784, 1047], finish: [523, 659, 784, 1047] }[kind]
    notes.forEach((f, i) => this.note(f, i * 0.09, 0.42, 0.13))
  }
}
