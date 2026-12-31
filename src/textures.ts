import { marketWindow } from './market-window.ts'
import { lakeshoreSigns } from './lakeshore-shops.ts'
import type { Scene } from '@babylonjs/core/scene.js'
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture.js'
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js'
import { random, type Building } from './world.ts'

function texture(
  scene: Scene,
  name: string,
  w: number,
  h: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
) {
  const tex = new DynamicTexture(name, { width: w, height: h }, scene, true, Texture.TRILINEAR_SAMPLINGMODE)
  paint(tex.getContext() as CanvasRenderingContext2D)
  tex.wrapU = tex.wrapV = Texture.CLAMP_ADDRESSMODE
  tex.update(true)
  return tex
}

// A group of small interleaved sprays of leaves. Instances form a 3D canopy around individual limbs.
export function leaves(scene: Scene) {
  return texture(scene, 'leaf clusters', 512, 512, (g) => {
    const r = random(8)
    for (let i = 0; i < 110; i++) {
      const t = i * 2.4,
        radius = 191 * Math.sqrt(r())
      const x = 256 + Math.cos(t) * radius,
        y = 249 + Math.sin(t) * radius
      const value = 98 + 72 * r() + (350 - y) * 0.18
      for (let j = 0; j < 37; j++) {
        const a = 6.28 * r(),
          d = 53 * Math.sqrt(r())
        const v = Math.round(value + 63 * (r() - 0.5))
        g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'
        g.beginPath()
        g.ellipse(
          x + Math.cos(a) * d,
          y + Math.sin(a) * d,
          3 + r() * 6,
          1.5 + r() * 3.5,
          r() * 3.14,
          0,
          6.283,
        )
        g.fill()
      }
    }
  })
}

export const labels = [
  'SAUGA',
  'Sussex Gate',
  'Hurontario St',
  'Burnhamthorpe Rd W',
  'Kariya Dr',
  'Duke of York Blvd',
  'City Centre Dr',
  'Confederation Pkwy',
  'Absolute Ave',
  'Square One Dr',
  'Living Arts Dr',
  'CIBC',
  'SYMCOR',
  'E X C H A N G E',
  'SQUAREONE',
  'Rathburn Rd W',
  'SQUARE ONE',
  'HOLT RENFREW',
  'HARRY ROSEN',
  'FOOD DISTRICT',
  'Simons',
  'Walmart  ✳',
  'MiWay',
  'BURNHAMTHORPE',
  'ABSOLUTE WORLD',
  'P1',
  'P2',
  '1',
  '3',
  '7',
  '8',
  '9',
]

// Additional destination panels share a second column of the sign atlas.
// Each row supplies its text, background, optional ink and optional typeface.
const route = ['#111820', '#ffac4d', 'bold 96px monospace'] as const
const destinations = [
  ['City Centre Transit Terminal', '#25292f'],
  ['MiWay', '#ec5e23', '#ffffff', 'italic bold 98px sans-serif'],
  ['17 N  HURONTARIO', ...route],
  ['3   BLOOR', ...route],
  ['8   CAWTHRA', ...route],
  ['40  PEARSON AIRPORT', ...route],
  ['GO Transit', '#047444'],
  ['Fares   •   Tickets', '#34332e'],
  ['SQUARE ONE  ↑', '#1463a5'],
  ['ABCDEFGHIJKLMNO', '#413a32'],
  ['OLD NAVY', '#16346a'],
  ['SPORTCHEK', '#39383a', '#ffffff', 'italic bold 94px sans-serif'],
  ['MOXIES', '#312f30'],
  ['aroma espresso bar', '#82543a'],
  ['indigo', '#6c4236'],
  ['UNIQLO', '#c51e22'],
  ['earls', '#201d1e', '#ffffff', '95px serif'],
  ['BMO', '#0653a4'],
  ['4', '#224653'],
  ['THE REC ROOM', '#2b292a'],
  ['Sheridan', '#d2dbe1', '#10243c', 'bold 92px serif'],
  ['Sheridan', '#232831', '#ffffff', 'bold 92px serif'],
  ['Hazel McCallion Campus', '#751c23'],
  ['SHERIDAN', '#005ca8'],
  ['CINEPLEX', '#152443'],
  ['CINEMAS', '#152443'],
  ['IMAX', '#071528', '#51c7ff'],
  ['UltraAVX', '#942620'],
  ['D-BOX', '#171921'],
  ['BOX OFFICE', '#10151b', '#ffe497'],
  ['NOW SHOWING', '#10151b', '#ffe497'],
  ['SSU  |  S', '#252931'],
]

