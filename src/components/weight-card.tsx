import { describeError } from "@/backend/errors";
import { saveWeight } from "@/backend/logs";
import type { BodyLog } from "@/backend/types";
import { Body, Button, Card, Field, Heading, Notice } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { shortDate } from "@/lib/date";
import { parseWeight } from "@/lib/profile-input";
import { useState } from "react";
import { View } from "react-native";
import Svg, { Circle, Line, Polyline, Text as SvgText } from "react-native-svg";

const comma = (n: number) => String(n).replace(".", ",");

/** Kartu berat badan: catatan terakhir, grafik, dan pencatatan hari ini */
export function WeightCard({
  uid,
  weights,
  onSaved,
}: {
  uid: string;
  weights: BodyLog[];
  onSaved: () => Promise<void>;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const last = weights.at(-1);

  async function save() {
    const kg = parseWeight(text);
    if (kg === null) return setError("Isi antara 25 dan 300 kg.");
    setBusy(true);
    setFailure("");
    try {
      await saveWeight(uid, kg);
      setText("");
      await onSaved();
    } catch (e) {
      setFailure(describeError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <Heading>Berat badan</Heading>
      {last ? (
        <Body>
          Terakhir {comma(last.weightKg)} kg, dicatat {shortDate(last.date)}
        </Body>
      ) : null}
      {weights.length > 1 ? (
        <Chart weights={weights} />
      ) : (
        <Body muted>
          Grafik muncul setelah ada catatan dari dua hari yang berbeda.
        </Body>
      )}
      <Field
        label="Berat hari ini"
        value={text}
        onChangeText={(t) => {
          setText(t);
          setError("");
        }}
        error={error}
        keyboardType="decimal-pad"
        placeholder="Contoh: 65,5"
        suffix="kg"
        maxLength={5}
      />
      {failure ? <Notice>{failure}</Notice> : null}
      <Button
        title="Catat berat"
        variant="outline"
        onPress={save}
        busy={busy}
      />
    </Card>
  );
}

const HEIGHT = 180;
const PAD = { left: 34, right: 20, top: 12, bottom: 28 };

/** Grafik garis berat badan. Setiap titik digambar sendiri agar label tanggal selalu tepat di bawahnya. */
function Chart({ weights }: { weights: BodyLog[] }) {
  const [width, setWidth] = useState(0);
  const values = weights.map((w) => w.weightKg);
  // Sumbu tegak dimulai dekat berat terendah agar perubahan kecil tetap terlihat
  const bottom = Math.floor(Math.min(...values) - 0.5);
  const top = Math.ceil(Math.max(...values) + 0.5);
  const step = Math.ceil((top - bottom) / 4);
  const lines: number[] = [];
  for (let v = bottom; v <= top; v += step) lines.push(v);

  const n = weights.length;
  const x = (i: number) =>
    PAD.left + 14 + (i * (width - PAD.left - PAD.right - 14)) / (n - 1);
  const y = (v: number) =>
    PAD.top + ((top - v) / (top - bottom)) * (HEIGHT - PAD.top - PAD.bottom);
  // Lebih dari 6 titik: tanggal ditampilkan selang-seling agar tidak bertumpuk
  const every = n > 6 ? 2 : 1;

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ height: HEIGHT }}
    >
      {width > 0 ? (
        <Svg width={width} height={HEIGHT}>
          {lines.map((v) => (
            <Line
              key={`garis-${v}`}
              x1={PAD.left}
              x2={width}
              y1={y(v)}
              y2={y(v)}
              stroke={Colors.border}
            />
          ))}
          {lines.map((v) => (
            <SvgText
              key={`angka-${v}`}
              x={PAD.left - 8}
              y={y(v) + 4}
              fontSize={12}
              fill={Colors.muted}
              textAnchor="end"
            >
              {v}
            </SvgText>
          ))}
          <Polyline
            points={weights.map((w, i) => `${x(i)},${y(w.weightKg)}`).join(" ")}
            fill="none"
            stroke={Colors.primary}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {weights.map((w, i) => (
            <Circle
              key={w.date}
              cx={x(i)}
              cy={y(w.weightKg)}
              r={5}
              fill={Colors.primaryDark}
            />
          ))}
          {weights.map((w, i) =>
            (n - 1 - i) % every === 0 ? (
              <SvgText
                key={`tanggal-${w.date}`}
                x={x(i)}
                y={HEIGHT - 8}
                fontSize={12}
                fill={Colors.muted}
                textAnchor="middle"
              >
                {shortDate(w.date)}
              </SvgText>
            ) : null,
          )}
        </Svg>
      ) : null}
    </View>
  );
}
