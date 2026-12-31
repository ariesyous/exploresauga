"""Ground and harbour walls for Lakeview at a 4 m grid spacing.

    python scripts/lakeview_terrain.py --output public/terrain/lakeview.json

A cached projected NRCan 1 m DTM may be passed in --cache. Use the raster dependencies in terrain.py and Shapely.
"""

from argparse import ArgumentParser
from pathlib import Path

import numpy as np
from port_terrain import ROOT, Patch, district, survey


def waterfront(p, y, lake):
    # Limit the lake plane to the waterside of the two engineered quays.
    # Match each level platform to its own approach on the landward side.
    y[lake] = 74.1
    # Lake Ontario touches the grid cells on the land side of the narrow
    # Douglas Kennedy Headland path. Restore the surveyed east landing.
    edge = (p.x >= 2888) & (p.x <= 2892) & (p.z >= -6708) & (p.z <= -6672)
    y[edge] = np.maximum(y[edge], 76.1)
    for x0, x1, x, z, grade, width, surface in (
        (2690, 2804, 2691, -6710, 0.04783, 10.5, 76.05),
        (2496, 2588, 2495.5, -6889.5, 0.05263, 11.0, 76.1),
    ):
        inland = p.z - (z + (p.x - x) * grade)
        y[(p.x >= x0) & (p.x <= x1) & (inland >= 0) & (inland <= width)] = surface


def drainage(p, y):
    # The 1 m bare-earth survey places streambeds, rail decks and road
    # pavement at different levels. Reconstruct the lower, continuous
    # profile along each mapped water polygon. Values are ASL in metres,
    # taken along 70 m reaches of the DTM, with short gaps at bridges.
    water = [s for s in p.objects("surfaces") if s["kind"] == "water"]
    for ids, levels in (
        (
            {336063100, 414834578},
            [
                (-6220, 74.1),
                (-6167, 74.45),
                (-6097, 74.66),
                (-6027, 75.36),
                (-5994, 76.05),
                (-5910, 76.1),
                (-5817, 76.25),
                (-5747, 76.93),
                (-5677, 77.6),
                (-5626, 78.13),
                (-5537, 78.94),
                (-5397, 80.18),
                (-5260, 81.4),
            ],
        ),
        (
            {148608891, 1524868000},
            [
                (-6937, 74.1),
                (-6867, 74.2),
                (-6797, 75.27),
                (-6680, 76.67),
                (-6587, 77.34),
                (-6447, 78.24),
                (-6377, 78.52),
                (-6307, 78.93),
                (-6237, 79.47),
                (-6167, 79.99),
                (-6097, 80.4),
                (-6027, 80.77),
                (-5957, 81.25),
                (-5887, 81.62),
                (-5817, 81.94),
                (-5747, 82.08),
                (-5677, 83.12),
                (-5607, 83.26),
            ],
        ),
        (
            {182884272, 1524867999},
            [
                (-6447, 74.1),
                (-6377, 74.81),
                (-6307, 75.52),
                (-6237, 76.13),
                (-6167, 76.54),
                (-6097, 77.32),
                (-6027, 78.18),
                (-5957, 78.67),
                (-5887, 78.8),
                (-5817, 80.07),
                (-5747, 81.37),
                (-5677, 81.73),
            ],
        ),
        (
            {70743077},
            [
                (-5117, 86.3),
                (-5047, 86.47),
                (-4977, 86.77),
                (-4907, 87.47),
                (-4837, 87.83),
            ],
        ),
    ):
        wet = p.water_mask(
            [
                ({"type": "Polygon", "coordinates": [s["p"], *s.get("holes", [])]}, 1)
                for s in water
                if s["id"] in ids
            ]
        )
        y[wet] = np.interp(p.z[wet], *zip(*levels))
    # Cawthra and Dixie pass underneath the three Lakeshore West tracks.
    # At Cawthra the raw ground samples jump up to the track structure.
    # Continue the grade through the missing section between road samples.
    for x, z, tilt, width, heights in (
        (
            2544,
            -5603,
            0.049,
            13.8,
            [
                81.44,
                81.34,
                81.18,
                80.94,
                80.72,
                80.56,
                80.38,
                80.17,
                79.99,
                79.81,
                79.72,
                79.72,
                79.79,
                79.93,
                80.06,
                80.28,
                80.54,
                80.8,
                81.11,
                81.37,
                81.67,
            ],
        ),
        (
            4580,
            -5510,
            0.058,
            8.25,
            [
                84.85,
                84.46,
                84.01,
                83.61,
                83.25,
                82.92,
                82.64,
                82.43,
                82.27,
                82.16,
                82.16,
                82.13,
                82.24,
                82.4,
                82.66,
                82.93,
                83.3,
                83.66,
                84.07,
                84.5,
                84.92,
            ],
        ),
    ):
        t = p.z - z
        d = np.abs(p.x - x - t * tilt)
        a = district["smooth"]((width + 8 - d) / 8) * district["smooth"](
            (88 - np.abs(t)) / 21
        )
        y += a * (np.interp(t, np.arange(-80, 81, 8), heights) - y)


