r"""Build the 1 km Mississauga tiles from the Ontario OpenStreetMap extract.

This is an offline regeneration tool. It uses Python 3.10+, osmium, shapely>=2.1
and the osmium command line tool. Example from the repository root:

    curl -fL https://download.geofabrik.de/north-america/canada/ontario-latest.osm.pbf -o .cache/ontario.osm.pbf
    osmium extract -b -79.835,43.445,-79.50,43.765 -s smart -S types=multipolygon \
        --set-bounds --overwrite .cache/ontario.osm.pbf -o .cache/mississauga.osm.pbf
    base=https://minedbuildings.z5.web.core.windows.net/global-buildings/2026-02-03/global-buildings.geojsonl/RegionName=Canada
    part=4feead82-d499-422b-94cb-c036c212127a.c000.csv.gz
    curl -fL "$base/quadkey=030223130/part-00041-$part" -o .cache/030223130.csv.gz
    curl -fL "$base/quadkey=030223132/part-00000-$part" -o .cache/030223132.csv.gz
    python3 scripts/municipality.py .cache/mississauga.osm.pbf \
        --footprints .cache/030223130.csv.gz .cache/030223132.csv.gz

The published snapshot uses Geofabrik Ontario 2026-12-30T21:21:26Z (ODbL)
and the two Microsoft Global ML Building Footprints Canada tiles above
(CDLA Permissive 2.0). Omit --footprints to export OpenStreetMap only.
Smart extraction retains riverbank multipolygons outside the box. The
separate, higher resolution downtown map comes from scripts/map.mjs.
"""

import argparse
import collections
import json
import math
import re
from pathlib import Path

import osmium as osm
import shapely as geo

CITY, LAKE = 1954127, 1206310
SCALE = 1000
S, C = math.sin(0.855), math.cos(0.855)
DISTRICTS = Path("public/districts")


def position(lon, lat):
    # Match map.mjs exactly, before rounding to the coarser district grid.
    east = (lon + 79.6425933) * 80767
    north = (lat - 43.5878932) * 111100
    return (C * east + S * north, -S * east + C * north)


def project(node):
    return position(node.lon, node.lat)


def write(path, value):
    path.write_text(json.dumps(value, separators=(",", ":"), ensure_ascii=False, allow_nan=False) + "\n")


def compact(n):
    return int(n) if n.is_integer() else n


def points(line):
    return [[compact(x), compact(z)] for x, z in line.coords]


def shape(poly):
    output = {"p": points(poly.exterior)[:-1]}
    if poly.interiors:
        output["holes"] = [points(r)[:-1] for r in poly.interiors]
    return output


def polygons(geometry):
    for p in geo.get_parts(geometry):
        if p.geom_type == "Polygon" and not p.is_empty:
            yield p


def boundary_and_coast(file):
    """Join the member ways even where the whole international lake is absent."""
    relations = {}
    for r in osm.FileProcessor(file, osm.osm.RELATION).with_filter(osm.filter.IdFilter([CITY, LAKE])):
        relations[r.id] = {m.ref: m.role for m in r.members if m.type == "w"}
    ids = [k for r in relations.values() for k in r]
    ways = {}
    data = osm.FileProcessor(file).with_locations()
    for w in data.with_filter(osm.filter.EntityFilter(osm.osm.WAY)).with_filter(osm.filter.IdFilter(ids)):
        if all(n.location.valid() for n in w.nodes):
            ways[w.id] = geo.LineString([project(n) for n in w.nodes])

    def join(ref, role):
        arcs = [ways[k] for k, v in relations[ref].items() if k in ways and v == role]
        return geo.line_merge(geo.MultiLineString(arcs))

    ring = join(CITY, "outer")
    if ring.geom_type != "LineString" or not ring.is_ring:
        raise ValueError("Mississauga boundary is incomplete")
    city = geo.Polygon(ring)
    # Node the shoreline against a frame extending past Port Credit in both
    # directions. Keep the polygon containing the reference point offshore.
    frame = geo.set_precision(geo.box(-10500, -12600, 9000, -3000), 0.01)
    shore = geo.set_precision(join(LAKE, "outer").intersection(frame), 0.01)
    lines = geo.get_parts(geo.union(frame.boundary, shore))
    lake = next(p for p in polygons(geo.polygonize(lines)) if p.contains(geo.Point(0, -11000)))
    if lake.contains(geo.Point(0, -4700)):
        raise ValueError("Lake Ontario shoreline is incomplete")
    for island in geo.get_parts(join(LAKE, "inner")):
        if island.is_ring and island.intersects(lake):
            lake = lake.difference(geo.Polygon(island))
    lake = lake.intersection(city.buffer(1650))
    return city, geo.set_precision(lake.simplify(0.55), 0.5)


