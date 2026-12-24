import { GeographyChart, type GeographySpec } from "@0xjimmy/preact-ui-components";
import type { ChartExample } from "./contract";

// Simplified outlines for the gallery. All measurements are illustrative.
type Point = readonly [number, number];
function shape(id: string, ...outline: Point[]) {
  return { id, outline };
}

const australia = [
  shape(
    "wa",
    [129, -14.8],
    [129, -31.7],
    [125, -32.5],
    [123, -34],
    [119, -34.5],
    [117, -35.1],
    [115, -34.3],
    [115.7, -31.7],
    [114, -28],
    [113.2, -26],
    [114.2, -25.6],
    [113.6, -22.1],
    [115, -21.4],
    [119, -20],
    [121, -19],
    [122, -17.5],
    [123, -16],
    [123.6, -16.9],
    [124.2, -14.8],
    [126.7, -13.8],
    [128, -15.4],
  ),
  shape(
    "nt",
    [129, -14.8],
    [130.5, -13.6],
    [130.9, -12.2],
    [132, -12.3],
    [132.6, -11.2],
    [134, -12.1],
    [136.7, -11.9],
    [137, -12.5],
    [135.6, -14.8],
    [138, -16.5],
    [138, -26],
    [129, -26],
  ),
  shape(
    "sa",
    [129, -26],
    [141, -26],
    [141, -38],
    [139.5, -36],
    [138.1, -35.5],
    [138.4, -34.5],
    [137.8, -33.8],
    [137.5, -35],
    [136.8, -34.8],
    [137.7, -32.5],
    [135.7, -34.8],
    [134.5, -33.3],
    [132, -32],
    [129, -31.7],
  ),
  shape(
    "qld",
    [138, -16.5],
    [140, -17.6],
    [141.2, -17.4],
    [141.8, -16],
    [141.5, -13.9],
    [142.5, -10.6],
    [143.6, -12.7],
    [143.7, -14.3],
    [145.4, -15.5],
    [146, -18],
    [147.5, -19.5],
    [149, -20.3],
    [150.2, -22.4],
    [152.9, -24.8],
    [153.5, -28.2],
    [151.8, -28.9],
    [150, -28.5],
    [149, -29],
    [141, -29],
    [141, -26],
    [138, -26],
  ),
  shape(
    "nsw",
    [141, -29],
    [149, -29],
    [150, -28.5],
    [151.8, -28.9],
    [153.5, -28.2],
    [153, -30.8],
    [152.5, -32.5],
    [151.3, -33.8],
    [150.2, -36],
    [150, -37.5],
    [148, -36.5],
    [147, -36],
    [145.7, -36],
    [144.4, -35.1],
    [143, -34.8],
    [141, -34],
  ),
  shape(
    "vic",
    [141, -34],
    [143, -34.8],
    [144.4, -35.1],
    [145.7, -36],
    [147, -36],
    [148, -36.5],
    [150, -37.5],
    [147.7, -38],
    [146.4, -39.1],
    [145, -38.2],
    [144.5, -38.1],
    [143.5, -38.9],
    [141, -38],
  ),
  shape("tas", [144.6, -40.7], [146.6, -41.2], [148.3, -40.8], [148, -42.5], [146.7, -43.6], [145.3, -42.8]),
];

const coverage = {
  kind: "choropleth",
  unit: "%",
  domain: [0, 100],
  land: australia,
  rows: [
    { id: "wa", label: "Western Australia", at: [121, -24.5], tag: "WA", value: 76 },
    { id: "nt", label: "Northern Territory", at: [133.5, -20.5], tag: "NT", value: 18 },
    { id: "sa", label: "South Australia", at: [135, -29.5], tag: "SA", value: 42 },
    { id: "qld", label: "Queensland", at: [145, -23.5], tag: "QLD", value: 60 },
    { id: "nsw", label: "New South Wales and ACT", at: [146.5, -32], tag: "NSW", value: 92 },
    { id: "vic", label: "Victoria", at: [145, -37.3], tag: "VIC", value: 33 },
    { id: "tas", label: "Tasmania", at: [146.5, -42], tag: "TAS", tagSide: "east", value: 68 },
  ],
} as const satisfies GeographySpec;