def coastal_marsh(p, y, raw):
    # The two new marshes are absent from the 2026 OSM extract, which
    # records only the creek between them. Isolate each basin from the
    # 1 m DTM. Keep the adjacent shoreline and channel exactly as mapped.
    from scipy.ndimage import label, binary_closing, binary_fill_holes
    from rasterio.features import shapes
    from rasterio import Affine
    from shapely.geometry import shape, box
    import json

    x, z = 3850, -7200
    j = z - (p.z0 - 32)
    i = x - (p.x0 - 32)
    wet = raw[j : j + 270, i : i + 250] < 74.89
    zones, _ = label(binary_fill_holes(binary_closing(wet, iterations=1)))
    seeds = {(3883, -7066), (3884, -7163), (3993, -7077)}
    ids = {int(zones[b - z, a - x]) for a, b in seeds}
    if 0 in ids:
        raise ValueError("Marsh boundary could not be detected")
    polygons = []
    surfaces = {}
    for gm, idx in shapes(zones, transform=Affine(1, 0, x - 0.5, 0, 1, z - 0.5)):
        if int(idx) not in ids:
            continue
        poly = shape(gm).simplify(1.42)
        if poly.area > 17000 or poly.area < 100:
            raise ValueError("Check wetland boundary")
        polygons.append((poly, 1))
        # Clip only after simplifying, to keep the two copies of a shared
        # border identical. Negative IDs denote locally derived features.
        for a in (3, 4):
            for b in (-8, -7):
                clipped = poly.intersection(
                    box(a * 1000, b * 1000, (a + 1) * 1000, (b + 1) * 1000)
                )
                if clipped.area < 0.5:
                    continue
                items = (
                    clipped.geoms if clipped.geom_type == "MultiPolygon" else [clipped]
                )
                group = surfaces.setdefault(f"{a}_{b}", [])
                for part in items:
                    if part.area > 0.5:
                        group.append(
                            {
                                "kind": "water",
                                "id": -8000 - len(group),
                                "p": list(part.exterior.coords)[:-1],
                            }
                        )
    out = ROOT / "src/tovey-wetlands.json"
    out.write_text(json.dumps(surfaces, separators=(",", ":")) + "\n")
    sub = p.water_mask(polygons)
    y[sub] = 74.1
    # Retain the raised gravel approach where it connects to Kingfisher Way.
    start = (p.x >= 3952) & (p.x <= 3964) & (p.z >= -7184) & (p.z <= -7172)
    y[start] = np.maximum(y[start], 76.76)
    # Local depressions at two sites in the ground model fall below Lake Ontario.
    # Interpolate them from the surrounding parking court and treatment
    # works, leaving valid parts of the neighbouring creek valley intact.
    from scipy.ndimage import distance_transform_edt, gaussian_filter

    for x, z, radius, minimum in ((2050, -5828, 47, 75.2), (4144, -6416, 184, 76.48)):
        void = (np.hypot(p.x - x, p.z - z) < radius) & (y < minimum)
        if not void.any():
            continue
        rows, cols = distance_transform_edt(
            void, return_distances=False, return_indices=True
        )
        blend = gaussian_filter(y[rows, cols], 1.7)
        y[void] = blend[void]


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output", type=Path, default=ROOT / ".cache/lakeview-relief.json"
    )
    parser.add_argument("--cache", type=Path)
    args = parser.parse_args()
    p = Patch(832, -8320, 10)
    raw = survey(p, args.cache)
    lake = p.shore(raw)
    y = p.grade(raw)
    district["trail"](p, y, raw, "Waterfront Trail")
    drainage(p, y)
    coastal_marsh(p, y, raw)
    waterfront(p, y, lake)
    p.write(args.output, y)


if __name__ == "__main__":
    main()