export function signage(scene: Scene) {
  return texture(scene, 'Ontario signage', 2048, 4096, (g) => {
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (const [i, [label, back, ink, font]] of destinations.entries()) {
      g.save()
      g.translate(1024, i * 128)
      g.fillStyle = back
      g.fillRect(0, 0, 1024, 128)
      g.fillStyle = ink ?? '#ffffff'
      g.font = font ?? 'bold 95px sans-serif'
      if (i + 32 === 41) {
        for (const [j, letter] of [...label].entries()) g.fillText(letter, (j + 0.5) * 64, 65, 54)
      } else {
        g.translate(512, 68)
        g.scale((i + 32 === 50 ? 88 : 902) / g.measureText(label).width, 1)
        g.fillText(label, 0, 0)
      }
      g.restore()
    }
    for (const [i, label] of labels.entries()) {
      g.save()
      g.translate(0, 128 * i)
      if (i >= 11 && i <= 14) {
        g.fillStyle = ['#932537', '#d3d1c9', '#151724', '#000000'][i - 11]
        g.fillRect(0, 0, 1024, 128)
        g.fillStyle = i === 12 ? '#142e41' : '#ffffff'
        g.font = 'bold 92px sans-serif'
        g.translate(512, 68)
        if (i === 14) {
          const end = g.measureText('ONE').width
          g.font = '92px sans-serif'
          const start = g.measureText('SQUARE').width
          g.scale(872 / (start + end), 1)
          g.fillText('SQUARE', -end / 2, 0)
          g.font = 'bold 92px sans-serif'
          g.fillText('ONE', start / 2, 0)
        } else {
          g.scale(872 / g.measureText(label).width, 1)
          g.fillText(label, 0, 0)
        }
        g.restore()
        continue
      }
      if (i >= 16) {
        const digit = i >= 25
        g.fillStyle =
          ['#182731', '#26242a', '#18191c', '#000000', '#264540', '#0754a1', '#de521d', '#19232d', '#33434c'][
            i - 16
          ] || (i < 27 ? '#15649f' : '#224653')
        g.fillRect(0, 0, 1024, 128)
        g.fillStyle = '#f8f7ef'
        g.font = i === 17 || i === 18 ? '86px serif' : i === 16 ? '105px sans-serif' : 'bold 99px sans-serif'
        g.translate(512, 69)
        g.scale((digit ? 88 : 894) / g.measureText(label).width, 1)
        if (i === 19) {
          g.font = 'bold 99px sans-serif'
          g.lineWidth = 5
          g.strokeStyle = '#fafaf7'
          g.strokeText(label, 0, 0)
        } else g.fillText(label, 0, 0)
        g.restore()
        continue
      }
      g.fillStyle = i ? '#134482' : '#fafcff'
      g.fillRect(0, 0, 1024, 128)
      g.fillStyle = g.strokeStyle = i ? '#ffffff' : '#143983'
      g.lineWidth = i ? 4 : 7
      g.strokeRect(7, 5, 1010, 118)
      if (!i) {
        g.font = 'bold 25px sans-serif'
        g.fillText('ONTARIO', 512, 22)
        g.scale(2.8, 0.74)
        g.font = 'bold 93px monospace'
        g.fillText(label, 183, 93)
      } else {
        g.font = 'bold 92px sans-serif'
        g.fillText(label, 512, 66, 963)
      }
      g.restore()
    }
    // The narrow door-number decals in rows 25–31 use just the centre
    // 158 pixels. The left side can hold these smaller neighbourhood signs.
    const regional = [
      ['Paramount Fine Foods Centre', '#222930'],
      ['Erin Mills Town Centre', '#343a46'],
      ['MALTON', '#20344a'],
      ['Meadowvale Community Centre', '#f0eadc', '#273439'],
      ['SMALL ARMS', '#923729'],
      ['BRADLEY MUSEUM', '#593526'],
      ['PORT CREDIT', '#b61324'],
    ]
    for (const [i, [name, back, ink]] of regional.entries()) {
      g.save()
      g.translate(0, (25 + i) * 128)
      g.fillStyle = back
      g.fillRect(0, 0, 404, 128)
      g.fillStyle = ink ?? '#fff'
      g.font = 'bold 94px sans-serif'
      g.translate(202, 68)
      g.scale(364 / g.measureText(name).width, 1)
      g.fillText(name, 0, 0)
      g.restore()
    }
  })
}