const perth = { at: [115.9, -32], tag: "PER" } as const;
const darwin = { at: [130.8, -12.5], tag: "DRW", tagSide: "west" } as const;
const brisbane = { at: [153, -27.5], tag: "BNE", tagSide: "east" } as const;
const sydney = { at: [151.2, -33.9], tag: "SYD", tagSide: "east" } as const;
const adelaide = { at: [138.6, -34.9], tag: "ADL" } as const;
const counts = {
  kind: "symbol",
  unit: "parcels",
  land: australia,
  rows: [
    { ...sydney, id: "syd", label: "Sydney", value: 640 },
    { ...perth, id: "per", label: "Perth", value: 360 },
    { ...darwin, id: "drw", label: "Darwin", value: 160 },
    { ...brisbane, id: "bne", label: "Brisbane", value: 250 },
    { ...adelaide, id: "adl", label: "Adelaide", value: 90 },
  ],
} as const satisfies GeographySpec;

const flights = {
  kind: "route",
  unit: "flights",
  land: australia,
  rows: [
    { id: "ps", label: "Perth to Sydney", from: perth, to: sydney, value: 48 },
    { id: "dp", label: "Darwin to Perth", from: darwin, to: perth, value: 22 },
    { id: "bd", label: "Brisbane to Darwin", from: brisbane, to: darwin, value: 15 },
    { id: "sb", label: "Sydney to Brisbane", from: sydney, to: brisbane, value: 64 },
    { id: "ab", label: "Adelaide to Brisbane", from: adelaide, to: brisbane, value: 28 },
  ],
} as const satisfies GeographySpec;

const wind = {
  kind: "rose",
  unit: "%",
  sectorDegrees: 22.5,
  rows: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"].map((id, i) => ({
    id,
    label: `From ${id}`,
    bearing: i * 22.5,
    value: [7, 10, 13, 5, 3, 2, 2, 3, 4, 6, 9, 15, 10, 5, 3, 3][i]!,
  })),
} as const satisfies GeographySpec;

const currents = {
  kind: "vector",
  unit: "kn",
  rows: Array.from({ length: 45 }, (_, i) => {
    const x = (i % 9) - 4,
      y = 2 - Math.floor(i / 9);
    const lon = 159 + 1.25 * x,
      lat = -37 + y;
    const east = 1.2 * y + 0.4,
      north = -x * 0.65;
    return {
      id: String(i),
      label: `${lon}°E ${-lat}°S`,
      at: [lon, lat] as const,
      bearing: (Math.round((Math.atan2(east, north) * 180) / Math.PI) + 360) % 360,
      value: Math.round(Math.hypot(east, north) * 10) / 10,
    };
  }),
} as const satisfies GeographySpec;

