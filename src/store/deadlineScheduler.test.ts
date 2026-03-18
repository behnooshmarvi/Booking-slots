import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearAllReservationExpiryTimers,
  clearReservationExpiry,
  scheduleReservationExpiry,
} from './deadlineScheduler';

describe('deadlineScheduler', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    clearAllReservationExpiryTimers();
    vi.useRealTimers();
  });

  it('fires once at the deadline', () => {
    const onExpire = vi.fn();
    const deadline = new Date(Date.now() + 5_000).toISOString();

    scheduleReservationExpiry('slot-1', deadline, onExpire);

    vi.advanceTimersByTime(4_999);
    expect(onExpire).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(onExpire).toHaveBeenCalledWith('slot-1');
  });

  it('replaces an existing timer for the same slot', () => {
    const onExpire = vi.fn();
    const firstDeadline = new Date(Date.now() + 5_000).toISOString();
    const secondDeadline = new Date(Date.now() + 10_000).toISOString();

    scheduleReservationExpiry('slot-1', firstDeadline, onExpire);
    scheduleReservationExpiry('slot-1', secondDeadline, onExpire);

    vi.advanceTimersByTime(5_000);
    expect(onExpire).not.toHaveBeenCalled();

    vi.advanceTimersByTime(5_000);
    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(onExpire).toHaveBeenCalledWith('slot-1');
  });

  it('clears a timer for a slot', () => {
    const onExpire = vi.fn();
    const deadline = new Date(Date.now() + 5_000).toISOString();

    scheduleReservationExpiry('slot-1', deadline, onExpire);
    clearReservationExpiry('slot-1');

    vi.advanceTimersByTime(5_000);
    expect(onExpire).not.toHaveBeenCalled();
  });

  it('fires immediately when the deadline is already in the past', () => {
    const onExpire = vi.fn();
    const deadline = new Date(Date.now() - 1_000).toISOString();

    scheduleReservationExpiry('slot-1', deadline, onExpire);

    vi.advanceTimersByTime(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(onExpire).toHaveBeenCalledWith('slot-1');
  });

  it('clears all timers', () => {
    const onExpire = vi.fn();

    scheduleReservationExpiry(
      'slot-1',
      new Date(Date.now() + 5_000).toISOString(),
      onExpire
    );
    scheduleReservationExpiry(
      'slot-2',
      new Date(Date.now() + 7_000).toISOString(),
      onExpire
    );

    clearAllReservationExpiryTimers();

    vi.advanceTimersByTime(10_000);
    expect(onExpire).not.toHaveBeenCalled();
  });
});