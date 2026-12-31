"""Build Clarkson's 4 m ground mesh from the NRCan HRDEM 1 m bare-earth survey.

    python scripts/clarkson_terrain.py --output public/terrain/clarkson.json

Pass --cache .cache/clarkson-dtm.npy to reuse the 4,225-square projected crop.
The surveyed rail elevations and the road and trail decks are shared with
the renderer. The latter sit above the lower roads or streambeds modelled here.
"""

import argparse
import json
from pathlib import Path

import numpy as np
from port_terrain import Patch, district, smooth, survey
from rasterio import Affine
from rasterio.features import rasterize
from scipy.ndimage import gaussian_filter, minimum_filter

ROOT = district["ROOT"]
DATA = json.loads((ROOT / "src/clarkson-go-survey.json").read_text())


def streams(p, y, raw):
    # Keep the two reaches of Sheridan Creek downhill through the station
    # and into Rattray Marsh. Thin blue stream polygons should follow the
    # channel bottom, not the tree-lined bank beside the footpath.
    water = [s for s in p.objects("surfaces") if s["kind"] == "water"]

    def shapes(ids):
        return [
            ({"type": "Polygon", "coordinates": [s["p"], *s.get("holes", [])]}, 1)
            for s in water
            if s["id"] in ids
        ]

    ids = {
        33302250,
        33302252,
        33302255,
        33302257,
        33302258,
        33302259,
        33302260,
        120109794,
        120109797,
        140254291,
        140254294,
        392705584,
        392705585,
        392705589,
        392705590,
        418200796,
        1092360420,
        1204511085,
        1204511086,
        1204511087,
        1204511147,
        1204511148,
    }
    bed = gaussian_filter(minimum_filter(raw, 7), 1.9)[32:-32:4, 32:-32:4]
    mask = p.water_mask(shapes(ids))
    y[mask] = np.minimum(y[mask], bed[mask])
    # Impoundments use a separate planar surface. Avoid lowering dry corners
    # of cells that barely touch the edge, especially beside park trails.
    for ident, height in DATA["ponds"]:
        polygons = shapes({ident})
        if not polygons:
            continue
        wet = rasterize(polygons, out_shape=y.shape, transform=Affine(4, 0, p.x0 - 2, 0, 4, p.z0 - 2))
        y[wet > 0] = height


def road_cuts(p, y):
    x, z = p.x, p.z

    # Queen Elizabeth Way passes below Winston Churchill, then above the
    # Southdown Road/Erin Mills Parkway approaches. Include the parallel
    # exit ramp lanes in the low-profile road, outside the main carriageway.
    dx = x + 7680
    d = z + 4408.8 - 0.047 * dx
    qew = 143.935 - 0.0293 * dx + 0.0031 * d
    mask = smooth((100 - np.abs(dx)) / 37) * smooth((53 - np.abs(d)) / 15)
    y += mask * (qew - y)
    dz = z + 4317
    d = x + 5613.3 - 0.056 * dz
    avenue = np.interp(
        dz, [-120, -64, -23, 0, 37, 72, 118], [118.94, 119.11, 119.30, 119.42, 119.88, 120.65, 122.26]
    )
    mask = smooth((49 - np.abs(d)) / 17) * smooth((106 - np.abs(dz)) / 42)
    y += mask * (avenue - y)

    # The two large highway approaches must not inherit the falling creek
    # grades beneath their spans. Beyond each opening return to the surveyed
    # surface before the junction with the turning lanes.
    for name, kind, _, _, _, a, b in DATA["decks"]:
        if kind not in {"highway", "boulevard"}:
            continue
        u, v, h = a
        dx, dz = b[0] - u, b[1] - v
        length = np.hypot(dx, dz)
        t = ((x - u) * dx + (z - v) * dz) / length
        across = ((x - u) * dz - (z - v) * dx) / length
        margin = np.maximum(-t, t - length)
        width = 22 if name == "Queen Elizabeth Way" else 13
        bench = (
            smooth((width + 8 - np.abs(across)) / 8)
            * smooth((margin + 3) / 4)
            * smooth((40 - margin) / 25)
        )
        profile = np.where(
            t < 0,
            h + t * (0.025 if kind == "boulevard" else -0.009),
            b[2] - (t - length) * (0.007 if kind == "boulevard" else 0.021),
        )
        y += bench * (profile - y)


