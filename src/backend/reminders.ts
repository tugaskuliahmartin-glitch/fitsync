import { timesOf, toMinutes } from "@/lib/reminder";
import * as Notifications from "expo-notifications";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { UserError } from "./errors";
import { db } from "./firebase";
import { withTimeout } from "./profile";
import type { Reminder } from "./types";

const CHANNEL = "latihan-alarm";
const CONTENT: Notifications.NotificationContentInput = {
  title: "Waktunya latihan!",
  body: "Target hari ini sudah menunggu. Ketuk untuk mulai.",
  sound: true,
  data: { screen: "latihan" },
};

// Tanpa ini, pengingat tidak tampil saat FitSync sedang terbuka
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Meminta izin dan menyiapkan saluran bersuara alarm. Suaranya mengikuti volume alarm HP. */
async function prepare() {
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: "Pengingat latihan",
    importance: Notifications.AndroidImportance.MAX,
    sound: "default",
    vibrationPattern: [0, 600, 300, 600, 300, 600],
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    audioAttributes: {
      usage: Notifications.AndroidAudioUsage.ALARM,
      contentType: Notifications.AndroidAudioContentType.SONIFICATION,
    },
  });
  const now = await Notifications.getPermissionsAsync();
  const { granted } = now.granted
    ? now
    : await Notifications.requestPermissionsAsync();
  if (!granted)
    throw new UserError(
      "Izin notifikasi ditolak. Buka Pengaturan HP, Aplikasi, FitSync, Notifikasi, lalu izinkan.",
    );
}

/** Memasang ulang semua jadwal di HP. Jadwal lama selalu dihapus dulu agar tidak ganda. */
async function schedule(r: Reminder) {
  if (r.active) await prepare(); // izin ditolak: jadwal lama dibiarkan
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!r.active) return;
  const { DAILY, WEEKLY } = Notifications.SchedulableTriggerInputTypes;
  for (const time of timesOf(r)) {
    const min = toMinutes(time) ?? 0;
    // alarmClock: tidak ditunda oleh penghemat baterai HP
    const at = {
      hour: Math.floor(min / 60),
      minute: min % 60,
      channelId: CHANNEL,
      delivery: "alarmClock" as const,
    };
    if (r.days.length === 7)
      await Notifications.scheduleNotificationAsync({
        content: CONTENT,
        trigger: { type: DAILY, ...at },
      });
    else
      for (const day of r.days)
        await Notifications.scheduleNotificationAsync({
          content: CONTENT,
          trigger: { type: WEEKLY, weekday: day + 1, ...at }, // 1 = Minggu
        });
  }
}

const place = (uid: string) => doc(db, "reminders", `${uid}_workout`);

export async function getReminder(uid: string): Promise<Reminder | null> {
  const snap = await withTimeout(getDoc(place(uid)));
  return snap.exists() ? (snap.data() as Reminder) : null;
}

/** Alarm dipasang di HP lebih dulu, jadi tetap berbunyi walau penyimpanan ke server gagal */
export async function saveReminder(r: Reminder) {
  await schedule(r);
  await withTimeout(setDoc(place(r.uid), r));
}

/** Setelah login di HP baru atau pasang ulang aplikasi, alarm dipasang lagi dari server */
export async function restoreReminder(uid: string) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  if (scheduled.length > 0) return;
  const r = await getReminder(uid);
  const { granted } = await Notifications.getPermissionsAsync();
  if (r?.active && granted) await schedule(r);
}

/** Dipanggil saat keluar akun, agar alarm tidak berbunyi untuk pengguna lain */
export const clearReminders = () =>
  Notifications.cancelAllScheduledNotificationsAsync();

/** Membunyikan contoh pengingat 5 detik lagi */
export async function tryReminder() {
  await prepare();
  await Notifications.scheduleNotificationAsync({
    content: CONTENT,
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: CHANNEL,
    },
  });
}
