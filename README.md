# ExploreSauga

[Play ExploreSauga](https://ariesyous.github.io/exploresauga/)

Explore a two-kilometre square of Mississauga City Centre in a free Babylon.js game. Start on Burnhamthorpe Road West looking toward Absolute World. Drive through the city or switch to walking, a bicycle or a scooter. Discover the twin towers, Celebration Square, the Civic Centre, Living Arts Centre, Square One and Kariya Park.

The game runs in a WebGL 2 browser on a phone or computer. There's no account, paid API or multiplayer server. Landmark cards and settings are saved in this browser when local storage is available.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Accelerate | W or ↑ | Gas |
| Steer | A and D or ← and → | Left slider |
| Brake, then reverse | Hold S or ↓ | Hold Brake |
| Handbrake | Space | Use the brake pedal |
| Walk or ride | WASD or arrow keys | Left joystick |
| Toggle first-person and third-person view | C | Camera button |
| Look around | Drag, or turn with Q and E | Drag the scene |
| Walk, bike, scooter, drive | 1, 2, 3, 4 | Tap a travel mode |
| Map and destination selection | M | Tap the minimap |
| Discovered cards | L | Tap the star counter |
| Return to Burnhamthorpe Road West | R | Tap the reset arrow |
| How to play | H | Tap the question mark |

The car starts in drive. Steering becomes more sensitive as you slow down. Drag to look around and the camera will follow the car again once you move. Stop in an open spot to switch back to the car from another travel mode.

Follow the distance marker to get within range of each star. Driving past the south tower along Burnhamthorpe Road East also counts toward Absolute World. The dotted line shows the direction to the destination. Find a way around buildings and water. You can select any destination on the city map and change travel modes at any time. The gear menu offers lighter graphics, ambient motion controls and camera sensitivity.

## Develop and test

Use Node.js 24 and npm. The map is included.

```sh
npm ci
npm run dev
```

Check the map, collision and movement logic, then type-check and build the static site.

```sh
npm test
npm run build
npm run preview
```

Playwright tests serve the production build at the GitHub Pages subpath. Install the browsers once for your environment.

```sh
npx playwright install --with-deps chromium firefox webkit
npm run test:browser
```

To use an installed Chromium executable on Linux, run `CHROMIUM_PATH=/usr/bin/chromium npm run test:browser -- --project=chromium`. WebKit and touch emulation provide useful checks alongside real-device testing.

## Publish

In GitHub Pages settings, use **GitHub Actions** as the source. The Pages workflow tests pull requests and deploys the contents of `dist/` after a successful build and Chromium tests on `main`. You can also run it manually on `main`. The cross-browser workflow checks Firefox and WebKit on pull requests and on demand. Enable **Check the published GitHub Pages build** in a manual run to test the live site. The same option works locally with `TEST_PAGES=true npm run test:browser`.

All runtime assets use relative URLs and ship with the game. No secrets or map downloads are required for a regular build. Use a web server to serve the files, since the app fetches the map with HTTP.

## Geography and assets

[Map data](public/city.json) © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), licensed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The derived database includes the source timestamp, bounding box, coordinate origin, grid rotation and playable limits. It is distributed separately from the game code. [Third-party notices](public/credits.txt) cover the renderer, triangulation library, typeface, and locally hosted CC0 sky, road and reflection textures from Poly Haven.

The importer projects longitude and latitude to local metres, rotates the city grid around Celebration Square and rounds to decimetres. One world unit represents one metre. The street layout and footprints are based on the extract. Heights and widths use recorded values with estimates where needed. The two Absolute World towers use individual rotating elliptical floor plates, balcony bands and roof crowns. The terrain is flat. Building details, street furniture, vegetation and background traffic are approximations. Traffic is scenery and does not simulate road rules or vehicle collisions. This game is unsuitable for real-world navigation.

To update the map, run the **Refresh the City Centre map** workflow and review the resulting `city-centre` artifact, or run `npm run map` locally with curl and Overpass access. For a previously downloaded Overpass JSON response, run `npm run map -- path/to/response.json`. The update is deliberately separate from deployment. Check the resulting map, run the tests and commit the reviewed snapshot. Changes to OSM object IDs or plaza geometry may require updates to the landmark models and approach points.