def runway(ref, key, line, width):
    # The first designation is a magnetic approach heading. Reverse ways
    # drawn in the other direction, so the axis always starts at that end.
    (x, z), (a, b) = line.coords[0], line.coords[-1]
    angle = math.radians(int(ref[:2]) * 10) + 0.855
    if (a - x) * math.sin(angle) + (b - z) * math.cos(angle) < 0:
        x, z, a, b = a, b, x, z
    axis = geo.LineString([(x, z), (a, b)])
    strip = axis.buffer(width / 2, cap_style="flat")
    return dict(
        id=key,
        ref=ref,
        width=width,
        kind="runway",
        axis=points(geo.set_precision(axis, 0.5)),
        **shape(geo.set_precision(strip, 0.5)),
    )


# Defaults in metres where OSM omits measured dimensions.
WIDTH = {
    "motorway": 13,
    "motorway_link": 6,
    "trunk": 12,
    "trunk_link": 6,
    "primary": 11,
    "primary_link": 6,
    "secondary": 10,
    "secondary_link": 6,
    "tertiary": 8,
    "tertiary_link": 5,
    "unclassified": 7,
    "residential": 7,
    "service": 5,
    "living_street": 5,
    "busway": 7,
    "footway": 2,
    "cycleway": 3,
    "path": 2,
    "steps": 2,
    "pedestrian": 5,
    "track": 3,
    "rail": 2.6,
}
HEIGHT = {
    "house": 7,
    "detached": 7,
    "semidetached_house": 7,
    "terrace": 8,
    "residential": 10,
    "retail": 10,
    "garage": 3,
    "garages": 3,
    "shed": 3,
    "apartments": 33,
    "civic": 16,
    "office": 26,
    "university": 18,
    "tower": 45,
    "school": 9,
    "industrial": 10,
    "warehouse": 12,
    "hospital": 21,
    "commercial": 12,
    "hotel": 27,
    "church": 14,
}
MAJOR = {"motorway", "motorway_link", "trunk", "primary", "secondary", "tertiary"}
RAIL = {"rail", "light_rail", "tram", "narrow_gauge", "monorail"}
WATERWAYS = {"river": 8, "canal": 6, "stream": 2.5, "drain": 1.5}
PARKS = {
    "park",
    "garden",
    "pitch",
    "playground",
    "nature_reserve",
    "golf_course",
    "dog_park",
    "recreation_ground",
}
KEYS = (
    "highway",
    "railway",
    "waterway",
    "aeroway",
    "natural",
    "leisure",
    "landuse",
    "building",
    "building:part",
    "amenity",
    "water",
    "area:highway",
    "area:aeroway",
)


def number(v):
    match = re.match(r"-?[0-9]+(?:\.[0-9]+)?", v or "")
    return float(match[0]) if match else 0


def layer(tags):
    level = int(number(tags.get("layer")))
    if tags.get("bridge") not in (None, "no"):
        return max(1, level)
    if tags.get("tunnel") not in (None, "no"):
        return min(-1, level)
    return level


def tiles_for(poly):
    x, z, a, b = poly.bounds
    for i in range(math.floor(x / SCALE), math.floor(a / SCALE) + 1):
        for j in range(math.floor(z / SCALE), math.floor(b / SCALE) + 1):
            yield i, j


def clipped(geometry, region):
    """Intersect only at the municipal perimeter, leaving interior geometry intact."""
    if region.contains(geometry):
        return geometry
    if not region.intersects(geometry):
        return None
    return geometry.intersection(region)


