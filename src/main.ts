import { sites } from './sites.ts'
import { localTour, walkingPose } from './region-photos.ts'
import { Stream, loadRegion } from './stream.ts'
import { MunicipalMap } from './municipal-map.ts'
import { photos } from './photos.ts'
import { Player } from './world.ts'
import { View } from './render.ts'
import { Car } from './car.ts'
import { Rider } from './rider.ts'
import { cityWorld, CityScene } from './city.ts'
import { HUD, initIcons } from './hud.ts'
import { DistrictLife } from './district-life.ts'
import { Gates } from './gates.ts'
import { light } from './mood.ts'
import { readSpot } from './share.ts'
import { Stats } from './stats.ts'
import { withinCentre } from './tiles.ts'

const canvas = document.querySelector<HTMLCanvasElement>('#game')!
const start = document.querySelector<HTMLButtonElement>('#start')!
const loading = document.querySelector<HTMLElement>('#loading')!
initIcons()
async function boot() {
  const map = fetch('./city.json').then((r) => {
    if (!r.ok) throw new Error('Could not load the city map.')
    return r.json()
  })
  const region = loadRegion().catch((error) => {
    console.warn('Citywide data unavailable', error)
    return undefined
  })
  const view = new View(canvas)
  const [centre, index] = await Promise.all([map, region])
  const world = cityWorld(centre)
  const params = new URLSearchParams(location.search)
  const spot = params.get('view')
  const downtownPhoto = photos.some((photo) => photo.id === spot)
  const group = localTour(spot)
  const localShot = group?.find((p) => p.id === spot)
  const visit = params.get('visit') ?? (downtownPhoto ? null : (localShot?.landmark ?? spot))
  const site = index && sites.find((s) => s.id === visit)
  const shared = readSpot(centre, params.get('at'))
  const arrival = shared ?? site
  const city = new CityScene(view, world, !!arrival && !!index && !withinCentre(arrival.x, arrival.z))
  if (arrival) city.ensureNear(arrival.x, arrival.z)
  const car = new Car(view)
  const rider = new Rider(view)
  const player = new Player()
  const hud = new HUD(player, world, view, canvas)
  hud.prepareView = (x, z) => city.ensureNear(x, z)
  const stream = index ? new Stream(index, world, view) : undefined
  if (stream) {
    hud.region = new MunicipalMap(stream, hud)
    hud.atlas.stream = stream
    hud.count()
    hud.tour.prepare = (p) => stream.prepare(p.x, p.z)
    stream.onError = () => hud.notice('Could not load nearby streets. Retrying shortly.')
    const all = document.getElementById('allCity')!
    all.hidden = false
    all.onclick = () => hud.region?.open()
  }
  const life = stream && new DistrictLife(view, stream)
  const gates = new Gates(view)
  const stats = params.has('stats') ? new Stats(view) : undefined
  let lake = 0,
    shoreX = Infinity,
    shoreZ = Infinity
  if (shared) {
    if (!(await hud.goTo(shared))) hud.notice('Could not open that spot. Starting downtown instead.')
  } else if (visit && !(await hud.region?.visit(visit))) hud.visit(visit)
  let resized = true
  window.addEventListener('resize', () => {
    resized = true
  })
  const gl = view.software ? canvas.getContext('webgl2') : null
  let fence: WebGLSync | null = null
  let lastFrame = '',
    lastDraw = 0
  let ready = false
  view.engine.runRenderLoop(() => {
    if (document.hidden) return
    const dt = Math.min(view.engine.getDeltaTime() / 1000, view.software ? 0.75 : 0.5)
    const refresh = resized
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
      for (let i = 0; i < steps; i++) {
        traveled += player.step(dt / steps, right, forward, world, brake, up)
        hud.play.step(dt / steps)
      }
    stream?.update(cameraPlayer, player)
    if (stream && Math.hypot(player.x - shoreX, player.z - shoreZ) > 15) {
      shoreX = player.x
      shoreZ = player.z
      lake = stream.shore(shoreX, shoreZ)
    }
    hud.sound.pause(hud.tour.active || hud.panel.open)
    hud.sound.update(player, dt, { lake, night: light(view.mood).night, traveled })
    const settled = !stream || stream.settled
    if (!hud.tour.active) hud.update()
    // With software WebGL a single draw can occupy the CPU for seconds.
    // Let input, menus and physics continue between stationary frames.
    if (view.software) {
      const p = cameraPlayer
      const pose = [
        p.x,
        p.z,
        p.altitude,
        p.pitch,
        p.yaw,
        p.mode,
        p.firstPerson,
        view.reduced,
        stream?.revision,
        settled,
        view.mood,
        hud.play.drive?.gate,
        hud.tour.active,
        view.camera.fov,
        view.engine.getRenderWidth(),
      ].join(',')
      const now = performance.now()
      if (ready && !refresh && pose === lastFrame && now - lastDraw < 6000) return
      // Avoid queuing slow full-resolution draws behind one another.
      if (gl && fence) {
        if (!refresh && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return
        gl.deleteSync(fence)
        fence = null
      }
      lastFrame = pose
      lastDraw = now
    }
    city.update(
      cameraPlayer.x,
      cameraPlayer.z,
      hud.motion ? dt : 0,
      cameraPlayer.altitude,
      !!stream?.tiles.size,
      hud.tour.squareAerial,
      hud.tour.active,
    )
    if (!cameraPlayer.driving && !cameraPlayer.flying) rider.update(player, dt, view.time, traveled > 0.0001)
    life?.update(cameraPlayer, dt, hud.motion && !hud.tour.active)
    gates.update(hud.play.drive, hud.tour.active)
    view.update(cameraPlayer, world, dt, hud.motion)
    car.update(cameraPlayer, view)
    rider.root.setEnabled(
      !cameraPlayer.driving && !cameraPlayer.flying && !player.firstPerson && view.distance > 0.75,
    )
    view.scene.render()
    stats?.update()
    // Tell screenshot tests when nothing else is on its way.
    const scene = ready && settled && view.scene.isReady() ? 'settled' : 'loading'
    if (document.documentElement.dataset.scene !== scene) document.documentElement.dataset.scene = scene
    if (gl && ready) {
      fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
      gl.flush()
    }
    if (!ready && view.scene.isReady()) {
      ready = true
      loading.hidden = true
      document.querySelector<HTMLElement>('#hud')!.hidden = false
      canvas.focus({ preventScroll: true })
      if (spot && downtownPhoto) hud.tour.start(player, spot)
      else if (
        spot &&
        localShot &&
        stream &&
        Math.hypot(player.x - walkingPose(localShot).x, player.z - walkingPose(localShot).z) < 100
      )
        hud.tour.start(player, spot, group)
      else if (spot) hud.region?.showNearest()
      else if (params.get('map') === 'city') hud.region?.open()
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
