# How the game works

## On the page

[main.ts](../src/main.ts) loads the City Centre map, creates the scene and runs the frame loop. City Centre is modelled by hand in [city.ts](../src/city.ts) and the modules it imports. [hud.ts](../src/hud.ts) owns the interface, [world.ts](../src/world.ts) the movement and collisions, and [city.frag](../src/city.frag) every surface, the sky and the time of day.

| To change | Start in |
| --- | --- |
| A destination, its card or its arrival | [sites.ts](../src/sites.ts) |
| The model at a destination | [neighbourhoods.ts](../src/neighbourhoods.ts) |
| Timed drives | [drive-routes.mjs](../scripts/drive-routes.mjs), then run it with Node |
| Cards, drives and the photo challenge | [play.ts](../src/play.ts), [drives.ts](../src/drives.ts), [challenge.ts](../src/challenge.ts) |
| Cars and people outside City Centre | [district-life.ts](../src/district-life.ts) |
| Sound | [audio.ts](../src/audio.ts) |
| Shared links | [share.ts](../src/share.ts) |

## Neighbourhoods load on demand

[stream.ts](../src/stream.ts) decides which one-kilometre tiles are needed. [tile-worker.ts](../src/tile-worker.ts) downloads and models them on another thread, so a new neighbourhood does not interrupt the frame in progress. The code for every landmark outside City Centre lives in that worker and is not downloaded until someone approaches the first tile. Keep it that way: modules used on the page can import `sites.ts` and `tiles.ts`, but not `neighbourhoods.ts` or `district.ts`.

Each tile arrives as 250 m squares. The camera skips squares behind it or beyond the haze. Triangles thinner than 22 cm are stored last in each building mesh, so distant buildings are drawn without their railings and mullions.

A vertex colour uses four bytes: red, green, blue and the surface finish. Signs store their number in red and carry anything past 255 into green.

If a browser cannot start the worker, the same code runs on the page.

## Checks

`npm test` covers the geometry, collisions, terrain and game rules. It includes an automatic driver that completes every timed drive with the real car physics. [visual.spec.ts](../tests/visual.spec.ts) compares 12 photo viewpoints with saved pictures. The page sets `data-scene="settled"` on the root element when all nearby scenery has been drawn.

Add `?stats` to the address to show the frame rate, the slowest frames and the triangle count on any device.