const world = [
  shape(
    "africa",
    [-17, 15],
    [-13, 27],
    [-5, 36],
    [10, 37],
    [12, 33],
    [20, 32],
    [25, 31],
    [32, 31],
    [37, 20],
    [43, 11],
    [51, 12],
    [48, 5],
    [41, -2],
    [40, -12],
    [35, -19],
    [33, -26],
    [27, -33],
    [19, -35],
    [14, -29],
    [11, -17],
    [13, -10],
    [9, 1],
    [5, 5],
    [-4, 5],
    [-10, 4],
    [-16, 11],
  ),
  shape(
    "eurasia",
    [-9, 36],
    [-9, 43],
    [-1, 44],
    [-5, 48],
    [4, 51],
    [9, 55],
    [12, 54],
    [21, 58],
    [24, 65],
    [16, 59],
    [6, 58],
    [5, 62],
    [18, 69],
    [30, 71],
    [40, 67],
    [43, 68],
    [50, 65],
    [66, 69],
    [80, 73],
    [100, 77],
    [113, 73],
    [124, 72],
    [141, 73],
    [163, 69],
    [190, 66],
    [178, 62],
    [161, 60],
    [157, 51],
    [155, 59],
    [141, 54],
    [139, 46],
    [129, 41],
    [128, 35],
    [121, 40],
    [120, 34],
    [122, 30],
    [116, 23],
    [109, 21],
    [106, 19],
    [109, 12],
    [105, 9],
    [100, 14],
    [104, 2],
    [99, 6],
    [96, 16],
    [90, 22],
    [85, 20],
    [80, 13],
    [77, 8],
    [72, 20],
    [67, 24],
    [58, 26],
    [54, 27],
    [57, 23],
    [51, 16],
    [44, 12],
    [39, 21],
    [35, 29],
    [32, 31],
    [36, 36],
    [28, 36],
    [26, 40],
    [23, 37],
    [20, 40],
    [15, 44],
    [18, 40],
    [16, 38],
    [12, 43],
    [8, 44],
    [3, 42],
    [0, 38],
  ),
  shape("britain", [-6, 50], [0, 51], [1, 53], [-3, 58], [-6, 58], [-5, 55], [-3, 53]),
  shape("madagascar", [49, -12], [50, -16], [47, -25], [44, -23], [44, -17]),
  shape(
    "north",
    [-168, 66],
    [-157, 71],
    [-140, 70],
    [-123, 70],
    [-114, 68],
    [-96, 72],
    [-84, 68],
    [-95, 61],
    [-83, 53],
    [-78, 56],
    [-78, 62],
    [-64, 59],
    [-57, 51],
    [-68, 47],
    [-65, 44],
    [-74, 40],
    [-80, 33],
    [-80, 25],
    [-84, 29],
    [-91, 29],
    [-97, 26],
    [-95, 19],
    [-87, 22],
    [-83, 15],
    [-79, 9],
    [-77, 8],
    [-82, 8],
    [-92, 15],
    [-104, 20],
    [-114, 32],
    [-118, 33],
    [-124, 42],
    [-124, 49],
    [-133, 55],
    [-145, 60],
    [-153, 59],
    [-165, 55],
    [-160, 60],
  ),
  shape(
    "south",
    [-80, 8],
    [-72, 12],
    [-62, 10],
    [-50, 1],
    [-35, -6],
    [-39, -17],
    [-43, -23],
    [-49, -27],
    [-54, -34],
    [-61, -39],
    [-66, -48],
    [-65, -55],
    [-73, -53],
    [-75, -44],
    [-71, -32],
    [-70, -19],
    [-77, -12],
    [-81, -5],
  ),
  shape("greenland", [-53, 60], [-59, 67], [-58, 76], [-73, 79], [-47, 84], [-19, 81], [-22, 71], [-42, 62]),
  shape(
    "australia",
    [113, -22],
    [121, -18],
    [128, -14],
    [133, -11],
    [137, -12],
    [136, -15],
    [141, -18],
    [142, -11],
    [146, -18],
    [153, -26],
    [151, -34],
    [147, -39],
    [141, -38],
    [137, -34],
    [134, -33],
    [130, -32],
    [117, -35],
  ),
  shape("japan", [130, 31], [134, 34], [140, 37], [142, 44], [145, 44], [141, 35], [136, 33]),
  shape("nz", [173, -34], [178, -38], [174, -42], [168, -47], [166, -45], [172, -41], [175, -39]),
  shape("borneo", [109, 1], [117, 7], [119, 1], [116, -4], [110, -3]),
  shape("guinea", [131, -1], [141, -2], [151, -10], [141, -8], [137, -5]),
  shape("java", [105, -6], [114, -7], [116, -9], [106, -8]),
  shape("sumatra", [95, 6], [102, 1], [106, -6], [101, -3]),
];

