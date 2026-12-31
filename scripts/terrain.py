"""Build the local terrain grid with numpy, scipy, pyproj and rasterio.
Pass a previously cropped GeoTIFF as the only argument for an offline rebuild.
"""

import json
import sys
from pathlib import Path

import numpy as np
from pyproj import Transformer
import rasterio
from scipy.ndimage import gaussian_filter, map_coordinates, median_filter

SOURCE = "https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-mosaic-1m/8_2-mosaic-1m-dtm.tif"
ROOT = Path(__file__).resolve().parent.parent
CITY = json.loads((ROOT / "public/city.json").read_text())
STEP = 16
X0, Z0 = -1088, -1184


def heights(ds):
    # Inverse of the game's local grid rotation. Sample at 2 m spacing first.
    lon, lat = CITY["origin"]
    a = CITY["rotation"]
    c, s = np.cos(a), np.sin(a)
    x, z = np.meshgrid(np.arange(X0, X0 + 2561, 2), np.arange(Z0, Z0 + 2561, 2))
    tx = Transformer.from_crs("EPSG:4326", ds.crs, always_xy=True)
    east, north = tx.transform(lon + (c*x - s*z)/80767, lat + (s*x + c*z)/111100)
    col, row = ~ds.transform * (east, north)
    r0, c0 = np.floor([row.min(), col.min()]).astype(int) - 2
    r1, c1 = np.ceil([row.max(), col.max()]).astype(int) + 2
    # Request just the blocks intersecting City Centre, never the whole COG.
    data = ds.read(1, window=rasterio.windows.Window(c0, r0, c1-c0, r1-r0), masked=True)
    if data.mask.any() or not np.isfinite(data).all():
        raise ValueError("Incomplete DTM coverage")
    y = map_coordinates(data, [row-r0-.5, col-c0-.5], order=1)
    # Remove isolated pits and soften hard construction cuts under streets.
    y = gaussian_filter(y, 5)[::STEP//2, ::STEP//2]
    mid = median_filter(y, size=3)
    return np.clip(y, mid - 0.8, mid + 0.8)


def grades(y):
    # Grade the civic plaza, ponds, platforms and individual foundations.
    # Short transitions outside the pads retain the much lower eastern lots.
    x, z = np.meshgrid(X0 + STEP*np.arange(y.shape[1]), Z0 + STEP*np.arange(y.shape[0]))

    def level(left, bottom, right, top, h, margin=40):
        dx = np.maximum(0, np.maximum(left-x, x-right))
        dz = np.maximum(0, np.maximum(bottom-z, z-top))
        t = np.minimum(1, np.hypot(dx, dz)/margin)
        y[:] = h + (y-h)*t*t*(3-2*t)

    level(-48, 0, 48, 160, 156.3)
    level(448, -272, 496, -224, 150.0, 24)
    level(448, -304, 496, -288, 148.9, 24)
    level(272, 592, 320, 720, 161.3)
    level(912, 0, 992, 48, 142.4, 24)
    level(912, 80, 992, 112, 144, 24)
    level(400, 112, 496, 176, 153.5)
    level(576, 144, 672, 272, 151.3)
    level(-160, 800, -32, 896, 161.7)
    level(0, 448, 64, 560, 158.1)
    level(-48, 608, 64, 704, 159.5)
    level(160, 224, 416, 528, 157.1, 64)
    level(336, 368, 608, 544, 156.9, 64)
    # Keep abrupt retaining walls and excavations from becoming ramps on
    # playable streets. Limit only the steepest gradients in the built area.
    town = (x < 1024) & (z < 910)
    # Preserve clearance along the underpasses at Rathburn and the 403.
    level(912, 720, 992, 752, 153.45, 40)
    level(944, 1024, 1008, 1072, 158.65, 32)
    level(-320, 928, -240, 1008, 162.8, 40)
    for _ in range(6):
        smooth = gaussian_filter(y, 0.85)
        steep = np.maximum(*[np.abs(d) for d in np.gradient(y)]) / STEP
        y[:] = np.where(town & (steep > .065), smooth, y)
    return y


if __name__ == "__main__":
    src = sys.argv[1] if len(sys.argv) > 1 else "/vsicurl/" + SOURCE
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MULTIRANGE="SERIAL"):
        with rasterio.open(src) as ds:
            y = grades(heights(ds))
    # Centimetres relative to 150 m. Delta encode each row for a small static bundle.
    cm = np.rint(100*(y-150)).astype(int)
    rows = np.diff(cm, axis=1, prepend=0)
    grid = dict(x=X0, z=Z0, step=STEP, rows=rows.tolist())
    (ROOT / "src/relief.json").write_text(json.dumps(grid, separators=(",", ":")) + "\n")
    print(f"{y.shape} samples, {y.min():.1f} to {y.max():.1f} metres")
