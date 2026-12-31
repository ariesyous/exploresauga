"""Create the far skyline from an OpenStreetMap extract (ODbL 1.0).

    osmium extract -b -79.52,43.607,-79.35,43.675 --set-bounds toronto.osm.pbf -o .cache/waterfront.osm.pbf
    python3 scripts/lake-skyline.py .cache/waterfront.osm.pbf

Use the same Python dependencies as municipality.py. This snapshot uses
the BBBike Toronto extract of 2026-12-26 from OpenStreetMap contributors.
"""
import json
import sys
from pathlib import Path

import osmium
from municipality import number, project

# At 19 km even a fifty-metre building is a sliver. Merge adjoining parts
# into 30 m cells and retain the tallest mapped roofline per cell.
towers = {}
for way in osmium.FileProcessor(sys.argv[1]).with_locations().with_filter(
    osmium.filter.EntityFilter(osmium.osm.WAY)
).with_filter(
    osmium.filter.KeyFilter("building", "building:part"),
):
    height = number(way.tags.get("height")) or number(way.tags.get("building:levels")) * 3.2
    if height < 60 or height > 340 or len(way.nodes) < 4 or not way.is_closed():
        continue
    xs, zs = zip(*(project(n) for n in way.nodes if n.location.valid()))
    dx, dz = max(xs) - min(xs), max(zs) - min(zs)
    x, z = round((max(xs) + min(xs)) / 2), round((max(zs) + min(zs)) / 2)
    if max(dx, dz) > 180 or min(dx, dz) < 7 or (x-18127)**2 + (z+11588)**2 < 58**2:
        continue
    cell = (x // 30, z // 30)
    if cell not in towers or height > towers[cell][2]:
        towers[cell] = [x, z, round(height), round(min(68, max(20, .4 * (dx + dz))))]
result = sorted(towers.values())
Path("src/lake-skyline.json").write_text(json.dumps(result, separators=(",", ":")) + "\n")
print(len(result), "skyline footprints")