def station(p, y):
    x, z = p.x, p.z
    # Sloping landside terraces: south garage, triangular bus loop and
    # north ticket hall. The height difference between the two faces of the
    # station is genuine. The train platforms occupy a still higher bench.
    for cx, cz, rx, rz, a, h, dx, dz in [
        (-6020, -6084, 49, 57, 0.047, 100.46, -0.0018, 0.0039),
        (-5790, -6058, 24, 38, 0.048, 97.99, -0.006, 0.0089),
        (-5775, -6025, 12, 11, 0.048, 98.56, -0.008, 0.009),
        (-5784, -5948, 27, 23, 0.045, 99.70, -0.001, 0.002),
        (-5885, -5964, 27, 8, 0.047, 100.47, -0.006, 0.001),
    ]:
        t = x - cx + a * (z - cz)
        u = z - cz - a * (x - cx)
        w = smooth((rx + 9 - np.abs(t)) / 10) * smooth((rz + 9 - np.abs(u)) / 10)
        y += w * (h + t * dx + u * dz - y)

    a, b, level = np.array(DATA["rail"]).T
    offset = z - np.interp(x, a, b)
    hub = smooth((x + 6200) / 145) * smooth((-5530 - x) / 129)
    inside = smooth((x + 8010) / 22) * smooth((-4160 - x) / 54)
    verge = np.where(offset < 0, 9.3 + hub * 13.22, 9.3 + hub * 4.55)
    y += inside * smooth((verge + 6.4 - np.abs(offset)) / 6.4) * (np.interp(x, a, level) - y)

    # A rail spur descends to the waterfront industrial area. One bridge
    # crosses Lakeshore Road West. The second clears both the creek and a
    # narrow east-west trail immediately to the north of the stream.
    u, v, levels = np.array(DATA["branch"]).T
    cut = x - np.interp(z, u, v)
    top = np.interp(z, u, levels)
    w = smooth((8.8 - np.abs(cut)) / 5.8) * smooth((z + 7000) / 19) * smooth((-6164 - z) / 19)
    y += w * (top - y)
    w = smooth((24 - np.abs(z + 6354 - 0.043 * (x + 5305))) / 11) * smooth((31 - np.abs(x + 5305)) / 15)
    y += w * (96.18 + 0.0014 * (x + 5305) - y)
    w = smooth((7.8 - np.abs(z + 6698 - 0.04 * (x + 5303))) / 4) * smooth((21 - np.abs(x + 5303)) / 9)
    y += w * (92.91 + 0.028 * (x + 5303) - y)

    # Rail bridges above the main arterial roads. Follow the longitudinal
    # falls into and out of each underpass, with independent sidewalk space.
    for u, v, a, w, h, levels in [
        (
            -7809.4,
            -6247.6,
            0.069,
            14.75,
            9.21,
            [
                (-90, 102.37),
                (-58, 100.91),
                (-33, 99.82),
                (-14, 99.28),
                (2, 99.16),
                (21, 99.41),
                (52, 100.86),
                (84, 102.41),
            ],
        ),
        (
            -5739.2,
            -5994.0,
            0.096,
            15.52,
            10.5,
            [
                (-100, 96.97),
                (-72, 96.36),
                (-44, 95.56),
                (-23, 94.98),
                (-5, 94.65),
                (13, 94.61),
                (31, 94.88),
                (65, 95.94),
                (104, 97.18),
            ],
        ),
    ]:
        gap = x - u - a * (z - v)
        d, heights = np.array(levels).T
        road = np.interp(z - v, d, heights)
        mask = smooth((w + h - np.abs(gap)) / h) * smooth((87 - np.abs(z - v)) / 24)
        y += mask * (road - y)