const london = { at: [-0.1, 51.5], tag: "London" } as const;
const cape = { at: [18.4, -33.9], tag: "Cape Town" } as const;
const singapore = { at: [103.8, 1.3], tag: "Singapore" } as const;
const tokyo = { at: [139.7, 35.7], tag: "Tokyo" } as const;
const york = { at: [-74, 40.7], tag: "New York" } as const;
const lax = { at: [-118.4, 34], tag: "Los Angeles" } as const;
const globe = {
  kind: "globe",
  unit: "flights",
  land: world,
  longitude: 49,
  rows: [
    { id: "ls", label: "London to Singapore", from: london, to: singapore, value: 36 },
    { id: "cl", label: "Cape Town to London", from: cape, to: london, value: 18 },
    { id: "sc", label: "Singapore to Cape Town", from: singapore, to: cape, value: 11 },
    { id: "st", label: "Singapore to Tokyo", from: singapore, to: tokyo, value: 42 },
    { id: "ta", label: "Tokyo to Los Angeles", from: tokyo, to: lax, value: 28 },
    { id: "ay", label: "Los Angeles to New York", from: lax, to: york, value: 65 },
    { id: "yl", label: "New York to London", from: york, to: london, value: 53 },
  ],
} as const satisfies GeographySpec;

function readings(spec: GeographySpec): ChartExample["data"] {
  switch (spec.kind) {
    case "choropleth":
    case "symbol":
      return { columns: ["Location", "Longitude", "Latitude", spec.unit], rows: spec.rows.map((row) => [row.label, ...row.at, row.value]) };
    case "rose":
      return { columns: ["Wind", "Bearing (°)", spec.unit], rows: spec.rows.map((row) => [row.label, row.bearing, row.value]) };
    case "vector":
      return { columns: ["Longitude", "Latitude", "Toward (°)", spec.unit], rows: spec.rows.map((row) => [...row.at, row.bearing, row.value]) };
    case "route":
    case "globe":
      return { columns: ["Route", "From lon", "From lat", "To lon", "To lat", spec.unit], rows: spec.rows.map((row) => [row.label, ...row.from.at, ...row.to.at, row.value]) };
  }
}

function example(title: string, label: string, description: string, spec: GeographySpec): ChartExample {
  const members = Object.entries(spec).map(([key, value]) => {
    const source = key === "land" || key === "rows" ? `[\n    ${value.map((item: unknown) => JSON.stringify(item)).join(",\n    ")}\n  ]` : JSON.stringify(value);
    return `  ${key}: ${source},`;
  });
  return {
    id: spec.kind,
    title,
    description,
    data: readings(spec),
    render: () => <GeographyChart spec={spec} label={label} />,
    code: `import { ChartSurface, GeographyChart, type GeographySpec } from "@0xjimmy/preact-ui-components";

const spec: GeographySpec = {
${members.join("\n")}
};

export function Example() {
  return (
    <ChartSurface hover selection outline>
      <GeographyChart label=${JSON.stringify(label)} spec={spec} />
    </ChartSurface>
  );
}`,
  };
}

const examples: readonly ChartExample[] = [
  example("Choropleth", "Delivery coverage by region", "Stronger colour shows a larger share of addresses with next-day delivery. The scale stays at 0–100%.", coverage),
  example("Symbol map", "Parcels at Australian depots", "Circle area shows the parcel count at each depot. Select a city to read its total.", counts),
  example("Route map", "Weekly domestic flights", "Thicker arrows show more flights per week. Select a route for the exact count.", flights),
  example("Wind rose", "Wind frequency by direction", "Each sector points to the direction the wind came from. Longer sectors show more frequent winds.", wind),
  example("Vector field", "Tasman Sea currents", "Arrows point in the direction of flow. Length shows speed in knots. Select a sample to read its bearing.", currents),
  example("Globe", "Weekly international flights", "Drag the globe or use the arrow keys to rotate it. Tap a route to centre its arc.", globe),
];
export default examples;
