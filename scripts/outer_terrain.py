"""Build public/districts/relief.json after the district index has been generated.

Requires the same numpy, scipy, pyproj and rasterio packages as terrain.py.
The default input is the 16 m overview of NRCan's 1 m bare-earth mosaic.
For offline use, pass a local 16 m GeoTIFF covering the whole grid instead.
"""

import argparse
import json

import numpy as np
import rasterio
from pyproj import Transformer
from rasterio.features import rasterize
from scipy.ndimage import gaussian_filter, label, map_coordinates
from terrain import CITY, ROOT, SOURCE

OUT = ROOT / "public/districts"
ORIGIN, STEP, SIZE = -12288, 48, 577
LAKE = 74.1  # m. Local open-water returns are mostly 74.0–74.1 m.


def sample(ds):
    # Use the very same game coordinates as City Centre. A district node lands
    # on every third 16 m grid point, including for negative coordinates.
    lon, lat = CITY["origin"]
    c, s = np.cos(CITY["rotation"]), np.sin(CITY["rotation"])
    axis = ORIGIN + STEP * np.arange(SIZE)
    x, z = np.meshgrid(axis, axis)
    tx = Transformer.from_crs("EPSG:4326", ds.crs, always_xy=True)
    east, north = tx.transform(lon + (c * x - s * z) / 80767, lat + (s * x + c * z) / 111100)
    col, row = ~ds.transform * (east, north)
    r0, c0 = np.floor([row.min(), col.min()]).astype(int) - 4
    r1, c1 = np.ceil([row.max(), col.max()]).astype(int) + 4
    if min(r0, c0) < 0 or r1 > ds.height or c1 > ds.width:
        raise ValueError("The local GeoTIFF does not cover the city")
    window = rasterio.windows.Window(c0, r0, c1 - c0, r1 - r0)
    data = ds.read(1, window=window, masked=True)
    # The COG stops offshore. Check that no inland holes are being painted over.
    at = [row - r0 - 0.5, col - c0 - 0.5]
    missing = map_coordinates(np.ma.getmaskarray(data), at, order=0)
    if missing.any():
        components, count = label(missing)
        if count != 1 or components[0, 0] != 1 or z[missing].max() > -6000:
            raise ValueError("Unexpected gaps in the land elevations")
    # Overview pixels already average 16×16 returns. The slight additional
    # filter suppresses isolated spikes without erasing Credit River banks.
    source = gaussian_filter(data.filled(LAKE), 0.36)
    y = map_coordinates(source, at, order=1)
    if not np.isfinite(y).all() or y.min() < 60 or y.max() > 300:
        raise ValueError("Unexpected DTM range")
    return y


def shoreline(y, coast):
    # Match the exact Lake Ontario polygon used to draw water. Level all four
    # corners of touched cells so the terrain triangles cannot pierce the lake.
    polygon = {"type": "Polygon", "coordinates": [coast["p"], *coast.get("holes", [])]}
    cells = rasterize(
        [(polygon, 1)],
        out_shape=(SIZE - 1, SIZE - 1),
        all_touched=True,
        transform=rasterio.Affine(STEP, 0, ORIGIN, 0, STEP, ORIGIN),
    ).astype(bool)
    water = np.zeros_like(y, dtype=bool)
    for j in (0, 1):
        for i in (0, 1):
            water[j : j + SIZE - 1, i : i + SIZE - 1] |= cells
    # Some source flights measured a different seasonal water level. Continue
    # the same level beyond the clipped lake polygon in the scenery margin.
    connected, _ = label(y < 75.3)
    if connected[0, 0] == 0 or water.mean() > 0.25 or not water.any():
        raise ValueError("Unexpected Lake Ontario extent")
    water |= connected == connected[0, 0]
    y[water] = LAKE
    return y


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("crop", nargs="?", help="Local 16 m crop for offline use")
    args = parser.parse_args()
    coast = json.loads((OUT / "index.json").read_text())["coast"]

    # GDAL overview_level is zero based. Open the 16 m overview directly
    # instead of reading a 38 km × 38 km window at the native resolution.
    src = args.crop or "/vsicurl/" + SOURCE
    opts = {} if args.crop else {"overview_level": 3}
    with (
        rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MULTIRANGE="SERIAL"),
        rasterio.open(src, **opts) as ds,
    ):
        if ds.res != (16, 16):
            raise ValueError("Expected a 16 m overview")
        y = shoreline(sample(ds), coast)

    cm = np.rint(100 * (y - 150)).astype(int)
    rows = np.diff(cm, axis=1, prepend=0)
    grid = {"x": ORIGIN, "z": ORIGIN, "step": STEP, "rows": rows.tolist()}
    (OUT / "relief.json").write_text(json.dumps(grid, separators=(",", ":")) + "\n")
    print(f"{y.shape} samples, {y.min():.1f} to {y.max():.1f} metres")


if __name__ == "__main__":
    main()
