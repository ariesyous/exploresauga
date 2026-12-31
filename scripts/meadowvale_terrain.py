"""Build the 4 m Meadowvale patch with its lake surfaces and trail underpasses.

    python scripts/meadowvale_terrain.py --output public/terrain/meadowvale.json

Use the dependencies of terrain.py. --cache .cache/meadowvale-dtm.npy
saves or reuses the 1 m bare-earth survey. Heights are in metres.
"""

import argparse
import json
from pathlib import Path

import numpy as np
from port_terrain import Patch, district, smooth, survey
from rasterio import Affine
from rasterio.features import rasterize
from scipy.ndimage import gaussian_filter, minimum_filter
from scipy.sparse import csr_matrix
from scipy.sparse.linalg import lsqr
from terrain import ROOT

DATA = json.loads((ROOT / "src/meadowvale-survey.json").read_text())


def trail_profile(patch, y, name, extent, level):
    """Reduce abrupt grade changes on narrow turns and shoreline paths.

    The waterfront path can be closer to the bank than a full grid cell.
    Fit only the dry vertices touched by the path, using the same triangle
    split as the client, and leave the actual lake elevation unchanged.
    """
    left, right, south, north = extent
    lengths, vertices, weights = [], [], []
    n = y.shape[1]
    for r in patch.objects("roads"):
        if r["name"] != name or r.get("layer"):
            continue
        for p, q in zip(r["p"], r["p"][1:]):
            d = np.linalg.norm(np.subtract(q, p))
            x, z = np.linspace(p, q, 1 + int(np.ceil(d * 2))).T
            keep = (x >= left) & (x <= right) & (z >= south) & (z <= north)
            x, z = x[keep], z[keep]
            if len(x) < 2:
                continue
            u, v = (x - patch.x0) / 4, (z - patch.z0) / 4
            i, j = u.astype(int), v.astype(int)
            a, b = u - i, v - j
            k = i + j * n
            upper = a + b > 1
            vertices.append(np.column_stack((k + upper * (n + 1), k + 1, k + n)))
            weights.append(
                np.column_stack((np.abs(1 - a - b), np.where(upper, 1 - b, a), np.where(upper, 1 - a, b)))
            )
            lengths.append(np.append(np.hypot(np.diff(x), np.diff(z)), 0))
    if not lengths:
        return
    # Each row samples one path point. Consecutive rows on the same
    # segment give the terrain slope in the direction of travel.
    nodes, indices = np.unique(np.vstack(vertices), return_inverse=True)
    step = np.concatenate(lengths)
    samples = csr_matrix(
        (np.vstack(weights).ravel(), (np.repeat(np.arange(len(step)), 3), indices.ravel()))
    )
    i = np.flatnonzero(step > 0)
    slope = (samples[i + 1] - samples[i]).multiply((1 / step[i])[:, None]).tocsr()
    heights = y.ravel()[nodes]
    dry = heights > level + 0.001
    grade = slope @ heights
    adjustment = lsqr(slope[:, dry], np.clip(grade, -0.04, 0.04) - grade, damp=0.045, iter_lim=160)[0]
    y.ravel()[nodes[dry]] = np.maximum(level, heights[dry] + adjustment)


def lake_grade(patch, y, raw):
    # Independent horizontal water meshes can meet a sloping shore mid-cell.
    # Pin only grid vertices inside the lake to the median observed level.
    for ids, h in [({32937513, 1111632017, 145812952}, None), ({32844332}, 190.91), ({52875867}, 181.32)]:
        shapes = [
            ({"type": "Polygon", "coordinates": [s["p"], *s.get("holes", [])]}, 1)
            for s in patch.objects("surfaces")
            if s["id"] in ids and s["kind"] == "water"
        ]
        if h is None:
            wet = patch.water_mask(shapes)
            bed = gaussian_filter(minimum_filter(raw, 7), 2)[32:-32:4, 32:-32:4]
            y[wet] = bed[wet]
        else:
            wet = rasterize(
                shapes, out_shape=y.shape, transform=Affine(4, 0, patch.x0 - 2, 0, 4, patch.z0 - 2)
            ).astype(bool)
            y[wet] = h
    trail_profile(patch, y, "Lake Aquitaine Trail", (-6170, -5710, 6552, 6942), 190.91)
    trail_profile(patch, y, "Lake Wabukayne Trail", (-6020, -5550, 5200, 5480), 181.32)
    # On the outlet, the path turns immediately after the eastern landing.
    # Use its surveyed elevation rather than following the nearby spillway.
    east = smooth((15 - np.hypot(patch.x + 5782, patch.z - 6917)) / 6) * smooth((patch.x + 5792) / 6)
    y += east * (192.53 - y)


