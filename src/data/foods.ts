import type { Avoid, Goal, MealSlot } from "@/backend/types";
import type { ArtId } from "./food-art";

/** Kandungan gizi: kkal, dan gram untuk protein, lemak, serta karbohidrat */
export type Nutrients = {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
};

export type Ingredient = {
  name: string;
  tkpi: string; // nama baris di Tabel Komposisi Pangan Indonesia, untuk penelusuran sumber
  per100: [kcal: number, protein: number, fat: number, carbs: number];
  art?: ArtId;
  avoid?: Avoid;
  unit?: [grams: number, name: string]; // perkiraan ukuran rumah tangga
};

/**
 * Kandungan gizi per 100 gram dari Tabel Komposisi Pangan Indonesia (TKPI), Kementerian Kesehatan.
 * Minyak dan gula tidak diambil dari TKPI, tetapi dihitung 9 kkal per gram lemak
 * dan 4 kkal per gram karbohidrat.
 */
export const INGREDIENTS = {
  rice: {
    name: "Nasi putih",
    tkpi: "Nasi",
    per100: [180, 3, 0.3, 39.8],
    art: "rice",
    unit: [130, "gelas"],
  },
  redRice: {
    name: "Nasi merah",
    tkpi: "Nasi beras merah",
    per100: [149, 2.8, 0.4, 32.5],
    art: "redRice",
    unit: [130, "gelas"],
  },
  potato: {
    name: "Kentang",
    tkpi: "Kentang",
    per100: [83, 2, 0.1, 19.1],
    art: "potato",
    unit: [100, "buah"],
  },
  sweetPotato: {
    name: "Ubi jalar kukus",
    tkpi: "Ubi jalar kuning kukus",
    per100: [100, 0.7, 0.3, 23.8],
    art: "sweetPotato",
  },
  cassava: {
    name: "Singkong kukus",
    tkpi: "Singkong kukus",
    per100: [146, 1.2, 0.3, 34.7],
    art: "cassava",
  },
  corn: {
    name: "Jagung rebus",
    tkpi: "Jagung muda rebus",
    per100: [142, 5, 0.7, 30.3],
    art: "corn",
  },
  bread: {
    name: "Roti gandum",
    tkpi: "Roti warna sawo matang",
    per100: [249, 7.9, 1.5, 49.7],
    art: "bread",
    avoid: "wheat",
    unit: [35, "lembar"],
  },
  oat: {
    name: "Oat",
    tkpi: "Havermout",
    per100: [390, 14.2, 7.4, 68.2],
    art: "oat",
    avoid: "wheat",
    unit: [10, "sendok makan"],
  },
  chicken: {
    name: "Dada ayam goreng",
    tkpi: "Ayam goreng pasundan dada",
    per100: [246, 37.9, 9, 0.7],
    art: "chicken",
    avoid: "meat",
  },
  beef: {
    name: "Daging sapi",
    tkpi: "Daging sapi",
    per100: [207, 18.8, 14, 0],
    art: "beef",
    avoid: "meat",
  },
  rendang: {
    name: "Rendang sapi",
    tkpi: "Rendang sapi masakan",
    per100: [193, 22.6, 7.9, 7.8],
    art: "rendang",
    avoid: "meat",
  },
  catfish: {
    name: "Lele goreng",
    tkpi: "Ikan Lele goreng",
    per100: [252, 19.9, 19.1, 0],
    art: "fishFried",
    avoid: "seafood",
  },
  carp: {
    name: "Ikan mas goreng",
    tkpi: "Ikan Mas goreng",
    per100: [188, 19.3, 12.2, 0],
    art: "fishFried",
    avoid: "seafood",
  },
  tilapia: {
    name: "Pepes ikan mujair",
    tkpi: "Ikan Mujair pepes",
    per100: [121, 21.7, 2.8, 0.8],
    art: "fishBlue",
    avoid: "seafood",
  },
  patin: {
    name: "Ikan patin bakar",
    tkpi: "Ikan Patin bakar",
    per100: [144, 17.5, 6.3, 4.3],
    art: "fishFried",
    avoid: "seafood",
  },
  mackerel: {
    name: "Ikan kembung",
    tkpi: "Ikan Kembung",
    per100: [103, 22, 1, 0],
    art: "fishBlue",
    avoid: "seafood",
  },
  shrimp: {
    name: "Udang",
    tkpi: "Udang segar",
    per100: [91, 21, 0.2, 0.1],
    art: "shrimp",
    avoid: "seafood",
  },
  egg: {
    name: "Telur ayam",
    tkpi: "Telur Ayam",
    per100: [162, 12.8, 11.5, 0.7],
    art: "egg",
    avoid: "egg",
    unit: [55, "butir"],
  },
  omelette: {
    name: "Telur dadar",
    tkpi: "Telur Ayam dadar",
    per100: [251, 16.3, 19.4, 1.4],
    art: "omelette",
    avoid: "egg",
    unit: [60, "lembar"],
  },
  tempe: {
    name: "Tempe",
    tkpi: "Tempe kedelai murni mentah",
    per100: [201, 20.8, 8.8, 13.5],
    art: "tempe",
    avoid: "soy",
    unit: [25, "potong"],
  },
  tofu: {
    name: "Tahu",
    tkpi: "Tahu",
    per100: [68, 7.8, 4.6, 1.6],
    art: "tofu",
    avoid: "soy",
    unit: [50, "potong"],
  },
  friedTofu: {
    name: "Tahu goreng",
    tkpi: "Tahu goreng",
    per100: [115, 9.7, 8.5, 2.5],
    art: "tofu",
    avoid: "soy",
    unit: [50, "potong"],
  },
  sprouts: {
    name: "Taoge kedelai",
    tkpi: "Toge kedelai",
    per100: [67, 9, 2.6, 6.4],
    art: "beans",
    avoid: "soy",
  },
  spinach: {
    name: "Bayam rebus",
    tkpi: "Bayam rebus",
    per100: [23, 1.2, 0.6, 3.7],
    art: "spinach",
  },
  kangkung: {
    name: "Tumis kangkung",
    tkpi: "Kangkung tumis",
    per100: [52, 1.8, 3.6, 3],
    art: "kangkung",
  },
  carrot: {
    name: "Wortel rebus",
    tkpi: "Wortel rebus",
    per100: [28, 0.7, 0.5, 6.3],
    art: "carrot",
  },
  beans: {
    name: "Buncis rebus",
    tkpi: "Buncis rebus",
    per100: [30, 2.2, 0.2, 6.4],
    art: "beans",
  },
  longBeans: {
    name: "Kacang panjang kukus",
    tkpi: "Kacang Panjang kukus",
    per100: [39, 3, 0.6, 7.6],
    art: "beans",
  },
  cucumber: {
    name: "Timun",
    tkpi: "Ketimun",
    per100: [12, 0.7, 0.1, 2.7],
    art: "salad",
  },
  tomato: {
    name: "Tomat",
    tkpi: "Tomat merah segar",
    per100: [24, 1.3, 0.5, 4.7],
    art: "salad",
  },
  banana: {
    name: "Pisang ambon",
    tkpi: "Pisang Ambon",
    per100: [99, 1.2, 0.2, 25.8],
    art: "banana",
    unit: [100, "buah"],
  },
  avocado: {
    name: "Alpukat",
    tkpi: "Alpukat segar",
    per100: [85, 0.9, 6.5, 7.7],
    art: "avocado",
  },
  watermelon: {
    name: "Semangka",
    tkpi: "Semangka",
    per100: [28, 0.5, 0.2, 6.9],
    art: "watermelon",
  },
  apple: {
    name: "Apel",
    tkpi: "Apel",
    per100: [58, 0.3, 0.4, 14.9],
    art: "apple",
    unit: [150, "buah"],
  },
  orange: {
    name: "Jeruk manis",
    tkpi: "Jeruk Manis",
    per100: [45, 0.9, 0.2, 11.2],
    art: "orange",
    unit: [100, "buah"],
  },
  mango: {
    name: "Mangga",
    tkpi: "Mangga segar",
    per100: [52, 0.7, 0, 12.3],
    art: "mango",
  },
  guava: {
    name: "Jambu biji",
    tkpi: "Jambu Biji",
    per100: [49, 0.9, 0.3, 12.2],
    art: "guava",
  },
  peanut: {
    name: "Kacang tanah sangrai",
    tkpi: "Kacang tanah sangan tanpa selaput",
    per100: [559, 26.9, 44.2, 23.6],
    art: "peanut",
    avoid: "peanut",
  },
  mungBean: {
    name: "Kacang hijau rebus",
    tkpi: "kacang hijau rebus",
    per100: [109, 8.7, 0.5, 18.3],
    art: "mungBean",
  },
  milk: {
    name: "Susu sapi",
    tkpi: "Susu Sapi",
    per100: [61, 3.2, 3.5, 4.3],
    art: "milkGlass",
    avoid: "milk",
    unit: [200, "gelas"],
  },
  skimMilk: {
    name: "Susu skim",
    tkpi: "Susu skim segar",
    per100: [36, 3.5, 0.1, 5.1],
    art: "milkGlass",
    avoid: "milk",
    unit: [200, "gelas"],
  },
  soyMilk: {
    name: "Susu kedelai",
    tkpi: "Susu Kedelai",
    per100: [41, 3.5, 2.5, 5],
    art: "milkGlass",
    avoid: "soy",
    unit: [200, "gelas"],
  },
  yogurt: {
    name: "Yogurt tawar",
    tkpi: "Yoghurt",
    per100: [52, 3.3, 2.5, 4],
    avoid: "milk",
  },
  oil: {
    name: "Minyak goreng",
    tkpi: "",
    per100: [900, 0, 100, 0],
    unit: [5, "sendok teh"],
  },
  sugar: {
    name: "Gula",
    tkpi: "",
    per100: [400, 0, 0, 100],
    unit: [5, "sendok teh"],
  },
} satisfies Record<string, Ingredient>;

