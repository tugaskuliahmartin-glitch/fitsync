import { describeError } from "@/backend/errors";
import {
  canRunInBackground,
  getRun,
  loadRun,
  resetRun,
  startRun,
  stopRun,
  subscribeRun,
} from "@/backend/run-tracker";
import { keepRun } from "@/backend/runs";
import type { Profile, RunSession } from "@/backend/types";
import { Button, Notice } from "@/components/ui";
import { Colors, Radius, Spacing } from "@/constants/theme";
import { clock, num } from "@/lib/format";
import { measure, Run, speedNow, toSession } from "@/lib/run";
import { useEffect, useState, useSyncExternalStore } from "react";
import { StyleSheet, Text, View } from "react-native";

/** Panel perekam: angka langsung dan tombol Mulai, Stop, Simpan, Reset */
export function RunRecorder({
  profile,
  onSaved,
}: {
  profile: Profile;
  onSaved: (session: RunSession) => void;
}) {
  const run = useSyncExternalStore(subscribeRun, getRun, getRun);
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const { status } = run;
  const uid = profile.uid;

  useEffect(() => {
    loadRun().then(() => {
      // Sesi milik akun lain di HP yang sama tidak boleh tercampur
      const owner = getRun().uid;
      if (owner && owner !== uid) resetRun();
    });
  }, [uid]);

  useEffect(() => {
    if (status !== "running") return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [status]);

  async function act(work: () => Promise<void>) {
    setBusy(true);
    setError("");
    setConfirmReset(false);
    try {
      await work();
    } catch (e) {
      setError(describeError(e));
    } finally {
      setNow(Date.now());
      setBusy(false);
    }
  }

  async function save() {
    const session = toSession(run, profile, Date.now());
    if (!session) return;
    if (session.distanceM < 20 && session.steps < 20) {
      setError(
        "Belum ada pergerakan untuk disimpan. Tekan Lanjutkan, atau Reset untuk mengulang.",
      );
      return;
    }
    await act(async () => {
      await keepRun(session); // aman di HP dulu, baru layar dikosongkan
      await resetRun();
      onSaved(session);
    });
  }

  const m = measure(run, profile, Math.max(now, run.since ?? 0));
  const live = status === "running" ? speedNow(run, now) : 0;

  return (
    <View style={{ gap: Spacing.sm }}>
      <View style={s.panel}>
        <Text style={s.state}>{stateText(run)}</Text>
        <Text style={s.distance}>
          {num(m.distanceM / 1000, 2)} <Text style={s.unit}>km</Text>
        </Text>
        <Text style={s.time}>{clock(m.durationSec)}</Text>
        <View style={s.grid}>
          <Cell
            value={num(m.steps)}
            label={m.stepsEstimated ? "langkah (perkiraan)" : "langkah"}
          />
          <Cell value={num(live, 1)} label="km/jam sekarang" />
          <Cell value={num(m.speedKmh, 1)} label="km/jam rata-rata" />
          <Cell value={num(m.kcal)} label="kkal terbakar" />
        </View>
      </View>

      {run.interrupted ? (
        <Notice tone="info">
          Perekaman sempat terputus. Waktu selama terputus tidak dihitung, dan
          data sebelumnya tetap aman.
        </Notice>
      ) : null}
      {error ? <Notice>{error}</Notice> : null}

      {status === "idle" ? (
        <Button
          title="Mulai"
          busy={busy}
          onPress={() => act(() => startRun(uid))}
        />
      ) : null}
      {status === "running" ? (
        <Button title="Stop" busy={busy} onPress={() => act(stopRun)} />
      ) : null}
      {status === "stopped" ? (
        <>
          <Button title="Simpan" busy={busy} onPress={save} />
          <Button
            title="Lanjutkan"
            variant="outline"
            disabled={busy}
            onPress={() => act(() => startRun(uid))}
          />
          <Button
            title={confirmReset ? "Yakin? Ketuk lagi untuk menghapus" : "Reset"}
            variant="outline"
            disabled={busy}
            onPress={() =>
              confirmReset ? act(resetRun) : setConfirmReset(true)
            }
          />
        </>
      ) : null}

      {!canRunInBackground ? (
        <Notice tone="info">
          Mode Expo Go: lari hanya terekam selama layar menyala dan FitSync
          terbuka. Pasang APK FitSync agar tetap merekam saat layar mati.
        </Notice>
      ) : null}
    </View>
  );
}

function stateText(run: Run): string {
  if (run.status === "idle") return "Siap merekam lari atau jalan";
  if (run.status === "stopped") return "Berhenti. Simpan atau lanjutkan?";
  if (run.accuracy === null) return "Merekam. Mencari sinyal GPS...";
  return run.accuracy > 30
    ? "Merekam. GPS lemah, cari tempat terbuka"
    : `Merekam. GPS baik (±${Math.round(run.accuracy)} m)`;
}

const Cell = ({ value, label }: { value: string; label: string }) => (
  <View style={s.cell}>
    <Text style={s.cellValue}>{value}</Text>
    <Text style={s.cellLabel}>{label}</Text>
  </View>
);

const s = StyleSheet.create({
  panel: {
    backgroundColor: Colors.primaryDark,
    borderRadius: Radius,
    padding: Spacing.lg,
  },
  state: { color: Colors.onPrimary, fontSize: 14 },
  distance: {
    color: Colors.onPrimary,
    fontSize: 60,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  unit: { fontSize: 22, fontWeight: "600" },
  time: {
    color: Colors.accent,
    fontSize: 28,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: Spacing.md,
    rowGap: Spacing.md,
  },
  cell: { width: "50%" },
  cellValue: {
    color: Colors.onPrimary,
    fontSize: 24,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  cellLabel: { color: Colors.onPrimary, fontSize: 13 },
});
