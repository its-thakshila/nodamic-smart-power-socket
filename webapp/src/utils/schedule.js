// src/utils/schedule.js
// A schedule is { start: "HH:MM", end: "HH:MM", repeat: boolean, mode: "ON" | "OFF" }

const pad2 = (n) => String(n).padStart(2, "0");
const toMinutes = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
const formatTime = (date) => `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
const opposite = (state) => (state === "ON" ? "OFF" : "ON");

export function sameSchedule(a, b) {
  return (
    a.start === b.start && a.end === b.end && a.repeat === b.repeat && a.mode === b.mode
  );
}

/** One hour, starting at the next quarter hour */
export function suggestedSchedule(now = new Date()) {
  const start = new Date(now);
  start.setMinutes(Math.ceil(now.getMinutes() / 15) * 15, 0, 0);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  return { start: formatTime(start), end: formatTime(end), repeat: true, mode: "ON" };
}

/** Same rule as isInsideWindowLocal() in the firmware */
export function isInsideWindow({ start, end }, now = new Date()) {
  const s = toMinutes(start);
  const e = toMinutes(end);
  const n = now.getHours() * 60 + now.getMinutes();
  if (s === e) return false;
  return s < e ? n >= s && n < e : n >= s || n < e; // the second case runs overnight
}

/**
 * What activating a schedule does to the socket right now. Inside the window the
 * socket follows the schedule at once. Outside, it stays as it is until the start.
 */
export function previewActivation(schedule, relayState, now = new Date()) {
  const { start, end, mode } = schedule;
  if (relayState === mode) {
    return {
      switchesNow: false,
      text: `Your socket stays ${mode} until ${end}, then turns ${opposite(mode)}.`,
    };
  }
  if (isInsideWindow(schedule, now)) {
    return {
      switchesNow: true,
      text: `The current time is inside this schedule, so your socket will turn ${mode} as soon as you apply it.`,
    };
  }
  return {
    switchesNow: false,
    text: `Your socket stays ${relayState} until ${start}, then turns ${mode}.`,
  };
}
