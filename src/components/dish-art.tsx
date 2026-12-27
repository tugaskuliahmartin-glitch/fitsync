import { Colors } from "@/constants/theme";
import { ArtId, FOOD_ART, Shape } from "@/data/food-art";
import type { Scene } from "@/data/foods";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
} from "react-native";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";

/** Bidang gambar satu makanan: 200 x 150 */
const W = 200;
const H = 150;

/** Letak tiap bahan [tengah, garis bawah, ukuran] menurut wadah dan banyaknya bahan */
const PLATE: [number, number, number][][] = [
  [[100, 118, 88]],
  [
    [66, 114, 78],
    [132, 119, 76],
  ],
  [
    [56, 107, 74],
    [144, 110, 72],
    [99, 123, 66],
  ],
  [
    [50, 106, 68],
    [103, 98, 62],
    [153, 110, 64],
    [101, 125, 62],
  ],
];
const BOWL: [number, number, number][][] = [
  [[100, 92, 70]],
  [
    [72, 90, 62],
    [126, 93, 62],
  ],
  [
    [58, 88, 56],
    [140, 88, 56],
    [99, 96, 58],
  ],
  [
    [52, 86, 52],
    [102, 80, 54],
    [148, 87, 52],
    [98, 98, 52],
  ],
];
const GLASS: [number, number, number][][] = [
  [[45, 138, 62]],
  [
    [42, 138, 58],
    [160, 138, 56],
  ],
];
const SPOTS = { plate: PLATE, bowl: BOWL, glass: GLASS };

const shape = (s: Shape, key: number) => {
  switch (s.t) {
    case "c":
      return <Circle key={key} cx={s.a[0]} cy={s.a[1]} r={s.a[2]} fill={s.f} />;
    case "e":
      return (
        <G key={key} transform={`rotate(${s.a[4] ?? 0} ${s.a[0]} ${s.a[1]})`}>
          <Ellipse cx={s.a[0]} cy={s.a[1]} rx={s.a[2]} ry={s.a[3]} fill={s.f} />
        </G>
      );
    case "r":
      return (
        <G
          key={key}
          transform={`rotate(${s.a[5] ?? 0} ${s.a[0] + s.a[2] / 2} ${s.a[1] + s.a[3] / 2})`}
        >
          <Rect
            x={s.a[0]}
            y={s.a[1]}
            width={s.a[2]}
            height={s.a[3]}
            rx={s.a[4]}
            fill={s.f}
          />
        </G>
      );
    case "p":
      return (
        <Path
          key={key}
          d={s.d}
          fill={s.f ?? "none"}
          stroke={s.s}
          strokeWidth={s.w}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
  }
};

/** Gambar satu bahan yang diam */
export const FoodIcon = ({ id, size }: { id: ArtId; size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 60 60">
    {FOOD_ART[id].map(shape)}
  </Svg>
);

function VesselBack({ scene }: { scene: Scene }) {
  const { vessel, liquid = "#FFFFFF" } = scene;
  if (vessel === "plate")
    return (
      <>
        <Ellipse cx={100} cy={126} rx={88} ry={16} fill="rgba(31,42,55,0.10)" />
        <Ellipse cx={100} cy={114} rx={94} ry={27} fill={Colors.primary} />
        <Ellipse cx={100} cy={111} rx={94} ry={27} fill="#FFFFFF" />
        <Ellipse cx={100} cy={110} rx={74} ry={19} fill="#EDF3F6" />
      </>
    );
  if (vessel === "bowl")
    return (
      <>
        <Ellipse cx={100} cy={142} rx={52} ry={7} fill="rgba(31,42,55,0.10)" />
        <Ellipse cx={100} cy={82} rx={82} ry={23} fill="#FFFFFF" />
        <Ellipse cx={100} cy={83} rx={74} ry={18} fill={liquid} />
      </>
    );
  return (
    <>
      <Ellipse cx={100} cy={139} rx={78} ry={7} fill="rgba(31,42,55,0.10)" />
      <Path
        d="M112 60 L128 8 L138 11"
        fill="none"
        stroke={Colors.primary}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <Path d="M66 28 H134 L125 138 H75 Z" fill="rgba(255,255,255,0.75)" />
      <Path d="M68.5 46 H131.5 L124 134 H76 Z" fill={liquid} />
      <Ellipse
        cx={100}
        cy={46}
        rx={31.5}
        ry={5}
        fill="rgba(255,255,255,0.45)"
      />
      <Path
        d="M78 58 L83 122"
        stroke="rgba(255,255,255,0.7)"
        strokeWidth={4}
        strokeLinecap="round"
      />
    </>
  );
}

/** Sisi depan mangkuk, menutupi bagian bawah bahan sehingga tampak terendam */
const VesselFront = () => (
  <>
    <Path
      d="M18 82 A82 23 0 0 0 182 82 Q176 128 132 138 Q100 144 68 138 Q24 128 18 82 Z"
      fill={Colors.primary}
    />
    <Path
      d="M24 100 Q34 126 72 134"
      fill="none"
      stroke={Colors.accent}
      strokeWidth={4}
      strokeLinecap="round"
    />
  </>
);

const Layer = ({ children }: { children: React.ReactNode }) => (
  <Svg
    style={StyleSheet.absoluteFill}
    width="100%"
    height="100%"
    viewBox={`0 0 ${W} ${H}`}
  >
    {children}
  </Svg>
);

/** Gambar kecil yang diam, untuk daftar catatan makan */
export function DishThumb({ scene, size }: { scene: Scene; size: number }) {
  const spots = SPOTS[scene.vessel][scene.art.length - 1];
  return (
    <Svg width={size} height={(size * H) / W} viewBox={`0 0 ${W} ${H}`}>
      <VesselBack scene={scene} />
      {scene.art.map((id, i) => {
        const [x, y, size60] = spots[i];
        return (
          <G
            key={i}
            transform={`translate(${x - size60 / 2} ${y - size60 * 0.94}) scale(${size60 / 60})`}
          >
            {FOOD_ART[id].map(shape)}
          </G>
        );
      })}
      {scene.vessel === "bowl" ? <VesselFront /> : null}
    </Svg>
  );
}

/**
 * Animasi makanan: bahan melompat masuk ke wadah satu per satu, bergoyang pelan, dan mengeluarkan uap.
 * Digambar oleh aplikasi, jadi tetap berjalan tanpa internet. Ketuk untuk memutar lagi.
 * playing=false menghentikan gerak agar kartu yang tidak terlihat tidak menguras baterai.
 */
export function DishArt({
  scene,
  label,
  playing,
}: {
  scene: Scene;
  label: string;
  playing: boolean;
}) {
  const [round, setRound] = useState(0);
  const [calm, setCalm] = useState(false); // pengaturan HP "kurangi gerakan"
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setCalm)
      .catch(() => {});
  }, []);
  const moving = playing && !calm;
  const spots = SPOTS[scene.vessel][scene.art.length - 1];

  return (
    <Pressable
      onPress={() => setRound((r) => r + 1)}
      accessibilityRole="imagebutton"
      accessibilityLabel={`Gambar ${label}. Ketuk untuk memutar animasi.`}
      style={s.stage}
    >
      <Layer>
        <VesselBack scene={scene} />
      </Layer>
      {scene.art.map((id, i) => (
        <Part
          key={i}
          id={id}
          spot={spots[i]}
          order={i}
          round={round}
          moving={moving}
        />
      ))}
      {scene.vessel === "bowl" ? (
        <Layer>
          <VesselFront />
        </Layer>
      ) : null}
      {scene.hot && moving
        ? [0, 1, 2].map((i) => <Steam key={i} order={i} />)
        : null}
    </Pressable>
  );
}