// Draw the Ontario lane symbols as paths. A font-dependent arrow can
// turn into a replacement glyph or a coloured emoji on mobile devices.
function freewaySymbol(g: CanvasRenderingContext2D, id: number) {
  if (id !== 243 && id !== 244 && id !== 248 && id !== 249) return false
  const shape = (coords: number[]) => {
    g.beginPath()
    g.moveTo(coords[0], coords[1])
    for (let k = 2; k < coords.length; k += 2) g.lineTo(coords[k], coords[k + 1])
    g.closePath()
    g.fill()
  }
  if (id === 243) {
    // One through-and-exit arrow, followed by the exit-only lane.
    shape([
      114, 124, 114, 43, 23, 43, 150, 7, 276, 43, 183, 43, 183, 66, 379, 25, 321, 15, 533, 8, 485, 51, 438,
      39, 183, 93, 183, 124,
    ])
    shape([747, 124, 777, 68, 855, 30, 788, 23, 983, 7, 994, 54, 925, 44, 845, 79, 816, 124])
  } else if (id === 244) {
    for (const c of [185, 842]) {
      g.save()
      g.translate(c, 0)
      shape([-15, 9, 15, 9, 15, 69, 58, 35, 78, 55, 0, 124, -78, 55, -58, 35, -15, 69])
      g.restore()
    }
  } else if (id === 248) {
    shape([512, 4, 935, 36, 512, 68, 89, 36])
    g.fillStyle = '#182026'
    shape([512, 14, 817, 36, 512, 58, 207, 36])
    g.fillStyle = '#fff'
    shape([441, 74, 583, 74, 583, 101, 817, 101, 512, 125, 207, 101, 441, 101])
  } else {
    g.fillRect(186, 18, 134, 92)
    g.fillRect(704, 18, 134, 92)
    g.fillRect(302, 56, 418, 16)
  }
  return true
}

