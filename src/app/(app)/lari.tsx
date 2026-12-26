import { getRuns, RunItem } from "@/backend/runs";
import { RunHistory } from "@/components/run-history";
import { RunRecorder } from "@/components/run-recorder";
import { Button, Heading, Notice, Screen } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/context/auth-context";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { ActivityIndicator } from "react-native";

/** Menu Lari: perekam, grafik perkembangan, dan riwayat per tanggal */
export default function Lari() {
  const { profile } = useAuth();
  const [runs, setRuns] = useState<RunItem[] | null>(null);
  const [error, setError] = useState("");
  const latest = useRef(0);
  const uid = profile?.uid;

  const load = useCallback(async () => {
    if (!uid) return;
    const turn = ++latest.current;
    const result = await getRuns(uid);
    if (turn !== latest.current) return; // sudah ada pemuatan yang lebih baru
    setError(result.error);
    setRuns((old) => {
      if (result.complete || !old) return result.runs;
      // Internet putus: riwayat yang sudah tampil jangan sampai hilang dari layar
      const ids = new Set(result.runs.map((r) => r.id));
      return [...result.runs, ...old.filter((r) => !ids.has(r.id))].sort(
        (a, b) => b.startedAt - a.startedAt,
      );
    });
  }, [uid]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!profile) return null;

  return (
    <Screen tab>
      <Heading>Lari</Heading>
      <RunRecorder
        profile={profile}
        onSaved={(session) => {
          // Langsung tampil di riwayat, tanpa menunggu kiriman ke server selesai
          setRuns((old) => [{ ...session, pending: true }, ...(old ?? [])]);
          load();
        }}
      />
      {error ? (
        <>
          <Notice>
            {error} Lari yang sudah disimpan tetap aman di HP dan dikirim saat
            internet tersambung.
          </Notice>
          <Button title="Coba lagi" variant="outline" onPress={load} />
        </>
      ) : null}
      {runs ? (
        <RunHistory runs={runs} />
      ) : (
        <ActivityIndicator size="large" color={Colors.primary} />
      )}
    </Screen>
  );
}
