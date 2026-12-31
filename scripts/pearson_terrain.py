"""Toronto Pearson 4 m ground, stacked roadways, airfield tunnels and rail.

    python scripts/pearson_terrain.py --output public/terrain/pearson.json

Run after municipality.py using the dependencies of terrain.py. Pass
--cache .cache/pearson-dtm.npy to keep the 1 m NRCan bare-earth raster.
Writes the companion route profiles to src/pearson-survey.json.

The DTM includes parts of large roofs and the upper decks of interchanges.
Check the road alignments against both products, sampling the DSM along
exposed decks and the DTM along their lower approaches. Heights here are
in metres above sea level. Obscured sections are interpolated estimates.
"""

import argparse
import json
from itertools import pairwise
from pathlib import Path

import numpy as np
from port_terrain import Patch, smooth, survey
from rasterio import Affine
from rasterio.features import rasterize
from scipy.ndimage import (
    binary_dilation,
    distance_transform_edt,
    gaussian_filter,
    map_coordinates,
    median_filter,
)
from terrain import ROOT

# (start x, z, end x, z, elevations at equal intervals along the OSM way).
# Retaining the endpoint pair makes the profile independent of tile ordering.
PROFILES = {
    "departures": [
        (9553, 5978, 9468, 5975, 171.4, 173.3, 174.9, 175.45),
        (9468, 5975, 9487.5, 5630.5, 175.45, 175.45),
        (9414, 5845, 9426.5, 5728, 175.45, 175.45),
        (9452.5, 5673, 9490, 5691.5, 175.45, 175.45),
        (9487.5, 5630.5, 9568.5, 5551.5, 175.45, 175.45, 174.6, 173.3),
        (9568.5, 5551.5, 9584, 5529.5, 173.3, 172.55),
        (9487.5, 5630.5, 9513.5, 5565.5, 175.45, 176.12, 177.65),
        (9513.5, 5565.5, 9500.5, 5361, 177.65, 179.7, 181.6, 182.9, 183.4),
        (9500.5, 5361, 9493.5, 5293, 183.4, 182.93),
        (9493.5, 5293, 9481, 5181.5, 182.93, 182.45),
        (9481, 5181.5, 9450.5, 5000, 182.45, 182.45),
        (9450.5, 5000, 9694.5, 4905.5, 182.45, 182.45),
        (9481, 5181.5, 9475.5, 5107, 182.45, 182.45),
        (9475.5, 5107, 9475, 5000, 182.45, 182.45),
        (9475, 5000, 9663.5, 4893.5, 182.45, 182.45),
        (9663.5, 4893.5, 9694.5, 4905.5, 182.45, 182.45),
        (9694.5, 4905.5, 9746, 4947, 182.45, 182.75),
        (9746, 4947, 9776, 5000, 182.75, 183.32),
        (9776, 5000, 9811, 5176.5, 183.32, 184.36, 185.4, 186.25, 186.4),
        (9746, 4947, 9762, 5000, 182.75, 182.85),
        (9762, 5000, 9725, 5049.5, 182.85, 182.95),
        (9493.5, 5293, 9508.5, 5228.5, 182.93, 182.4, 181.45),
        (9508.5, 5228.5, 9533.5, 5150, 181.45, 180.6, 179.55, 178.9),
        (9501, 5262, 9519.5, 5143, 182.4, 181.7, 180.45, 179.53, 178.9),
        (9519.5, 5143, 9532.5, 5141.5, 178.9, 178.9),
        (10007, 5508.5, 10000, 5506, 168.76, 169.21),
        (
            10000,
            5506,
            9552.5,
            5489,
            169.21,
            171.4,
            173.4,
            175.35,
            177.4,
            179.4,
            181.6,
            183.4,
            185.0,
            186.1,
            186.9,
            187.2,
            187.35,
            186.4,
            185.1,
        ),
        (9552.5, 5489, 9500.5, 5361, 185.1, 184.6, 184.1, 183.75, 183.4),
        (9946.5, 5096, 9923.5, 5132.5, 175.46, 175.53),
        (
            9923.5,
            5132.5,
            9785.5,
            5471.5,
            175.53,
            175.2,
            174.97,
            174.58,
            174.2,
            174.18,
            175.72,
            178.27,
            180.1,
            182.4,
            184.2,
        ),
        (9785.5, 5471.5, 9552.5, 5489, 184.2, 185.25, 185.83, 186.7, 186.61, 186.1, 185.1),
        (9923.5, 5132.5, 9830, 5322.5, 175.53, 175.3, 174.78, 174.45, 174.09, 173.76),
        (9830, 5322.5, 9766, 5445, 173.76, 173.61, 173.44, 172.17, 170.7),
        (9830, 5322.5, 9763, 5427.5, 173.76, 173.57, 172.54, 170.69),
    ],
    "arrivals": [
        (9574, 5387.5, 9513, 5307.5, 171.26, 172.08, 172.28, 172.15),
        (9592.5, 5434, 9513, 5307.5, 170.12, 171.9, 172.97, 173.0, 172.7, 172.15),
        (9521.5, 5461, 9517.5, 5374.5, 171.4, 172.8, 172.98),
        (9513, 5307.5, 9500, 5181, 172.15, 171.76, 171.1, 170.85),
        (9500, 5181, 9470, 5000, 170.85, 170.85),
        (9470, 5000, 9767.5, 5000, 170.85, 170.85),
        (9500, 5181, 9497, 5110, 170.85, 170.85),
        (9497, 5110, 9496, 5000, 170.85, 170.85),
        (9496, 5000, 9664.5, 4916, 170.85, 170.85),
        (9664.5, 4916, 9715.5, 4948.5, 170.85, 170.85),
        (9715.5, 4948.5, 9729, 4963, 170.85, 170.85),
        (9729, 4963, 9747.5, 5000, 170.85, 170.85),
        (9729, 4963, 9753.5, 5000, 170.85, 170.85),
        (9708, 4906.5, 9752, 4936.5, 170.85, 170.9),
        (9767.5, 5000, 9773.5, 5054, 170.85, 170.85),
        (9753.5, 5000, 9773.5, 5054, 170.85, 170.85),
        (9747.5, 5000, 9726.5, 5063, 170.85, 170.85),
    ],
    "exit": [
        (9811, 5176.5, 9774, 5472.5, 186.4, 186, 185.4, 185.0, 184.2, 183.5, 182.4, 180.9, 179.1, 177.2),
        (9774, 5472.5, 9754.5, 5585.5, 177.2, 175.2, 173.44, 172.36),
        (9811, 5176.5, 9829.5, 5271, 186.4, 186, 185.55, 184.69),
        (9829.5, 5271, 9897.5, 5383.5, 184.69, 183.56, 181.8, 180.1, 177.91),
        (
            9803,
            5092,
            9897.5,
            5383.5,
            181.4,
            182.7,
            184.5,
            185.5,
            185.51,
            184.6,
            183.3,
            181.8,
            179.9,
            177.91,
        ),
        (9897.5, 5383.5, 9994, 5454.5, 177.91, 175.45, 173.11, 170.75),
        (9725.5, 5051, 9820, 5100, 176.3, 177.8, 179.5, 181.4),
        (9727, 5066, 9803, 5092, 177.8, 179.65, 181.4),
        (9820, 5100, 9880.5, 5336.5, 181.4, 183, 184.0, 184.51, 184.3, 183.5, 182.2, 180.2),
        (9880.5, 5336.5, 9990.5, 5389.5, 180.2, 178, 176, 174.65, 173.5),
        (9880.5, 5336.5, 9994, 5454.5, 180.2, 178.1, 176.1, 174.2, 172.52, 170.75),
    ],
    "perimeter": [
        (9608, 5478.5, 9630, 5390, 174.6, 175.9, 176.32, 176.41),
        (9630, 5390, 9654, 5335.5, 176.41, 175.97),
        (9630, 5390, 9646, 5332.5, 176.41, 176.55),
        (9814, 5472, 9851.5, 5357, 172.31, 171.8),
        (9865, 5380.5, 9837.5, 5464, 171.91, 172.3),
        (9930.5, 5081.5, 9892, 5122.5, 174.1, 173.8),
        (9928, 5074.5, 9889.5, 5115, 174, 173.8),
        (9769.5, 5458, 9710.5, 5506.5, 168.3, 169.72, 171.04, 171.78),
        (9777, 5187.5, 9833, 5133, 176.35, 175.51),
        (9875.5, 5098, 9919.5, 5053, 175.12, 174.42, 172.55),
        (
            9822.5,
            5210,
            9701,
            5497.5,
            174.9,
            176.84,
            178.2,
            178.7,
            178.66,
            178.2,
            177.17,
            175.55,
            173.44,
            172.24,
        ),
        (9982.5, 4962.5, 10000, 4935.5, 171.71, 172.3),
        (10000, 4935.5, 10024, 4899, 172.3, 171.38),
        (10076, 4928, 10038, 4967, 174.06, 174.15),
        (10100.5, 4937, 10066, 4969, 174.45, 174.15),
        (10124.5, 4641.5, 10242, 4614, 172.41, 173.64),
        (10307.5, 4619.5, 10298, 4748, 173.8, 173.16),
        (10602, 4991, 10587, 4964, 169.12, 169.33),
        (10612, 4950.5, 10628.5, 4981, 169.3, 169.09),
        (10451, 4587.5, 10480, 4666.5, 171.61, 171.75),
        (10462.5, 4688.5, 10430.5, 4605, 171.83, 171.75),
        (10459.5, 4580, 10492, 4654.5, 171.33, 171.5),
        (10142.5, 5521, 10107, 5610.5, 170.31, 170.56, 170.65),
        (10565, 5829, 10452, 5784, 169.6, 169.1, 168.1, 166.3, 164.51),
        (10554.5, 5709.5, 10559, 5755, 168.97, 169.41),
        (10481, 5748, 10535.5, 5770, 166.5, 168.1, 169.03),
        (10565, 5829, 10570.5, 5897, 169.6, 169.2, 168.66),
        (10561.5, 5783, 10565, 5829, 169.55, 169.6),
        (10535.5, 5770, 10559, 5755, 169.03, 169.41),
        (10559, 5755, 10561.5, 5783, 169.41, 169.55),
        (10535.5, 5770, 10561.5, 5783, 169.03, 169.55),
        (10570.5, 5897, 10574.5, 6000, 168.66, 167.52, 166.65, 165.91),
        (10347.5, 5671, 10481, 5748, 162.25, 162.4, 162.65, 164.35, 166.5),
    ],
    "east": [
        (10978.5, 6000, 10892, 5926, 167.31, 166.66, 166.85),
        (10967.5, 6000, 10870, 5928, 166.38, 166.2, 166.46),
        (10855.5, 5833, 11000, 5797, 165.61, 164.1, 162.2, 160.5, 159.3),
        (10849, 5840.5, 11000, 5809, 165.6, 164.24, 162.4, 161, 158.87),
        (
            10746,
            5885.5,
            10441.5,
            5799.5,
            165.04,
            164.6,
            164.2,
            163.6,
            162.8,
            162.1,
            161.9,
            162.1,
            162.3,
            162.3,
        ),
        (
            10721,
            5850.5,
            10292.5,
            5667.5,
            165.3,
            164.6,
            164,
            163.2,
            162.4,
            161.6,
            161.1,
            161.1,
            161.3,
            161.6,
            161.9,
            162.2,
            162.3,
            162.6,
        ),
        (10514, 5722, 10745.5, 5814, 161.4, 161.6, 162.5, 163.9, 165.4, 166.6, 167.3, 167.51),
        (10892, 5926, 10721, 5850.5, 166.85, 166.32, 166.6, 166.3, 165.9, 165.3),
        (10745.5, 5814, 10801, 5831.5, 167.51, 166.74),
        (10801, 5831.5, 10849, 5840.5, 166.74, 165.6),
        (10870, 5928, 10746, 5885.5, 166.46, 166.02, 165.7, 165.42, 165.04),
        (10801, 5831.5, 10855.5, 5833, 166.74, 165.61),
    ],
    "cuttings": [
        (9734, 4937.5, 9817.5, 4999, 164.84, 164.97, 165.62),
        (9666.5, 4887, 9844.5, 4895.5, 164.87, 164.9, 165.0, 165.9, 167.6, 169.4, 170),
        (9752, 4936.5, 9846, 5000, 170.9, 170.2, 169.5, 168.7, 168, 167.0, 166.4),
        (9773.5, 5054, 9792.5, 5182, 170.85, 170.1, 169.6, 169.08, 168.65, 168.27, 168.1),
        (9758.5, 5407.5, 9603.5, 5374.5, 165.7, 166.8, 167.5, 168, 168, 167.2),
        (9703, 5719.5, 9748, 5541.5, 171.9, 171.9, 171.4, 169.9, 167.8, 166.1),
        (9748, 5541.5, 9737.5, 5496.5, 166.1, 164.7),
        (9763, 5427.5, 9618, 5394.5, 170.69, 168.7, 167.7, 168, 169.5),
        (9857.5, 5456, 9769.5, 5458, 164.95, 165.36, 166.58, 168.3),
        (9867, 5441.5, 9758.5, 5407.5, 165.4, 165.08, 165, 165.7),
        (
            9654,
            5335.5,
            9929.5,
            5449.5,
            175.97,
            175.4,
            173.9,
            171.9,
            169.8,
            167.7,
            166.2,
            165.16,
            165.2,
            165.3,
            165.7,
        ),
        (9748, 5541.5, 9592.5, 5434, 166.1, 164.5, 164.9, 166.9, 168, 168.6, 170.12),
        (9737.5, 5496.5, 9631.5, 5417, 164.7, 165.9, 167.4, 167.5, 167.2),
        (10000, 5038, 9888.5, 5182, 172.5, 171.2, 169.2, 168.2, 168, 168),
        (9861.5, 5038, 9844.5, 5196, 166.6, 166.8, 167.3, 168.1, 169.6, 171.7, 173.6),
        (9846.5, 5224, 9929.5, 5449.5, 167.8, 167.3, 166.7, 166.1, 165.4, 165.22, 165, 165.2, 165.7),
        (9906.5, 5086.5, 9888.5, 5182, 167.7, 168.3, 168, 168),
        (9792.5, 5182, 9881.5, 5417.5, 168.1, 167.6, 167.2, 166.8, 166.3, 165.6, 165.26, 165.1),
        (9524, 5561, 9536, 5364, 169.6, 169.9, 170.3, 169.2, 167.4, 166.6, 166.19),
        (9631.5, 5417, 9536, 5364, 167.2, 166.4, 166.2, 166.19),
        (9882, 5328.5, 9865, 5380.5, 171.5, 171.91),
        (9851.5, 5357, 9864, 5321, 171.8, 171.65),
        (9495.5, 5637, 9524, 5561, 169.65, 169.6),
        (9861.5, 5038, 9906.5, 5086.5, 166.6, 167, 167.7),
        (9600, 5838.5, 9553, 5978, 171.6, 171.8, 172, 172.1, 171.4),
        (9618, 5394.5, 9574, 5387.5, 169.5, 171.26),
        (9754.5, 5585.5, 9703, 5719.5, 172.36, 172, 172, 172, 171.9),
        (9584, 5529.5, 9608, 5478.5, 172.55, 173.5, 174.6),
        (9833, 5133, 9875.5, 5098, 175.51, 175.12),
        (10000, 5015, 9946.5, 5096, 174.3, 174.45, 174.9, 175.46),
        (9844.5, 5196, 9822.5, 5210, 173.6, 174.9),
        (9892, 5122.5, 9822.5, 5210, 173.8, 173.5, 174.9),
        (9524, 5561, 9521.5, 5461, 169.6, 169.8, 170.1, 171.4),
        (10652.5, 4946, 10533.5, 5000, 163.2, 163.16, 163.21, 163.45, 163.91, 164.6, 165),
        (10316.5, 4765, 10485, 4616.5, 166.5, 166.1, 165.8, 165.5, 165.2, 165, 164.6),
        (10561, 4571, 10420, 4700, 164.1, 164.3, 164.5, 164.7, 165, 165.2, 165.5),
        (10463, 4420, 10371.5, 4672.5, 163.3, 163.7, 164, 164.4, 164.65, 164.9, 165.4),
        (10089.5, 4963, 10008.5, 4931.5, 168.9, 168.5, 167.96, 167.48, 167.1, 166.7, 166.4),
        (10014.5, 4918.5, 10098.5, 4954, 166.4, 166.7, 167.1, 167.6, 168.16, 168.6, 168.9),
        (10315.5, 5734.5, 10000, 5582.5, 162.7, 163.2, 163.5, 163.3, 163.6, 164.2, 166.7),
        (10099.5, 5504.5, 10309.5, 5624, 163, 163.3, 163.4, 163.4, 163.3, 163.1, 162.8),
        (10573.5, 5886, 10315.5, 5734.5, 160.4, 161.1, 161.5, 161.8, 162.2, 162.5, 162.7),
    ],
    "tunnels": [
        (7739.5, 4995, 7749, 4932.5, 160.54, 160.12, 159.98),
        (7543.5, 4669, 7614.5, 4662.5, 156.5, 156.52, 157),
        (7760.5, 4931, 7750, 4995.5, 159.98, 160.12, 160.54),
        (7809.5, 6400.5, 7816.5, 6473.5, 161.61, 161.25, 161.22),
        (8339, 5597.5, 8886.5, 5542.5, 164.93, 164.22, 163.27, 163.09, 163.5, 164.24),
    ],
}

