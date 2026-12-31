"""Rebuild src/core-relief.json from the 1 m NRCan bare-earth mosaic.

Uses the dependencies of terrain.py. A local, projected GeoTIFF crop can be
passed instead of reading the required COG blocks from the public archive.
"""

import argparse
import json

import numpy as np
import rasterio
from pyproj import Transformer
from rasterio.features import rasterize
from scipy.ndimage import (
    distance_transform_edt,
    gaussian_filter,
    map_coordinates,
    median_filter,
)
from terrain import CITY, ROOT, SOURCE

START, END, STEP = -416, 1248, 4
AXIS = np.arange(START, END + 1, STEP)
X, Z = np.meshgrid(AXIS, AXIS)
PAD = 32
SHAPE = (END - START + 1 + 2 * PAD,) * 2


def sample(ds):
    """Sample once per metre on the rotated street grid, with a filter margin."""
    lon, lat = CITY["origin"]
    c, s = np.cos(CITY["rotation"]), np.sin(CITY["rotation"])
    axis = np.arange(START - PAD, END + PAD + 1)
    x, z = np.meshgrid(axis, axis)
    tx = Transformer.from_crs("EPSG:4326", ds.crs, always_xy=True)
    east, north = tx.transform(lon + (c * x - s * z) / 80767, lat + (s * x + c * z) / 111100)
    col, row = ~ds.transform * (east, north)
    r0, c0 = np.floor([row.min(), col.min()]).astype(int) - 2
    r1, c1 = np.ceil([row.max(), col.max()]).astype(int) + 2
    window = rasterio.windows.Window(c0, r0, c1 - c0, r1 - r0)
    if c0 < 0 or r0 < 0 or c1 > ds.width or r1 > ds.height:
        raise ValueError("DTM crop does not cover City Centre")
    data = ds.read(1, window=window, masked=True)
    if data.mask.any() or not np.isfinite(data).all():
        raise ValueError("Incomplete DTM coverage")
    return map_coordinates(data, [row - r0 - 0.5, col - c0 - 0.5], order=1)


def smoothstep(x):
    t = np.clip(x, 0, 1)
    return t * t * (3 - 2 * t)


def sites(y):
    # The acquisition predates the completed blocks near Confederation. An
    # angular 9 m excavation now cuts across the mapped garage access lanes.
    # Interpolate from its measured southern and northern rims.
    pit = smoothstep((-X - 318) / 18) * smoothstep((Z - 755) / 18) * smoothstep((871 - Z) / 18)
    y += pit * np.maximum(0, 161.4 + 0.012 * (Z - 758) - y)

    # Sheridan B was under construction in the scan. Fit only the occupied
    # footprint and door aprons to its modelled ground floor. Retain the
    # incline along Scholars' Green and the climb north to Rathburn.
    for b in CITY["buildings"]:
        if b["id"] not in (373162248, 1101354906):
            continue
        poly = {"type": "Polygon", "coordinates": [b["p"]]}
        mask = rasterize(
            [(poly, 1)],
            out_shape=X.shape,
            all_touched=True,
            transform=rasterio.Affine(STEP, 0, START - 2, 0, STEP, START - 2),
        )
        mix = smoothstep(1 - distance_transform_edt(1 - mask) * STEP / 12)
        floor = 159.25 if b["id"] == 373162248 else 159.65
        y += mix * (np.clip(y, floor - 0.27, floor + 0.27) - y)


def road_edges():
    """Distance in metres to actual carriageway edges, negative inside."""

    def extent(a, b, radius):
        return slice(*np.searchsorted(AXIS, [min(a, b) - radius - 14, max(a, b) + radius + 14]))

    major = np.full(X.shape, 100.0, dtype=np.float32)
    minor = major.copy()
    for road in CITY["roads"]:
        if road["kind"] in {"steps", "pedestrian", "footway", "path", "cycleway", "track"}:
            continue
        out = minor if road["kind"] == "service" else major
        radius = road["width"] / 2
        for (x, z), (u, v) in zip(road["p"], road["p"][1:]):
            dx, dz = u - x, v - z
            length2 = dx * dx + dz * dz
            if length2 < 0.01:
                continue
            window = extent(z, v, radius), extent(x, u, radius)
            a, b = X[window] - x, Z[window] - z
            t = np.clip((a * dx + b * dz) / length2, 0, 1)
            out[window] = np.minimum(out[window], np.hypot(a - dx * t, b - dz * t) - radius)
    return major, minor


