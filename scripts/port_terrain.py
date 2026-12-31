"""Build Port Credit from the 1 m NRCan DTM and OSM district extracts.

    python scripts/port_terrain.py --output public/terrain/port.json

Use the dependencies of terrain.py. The first run can optionally cache the
projected DTM in --cache .cache/port-dtm.npy. Deck heights and approach
profiles were checked against the corresponding 1 m NRCan surface mosaic.
"""

import argparse
import runpy
from pathlib import Path

import numpy as np
import rasterio
from terrain import ROOT, SOURCE

district = runpy.run_path(str(ROOT / "scripts/district-terrain.py"))
Patch, smooth = district["Patch"], district["smooth"]


def survey(patch, cache):
    if cache and cache.is_file():
        return np.load(cache)
    with (
        rasterio.Env(
            GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
            GDAL_HTTP_MULTIRANGE="SERIAL",
            GDAL_HTTP_MAX_RETRY=3,
        ),
        rasterio.open("/vsicurl/" + SOURCE) as ds,
    ):
        if ds.res != (1, 1):
            raise ValueError("Expected a 1 m DTM")
        raw = patch.sample(ds)
    if cache:
        cache.parent.mkdir(exist_ok=True, parents=True)
        np.save(cache, raw)
    return raw


def oakville(patch, y):
    x, z = patch.x, patch.z
    # Centre track and ballast elevations, measured between the rail heads.
    # At the GO platforms avoid averaging with the much lower parking apron.
    dz = z + 5716 - 0.0464 * x
    rail = np.interp(
        x,
        [
            -1248,
            -1000,
            -840,
            -640,
            -555,
            -440,
            -402,
            -318,
            -290,
            -190,
            -100,
            0,
            160,
            300,
            355,
            455,
            490,
            540,
            832,
        ],
        [
            87.06,
            86.44,
            85.85,
            85.34,
            84.96,
            84.51,
            84.41,
            84.41,
            84.4,
            84.64,
            84.81,
            84.84,
            84.95,
            84.83,
            84.85,
            85.05,
            85.11,
            85.11,
            85.07,
        ],
    )
    bench = 10 + 3 * smooth((x + 125) / 80) * smooth((505 - x) / 45)
    y += smooth((bench + 6 - np.abs(dz)) / 6) * (rail - y)
    # Stavebank crosses the tracks at grade. The lower drainage ditches on
    # its two approaches should not pull the road below the railway.
    street = -106.5 - (z + 5693) * 42.5 / 70
    profile = np.interp(
        z,
        [-5772, -5760, -5740, -5732, -5708, -5692, -5676, -5668],
        [82.5, 83.08, 84.29, 84.81, 84.81, 84.12, 82.94, 82.77],
    )
    mask = smooth((11 - np.abs(x - street)) / 5) * smooth((61 - np.abs(z + 5720)) / 16)
    y += mask * (profile - y)

    def opening(distance, width, bank, road, length, blend):
        mask = smooth((width + bank - np.abs(distance)) / bank) * smooth(
            (length + blend - np.abs(dz)) / blend
        )
        y[:] += mask * (road - y)

    # River banks are retained beneath the span. Avoid artificial embankments
    # across the channel left by the survey's interpolation over the bridge.
    opening(x + 360, 29, 10, 74.1 + np.maximum(0, np.abs(x + 360) - 18) * 0.37, 8, 12)
    # Mississauga Road and a separate cycle underpass immediately to its west.
    road_x = np.interp(z, [-5773, -5747, -5731, -5710], [-550, -552.5, -554.5, -558.5])
    road_y = np.interp(
        z,
        [-5773, -5754, -5748, -5739, -5731, -5724, -5710],
        [80.04, 79.56, 79.47, 79.58, 79.81, 80.09, 80.91],
    )
    opening(x - road_x, 5, 3.4, road_y, 17, 16)
    trail_x = np.interp(z, [-5773, -5756.5, -5752, -5732.5, -5719.5], [-550, -566, -568.5, -573, -575])
    trail_y = np.interp(z, [-5773, -5756.5, -5752, -5732.5, -5719.5], [80.04, 80.49, 80.66, 81.13, 81.4])
    opening(x - trail_x, 3.3, 4.1, trail_y, 17, 10)
    # The Hurontario underpass drops almost 7 metres below the railway.
    road_x = np.interp(z, [-5762, -5527.5], [513, 526.5])
    road_y = np.interp(
        z,
        [-5762, -5730, -5720, -5710, -5705, -5685, -5680, -5670, -5660, -5615],
        [80.7, 79.18, 78.78, 78.49, 78.43, 78.41, 78.52, 78.79, 79.19, 81.4],
    )
    opening(x - road_x, 11.5, 5.5, road_y, 38, 26)

    # Eaglewood and its parallel footways cross Mary Fix Creek. Preserve
    # the low, narrow channel beneath the raised deck and the road shoulders.
    offset = x - np.interp(z, [-5575, -5565, -5527, -5505], [501.5, 503, 505.5, 506])
    mask = smooth((7.5 - np.abs(offset)) / 4.8) * smooth((46 - np.abs(z + 5544)) / 16)
    y += mask * (80.65 + 0.004 * (z + 5565) - y)


