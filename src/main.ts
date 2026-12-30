import { World, Player } from './world.ts'
import { View } from './render.ts'
import { Rider } from './rider.ts'
import { CityScene } from './city.ts'
import { HUD, initIcons } from './hud.ts'

const canvas = document.querySelector<HTMLCanvasElement>('#game')!
const start = document.querySelector<HTMLButtonElement>('#start')!
const loading = document.querySelector<HTMLElement>('#loading')!
initIcons()
start.onclick = () => {
  start.textContent = 'Entering City Centre…'
  start.disabled = true
}

async function boot() {
  const map = fetch('./city.json').then((r) => {
    if (!r.ok) throw new Error('Could not load the city map.')
    return r.json()
  })
  const view = new View(canvas)
  const world = new World(await map)
  const city = new CityScene(view, world)
  const rider = new Rider(view)
  const player = new Player()
  const hud = new HUD(player, world, view, canvas)
  let resized = true
  window.addEventListener('resize', () => {
    resized = true
  })
  let ready = false,
    elapsed = 0,
    frames = 0
  view.engine.runRenderLoop(() => {
    if (document.hidden) return
    const dt = Math.min(view.engine.getDeltaTime() / 1000, 0.5)
    if (resized) {
      view.resize()
      resized = false
    } else if (hud.panel.open && ready) return
    elapsed += dt
    frames++
    if (elapsed > 3) {
      const fps = frames / elapsed
      if (fps < 26 && view.quality > 0.74) {
        view.quality *= 0.85
        view.resize()
      } else if (fps > 54 && view.quality < 1) {
        view.quality = Math.min(1, view.quality / 0.85)
        view.resize()
      }
      elapsed = frames = 0
    }
    const { right, forward } = hud.input.axes(player, dt)
    let traveled = 0
    // Keep collision checks close together even with slow frames.
    const steps = Math.max(1, Math.ceil(dt * 60))
    for (let i = 0; i < steps; i++) traveled += player.step(dt / steps, right, forward, world)
    city.update(player.x, player.z, hud.motion ? dt : 0)
    rider.update(player, dt, view.time, traveled > 0.0001)
    view.update(player, world, dt, hud.motion)
    rider.root.setEnabled(view.distance > 0.75)
    hud.update()
    view.scene.render()
    if (!ready && view.scene.isReady()) {
      ready = true
      loading.hidden = true
      document.querySelector<HTMLElement>('#hud')!.hidden = false
      canvas.focus({ preventScroll: true })
    }
  })
}
boot().catch((error) => {
  console.error(error)
  loading.querySelector<HTMLElement>('.loader')!.hidden = true
  loading.querySelector('p')!.textContent =
    'Couldn’t load City Centre. Check your connection and enable WebGL in your browser, then try again.'
  start.textContent = 'Try again'
  start.disabled = false
  start.onclick = () => location.reload()
})