# OSM ways 96773163 and 96773164 are a double shuttle on a guideway,
# tagged as a funicular and thus absent from the ordinary rail extract.
LINK = [
    [
        (9502.9, 5066.4),
        (9508.9, 5127.4),
        (9517.5, 5227.5),
        (9517.9, 5255.4),
        (9519.8, 5282.5),
        (9526.0, 5344.1),
        (9535.7, 5381.7),
        (9541.2, 5410.7),
        (9547.8, 5440.2),
        (9562.7, 5513.5),
        (9564.2, 5528.0),
        (9564.0, 5543.8),
        (9562.9, 5553.5),
        (9560.7, 5561.9),
        (9556.8, 5572.9),
        (9553.7, 5579.5),
        (9548.4, 5588.1),
        (9540.5, 5599.4),
        (9523.2, 5618.7),
        (9505.6, 5637.5),
        (9482.5, 5663.3),
        (9464.5, 5684.1),
        (9452.0, 5700.8),
        (9443.9, 5715.9),
        (9437.6, 5735.3),
        (9436.1, 5749.8),
        (9435.7, 5753.9),
        (9430.1, 5808.0),
        (9428.2, 5830.0),
        (9428.4, 5845.2),
        (9430.4, 5859.8),
        (9432.6, 5871.1),
        (9438.7, 5886.7),
        (9445.7, 5903.4),
        (9455.8, 5924.2),
        (9464.0, 5937.4),
        (9471.3, 5948.1),
        (9480.9, 5958.5),
        (9488.8, 5966.4),
        (9496.9, 5973.1),
        (9514.0, 5984.8),
        (9531.3, 5992.9),
        (9544.0, 5998.0),
        (9561.6, 6001.6),
        (9573.0, 6003.2),
        (9586.8, 6004.1),
        (9601.1, 6003.6),
        (9616.7, 6001.7),
        (9632.3, 5997.4),
        (9642.1, 5994.2),
        (9654.3, 5988.6),
        (9686.0, 5970.7),
        (9866.3, 5863.6),
        (9891.1, 5850.0),
        (9931.4, 5831.8),
        (9995.8, 5794.5),
    ],
    [
        (9522.9, 5064.6),
        (9527.6, 5124.7),
        (9531.1, 5157.0),
        (9538.4, 5232.3),
        (9546.1, 5314.3),
        (9544.7, 5348.9),
        (9543.6, 5382.8),
        (9545.8, 5410.0),
        (9551.4, 5442.3),
        (9566.3, 5514.4),
        (9567.6, 5528.6),
        (9567.2, 5544.0),
        (9565.3, 5557.0),
        (9561.9, 5568.6),
        (9557.8, 5578.8),
        (9552.2, 5588.3),
        (9545.5, 5597.6),
        (9537.4, 5607.4),
        (9509.4, 5638.4),
        (9498.3, 5650.5),
        (9486.1, 5664.3),
        (9469.4, 5686.5),
        (9463.8, 5697.3),
        (9458.7, 5710.7),
        (9455.8, 5722.3),
        (9451.4, 5751.2),
        (9448.1, 5784.9),
        (9446.7, 5802.6),
        (9443.5, 5831.6),
        (9441.7, 5857.4),
        (9442.3, 5870.0),
        (9444.5, 5884.2),
        (9449.8, 5901.7),
        (9458.8, 5922.3),
        (9466.6, 5935.6),
        (9473.3, 5944.6),
        (9482.7, 5956.0),
        (9491.0, 5964.1),
        (9505.0, 5975.3),
        (9515.7, 5982.1),
        (9528.4, 5988.3),
        (9544.4, 5994.2),
        (9564.2, 5999.1),
        (9576.7, 6000.7),
        (9597.5, 6000.7),
        (9603.7, 6000.4),
        (9615.4, 5998.6),
        (9626.2, 5995.6),
        (9636.8, 5992.5),
        (9653.0, 5985.6),
        (9684.0, 5968.0),
        (9741.2, 5931.9),
        (9869.5, 5857.7),
        (9907.9, 5829.1),
        (9925.2, 5817.4),
        (9942.0, 5807.0),
        (9987.0, 5779.4),
    ],
]


