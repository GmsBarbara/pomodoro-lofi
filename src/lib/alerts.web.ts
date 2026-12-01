/**
 * No navegador não há notificação agendada nem vibração confiável.
 * O fim da etapa é avisado com a notificação do navegador, se permitida,
 * e o título da aba mostra o tempo (ver App).
 */
let timer: ReturnType<typeof setTimeout> | null = null;

export async function scheduleEndAlert(endsAt: number, title: string, body: string) {
  await cancelEndAlert();
  if (typeof Notification === "undefined") return;
  if (Notification.permission === "default") await Notification.requestPermission();
  if (Notification.permission !== "granted") return;
  timer = setTimeout(() => new Notification(title, { body }), Math.max(0, endsAt - Date.now()));
}

export async function cancelEndAlert() {
  if (timer) clearTimeout(timer);
  timer = null;
}

export function celebrate() {
  navigator.vibrate?.(120);
}

let lock: { release: () => Promise<void> } | null = null;

export function keepScreenOn(on: boolean) {
  const wakeLock = (navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<typeof lock> } })
    .wakeLock;
  if (on && wakeLock && !lock) {
    wakeLock
      .request("screen")
      .then((l) => (lock = l))
      .catch(() => {});
  } else if (!on && lock) {
    lock.release().catch(() => {});
    lock = null;
  }
}
