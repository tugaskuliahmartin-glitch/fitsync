/**
 * Gambar tiap bahan makanan, dibuat dari bentuk sederhana pada bidang 60 x 60.
 * c = lingkaran [x, y, jari-jari], e = elips [x, y, rx, ry, putaran],
 * r = kotak [x, y, lebar, tinggi, lengkung sudut, putaran], p = garis bebas (path SVG).
 */
export type Shape =
  | { t: "c"; a: [number, number, number]; f: string }
  | { t: "e"; a: [number, number, number, number, number?]; f: string }
  | { t: "r"; a: [number, number, number, number, number, number?]; f: string }
  | { t: "p"; d: string; f?: string; s?: string; w?: number };

const c = (x: number, y: number, r: number, f: string): Shape => ({
  t: "c",
  a: [x, y, r],
  f,
});
const e = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  f: string,
  turn = 0,
): Shape => ({ t: "e", a: [x, y, rx, ry, turn], f });
const r = (
  x: number,
  y: number,
  w: number,
  h: number,
  round: number,
  f: string,
  turn = 0,
): Shape => ({ t: "r", a: [x, y, w, h, round, turn], f });
const p = (d: string, f?: string, s?: string, w?: number): Shape => ({
  t: "p",
  d,
  f,
  s,
  w,
});

/** Gundukan nasi dengan butiran */
const rice = (base: string, shade: string, grain: string): Shape[] => [
  p("M4 54 Q6 22 30 20 Q54 22 56 54 Z", base),
  p("M38 23 Q54 28 56 54 L42 54 Q50 38 38 23 Z", shade),
  ...[
    [18, 36, 20],
    [28, 28, -30],
    [36, 38, 40],
    [24, 46, -15],
    [44, 48, 25],
    [14, 49, 60],
  ].map(([x, y, turn]) => e(x, y, 3.4, 1.4, grain, turn)),
];

const fish = (body: string, back: string, stripe: string): Shape[] => [
  p("M44 38 L58 26 L56 40 L58 54 Z", back),
  p("M2 40 Q18 20 46 38 Q18 60 2 40 Z", body),
  p("M2 40 Q18 20 46 38 Q22 32 2 40 Z", back),
  p("M22 34 L20 46 M29 35 L27 47 M36 37 L34 44", undefined, stripe, 2),
  c(11, 38, 2.2, "#1F2A37"),
];

/** Daun sayur bertumpuk */
const leaves = (dark: string, mid: string, light: string): Shape[] => [
  e(18, 42, 15, 9, dark, -25),
  e(42, 42, 15, 9, dark, 25),
  e(30, 34, 10, 15, mid, 0),
  e(22, 48, 14, 7, mid, 10),
  e(40, 49, 14, 7, light, -10),
  p("M30 48 L30 24 M14 46 L26 38 M46 46 L34 38", undefined, light, 1.6),
];