def prepare(patch, raw):
    """Remove roofs and isolated high returns without filling ravines."""
    if not np.isfinite(raw).all():
        raise ValueError("Missing ground samples")
    # Work on a small copy. The original elevations over the airfield
    # tunnels are still needed for the taxiway decks.
    y = gaussian_filter(raw, 1.6)[32:-32:4, 32:-32:4].copy()
    x, z = patch.x, patch.z
    polygons = [
        ({"type": "Polygon", "coordinates": [b["p"], *b.get("holes", [])]}, 1)
        for b in patch.objects("buildings")
    ]
    roofs = rasterize(
        polygons,
        out_shape=y.shape,
        all_touched=True,
        transform=Affine(4, 0, patch.x0 - 2, 0, 4, patch.z0 - 2),
    ).astype(bool)
    # The 2015 point cloud predates several present-day building footprints.
    # Mask the false depression inside T3 and the remaining tall peaks.
    mask = binary_dilation(roofs | (y > 177.2) | ((y < 155) & (x < 9700) & (z > 5400)), iterations=2)
    near = distance_transform_edt(mask, return_distances=False, return_indices=True)
    y[mask] = y[tuple(near)][mask]
    # Continue local slopes across the masked cells. Blur only inside
    # each hole, using a shorter radius as the boundary is approached.
    for radius in [13, 10, 7, 4, 2, 1.5]:
        y[mask] = gaussian_filter(y, radius)[mask]
    y = gaussian_filter(median_filter(y, 3), 0.63)
    return y