def path_grade(patch, y):
    x, z = patch.x, patch.z

    def axis(a, b):
        dx, dz = b[0] - a[0], b[1] - a[1]
        n = np.hypot(dx, dz)
        u, v = x - (a[0] + b[0]) / 2, z - (a[1] + b[1]) / 2
        along = (u * dx + v * dz) / n
        across = (u * dz - v * dx) / n
        # Make the cross-road axis run east or north as appropriate.
        if (dz if abs(dz) > abs(dx) else -dx) < 0:
            across = -across
        return along, across, n / 2

    # For mapped tunnels, sample the continuation of the low trail at the
    # two portals. The road passing above it has an independent deck.
    for _, a, b, low, high, grade in DATA["tunnels"]:
        t, u, half = axis(a, b)
        street = smooth((half + 9 - np.abs(t)) / 8) * smooth((35 - np.abs(u)) / 19)
        y += street * (high + grade * u - y)
        tunnel = smooth((9 - np.abs(u)) / 5.3) * smooth((half + 19 - np.abs(t)) / 14)
        y += tunnel * (low - y)

    for _, a, b, width, high, slope, low, grade in DATA["trails"]:
        t, u, half = axis(a, b)
        if half < 10:
            # Short footbridges over the inlet, spillway and east creek.
            water = smooth((half - abs(t)) / 3.5) * smooth((9 - abs(u)) / 5)
            y -= water * np.maximum(0, y - low)
            continue
        # Preserve the pavement underneath the four raised trail crossings.
        road = smooth((half - 1 - abs(t)) / 8) * smooth((37 - abs(u)) / 22)
        y += road * (low + grade * u - y)
        distance = abs(t) - half
        approach = smooth((14 - abs(u)) / 6) * smooth((distance + 5) / 7) * smooth((48 - distance) / 32)
        y += approach * (high - 0.47 + slope * t - 0.072 * np.maximum(0, distance) - y)

    # At Winston Churchill the trails turn immediately off each abutment
    # instead of following the straight deck profile onto the embankment.
    for x0, z0, sx, slope in [(-6947, 5091, 1, 0.098), (-6998.5, 5094.5, -1, 0.082)]:
        dx, dz = sx * (x - x0), z - z0
        d = 0.73 * dx + 0.68 * dz
        across = 0.68 * dx - 0.73 * dz
        strip = smooth((14 - abs(across)) / 7) * smooth((dx + 4.5) / 4.5)
        weight = strip * smooth((d + 5) / 5) * smooth((69 - d) / 22)
        y += weight * (195.0 - slope * np.maximum(0, d - 4) - y)


def rail_grade(patch, y):
    x, z = patch.x, patch.z
    # Galt Subdivision. The rails climb through Meadowvale GO at almost 1%.
    rail = np.interp(
        z,
        [6100, 6200, 6300, 6400, 6500, 6700, 7000, 7250, 7300, 7400, 7500, 7700, 7904, 7952, 8000],
        [
            170.8,
            171.88,
            172.76,
            173.82,
            175.01,
            177.23,
            180.39,
            183.26,
            183.8,
            184.96,
            186,
            187.97,
            189.97,
            190.48,
            191.15,
        ],
    )
    track = x + 5000 + 0.36 * (z - 7300.5)
    weight = smooth((14 - np.abs(track)) / 6) * smooth((8032 - z) / 32) * smooth((z - 6100) / 20)
    y += weight * (rail - y)
    # Derry passes under the railway in a shallow cutting. Leave both
    # abutments at rail elevation and both directions of travel beneath.
    low = np.interp(
        x,
        [-5286, -5265, -5246, -5226, -5206, -5186, -5166],
        [185.41, 184.5, 183.82, 183.52, 183.46, 183.78, 184.29],
    )
    street = z - 7927.25 - 0.031 * (x + 5225.75)
    grade = smooth((21 - np.abs(street)) / 6) * smooth((64 - np.abs(x + 5226)) / 25)
    y += grade * (low - y)


def roads(patch, y):
    x, z = patch.x, patch.z
    # The DTM erroneously joins the four freeway decks at Derry. Continue
    # the two carriageways' measured vertical profile beneath the interchange.
    centre = np.interp(
        x,
        [-4894, -4821, -4790, -4760, -4754, -4678, -4655, -4637, -4603, -4560],
        [7938, 7940, 7946, 7954, 7956, 7980, 7989, 7996, 8009, 8020],
    )
    elevation = np.interp(
        x,
        [-4894, -4840, -4805, -4760, -4740, -4710, -4690, -4655, -4603, -4560],
        [185.75, 183.7, 182.2, 180.7, 180.23, 179.81, 179.68, 179.73, 180.0, 180.5],
    )
    road = smooth((24 - np.abs(z - centre)) / 7) * smooth((148 - np.abs(x + 4726)) / 43)
    y += road * (elevation - y)
    # Argentia spans a narrow branch of Mullet Creek.
    u, v = x + 4659, z - 6888.5
    creek = smooth((10 - abs(0.526 * u - 0.85 * v)) / 6) * smooth((23 - abs(0.85 * u + 0.526 * v)) / 7)
    y -= creek * np.maximum(y - 169.92, 0)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / ".cache/meadowvale-relief.json")
    parser.add_argument("--cache", type=Path)
    args = parser.parse_args()
    patch = Patch(-7904, 4992, 8)
    raw = survey(patch, args.cache)
    y = patch.grade(raw)
    for name in ["Lake Aquitaine Trail", "Lake Wabukayne Trail", "Millgrove Trail"]:
        district["trail"](patch, y, raw, name)
    path_grade(patch, y)
    lake_grade(patch, y, raw)
    rail_grade(patch, y)
    roads(patch, y)
    patch.write(args.output, y)


if __name__ == "__main__":
    main()