def parts(item, kind):
    if item is None or item.is_empty:
        return
    if item.geom_type == kind:
        yield item
    elif hasattr(item, "geoms"):
        for sub in item.geoms:
            yield from parts(sub, kind)


def split(geometry, kind):
    # Quantize before clipping, then on the cut as well. Both tiles get
    # exactly the same crossing vertex. Buildings do not use this path.
    keys = list(tiles_for(geometry))
    if len(keys) == 1:
        yield keys[0], geometry
        return
    for i, j in keys:
        box = geo.box(i * SCALE, j * SCALE, (i + 1) * SCALE, (j + 1) * SCALE)
        for frag in parts(geo.intersection(geometry, box, grid_size=0.5), kind):
            if kind == "LineString":
                # A way lying directly along a tile edge belongs to one tile.
                x, z, a, b = frag.bounds
                if x == a == (i + 1) * SCALE or z == b == (j + 1) * SCALE:
                    continue
            yield (i, j), frag


def surface(tags):
    if (
        tags.get("natural") == "water"
        or tags.get("waterway") == "riverbank"
        or tags.get("amenity") == "fountain"
    ):
        return "water"
    if tags.get("natural") in ("wood", "tree_row") or tags.get("landuse") == "forest":
        return "wood"
    if (
        tags.get("leisure") in PARKS
        or tags.get("landuse")
        in ("grass", "meadow", "village_green", "recreation_ground", "cemetery", "allotments")
        or tags.get("natural") in ("grassland", "wetland", "scrub")
    ):
        return "park"
    if tags.get("natural") in ("beach", "sand"):
        return "beach"
    if tags.get("amenity") == "parking" and tags.get("parking") not in (
        "underground",
        "multi-storey",
        "rooftop",
    ):
        return "parking"
    if (
        tags.get("landuse") in ("industrial", "retail", "commercial")
        or tags.get("highway") == "pedestrian"
        or tags.get("area:highway")
    ):
        return "paving"
    return None


def clean(poly, tolerance):
    if not poly.is_valid:
        poly = geo.make_valid(poly)
    return geo.set_precision(poly.simplify(tolerance), 0.5)


def road_data(kind, tags):
    lanes = number(tags.get("lanes"))
    size = number(tags.get("width")) or 3.25 * lanes or WIDTH[kind]
    width = max(0.75, min(23, round(size, 2))) if kind != "rail" else WIDTH[kind]
    data = {
        "kind": kind,
        "width": compact(float(width)),
        "name": tags.get("name", ""),
        "oneway": tags.get("oneway") in ("yes", "true", "1", "-1")
        or tags.get("junction") == "roundabout"
        or (kind == "motorway" and tags.get("oneway") != "no"),
    }
    above = layer(tags)
    if above:
        data["layer"] = above
    return data


def new_tile():
    return {"buildings": [], "roads": [], "surfaces": []}