export const FOOD_ART = {
  rice: rice("#FFFFFF", "#E8ECEF", "#D5DBE0"),
  redRice: rice("#B9705A", "#9C5645", "#D99A84"),
  potato: [
    e(20, 42, 17, 13, "#D9A95B", -12),
    e(42, 44, 15, 11, "#C8954A", 15),
    e(16, 37, 6, 3, "#EBC988", -20),
    c(24, 46, 1.4, "#A87734"),
    c(44, 41, 1.4, "#93652A"),
    c(38, 48, 1.4, "#93652A"),
  ],
  sweetPotato: [
    p("M4 46 Q12 26 34 30 Q50 33 56 42 Q44 58 22 56 Q8 56 4 46 Z", "#A3483F"),
    e(38, 43, 15, 11, "#F29B38", 8),
    e(38, 43, 9, 6, "#F8B75F", 8),
  ],
  cassava: [
    r(6, 30, 20, 26, 7, "#F4E7C5", -10),
    r(28, 34, 24, 22, 7, "#EAD8A8", 8),
    e(17, 32, 8, 4, "#FFF7E0", -10),
    e(41, 36, 9, 4, "#FBEFCF", 8),
  ],
  corn: [
    p("M30 56 Q6 48 10 22 Q22 34 30 56 Z", "#6BAF45"),
    p("M20 50 Q18 14 30 8 Q42 14 40 50 Q30 58 20 50 Z", "#F6C531"),
    p(
      "M21 24 H39 M20 31 H40 M20 38 H40 M21 45 H39 M26 14 V52 M34 14 V52",
      undefined,
      "#DDA31C",
      1.4,
    ),
    p("M30 56 Q54 48 50 22 Q38 34 30 56 Z", "#83C45C"),
  ],
  bread: [
    p("M8 54 V28 Q2 14 18 14 H42 Q58 14 52 28 V54 Z", "#A8693A"),
    p("M13 50 V28 Q8 19 19 19 H41 Q52 19 47 28 V50 Z", "#E2B27A"),
    e(22, 30, 2.4, 1.4, "#A8693A", 30),
    e(36, 27, 2.4, 1.4, "#A8693A", -20),
    e(30, 40, 2.4, 1.4, "#A8693A", 10),
    e(40, 43, 2.4, 1.4, "#A8693A", 40),
  ],
  chicken: [
    r(4, 42, 20, 7, 3.5, "#FFF6E6", -28),
    c(6, 50, 4.5, "#FFF6E6"),
    c(3, 45, 4.5, "#FFF6E6"),
    p(
      "M18 42 Q22 14 44 16 Q60 22 54 40 Q46 56 28 52 Q18 50 18 42 Z",
      "#C4702B",
    ),
    p("M24 34 Q28 20 42 20 Q34 26 30 38 Z", "#E39A4E"),
    c(44, 40, 1.8, "#8E4A17"),
    c(38, 46, 1.8, "#8E4A17"),
    c(48, 32, 1.8, "#8E4A17"),
  ],
  fishBlue: fish("#C9D8E2", "#4F7D9C", "#8FB0C4"),
  fishFried: fish("#D99A4A", "#A5642A", "#80481B"),
  shrimp: [
    p(
      "M46 16 Q16 10 12 34 Q12 54 34 54 Q26 44 30 36 Q36 28 48 30 Z",
      "#F58B5C",
    ),
    p(
      "M20 20 Q26 26 28 34 M13 32 Q22 32 28 38 M16 46 Q24 42 30 44",
      undefined,
      "#D9643A",
      2,
    ),
    p("M34 54 L46 48 L44 58 Z", "#D9643A"),
    p("M46 18 Q56 10 58 4 M47 22 Q58 18 60 12", undefined, "#D9643A", 1.6),
    c(42, 22, 2, "#1F2A37"),
  ],
  beef: [
    p("M6 40 Q6 22 26 24 Q52 18 55 36 Q56 54 34 54 Q8 58 6 40 Z", "#7A3B2A"),
    p(
      "M11 39 Q12 27 27 29 Q48 24 50 36 Q50 48 34 48 Q13 52 11 39 Z",
      "#A5533B",
    ),
    p("M18 32 L26 47 M28 30 L36 46 M38 29 L45 43", undefined, "#5C2718", 2.4),
  ],
  rendang: [
    r(6, 34, 22, 20, 6, "#5E3019", -8),
    r(30, 36, 24, 19, 6, "#6F3B20", 7),
    r(18, 20, 24, 19, 6, "#7E4727", 4),
    p(
      "M12 42 Q18 38 24 42 M36 44 Q42 40 48 45 M24 28 Q30 24 37 29",
      undefined,
      "#B27644",
      2,
    ),
  ],
  egg: [
    e(18, 42, 14, 17, "#FFFFFF", -12),
    c(17, 44, 7.5, "#F8B62D"),
    e(42, 43, 14, 16, "#F7F3EA", 14),
    c(43, 45, 7.5, "#F5A623"),
    e(40, 42, 2.4, 1.6, "#FCD98A", 0),
    e(14, 41, 2.4, 1.6, "#FCD98A", 0),
  ],
  omelette: [
    p("M4 48 Q10 22 34 24 Q56 26 57 44 Q44 58 24 56 Q8 56 4 48 Z", "#F6C445"),
    p("M4 48 Q22 38 57 44 Q44 58 24 56 Q8 56 4 48 Z", "#E8A92B"),
    r(20, 32, 5, 2.4, 1, "#5DA03C", 20),
    r(34, 30, 5, 2.4, 1, "#5DA03C", -25),
    r(28, 48, 5, 2.4, 1, "#5DA03C", 10),
    r(42, 38, 4, 4, 2, "#D8512F"),
  ],
  tempe: [
    r(4, 36, 26, 18, 4, "#C98F4B", -8),
    r(28, 38, 27, 17, 4, "#B87C3A", 6),
    r(16, 22, 28, 18, 4, "#D9A15A", 3),
    ...[
      [22, 28],
      [30, 33],
      [37, 28],
      [11, 45],
      [20, 48],
      [36, 48],
      [47, 47],
    ].map(([x, y]) => e(x, y, 3, 1.8, "#F1D5A3", 20)),
  ],
  tofu: [
    r(5, 36, 22, 19, 4, "#F3E3B8", -5),
    r(31, 37, 23, 18, 4, "#EBD59C", 6),
    r(18, 20, 24, 19, 4, "#FBF1D3", 3),
    p("M20 24 L40 25", undefined, "#E2C57C", 2),
    p("M7 40 L25 38 M33 41 L52 43", undefined, "#D9BC74", 2),
  ],
  spinach: leaves("#2F7D3B", "#43994C", "#7CC576"),
  kangkung: [
    p(
      "M12 56 Q20 36 14 20 M26 56 Q30 34 32 14 M42 56 Q40 38 50 22",
      undefined,
      "#8CC86A",
      3,
    ),
    p("M14 22 L4 34 L18 30 Z", "#3E8E41"),
    p("M32 14 L20 32 L34 28 L44 32 Z", "#4CA24C"),
    p("M50 22 L40 38 L56 38 Z", "#3E8E41"),
    p("M20 44 L8 50 L24 52 Z", "#5DB255"),
    p("M42 44 L54 50 L38 54 Z", "#5DB255"),
  ],
  carrot: [
    ...[
      [16, 44],
      [44, 45],
      [30, 34],
    ].flatMap(([x, y]) => [
      e(x, y, 12, 9, "#E8752A"),
      e(x, y - 1.5, 9.5, 6.5, "#F79646"),
      e(x, y - 1.5, 3.4, 2.4, "#FBC08A"),
    ]),
    p(
      "M26 24 Q24 14 18 12 M30 23 Q30 12 32 8 M34 24 Q38 16 44 14",
      undefined,
      "#5DB255",
      2.6,
    ),
  ],
  beans: [
    r(4, 42, 44, 6, 3, "#4C9A45", -14),
    r(10, 46, 46, 6, 3, "#5FB154", 6),
    r(8, 34, 44, 6, 3, "#6CBF60", 10),
    r(12, 28, 40, 6, 3, "#4C9A45", -8),
    r(6, 50, 46, 5, 2.5, "#77C76A", -2),
  ],
  salad: [
    c(19, 40, 13, "#D94A3A"),
    c(19, 40, 9.5, "#EF7565"),
    e(16, 37, 1.6, 2.6, "#FBE3A2", -30),
    e(22, 37, 1.6, 2.6, "#FBE3A2", 30),
    e(19, 45, 1.6, 2.6, "#FBE3A2", 0),
    c(42, 44, 11.5, "#3E8E41"),
    c(42, 44, 9.5, "#D7EFB4"),
    ...[0, 72, 144, 216, 288].map((d) =>
      e(
        42 + Math.cos((d * Math.PI) / 180) * 4.6,
        44 + Math.sin((d * Math.PI) / 180) * 4.6,
        1.8,
        1,
        "#8CC86A",
        d,
      ),
    ),
  ],
  banana: [
    p("M8 18 Q12 52 50 50 Q56 48 54 42 Q26 44 16 16 Q12 12 8 18 Z", "#F8D347"),
    p("M8 18 Q12 52 50 50 Q28 50 18 34 Q14 26 13 15 Z", "#E9B92C"),
    p("M8 18 Q8 10 12 8 L16 14 Z", "#7A5B22"),
    c(53, 45, 3, "#7A5B22"),
  ],
  avocado: [
    p("M30 8 Q44 18 48 38 Q48 56 30 56 Q12 56 12 38 Q16 18 30 8 Z", "#3D6B2E"),
    p(
      "M30 13 Q41 22 44 38 Q44 52 30 52 Q16 52 16 38 Q19 22 30 13 Z",
      "#D5E58A",
    ),
    p(
      "M30 19 Q38 26 40 38 Q40 48 30 48 Q20 48 20 38 Q22 26 30 19 Z",
      "#EEF3B8",
    ),
    c(30, 39, 8, "#8A5A2E"),
    c(27, 36, 2.4, "#B98554"),
  ],
  watermelon: [
    p("M2 30 Q30 82 58 30 Z", "#3E8E41"),
    p("M6 30 Q30 75 54 30 Z", "#E9F5D2"),
    p("M9 30 Q30 69 51 30 Z", "#EE5A5A"),
    ...[
      [21, 37],
      [30, 43],
      [39, 37],
      [26, 34],
      [34, 34],
    ].map(([x, y]) => e(x, y, 1.5, 2.6, "#2B2B2B")),
  ],
  apple: [
    p(
      "M30 22 Q44 12 53 26 Q56 46 38 56 Q30 53 22 56 Q4 46 7 26 Q16 12 30 22 Z",
      "#DE4A42",
    ),
    p("M14 26 Q10 36 16 44", undefined, "#F69A8F", 3.4),
    p("M30 22 Q29 12 33 6", undefined, "#7A5230", 3),
    e(41, 11, 8, 4, "#5DB255", -20),
  ],
  orange: [
    c(22, 40, 17, "#F39A2B"),
    c(19, 35, 5, "#F9BD6B"),
    c(43, 44, 13, "#F39A2B"),
    c(43, 44, 10.8, "#FFE3B0"),
    c(43, 44, 9.4, "#F9B24A"),
    p(
      "M43 35 V53 M34 44 H52 M37 38 L49 50 M49 38 L37 50",
      undefined,
      "#FFE3B0",
      1.4,
    ),
    e(26, 22, 7, 3.4, "#5DB255", 25),
  ],
  mango: [
    p("M14 30 Q22 10 42 18 Q60 30 48 48 Q34 60 18 50 Q8 42 14 30 Z", "#F5A93B"),
    p("M42 18 Q60 30 48 48 Q40 56 30 54 Q50 42 42 18 Z", "#E8743B"),
    e(24, 28, 6, 3, "#FCD98A", -35),
    p("M40 18 Q42 10 48 8", undefined, "#7A5230", 3),
    e(50, 13, 7, 3.4, "#5DB255", 25),
  ],
  guava: [
    c(30, 38, 19, "#8CBF4F"),
    c(30, 38, 16, "#F5E3DC"),
    c(30, 38, 13, "#F07F7F"),
    ...[0, 45, 90, 135, 180, 225, 270, 315].map((d) =>
      c(
        30 + Math.cos((d * Math.PI) / 180) * 7.5,
        38 + Math.sin((d * Math.PI) / 180) * 7.5,
        1.5,
        "#FBE7B8",
      ),
    ),
    c(30, 38, 2, "#FBE7B8"),
  ],
  peanut: [
    ...[
      [18, 42, -30],
      [42, 44, 28],
      [30, 28, 5],
    ].flatMap(([x, y, turn]) => {
      const dx = Math.cos((turn * Math.PI) / 180) * 7.5;
      const dy = Math.sin((turn * Math.PI) / 180) * 7.5;
      return [
        c(x - dx, y - dy, 8.6, "#D3A266"),
        c(x + dx, y + dy, 8.6, "#C8935A"),
        c(x - dx - 2, y - dy - 2, 2, "#EBCB9C"),
        c(x + dx - 2, y + dy - 2, 2, "#E2BB87"),
      ];
    }),
  ],
  peanutSauce: [
    p(
      "M4 46 Q8 34 24 36 Q36 28 48 36 Q60 42 54 50 Q40 58 26 54 Q6 58 4 46 Z",
      "#9A5B2A",
    ),
    p("M12 44 Q22 38 32 42 Q42 38 48 43", undefined, "#C98A4F", 3),
    ...[
      [18, 48],
      [30, 47],
      [42, 48],
      [25, 41],
    ].map(([x, y]) => c(x, y, 1.8, "#E2B87F")),
  ],
  mungBean: [
    [10, 48],
    [20, 51],
    [30, 49],
    [40, 51],
    [50, 48],
    [15, 41],
    [26, 42],
    [36, 42],
    [46, 41],
    [31, 35],
  ].map(([x, y], i) =>
    e(x, y, 5.4, 4, ["#7FA544", "#94B957", "#6B8F36"][i % 3], (i * 40) % 90),
  ),
  oat: [
    [9, 49],
    [20, 51],
    [32, 49],
    [43, 51],
    [52, 48],
    [15, 42],
    [27, 42],
    [38, 42],
    [47, 41],
    [32, 35],
  ].map(([x, y], i) =>
    e(x, y, 6, 4, ["#E9D3A3", "#DCC08A", "#F3E3C0"][i % 3], (i * 50) % 100),
  ),
  milkGlass: [
    p("M14 8 H46 L42 56 H18 Z", "#FFFFFF", "#A9C9D8", 2),
    p("M15.2 20 H44.8 L41.6 54 H18.4 Z", "#FBF6E9"),
    p("M20 26 L22 48", undefined, "#FFFFFF", 3),
  ],
} satisfies Record<string, Shape[]>;

export type ArtId = keyof typeof FOOD_ART;