def airfield(patch, y):
    # Smooth each runway along its own heading. Sample a cross-strip median
    # to reject lowered service entrances and the edges of intersecting ways.
    x, z = patch.x, patch.z
    data = json.loads((ROOT / "public/districts/index.json").read_text())
    for runway in data["runways"]:
        a, b = np.asarray(runway["axis"])
        direction = b - a
        length = np.linalg.norm(direction)
        dx, dz = direction / length
        t = (x - a[0]) * dx + (z - a[1]) * dz
        u = (x - a[0]) * dz - (z - a[1]) * dx
        mask = (np.abs(u) < runway["width"] / 2 + 8) & (t > 0) & (t < length)
        if not mask.any():
            continue
        knots = np.arange(max(0, t[mask].min() - 20), min(length, t[mask].max() + 20) + 1, 9)
        off = np.arange(-14, 15, 2)[:, None]
        h = map_coordinates(
            y,
            [(a[1] + knots * dz - off * dx - patch.z0) / 4, (a[0] + knots * dx + off * dz - patch.x0) / 4],
            order=1,
            mode="nearest",
        )
        height = gaussian_filter(np.median(h, axis=0), 1.8)
        weight = (
            smooth((runway["width"] / 2 + 15 - abs(u)) / 13)
            * smooth((t + 25) / 25)
            * smooth((length + 25 - t) / 25)
        )
        y += weight * (np.interp(t, knots, height) - y)
    # Apron slabs are much less irregular than the bare return raster.
    surfaces = [
        ({"type": "Polygon", "coordinates": [s["p"], *s.get("holes", [])]}, 1)
        for s in patch.objects("surfaces")
        if s.get("aeroway") in ("apron", "taxiway")
    ]
    paved = rasterize(surfaces, out_shape=y.shape, transform=Affine(4, 0, patch.x0 - 2, 0, 4, patch.z0 - 2))
    y += gaussian_filter(paved.astype(float), 1.1) * (gaussian_filter(y, 1.65) - y)