// Local wayfinding and street-level shop signs, starting at ID 71.
export function localSigns(scene: Scene) {
  const panels = [
    ['↑  TRANSIT TERMINAL', '#1f3543'],
    ['PARKING', '#175580'],
    ['ENTRANCE 3', '#21282c'],
    ['ENTRANCE 7', '#21282c'],
    ['BUS ONLY', '#303136'],
    ['STOP', '#be292d'],
    ['4033', '#22282e'],
    ['CHILDREN’S\nMEDICAL CENTRE', '#1c1d22', '#eee9dd'],
    ['Therapic Physiotherapy', '#245678'],
    ['TOWN & COUNTRY', '#000', '#ff4e38'],
    ['PHARMACY', '#175447'],
    ['ABSOLUTE TOWERS\nDENTAL CENTRE', '#635ca2', '#f3eaff'],
    ['4033  HURONTARIO', '#303640'],
    ['Morguard', '#b8b2a5', '#225da7'],
    ['55 City Centre Drive', '#f2f1ed', '#16181b'],
    ['Kariya Gate', '#134482'],
    ['Cooksville', '#18201f'],
    ['West Deck', '#171b1d'],
    ['East Deck', '#171b1d'],
    ['MILTON', '#131b1c', '#f47a26'],
    ['21  MILTON', '#121719', '#f7ad42'],
    ['28  CONFEDERATION', '#121719', '#f7ad42'],
    ['Passenger Pick-up', '#333b3c'],
    ['Buses only', '#aa282c'],
    ['Platform 1', '#303639'],
    ['Cooksville', '#225675'],
    ['Dundas St E', '#134482'],
    ['Dundas St W', '#134482'],
    ['HAKIM', '#22242a', '#ef5532'],
    ['Kusina', '#252b2e', '#ffdc83'],
    ['SUBWAY', '#12784d', '#ffe272'],
    ['Cooksville Library', '#085b95'],
    ['MIDNITE  PHARMACY', '#eeeee5', '#ce2825'],
    ['Banking Centre', '#932537'],
    ['RBC Royal Bank', '#00519d', '#fff9db'],
    ['Min-A-Mart', '#bd1738'],
    ['PAY2DAY', '#f6c60e', '#191c24'],
    ['DocuServe etc.', '#f8faf6', '#215692'],
    ['WirelessDirect', '#1d2c48', '#ecf3f8'],
    // Port Credit waterfront, 110-118
    ['SNUG HARBOUR', '#26524f'],
    ['PORT CREDIT HARBOUR MARINA', '#173947'],
    ['J.C. Saddington Park', '#15534e'],
    ['J.J. Plaus Park', '#15534e'],
    ['RIDGETOWN', '#5f3329', '#dad8bd'],
    ['CREDIT VILLAGE MARINA', '#16649a'],
    ['FOGH BOAT SUPPLIES', '#284884'],
    ['BRISTOL MARINE', '#f6f4e9', '#263973'],
    ['PORT CREDIT', '#b92136'],
    // Port Credit station and park, 119-127
    ['GO   Port Credit', '#121c20'],
    ['Port Credit', '#fafafa', '#15191c'],
    ['2   HURONTARIO', '#1c2020', '#ffb231'],
    ['PORT CREDIT MEMORIAL ARENA', '#c6c9c8', '#751526'],
    ['Port Credit Library', '#1c5b6e'],
    ['1', '#191f21'],
    ['2', '#191f21'],
    ['3', '#191f21'],
    ['Port Credit GO', '#185633'],
    // Lakeshore Road East, 128 onward
    ['ST. LAWRENCE', '#222323', '#ead596'],
    ['STARCH CO.', '#222323', '#ead596'],
    ...lakeshoreSigns,
    // Streetsville Village Square and the Queen Street South shops, 185–198
    ['Queen Street S', '#254a88'],
    ['Main Street', '#254a88'],
    ['Pearl Street', '#254a88'],
    ['MONTREAL HOUSE', '#f5efd8', '#552b22', 'serif'],
    ['Famous Barbers', '#1f1f20'],
    ['Salon Bardot', '#9f3134', '#f5efd8'],
    ['SPA', '#1b1a1a'],
    ['GOODFELLAS', '#192622', '#f5efd8', 'serif'],
    ['Main Street Music', '#2b5341', '#f5efd8'],
    ['BEAVERTAILS', '#af262d'],
    ['Murphy’s', '#96352b', '#f5efd8'],
    ['THE SHOP FOR ALL REASONS', '#f5efd8', '#233135', 'serif'],
    ['STREETSVILLE', '#151b20', '#edc680', 'serif'],
    ['THE FRANKLIN HOUSE', '#611e21', '#edc680', 'serif'],
    // Streetsville GO, public buildings and William Street, 199–206
    ['GO   Streetsville', '#f7f7f4', '#14542d'],
    ['Streetsville', '#181a1c'],
    ['21  MILTON', '#252526', '#ffaf31'],
    ['Vic Johnston Community Centre', '#34312e'],
    ['Streetsville Pool', '#125588'],
    ['Streetsville Memorial Park', '#125588'],
    ['St. Andrew’s Presbyterian Church', '#f9f9f2', '#163662'],
    ['STREETSVILLE', '#f4ebd4', '#1a1918', 'serif'],
  ]
  // Keep district ranges independent when a shop or route changes name.
  const absolute = [
    ['ABSOLUTE\nMEDI SPA', '#202126', '#eadfcd', 'serif', 'italic'],
    ['', '#ffedcb'],
    ['', '#ffedcb'],
    ['4033', '#000', '#d82218'],
    ['MARKET', '#000', '#ff4e38'],
    ['FARMS', '#000', '#ff4e38'],
  ]
  absolute.forEach((panel, i) => (panels[207 - 71 + i] = panel))
  const freeway = [
    ['Winston Churchill\nBoulevard', '#00756b'],
    ['Erin Mills\nParkway', '#00756b'],
    ['111', '#00756b'],
    ['112', '#00756b'],
    ['EXIT / SORTIE', '#fac312', '#202020'],
    ['', '#00756b'],
    ['', '#fac312', '#161616'],
    ['407 ETR    WEST / OUEST   1 km\nExpress Toll Route   EAST / EST   2 km', '#173e81'],
    ['Erin Mills Parkway\n1 km', '#00756b'],
    ['Mavis Rd.\nCentre View Dr.\n4 km', '#00756b'],
    ['', '#182026'],
    ['H', '#185496'],
    ['Do Not\nCross\nNe pas\ntraverser', '#fafaf4', '#161916'],
  ]
  freeway.forEach((panel, i) => (panels[238 - 71 + i] = panel))
  const pearson = [
    ['NAV CANADA', '#174f83'],
    ['Skyservice', '#e7e8e5', '#921427'],
    ['AIR CANADA   CARGO', '#ececeb', '#8b1725'],
    ['Lufthansa', '#e4e5e2', '#142541'],
    // Toronto Pearson terminals, curb and passenger bridges 256–279
    ['TERMINAL  1', '#195d9c'],
    ['TERMINAL  3', '#195d9c'],
    ['Arrivals  |  Arrivées', '#1a5797'],
    ['Departures  |  Départs', '#1a5797'],
    ['P  Garage', '#1a5797'],
    ['AIR CANADA', '#173878'],
    ['Canada', '#ffda38', '#171d28'],
    ['International  |  USA', '#cbeb33', '#1f2833'],
    ['Taxis  |  Limousines', '#323842'],
    ['Sheraton', '#f3f1eb', '#ad2639', 'serif'],
    ['TTC', '#da1733'],
    ['Terminal Link  →', '#87225d'],
    ['Toronto Pearson', '#1a658e'],
    ['WestJet', '#00577c'],
    ['Buses  |  Autocars', '#153754'],
    ['9', '#202735'],
    ['A', '#282d30', '#b5ef48'],
    ['B', '#282d30', '#b5ef48'],
    ['C', '#282d30', '#b5ef48'],
    ['D', '#282d30', '#b5ef48'],
    ['E', '#282d30', '#b5ef48'],
    ['F', '#282d30', '#b5ef48'],
    ['Ride app pickup', '#008058'],
    ['38', '#1a3560'],
  ]
  pearson.forEach((panel, i) => (panels[252 - 71 + i] = panel))
  const erinMills = [
    ['ERIN MILLS\nTOWN CENTRE', '#000'],
    ...['A', 'B', 'C', 'D', 'E'].map((label) => [label, '#c4c8c8', '#171719']),
    ['SHOPPERS\nDRUG MART', '#bd1528'],
    ['CINEPLEX\nJUNXION', '#000'],
    ['TURTLE JACK’S', '#171718', '#d42f25'],
    ['Marshalls', '#162647'],
    ['Walmart', '#17589e'],
    ['Erin Mills Town Centre', '#c94d15'],
    ['E M E R G E N C Y', '#000', '#fa3028'],
    ['Credit Valley Hospital', '#1666a3'],
    ['Main Entrance', '#44474b'],
    ['AMBULATORY CARE CENTRE', '#f1f1ef', '#7f263f'],
    ['Women’s & Children’s', '#235b99'],
    ['Richard and Annette Bloch\nCANCER SURVIVORS PARK', '#fbf5e4', '#282a2d'],
    ['P', '#21638b'],
    ['48  ERIN MILLS', '#151613', '#ffb341'],
  ]
  erinMills.forEach((panel, i) => (panels[280 - 71 + i] = panel))
  panels[326 - 71] = ['Peel Paramedic Services', '#ffffff', '#22457e']
  const malton = [
    ['WESTWOOD SQUARE', '#dee7e8', '#1d2836'],
    ['SHOPS', '#424349', '#fdfdfe'],
    ['DOLLARAMA', '#17583e', '#ffe547'],
    ['Fit4Less', '#333946', '#f6dc39'],
    ['FreshPro FOODMART', '#b6ccd0', '#4d3675'],
    ['CHALO! FRESHCO', '#292829', '#e4ef53'],
    ['Westwood Mall Terminal', '#192339'],
    ['7   AIRPORT', '#171718', '#ffad24'],
    ['Scotiabank', '#e5e4df', '#d72328'],
    ['POPEYES', '#b73c23', '#fff'],
    ['619', '#b7bec0', '#10171e'],
    ['Malton', '#f6f6ef', '#101713'],
    ['VIA   Malton', '#30425e'],
    ...['1', '2', '3'].map((n) => [n, '#21272c']),
    ['Malton', '#185633'],
    ['Exit / Sortie →', '#185633'],
    ['12', '#24457d', '#f7c859'],
    ['♿', '#2367a6'],
    ['Malton GO', '#101b1c'],
    ['DANGER', '#fff', '#cb151e'],
    ['GO', '#f8faf4', '#01a153'],
    ['31   UNION', '#161615', '#ffad24'],
    ['RCAF', '#b7bec0', '#10171e'],
    ['TATTOO', '#a49f99', '#211d22'],
  ]
  malton.forEach((panel, i) => (panels[300 - 71 + i] = panel))
  panels[349 - 71] = ['PUNJABI', '#b9b4af', '#be1f2e']
  panels[401 - 71] = ['TRINITY\nUNITED\nCHURCH', '#913837']
  const civic = [
    ...['HAZEL', 'McCALLION', 'CENTRAL', 'LIBRARY'].map((name) => [name, '#000']),
    ['LAC', '#fff'],
    ['Living\nArts\nCentre', '#fff', '#17171c'],
    ['MISSISSAUGA', '#152853'],
    ['CELEBRATION SQUARE', '#171719'],
    ['M', '#bf2235'],
    ['M', '#1957ac'],
    ['THE QUEEN ELIZABETH II JUBILEE GARDEN', '#f2ecda', '#293133'],
  ]
  civic.forEach((panel, i) => (panels[455 - 71 + i] = panel))
  const university = [
    ['UNIVERSITY OF TORONTO MISSISSAUGA', '#faf6e5', '#182d53'],
    ...[
      'U of T',
      'William G. Davis Building',
      'Hazel McCallion Academic Learning Centre',
      'Innovation Complex',
      'Kaneff Centre',
      'CCT',
      'Instructional Centre',
      'Terrence Donnelly Health Sciences Complex',
      'Student Centre',
      'Maanjiwe nendamowinan',
      'Deerfield Hall',
      'UTM',
    ].map((name) => [name, '#142b51']),
    ['Erindale Park', '#efe5cb', '#254464'],
    ['David Culham Trail', '#235941'],
    ['Erindale', '#f6f4ed', '#1a1919'],
    ['Erindale GO', '#185633'],
    ['Mississauga', '#9b988f'],
    ['21A  MILTON', '#191b1a', '#ffb22e'],
    ['5', '#222724'],
    ...['9  RATHBURN', '101  DUNDAS EXPRESS', '44  MISSISSAUGA RD'].map((n) => [n, '#181913', '#ffae2b']),
    ['WELLS FARGO', '#13234a', '#efd14c'],
  ]
  university.forEach((panel, i) => (panels[402 - 71 + i] = panel))
  const waterfront = [
    ['RATTRAY MARSH\nCONSERVATION AREA', '#235337'],
    ['KNOLL TRAIL', '#533d31', '#fbf1d7'],
    ['WATERFRONT TRAIL', '#533d31', '#fbf1d7'],
    ['JACK DARLING\nMEMORIAL PARK', '#184366'],
    ['BRADLEY\nMUSEUM', '#26503e', '#fbf3d3'],
    ['PARAMEDICS', '#213d61'],
    ['THE ANCHORAGE', '#26503e', '#fbf3d3'],
  ]
  waterfront.forEach((panel, i) => (panels[448 - 71 + i] = panel))
  const speck = [
    ['SYMCOR', '#000', '#384952'],
    ['Scotiabank', '#000', '#eb182e'],
    ['Desjardins', '#000', '#00915b'],
    ['intact', '#000', '#343b43'],
    ['element', '#000', '#293e58'],
    ['goeasy', '#000', '#446d9b'],
    ['mec', '#191d25'],
    ['Mississauga\nExecutive\nCentre', '#191d25'],
    ...['1', '2', '3', '4'].map((n) => [n, '#181f27']),
    ['CIBC', '#ad172a'],
    ['BLONDIES', '#eeaca2', '#221920'],
    ['1 CITY CENTRE', '#28303a'],
    ['33', '#115393'],
    ['RBC Royal Bank', '#00539b'],
    ['Pharmasave', '#a43037'],
    ['Robert Speck', '#24282e'],
    ['Robert Speck Pkwy', '#236447'],
    ['Hurontario St', '#236447'],
    ['P   ↓', '#18629c'],
  ]
  speck.forEach((panel, i) => (panels[426 - 71 + i] = panel))
  const lakeview = [
    ['LAKEFRONT\nPROMENADE MARINA', '#183e5c'],
    ...['A', 'B', 'C'].map((n) => [n + ' • DOCK', '#183e5c']),
    ['FUEL DOCK', '#c63731'],
    ['PEEL REGIONAL POLICE\nMARINE UNIT', '#192d4e'],
    ['PORT CREDIT\nYACHT CLUB', '#f8f9ef', '#15345b'],
    ['PCYC', '#142c49'],
    ['LAKEFRONT\nPROMENADE PARK', '#235639'],
    ['PARKING • P', '#195c92'],
    ['WASHROOMS', '#222d32'],
    ['MISSISSAUGA\nSAILING CLUB', '#f8f9ef', '#15345b'],
    ['SMALL ARMS\nINSPECTION BUILDING', '#24262d'],
    ['1352', '#78332a'],
    ['ARSENAL LANDS', '#235639'],
    ['WATERFRONT TRAIL', '#235639'],
    ['CHARTROOM', '#183e5c'],
  ]
  lakeview.forEach((panel, i) => (panels[381 - 71 + i] = panel))
  const clarkson = [
    ['Clarkson', '#edb747', '#161714'],
    ['Clarkson Station', '#f6f6ef', '#181919'],
    ['P', '#176b99'],
    ['Clarkson GO', '#185633'],
    ['110  UNIVERSITY EXPRESS', '#161615', '#ffad24'],
    ['23   LAKESHORE', '#161615', '#ffad24'],
    ['18C  HAMILTON', '#161615', '#ffad24'],
    ['Exit / Sortie →', '#185633'],
    ...['4', '7', 'E', '9'].map((n) => [n, '#21272c']),
    ['10', '#24457d', '#f7c859'],
    ['PRESTO', '#78ad37'],
    ['Station Access', '#185633'],
    ['Parking / Stationnement', '#185633'],
  ]
  clarkson.forEach((panel, i) => (panels[350 - 71 + i] = panel))
  const squareOne = [
    ['simons', '#000', '#048d75'],
    ['Walmart', '#000'],
    ['Supercentre', '#000', '#ffd23c'],
    ['Health', '#000'],
    ['Save money.', '#000'],
    ['Live better.', '#000', '#ffd23c'],
    ['EATS & ENTERTAINMENT', '#000'],
    ['THE REC ROOM', '#000'],
    ['MADO', '#000', '#2361ae'],
    ['BMO', '#000', '#fff', 'serif'],
    ['REDS', '#000', '#ff4336'],
    ['SPORTCHEK', '#000'],
    ['8', '#000'],
    ['9', '#000'],
    ['Entrance 8', '#000'],
    ['Entrance 9', '#000'],
    ['COACH', '#000', '#fff', 'serif'],
    ['P4  ↓', '#111'],
    ['2', '#000'],
    ['5', '#000'],
    ['6', '#000'],
    ['P5', '#335063'],
  ]
  squareOne.forEach((panel, i) => (panels[327 - 71 + i] = panel))
  const foodDistrict = [
    ['THE', '#000'],
    ['LA CARNITA', '#000', '#f47c37'],
    ['1', '#000'],
    ['SQUARE ONE', '#000'],
    ['PÜR & SIMPLE', '#fff', '#2c2d2e'],
    ['2.03 m', '#111'],
    ['Canada Trust', '#254439'],
    ['Entrance 1', '#212526'],
    ['K I T C H E N  +  B A R', '#201d1e'],
  ]
  foodDistrict.forEach((panel, i) => (panels[366 - 71 + i] = panel))
  const meadowvale = [
    ['MEADOWVALE TOWN CENTRE', '#d4dde0', '#144482'],
    ['metro', '#48555c', '#e41b28', 'sans-serif', 'italic'],
    ['Dollar Store', '#ac1e29', '#fff', 'sans-serif', 'italic'],
    ['GoodLife FITNESS', '#bc2430'],
    ['SHOPPERS DRUG MART', '#a72c35'],
    ['LCBO', '#25342b'],
    ['CANADIAN TIRE', '#ab171a'],
    ['Tim Hortons', '#dfb997', '#da202e', 'serif', 'italic'],
    ['McDonald’s', '#37302b'],
    ['Swiss Chalet', '#921a15', '#ffcf2b'],
    ['TD', '#128533'],
    ['THE BEER STORE', '#252627', '#edc778'],
    ['Meadowvale Professional Centre', '#f8f2d6', '#81221c'],
    ['Meadowvale Town Centre Terminal', '#333539', '#efe7d3'],
    ['90   TERRAGAR', '#161615', '#ffad24'],
    ['KFC', '#af1f24'],
    ['Winston Churchill Medical Centre', '#204875'],
    ['Cora', '#fdcf13', '#3c7716'],
    ['Pizza Pizza', '#ec701d'],
    ['109  MEADOWVALE EXPRESS', '#161615', '#ffad24'],
    ['Meadowvale', '#f7f7f4', '#1b1d1e'],
    ['Meadowvale', '#15191c'],
    ['Meadowvale GO', '#185633'],
    ['Lake Aquitaine Park', '#125588'],
    ['Meadowvale\nCommunity Centre\n& Library', '#fff', '#2f3031'],
  ]
  meadowvale.forEach((panel, i) => (panels[213 - 71 + i] = panel))
  return texture(scene, 'Local signs', 2048, 4096, (g) => {
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (const [i, panel] of panels.entries()) {
      if (!panel) continue
      const [name, back, ink, family, style] = panel
      g.save()
      // Keep the market windows in the wide column. Reserve the lower
      // quarter of the atlas for another 128 signs without a larger texture.
      // See city.frag for the matching UV transform.
      const column = Math.floor(i / 64)
      if (i >= 384) {
        const j = i - 384
        if (j >= 128) throw new Error('Local sign atlas is full')
        g.translate(Math.floor(j / 16) * 256, 3072 + (j % 16) * 64)
        g.scale(0.25, 0.5)
      } else {
        g.translate(320 * column + (column > 2 ? 128 : 0), (i % 64) * 48)
        g.scale((column === 2 ? 448 : 320) / 1024, 48 / 128)
      }
      if (i === 208 - 71 || i === 209 - 71) {
        marketWindow(g, i - (208 - 71))
        g.restore()
        continue
      }
      g.fillStyle = back
      g.fillRect(0, 0, 1024, 128)
      g.fillStyle = ink ?? '#fff'
      if (i + 71 === 459) {
        g.font = 'bold 127px sans-serif'
        for (const [j, c] of ['#bd2140', '#1a72b2', '#71447d'].entries()) {
          g.fillStyle = c
          g.fillText('LAC'[j], 256 + j * 256, 69, 231)
        }
        g.restore()
        continue
      }
      if (i + 71 === 460) {
        g.textAlign = 'left'
        g.font = 'bold 36px sans-serif'
        g.scale(4.3, 1)
        for (const [j, line] of name.split('\n').entries()) g.fillText(line, 18, 24 + j * 39)
        g.restore()
        continue
      }
      if (freewaySymbol(g, i + 71)) {
        g.restore()
        continue
      }
      const lines = name.split('\n')
      g.font = (style ? style + ' ' : '') + 'bold 94px ' + (family ?? 'sans-serif')
      g.translate(512, 64)
      g.scale(
        Math.min(2.4, 906 / Math.max(...lines.map((line) => g.measureText(line).width))),
        1 / lines.length,
      )
      for (const [j, line] of lines.entries()) g.fillText(line, 0, (j - (lines.length - 1) / 2) * 121 + 4)
      g.restore()
    }
  })
}

