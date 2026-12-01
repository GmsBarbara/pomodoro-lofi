import * as Haptics from "expo-haptics";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import * as Notifications from "expo-notifications";

const KEEP_AWAKE_TAG = "pomodoro";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let scheduledId: string | null = null;

/** Agenda o aviso de fim da etapa, para chegar mesmo com o app em segundo plano. */
export async function scheduleEndAlert(endsAt: number, title: string, body: string) {
  await cancelEndAlert();
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return;
  scheduledId = await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(endsAt) },
  });
}

export async function cancelEndAlert() {
  if (scheduledId) {
    await Notifications.cancelScheduledNotificationAsync(scheduledId);
    scheduledId = null;
  }
}

export function celebrate() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

export function keepScreenOn(on: boolean) {
  if (on) activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
  else deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
}