def terminals(patch, y):
    x, z = patch.x, patch.z

    def terrace(area, level):
        left, south, right, north, falloff = area
        dx = np.maximum(left - x, x - right)
        dz = np.maximum(south - z, z - north)
        weight = smooth(1 - np.hypot(np.maximum(0, dx), np.maximum(0, dz)) / falloff)
        y[:] += weight * (level - y)

    # Landside T1 is a storey below the aircraft stands. Fit the transition
    # to the circular wall and allow the north apron to continue to the pier.
    radius = np.hypot(x - 9628, z - 5049)
    landside = smooth((radius - 191) / 29)
    north = smooth((z - 5130) / 100) * smooth((9515 - x) / 53)
    south = smooth((4876 - z) / 46) * smooth((9673 - x) / 56)
    level = 164.85 + 6.15 * np.maximum.reduce([landside, north, south])
    terrace((9348, 4837, 9615, 5160, 48), level)
    terrace((9522, 4943, 9725, 5212, 21), 164.85)
    terrace((9497, 5031, 9537, 5241, 18), 164.85)
    terrace((9640, 4907, 9746, 4980, 23), 164.85)
    # T3, Sheraton and the first parking level share a level entrance
    # terrace. The east side climbs gently towards Airport Road.
    terrace((9330, 5598, 9589, 5985, 38), 169.65 + 2.22 * smooth((x - 9498) / 72))
    terrace((9928, 5760, 10011, 5827, 26), 170.35)