def openings(p, y):
    # Measured channel continuations below concrete, rail and foot bridges.
    # Preserve both levels even where a narrow culvert was absent from the DTM.
    x, z = p.x, p.z
    for a, b, width in [
        ((-6243, -5212, 108.45), (-6236, -5245, 107.63), 4.94),
        ((-6049, -5747, 99.59), (-6006, -5802, 99.15), 4.47),
        ((-5875, -5896, 97.81), (-5851, -5911, 97.58), 4.67),
        ((-5832, -5941, 97.38), (-5829, -5982, 96.18), 5.87),
        ((-5829.6, -5970, 96.20), (-5829, -6014.8, 96.02), 6.26),
        ((-5829, -6015, 96.02), (-5826, -6054, 95.25), 5.15),
        ((-5778, -6133, 93.91), (-5710, -6137, 93.68), 5.15),
        ((-5605, -6339, 92.64), (-5595, -6390, 92.40), 5.07),
        ((-5584, -6527, 92.14), (-5581, -6559, 92.02), 4.39),
        ((-5524, -6707, 91.57), (-5485, -6709, 91.12), 4.14),
        ((-5328, -6713, 88.68), (-5287, -6716, 88.39), 4.95),
        ((-4606, -6891, 81.33), (-4575, -6902, 81.10), 5.64),
        ((-5444, -5590, 99.0), (-5445, -5564, 99.17), 2.42),
    ]:
        u, v, h = a
        dx, dz = b[0] - u, b[1] - v
        t = np.clip(((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz), 0, 1)
        d = np.hypot(x - u - t * dx, z - v - t * dz)
        mask = smooth((width + 5.7 - d) / 5.7)
        y += mask * (h + (b[2] - h) * t - y)


def landings(p, y):
    # Bare-earth classification around the short trail landings includes
    # the sloped banks beside their approaches. Restore the measured path
    # centre grades on a narrow bench, leaving the intervening valleys intact.
    for origin, direction, first, last, width in [
        ((-5761.5, -6016.5, 99.98), (-5760.5, -6034.5, 98.93), -2, 27, 1.89),
        ((-5718.5, -6014, 99.91), (-5704, -6013.5, 99.8), -1, 13, 1.84),
        ((-5814.5, -6034, 98.68), (-5804, -6038, 98.26), -1, 13, 1.48),
        ((-5591, -6543, 95.33), (-5602.5, -6553, 94.61), -1, 12, 2.22),
        ((-4764.5, -5377.5, 99.15), (-4790.5, -5386.5, 100.51), -1, 22, 2.07),
        ((-4682.5, -5344, 98.23), (-4669, -5339, 98.8), -1, 12, 2.09),
        ((-6009, -5781, 102.96), (-5995, -5776, 103.25), -1, 16, 6.81),
        ((-4599.25, -6883.9, 85.28), (-4610.4, -6864.0, 86.43), -1, 27, 6.93),
        ((-5434.5, -7736.5, 87.08), (-5422, -7735.5, 86.72), 0, 15, 2.97),
        ((-5446.5, -7737, 87.04), (-5460.5, -7737.5, 87.12), 0, 15, 2.97),
    ]:
        u, v, h = origin
        a, b, k = direction
        length = np.hypot(a - u, b - v)
        i0 = max(0, int((min(u, a) - p.x0 - 25) / 4))
        j0 = max(0, int((min(v, b) - p.z0 - 25) / 4))
        area = np.s_[j0 : j0 + 23, i0 : i0 + 23]
        x, z = p.x[area] - u, p.z[area] - v
        t = (x * (a - u) + z * (b - v)) / length
        d = (x * (b - v) - z * (a - u)) / length
        w = (
            smooth((width + 3.9 - np.abs(d)) / 3.9)
            * smooth((t - first + 4) / 4)
            * smooth((last + 5 - t) / 5)
        )
        y[area] += w * (h + (k - h) * t / length - y[area])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / ".cache/clarkson-relief.json")
    parser.add_argument("--cache", type=Path)
    args = parser.parse_args()
    patch = Patch(-8320, -7904, 10)
    raw = survey(patch, args.cache)
    lake = patch.shore(raw)
    y = patch.grade(raw)
    district["trail"](patch, y, raw, "Waterfront Trail")
    streams(patch, y, raw)
    road_cuts(patch, y)
    station(patch, y)
    openings(patch, y)
    landings(patch, y)
    y[lake] = 74.1
    patch.write(args.output, y)


if __name__ == "__main__":
    main()
