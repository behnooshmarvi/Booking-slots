type ExpireCallback = (slotId: string) => void;

const timers = new Map<string, ReturnType<typeof setTimeout>>();

function clearExistingTimer(slotId: string) {
  const existingTimer = timers.get(slotId);

  if (existingTimer) {
    clearTimeout(existingTimer);
    timers.delete(slotId);
  }
}

export function scheduleReservationExpiry(
  slotId: string,
  confirmationDeadline: string,
  onExpire: ExpireCallback
) {
  clearExistingTimer(slotId);

  const deadlineTime = new Date(confirmationDeadline).getTime();
  const now = Date.now();
  const delay = Math.max(deadlineTime - now, 0);

  const timer = setTimeout(() => {
    timers.delete(slotId);
    onExpire(slotId);
  }, delay);

  timers.set(slotId, timer);
}

export function clearReservationExpiry(slotId: string) {
  clearExistingTimer(slotId);
}

export function clearAllReservationExpiryTimers() {
  for (const timer of timers.values()) {
    clearTimeout(timer);
  }

  timers.clear();
}