def key(r):
    return (*r["p"][0], *r["p"][-1])


def road_profiles(patch):
    roads = list(patch.objects("roads"))
    table = {key(r): r for r in roads if r["kind"] not in {"rail", "footway", "path", "cycleway", "steps"}}
    ground = set()
    covered = {
        tuple(row[:4])
        for group, rows in PROFILES.items()
        if group not in ("cuttings", "tunnels")
        for row in rows
    }
    for k, r in table.items():
        if not r.get("layer") and k not in covered:
            ground.update((k[:2], k[2:]))
    groups = {}
    for name, rows in PROFILES.items():
        lines = []
        for x, z, u, v, *heights in rows:
            k = x, z, u, v
            r = table[k]
            p = np.asarray(r["p"])
            along = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
            # Preserve every survey node and bend. Intermediate nodes
            # bound the length of a rendered face on long straight sections.
            samples = np.linspace(0, along[-1], len(heights))
            d = np.unique(np.r_[along, samples, np.arange(0, along[-1], 15)])
            d = d[np.minimum(np.diff(d, append=np.inf), np.diff(d, prepend=-np.inf)) > 0.6]
            d = np.unique(np.r_[along, d])
            xs, zs = [np.interp(d, along, a) for a in p.T]
            h = np.interp(d, samples, heights)
            pts = np.round(np.column_stack((xs, zs, h)), 2).tolist()
            flags = int(k[:2] in ground) + 2 * int(k[2:] in ground)
            if r.get("oneway"):
                flags += 4
            lines.append([r["width"], flags, pts])
        groups[name] = lines
    return groups


def stamp(patch, y, line, radius, shoulder):
    """Paint an interpolated bed along a measured 3D polyline."""
    p = np.asarray(line)
    start = p.min(axis=0)[:2] - radius - shoulder
    end = p.max(axis=0)[:2] + radius + shoulder
    left, right = np.searchsorted(patch.u, [start[0], end[0]])
    bottom, top = np.searchsorted(patch.v, [start[1], end[1]])
    region = np.s_[bottom:top, left:right]
    dist = np.full(y[region].shape, np.inf)
    grade = y[region].copy()
    x, z = patch.x[region], patch.z[region]
    for (a, b, h), (u, v, q) in pairwise(p):
        dx, dz = u - a, v - b
        t = np.clip(((x - a) * dx + (z - b) * dz) / max(0.001, dx * dx + dz * dz), 0, 1)
        gap = np.hypot(x - a - t * dx, z - b - t * dz)
        closer = gap < dist
        grade[closer] = h + (q - h) * t[closer]
        dist = np.minimum(dist, gap)
    y[region] += smooth((radius + shoulder - dist) / shoulder) * (grade - y[region])


def approaches(patch, y, groups):
    for width, _, line in groups.pop("cuttings"):
        stamp(patch, y, line, width / 2 + 1.8, 7)
    # Keep every transition between a raised and a surface road flush.
    # At highway crossings a short blend avoids covering the lower road.
    for name, lines in groups.items():
        if name == "tunnels":
            continue
        for width, flags, line in lines:
            for bit, i in [(1, 0), (2, -1)]:
                if flags & bit:
                    x, z, h = line[i]
                    stamp(patch, y, [(x, z, h), (x, z, h)], max(5.6, width / 2 + 1), 9)


def tunnels(patch, y, lines):
    # The 1 m DTM describes the airside pavement above the tunnel. Sample
    # an undisturbed strip to either side of the portals before cutting.
    cap = y.copy()
    for width, _, line in lines:
        p = np.array(line)
        dx, dz = p[-1, :2] - p[0, :2]
        length = np.hypot(dx, dz)
        dx, dz = dx / length, dz / length
        x, z = p[:, :2].T
        offset = np.array([-24, -19, 19, 24])[:, None]
        h = map_coordinates(
            cap,
            [(z + offset * dx - patch.z0) / 4, (x - offset * dz - patch.x0) / 4],
            order=1,
            mode="nearest",
        )
        for node, top in zip(line, np.median(h, axis=0)):
            node.append(round(float(max(node[2] + 5.2, top)), 2))
        stamp(patch, y, p, width / 2 + 2.6, 6)


