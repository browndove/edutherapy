// Browser-side alerts for new messages and chat requests: a short chime and, when the tab
// is in the background, a system notification. Preferences are per device (localStorage).

const SOUND_KEY = "et-sound"; // "0" = off; on by default
const DESKTOP_KEY = "et-desktop"; // "1" = on; off until the user turns it on
const DND_KEY = "et-dnd"; // "1" = do not disturb (mutes both)

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

export const prefs = {
  sound: () => read(SOUND_KEY) !== "0",
  setSound: (on: boolean) => write(SOUND_KEY, on ? "1" : "0"),
  desktop: () =>
    read(DESKTOP_KEY) === "1" && typeof Notification !== "undefined" && Notification.permission === "granted",
  setDesktop: (on: boolean) => write(DESKTOP_KEY, on ? "1" : "0"),
  dnd: () => read(DND_KEY) === "1",
};

/** Asks the browser for permission (must run from a click). Returns whether alerts are now allowed. */
export async function enableDesktopAlerts(): Promise<"granted" | "denied" | "unsupported"> {
  if (typeof Notification === "undefined") return "unsupported";
  const result = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  prefs.setDesktop(result === "granted");
  return result === "granted" ? "granted" : "denied";
}

// ---------- Chime (Web Audio, no sound file needed) ----------

let ctx: AudioContext | null = null;

/** Browsers only allow sound after the user has interacted with the page; call on first tap/key. */
export function unlockAudio() {
  if (typeof window === "undefined") return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {}
}

/** A soft two-note chime (about 0.4 s). */
export function playChime() {
  if (!ctx || ctx.state !== "running") return;
  const now = ctx.currentTime;
  const notes: [number, number][] = [
    [880, 0], // A5
    [1318.5, 0.12], // E6
  ];
  for (const [freq, at] of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now + at);
    gain.gain.exponentialRampToValueAtTime(0.18, now + at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.32);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + at);
    osc.stop(now + at + 0.35);
  }
}

// ---------- Alert ----------

export type Alert = { title: string; body: string; href: string; tag: string };

let lastChime = 0;

/**
 * Plays the chime and, if the page is in the background, shows a system notification.
 * Message text is never shown in the notification, only who it's from, because these
 * conversations are private and notifications can appear on a lock screen.
 */
export function alertUser(alert: Alert, navigate: (href: string) => void) {
  if (prefs.dnd()) return;

  if (prefs.sound() && Date.now() - lastChime > 1500) {
    lastChime = Date.now();
    playChime();
  }

  if (document.visibilityState === "visible" && document.hasFocus()) return;
  if (!prefs.desktop()) return;
  try {
    const n = new Notification(alert.title, { body: alert.body, tag: alert.tag, icon: "/apple-icon.png" });
    n.onclick = () => {
      window.focus();
      navigate(alert.href);
      n.close();
    };
  } catch {}
}
