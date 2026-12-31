"""Build a local fine terrain patch from NRCan's 1 m bare-earth mosaic.

    python scripts/district-terrain.py cooksville
    python scripts/district-terrain.py new-area --origin 832 1248 --tiles 3

Use the Python dependencies of terrain.py, after running municipality.py.
The origin is the lower-left corner in game metres. Each base tile is 416 m.
By default the output goes to .cache/NAME-relief.json. Use --output to pick
a different file. The client feathers the perimeter into its coarser terrain.
"""

import argparse
import json
from pathlib import Path

import numpy as np
import rasterio
from pyproj import Transformer
from rasterio.features import rasterize
from scipy.ndimage import (
    gaussian_filter,
    map_coordinates,
    median_filter,
    minimum_filter,
)
from scipy.spatial import cKDTree
from terrain import CITY, ROOT, SOURCE

TILE = 416
STEP = 4
PAD = 32
COOKSVILLE = (0, -2496, 4)


def smooth(x):
    t = np.clip(x, 0, 1)
    return t * t * (3 - 2 * t)


class Patch:
    def __init__(self, x0, z0, tiles):
        if x0 % TILE or z0 % TILE or tiles < 1:
            raise ValueError("Align the patch to the 416 m base mesh")
        self.width = tiles * TILE
        self.x0, self.z0 = x0, z0
        axis = np.arange(0, self.width + 1, STEP)
        self.u, self.v = x0 + axis, z0 + axis
        self.x, self.z = np.meshgrid(self.u, self.v)
        self.raw_size = self.width + 2 * PAD + 1

    def sample(self, ds):
        """Read just one district's COG blocks in the original projection."""
        lon, lat = CITY["origin"]
        c, s = np.cos(CITY["rotation"]), np.sin(CITY["rotation"])
        tx = Transformer.from_crs("EPSG:4326", ds.crs, always_xy=True)
        axis = np.arange(-PAD, self.width + PAD + 1)
        # Transform the diagonal corners first to obtain a tight source window.
        xx, zz = np.meshgrid(self.x0 + axis[[0, -1]], self.z0 + axis[[0, -1]])

        def pixels(x, z):
            east, north = tx.transform(lon + (c * x - s * z) / 80767, lat + (s * x + c * z) / 111100)
            return ~ds.transform * (east, north)

        col, row = pixels(xx, zz)
        r0, c0 = np.floor([row.min(), col.min()]).astype(int) - 3
        r1, c1 = np.ceil([row.max(), col.max()]).astype(int) + 3
        if r0 < 0 or c0 < 0 or r1 > ds.height or c1 > ds.width:
            raise ValueError("Source raster does not cover this district")
        window = rasterio.windows.Window(c0, r0, c1 - c0, r1 - r0)
        src = ds.read(1, window=window, masked=True)
        # The edge of the mosaic can be offshore. Invalid land pixels are an
        # error. Missing water samples will be checked against the lake mask.
        data = src.filled(np.nan)
        raw = np.empty((self.raw_size, self.raw_size), dtype=np.float32)
        for j in range(0, self.raw_size, 128):
            x, z = np.meshgrid(self.x0 + axis, self.z0 + axis[j : j + 128])
            col, row = pixels(x, z)
            raw[j : j + 128] = map_coordinates(data, [row - r0 - 0.5, col - c0 - 0.5], order=1, cval=np.nan)
        return raw

    def objects(self, group):
        # The OpenStreetMap road data is clipped into separate 1 km files.
        for i in range(self.x0 // 1000, (self.x0 + self.width) // 1000 + 1):
            for j in range(self.z0 // 1000, (self.z0 + self.width) // 1000 + 1):
                path = ROOT / f"public/districts/{i}_{j}.json"
                if path.is_file():
                    yield from json.loads(path.read_text())[group]

    def water_mask(self, shapes):
        """Cover all four corners of cells touched by a narrow water polygon."""
        cells = rasterize(
            shapes,
            out_shape=(len(self.u) - 1,) * 2,
            all_touched=True,
            transform=rasterio.Affine(STEP, 0, self.x0, 0, STEP, self.z0),
        )
        wet = np.zeros(self.x.shape, dtype=bool)
        for j in range(2):
            for i in range(2):
                wet[j : j + len(cells), i : i + len(cells)] |= cells.astype(bool)
        return wet

    def shore(self, raw):
        """Keep the same 74.1 m datum as outer_terrain.py at Lake Ontario."""
        lake = json.loads((ROOT / "public/districts/index.json").read_text())["coast"]
        poly = {"type": "Polygon", "coordinates": [lake["p"], *lake.get("holes", [])]}
        shape = [(poly, 1)]
        wet = self.water_mask(shape)
        if wet.any():
            pixels = rasterize(
                shape,
                out_shape=raw.shape,
                all_touched=True,
                transform=rasterio.Affine(1, 0, self.x0 - PAD - 0.5, 0, 1, self.z0 - PAD - 0.5),
            )
            raw[pixels.astype(bool)] = 74.1
        return wet

    def edges(self):
        main = np.full(self.x.shape, 100.0, dtype=np.float32)
        drives = main.copy()

        def span(axis, a, b, width):
            return slice(*np.searchsorted(axis, [min(a, b) - width - 12, max(a, b) + width + 12]))

        for r in self.objects("roads"):
            if r["kind"] in {"rail", "footway", "steps", "path", "cycleway", "track", "pedestrian"}:
                continue
            out = drives if r["kind"] == "service" else main
            radius = r["width"] / 2
            for (x, z), (a, b) in zip(r["p"], r["p"][1:]):
                dx, dz = a - x, b - z
                length2 = dx * dx + dz * dz
                if length2 < 0.01:
                    continue
                sub = span(self.v, z, b, radius), span(self.u, x, a, radius)
                u, v = self.x[sub] - x, self.z[sub] - z
                if not u.size:
                    continue
                t = np.clip((dx * u + dz * v) / length2, 0, 1)
                out[sub] = np.minimum(out[sub], np.hypot(u - t * dx, v - t * dz) - radius)
        return main, drives

    def grade(self, raw):
        if raw.shape != (self.raw_size, self.raw_size) or not np.isfinite(raw).all():
            raise ValueError("Missing or invalid terrain samples")
        # Sample the unfiltered elevation before applying road-specific
        # smoothing so that creek banks and railway cuttings remain distinct.
        ground = gaussian_filter(median_filter(raw, 3), 1.45)
        y = ground[PAD:-PAD:STEP, PAD:-PAD:STEP].copy()
        main, drives = self.edges()
        road = smooth((9 - main) / 6)
        near = np.maximum(road, smooth((7 - drives) / 5))
        street = gaussian_filter(median_filter(y, 3), 1.3)
        y += near * (street - y) * (0.55 + 0.45 * road)
        # Relax adjacent pairs in alternating order. Outside the verge, leave
        # natural grades up to 34% intact. Allow steeper service ramps.
        limit = (0.34 - 0.23 * near - 0.04 * road) * STEP
        for _ in range(24):
            for a, h in ((y, limit), (y.T, limit.T)):
                for i in (0, 1):
                    left, right = a[i:-1:2], a[i + 1 :: 2]
                    bound = np.minimum(h[i:-1:2], h[i + 1 :: 2])
                    delta = right - left
                    excess = (delta - np.clip(delta, -bound, bound)) * 0.5
                    left += excess
                    right -= excess
        return gaussian_filter(y, 0.47)

    def write(self, out, y):
        if y.shape != self.x.shape or not np.isfinite(y).all() or y.min() < 60 or y.max() > 300:
            raise ValueError("Unexpected district elevation range")
        cm = np.rint((y - 150) * 100).astype(int)
        delta = np.diff(cm, axis=1, prepend=0)
        grid = {"x": self.x0, "z": self.z0, "step": STEP, "rows": delta.tolist()}
        out.parent.mkdir(exist_ok=True, parents=True)
        out.write_text(json.dumps(grid, separators=(",", ":")) + "\n")
        print(f"{out}: {y.shape} samples, {y.min():.2f} to {y.max():.2f} metres")


def trail(patch, y, raw, name):
    """Sample a narrow elevated path independently of the lower water beside it."""
    lines = [
        ({"type": "LineString", "coordinates": r["p"]}, 1)
        for r in patch.objects("roads")
        if r["name"] == name
    ]
    if not lines:
        return
    mask = rasterize(
        lines,
        out_shape=raw.shape,
        transform=rasterio.Affine(1, 0, patch.x0 - PAD - 0.5, 0, 1, patch.z0 - PAD - 0.5),
    )
    j, i = np.nonzero(mask)
    if len(j) < 2:
        return
    centre = cKDTree(np.column_stack((i + patch.x0 - PAD, j + patch.z0 - PAD)))
    nodes = np.column_stack((patch.x.ravel(), patch.z.ravel()))
    distance, _ = centre.query(nodes, distance_upper_bound=8)
    near = distance < 8
    gap, ix = centre.query(nodes[near], k=min(33, len(j)))
    # Average in the direction of travel to keep the measured longitudinal
    # grade. Do not average in the low points of the neighbouring stream.
    weight = np.exp(-0.5 * (gap / 7) ** 2)
    target = (weight * raw[j, i][ix]).sum(axis=1) / weight.sum(axis=1)
    cells = y.ravel()
    cells[near] += smooth((8 - distance[near]) / 4) * (target - cells[near])


def cooksville(patch, y, raw):
    """Profiles from the Galt Subdivision approaches and adjacent rights of way."""
    x, z = patch.x, patch.z
    # Under the two road bridges the ground must follow the water, not the
    # overlying road. Keep these narrow segments connected across map tiles.
    creek = [
        ({"type": "Polygon", "coordinates": [s["p"]]}, 1)
        for s in patch.objects("surfaces")
        if s["id"] in {48008344, 80854400, 55261700} and s["kind"] == "water"
    ]
    if creek:
        water = patch.water_mask(creek)
        bed = gaussian_filter(minimum_filter(raw, 7), 2)[PAD:-PAD:STEP, PAD:-PAD:STEP]
        y[water] = bed[water]
    trail(patch, y, raw, "Cooksville Creek Trail")
    # King Street spans a box culvert. The survey returns a continuous
    # carriageway here rather than an open channel below the road.
    king = z + 2419.75 + 0.179 * (x - 1058.5)
    y += (
        smooth((19 - np.abs(king)) / 8)
        * smooth((33 - np.abs(x - 1058.5)) / 12)
        * (105.44 + 0.004 * (x - 1058.5) - y)
    )
    # Retain the measured grades approaching each raised roadway so the
    # draped asphalt meets the end of the bridge without a dip.
    for bx, bz, dx, dz, low, deck, slope, half_width in (
        (1383.75, -1319.5, 28.5, -4, 113.23, 117.2, 0.0108, 8),
        (1233.5, -1884.5, 1, 23, 109.18, 113.18, 0.0185, 14.5),
    ):
        length = np.hypot(dx, dz)
        along = ((x - bx) * dx + (z - bz) * dz) / length
        across = ((x - bx) * dz - (z - bz) * dx) / length
        mask = smooth((length / 2 + 1 - np.abs(along)) / 8) * smooth((23 - np.abs(across)) / 6)
        y[:] -= mask * np.maximum(0, y - low)
        approach = smooth((np.abs(along) - length / 2 + 2) / 7) * smooth((43 - np.abs(along)) / 16)
        approach *= smooth((half_width + 6 - np.abs(across)) / 6)
        y[:] += approach * (deck + slope * along - y)
    # Midline between the two OSM running rails, including the curve into
    # the valley. The heights are from bare ground beside the track heads.
    centre = np.interp(
        x,
        [0, 230, 770, 1000, 1144, 1184, 1225, 1271, 1328, 1381, 1415, 1441, 1473, 1517, 1559, 1603, 1672],
        [
            -1482.5,
            -1482.5,
            -1482,
            -1482,
            -1482.5,
            -1484.5,
            -1488.5,
            -1494.8,
            -1506,
            -1519.5,
            -1529,
            -1538,
            -1550,
            -1568.5,
            -1588,
            -1612,
            -1654,
        ],
    )
    rail = np.interp(
        x,
        [
            0,
            135,
            224,
            300,
            350,
            400,
            450,
            500,
            550,
            600,
            650,
            700,
            750,
            769.5,
            813,
            869,
            999,
            1144,
            1271,
            1328,
            1415,
            1456,
            1518,
            1602,
            1672,
        ],
        [
            136.4,
            135.11,
            134.24,
            133.53,
            133.02,
            132.5,
            132.02,
            131.45,
            130.91,
            130.33,
            129.79,
            129.16,
            128.5,
            128.25,
            127.78,
            127.18,
            125.95,
            124.79,
            123.83,
            123.43,
            122.91,
            122.73,
            122.50,
            122.04,
            121.68,
        ],
    )
    # The old surface includes a raised mound where the new station stands.
    # Fit the pedestrian apron to the surveyed garage and station grades.
    apron = np.interp(
        x,
        [380, 430, 480, 520, 550, 575, 600, 650, 680, 700],
        [133.42, 132.7, 131.9, 131.2, 130.65, 130.4, 130.3, 128.9, 127.85, 127.3],
    )
    entry = (
        smooth((x - 350) / 28) * smooth((722 - x) / 26) * smooth((z + 1528) / 18) * smooth((-1458 - z) / 10)
    )
    y += entry * (apron + (rail - apron) * smooth((z + 1514) / 23) - y)
    bed = smooth((14 - np.abs(z - centre)) / 8)
    y += bed * (rail - y)

    # Restore the roads and creek beneath three rail bridges. Keep the
    # upper tracks level across each abutment and the pavement level across
    # each lane. The decks themselves are separate geometry.
    def cut(offset, half, bank, low):
        weight = smooth((half + bank - np.abs(offset)) / bank) * smooth((48 - np.abs(z - centre)) / 26)
        y[:] += weight * (low - y)

    conf = x - np.interp(z, [-1528, -1511.5, -1457.5, -1426], [230.1, 229.5, 219, 210.5])
    road = np.interp(z, [-1530, -1506, -1482, -1458, -1434], [126.46, 126.81, 127.24, 127.69, 128.05])
    cut(conf, 8.75, 2.60, road)
    huron = x - np.interp(z, [-1524, -1501, -1469, -1422], [790.5, 792.4, 794.1, 796])
    road = np.interp(z, [-1530, -1506, -1482, -1458, -1434], [121.62, 121.75, 121.86, 122.09, 122.62])
    cut(huron, 15.2, 2.9, road)
    offset = x - np.interp(
        z, [-1590, -1577, -1544, -1540, -1527, -1500], [1436, 1444, 1458.7, 1461.75, 1462.25, 1456]
    )
    cut(offset, 4, 8, 111.55 + 0.005 * (z + 1544))
    # Keep the creek trail on a separate bench on the east bank, clear of
    # the railway abutment and above the stream through the opening.
    path = x - np.interp(
        z,
        [-1594, -1587.5, -1579, -1571.5, -1561, -1520, -1509],
        [1453.5, 1458.5, 1460.5, 1458.5, 1459.5, 1474.5, 1472.5],
    )
    bench = np.interp(
        z, [-1590, -1570, -1561, -1530, -1520, -1509], [112.85, 113.1, 113.28, 114.55, 115.15, 115.75]
    )
    y += smooth((6.8 - np.abs(path)) / 2.5) * smooth((48 - np.abs(z + 1546)) / 12) * (bench - y)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("name", help="District name, e.g. cooksville")
    parser.add_argument("--origin", nargs=2, type=int, metavar=("X", "Z"))
    parser.add_argument("--tiles", type=int, default=4, help="Number of 416 m tiles on each side")
    parser.add_argument("--output", type=Path)
    parser.add_argument("--crop", type=Path, help="Local 1 m GeoTIFF")
    parser.add_argument("--cache", type=Path, help="Save or reuse the projected, padded 1 m NumPy array")
    args = parser.parse_args()
    if args.name == "cooksville":
        patch = Patch(*COOKSVILLE)
    elif args.origin:
        patch = Patch(*args.origin, args.tiles)
    else:
        parser.error("Specify --origin X Z when making a custom district")
    if args.cache and args.cache.exists():
        raw = np.load(args.cache)
    else:
        with (
            rasterio.Env(
                GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
                GDAL_HTTP_MULTIRANGE="SERIAL",
                GDAL_HTTP_MAX_RETRY=3,
            ),
            rasterio.open(args.crop or "/vsicurl/" + SOURCE) as ds,
        ):
            if ds.res != (1, 1):
                raise ValueError("Expected a 1 m DTM")
            raw = patch.sample(ds)
        if args.cache:
            args.cache.parent.mkdir(parents=True, exist_ok=True)
            np.save(args.cache, raw)
    wet = patch.shore(raw)
    y = patch.grade(raw)
    if args.name == "cooksville":
        cooksville(patch, y, raw)
    y[wet] = 74.1
    patch.write(args.output or ROOT / f".cache/{args.name}-relief.json", y)


if __name__ == "__main__":
    main()
