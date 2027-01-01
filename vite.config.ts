import { defineConfig, type Plugin } from 'vite'

// The page hands its finished terrain to the tile worker before the first
// tile. Leave the downtown surveys out of the worker, which would otherwise
// download both a second time. Their size and position stay.
const flatTerrain: Plugin = {
  name: 'flat-worker-terrain',
  enforce: 'pre',
  transform(code, id) {
    if (!/\/src\/(core-)?relief\.json$/.test(id)) return
    const { rows, ...grid } = JSON.parse(code)
    return JSON.stringify({ ...grid, rows: rows.map(() => []) }).replace(/\[\]/g, '0')
  },
}

export default defineConfig({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 1600 },
  worker: { format: 'es', plugins: () => [flatTerrain] },
})
