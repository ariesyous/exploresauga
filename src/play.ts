import { bestKey, clock, Drive, loadBest, medal, medals, routes, target, type Route } from './drives.ts'
import { PhotoChallenge, bestScore, rounds, perfect } from './challenge.ts'
import { save, saved, type HUD } from './hud.ts'
import { icon } from './icons.ts'
import { withinCentre } from './tiles.ts'

const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!

// Things to do: the cards, the timed drives and the photo challenge.
export class Play {
  drive?: Drive
  private hud: HUD
  private best = loadBest(saved(bestKey))
  private loading = false
  constructor(hud: HUD) {
    this.hud = hud
    $('#raceEnd').onclick = () => this.cancel('Drive ended')
  }
  open() {
    const { hud } = this
    const regional = !!hud.region
    const score = bestScore()
    const drives = routes
      .map((r) => {
        const best = this.best[r.id]
        const won = best && medal(r, best)
        return `<button class="place" data-drive="${r.id}"><span class="medal" style="background:${won ? won.color + ';color:#10212b' : '#31414c'}">${icon(best ? 'check' : 'flag')}</span>
        <span>${r.name}<em>${(r.metres / 1000).toFixed(1)} km · ${best ? 'Best ' + clock(best) + (won ? ' · ' + won.name : '') : 'Gold under ' + clock(target(r, medals[0].kmh)).slice(0, -2)}</em><em>${r.about}</em></span></button>`
      })
      .join('')
    hud.open(
      'play',
      'Things to do',
      `<button class="place" id="playCards"><span class="medal" style="background:#31414c">${icon('star')}</span><span>Collect the cards<em>${hud.found.size} of ${hud.total} found across Mississauga</em></span></button>
      ${
        regional
          ? `<button class="place" id="playPhotos"><span class="medal" style="background:#31414c">${icon('photo')}</span><span>Where was this photo taken?<em>${rounds} photos · ${score ? 'Best ' + score.toLocaleString('en-CA') + ' of ' + (rounds * perfect).toLocaleString('en-CA') : 'Mark each one on the map'}</em></span></button>
      <h3 class="area">Timed drives</h3><div class="places">${drives}</div>
      <small>Drive through every gate. The clock starts when the car moves and stops while a menu is open. Reset returns you to the last gate.</small>`
          : '<small>Timed drives and the photo challenge need the citywide map. Check your connection and reload.</small>'
      }
      ${this.drive ? '<button class="viewPlace" id="stopDrive">End the current drive</button>' : ''}`,
    )
    $('#playCards').onclick = () => hud.places(false)
    if (regional) $('#playPhotos').onclick = () => new PhotoChallenge(hud).start()
    hud.content.querySelectorAll<HTMLButtonElement>('[data-drive]').forEach(
      (b) =>
        (b.onclick = () =>
          this.start(
            routes.find((r) => r.id === b.dataset.drive)!,
            b,
          )),
    )
    const stop = document.getElementById('stopDrive')
    if (stop)
      stop.onclick = () => {
        hud.panel.close()
        this.cancel('Drive ended')
      }
  }
  async start(route: Route, button?: HTMLElement) {
    if (this.loading) return false
    const { hud } = this
    const [x, z] = route.line[0]
    this.loading = true
    if (button) button.querySelector('em')!.textContent = 'Loading…'
    try {
      hud.prepareView?.(x, z)
      const ready = withinCentre(x, z) || (await hud.region?.stream.prepare(x, z))
      // Closing the menu while the streets load is a change of mind.
      if (button && (!hud.panel.open || !button.isConnected)) return false
      if (!ready) {
        hud.notice('Could not load the starting line. Check your connection.')
        if (button) this.open()
        return false
      }
      this.cancel()
      hud.arrive({ x, z, yaw: route.yaw, pitch: 0 })
      hud.mode(3)
      if (!hud.player.driving) return false
      hud.panel.close()
      this.drive = new Drive(route)
      hud.atlas.route = route.line
      hud.lastMap = 0
      document.body.classList.add('racing')
      this.show()
      hud.notice('Go when you are ready. Follow the yellow line.')
      return true
    } finally {
      this.loading = false
    }
  }
  cancel(message?: string) {
    if (!this.drive) return
    this.drive = undefined
    this.hud.atlas.route = undefined
    document.body.classList.remove('racing')
    $('#race').hidden = true
    if (message) this.hud.notice(message)
  }
  /** During a drive, Reset means the last gate instead of Burnhamthorpe. */
  recover() {
    if (!this.drive) return false
    const { player, view, input, panel } = this.hud
    const { x, z, yaw, bridge } = this.drive.resume()
    player.stop()
    Object.assign(player, { x, z, yaw, bridge, facing: yaw, pitch: 0 })
    view.shadow.resetRefreshCounter()
    input.clear()
    panel.close()
    this.hud.lastMap = 0
    this.hud.notice(this.drive.gate ? 'Back to gate ' + this.drive.gate : 'Back to the start')
    return true
  }
  get target() {
    const { drive } = this
    if (!drive) return
    const [x, z] = drive.route.gates[drive.gate]
    return { name: drive.gate + 1 === drive.route.gates.length ? 'Finish' : 'Gate ' + (drive.gate + 1), x, z }
  }
  step(dt: number) {
    const { drive, hud } = this
    if (!drive) return
    const passed = drive.step(hud.player, dt)
    if (drive.finished) this.finish(drive)
    else if (passed) hud.sound.chime('gate')
  }
  show() {
    const { drive } = this
    if (!drive) return
    $('#race').hidden = false
    $('#raceTime').textContent = clock(drive.time)
    $('#raceGate').textContent = 'Gate ' + (drive.gate + 1) + ' / ' + drive.route.gates.length
  }
  private finish(drive: Drive) {
    const { hud } = this
    const { route, time } = drive
    const old = this.best[route.id]
    const record = !old || time < old
    if (record) this.best[route.id] = Math.round(time * 10) / 10
    const stored = !record || save(bestKey, JSON.stringify(this.best))
    this.cancel()
    hud.sound.chime('finish')
    const won = medal(route, time)
    const next = medals.filter((m) => time > target(route, m.kmh)).at(-1)
    hud.open(
      'finish',
      route.name,
      `<div class="result"><strong>${clock(time)}</strong><span style="color:${won?.color ?? '#bdcdd9'}">${won ? won.name + ' medal' : 'Finished'}</span></div>
      <p>${record ? (old ? `A new best, ${(old - time).toFixed(1)} s faster.` : 'Your first time on this route.') : `Your best is ${clock(old)}.`}
      ${next ? `${next.name} needs ${clock(target(route, next.kmh)).slice(0, -2)}.` : ''} ${stored ? '' : 'This browser did not save your time.'}</p>
      <button class="primary rim" id="again"><i>${icon('reset')}</i>Drive it again</button>
      <button class="viewPlace" id="more"><i>${icon('flag')}</i>Things to do</button>`,
    )
    $('#again').onclick = (e) => {
      const button = e.currentTarget as HTMLButtonElement
      button.innerHTML = '<em>Loading…</em>'
      this.start(route, button)
    }
    $('#more').onclick = () => this.open()
  }
}
