# Mississauga field notes

The citywide tiles cover the municipal boundary. These notes distinguish the areas checked against street photographs and detailed elevation samples from the broader map. A [dated photograph](../public/region-photos.txt) records one view. It cannot confirm current construction, signage, building interiors or the opposite side of a street.

| Area | Street checks | Ground and structures | To revisit |
| --- | --- | --- | --- |
| City Centre | [4033 Hurontario](https://ariesyous.github.io/exploresauga/?visit=4033), [west bank](https://ariesyous.github.io/exploresauga/?visit=retaining-wall), [Square One](https://ariesyous.github.io/exploresauga/?view=entrance-3), transit terminal, Sheridan and Cineplex. Compare against the [20 image credits](../public/credits.txt). | A 4 m grid over 1,664 m. Roof samples and footprint of OSM way 57827130 guide the glass office above the shops. The parking approach rises about 2.6 m from the frontage. The individual wall height, planters and shop displays are estimates. | More mall perimeter entrances, service drives, parking structures, the underground connection and changing retail signs. |
| Cooksville and Mississauga Valley | [GO entrance](https://ariesyous.github.io/exploresauga/?view=cooksville), [Five and Ten](https://ariesyous.github.io/exploresauga/?view=five-and-ten), [Four Corners sign](https://ariesyous.github.io/exploresauga/?view=cooksville-sign). The 2021 and 2022 photographs precede some construction. The garage screen uses the [cladding supplier's reference](https://amicoarchitectural.com/projects/cooksville-go-station-expanded-mesh-parking-garage-screen/). | A second 1,664 m patch at 4 m spacing covers the cut under the tracks and the creek valley. Surface samples guide decks on Mississauga Valley Boulevard and Kirwin Avenue. The average play surface is graded to limit bumps. | LRT works, platform access and storefront tenants are approximations. The train and buses are stationary. The view farther north uses simplified towers. |

## Checking a district

* Review the footprint and road alignment in the [OpenStreetMap extract](../scripts/municipality.py). Check bare-earth grades separately from surface samples on roofs and bridge decks. The [terrain importer](../scripts/district-terrain.py) reads the NRCan HRDEM in metres and exports centimetres relative to the game's 150 m datum.
* Compare a street-level camera at a known crossing with the photographer's viewpoint. Record the author, licence and date for photographs distributed with the game. The Street View link opens the current camera coordinates on demand. Street View imagery is not bundled with the game.
* Check that walking, driving, flying and street-photo arrivals remain usable. Check both sides of any bridge, including the path or stream below it. Run the [automated checks](../tests/) before publishing.

## Areas for closer review

Port Credit harbour, the Lakeshore streets and GO station are next. Additional targets include Streetsville along Queen Street and the Credit River, Meadowvale around Lake Aquitaine, Erin Mills Town Centre, Malton, Pearson, Lakeview and Clarkson. Recheck City Centre between neighbourhoods as additional evidence becomes available.
