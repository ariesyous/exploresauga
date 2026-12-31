"""Estimate untagged OSM building heights from NRCan's public HRDEM surface and terrain.

Run after municipality.py. The first run reads only 4 m overview blocks that touch
the city. Pass --cache-only to prepare that crop, --dry-run to inspect the estimates.
The crop and missing-height ID list stay in .cache, outside the browser payload.
"""

import argparse
import json
from pathlib import Path

import numpy as np
import rasterio
from pyproj import Transformer
from rasterio.features import geometry_mask
from rasterio.windows import Window

from terrain import CITY, ROOT, SOURCE

DISTRICTS = ROOT / "public/districts"
CACHE = ROOT / ".cache"
CROP = CACHE / "neighbourhood-hrdem.tif"
MISSING = CACHE / "municipality-missing-heights.json"


def project(points, crs):
    """Reverse the local projection used in map.mjs before sampling the Canadian grid."""
    lon, lat = CITY["origin"]
    a = CITY["rotation"]
    c, s = np.cos(a), np.sin(a)
    x, z = np.asarray(points).T
    tx = Transformer.from_crs("EPSG:4326", crs, always_xy=True)
    return tx.transform(lon + (c*x - s*z)/80767, lat + (s*x + c*z)/111100)


def crop(boundary):
    options = dict(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MULTIRANGE="SERIAL",
                   GDAL_HTTP_MAX_RETRY=3, GDAL_HTTP_TIMEOUT=45)
    # HRDEM distributes both models on the same Canadian Lambert grid.
    with rasterio.Env(**options), \
        rasterio.open("/vsicurl/" + SOURCE, overview_level=1) as dtm, \
        rasterio.open("/vsicurl/" + SOURCE.replace("-dtm.", "-dsm."), overview_level=1) as dsm:
        if dtm.transform != dsm.transform or dtm.crs != dsm.crs or dtm.res != (4, 4):
            raise ValueError("Unexpected HRDEM grid")
        h, w = dtm.block_shapes[0]
        x, y = project(boundary, dtm.crs)
        col, row = ~dtm.transform * (x, y)
        c0, r0 = int(col.min() // w), int(row.min() // h)
        c1, r1 = int(col.max() // w + 1), int(row.max() // h + 1)
        frame = Window(c0*w, r0*h, (c1-c0)*w, (r1-r0)*h)
        transform = dtm.window_transform(frame)
        footprint = {"type": "Polygon", "coordinates": [list(zip(x, y))]}
        blocks = geometry_mask([footprint], (r1-r0, c1-c0), transform * transform.scale(w, h),
                               invert=True, all_touched=True)
        byte_count = sum(int(src.get_tag_item(f"BLOCK_SIZE_{i+c0}_{j+r0}", "TIFF", bidx=1) or 0)
                         for src in (dtm, dsm) for j, i in zip(*np.where(blocks)))
        print(f"Reading {blocks.sum()} pairs of 4 m blocks ({byte_count/1e6:.1f} MB)", flush=True)
        tmp = CROP.with_suffix(".part.tif")
        with rasterio.open(tmp, "w", driver="GTiff", dtype="int16", count=1,
                           width=frame.width, height=frame.height, crs=dtm.crs, transform=transform,
                           tiled=True, blockxsize=w, blockysize=h, nodata=-32768,
                           compress="deflate", predictor=2, sparse_ok=True) as out:
            # Read neighbouring blocks in runs rather than downloading a countrywide file.
            for j, line in enumerate(blocks):
                cols = np.flatnonzero(line)
                for group in np.split(cols, np.where(np.diff(cols) != 1)[0]+1):
                    if len(group) == 0:
                        continue
                    i = int(group[0])
                    win = Window((c0+i)*w, (r0+j)*h, len(group)*w, h)
                    heights = dsm.read(1, window=win, masked=True) - dtm.read(1, window=win, masked=True)
                    # Store decimetres in a sparse intermediate, keeping no-data separate from zero.
                    values = np.ma.round(heights * 10).filled(-32768).astype("int16")
                    out.write(values, 1, window=Window(i*w, j*h, len(group)*w, h))
                print(f"Completed row {j+1}/{len(blocks)}", flush=True)
        tmp.replace(CROP)


def samples(buildings, grid, transform, tx):
    """Sample cells inside a slightly inset polygon, including courtyard cut-outs."""
    import shapely as geo

    plans = np.array([geo.Polygon(b["p"], b.get("holes", [])) for b in buildings])
    eligible = np.flatnonzero(geo.is_valid(plans) & (geo.area(plans) >= 180))
    if not len(eligible):
        return
    footprints = plans[eligible]
    points = geo.get_coordinates(footprints)
    x, z = points.T
    lon, lat = CITY["origin"]
    c, s = np.cos(CITY["rotation"]), np.sin(CITY["rotation"])
    projected = tx.transform(lon + (c*x - s*z)/80767, lat + (s*x + c*z)/111100)
    col, row = ~transform * projected
    pixels = geo.set_coordinates(footprints, np.column_stack((col, row)))
    # A 2 m setback filters edge cells shared with roads, trees and adjacent roofs.
    cores = geo.buffer(pixels, -.5, quad_segs=1)
    valid = np.flatnonzero(geo.area(cores) >= 5)
    if not len(valid):
        return
    cores = cores[valid]
    left, top, right, bottom = np.round(geo.bounds(cores)).astype(int).T
    width = right - left
    count = width * (bottom - top)
    source = np.repeat(np.arange(len(cores)), count)
    k = np.arange(len(source)) - np.repeat(count.cumsum() - count, count)
    i = left[source] + k % width[source]
    j = top[source] + k // width[source]
    inside = geo.contains_xy(cores[source], i + .5, j + .5)
    inside &= (i >= 0) & (j >= 0) & (i < grid.shape[1]) & (j < grid.shape[0])
    values = grid[j[inside], i[inside]]
    ends = np.bincount(source[inside], minlength=len(cores)).cumsum()
    for index, heights in zip(eligible[valid], np.split(values, ends[:-1])):
        if len(heights) >= 6:
            yield buildings[index], np.sort(heights) * .1


def estimate(kind, values):
    """Accept a coherent roof surface, not isolated mechanical penthouses or tree crowns."""
    n = len(values)
    height = values[round((n-1)*.59)]
    attached = kind in {"detached", "house", "semidetached_house", "terrace", "bungalow"}
    if height < 3.3 or height > 175 or (attached and height > 11):
        return None
    # Some buildings postdate the survey. Keep the existing estimate in those cases.
    if values[n//4] < 2.5 or (kind in {"apartments", "tower", "hotel"} and height < 8):
        return None
    if height > 18 and n < 18:
        return None
    if height > 32 and kind in {"industrial", "warehouse", "school", "retail"}:
        return None
    tolerance = max(1.45, height * .115)
    support = np.count_nonzero(np.abs(values-height) < tolerance)
    if support < max(5, n * (.5 if height <= 18 else .57)):
        return None
    return round(float(height) * 2) / 2


def update(index, dry_run):
    missing = set(json.loads(MISSING.read_text()))
    with rasterio.open(CROP) as ds:
        grid = ds.read(1)
        transform = ds.transform
        tx = Transformer.from_crs("EPSG:4326", ds.crs, always_xy=True)
    accepted, changed, candidates = 0, 0, 0
    tallest = []
    for key in index["tiles"]:
        path = DISTRICTS / (key + ".json")
        tile = json.loads(path.read_text())
        buildings = [b for b in tile["buildings"] if b["id"] in missing and b["id"] < 8_000_000_000_000
                     and b["kind"] not in {"part", "garage", "garages", "shed", "parking"}]
        dirty = False
        for b, values in samples(buildings, grid, transform, tx):
            candidates += 1
            roof = estimate(b["kind"], values)
            if roof is None:
                continue
            accepted += 1
            if roof >= 25:
                tallest.append((roof, b["id"], key, b.get("name", b["kind"])))
            if b["height"] != roof:
                b["height"] = int(roof) if roof.is_integer() else roof
                dirty = True
                changed += 1
        if dirty and not dry_run:
            tmp = path.with_suffix(".part")
            tmp.write_text(json.dumps(tile, separators=(",", ":"), ensure_ascii=False, allow_nan=False) + "\n")
            tmp.replace(path)
    print(f"Eligible {candidates}, accepted {accepted}, including {len(tallest)} at least 25 m tall, changes {changed}")
    for item in sorted(tallest, reverse=True)[:18]:
        print(*item)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache-only", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    index = json.loads((DISTRICTS / "index.json").read_text())
    if not CROP.exists():
        CACHE.mkdir(exist_ok=True)
        crop(index["boundary"])
    if not args.cache_only:
        update(index, args.dry_run)
