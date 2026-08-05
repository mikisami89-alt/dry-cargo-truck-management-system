const PREFIX = "[Auth]";

/** Dev-only structured auth logs (token save/restore/guards). */
export function authDebug(step, detail) {
  if (!import.meta.env.DEV) return;
  if (detail !== undefined) {
    console.log(PREFIX, step, detail);
  } else {
    console.log(PREFIX, step);
  }
}
