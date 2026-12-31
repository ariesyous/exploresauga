"""Rattray Marsh, Jack Darling, Lorne Park and the Oakville rail embankment.

    python scripts/rattray_terrain.py --output public/terrain/rattray.json

Use the dependencies of terrain.py. --cache accepts either this 1 m NRCan
DTM crop or the larger municipal tile .cache/municipal/-1_-2-dtm.npy.
Add --canopy src/rattray-canopy.json to resample the park trees. A matching
projected DSM, if available, can be supplied via --dsm to skip that download.
"""

import json
from argparse import ArgumentParser
from pathlib import Path

import numpy as np
import rasterio
from port_terrain import ROOT, Patch, district, smooth, survey
from rasterio.features import rasterize
from scipy.ndimage import gaussian_filter, maximum_filter, minimum_filter
from terrain import SOURCE


def crop(p, data):
    if data.shape == (4225, 4225):
        return data[416 : 416 + p.raw_size, : p.raw_size].copy()
    return data


def canopy(p, raw, dsm, output):
    if dsm:
        surface = crop(p, np.load(dsm))
    else:
        with (
            rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MULTIRANGE="SERIAL"),
            rasterio.open("/vsicurl/" + SOURCE.replace("-dtm.", "-dsm.")) as ds,
        ):
            surface = p.sample(ds)
    if surface.shape != raw.shape:
        raise ValueError("Mismatched district surface and terrain grids")
    # Crown maxima are approximate tree positions. Limit the sample to the
    # wetland and lakeside park, where sparse gaps in the willow canopy open
    # views from the boardwalk over the reeds and across the shingle bar.
    x, z = np.meshgrid(np.arange(-4160, -2899), np.arange(-7660, -6819))
    areas = [
        ({"type": "Polygon", "coordinates": [s["p"], *s.get("holes", [])]}, 1)
        for s in p.objects("surfaces")
        if s["kind"] in {"wood", "park"}
    ]
    park = rasterize(areas, out_shape=x.shape, transform=rasterio.Affine(1, 0, -4160.5, 0, 1, -7660.5))
    region = np.s_[276 : 276 + x.shape[0], 32 : 32 + x.shape[1]]
    heights = np.clip(np.nan_to_num(surface[region] - raw[region]), 0, 37)
    crowns = gaussian_filter(heights, 1.55, truncate=2.3)
    mask = (park > 0) & (z <= np.where(x < -3460, -7190, -6820))
    peaks = (maximum_filter(crowns, 13) == crowns) & mask & (crowns >= 5)
    trees = np.column_stack((x[peaks], z[peaks], np.rint(crowns[peaks]))).astype(int)
    output.write_text(json.dumps(trees.tolist(), separators=(",", ":")) + "\n")
    print(f"{output}: {len(trees)} crown maxima")


def channels(p, y, raw):
    # Match the short reaches in the adjacent Clarkson crop. Sample the
    # channel at its low points instead of averaging in the wooded banks
    # on either side of these narrow OSM stream polygons.
    x, z = p.x, p.z
    water = [
        (s["id"], ({"type": "Polygon", "coordinates": [s["p"], *s.get("holes", [])]}, 1))
        for s in p.objects("surfaces")
        if s["kind"] == "water" and s["id"] != 1206310
    ]
    mask = p.water_mask([shape for _, shape in water])
    bed = gaussian_filter(minimum_filter(raw, 7), 1.9)[32:-32:4, 32:-32:4]
    y[mask] = np.minimum(y[mask], bed[mask])

    def profile(ident, surface):
        m = p.water_mask([shape for key, shape in water if key == ident])
        y[m] = surface[m]

    # Sheridan Creek and Rattray's bar-built lagoon have a small fall
    # towards Lake Ontario. The shingle bar on the seaward side stays dry.
    mouth = np.interp(
        z,
        [-7580, -7545, -7460, -7410, -7375, -7295, -7250, -7190, -7170, -7100, -7068],
        [74.10, 74.23, 74.27, 74.28, 74.46, 74.69, 74.91, 75.21, 75.35, 76.35, 76.66],
    )
    profile(1124573408, mouth)
    profile(1124573407, mouth)
    profile(140254294, mouth)
    profile(392705584, np.interp(x, [-4160, -4115, -4056], [75.66, 75.34, 74.89]))

    # Turtle Creek at the Jack Darling footbridge, also tied to the lake.
    turtle = mask & (x >= -3564) & (x <= -3476) & (z <= -7000)
    y[turtle] = np.interp(
        z[turtle], [-7351, -7330, -7292, -7190, -7115, -7000], [74.10, 74.71, 74.89, 75.19, 75.31, 75.56]
    )


