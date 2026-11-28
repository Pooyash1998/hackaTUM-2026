// Haptic stand-in: vibrates on Android Chrome, no-op elsewhere.
export function feedback() {
  if (typeof navigator !== "undefined") navigator.vibrate?.(8);
}