def harbour(patch, y):
    x, z = patch.x, patch.z
    # Transverse bench across the west approach and lighthouse forecourt.
    # OSM stairs descend from the upper landing to the lower riverside path.
    along = (x + 151) * 0.9991 + (z + 6117.25) * 0.0423
    across = (z + 6117.25) * 0.9991 - (x + 151) * 0.0423
    profile = np.interp(
        np.abs(along), [0, 14, 29.5, 40, 50, 60, 75], [78.79, 78.73, 78.42, 78.1, 77.82, 77.65, 77.56]
    )
    mask = smooth((17 - np.abs(across)) / 6) * smooth((78 - np.abs(along)) / 20)
    y += mask * (profile - y)
    terrace = (
        smooth((x + 228) / 20) * smooth((-176 - x) / 4) * smooth((-6116 - z) / 12) * smooth((z + 6156) / 12)
    )
    y += terrace * (76.2 + 2.22 * smooth((z + 6144) / 4) - y)
    # The east lip of the plaza is cantilevered over its painted wall.
    # Let the mesh descend behind it while the deck continues above.
    y[(x == -180) & (z >= -6140) & (z <= -6128)] = 74.45
    # The glazed library and its projecting pergola share a level apron.
    # Blend into the lower Memorial Park lawn beyond the paved perimeter.
    plaza = smooth((32 - np.abs(x + 65)) / 12) * smooth((32 - np.abs(z + 6064)) / 12)
    y += plaza * (76.75 - y)

    # East bank path passes beneath both bridges. Maintain clearance to
    # both soffits and allow the path to climb gently into Memorial Park.
    east = np.interp(
        z,
        [-6165.5, -6154, -6122, -6110, -6099.5, -6095, -6091.5, -6085, -6080],
        [-115, -116.5, -122.5, -126.5, -131.5, -132, -131.5, -130.5, -128.5],
    )
    riverside = np.interp(
        z, [-6168, -6156, -6136, -6092, -6080, -6072], [74.12, 74.9, 74.1, 74.1, 75.39, 76.36]
    )
    mask = smooth((8 - np.abs(x - east)) / 3) * smooth((z + 6174) / 10) * smooth((-6070 - z) / 12)
    y += mask * (riverside - y)
    # Both ends of the pedestrian bridge meet the Waterfront Trail. Connect
    # the west ramp with the lower forecourt rather than the lighthouse deck.
    for a, b, h, span in [(-200, -6162, 76.05, 8), (-105, -6133.5, 78.21, 6)]:
        y += smooth((span + 6 - np.hypot(x - a, z - b)) / 6) * (h - y)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / ".cache/port-relief.json")
    parser.add_argument("--cache", type=Path)
    args = parser.parse_args()
    patch = Patch(-1248, -7072, 5)
    raw = survey(patch, args.cache)
    lake = patch.shore(raw)
    y = patch.grade(raw)
    district["trail"](patch, y, raw, "Waterfront Trail")
    oakville(patch, y)
    harbour(patch, y)
    # Match all triangles touching Lake Ontario and the Credit River mouth
    # with the citywide water level. This includes the offshore breakwater.
    y[lake] = 74.1
    patch.write(args.output, y)


if __name__ == "__main__":
    main()