// Refresh a single shadow atlas as the player moves. The sharp, local depth
// map handles close objects and this layer extends shadows across whole blocks.
export function blockShadows(
  scene: Scene,
  buildings: Building[],
  x = 180,
  z = 100,
  span = 2304,
  reuse?: DynamicTexture,
) {
  const pixels = span === 2304 ? 2048 : 1024
  function paint(ctx: CanvasRenderingContext2D) {
    ctx.save()
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, pixels, pixels)
    const scale = pixels / span
    ctx.setTransform(scale, 0, 0, -scale, (span / 2 - x) * scale, (span / 2 + z) * scale)
    // Red stores present-day shadows. Green omits the Exchange towers
    // for the 2022 aerial. Additive coverage preserves overlapping shadows.
    ctx.globalCompositeOperation = 'lighter'
    for (const { p, holes = [], height, kind } of buildings) {
      ctx.fillStyle = kind === 'exchange' ? '#f00' : '#fff'
      if (Math.max(Math.abs(p[0][0] - x), Math.abs(p[0][1] - z)) > span * 0.5 + 380) continue
      const u = (height * 82) / 130,
        v = (height * 62) / 130
      ctx.beginPath()
      for (const ring of [p, ...holes]) {
        ctx.moveTo(ring[0][0] + u, ring[0][1] + v)
        for (const [x, z] of ring) ctx.lineTo(x + u, z + v)
        ctx.closePath()
      }
      ctx.fill('evenodd')
      // Use the same winding on every face so overlapping shadows add.
      ctx.beginPath()
      for (const ring of [p, ...holes])
        for (let i = 0; i < ring.length; i++) {
          const [x, z] = ring[i],
            [a, b] = ring[(i + 1) % ring.length]
          ctx.moveTo(x, z)
          if ((a - x) * v > (b - z) * u) ctx.lineTo(a, b)
          else ctx.lineTo(x + u, z + v)
          ctx.lineTo(a + u, b + v)
          if ((a - x) * v > (b - z) * u) ctx.lineTo(x + u, z + v)
          else ctx.lineTo(a, b)
          ctx.closePath()
        }
      ctx.fill()
    }
    ctx.restore()
  }
  if (reuse) {
    paint(reuse.getContext() as CanvasRenderingContext2D)
    reuse.update(true)
    return reuse
  }
  return texture(scene, 'city ground shadows', pixels, pixels, paint)
}
