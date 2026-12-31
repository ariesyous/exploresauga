"""Build the 4 m Streetsville and Credit River valley patch.

    python scripts/streetsville_terrain.py --output public/terrain/streetsville.json

Use the Python environment described in terrain.py after municipality.py.
Optional --cache .cache/streetsville-full-dtm.npy saves the projected DTM.
"""

import argparse
from pathlib import Path

import numpy as np
from port_terrain import Patch, district, smooth, survey
from scipy.ndimage import gaussian_filter, minimum_filter
from terrain import ROOT


def valley(patch, y, raw):
    # The Credit River is not a lake. It descends roughly twenty metres from
    # the Britannia crossing to Barbertown. Sample the local channel bottom
    # so the water polygons follow this grade rather than adjacent tree banks.
    waterways = [
        ({"type": "Polygon", "coordinates": [s["p"], *s.get("holes", [])]}, 1)
        for s in patch.objects("surfaces")
        if s["kind"] == "water"
        and s["id"] in {456769, 33194711, 766785527, 332981936, 332981934, 145812890, 145812883, 145812875}
    ]
    wet = patch.water_mask(waterways)
    bed = gaussian_filter(minimum_filter(raw, 7), 2)[32:-32:4, 32:-32:4]
    y[wet] = bed[wet]
    for name in ["Culham Trail", "David Culham Trail"]:
        district["trail"](patch, y, raw, name)


def railway(patch, y):
    x, z = patch.x, patch.z
    # The Galt Subdivision climbs from the Credit River cutting through
    # Streetsville GO. Sample the ballast either side of the raised platforms.
    axis = np.interp(
        z,
        [
            3000,
            3048,
            3320,
            3340,
            3360,
            3380,
            3420,
            3460,
            3520,
            4000,
            4208,
            4255,
            4300,
            4350,
            4397,
            4422,
            4532,
            4859,
            4911,
            4992,
        ],
        [
            -4472,
            -4480.1,
            -4516,
            -4518.1,
            -4519.9,
            -4521.1,
            -4522,
            -4520.6,
            -4516.8,
            -4485.5,
            -4472,
            -4468,
            -4462.5,
            -4453,
            -4442,
            -4436,
            -4406,
            -4317,
            -4303,
            -4283,
        ],
    )
    level = np.interp(
        z,
        [
            3000,
            3048,
            3080,
            3120,
            3200,
            3280,
            3320,
            3360,
            3420,
            3480,
            3520,
            3600,
            3649,
            3680,
            3770,
            3860,
            3945,
            4000,
            4208,
            4300,
            4397,
            4532,
            4859,
            4911,
            4992,
        ],
        [
            153.13,
            152.86,
            152.77,
            152.71,
            152.7,
            152.79,
            152.95,
            153.19,
            153.57,
            153.95,
            154.26,
            155.1,
            155.91,
            156.15,
            157.21,
            158.18,
            159.19,
            159.73,
            162.06,
            163.12,
            164.18,
            164.95,
            166.82,
            167.05,
            167.46,
        ],
    )
    weight = smooth((15 - np.abs(x - axis)) / 6) * smooth((z - 2980) / 20)
    y += weight * (level - y)
    # Britannia Road and the south sidewalk pass underneath four tracks.
    # A low bench carries the footway clear of the approach retaining wall.
    grade = np.interp(
        x,
        [-4380, -4350, -4330, -4310, -4290, -4270, -4240],
        [160.98, 160.49, 159.98, 160.05, 160.37, 161.19, 162.64],
    )
    offset = z - 4886 - 0.006 * (x + 4310)
    grade += 0.16 * smooth((-offset - 10) / 4)
    clearance = smooth((23 - np.abs(offset)) / 5) * smooth((64 - np.abs(x + 4310)) / 22)
    y += clearance * (grade - y)
    # Two independent tracks cross the Credit valley south of the station.
    # Maintain the high abutment on either bank and the DTM below the span.
    axis = 2568.5 - 0.503 * (x + 4000)
    rail = np.interp(
        x,
        [-4200, -4100, -4000, -3987, -3909, -3810, -3740],
        [151.54, 150.91, 150.26, 150.22, 150.29, 150.56, 150.74],
    )
    width = smooth((16 - np.abs(z - axis)) / 10) * smooth((270 - np.abs(x + 3970)) / 64)
    ends = smooth((np.abs(x + 3948.5) - 26) / 10)
    y += width * ends * (rail - y)
    # No bridge at grade on Thomas Street and Tannery Street. Match the
    # tracks to the two paved crossings, without smoothing over their creeks.
    for cx, cz, h, side in [(-4508.4, 3651, 155.91, 0.015), (-4489.1, 3943, 159.19, -0.017)]:
        mask = smooth((37 - np.abs(x - cx)) / 26) * smooth((16 - np.abs(z - cz)) / 8)
        y += mask * (h + side * (x - cx) - y)