function Part({
  id,
  spot: [x, y, size],
  order,
  round,
  moving,
}: {
  id: ArtId;
  spot: [number, number, number];
  order: number;
  round: number;
  moving: boolean;
}) {
  const jump = useRef(new Animated.Value(1)).current; // 0 di udara, 1 sudah di wadah
  const sway = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!moving) {
      jump.setValue(1);
      return;
    }
    jump.setValue(0);
    const fall = Animated.sequence([
      Animated.delay(order * 140),
      Animated.spring(jump, {
        toValue: 1,
        friction: 4,
        tension: 60,
        useNativeDriver: true,
      }),
    ]);
    fall.start();
    return () => fall.stop();
  }, [moving, round, order, jump]);

  useEffect(() => {
    if (!moving) {
      sway.setValue(0);
      return;
    }
    const step = (toValue: number) =>
      Animated.timing(sway, {
        toValue,
        duration: 900 + order * 130, // tiap bahan sedikit berbeda agar tidak seragam
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const loop = Animated.loop(Animated.sequence([step(1), step(-1), step(0)]));
    loop.start();
    return () => loop.stop();
  }, [moving, order, sway]);

  return (
    <Animated.View
      style={{
        position: "absolute",
        left: `${((x - size / 2) / W) * 100}%`,
        top: `${((y - size * 0.94) / H) * 100}%`,
        width: `${(size / W) * 100}%`,
        aspectRatio: 1,
        opacity: jump.interpolate({
          inputRange: [0, 0.3],
          outputRange: [0, 1],
          extrapolate: "clamp",
        }),
        transform: [
          {
            translateY: jump.interpolate({
              inputRange: [0, 1],
              outputRange: [-70, 0],
            }),
          },
          {
            rotate: sway.interpolate({
              inputRange: [-1, 1],
              outputRange: ["-3deg", "3deg"],
            }),
          },
          {
            scale: sway.interpolate({
              inputRange: [-1, 0, 1],
              outputRange: [1.03, 1, 1.03],
            }),
          },
        ],
      }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 60 60">
        {FOOD_ART[id].map(shape)}
      </Svg>
    </Animated.View>
  );
}

function Steam({ order }: { order: number }) {
  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(rise, {
        toValue: 1,
        duration: 2400,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    );
    // Tiap uap mulai pada waktu berbeda
    const timer = setTimeout(() => loop.start(), 700 + order * 800);
    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [rise, order]);
  return (
    <Animated.View
      style={{
        position: "absolute",
        pointerEvents: "none",
        left: `${32 + order * 14}%`,
        top: "12%",
        width: "8%",
        aspectRatio: 0.5,
        opacity: rise.interpolate({
          inputRange: [0, 0.3, 1],
          outputRange: [0, 0.9, 0],
        }),
        transform: [
          {
            translateY: rise.interpolate({
              inputRange: [0, 1],
              outputRange: [18, -14],
            }),
          },
        ],
      }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 16 32">
        <Path
          d="M8 30 Q1 24 8 16 Q15 8 8 2"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={4}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  stage: { width: "100%", aspectRatio: W / H },
});
