import { describe, expect, it } from 'vitest';
import { deriveSlotViewState } from './deriveSlotViewState';
import type { Reservation, Slot, Viewer } from './types';

function makeSlot(overrides: Partial<Slot> = {}): Slot {
  return {
    id: 'slot-1',
    startTime: '2026-03-18T10:00:00.000Z',
    durationMinutes: 30,
    status: 'available',
    ...overrides,
  };
}

function makeReservation(overrides: Partial<Reservation> = {}): Reservation {
  return {
    id: 'reservation-1',
    slotId: 'slot-1',
    requesterId: 'requester-1',
    requesterName: 'Alice',
    confirmationDeadline: '2026-03-18T10:10:00.000Z',
    ...overrides,
  };
}

describe('deriveSlotViewState', () => {
  it('allows a requester to reserve an available slot', () => {
    const slot = makeSlot({ status: 'available' });
    const viewer: Viewer = { role: 'requester', requesterId: 'requester-1' };

    const result = deriveSlotViewState(slot, null, viewer);

    expect(result).toEqual({
      kind: 'available',
      title: 'Available',
      subtitle: 'This slot can be reserved.',
      actions: {
        canReserve: true,
        canConfirm: false,
        canCancel: false,
      },
    });
  });

  it('does not allow an operator to reserve an available slot', () => {
    const slot = makeSlot({ status: 'available' });
    const viewer: Viewer = { role: 'operator' };

    const result = deriveSlotViewState(slot, null, viewer);

    expect(result).toEqual({
      kind: 'available',
      title: 'Available',
      subtitle: 'This slot can be reserved.',
      actions: {
        canReserve: false,
        canConfirm: false,
        canCancel: false,
      },
    });
  });

  it('shows pending confirmation with requester name to the operator', () => {
    const slot = makeSlot({ status: 'reserved' });
    const reservation = makeReservation();
    const viewer: Viewer = { role: 'operator' };

    const result = deriveSlotViewState(slot, reservation, viewer);

    expect(result).toEqual({
      kind: 'reserved-pending-operator',
      title: 'Pending confirmation',
      subtitle: 'Review and confirm or cancel this reservation.',
      requesterName: 'Alice',
      actions: {
        canReserve: false,
        canConfirm: true,
        canCancel: true,
      },
    });
  });

  it('shows reserved state to the requester who owns the reservation', () => {
    const slot = makeSlot({ status: 'reserved' });
    const reservation = makeReservation({ requesterId: 'requester-1' });
    const viewer: Viewer = { role: 'requester', requesterId: 'requester-1' };

    const result = deriveSlotViewState(slot, reservation, viewer);

    expect(result).toEqual({
      kind: 'reserved-pending-owner',
      title: 'Reserved',
      subtitle: 'Awaiting operator confirmation.',
      actions: {
        canReserve: false,
        canConfirm: false,
        canCancel: false,
      },
    });
  });

  it('hides requester identity from another requester', () => {
    const slot = makeSlot({ status: 'reserved' });
    const reservation = makeReservation({ requesterId: 'requester-1' });
    const viewer: Viewer = { role: 'requester', requesterId: 'requester-2' };

    const result = deriveSlotViewState(slot, reservation, viewer);

    expect(result).toEqual({
      kind: 'reserved-pending-other',
      title: 'Pending confirmation',
      subtitle: 'This slot is currently being processed.',
      actions: {
        canReserve: false,
        canConfirm: false,
        canCancel: false,
      },
    });
  });

  it('shows confirmed state and requester name to the operator', () => {
    const slot = makeSlot({ status: 'confirmed' });
    const reservation = makeReservation();
    const viewer: Viewer = { role: 'operator' };

    const result = deriveSlotViewState(slot, reservation, viewer);

    expect(result).toEqual({
      kind: 'confirmed',
      title: 'Confirmed',
      subtitle: 'This reservation has been confirmed.',
      requesterName: 'Alice',
      actions: {
        canReserve: false,
        canConfirm: false,
        canCancel: false,
      },
    });
  });

  it('shows confirmed state to the requester who owns the reservation', () => {
    const slot = makeSlot({ status: 'confirmed' });
    const reservation = makeReservation({ requesterId: 'requester-1' });
    const viewer: Viewer = { role: 'requester', requesterId: 'requester-1' };

    const result = deriveSlotViewState(slot, reservation, viewer);

    expect(result).toEqual({
      kind: 'confirmed',
      title: 'Confirmed',
      subtitle: 'Your reservation has been confirmed.',
      actions: {
        canReserve: false,
        canConfirm: false,
        canCancel: false,
      },
    });
  });

  it('shows not available to another requester when a slot is already confirmed', () => {
    const slot = makeSlot({ status: 'confirmed' });
    const reservation = makeReservation({ requesterId: 'requester-1' });
    const viewer: Viewer = { role: 'requester', requesterId: 'requester-2' };

    const result = deriveSlotViewState(slot, reservation, viewer);

    expect(result).toEqual({
      kind: 'unavailable',
      title: 'Not available',
      subtitle: 'This slot has already been confirmed for another requester.',
      actions: {
        canReserve: false,
        canConfirm: false,
        canCancel: false,
      },
    });
  });

  it('shows cancelled state to the operator', () => {
    const slot = makeSlot({ status: 'cancelled' });
    const reservation = makeReservation({ requesterId: 'requester-1' });
    const viewer: Viewer = { role: 'operator' };

    const result = deriveSlotViewState(slot, reservation, viewer);

    expect(result).toEqual({
      kind: 'cancelled',
      title: 'Cancelled',
      subtitle: 'This reservation was cancelled.',
      requesterName: 'Alice',
      actions: {
        canReserve: false,
        canConfirm: false,
        canCancel: false,
      },
    });
  });

  it('shows cancelled state to the requester who owned the reservation', () => {
    const slot = makeSlot({ status: 'cancelled' });
    const reservation = makeReservation({ requesterId: 'requester-1' });
    const viewer: Viewer = { role: 'requester', requesterId: 'requester-1' };

    const result = deriveSlotViewState(slot, reservation, viewer);

    expect(result).toEqual({
      kind: 'cancelled',
      title: 'Cancelled',
      subtitle: 'Your reservation was cancelled.',
      actions: {
        canReserve: false,
        canConfirm: false,
        canCancel: false,
      },
    });
  });

  it('shows available to another requester when a cancelled slot belonged to someone else', () => {
    const slot = makeSlot({ status: 'cancelled' });
    const reservation = makeReservation({ requesterId: 'requester-1' });
    const viewer: Viewer = { role: 'requester', requesterId: 'requester-2' };

    const result = deriveSlotViewState(slot, reservation, viewer);

    expect(result).toEqual({
      kind: 'available',
      title: 'Available',
      subtitle: 'This slot can be reserved.',
      actions: {
        canReserve: true,
        canConfirm: false,
        canCancel: false,
      },
    });
  });

  it('throws an error when a reserved slot has no reservation', () => {
    const slot = makeSlot({ status: 'reserved' });
    const viewer: Viewer = { role: 'operator' };

    expect(() => deriveSlotViewState(slot, null, viewer)).toThrowError(
      'Reserved slot must have a reservation'
    );
  });
});