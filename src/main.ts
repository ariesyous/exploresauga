import { photos } from './photos.ts'
import { Player } from './world.ts'
import { View } from './render.ts'
import { Car } from './car.ts'
import { Rider } from './rider.ts'
import { cityWorld, CityScene } from './city.ts'
import { HUD, initIcons } from './hud.ts'

const canvas = document.querySelector<HTMLCanvasElement>('#game')!
const start = document.querySelector<HTMLButtonElement>('#start')!
const loading = document.querySelector<HTMLElement>('#loading')!
initIcons()
async function boot() {
  const map = fetch('./city.json').then((r) => {
    if (!r.ok) throw new Error('Could not load the city map.')
    return r.json()
  })
  const view = new View(canvas)
  const world = cityWorld(await map)
  const city = new CityScene(view, world)
  const car = new Car(view)
  const rider = new Rider(view)
  const player = new Player()
  const hud = new HUD(player, world, view, canvas)
  const params = new URLSearchParams(location.search)
  const visit = params.get('visit')
  if (visit) hud.visit(visit)
  let resized = true
  window.addEventListener('resize', () => {
    resized = true
  })
  let ready = false
  view.engine.runRenderLoop(() => {
    if (document.hidden) return
    const dt = Math.min(view.engine.getDeltaTime() / 1000, view.software ? 0.75 : 0.5)
    if (resized) {
      view.resize()
      resized = false
    } else if (hud.panel.open && ready) return
    if (hud.tour.photoOnly) return
    const cameraPlayer = hud.input.observer ?? player
    const { right, forward, brake, up } = hud.input.axes(cameraPlayer, dt)
    let traveled = 0
    // Keep collision checks close together even with slow frames.
    const steps = Math.max(1, Math.ceil(dt * 60))
    if (!hud.tour.active)
      for (let i = 0; i < steps; i++) traveled += player.step(dt / steps, right, forward, world, brake, up)
    city.update(cameraPlayer.x, cameraPlayer.z, hud.motion ? dt : 0, cameraPlayer.altitude)
    if (!cameraPlayer.driving && !cameraPlayer.flying) rider.update(player, dt, view.time, traveled > 0.0001)
    view.update(cameraPlayer, world, dt, hud.motion)
    car.update(cameraPlayer, view)
    rider.root.setEnabled(
      !cameraPlayer.driving && !cameraPlayer.flying && !player.firstPerson && view.distance > 0.75,
    )
    if (!hud.tour.active) hud.update()
    view.scene.render()
    if (!ready && view.scene.isReady()) {
      ready = true
      loading.hidden = true
      document.querySelector<HTMLElement>('#hud')!.hidden = false
      canvas.focus({ preventScroll: true })
      const spot = params.get('view')
      if (spot && photos.some((photo) => photo.id === spot)) hud.tour.start(player, spot)
    }
  })
}
boot().catch((error) => {
  console.error(error)
  loading.querySelector<HTMLElement>('.loader')!.hidden = true
  loading.querySelector('p')!.textContent =
    'Couldn’t load City Centre. Check your connection and enable WebGL in your browser, then try again.'
  start.hidden = false
  start.onclick = () => location.reload()
})
