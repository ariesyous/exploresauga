"""Build the regional grid and a smaller JSON fallback after the district index has been generated.

Requires the same numpy, scipy, pyproj and rasterio packages as terrain.py.
The default input is the 16 m overview of NRCan's 1 m bare-earth mosaic.
For offline use, pass a local 16 m GeoTIFF covering the whole grid instead.
"""

import argparse
import gzip
import json
import struct

import numpy as np
import rasterio
from pyproj import Transformer
from rasterio.features import rasterize
from scipy.ndimage import binary_dilation, gaussian_filter, label, map_coordinates
from scipy.sparse import csr_matrix
from scipy.sparse.linalg import spsolve
from terrain import CITY, ROOT, SOURCE

OUT = ROOT / "public/districts"
ORIGIN, EXTENT = -12288, 27648
LAKE = 74.1  # m. Local open-water returns are mostly 74.0–74.1 m.


def sample(ds, step):
    # Share every edge with the 16 m downtown grid, including negative coordinates.
    lon, lat = CITY["origin"]
    c, s = np.cos(CITY["rotation"]), np.sin(CITY["rotation"])
    axis = ORIGIN + np.arange(0, EXTENT + 1, step)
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


def shoreline(y, coast, step):
    size = len(y)
    # Match the exact Lake Ontario polygon used to draw water. Level all four
    # corners of touched cells so the terrain triangles cannot pierce the lake.
    polygon = {"type": "Polygon", "coordinates": [coast["p"], *coast.get("holes", [])]}
    cells = rasterize(
        [(polygon, 1)],
        out_shape=(size - 1, size - 1),
        all_touched=True,
        transform=rasterio.Affine(step, 0, ORIGIN, 0, step, ORIGIN),
    ).astype(bool)
    water = np.zeros_like(y, dtype=bool)
    for j in (0, 1):
        for i in (0, 1):
            water[j : j + size - 1, i : i + size - 1] |= cells
    # Some source flights measured a different seasonal water level. Continue
    # the same level beyond the clipped lake polygon in the scenery margin.
    connected, _ = label(y < 75.3)
    if connected[0, 0] == 0 or water.mean() > 0.25 or not water.any():
        raise ValueError("Unexpected Lake Ontario extent")
    water |= connected == connected[0, 0]
    y[water] = LAKE
    return y


def pearson(y, step):
    # Bare-earth returns at the terminals include several entire roofs and
    # deep voids. The T1 apron is near 171 m. An uncorrected DTM cell over
    # the terminal exceeds 203 m and a T3 cell drops below 140 m. Mask only
    # anomalous returns in these built-up zones and their mixed edge cells.
    # Interpolate between the remaining measured pavements. Exclude valleys
    # and embankments elsewhere in Mississauga from this correction.
    axis = np.arange(ORIGIN, ORIGIN + EXTENT + 1, step)
    bad = np.zeros(y.shape, dtype=bool)
    for west, south, east, north, low, high in [
        (9184, 4690, 9792, 5270, 162, 174.5),  # T1 and parking
        (9220, 5510, 9690, 6075, 165, 173.5),  # T3 and parking
        (10010, 5680, 10320, 6030, 161, 173.5),  # Viscount
        (7760, 5100, 8180, 5500, 164, 174),  # Infield hangars
        (7900, 5630, 8190, 6200, 162, 175),
        (9340, 6260, 9550, 6530, 165, 176),
    ]:
        r = slice(*np.searchsorted(axis, (south, north)))
        c = slice(*np.searchsorted(axis, (west, east)))
        bad[r, c] |= (y[r, c] < low) | (y[r, c] > high)
    bad = binary_dilation(bad)
    rows, cols = np.where(bad)
    if not len(rows):
        return y
    # Solve the discrete Laplace equation inside each hole. This avoids
    # inventing a flat plane or forcing all entrances onto one level.
    index = np.full(y.shape, -1, dtype=np.int32)
    inside = np.arange(len(rows))
    index[rows, cols] = inside
    adj = index[rows[:, None] + [-1, 1, 0, 0], cols[:, None] + [0, 0, -1, 1]]
    row, side = np.where(adj >= 0)
    a = csr_matrix(
        (np.r_[np.full(len(rows), 4.0), -np.ones(len(row))],
         (np.r_[inside, row], np.r_[inside, adj[row, side]])),
        shape=(len(rows), len(rows)),
    )
    neighbours = y[rows[:, None] + [-1, 1, 0, 0], cols[:, None] + [0, 0, -1, 1]]
    y[rows, cols] = spsolve(a, np.where(adj == -1, neighbours, 0).sum(axis=1))
    print(f"Interpolated {len(rows)} Pearson nodes at {step} m")
    return y


def save_grid(y, step):
    # The first difference along each row also varies smoothly across rows.
    # Subtract the previous row, too. Gzip includes an integrity check. The
    # header and signed centimetre differences are both little-endian.
    cm = np.rint(100 * (y - 150)).astype(np.int32)
    dx = np.diff(cm, axis=1, prepend=0)
    dxy = np.diff(dx, axis=0, prepend=0)
    if dxy.min() < -32768 or dxy.max() > 32767:
        raise ValueError("Terrain delta exceeds storage range")
    header = struct.pack("<4siiHH", b"DTM1", ORIGIN, ORIGIN, step, len(y))
    raw = header + dxy.astype("<i2").tobytes()
    (OUT / "terrain16.bin").write_bytes(gzip.compress(raw, compresslevel=7, mtime=0))
    print(f"{y.shape} samples at {step} m, {y.min():.1f} to {y.max():.1f} metres")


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
        save_grid(pearson(shoreline(sample(ds, 16), coast, 16), 16), 16)
        # Preserve the initial 48 m file as a low-bandwidth fallback for
        # clients without native decompression. Level water at its own scale.
        step = 48
        y = pearson(shoreline(sample(ds, step), coast, step), step)

    cm = np.rint(100 * (y - 150)).astype(int)
    rows = np.diff(cm, axis=1, prepend=0)
    grid = {"x": ORIGIN, "z": ORIGIN, "step": step, "rows": rows.tolist()}
    (OUT / "relief.json").write_text(json.dumps(grid, separators=(",", ":")) + "\n")
    print(f"{y.shape} samples, {y.min():.1f} to {y.max():.1f} metres")


if __name__ == "__main__":
    main()
