import type { Bend, Frame, Pose, Vec } from "@/lib/figure";

/** Alat yang dipegang atau didorong figur */
export type Prop = "dumbbell" | "bag" | "bar" | "handle" | "sled";

/** Benda diam di sekitar figur: [x, y, lebar, tinggi] */
export type Box = [number, number, number, number];

export type Motion = {
  frames: Frame[];
  bend: Bend;
  prop?: Prop;
  boxes?: Box[];
  cable?: Vec; // titik katrol, untuk alat kabel
};

const NORMAL: Bend = { elbow: 1, knee: -1 };

/** Gerakan dua arah: turun lalu naik, dengan jeda singkat di tiap ujung */
const rep = (
  start: Pose,
  end: Pose,
  goCue: string,
  backCue: string,
  goMs = 2000,
  backMs = 1500,
): Frame[] => [
  { pose: end, ms: goMs, cue: goCue },
  { pose: end, ms: 400, cue: "Tahan sebentar" },
  { pose: start, ms: backMs, cue: backCue },
  { pose: start, ms: 400, cue: "Siap mengulang" },
];

/** Gerakan bergantian kiri dan kanan */
const swap = (p: Pose): Pose => ({
  ...p,
  hand: p.hand2 ?? p.hand,
  hand2: p.hand,
  foot: p.foot2 ?? p.foot,
  foot2: p.foot,
  toe: p.toe2 ?? p.toe,
  toe2: p.toe,
});

const DOWN = "Turun perlahan, tarik napas";
const UP = "Naik, buang napas";

const pushTop: Pose = {
  hip: [98, 109],
  torso: 70,
  hand: [142, 135],
  foot: [38.8, 128.4],
  toe: 80,
};

const marchUp: Pose = {
  hip: [100, 73],
  torso: 2,
  hand: [114, 60],
  hand2: [88, 68],
  foot: [100, 134],
  foot2: [122, 106],
  toe2: 25,
};

const climbIn: Pose = {
  hip: [96, 100],
  torso: 78,
  hand: [140, 135],
  foot: [38, 129],
  foot2: [100, 126],
  toe: 80,
  toe2: 60,
};

const stepWide: Pose = {
  hip: [100, 77],
  torso: 4,
  hand: [88, 70],
  hand2: [118, 66],
  foot: [120, 133],
  foot2: [78, 130],
  toe: -10,
  toe2: 45,
};
const stepPass: Pose = {
  hip: [100, 74],
  torso: 4,
  hand: [103, 74],
  hand2: [103, 74],
  foot: [100, 134],
  foot2: [90, 116],
  toe: 0,
  toe2: 50,
};