def relax(patch, y, groups):
    """Bound the grid-node gradient on roads while retaining side slopes."""
    main, drives = patch.edges()
    trunk = smooth((9 - main) / 6)
    near = np.maximum(trunk, smooth((7 - drives) / 5))
    y += near * (gaussian_filter(y, 0.9) - y) * 0.55
    limit = (0.32 - 0.213 * near - 0.037 * trunk) * 4
    # Do not smooth a bridge approach together with a different lower
    # roadway. Re-anchor both surfaces during relaxation.
    anchors = []
    for name, lines in groups.items():
        if name == "tunnels":
            continue
        for width, flags, line in lines:
            for bit, i in [(1, 0), (2, -1)]:
                if flags & bit:
                    x, z, h = line[i]
                    x0, z0 = round((x - patch.x0) / 4), round((z - patch.z0) / 4)
                    if 1 < x0 < len(patch.u) - 2 and 1 < z0 < len(patch.v) - 2:
                        anchors.append((np.s_[z0 - 1 : z0 + 2, x0 - 1 : x0 + 2], h))
    for _ in range(32):
        for a, bounds in [(y, limit), (y.T, limit.T)]:
            for i in (0, 1):
                left, right = a[i:-1:2], a[i + 1 :: 2]
                bound = np.minimum(bounds[i:-1:2], bounds[i + 1 :: 2])
                delta = right - left
                excess = (delta - np.clip(delta, -bound, bound)) * 0.5
                left += excess
                right -= excess
        for region, h in anchors:
            y[region] += 0.75 * (h - y[region])
    y[:] = gaussian_filter(y, 0.38)


def restore_roads(patch, y, groups):
    """Keep traversable longitudinal slopes under and between decks.

    A carriageway can regain six metres in a single 4 m sample if smoothing
    joins it to the overpass above. Fit heights at the actual road stations
    using the same split triangles as the client. This allows steep slopes
    on the embankments to either side without introducing steps on the road.
    """
    from scipy.sparse import csr_matrix, vstack
    from scipy.sparse.linalg import lsqr

    profiles = {tuple(row[:4]): row[4:] for row in PROFILES["cuttings"] + PROFILES["tunnels"]}
    covered = {
        tuple(row[:4])
        for group, rows in PROFILES.items()
        if group not in ("cuttings", "tunnels")
        for row in rows
    }
    coords = []
    for r in patch.objects("roads"):
        if key(r) in covered or r["kind"] in ("footway", "rail", "steps", "path", "cycleway", "track"):
            continue
        p = np.asarray(r["p"])
        if r["name"] not in ("Britannia Road East", "Infield Tunnel Road") and not np.any(
            (p[:, 0] > 9250) & (p[:, 0] < 10816) & (p[:, 1] > 4350) & (p[:, 1] < 6080)
        ):
            continue
        d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
        if d[-1] < 1:
            continue
        t = np.linspace(0, d[-1], int(np.ceil(d[-1] / 0.48)) + 1)
        x, z = [np.interp(t, d, a) for a in p.T]
        heights = profiles.get(key(r))
        target = np.interp(t, np.linspace(0, d[-1], len(heights)), heights) if heights else np.zeros_like(t)
        keep = (x > patch.u[0] + 8) & (x < patch.u[-1] - 8) & (z > patch.v[0] + 8) & (z < patch.v[-1] - 8)
        if keep.sum() < 2:
            continue
        # Account for the two lane centres on wider streets.
        angle = np.arctan2(np.gradient(x), np.gradient(z))
        for offset in [0, -r["width"] * 0.27, r["width"] * 0.27] if r["width"] >= 6.5 else [0]:
            a, b = x + offset * np.cos(angle), z - offset * np.sin(angle)
            distances = np.where(np.diff(t[keep]) < 3, np.diff(t[keep]), 0)
            coords.append(np.column_stack((a[keep], b[keep], target[keep], np.r_[distances, 0])))
    x, z, target, step = np.vstack(coords).T
    u, v = (x - patch.x0) / 4, (z - patch.z0) / 4
    i, j = u.astype(int), v.astype(int)
    a, b = u - i, v - j
    n = len(patch.u)
    k = i + j * n
    upper = a + b > 1
    nodes, indices = np.unique(np.column_stack((k + upper * (n + 1), k + 1, k + n)), return_inverse=True)
    weights = np.column_stack((abs(1 - a - b), np.where(upper, 1 - b, a), np.where(upper, 1 - a, b)))
    rows = csr_matrix((weights.ravel(), (np.repeat(np.arange(len(step)), 3), indices.ravel())))
    heights = y.ravel()[nodes]
    index = np.flatnonzero(step > 0)
    grades = (rows[index + 1] - rows[index]).multiply((1 / step[index])[:, None]).tocsr()
    known = target > 0
    derivative = grades @ heights
    portals = []
    for group, ways in groups.items():
        if group == "tunnels":
            continue
        for width, flags, points in ways:
            for bit, id in [(1, 0), (2, -1)]:
                if flags & bit:
                    x, z, h = points[id]
                    if not (patch.u[0] < x < patch.u[-1] and patch.v[0] < z < patch.v[-1]):
                        continue
                    iu, jv = (x - patch.x0) / 4, (z - patch.z0) / 4
                    i, j = int(iu), int(jv)
                    a, b = iu - i, jv - j
                    k = j * n + i
                    c = np.array([k + (1 + n) * (a + b > 1), k + 1, k + n])
                    where = np.searchsorted(nodes, c)
                    if np.all(where < len(nodes)) and np.array_equal(nodes[where], c):
                        w = [abs(1 - a - b), 1 - b if a + b > 1 else a, 1 - a if a + b > 1 else b]
                        portals.append((where, w, h))
    locations, weights, targets = zip(*portals)
    slots = csr_matrix(
        (np.ravel(weights), (np.repeat(np.arange(len(portals)), 3), np.ravel(locations))),
        shape=(len(portals), len(nodes)),
    )
    system = vstack((grades, rows[known] * 0.45, slots * 4), format="csr")
    rhs = np.r_[
        np.clip(derivative, -0.055, 0.055) - derivative,
        (target[known] - (rows @ heights)[known]) * 0.45,
        (targets - slots @ heights) * 4,
    ]
    solution = lsqr(system, rhs, damp=0.036, iter_lim=180)[0]
    y.ravel()[nodes] += np.clip(solution, -7, 7)