def supplemental(tiles, boundary, files):
    """Fill holes in OSM building coverage with isolated satellite footprints."""
    from gzip import open as read_gzip

    import numpy as np

    # Keep all surveyed buildings, including downtown and custom landmarks.
    # Protect the airport, special models and their approaches from older imagery.
    protected = [
        geo.box(-1040, -1120, 1400, 1320),
        geo.box(5750, 3120, 10450, 8180),
        geo.box(-368, -6375, -70, -5860),
        geo.box(-4360, 3670, -4140, 3890),
        geo.box(-6470, 1820, -5930, 2320),
        geo.box(-6470, 6540, -5940, 6830),
        geo.box(-4860, -7600, -4550, -7300),
        geo.box(10800, 8350, 10930, 8505),  # Malton
        geo.box(2670, -6890, 2890, -6640),  # Lakefront Promenade
        geo.box(2890, 3680, 3260, 4050),  # Paramount
        geo.box(4440, -6030, 4610, -5780),  # Small Arms
        geo.box(-6010, 2040, -5850, 2160),  # East approach to Erin Mills
    ]
    mapped = []
    roads = []
    distances = []
    for tile in tiles.values():
        for b in tile["buildings"]:
            mapped.append(geo.Polygon(b["p"], b.get("holes", [])))
        for s in tile["surfaces"]:
            if s["kind"] not in ("paving",):
                protected.append(geo.Polygon(s["p"], s.get("holes", [])))
        for r in tile["roads"]:
            roads.append(geo.LineString(r["p"]))
            distances.append(r["width"] / 2 + 0.25)
    protected.extend(geo.buffer(roads, distances, quad_segs=2, join_style="bevel"))
    building_index = geo.STRtree(mapped)
    exclusion = geo.STRtree(protected)
    geo.prepare(boundary)
    candidates = []
    for i, file in enumerate(sorted(files)):
        with read_gzip(file, "rb") as lines:
            for row, line in enumerate(lines):
                item = json.loads(line)
                ring = item["geometry"]["coordinates"][0]
                lon, lat = ring[0]
                if not (-79.82 < lon < -79.53 and 43.47 < lat < 43.75):
                    continue
                p = [position(lon, lat) for lon, lat in ring]
                if not geo.contains_xy(boundary, p[0][0], p[0][1]):
                    continue
                poly = geo.Polygon(p)
                # Exclude sheds, tiny detections and large new industrial sites.
                if not 42 <= poly.area <= 2100 or not poly.is_valid:
                    continue
                confidence = item["properties"].get("confidence", -1)
                if confidence >= 0 and confidence < 0.75:
                    continue
                height = item["properties"].get("height", -1)
                candidates.append((poly, 8_000_000_000_000 + i * 10_000_000 + row, height))
        print("Candidate footprints:", len(candidates), flush=True)
    shapes = np.asarray([p for p, _, _ in candidates])
    shapes = geo.set_precision(geo.simplify(shapes, 0.38), 0.5)
    keep = (geo.get_type_id(shapes) == 3) & (geo.area(shapes) >= 42)
    keep[building_index.query(shapes, predicate="dwithin", distance=3)[0]] = False
    keep[exclusion.query(shapes, predicate="intersects")[0]] = False
    # A detection can straddle a source file seam. Prefer the larger outline.
    used = geo.STRtree(shapes)
    total = 0
    for j in np.argsort(-geo.area(shapes), kind="stable"):
        if not keep[j]:
            continue
        p = shapes[j]
        duplicate = used.query(p, predicate="intersects")
        if len(duplicate) > 1:
            for k in duplicate:
                if k != j and keep[k] and not shapes[k].touches(p):
                    keep[k] = False
        _, key, h = candidates[j]
        house = p.area < 400 and h <= 11.5
        height = round(max(4, min(40, h if h > 0 else 7 if house else 9)), 1)
        centre = geo.set_precision(p, 0).centroid
        bucket = math.floor(centre.x / SCALE), math.floor(centre.y / SCALE)
        if bucket not in tiles:
            continue
        data = dict(id=key, kind="house" if house else "yes", height=compact(float(height)), **shape(p))
        tiles[bucket]["buildings"].append(data)
        total += 1
    print("Supplemental non-overlapping buildings:", total, flush=True)


