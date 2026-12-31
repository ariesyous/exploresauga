"""Build 4 m Malton terrain, including the Weston line and its road cuts.

    python scripts/malton_terrain.py --output public/terrain/malton.json

The --cache option can reuse a projected, padded one-metre NRCan DTM.
"""

import argparse
import json
from pathlib import Path

import numpy as np
from port_terrain import Patch, district, smooth, survey

ROOT = district["ROOT"]
DATA = json.loads((ROOT / "src/malton-survey.json").read_text())


def weston(p, y):
    # u and v are the local axes of the ticket hall. The survey is in
    # the adjoining street tiles' shared coordinates, at one metre spacing.
    x, z = p.x - 10062.8, p.z - 8283.4
    u, v = 0.736515 * x + 0.676414 * z, 0.736515 * z - 0.676414 * x
    chainage, heights = np.array(DATA["rail"]).T
    rail = np.interp(p.z, chainage, heights)
    limits = smooth(np.minimum(p.z - 7976, 9024 - p.z) / 24)
    offset = np.abs(u + 32.8)
    track = smooth((18.5 - offset) / 9)
    platform = smooth((22 - np.abs(u + 29.5)) / 9) * smooth(
        np.minimum(v + 178, 222 - v) / 14
    )
    bed = limits * np.maximum(track, platform)
    y += bed * (rail - y)
    # The DTM alternates between ballast, piers and asphalt. Preserve the
    # lower street through the skewed opening, including both sidewalks.
    for name, skew, start, end, h in DATA["underpasses"]:
        t = v - (u + 31) * skew
        edge = np.minimum(t - start, end - t)
        curb = smooth((edge + 10) / 8)
        crossing = smooth((55 - offset) / 30)
        floor = h + (u + 31) * (-0.004 if name == "Airport Road" else -0.002)
        y += curb * crossing * (floor - y)


def cutting(p, y, a, b, shoulder, transition, force):
    """Fit the lower level beneath a deck without flattening its approaches."""
    x0, z0, h0 = a
    x1, z1, h1 = b
    u, v = x1 - x0, z1 - z0
    length = np.hypot(u, v)
    u, v = u / length, v / length
    # Keep each cut local even though the surrounding raster is 4.6 km wide.
    pad = shoulder + transition + 16
    cols = np.searchsorted(p.u, [min(x0, x1) - pad, max(x0, x1) + pad])
    rows = np.searchsorted(p.v, [min(z0, z1) - pad, max(z0, z1) + pad])
    local = (slice(*rows), slice(*cols))
    x, z = p.x[local] - x0, p.z[local] - z0
    y = y[local]
    t, normal = x * u + z * v, x * v - z * u
    side = smooth((shoulder + transition - np.abs(normal)) / transition)
    end = smooth((np.minimum(t, length - t) + 14) / 14)
    h = h0 + (h1 - h0) * np.clip(t / length, 0, 1)
    y += side * end * (h - y if force else np.minimum(h - y, 0))


def underpasses(p, y):
    for a, b, width, edge, force in [
        # The two Torbram subways, the railway beneath Airport Road and
        # the Finch Avenue cutting. Use observed floors at either portal.
        ((8505, 9898, 166.75), (8510, 9957, 167.12), 8.1, 6, True),
        ((8556, 10515, 171.71), (8561, 10578, 172.05), 10.9, 6, True),
        ((9864, 10590, 176.14), (9929, 10594, 175.9), 11, 5, True),
        ((12706, 10665, 164.28), (12707, 10734, 164.17), 11, 6, True),
        # The Weston line and Club House Drive are both under Highway 427.
        ((11388, 6790, 164.52), (11490, 6679, 164.43), 12, 7, True),
        ((11490, 6984, 164.02), (11599, 6933, 165.84), 6, 9, True),
        # Water lost when the DTM interpolates between Derry carriageways.
        ((10770, 8466, 159.73), (10753, 8514, 159.97), 2.8, 4, False),
        ((10921, 8473, 159.46), (10920, 8516, 159.75), 3, 4.5, False),
        ((11100, 8635, 159.49), (11154, 8630, 159.26), 2, 3.5, False),
    ]:
        cutting(p, y, a, b, width, edge, force)


def goreway(p, y):
    # The 1 m survey predates the 2025 Goreway Drive overpass. The
    # environmental study requires 7.01 m over the tracks and specifies
    # a maximum 5 percent grade. Estimate the thickness and bank slopes.
    x, z = p.x - 11284.7, p.z - 10656.25
    t = np.abs(0.08281 * x + 0.99656 * z)
    side = np.abs(0.99656 * x - 0.08281 * z)
    drop = 0.044 * np.maximum(t - 39, 0)
    h = 180.19 - drop
    taper = smooth((36 - side) / 18) * smooth((309 - t) / 29)
    fill = smooth((t - 25) / 24)
    # Keep all three freight tracks level in the opening.
    grade = 171.95 + fill * (np.maximum(h, y) - 171.95)
    y += taper * (grade - y)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output", type=Path, default=ROOT / ".cache/malton-relief.json"
    )
    parser.add_argument("--cache", type=Path)
    args = parser.parse_args()
    patch = Patch(8320, 6656, 11)
    raw = survey(patch, args.cache)
    y = patch.grade(raw)
    weston(patch, y)
    underpasses(patch, y)
    goreway(patch, y)
    patch.write(args.output, y)


if __name__ == "__main__":
    main()
