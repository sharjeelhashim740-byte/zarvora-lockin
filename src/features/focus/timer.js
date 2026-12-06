export function formatSeconds(value) {
  const safe = Math.max(0, Math.floor(Number(value) || 0));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
}

export function remainingSeconds(durationSeconds, elapsedSeconds) {
  return Math.max(0, Math.floor(Number(durationSeconds) - Number(elapsedSeconds)) || 0);
}

export function selectedMethod(methods, name, fallback) {
  return Object.prototype.hasOwnProperty.call(methods, name) ? methods[name] : methods[fallback];
}