class Atlas:
    def __init__(self, city, lake):
        self.city = city
        self.region = geo.set_precision(city.buffer(180).simplify(1), 0.5)
        geo.prepare(self.region)
        self.tiles = collections.defaultdict(new_tile)
        # A tile may be empty in an unmapped corner of a park. It is
        # still a valid destination and must appear in the loading index.
        for x, z in tiles_for(city):
            if city.intersects(geo.box(x * SCALE, z * SCALE, (x + 1) * SCALE, (z + 1) * SCALE)):
                self.tiles[x, z] = new_tile()
        self.arteries = collections.defaultdict(list)
        self.overview = []
        self.runways = []
        self.lake = max(polygons(lake), key=lambda p: p.area)
        self.coast = dict(id=LAKE, kind="water", **shape(self.lake))
        self.area(LAKE, "water", self.lake, outer=True)
        self.stats = collections.Counter()
        self.missing_heights = set()

    def area(self, key, kind, poly, outer=False, axis=None, **attrs):
        surface_poly = poly if outer else clipped(poly, self.region)
        if not surface_poly:
            return
        for p in parts(surface_poly, "Polygon"):
            if p.area < 2:
                continue
            for tile, frag in split(p, "Polygon"):
                if frag.area >= 0.5:
                    item = dict(id=key, kind=kind, **shape(frag), **attrs)
                    if axis is not None:
                        segments = parts(axis.intersection(frag), "LineString")
                        line = max(segments, key=lambda s: s.length, default=None)
                        if line is not None and line.length > 0.5:
                            item["axis"] = points(line)
                    self.tiles[tile]["surfaces"].append(item)
            if (kind == "water" and p.area > 6000) or (kind in ("park", "wood") and p.area > 32000):
                simple = geo.set_precision(p.simplify(5 if kind == "water" else 12), 1)
                for component in parts(simple, "Polygon"):
                    self.overview.append(dict(id=key, kind=kind, **shape(component)))

    def line(self, w):
        tags = w.tags
        kind = tags.get("highway")
        if tags.get("railway") in RAIL:
            kind = "rail"
        air = tags.get("aeroway")
        water = tags.get("waterway")
        if tags.get("area") == "yes" or tags.get("indoor") or tags.get("location") == "underground":
            return
        if kind not in WIDTH and air not in ("runway", "taxiway") and water not in WATERWAYS:
            return
        if tags.get("level") and number(tags.get("level")) and not layer(tags):
            return
        if len(w.nodes) < 2 or not all(n.location.valid() for n in w.nodes):
            return
        line = geo.LineString([project(n) for n in w.nodes])
        if not self.region.intersects(line):
            return
        if air in ("runway", "taxiway"):
            width = number(tags.get("width")) or (60.96 if air == "runway" else 23)
            ref = tags.get("ref", "")
            if air == "runway" and line.length > 2000 and "/" in ref:
                item = runway(ref, w.id, line, width)
                self.runways.append(item)
                pavement = geo.Polygon(item["p"])
            else:
                pavement = clean(line.buffer(width / 2, cap_style="flat", join_style="bevel"), 0.45)
            axis = geo.set_precision(line.simplify(0.34), 0.5) if air == "taxiway" else None
            self.area(w.id, "runway", pavement, ref=ref, aeroway=air, axis=axis)
        elif water in WATERWAYS:
            if tags.get("tunnel") or layer(tags) < 0:
                return
            size = number(tags.get("width")) or WATERWAYS[water]
            self.area(
                w.id,
                "water",
                clean(line.simplify(0.8).buffer(size / 2, quad_segs=2, join_style="bevel"), 0.45),
            )
        else:
            if tags.get("oneway") == "-1":
                line = geo.reverse(line)
            data = road_data(kind, tags)
            line = geo.set_precision(line.simplify(0.34), 0.5)
            if line.is_empty:
                return
            for p in parts(clipped(line, self.region), "LineString"):
                for tile, frag in split(p, "LineString"):
                    self.tiles[tile]["roads"].append(dict(p=points(frag), **data))
                if kind in MAJOR:
                    self.arteries[kind, data["name"], data["oneway"]].append(p)

    def building(self, key, kind, tags, poly):
        if kind in ("roof", "bridge", "canopy", "no", "carport") or number(tags.get("min_height")) > 4:
            return
        height = (
            number(tags.get("height"))
            or round(number(tags.get("building:levels")) * 3.2)
            or HEIGHT.get(kind, 9)
        )
        if kind == "part" and (height < 17 or poly.area < 90):
            return
        centre = poly.centroid
        if not self.region.intersects(centre):
            return
        if key == 373162246 or tags.get("parking") == "multi-storey":
            height = 10
        for p in parts(clean(poly, 0.26), "Polygon"):
            if p.area < 4:
                continue
            centre = geo.set_precision(p, 0).centroid
            tile = math.floor(centre.x / SCALE), math.floor(centre.y / SCALE)
            data = dict(id=key, kind=kind, height=compact(float(max(1, min(400, height)))), **shape(p))
            if tags.get("name"):
                data["name"] = tags["name"]
            self.tiles[tile]["buildings"].append(data)
            if not tags.get("height") and not tags.get("building:levels"):
                self.missing_heights.add(key)

    def polygon(self, a):
        key = a.orig_id()
        tags = a.tags
        if (
            (not a.from_way() and key == LAKE)
            or tags.get("indoor")
            or tags.get("location") == "underground"
        ):
            return
        building = tags.get("building") or ("part" if tags.get("building:part") else "")
        typ = surface(tags) if not building else None
        air = tags.get("area:aeroway") or tags.get("aeroway")
        if not building and typ is None and air not in ("apron", "runway", "taxiway"):
            return
        for exterior in a.outer_rings():
            poly = geo.Polygon(
                [project(n) for n in exterior], [[project(n) for n in r] for r in a.inner_rings(exterior)]
            )
            if building:
                self.building(key, building, tags, poly)
            elif self.region.intersects(poly):
                geom = clean(poly, 0.5)
                if air in ("apron", "runway", "taxiway"):
                    self.area(key, "runway", geom, aeroway=air)
                elif typ:
                    self.area(key, typ, geom)

    def process(self, file):
        stream = osm.FileProcessor(file).with_areas()
        stream.with_filter(osm.filter.EntityFilter(osm.osm.WAY | osm.osm.AREA))
        stream.with_filter(osm.filter.KeyFilter(*KEYS))
        for obj in stream:
            if obj.is_way():
                self.line(obj)
            else:
                self.polygon(obj)
            self.stats[obj.type_str()] += 1
            if sum(self.stats.values()) % 100000 == 0:
                print(self.stats, flush=True)

    def save(self, folder):
        roads = []
        for (kind, name, oneway), lines in self.arteries.items():
            merged = geo.line_merge(geo.MultiLineString(lines))
            for line in parts(merged, "LineString"):
                if line.length < 20 or (kind == "tertiary" and line.length < 250):
                    continue
                p = geo.set_precision(line.simplify(5), 1)
                if not p.is_empty:
                    roads.append(
                        {"kind": kind, "name": name, "width": WIDTH[kind], "oneway": oneway, "p": points(p)}
                    )
        if (
            len(self.runways) != 5
            or len(self.tiles) < 295
            or not any(p["id"] == 456769 for p in self.overview)
        ):
            raise ValueError("Incomplete extract: verify Pearson runways, tiles and Credit River")
        folder.mkdir(parents=True, exist_ok=True)
        tile_ids = []
        for (x, z), data in sorted(self.tiles.items()):
            name = f"{x}_{z}"
            tile_ids.append(name)
            write(folder / f"{name}.json", data)
        boundary = shape(geo.set_precision(self.city.simplify(1), 0.5))["p"]
        write(
            folder / "index.json",
            {
                "tiles": tile_ids,
                "boundary": boundary,
                "roads": roads,
                "surfaces": self.overview,
                "coast": self.coast,
                "runways": self.runways,
            },
        )
        print(
            len(tile_ids), "tiles,", len(roads), "overview roads,", len(self.overview), "overview surfaces"
        )
        for k in ["buildings", "roads", "surfaces"]:
            print(k, sum(len(d[k]) for d in self.tiles.values()))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path)
    parser.add_argument("--output", type=Path, default=DISTRICTS)
    parser.add_argument("--footprints", type=Path, nargs="+")
    args = parser.parse_args()
    atlas = Atlas(*boundary_and_coast(args.file))
    print("Boundary and Lake Ontario ready", flush=True)
    atlas.process(args.file)
    # district-heights.py can now sample only the untagged OSM features.
    missing = Path(__file__).resolve().parents[1] / ".cache/municipality-missing-heights.json"
    missing.parent.mkdir(exist_ok=True)
    write(missing, sorted(atlas.missing_heights))
    if args.footprints:
        licence = "CDLA-Permissive-2.0.txt"
        text = (Path(__file__).resolve().parents[1] / DISTRICTS / licence).read_text()
        args.output.mkdir(exist_ok=True, parents=True)
        (args.output / licence).write_text(text)
        supplemental(atlas.tiles, atlas.city, args.footprints)
    atlas.save(args.output)
