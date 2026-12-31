"""Grade the UTM, Erindale, Sawmill Creek and Credit River district at 4 m.

    python scripts/utm_terrain.py --output public/terrain/utm.json

NRCan HRDEM 1 m DTM is sampled in local coordinates. Pass --municipal to
read the four adjacent cached 4,160 m crops, each with 32 m padding, or
--cache to reuse a projected 3,393 by 3,393 district crop. The control
levels shared by the deck and the terrain are in src/utm-survey.json.
"""

import argparse
import json
from pathlib import Path

import numpy as np
from port_terrain import Patch, district, smooth, survey
from rasterio import Affine
from rasterio.features import rasterize
from scipy.ndimage import gaussian_filter, minimum_filter
from terrain import ROOT

DATA = json.loads((ROOT / "src/utm-survey.json").read_text())


def mosaic(patch, root, layer="dtm"):
    """Assemble the shared city crops without interpolating the seams twice."""
    raw = np.full((patch.raw_size,) * 2, np.nan, np.float32)
    coords = np.arange(patch.raw_size) - 32
    x = coords + patch.x0
    z = coords + patch.z0
    for ix in np.unique(x // 4160):
        for iz in np.unique(z // 4160):
            crop = np.load(root / f"{ix}_{iz}-{layer}.npy", mmap_mode="r")
            if crop.shape != (4225, 4225):
                raise ValueError("Municipal tile must include its survey margin")
            i = np.flatnonzero(x // 4160 == ix)
            j = np.flatnonzero(z // 4160 == iz)
            raw[np.ix_(j, i)] = crop[np.ix_(z[j] - iz * 4160 + 32, x[i] - ix * 4160 + 32)]
    return raw


def river(patch, y, raw):
    water = [s for s in patch.objects("surfaces") if s["kind"] == "water"]

    def rings(identifiers):
        return [
            ({"type": "Polygon", "coordinates": [s["p"], *s.get("holes", [])]}, 1)
            for s in water
            if s["id"] in identifiers
        ]

    # Sample the wet channel rather than the tree roots along the bank.
    # The broad Credit and the narrow creeks keep independent vertical profiles.
    wet = patch.water_mask(
        rings(
            {
                456769,
                766785527,
                456765,
                140356814,
                141553855,
                145476778,
                145476776,
                145476780,
                116403890,
                87714795,
                87714763,
                1329744360,
                152536517,
                98326819,
                98326797,
                145476803,
                145476805,
                145476841,
                145476845,
                87715134,
            }
        )
    )
    bed = gaussian_filter(minimum_filter(raw, 7), 1.68)[32:-32:4, 32:-32:4]
    y[wet] = np.minimum(y[wet], bed[wet])
    # Re-sample the long river-side trail from the 1 m surface to retain
    # the narrow path above its cut bank. The bridge decks are separate.
    for name in ["David Culham Trail", "Culham Trail", "Sawmill Valley Creek Trail", "Red Trail"]:
        district["trail"](patch, y, raw, name)
    for ident, level in DATA["ponds"]:
        polys = rings({ident})
        if polys:
            pixels = rasterize(
                polys, out_shape=y.shape, transform=Affine(4, 0, patch.x0 - 2, 0, 4, patch.z0 - 2)
            )
            y[pixels > 0] = level


def erindale(p, y):
    x, z = p.x, p.z
    # Galt Subdivision. An island boarding platform separates two of
    # the three tracks. The platform curb is drawn above this rail bench.
    dx = x + 3097.5 + 0.475 * z
    zz, levels = np.array(DATA["rail"]).T
    ballast = np.interp(z, zz, levels)
    mask = smooth((20.7 - np.abs(dx + 2.15)) / 7.4) * smooth((z + 231) / 27)
    y += mask * (ballast - y)
    # Forecourt, tower and garage. Distinct levels on both sides of
    # the overpass and an eastward grade across the bus loop remain.
    u = dx / np.hypot(1, 0.475)
    v = (z - 0.475 * (x + 3097.5)) / np.hypot(1, 0.475)
    for l, r, b, t, h, du, dv in [
        (46, 109, -90, 22, 147.58, 0.0032, 0.0046),
        (16, 46, -19, 99, 147.369, 0.0017, 0.0095),
        (64, 122, 29, 82, 147.935, 0.002, 0.0051),
    ]:
        edge = np.maximum(np.maximum(l - u, u - r), np.maximum(b - v, v - t))
        mask = smooth((8.06 - edge) / 8.06)
        y += mask * (h + du * (u - l) + dv * v - y)
    # Burnhamthorpe underneath the skewed railway. The north sidewalk
    # clears the east track before the garage access diverges uphill.
    d = z + 101.1 - 0.024 * (x + 3051)
    offset = x + 3051
    under = np.interp(
        offset,
        [-159, -114, -69, -39, -24, -9, 6, 21, 36, 51, 81, 111],
        [137.24, 138.01, 138.7, 139.21, 139.52, 139.84, 140.20, 140.63, 141.13, 141.64, 142.79, 143.93],
    )
    edge = smooth((23.19 - np.abs(d)) / 7.65) * smooth((112 - np.abs(offset)) / 38)
    y += edge * (under + 0.0043 * d - y)


def approaches(p, y, raw):
    # Use the measured longitudinal grade of the road rather than the steep
    # side slopes near the abutments of the valley bridges.
    for name, kind, width, ramp, sag, a, b in DATA["bridges"]:
        if kind not in {"viaduct", "road", "highway"}:
            continue
        u, v, h = a
        dx, dz = b[0] - u, b[1] - v
        length = np.hypot(dx, dz)
        t = ((p.x - u) * dx + (p.z - v) * dz) / length
        across = ((p.x - u) * dz - (p.z - v) * dx) / length
        margin = np.maximum(-t, t - length)
        level = h + (b[2] - h) * t / length
        # At viaducts the 1 m returns are often absent under the deck and
        # the interpolated banks pull the outside lanes down. Hold the
        # cross section level using a longitudinal sample of the median,
        # then return to the measured road after 40–58 m.
        reach = ramp + 23
        for end in (-1, 1):
            q = a if end < 0 else b
            d = np.arange(ramp * 0.58, reach + 9, 4.0)
            ii = (q[0] + end * dx / length * d - p.x0 + 32).round().astype(int)
            jj = (q[1] + end * dz / length * d - p.z0 + 32).round().astype(int)
            observed = gaussian_filter(raw[jj, ii], 1.65)
            past = -t if end < 0 else t - length
            extension = np.interp(past, np.r_[0, d], np.r_[q[2], observed])
            level += smooth(past / 6) * (extension - level)
        edge = (
            smooth((width / 2 + 6.24 - np.abs(across)) / 6.49)
            * smooth((margin + 3.4) / 4.2)
            * smooth((reach - margin) / 23)
        )
        y += edge * (level - y)


def channels(p, y):
    # The 1 m ground survey includes some pavement at narrow underpasses.
    # Follow the hollows on either side to retain a two-level crossing.
    for a, b, width in [
        ((-5535, -1824, 134.31), (-5482, -1825, 133.36), 4.34),
        ((-5654, -436, 142.97), (-5595, -441, 142.83), 4.69),
        ((-3058, -2488, 117.47), (-3067, -2528, 113.56), 4.19),
        ((-3399, 240, 139.21), (-3430, 211, 136.55), 3.77),
        ((-4661, -215, 123.74), (-4655, -252, 122.774), 4.78),
        ((-4741, -1796, 111.81), (-4735, -1825, 110.65), 3.15),
        ((-5323, -555, 135.33), (-5302, -532, 135.10), 4.11),
        ((-3914, -570, 106.62), (-3889, -568, 106.55), 2.28),
        ((-3815, -1698, 99.47), (-3794, -1709, 99.56), 2.45),
        ((-3845, -1828, 99.71), (-3819, -1807, 99.37), 2.07),
        ((-5157, -578, 131.49), (-5159, -586.5, 131.24), 1.54),
        ((-4126.46, -995.6, 130.35), (-4119.5, -1000.4, 130.35), 1.51),
    ]:
        u, v, h = a
        dx, dz = b[0] - u, b[1] - v
        t = np.clip(((p.x - u) * dx + (p.z - v) * dz) / (dx * dx + dz * dz), 0, 1)
        d = np.hypot(p.x - u - t * dx, p.z - v - t * dz)
        w = smooth((width + 4.6 - d) / 4.6)
        y += w * (h + (b[2] - h) * t - y)


def landings(p, y):
    # The river trail bends sharply off the west landing of the truss and
    # immediately back north on the little tributary crossing. Preserve the
    # top of each bank, not the low slope averaged into it by the 4 m cells.
    for x, z, h, inner, outer in [
        (-4054.9, -2175, 103.17, 4.3, 7.15),
        (-4064.4, -2113, 103.33, 4.24, 6.85),
        (-3830.4, -1825, 100.78, 4.24, 6.08),
        (-3833.5, -1810.1, 100.83, 3.89, 6.06),
    ]:
        edge = smooth((outer - np.hypot(p.x - x, p.z - z)) / (outer - inner))
        y += edge * (h - y)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / ".cache/utm-relief.json")
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--municipal", type=Path)
    source.add_argument("--cache", type=Path)
    args = parser.parse_args()
    patch = Patch(-5824, -2912, 8)
    raw = mosaic(patch, args.municipal) if args.municipal else survey(patch, args.cache)
    y = patch.grade(raw)
    river(patch, y, raw)
    erindale(patch, y)
    channels(patch, y)
    approaches(patch, y, raw)
    landings(patch, y)
    patch.write(args.output, y)


if __name__ == "__main__":
    main()
