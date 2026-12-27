import { Colors, Radius } from "@/constants/theme";
import { Motion, MotionId, MOTIONS } from "@/data/motions";
import { poseAt, solve, Vec } from "@/lib/figure";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Rect } from "react-native-svg";

const PROP = Colors.text;
const FRAME_MS = 33; // sekitar 30 gambar per detik

/** Video animasi gerakan, digambar langsung oleh aplikasi sehingga tidak memerlukan internet */
export function ExerciseMotion({ id }: { id: MotionId }) {
  const motion: Motion = MOTIONS[id];
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [slow, setSlow] = useState(false);
  const clock = useRef(0);

  useEffect(() => {
    if (!playing) return;
    let before = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      clock.current += (now - before) * (slow ? 0.5 : 1);
      before = now;
      setTime(clock.current);
    }, FRAME_MS);
    return () => clearInterval(timer);
  }, [playing, slow]);

  const { cue } = poseAt(motion.frames, time);
  return (
    <View style={s.card}>
      <Figure motion={motion} time={time} />
      <Text style={s.cue}>{cue}</Text>
      <View style={s.controls}>
        <Control
          text={playing ? "Jeda" : "Putar"}
          onPress={() => setPlaying(!playing)}
        />
        <Control
          text={slow ? "Kecepatan normal" : "Perlambat"}
          onPress={() => setSlow(!slow)}
        />
      </View>
    </View>
  );
}

/** Gambar kecil yang diam, untuk daftar latihan */
export function MotionThumb({ id }: { id: MotionId }) {
  const motion: Motion = MOTIONS[id];
  // Diambil di ujung gerakan pertama, saat bentuk latihannya paling jelas
  return (
    <View style={s.thumb}>
      <Figure motion={motion} time={motion.frames[0].ms - 1} />
    </View>
  );
}

const Control = ({ text, onPress }: { text: string; onPress: () => void }) => (
  <Pressable onPress={onPress} accessibilityRole="button" style={s.control}>
    <Text style={s.controlText}>{text}</Text>
  </Pressable>
);

const Limb = ({
  from,
  to,
  width,
  color,
}: {
  from: Vec;
  to: Vec;
  width: number;
  color: string;
}) => (
  <Line
    x1={from[0]}
    y1={from[1]}
    x2={to[0]}
    y2={to[1]}
    stroke={color}
    strokeWidth={width}
    strokeLinecap="round"
  />
);

function Figure({ motion, time }: { motion: Motion; time: number }) {
  const { pose } = poseAt(motion.frames, time);
  const f = solve(pose, motion.bend);
  const hand = f.arm.end;
  const foot = f.leg.end;
  const far = Colors.accent; // sisi badan yang jauh dibuat lebih muda
  const near = Colors.primary;
  const body = Colors.primaryDark;
  return (
    <Svg
      width="100%"
      style={{ aspectRatio: 200 / 162 }}
      viewBox="0 -18 200 162"
    >
      <Rect x={0} y={138} width={200} height={3} fill={Colors.border} />
      {motion.boxes?.map(([x, y, w, h]) => (
        <Rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={w}
          height={h}
          rx={2}
          fill="#B9C3CB"
        />
      ))}
      {motion.cable ? (
        <Limb from={motion.cable} to={hand} width={1.5} color={Colors.muted} />
      ) : null}

      <Limb from={f.shoulder} to={f.arm2.middle} width={8} color={far} />
      <Limb from={f.arm2.middle} to={f.arm2.end} width={8} color={far} />
      <Limb from={f.hip} to={f.leg2.middle} width={11} color={far} />
      <Limb from={f.leg2.middle} to={f.leg2.end} width={10} color={far} />
      <Limb from={f.leg2.end} to={f.leg2.tip} width={6} color={far} />

      <Limb from={f.hip} to={f.shoulder} width={17} color={body} />
      <Circle cx={f.head[0]} cy={f.head[1]} r={9.5} fill={body} />

      <Limb from={f.hip} to={f.leg.middle} width={11} color={near} />
      <Limb from={f.leg.middle} to={f.leg.end} width={10} color={near} />
      <Limb from={f.leg.end} to={f.leg.tip} width={6} color={near} />

      {motion.prop === "sled" ? (
        <Limb
          from={[foot[0] - 6, foot[1] - 18]}
          to={[foot[0] + 18, foot[1] + 6]}
          width={5}
          color={PROP}
        />
      ) : null}
      {motion.prop === "bag" ? (
        <Rect
          x={hand[0] - 10}
          y={hand[1]}
          width={20}
          height={22}
          rx={5}
          fill={PROP}
        />
      ) : null}

      <Limb from={f.shoulder} to={f.arm.middle} width={8} color={near} />
      <Limb from={f.arm.middle} to={hand} width={8} color={near} />

      {motion.prop === "dumbbell" ? (
        <Circle cx={hand[0]} cy={hand[1]} r={7} fill={PROP} />
      ) : null}
      {motion.prop === "bar" ? (
        <Limb
          from={[hand[0] - 7, hand[1]]}
          to={[hand[0] + 7, hand[1]]}
          width={4}
          color={PROP}
        />
      ) : null}
      {motion.prop === "handle" ? (
        <Limb
          from={[hand[0], hand[1] - 6]}
          to={[hand[0], hand[1] + 6]}
          width={4}
          color={PROP}
        />
      ) : null}
    </Svg>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    paddingBottom: 10,
  },
  cue: {
    color: Colors.primaryDark,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    paddingHorizontal: 12,
    paddingTop: 6,
    minHeight: 30,
  },
  controls: { flexDirection: "row", justifyContent: "center", gap: 8 },
  control: { minHeight: 44, paddingHorizontal: 14, justifyContent: "center" },
  controlText: { color: Colors.primaryDark, fontSize: 14, fontWeight: "600" },
  thumb: {
    width: 74,
    backgroundColor: Colors.accentSoft,
    borderRadius: 10,
    overflow: "hidden",
  },
});