def decks(patch, y):
    # Bridge surfaces are rendered independently. Retain the real passage
    # below each, interpolating along the surveyed approaches to the bearings.
    x, z = patch.x, patch.z
    for a, b, c, d, width, deck, slope, water, opening in [
        (-3915.5, 3653, -3887, 3614.5, 8, 150.36, 0.0105, 144.34, 22),
        (-3647.5, 4903, -3521, 4906.5, 14, 158.72, 0.006, 151.37, 27),
        (-4649, 3649, -4622.5, 3649, 12, 153.98, 0, 150.85, 5.1),
        (-4656.5, 3957.5, -4633, 3955.5, 6, 156.64, 0.004, 153.08, 6),
        (-4671, 3204.5, -4654, 3204.5, 3, 151.61, 0.008, 149.62, 4.5),
        (-4083, 3339.5, -4054, 3344.5, 3, 145.72, 0.003, 142.51, 12),
        (-4577, 4592, -4564.5, 4588.5, 2, 158.63, -0.038, 156.68, 3),
        (-3459.5, 2496.5, -3449, 2502.5, 2, 144.48, 0.014, 142.7, 3),
        (-3869.5, 2150, -3836, 2141.5, 3, 136.55, -0.015, 131.97, 12),
    ]:
        dx, dz = c - a, d - b
        length = np.hypot(dx, dz)
        u, v = x - (a + c) / 2, z - (b + d) / 2
        along = (u * dx + v * dz) / length
        across = (u * dz - v * dx) / length
        # Thomas Street's creek is east of the deck midpoint.
        centre = 4.4 if a == -4649 else 0
        channel = smooth((opening + 5 - np.abs(along - centre)) / 5) * smooth(
            (width + 12 - np.abs(across)) / 7
        )
        y -= channel * np.maximum(y - water, 0)
        end = np.abs(along) - length * 0.5
        land = smooth((width + 7 - np.abs(across)) / 6) * smooth((end + 3) / 9) * smooth((30 - end) / 20)
        y += land * (deck + slope * along - y)

    # The west-bank Culham Trail stays on a riverside bench while Britannia
    # Road and Britannia Trail pass overhead. Remove the lidar deck remnant.
    path = np.interp(
        x,
        [-3693, -3680.5, -3652.5, -3637.5, -3608, -3599.5, -3580.5],
        [4891, 4876, 4877.5, 4891, 4915, 4925, 4957.5],
    )
    bench = np.interp(
        x,
        [-3693, -3680.5, -3652.5, -3637.5, -3616, -3608, -3599.5, -3580.5],
        [158.37, 156.55, 154.41, 153.1, 153.04, 153.12, 153, 153.1],
    )
    crossing = smooth((10 - np.abs(z - path)) / 4) * smooth((x + 3693) / 12) * smooth((-3584 - x) / 14)
    y += crossing * (bench - y)

    # On the west approach Britannia Trail follows the *upper* road bench.
    # It separates from the Culham Trail at the crest of the embankment.
    path = 4892 + 0.039 * (x + 3667)
    bench = np.interp(x, [-3720, -3693, -3680, -3660], [159.15, 158.54, 158.38, 158.24])
    upper = smooth((10 - np.abs(z - path)) / 5) * smooth((x + 3720) / 14) * smooth((-3654 - x) / 12)
    y += upper * (bench - y)

    # Main Street turns into Bristol Road West over the river. The DTM
    # samples close to the bridge include a low bank on one side and the
    # ravine wall on the other. Follow the surveyed centreline instead.
    dx, dz = 28.5, -38.5
    length = np.hypot(dx, dz)
    along = ((x + 3901.25) * dx + (z - 3633.75) * dz) / length
    across = ((x + 3901.25) * dz - (z - 3633.75) * dx) / length
    centre = np.interp(
        along,
        [-92, -68, -48, -32, -24, 24, 32, 44, 60, 72, 80, 92, 108],
        [149.1, 149.2, 149.7, 150, 150.11, 150.61, 150.7, 151.3, 152, 152.8, 153.4, 154.2, 155.22],
    )
    ramp = (
        smooth((15 - np.abs(across)) / 7)
        * smooth((np.abs(along) - 23) / 7)
        * smooth((112 - np.abs(along)) / 26)
    )
    y += ramp * (centre - y)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / ".cache/streetsville-relief.json")
    parser.add_argument("--cache", type=Path)
    args = parser.parse_args()
    patch = Patch(-5408, 2080, 7)
    raw = survey(patch, args.cache)
    y = patch.grade(raw)
    valley(patch, y, raw)
    railway(patch, y)
    decks(patch, y)
    patch.write(args.output, y)


if __name__ == "__main__":
    main()
