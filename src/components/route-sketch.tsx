import { Body } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useState } from "react";
import { View } from "react-native";
import Svg, { Circle, Polyline } from "react-native-svg";

const HEIGHT = 170;
const PAD = 16;

/** Bentuk rute lari, digambar langsung dari koordinat tanpa layanan peta */
export function RouteSketch({ route }: { route: number[] }) {
  const [width, setWidth] = useState(0);
  if (route.length < 4)
    return <Body muted>Rute terlalu pendek untuk digambar.</Body>;

  // Garis bujur makin rapat menjauhi khatulistiwa, jadi disesuaikan agar bentuk rute tidak gepeng
  const shrink = Math.cos((route[0] * Math.PI) / 180);
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i < route.length; i += 2)
    points.push({ x: route[i + 1] * shrink, y: -route[i] });
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  const [minY, maxY] = [Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(
    (width - PAD * 2) / Math.max(maxX - minX, 1e-6),
    (HEIGHT - PAD * 2) / Math.max(maxY - minY, 1e-6),
  );
  const place = (p: { x: number; y: number }) => ({
    x: width / 2 + (p.x - (minX + maxX) / 2) * scale,
    y: HEIGHT / 2 + (p.y - (minY + maxY) / 2) * scale,
  });
  const start = place(points[0]);
  const end = place(points[points.length - 1]);

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{
        backgroundColor: Colors.accentSoft,
        borderRadius: 12,
        minHeight: HEIGHT,
      }}
    >
      {width > 0 ? (
        <Svg width={width} height={HEIGHT}>
          <Polyline
            points={points
              .map(place)
              .map((p) => `${p.x},${p.y}`)
              .join(" ")}
            fill="none"
            stroke={Colors.primary}
            strokeWidth={4}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <Circle
            cx={start.x}
            cy={start.y}
            r={7}
            fill={Colors.surface}
            stroke={Colors.primaryDark}
            strokeWidth={3}
          />
          <Circle cx={end.x} cy={end.y} r={7} fill={Colors.primaryDark} />
        </Svg>
      ) : null}
      <View style={{ paddingHorizontal: 12, paddingBottom: 10 }}>
        <Body muted>Lingkaran putih: mulai. Lingkaran biru: selesai.</Body>
      </View>
    </View>
  );
}
