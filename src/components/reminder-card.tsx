import { describeError } from "@/backend/errors";
import { getReminder, saveReminder, tryReminder } from "@/backend/reminders";
import type { Reminder } from "@/backend/types";
import {
  Body,
  Button,
  Card,
  Choice,
  Field,
  Heading,
  Notice,
} from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { Option } from "@/data/options";
import { longDate } from "@/lib/date";
import {
  checkReminder,
  emptyReminder,
  maskTime,
  nextReminder,
  timesOf,
  toMinutes,
} from "@/lib/reminder";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";

const DAYS = [
  { id: 1, name: "Sen" },
  { id: 2, name: "Sel" },
  { id: 3, name: "Rab" },
  { id: 4, name: "Kam" },
  { id: 5, name: "Jum" },
  { id: 6, name: "Sab" },
  { id: 0, name: "Min" },
];
const MODES: Option<Reminder["mode"]>[] = [
  { value: "times", label: "Jam tertentu", hint: "Misalnya 06:30 dan 17:00" },
  {
    value: "interval",
    label: "Setiap beberapa jam",
    hint: "Misalnya setiap 3 jam, dari pagi sampai malam",
  },
];

/** Pengaturan alarm latihan */
export function ReminderCard({ uid }: { uid: string }) {
  const [r, setR] = useState<Reminder>(() => emptyReminder(uid));
  const [saved, setSaved] = useState<Reminder | null>(null); // yang benar-benar terpasang
  const [open, setOpen] = useState(false);
  const [newTime, setNewTime] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let current = true;
    getReminder(uid)
      .then((found) => {
        if (!current || !found) return;
        setR(found);
        setSaved(found);
      })
      .catch(() => {}); // tanpa internet: alarm di HP tetap berjalan
    return () => {
      current = false;
    };
  }, [uid]);

  const change = (part: Partial<Reminder>) => {
    setR((old) => ({ ...old, ...part }));
    setError("");
    setInfo("");
  };

  async function run(work: () => Promise<string>) {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      setInfo(await work());
    } catch (e) {
      setError(describeError(e));
    } finally {
      setBusy(false);
    }
  }

  function save(next: Reminder) {
    const wrong = next.active ? checkReminder(next) : "";
    if (wrong) return setError(wrong);
    run(async () => {
      await saveReminder(next);
      setR(next);
      setSaved(next);
      setOpen(false);
      return next.active ? "Pengingat aktif." : "Pengingat dimatikan.";
    });
  }

  function addTime() {
    if (toMinutes(newTime) === null)
      return setError("Isi jam dengan benar, contoh 06:30.");
    change({ times: [...new Set([...r.times, newTime])].sort() });
    setNewTime("");
  }

  const times = timesOf(r);
  const next = saved?.active ? nextReminder(saved) : null;

  return (
    <Card>
      <View style={s.row}>
        <Heading>Pengingat latihan</Heading>
        <Switch
          value={r.active}
          disabled={busy}
          onValueChange={(active) => {
            if (active) {
              change({ active });
              setOpen(true);
            } else save({ ...r, active });
          }}
          accessibilityLabel="Nyalakan pengingat latihan"
          trackColor={{ true: Colors.primary, false: Colors.border }}
          thumbColor={Colors.surface}
        />
      </View>
      <Body muted>
        {next
          ? `Berikutnya: ${longDate(next)} pukul ${String(next.getHours()).padStart(2, "0")}:${String(next.getMinutes()).padStart(2, "0")}`
          : r.active
            ? "Atur jadwalnya, lalu tekan Simpan pengingat."
            : "Belum aktif. Nyalakan agar FitSync membunyikan alarm latihan."}
      </Body>

      {open && r.active ? (
        <>
          <Choice
            label="Cara mengingatkan"
            options={MODES}
            value={r.mode}
            onChange={(mode) => change({ mode })}
          />

          {r.mode === "times" ? (
            <>
              <View style={s.wrap}>
                {r.times.map((t) => (
                  <Pressable
                    key={t}
                    onPress={() =>
                      change({ times: r.times.filter((x) => x !== t) })
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`Hapus jam ${t}`}
                    style={s.time}
                  >
                    <Text style={s.timeText}>{t} ✕</Text>
                  </Pressable>
                ))}
              </View>
              <Field
                label="Tambah jam (24 jam)"
                value={newTime}
                onChangeText={(t) => {
                  setNewTime(maskTime(t));
                  setError("");
                }}
                keyboardType="number-pad"
                placeholder="Contoh: 06:30"
              />
              <Button title="Tambah jam" variant="outline" onPress={addTime} />
            </>
          ) : (
            <>
              <Text style={s.label}>Ulangi setiap</Text>
              <View style={s.row}>
                <Step
                  text="−"
                  label="Kurangi jam"
                  onPress={() =>
                    change({ everyHours: Math.max(1, r.everyHours - 1) })
                  }
                />
                <Text style={s.hours}>{r.everyHours} jam</Text>
                <Step
                  text="+"
                  label="Tambah jam"
                  onPress={() =>
                    change({ everyHours: Math.min(12, r.everyHours + 1) })
                  }
                />
              </View>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Field
                    label="Mulai jam"
                    value={r.from}
                    onChangeText={(t) => change({ from: maskTime(t) })}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Field
                    label="Sampai jam"
                    value={r.to}
                    onChangeText={(t) => change({ to: maskTime(t) })}
                    keyboardType="number-pad"
                  />
                </View>
              </View>
            </>
          )}

          <Text style={s.label}>Hari</Text>
          <View style={s.wrap}>
            {DAYS.map((d) => {
              const on = r.days.includes(d.id);
              return (
                <Pressable
                  key={d.id}
                  onPress={() =>
                    change({
                      days: on
                        ? r.days.filter((x) => x !== d.id)
                        : [...r.days, d.id],
                    })
                  }
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  style={[s.day, on && s.dayOn]}
                >
                  <Text style={[s.dayText, on && { color: Colors.onPrimary }]}>
                    {d.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Body muted>
            {times.length > 0
              ? `Berbunyi ${times.length} kali sehari: ${times.join(", ")}`
              : "Belum ada jam yang dipilih."}
          </Body>
          <Button
            title="Simpan pengingat"
            onPress={() => save(r)}
            busy={busy}
          />
          <Button
            title="Coba bunyikan"
            variant="outline"
            disabled={busy}
            onPress={() =>
              run(async () => {
                await tryReminder();
                return "Pengingat contoh berbunyi 5 detik lagi. Coba kunci layar HP.";
              })
            }
          />
        </>
      ) : r.active ? (
        <Button
          title="Ubah jadwal"
          variant="outline"
          onPress={() => setOpen(true)}
        />
      ) : null}
      {error ? <Notice>{error}</Notice> : null}
      {info ? <Notice tone="info">{info}</Notice> : null}
    </Card>
  );
}

const Step = ({
  text,
  label,
  onPress,
}: {
  text: string;
  label: string;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={label}
    style={s.step}
  >
    <Text style={s.stepText}>{text}</Text>
  </Pressable>
);

const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  label: { color: Colors.text, fontSize: 14, fontWeight: "600" },
  time: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 22,
    backgroundColor: Colors.accentSoft,
  },
  timeText: { color: Colors.primaryDark, fontSize: 16, fontWeight: "700" },
  day: {
    minHeight: 44,
    minWidth: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dayOn: {
    backgroundColor: Colors.primaryDark,
    borderColor: Colors.primaryDark,
  },
  dayText: { color: Colors.text, fontSize: 14, fontWeight: "600" },
  hours: { color: Colors.text, fontSize: 22, fontWeight: "800" },
  step: {
    width: 56,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  stepText: { color: Colors.primaryDark, fontSize: 24, fontWeight: "700" },
});