def crossings(y):
    # The two Rathburn carriageways run in a cut, skewed under Hurontario.
    # Interpolate the centreline from the DTM between bridge returns. The
    # deck itself is a separate mesh, so do not average it into the road.
    cross = Z - 735 + 0.20 * (X - 949)
    window = smoothstep((74 - np.abs(X - 949)) / 27) * smoothstep((35 - np.abs(cross)) / 17)
    road = np.interp(
        X,
        [870, 900, 924, 936, 949, 972, 996, 1020, 1056],
        [154.4, 153.2, 152.4, 152.25, 152.22, 152.25, 152.6, 153.3, 153.9],
    )
    y += window * (road + 0.009 * cross - y)

    # The ramp curls over the culvert where Cooksville Creek emerges. Its
    # driving surface follows the two approach grades above the channel.
    radius = np.hypot(X - 1003, Z - 636)
    ramp = (
        smoothstep((17 - np.abs(radius - 51)) / 10)
        * smoothstep((X - 978) / 20)
        * smoothstep((649 - Z) / 22)
    )
    y += ramp * (152.5 + 0.006 * (Z - 593) - y)

    # Keep the measured terminal platform above the adjacent lower access
    # lane. There is a retaining edge, not a ramp, between the two routes.
    terrace = (
        smoothstep((30 - np.abs(X - 295)) / 7) * smoothstep((Z - 591) / 8) * smoothstep((726 - Z) / 19)
    )
    platform = 161.88 - 0.46 * smoothstep((Z - 625) / 76) - 0.30 * ((X - 295) / 19) ** 2
    y += terrace * np.maximum(0, platform - y)


def roadway(y):
    major, minor = road_edges()
    # Wider streets get a longer vertical transition than service driveways.
    # Preserve the cut / fill outside the verge instead of grading entire blocks.
    main = smoothstep((9 - major) / 6)
    drive = smoothstep((7 - minor) / 5)
    near = np.maximum(main, drive)
    street = gaussian_filter(median_filter(y, 3), 1.3)
    y += near * (street - y) * (0.55 + 0.45 * main)
    limit = (0.34 - 0.23 * near - 0.04 * main) * STEP
    # Alternating adjacent pairs redistribute only excess rise. The symmetric
    # update avoids shifting a whole hill up or down to remove a single spike.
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


def water(y, raw):
    # Level only cells touched by still water. Use measured water returns,
    # including the raised civic pool and Kariya Park's two different levels.
    levels = {1630216: 158.1, 47161380: 150.0, 47161381: 148.1, 1168430886: 157.87}
    for feature in CITY["surfaces"]:
        key = feature["id"]
        if key not in levels and key not in (380513, 380536):
            continue
        poly = {"type": "Polygon", "coordinates": [feature["p"]]}
        cells = rasterize(
            [(poly, 1)],
            out_shape=(len(AXIS) - 1,) * 2,
            all_touched=True,
            transform=rasterio.Affine(STEP, 0, START, 0, STEP, START),
        )
        if key in levels:
            for j in (0, 1):
                for i in (0, 1):
                    y[j : len(AXIS) - 1 + j, i : len(AXIS) - 1 + i][cells.astype(bool)] = levels[key]
            continue

        # Cooksville Creek descends to the south. The banks contaminate the
        # narrow channel in coarse grids. Estimate its longitudinal profile
        # from the low quartile of original in-channel returns every four metres.
        mask = rasterize(
            [(poly, 1)],
            out_shape=SHAPE,
            transform=rasterio.Affine(1, 0, START - PAD - 0.5, 0, 1, START - PAD - 0.5),
        ).astype(bool)
        rows, levels_m = [], []
        for j in np.flatnonzero(cells.any(axis=1)):
            centre = PAD + j * STEP + STEP // 2
            strip = slice(centre - 5, centre + 6)
            values = raw[strip][mask[strip]]
            if len(values):
                rows.append(j)
                levels_m.append(np.percentile(values, 25))
        # Flow toward lower z. Stop stray low points from forming uphill steps.
        profile = np.maximum.accumulate(gaussian_filter(levels_m, 1.3))
        for j, level in zip(rows, profile, strict=True):
            ix = np.flatnonzero(cells[j])
            y[j : j + 2, np.unique(np.r_[ix, ix + 1])] = level

    # The DTM returns the Robert Speck bridge deck over the gap between the
    # two creek polygons. Interpolate the bed from below each abutment.
    bank = smoothstep((16 - np.abs(X - 1070)) / 9) * smoothstep((24 - np.abs(Z - 350)) / 8)
    y -= bank * np.maximum(0, y - (140.3 + 0.03 * (Z - 350)))


def build(raw):
    # Reject isolated lidar pits before downsampling. Sigma is 1.45 m versus
    # the outer grid's 10 m. Buildings use separate level foundations at render time.
    ground = gaussian_filter(median_filter(raw, 3), 1.45)[PAD:-PAD:STEP, PAD:-PAD:STEP].copy()
    sites(ground)
    y = roadway(ground)
    water(y, raw)
    crossings(y)
    return y


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("crop", nargs="?", help="Local 1 m GeoTIFF for offline rebuilds")
    args = parser.parse_args()
    with (
        rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MULTIRANGE="SERIAL"),
        rasterio.open(args.crop or "/vsicurl/" + SOURCE) as ds,
    ):
        if ds.res != (1, 1):
            raise ValueError("Expected 1 m terrain input")
        y = build(sample(ds))
    if not np.isfinite(y).all() or y.min() < 110 or y.max() > 180:
        raise ValueError("Unexpected City Centre elevation range")
    cm = np.rint((y - 150) * 100).astype(int)
    rows = np.diff(cm, axis=1, prepend=0)
    grid = {"x": START, "z": START, "step": STEP, "rows": rows.tolist()}
    (ROOT / "src/core-relief.json").write_text(json.dumps(grid, separators=(",", ":")) + "\n")
    print(f"{y.shape} samples, {y.min():.1f} to {y.max():.1f} metres")


if __name__ == "__main__":
    main()