def oakville(p, y):
    # Surveyed centre track. Lorne Park Road crosses at grade, whereas
    # Lornewood Creek passes through a buried culvert near x=-2397.
    x, z = p.x, p.z
    offset = z + 5714.25 - 0.04718 * x
    rail = np.interp(
        x,
        [-4160, -4020, -3830, -3630, -3370, -3224, -3100, -3000, -2780, -2630,
         -2397, -2260, -2080, -1900, -1700, -1490, -1248],
        [94.85, 94.77, 94.61, 94.54, 94.52, 94.42, 93.96, 93.56, 92.56, 91.82,
         90.42, 89.79, 89.02, 88.40, 87.94, 87.52, 87.06],
    )
    y += smooth((15.9 - np.abs(offset)) / 6.4) * (rail - y)


def trail_approaches(p, y):
    # OSM places parts of the boardwalk against the steep face of the
    # wooded knoll. Cut a narrow bench into the bank for the timber stringers.
    # Keep marsh, stream and pond samples below their independent spans.
    data = json.loads((ROOT / "src/rattray-survey.json").read_text())
    for route in data:
        points = np.array(route["points"])
        if points[:, 0].max() <= p.x0:
            continue
        gap = route["width"] / 2 + 4.4
        chain = np.cumsum(np.r_[0, np.hypot(*np.diff(points[:, :2], axis=0).T)])
        for j, ((u, v, h), (a, b, k)) in enumerate(zip(points, points[1:])):
            cols = slice(*np.searchsorted(p.u, [min(u, a) - gap - 5, max(u, a) + gap + 5]))
            rows = slice(*np.searchsorted(p.v, [min(v, b) - gap - 5, max(v, b) + gap + 5]))
            x, z = p.x[rows, cols] - u, p.z[rows, cols] - v
            dx, dz = a - u, b - v
            t = np.clip((x * dx + z * dz) / (dx * dx + dz * dz), 0, 1)
            d = np.hypot(x - t * dx, z - t * dz)
            s = chain[j] + t * (chain[j + 1] - chain[j])
            edge = smooth((gap + 4 - d) / 5.4)
            run = smooth(np.minimum(s, chain[-1] - s) / 7)
            deck = h + t * (k - h) - 0.035 - 0.17 * run
            surface = y[rows, cols]
            surface += edge * np.minimum(0, deck - surface)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / ".cache/rattray-relief.json")
    parser.add_argument("--cache", type=Path)
    parser.add_argument("--canopy", type=Path)
    parser.add_argument("--dsm", type=Path)
    args = parser.parse_args()
    patch = Patch(-4160, -7904, 7)
    raw = crop(patch, survey(patch, args.cache))
    if args.canopy:
        canopy(patch, raw, args.dsm, args.canopy)
    lake = patch.shore(raw)
    y = patch.grade(raw)
    paved = y.copy()
    district["trail"](patch, y, raw, "Waterfront Trail")
    channels(patch, y, raw)
    oakville(patch, y)
    # Road culverts carry the water below the tarmac. Don't pull the
    # carriageway down towards stream polygons terminating in the verge.
    main, access = patch.edges()
    keep = np.maximum(smooth((8 - main) / 6), smooth((6 - access) / 5))
    y += keep * (paved - y)
    trail_approaches(patch, y)
    y[lake] = 74.1
    patch.write(args.output, y)


if __name__ == "__main__":
    main()