export const MOTIONS = {
  squat: {
    bend: NORMAL,
    frames: rep(
      { hip: [94, 73], torso: 3, hand: [100, 71], foot: [92, 134] },
      { hip: [72, 104], torso: 38, head: 15, hand: [140, 72], foot: [92, 134] },
      DOWN,
      UP,
    ),
  },
  goblet: {
    bend: NORMAL,
    prop: "dumbbell",
    frames: rep(
      { hip: [94, 73], torso: 2, hand: [113, 45], foot: [92, 134] },
      { hip: [73, 104], torso: 32, head: 12, hand: [113, 80], foot: [92, 134] },
      DOWN,
      UP,
    ),
  },
  pushup: {
    bend: { elbow: 1, knee: -1 },
    frames: rep(
      pushTop,
      {
        hip: [101, 124.5],
        torso: 85,
        hand: [142, 135],
        foot: [38.8, 128.4],
        toe: 80,
      },
      DOWN,
      "Dorong naik, buang napas",
    ),
  },
  pushupKnee: {
    bend: { elbow: 1, knee: -1 },
    frames: rep(
      {
        hip: [93, 116],
        torso: 60,
        hand: [134, 135],
        foot: [38, 119],
        toe: 200,
      },
      {
        hip: [97, 126],
        torso: 81,
        hand: [134, 135],
        foot: [38, 119],
        toe: 200,
      },
      DOWN,
      "Dorong naik, buang napas",
    ),
  },
  plank: {
    bend: { elbow: 1, knee: -1 },
    frames: [
      {
        pose: {
          hip: [97, 119],
          torso: 78,
          hand: [161, 134],
          foot: [36, 129],
          toe: 80,
        },
        ms: 2200,
        cue: "Tahan lurus, tarik napas",
      },
      {
        pose: {
          hip: [97, 121],
          torso: 80,
          hand: [161, 134],
          foot: [36, 129],
          toe: 80,
        },
        ms: 2200,
        cue: "Kencangkan perut, buang napas",
      },
    ],
  },
  bridge: {
    bend: { elbow: 1, knee: -1 },
    frames: rep(
      {
        hip: [96, 129],
        torso: -90,
        head: -84,
        hand: [97, 134],
        foot: [128, 134],
      },
      {
        hip: [93, 109],
        torso: -117,
        head: -84,
        hand: [97, 134],
        foot: [128, 134],
      },
      "Angkat pinggul, buang napas",
      "Turunkan perlahan, tarik napas",
      1500,
      2000,
    ),
  },
  lunge: {
    bend: NORMAL,
    frames: rep(
      {
        hip: [110, 73],
        torso: 2,
        hand: [116, 69],
        foot: [110, 134],
        foot2: [106, 134],
      },
      {
        hip: [94, 101],
        torso: 6,
        hand: [102, 96],
        foot: [114, 134],
        foot2: [52, 126],
        toe2: 60,
      },
      "Langkah mundur dan turun, tarik napas",
      "Dorong kembali ke depan, buang napas",
    ),
  },
  superman: {
    bend: { elbow: 1, knee: 1 },
    frames: rep(
      {
        hip: [84, 130],
        torso: 90,
        head: 82,
        hand: [170, 132],
        foot: [22, 131],
        toe: 180,
      },
      {
        hip: [84, 131],
        torso: 75,
        head: 68,
        hand: [166, 102],
        foot: [25, 114],
        toe: 195,
      },
      "Angkat dada, tangan, dan kaki",
      "Turunkan perlahan",
      1500,
      1800,
    ),
  },
  march: {
    bend: NORMAL,
    frames: [
      { pose: marchUp, ms: 420, cue: "Angkat lutut setinggi pinggul" },
      { pose: swap(marchUp), ms: 420, cue: "Ganti kaki, badan tetap tegak" },
    ],
  },
  climber: {
    bend: { elbow: 1, knee: -1 },
    frames: [
      { pose: climbIn, ms: 600, cue: "Tarik lutut ke arah dada" },
      { pose: swap(climbIn), ms: 600, cue: "Ganti kaki, pinggul tetap rata" },
    ],
  },
  bagRow: {
    bend: NORMAL,
    prop: "bag",
    frames: rep(
      { hip: [80, 82], torso: 58, head: 48, hand: [118, 100], foot: [92, 134] },
      { hip: [80, 82], torso: 58, head: 48, hand: [102, 80], foot: [92, 134] },
      "Tarik ke pinggang, buang napas",
      "Turunkan perlahan, tarik napas",
      1500,
      2000,
    ),
  },
  rdl: {
    bend: NORMAL,
    prop: "dumbbell",
    frames: rep(
      { hip: [96, 73], torso: 2, hand: [104, 71], foot: [96, 134] },
      { hip: [78, 81], torso: 68, head: 58, hand: [112, 106], foot: [96, 134] },
      "Dorong pinggul ke belakang, tarik napas",
      "Berdiri tegak, buang napas",
    ),
  },
  bench: {
    bend: { elbow: 1, knee: -1 },
    prop: "dumbbell",
    boxes: [
      [44, 106, 84, 7],
      [56, 113, 5, 24],
      [112, 113, 5, 24],
    ],
    frames: rep(
      {
        hip: [114, 97],
        torso: -90,
        head: -90,
        hand: [72, 56],
        foot: [140, 134],
      },
      {
        hip: [114, 97],
        torso: -90,
        head: -90,
        hand: [80, 80],
        foot: [140, 134],
      },
      DOWN,
      "Dorong naik, buang napas",
    ),
  },
  shoulderPress: {
    bend: NORMAL,
    prop: "dumbbell",
    boxes: [
      [76, 107, 42, 7],
      [94, 114, 6, 23],
      [76, 62, 6, 46],
    ],
    frames: rep(
      { hip: [97, 99], torso: 0, hand: [113, 50], foot: [126, 134] },
      { hip: [97, 99], torso: 0, hand: [101, 14], foot: [126, 134] },
      "Dorong ke atas, buang napas",
      "Turunkan perlahan, tarik napas",
      1500,
      2000,
    ),
  },
  latPulldown: {
    bend: NORMAL,
    prop: "bar",
    cable: [106, -6],
    boxes: [
      [70, 109, 42, 7],
      [88, 116, 6, 21],
      [106, 88, 20, 7],
    ],
    frames: rep(
      { hip: [90, 101], torso: 2, hand: [101, 17], foot: [120, 134] },
      {
        hip: [90, 101],
        torso: -10,
        head: -4,
        hand: [103, 60],
        foot: [120, 134],
      },
      "Tarik ke dada atas, buang napas",
      "Lepaskan perlahan, tarik napas",
      1500,
      2000,
    ),
  },
  cableRow: {
    bend: NORMAL,
    prop: "handle",
    cable: [186, 90],
    boxes: [
      [44, 114, 48, 7],
      [64, 121, 6, 16],
      [130, 96, 6, 41],
    ],
    frames: rep(
      {
        hip: [68, 106],
        torso: 14,
        head: 6,
        hand: [118, 86],
        foot: [122, 118],
        toe: -80,
      },
      { hip: [68, 106], torso: -4, hand: [86, 90], foot: [122, 118], toe: -80 },
      "Tarik ke perut, buang napas",
      "Lepaskan perlahan, tarik napas",
      1500,
      2000,
    ),
  },
  legPress: {
    bend: NORMAL,
    prop: "sled",
    boxes: [
      [56, 122, 40, 7],
      [72, 129, 6, 8],
    ],
    frames: rep(
      {
        hip: [80, 113],
        torso: -42,
        head: -26,
        hand: [90, 108],
        foot: [122, 72],
        toe: -135,
      },
      {
        hip: [80, 113],
        torso: -42,
        head: -26,
        hand: [90, 108],
        foot: [104, 90],
        toe: -135,
      },
      "Tekuk lutut perlahan, tarik napas",
      "Dorong, lutut jangan terkunci",
    ),
  },
  curl: {
    bend: NORMAL,
    prop: "dumbbell",
    frames: [
      {
        pose: { hip: [98, 73], torso: 0, hand: [120, 53], foot: [98, 134] },
        ms: 800,
        cue: "Angkat, buang napas",
      },
      {
        pose: { hip: [98, 73], torso: 0, hand: [113, 33], foot: [98, 134] },
        ms: 700,
        cue: "Angkat, siku tetap di samping badan",
      },
      {
        pose: { hip: [98, 73], torso: 0, hand: [120, 53], foot: [98, 134] },
        ms: 1000,
        cue: "Turunkan perlahan, tarik napas",
      },
      {
        pose: { hip: [98, 73], torso: 0, hand: [104, 71], foot: [98, 134] },
        ms: 1000,
        cue: "Turunkan sampai lengan lurus",
      },
    ],
  },
  walk: {
    bend: NORMAL,
    frames: [
      { pose: stepWide, ms: 380, cue: "Langkah santai, badan tegak" },
      { pose: stepPass, ms: 300, cue: "Langkah santai, badan tegak" },
      { pose: swap(stepWide), ms: 380, cue: "Napas teratur" },
      { pose: swap(stepPass), ms: 300, cue: "Napas teratur" },
    ],
  },
  hamstring: {
    bend: { elbow: 1, knee: -1 },
    frames: [
      {
        pose: {
          hip: [84, 80],
          torso: 48,
          head: 40,
          hand: [108, 92],
          foot: [84, 134],
          foot2: [121, 130],
          toe2: -60,
        },
        ms: 2500,
        cue: "Condongkan badan, punggung tetap lurus",
      },
      {
        pose: {
          hip: [86, 79],
          torso: 34,
          head: 28,
          hand: [106, 86],
          foot: [84, 134],
          foot2: [121, 130],
          toe2: -60,
        },
        ms: 2500,
        cue: "Bernapas pelan, jangan memantul",
      },
    ],
  },
  hipStretch: {
    bend: NORMAL,
    frames: [
      {
        pose: {
          hip: [102, 101],
          torso: -2,
          hand: [122, 92],
          foot: [130, 134],
          foot2: [56, 131],
          toe2: 170,
        },
        ms: 2500,
        cue: "Dorong pinggul ke depan perlahan",
      },
      {
        pose: {
          hip: [94, 100],
          torso: 0,
          hand: [118, 90],
          foot: [130, 134],
          foot2: [56, 131],
          toe2: 170,
        },
        ms: 2500,
        cue: "Bernapas pelan, badan tegak",
      },
    ],
  },
  child: {
    bend: { elbow: -1, knee: -1 },
    frames: [
      {
        pose: {
          hip: [66, 114],
          torso: 98,
          head: 108,
          hand: [150, 133],
          foot: [60, 131],
          toe: 180,
        },
        ms: 2500,
        cue: "Turunkan dada, rentangkan tangan",
      },
      {
        pose: {
          hip: [68, 112],
          torso: 90,
          head: 98,
          hand: [150, 133],
          foot: [60, 131],
          toe: 180,
        },
        ms: 2500,
        cue: "Bernapas pelan, bahu rileks",
      },
    ],
  },
} satisfies Record<string, Motion>;

export type MotionId = keyof typeof MOTIONS;