export type IngredientId = keyof typeof INGREDIENTS;
export const ingredientOf = (id: IngredientId): Ingredient => INGREDIENTS[id];

/** Wadah dan gambar yang jatuh ke dalamnya. liquid = warna kuah atau minuman. */
export type Scene = {
  vessel: "plate" | "bowl" | "glass";
  art: ArtId[]; // paling banyak 4
  liquid?: string;
  hot?: boolean; // diberi uap
};

export type Dish = {
  id: string;
  name: string;
  slots: MealSlot[];
  goals: Goal[];
  parts: [IngredientId, grams: number][]; // untuk 1 porsi
  scene: Scene;
};

const PAGI: MealSlot[] = ["breakfast"];
const UTAMA: MealSlot[] = ["lunch", "dinner"];
const CAMILAN: MealSlot[] = ["snack"];

/** Daftar makanan. Untuk menambah makanan baru, cukup tambahkan satu baris di sini. */
export const DISHES: Dish[] = [
  // Sarapan
  {
    id: "nasi-dadar-tempe",
    name: "Nasi, telur dadar, dan tempe",
    slots: PAGI,
    goals: ["bulking"],
    parts: [
      ["rice", 200],
      ["omelette", 60],
      ["tempe", 50],
      ["oil", 5],
      ["cucumber", 50],
    ],
    scene: {
      vessel: "plate",
      art: ["rice", "omelette", "tempe", "salad"],
      hot: true,
    },
  },
  {
    id: "oat-pisang-susu",
    name: "Bubur oat, pisang, dan susu",
    slots: PAGI,
    goals: ["bulking"],
    parts: [
      ["oat", 60],
      ["milk", 200],
      ["banana", 100],
      ["peanut", 15],
    ],
    scene: {
      vessel: "bowl",
      art: ["banana", "peanut", "oat"],
      liquid: "#F3E3C0",
      hot: true,
    },
  },
  {
    id: "ubi-telur-susu",
    name: "Ubi kukus, telur rebus, dan susu",
    slots: PAGI,
    goals: ["bulking"],
    parts: [
      ["sweetPotato", 200],
      ["egg", 110],
      ["milk", 200],
    ],
    scene: {
      vessel: "plate",
      art: ["sweetPotato", "milkGlass", "egg"],
      hot: true,
    },
  },
  {
    id: "roti-telur-alpukat",
    name: "Roti gandum, telur, dan alpukat",
    slots: PAGI,
    goals: ["bulking", "maintenance"],
    parts: [
      ["bread", 70],
      ["egg", 110],
      ["avocado", 75],
      ["oil", 5],
    ],
    scene: { vessel: "plate", art: ["bread", "avocado", "egg"] },
  },
  {
    id: "telur-bayam-ubi",
    name: "Telur rebus, bayam, dan ubi",
    slots: PAGI,
    goals: ["cutting"],
    parts: [
      ["egg", 110],
      ["spinach", 100],
      ["sweetPotato", 150],
    ],
    scene: {
      vessel: "plate",
      art: ["spinach", "sweetPotato", "egg"],
      hot: true,
    },
  },
  {
    id: "nasi-merah-tahu-telur",
    name: "Nasi merah, tahu, dan telur rebus",
    slots: PAGI,
    goals: ["cutting"],
    parts: [
      ["redRice", 100],
      ["tofu", 150],
      ["egg", 55],
      ["beans", 75],
    ],
    scene: {
      vessel: "plate",
      art: ["redRice", "tofu", "beans", "egg"],
      hot: true,
    },
  },
  {
    id: "oat-yogurt-jambu",
    name: "Oat, yogurt, dan jambu biji",
    slots: PAGI,
    goals: ["cutting", "maintenance"],
    parts: [
      ["oat", 40],
      ["yogurt", 200],
      ["guava", 100],
    ],
    scene: {
      vessel: "bowl",
      art: ["guava", "guava", "oat"],
      liquid: "#FFFFFF",
    },
  },
  {
    id: "roti-ayam",
    name: "Roti gandum isi ayam suwir",
    slots: PAGI,
    goals: ["cutting", "maintenance"],
    parts: [
      ["bread", 70],
      ["chicken", 70],
      ["cucumber", 50],
      ["tomato", 50],
    ],
    scene: { vessel: "plate", art: ["bread", "chicken", "salad"] },
  },
  {
    id: "jagung-telur-jeruk",
    name: "Jagung rebus, telur, dan jeruk",
    slots: PAGI,
    goals: ["cutting", "maintenance"],
    parts: [
      ["corn", 150],
      ["egg", 55],
      ["orange", 150],
    ],
    scene: { vessel: "plate", art: ["corn", "orange", "egg"] },
  },
  {
    id: "nasi-merah-dadar",
    name: "Nasi merah, telur dadar, dan kangkung",
    slots: PAGI,
    goals: ["maintenance"],
    parts: [
      ["redRice", 150],
      ["omelette", 60],
      ["kangkung", 75],
    ],
    scene: {
      vessel: "plate",
      art: ["redRice", "kangkung", "omelette"],
      hot: true,
    },
  },
  {
    id: "smoothie-kedelai",
    name: "Smoothie pisang susu kedelai",
    slots: PAGI,
    goals: ["maintenance"],
    parts: [
      ["soyMilk", 250],
      ["banana", 100],
      ["oat", 20],
    ],
    scene: { vessel: "glass", art: ["banana", "oat"], liquid: "#F6E3A8" },
  },
  {
    id: "bubur-kacang-hijau",
    name: "Bubur kacang hijau susu",
    slots: ["breakfast", "snack"],
    goals: ["bulking", "maintenance"],
    parts: [
      ["mungBean", 200],
      ["milk", 100],
      ["sugar", 10],
    ],
    scene: {
      vessel: "bowl",
      art: ["mungBean", "mungBean", "mungBean"],
      liquid: "#C9BE8A",
      hot: true,
    },
  },

  // Makan siang dan malam
  {
    id: "nasi-ayam-tempe",
    name: "Nasi, ayam goreng, tempe, dan lalap",
    slots: UTAMA,
    goals: ["bulking"],
    parts: [
      ["rice", 250],
      ["chicken", 100],
      ["tempe", 50],
      ["oil", 5],
      ["cucumber", 50],
      ["tomato", 50],
    ],
    scene: {
      vessel: "plate",
      art: ["rice", "tempe", "chicken", "salad"],
      hot: true,
    },
  },
  {
    id: "nasi-rendang",
    name: "Nasi, rendang, dan bayam rebus",
    slots: UTAMA,
    goals: ["bulking"],
    parts: [
      ["rice", 250],
      ["rendang", 100],
      ["spinach", 100],
    ],
    scene: { vessel: "plate", art: ["rice", "spinach", "rendang"], hot: true },
  },
  {
    id: "nasi-lele",
    name: "Nasi, lele goreng, tahu, dan lalap",
    slots: UTAMA,
    goals: ["bulking"],
    parts: [
      ["rice", 200],
      ["catfish", 100],
      ["friedTofu", 100],
      ["cucumber", 50],
      ["tomato", 50],
    ],
    scene: {
      vessel: "plate",
      art: ["rice", "tofu", "salad", "fishFried"],
      hot: true,
    },
  },
  {
    id: "kentang-daging",
    name: "Kentang dan daging sapi panggang",
    slots: UTAMA,
    goals: ["bulking"],
    parts: [
      ["potato", 300],
      ["beef", 120],
      ["beans", 100],
      ["oil", 10],
    ],
    scene: { vessel: "plate", art: ["potato", "beans", "beef"], hot: true },
  },
  {
    id: "nasi-goreng-udang",
    name: "Nasi goreng udang dan telur",
    slots: UTAMA,
    goals: ["bulking"],
    parts: [
      ["rice", 250],
      ["shrimp", 80],
      ["egg", 55],
      ["carrot", 40],
      ["oil", 15],
    ],
    scene: {
      vessel: "plate",
      art: ["redRice", "shrimp", "carrot", "egg"],
      hot: true,
    },
  },
  {
    id: "nasi-kembung",
    name: "Nasi, kembung bakar, tempe, dan buncis",
    slots: UTAMA,
    goals: ["bulking"],
    parts: [
      ["rice", 200],
      ["mackerel", 120],
      ["tempe", 50],
      ["beans", 75],
      ["oil", 10],
    ],
    scene: {
      vessel: "plate",
      art: ["rice", "tempe", "beans", "fishBlue"],
      hot: true,
    },
  },
  {
    id: "sup-daging",
    name: "Sup daging kentang dengan nasi",
    slots: UTAMA,
    goals: ["bulking", "maintenance"],
    parts: [
      ["rice", 150],
      ["beef", 100],
      ["potato", 150],
      ["carrot", 75],
      ["beans", 50],
    ],
    scene: {
      vessel: "bowl",
      art: ["potato", "beef", "carrot"],
      liquid: "#E9C98B",
      hot: true,
    },
  },
  {
    id: "nasi-merah-pepes",
    name: "Nasi merah, pepes ikan, dan bayam",
    slots: UTAMA,
    goals: ["cutting"],
    parts: [
      ["redRice", 200],
      ["tilapia", 150],
      ["spinach", 100],
    ],
    scene: {
      vessel: "plate",
      art: ["redRice", "spinach", "fishBlue"],
      hot: true,
    },
  },
  {
    id: "ubi-ayam-buncis",
    name: "Ubi kukus, dada ayam, dan buncis",
    slots: UTAMA,
    goals: ["cutting"],
    parts: [
      ["sweetPotato", 200],
      ["chicken", 120],
      ["beans", 100],
    ],
    scene: {
      vessel: "plate",
      art: ["sweetPotato", "beans", "chicken"],
      hot: true,
    },
  },
  {
    id: "sup-udang-tahu",
    name: "Sup udang tahu dengan nasi merah",
    slots: UTAMA,
    goals: ["cutting"],
    parts: [
      ["shrimp", 150],
      ["tofu", 100],
      ["carrot", 75],
      ["spinach", 50],
      ["redRice", 150],
    ],
    scene: {
      vessel: "bowl",
      art: ["shrimp", "tofu", "carrot", "spinach"],
      liquid: "#F2D9A2",
      hot: true,
    },
  },
  {
    id: "nasi-pecel",
    name: "Nasi merah, pecel sayur, dan tempe",
    slots: UTAMA,
    goals: ["cutting"],
    parts: [
      ["redRice", 100],
      ["spinach", 100],
      ["longBeans", 75],
      ["sprouts", 50],
      ["tempe", 100],
      ["peanut", 20],
      ["sugar", 5],
    ],
    scene: {
      vessel: "plate",
      art: ["redRice", "tempe", "spinach", "peanutSauce"],
    },
  },
  {
    id: "salad-ayam",
    name: "Salad ayam, alpukat, dan jagung",
    slots: UTAMA,
    goals: ["cutting"],
    parts: [
      ["chicken", 120],
      ["avocado", 75],
      ["corn", 100],
      ["tomato", 100],
      ["cucumber", 100],
    ],
    scene: {
      vessel: "bowl",
      art: ["corn", "avocado", "chicken", "salad"],
      liquid: "#8CC86A",
    },
  },
  {
    id: "patin-jagung",
    name: "Patin bakar, jagung, dan lalap",
    slots: UTAMA,
    goals: ["cutting", "maintenance"],
    parts: [
      ["patin", 150],
      ["corn", 150],
      ["cucumber", 75],
      ["tomato", 75],
    ],
    scene: { vessel: "plate", art: ["corn", "salad", "fishFried"], hot: true },
  },
  {
    id: "soto-ayam",
    name: "Soto ayam bening dengan nasi merah",
    slots: UTAMA,
    goals: ["cutting", "maintenance"],
    parts: [
      ["chicken", 100],
      ["sprouts", 50],
      ["egg", 55],
      ["redRice", 150],
    ],
    scene: {
      vessel: "bowl",
      art: ["chicken", "beans", "egg"],
      liquid: "#F3D27A",
      hot: true,
    },
  },
  {
    id: "nasi-merah-ikan-mas",
    name: "Nasi merah, ikan mas, dan kangkung",
    slots: UTAMA,
    goals: ["maintenance"],
    parts: [
      ["redRice", 200],
      ["carp", 100],
      ["kangkung", 100],
    ],
    scene: {
      vessel: "plate",
      art: ["redRice", "kangkung", "fishFried"],
      hot: true,
    },
  },
  {
    id: "gado-gado",
    name: "Gado-gado telur",
    slots: UTAMA,
    goals: ["maintenance"],
    parts: [
      ["potato", 100],
      ["egg", 55],
      ["friedTofu", 75],
      ["beans", 75],
      ["sprouts", 50],
      ["peanut", 25],
      ["sugar", 5],
    ],
    scene: { vessel: "plate", art: ["potato", "tofu", "egg", "peanutSauce"] },
  },
  {
    id: "nasi-tempe-tahu",
    name: "Nasi, tempe, tahu, dan bayam",
    slots: UTAMA,
    goals: ["maintenance"],
    parts: [
      ["rice", 150],
      ["tempe", 75],
      ["friedTofu", 75],
      ["spinach", 100],
      ["oil", 5],
    ],
    scene: {
      vessel: "plate",
      art: ["rice", "tofu", "spinach", "tempe"],
      hot: true,
    },
  },
  {
    id: "nasi-ayam-wortel",
    name: "Nasi, ayam goreng, buncis, dan wortel",
    slots: UTAMA,
    goals: ["maintenance"],
    parts: [
      ["rice", 150],
      ["chicken", 80],
      ["beans", 50],
      ["carrot", 50],
    ],
    scene: {
      vessel: "plate",
      art: ["rice", "beans", "chicken", "carrot"],
      hot: true,
    },
  },

  // Camilan
  {
    id: "smoothie-pisang-kacang",
    name: "Smoothie pisang kacang susu",
    slots: CAMILAN,
    goals: ["bulking"],
    parts: [
      ["milk", 250],
      ["banana", 100],
      ["peanut", 25],
    ],
    scene: { vessel: "glass", art: ["banana", "peanut"], liquid: "#EBD3A0" },
  },
  {
    id: "roti-kacang-pisang",
    name: "Roti gandum, kacang, dan pisang",
    slots: CAMILAN,
    goals: ["bulking"],
    parts: [
      ["bread", 70],
      ["peanut", 25],
      ["banana", 50],
    ],
    scene: { vessel: "plate", art: ["bread", "banana", "peanut"] },
  },
  {
    id: "singkong-susu",
    name: "Singkong kukus dan susu",
    slots: CAMILAN,
    goals: ["bulking"],
    parts: [
      ["cassava", 150],
      ["milk", 200],
    ],
    scene: { vessel: "plate", art: ["cassava", "milkGlass"], hot: true },
  },
  {
    id: "jus-alpukat",
    name: "Jus alpukat susu",
    slots: CAMILAN,
    goals: ["bulking", "maintenance"],
    parts: [
      ["avocado", 150],
      ["milk", 200],
      ["sugar", 5],
    ],
    scene: { vessel: "glass", art: ["avocado", "avocado"], liquid: "#C9DB8B" },
  },
  {
    id: "pisang-kacang",
    name: "Pisang dan kacang tanah sangrai",
    slots: CAMILAN,
    goals: ["bulking", "maintenance"],
    parts: [
      ["banana", 100],
      ["peanut", 25],
    ],
    scene: { vessel: "plate", art: ["banana", "peanut"] },
  },
  {
    id: "telur-semangka",
    name: "Telur rebus dan semangka",
    slots: CAMILAN,
    goals: ["cutting"],
    parts: [
      ["egg", 110],
      ["watermelon", 200],
    ],
    scene: { vessel: "plate", art: ["watermelon", "egg"] },
  },
  {
    id: "susu-skim-apel",
    name: "Susu skim dan apel",
    slots: CAMILAN,
    goals: ["cutting"],
    parts: [
      ["skimMilk", 250],
      ["apple", 150],
    ],
    scene: { vessel: "glass", art: ["apple"], liquid: "#FBF6E9" },
  },
  {
    id: "tahu-timun-tomat",
    name: "Tahu kukus, timun, dan tomat",
    slots: CAMILAN,
    goals: ["cutting"],
    parts: [
      ["tofu", 200],
      ["cucumber", 100],
      ["tomato", 50],
    ],
    scene: { vessel: "plate", art: ["tofu", "salad"], hot: true },
  },
  {
    id: "yogurt-buah",
    name: "Yogurt, jambu biji, dan apel",
    slots: CAMILAN,
    goals: ["cutting", "maintenance"],
    parts: [
      ["yogurt", 200],
      ["guava", 75],
      ["apple", 75],
    ],
    scene: { vessel: "bowl", art: ["apple", "guava"], liquid: "#FFFFFF" },
  },
  {
    id: "kacang-hijau-jeruk",
    name: "Kacang hijau rebus dan jeruk",
    slots: CAMILAN,
    goals: ["cutting", "maintenance"],
    parts: [
      ["mungBean", 100],
      ["orange", 150],
    ],
    scene: { vessel: "bowl", art: ["orange", "mungBean"], liquid: "#94B957" },
  },
  {
    id: "buah-potong",
    name: "Mangga, semangka, dan jeruk",
    slots: CAMILAN,
    goals: ["maintenance"],
    parts: [
      ["mango", 100],
      ["watermelon", 150],
      ["orange", 100],
    ],
    scene: { vessel: "plate", art: ["mango", "orange", "watermelon"] },
  },
  {
    id: "jagung-kedelai",
    name: "Jagung rebus dan susu kedelai",
    slots: CAMILAN,
    goals: ["maintenance"],
    parts: [
      ["corn", 100],
      ["soyMilk", 200],
    ],
    scene: { vessel: "plate", art: ["corn", "milkGlass"], hot: true },
  },
];
