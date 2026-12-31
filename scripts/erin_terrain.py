"""Build the 4 m Erin Mills grade and Highway 403 cuts.

    python scripts/erin_terrain.py --output public/terrain/erin.json

Uses the dependencies of terrain.py. --cache .cache/erin-dtm.npy saves or
reuses the projected HRDEM bare-earth grid. Positions in erin-survey.json
are local x, z, elevation in metres. The deck profiles use the surface model
of the same acquisition. Ground and flyovers are sampled independently.
"""

import argparse
import json
from pathlib import Path

import numpy as np
from rasterio import Affine
from rasterio.features import rasterize
from scipy.ndimage import gaussian_filter, minimum_filter

from port_terrain import Patch, district, smooth, survey

ROOT = district["ROOT"]
SURVEY = json.loads((ROOT / "src/erin-survey.json").read_text())


def valley(p, y, raw):
    # Creek channels continue downhill through several water polygons.
    # Only impoundments with a measured horizontal surface share one level.
    bodies = [s for s in p.objects("surfaces") if s["kind"] == "water"]
    stream_ids = {87686796, 87686801, 87686806, 145476837, 145476855}

    def shapes(ids):
        return [
            ({"type": "Polygon", "coordinates": [s["p"], *s.get("holes", [])]}, 1)
            for s in bodies if s["id"] in ids
        ]

    mask = p.water_mask(shapes(stream_ids))
    bed = gaussian_filter(minimum_filter(raw, 7), 2)[32:-32:4, 32:-32:4]
    y[mask] = np.minimum(y[mask], bed[mask])
    for ident, level in SURVEY["ponds"]:
        wet = rasterize(shapes({ident}), out_shape=y.shape, transform=Affine(4, 0, p.x0 - 2, 0, 4, p.z0 - 2))
        y[wet > 0] = level


def highway(p, y):
    x, z = p.x, p.z

    def east(path, half_width, feather, end):
        u, v, h = np.array(path).T
        offset = np.abs(z - np.interp(x, u, v))
        across = smooth((half_width + feather - offset) / feather)
        along = smooth(np.minimum(x - u[0], u[-1] - x) / end)
        y[:] += along * across * (np.interp(x, u, h) - y)

    # Carry both directions of the 403 beneath the three north-south roads.
    # Preserve the independently measured grades on the two carriageways.
    for cx, cz, base, slope, turn, width in [
        (-7292, 824, 172.60, -0.0058, 0.006, 22.5),
        (-6444, 830, 167.29, -0.0068, 0.002, 26.5),
        (-5703, 825, 161.72, -0.007, -0.066, 23),
    ]:
        u, v = x - cx, z - cz - turn * (x - cx)
        mask = smooth((125 - abs(u)) / 56) * smooth((width + 10 - abs(v)) / 10)
        target = base + slope * u + np.clip(v, -15, 15) * (0.012 if cx == -5703 else 0.003)
        y += mask * (target - y)

    # Winston Churchill station buses descend below both the loop ramp
    # and the main bridge. LiDAR interpolates over a short gap in the cut.
    east([
        (-7430, 898, 173.91), (-7395, 898.4, 172.68), (-7360, 899.2, 171.75),
        (-7325, 899.8, 171.42), (-7300, 900.3, 171.46), (-7280, 900.7, 171.82),
        (-7260, 901, 172.40), (-7230, 901, 173.63), (-7200, 899.8, 175.18),
        (-7184, 898.6, 176.07), (-7164, 896.1, 177.06), (-7140, 893, 178.08),
    ], 5.6, 8.5, 20)
    # The Transitway rises above the 403 entrance and exit ramps to the
    # east, then drops back into the cut under Glen Erin Drive.
    east([(-7215, 881, 175.6), (-7173, 878, 173.4), (-7140, 878, 172.05),
          (-7130, 891.7, 171.71), (-7114, 932.5, 171.1)], 7, 6, 45)
    east([(-7077, 927, 169.7), (-7040, 898, 169.85),
          (-7000, 876, 170.27), (-6934, 862.6, 170.58)], 9.4, 8.4, 26)
    east([(-6506, 901.4, 167.45), (-6444, 903.1, 167.06),
          (-6384, 904.3, 166.69)], 6.7, 9, 22)
    # The elevated westbound loop nearly touches the freeway in plan.
    # Keep the bank rising beside the shoulder instead of merging the two.
    east([(-7465, 862.1, 174.54), (-7420, 863, 176.37),
          (-7404, 864.6, 177.03), (-7389, 868, 177.62),
          (-7377.5, 872, 177.81), (-7364, 878, 178.02),
          (-7352.5,884.5,178.17), (-7347,889,178.2)], 4.8, 5.6, 18)
    east([(-6965, 887.9, 171.9),(-6943,888.5,172.13),(-6914,889.3,172.66),
          (-6900,889.7,172.9),(-6870,890.5,172.53),(-6840,891.3,171.97)], 6, 4.5, 21)
    # End each raised route on the grade of its approach. The median
    # between the Erin Mills Parkway carriageways stays open over the 403.
    for name, width, ramp, points in SURVEY["decks"]:
        for (a, b, h0), (c, d, h1) in [(points[0], points[1]), (points[-1], points[-2])]:
            dx, dz = c - a, d - b
            n = np.hypot(dx, dz)
            u = ((x - a) * dx + (z - b) * dz) / n
            v = ((x - a) * dz - (z - b) * dx) / n
            distance = 24 if name != "Highway 403 westbound ramp" else 14
            mask = smooth((distance - abs(u - 2)) / (distance * 0.55))
            mask *= smooth((width / 2 + 5 - abs(v)) / 6)
            # Do not extend the steep descent beyond its surveyed toe.
            if name == 'Mississauga Transitway' and a > -7000:
                mask *= smooth((u + 6) / 8)
            y += mask * (h0 + (h1 - h0) * u / n - y)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / ".cache/erin-relief.json")
    parser.add_argument("--cache", type=Path)
    args = parser.parse_args()
    patch = Patch(-8320, 416, 7)
    raw = survey(patch, args.cache)
    y = patch.grade(raw)
    for name in ("Sawmill Valley Creek Trail", "Crawford Walk Trail", "Glen Erin Trail", "Erin Centre Trail"):
        district["trail"](patch, y, raw, name)
    valley(patch, y, raw)
    highway(patch, y)
    patch.write(args.output, y)


if __name__ == "__main__":
    main()