def rail():
    # The Terminal Link lines pass either side of the UP Express platforms
    # and converge onto a pair of guideways just west of the car park.
    link = []
    for line in LINK:
        strip = []
        for x, z in line:
            if z <= 5528:
                level = np.interp(
                    z,
                    [5065, 5125, 5229, 5344, 5438, 5528],
                    [186.75, 186.75, 185.75, 181.55, 179.56, 180.66],
                )
            elif z < 5808:
                level = np.interp(
                    z, [5528, 5598, 5650, 5720, 5750], [180.66, 183.12, 185.32, 187.9, 188.35]
                )
            else:
                level = np.interp(
                    z, [5808, 5830, 5870, 5938, 5965, 6005], [188.35, 188.08, 187.02, 185.2, 184.6, 183.43]
                )
            if z > 5750 and x > 9490:
                level = np.interp(
                    x,
                    [9490, 9530, 9570, 9617, 9686, 9805, 9870, 9932, 9950],
                    [184.6, 183.4, 182.16, 181.0, 179.45, 178.48, 178.42, 178.91, 179.2],
                )
            strip.append([x, z, round(float(level), 2)])
        link.append(strip)

    def up(x, z):
        if z < 5438 and x < 9560:
            return np.interp(
                z, [5128, 5230, 5283, 5344, 5400, 5438], [186.74, 186.74, 186.98, 187.54, 188.05, 189.1]
            )
        if x < 10940:
            return np.interp(
                x,
                [
                    9559,
                    9608,
                    9684,
                    9773,
                    9848,
                    9976,
                    10132,
                    10314,
                    10458,
                    10575,
                    10688,
                    10755,
                    10840,
                    10940,
                ],
                [
                    189.1,
                    190.6,
                    192.2,
                    193.6,
                    193.1,
                    190.3,
                    186.8,
                    182.6,
                    179.4,
                    176.8,
                    174.8,
                    174.4,
                    174,
                    173.35,
                ],
            )
        if z <= 6650:
            return np.interp(z, [6009, 6096, 6227, 6356, 6650], [173.35, 172.8, 172.1, 171.3, 169.8])
        return np.interp(
            x, [11179, 11195, 11214, 11238, 11268, 11296], [169.8, 169.5, 169.05, 168.41, 167.67, 167.06]
        )

    rail = []
    for tile in ["9_5", "10_5", "10_6", "11_6"]:
        data = json.loads((ROOT / f"public/districts/{tile}.json").read_text())
        for r in data["roads"]:
            if r["kind"] != "rail" or r.get("layer", 0) < 4:
                continue
            strip = []
            xy = np.array(r["p"])
            for a, b in pairwise(xy):
                n = int(np.ceil(np.linalg.norm(b - a) / 27))
                for x, z in np.linspace(a, b, n, endpoint=False):
                    strip.append([round(float(x), 2), round(float(z), 2), round(float(up(x, z)), 2)])
            x, z = r["p"][-1]
            strip.append([x, z, round(float(up(x, z)), 2)])
            rail.append([r["layer"], strip])
    return link, rail


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / ".cache/pearson-relief.json")
    parser.add_argument("--routes", type=Path, default=ROOT / "src/pearson-survey.json")
    parser.add_argument("--cache", type=Path)
    args = parser.parse_args()
    patch = Patch(7488, 3328, 8)
    raw = survey(patch, args.cache)
    groups = road_profiles(patch)
    y = prepare(patch, raw)
    airfield(patch, y)
    terminals(patch, y)
    approaches(patch, y, groups)
    tunnels(patch, y, groups["tunnels"])
    relax(patch, y, groups)
    # Preserve the internal clearances. Do not let the grade limiter
    # average the taxiway above with the very short side banks below it.
    for width, _, line in groups["tunnels"]:
        bed = np.array(line)[:, :3]
        stamp(patch, y, bed, width / 2 + 1.85, 8)
    restore_roads(patch, y, groups)
    # At a grade junction, lock the three vertices of the triangle that
    # carries the seam to the road datum. Leave nearby lower lanes alone.
    for name in ("arrivals", "departures", "exit"):
        for _, flags, line in groups[name]:
            for bit, id in [(1, 0), (2, -1)]:
                if flags & bit:
                    x, z, h = line[id]
                    i, j = int((x - patch.x0) // 4), int((z - patch.z0) // 4)
                    y[j : j + 2, i : i + 2] = h
    patch.write(args.output, y)
    groups["link"], groups["rail"] = rail()
    args.routes.write_text(json.dumps(groups, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()
