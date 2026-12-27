import type { MotionId } from "./motions";

/**
 * reps : dihitung per repetisi
 * time : dihitung detik, pakai penghitung waktu
 * run  : dihitung dari menit yang direkam di menu Lari hari ini
 */
export type Exercise = {
  name: string;
  motion: MotionId;
  muscles: string;
  tool: string;
  measure: "reps" | "time" | "run";
  /** [awal, tambahan per minggu, batas atas]. Detik untuk time, menit untuk run. */
  amount: [number, number, number];
  /** Gerakan dengan beban: berat awal yang disarankan dan kenaikan terkecil alatnya */
  load?: { start: number; step: number; note: string };
  oneSet?: boolean;
  perSide?: boolean;
  /** Cara melakukan, urut */
  steps: string[];
  mistake: string;
};

export const EXERCISES = {
  // Latihan di gym
  goblet: {
    name: "Goblet squat",
    motion: "goblet",
    muscles: "Paha depan, bokong, dan inti",
    tool: "1 dumbbell",
    measure: "reps",
    amount: [8, 1, 12],
    load: { start: 5, step: 1, note: "satu dumbbell" },
    steps: [
      "Pegang satu dumbbell tegak di depan dada, kaki selebar bahu.",
      "Turunkan pinggul seperti hendak duduk sampai paha hampir sejajar lantai.",
      "Dorong lantai dengan seluruh telapak kaki untuk berdiri.",
    ],
    mistake: "Lutut menekuk ke dalam. Arahkan lutut searah ujung kaki.",
  },
  bench: {
    name: "Dumbbell bench press",
    motion: "bench",
    muscles: "Dada, bahu depan, dan lengan belakang",
    tool: "2 dumbbell dan bangku",
    measure: "reps",
    amount: [8, 1, 12],
    load: { start: 4, step: 1, note: "per tangan" },
    steps: [
      "Berbaring di bangku, kedua telapak kaki menempel lantai.",
      "Turunkan dumbbell ke samping dada, siku sekitar 45 derajat dari badan.",
      "Dorong ke atas sampai lengan hampir lurus.",
    ],
    mistake: "Siku terbuka terlalu lebar sehingga membebani bahu.",
  },
  cableRow: {
    name: "Seated cable row",
    motion: "cableRow",
    muscles: "Punggung tengah dan lengan depan",
    tool: "Mesin kabel",
    measure: "reps",
    amount: [8, 1, 12],
    load: { start: 15, step: 2.5, note: "di mesin" },
    steps: [
      "Duduk tegak, lutut sedikit ditekuk, pegang gagang.",
      "Tarik gagang ke perut sambil merapatkan tulang belikat.",
      "Luruskan lengan perlahan tanpa membungkuk.",
    ],
    mistake: "Badan berayun ke belakang untuk membantu tarikan.",
  },
  rdl: {
    name: "Romanian deadlift",
    motion: "rdl",
    muscles: "Paha belakang, bokong, dan punggung bawah",
    tool: "2 dumbbell",
    measure: "reps",
    amount: [8, 1, 12],
    load: { start: 5, step: 1, note: "per tangan" },
    steps: [
      "Berdiri tegak, dumbbell di depan paha, lutut sedikit ditekuk.",
      "Dorong pinggul ke belakang, turunkan dumbbell dekat dengan kaki.",
      "Berhenti saat paha belakang terasa tertarik, lalu berdiri lagi.",
    ],
    mistake: "Punggung membungkuk. Jaga dada tetap terbuka.",
  },
  shoulderPress: {
    name: "Dumbbell shoulder press",
    motion: "shoulderPress",
    muscles: "Bahu dan lengan belakang",
    tool: "2 dumbbell dan bangku bersandaran",
    measure: "reps",
    amount: [8, 1, 12],
    load: { start: 3, step: 1, note: "per tangan" },
    steps: [
      "Duduk bersandar, dumbbell setinggi telinga.",
      "Dorong ke atas sampai lengan hampir lurus.",
      "Turunkan perlahan sampai setinggi telinga.",
    ],
    mistake: "Pinggang melengkung menjauhi sandaran.",
  },
  latPulldown: {
    name: "Lat pulldown",
    motion: "latPulldown",
    muscles: "Punggung samping dan lengan depan",
    tool: "Mesin lat pulldown",
    measure: "reps",
    amount: [8, 1, 12],
    load: { start: 15, step: 2.5, note: "di mesin" },
    steps: [
      "Duduk, kunci paha di bawah bantalan, pegang palang lebih lebar dari bahu.",
      "Tarik palang ke dada bagian atas, siku mengarah ke bawah.",
      "Lepaskan perlahan sampai lengan hampir lurus.",
    ],
    mistake: "Menarik palang ke belakang leher.",
  },
  legPress: {
    name: "Leg press",
    motion: "legPress",
    muscles: "Paha depan dan bokong",
    tool: "Mesin leg press",
    measure: "reps",
    amount: [8, 1, 12],
    load: { start: 20, step: 5, note: "di mesin" },
    steps: [
      "Punggung dan pinggul menempel sandaran, kaki selebar bahu di papan.",
      "Tekuk lutut perlahan sampai sekitar 90 derajat.",
      "Dorong papan tanpa mengunci lutut.",
    ],
    mistake: "Pinggul terangkat dari kursi saat lutut menekuk.",
  },
  curl: {
    name: "Dumbbell curl",
    motion: "curl",
    muscles: "Lengan depan",
    tool: "2 dumbbell",
    measure: "reps",
    amount: [8, 1, 12],
    load: { start: 3, step: 1, note: "per tangan" },
    steps: [
      "Berdiri tegak, lengan lurus di samping badan.",
      "Tekuk siku untuk mengangkat dumbbell ke arah bahu.",
      "Turunkan perlahan sampai lengan lurus.",
    ],
    mistake: "Mengayun badan. Siku harus tetap di samping badan.",
  },
  treadmillShort: {
    name: "Jalan cepat di treadmill",
    motion: "walk",
    muscles: "Jantung, paru-paru, dan kaki",
    tool: "Treadmill",
    measure: "time",
    amount: [480, 60, 900],
    oneSet: true,
    steps: [
      "Mulai pelan selama 1 menit, lalu naikkan kecepatan.",
      "Pilih kecepatan yang masih memungkinkan berbicara pendek.",
      "Pelankan pada menit terakhir sebelum berhenti.",
    ],
    mistake: "Terus berpegangan pada gagang sehingga badan condong.",
  },
  treadmill: {
    name: "Jalan cepat di treadmill",
    motion: "walk",
    muscles: "Jantung, paru-paru, dan kaki",
    tool: "Treadmill",
    measure: "time",
    amount: [900, 120, 2100],
    oneSet: true,
    steps: [
      "Mulai pelan selama 2 menit, lalu naikkan kecepatan.",
      "Pilih kecepatan yang masih memungkinkan berbicara pendek.",
      "Pelankan pada 2 menit terakhir sebelum berhenti.",
    ],
    mistake: "Terus berpegangan pada gagang sehingga badan condong.",
  },

  // Latihan di rumah
  squat: {
    name: "Squat",
    motion: "squat",
    muscles: "Paha depan dan bokong",
    tool: "Tanpa alat",
    measure: "reps",
    amount: [10, 1, 20],
    steps: [
      "Berdiri dengan kaki selebar bahu.",
      "Turunkan pinggul seperti hendak duduk, rentangkan tangan ke depan.",
      "Dorong lantai dengan seluruh telapak kaki untuk berdiri.",
    ],
    mistake: "Tumit terangkat. Pindahkan berat badan ke tengah telapak kaki.",
  },
  pushupKnee: {
    name: "Push-up lutut",
    motion: "pushupKnee",
    muscles: "Dada, bahu, dan lengan belakang",
    tool: "Tanpa alat",
    measure: "reps",
    amount: [6, 1, 12],
    steps: [
      "Lutut di lantai, tangan sedikit lebih lebar dari bahu.",
      "Turunkan dada sampai dekat lantai, badan lurus dari lutut ke bahu.",
      "Dorong lantai sampai lengan hampir lurus.",
    ],
    mistake: "Pinggul turun lebih dulu. Kencangkan perut sepanjang gerakan.",
  },
  pushup: {
    name: "Push-up",
    motion: "pushup",
    muscles: "Dada, bahu, dan lengan belakang",
    tool: "Tanpa alat",
    measure: "reps",
    amount: [5, 1, 15],
    steps: [
      "Tangan sedikit lebih lebar dari bahu, badan lurus dari kepala ke tumit.",
      "Turunkan dada sampai dekat lantai.",
      "Dorong lantai sampai lengan hampir lurus.",
    ],
    mistake: "Pinggul melorot atau terlalu naik.",
  },
  bagRow: {
    name: "Dayung dengan tas ransel",
    motion: "bagRow",
    muscles: "Punggung dan lengan depan",
    tool: "Tas ransel berisi buku atau botol air",
    measure: "reps",
    amount: [8, 1, 12],
    load: { start: 3, step: 1, note: "isi tas" },
    steps: [
      "Condongkan badan dari pinggul, punggung lurus, lutut sedikit ditekuk.",
      "Tarik tas ke arah pinggang sambil merapatkan tulang belikat.",
      "Turunkan perlahan sampai lengan lurus.",
    ],
    mistake: "Punggung membungkuk. Jaga dada tetap terbuka.",
  },
  bridge: {
    name: "Glute bridge",
    motion: "bridge",
    muscles: "Bokong dan paha belakang",
    tool: "Matras",
    measure: "reps",
    amount: [10, 1, 20],
    steps: [
      "Berbaring telentang, lutut ditekuk, telapak kaki menempel lantai.",
      "Angkat pinggul sampai badan lurus dari bahu ke lutut.",
      "Tahan sebentar, lalu turunkan perlahan.",
    ],
    mistake: "Pinggang melengkung berlebihan di posisi atas.",
  },
  lunge: {
    name: "Lunge ke belakang",
    motion: "lunge",
    muscles: "Paha, bokong, dan keseimbangan",
    tool: "Tanpa alat",
    measure: "reps",
    amount: [6, 1, 12],
    perSide: true,
    steps: [
      "Berdiri tegak, lalu langkahkan satu kaki ke belakang.",
      "Turunkan badan sampai lutut belakang mendekati lantai.",
      "Dorong dengan kaki depan untuk kembali berdiri.",
    ],
    mistake: "Badan condong jauh ke depan. Jaga dada tetap tegak.",
  },
  superman: {
    name: "Superman",
    motion: "superman",
    muscles: "Punggung bawah dan bokong",
    tool: "Matras",
    measure: "reps",
    amount: [8, 1, 15],
    steps: [
      "Telungkup, lengan lurus ke depan.",
      "Angkat dada, lengan, dan kaki sedikit dari lantai.",
      "Tahan sebentar, lalu turunkan perlahan.",
    ],
    mistake: "Mengangkat terlalu tinggi sampai pinggang tertekan.",
  },
  plank: {
    name: "Plank",
    motion: "plank",
    muscles: "Perut dan punggung",
    tool: "Matras",
    measure: "time",
    amount: [20, 5, 60],
    steps: [
      "Tumpukan pada lengan bawah dan ujung kaki, siku di bawah bahu.",
      "Luruskan badan dari kepala ke tumit.",
      "Kencangkan perut dan bernapas teratur.",
    ],
    mistake: "Pinggul melorot atau menahan napas.",
  },
  march: {
    name: "Jalan di tempat lutut tinggi",
    motion: "march",
    muscles: "Jantung, paha, dan perut",
    tool: "Tanpa alat",
    measure: "time",
    amount: [30, 5, 60],
    steps: [
      "Berdiri tegak, angkat satu lutut setinggi pinggul.",
      "Ganti kaki bergantian sambil mengayun tangan.",
      "Percepat bila sudah nyaman, mendarat dengan lembut.",
    ],
    mistake: "Badan condong ke belakang saat lutut diangkat.",
  },
  climber: {
    name: "Mountain climber",
    motion: "climber",
    muscles: "Perut, bahu, dan jantung",
    tool: "Matras",
    measure: "time",
    amount: [20, 5, 45],
    steps: [
      "Mulai dari posisi push-up, lengan lurus.",
      "Tarik satu lutut ke arah dada, lalu kembalikan.",
      "Ganti kaki bergantian dengan irama tetap.",
    ],
    mistake: "Pinggul naik turun. Jaga pinggul tetap rata.",
  },
  run: {
    name: "Jalan cepat atau lari",
    motion: "walk",
    muscles: "Jantung, paru-paru, dan kaki",
    tool: "Menu Lari",
    measure: "run",
    amount: [15, 2, 35],
    oneSet: true,
    steps: [
      "Buka menu Lari dan tekan Mulai.",
      "Jalan pelan 2 menit, lalu percepat sampai napas lebih cepat.",
      "Setelah cukup, tekan Stop dan Simpan. Target ini terisi otomatis.",
    ],
    mistake: "Langsung berlari kencang tanpa pemanasan.",
  },

  // Peregangan untuk hari ringan
  hamstring: {
    name: "Peregangan paha belakang",
    motion: "hamstring",
    muscles: "Paha belakang",
    tool: "Tanpa alat",
    measure: "time",
    amount: [30, 0, 30],
    perSide: true,
    steps: [
      "Luruskan satu kaki ke depan dengan tumit di lantai.",
      "Condongkan badan dari pinggul, punggung tetap lurus.",
      "Tahan, lalu ganti kaki pada set berikutnya.",
    ],
    mistake: "Memantul-mantul atau memaksa sampai nyeri.",
  },
  hipStretch: {
    name: "Peregangan pinggul",
    motion: "hipStretch",
    muscles: "Pinggul depan dan paha",
    tool: "Matras",
    measure: "time",
    amount: [30, 0, 30],
    perSide: true,
    steps: [
      "Berlutut dengan satu kaki di depan.",
      "Dorong pinggul ke depan perlahan, badan tetap tegak.",
      "Tahan, lalu ganti kaki pada set berikutnya.",
    ],
    mistake: "Pinggang melengkung ke belakang.",
  },
  child: {
    name: "Child's pose",
    motion: "child",
    muscles: "Punggung, bahu, dan pinggul",
    tool: "Matras",
    measure: "time",
    amount: [30, 0, 30],
    steps: [
      "Duduk di atas tumit, lalu rentangkan tangan ke depan.",
      "Turunkan dada ke arah lantai.",
      "Bernapas pelan dan rilekskan bahu.",
    ],
    mistake: "Menahan napas atau mengangkat bahu.",
  },
} satisfies Record<string, Exercise>;

export type ExerciseId = keyof typeof EXERCISES;
export const exerciseOf = (id: ExerciseId): Exercise => EXERCISES[id];
