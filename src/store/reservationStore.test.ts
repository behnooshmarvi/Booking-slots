import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useReservationStore } from './reservationStore';

vi.mock('./mockApi', () => ({
  simulateServerAction: vi.fn().mockResolvedValue(undefined),
}));

describe('reservationStore', () => {
  beforeEach(() => {
    useReservationStore.setState({
      slots: [
        {
          id: 'slot-1',
          startTime: '2026-03-18T09:00:00.000Z',
          durationMinutes: 30,
          status: 'available',
          note: 'Oil change',
        },
        {
          id: 'slot-2',
          startTime: '2026-03-18T10:00:00.000Z',
          durationMinutes: 45,
          status: 'reserved',
          note: 'Brake inspection',
        },
        {
          id: 'slot-3',
          startTime: '2026-03-18T11:00:00.000Z',
          durationMinutes: 60,
          status: 'confirmed',
          note: 'Battery replacement',
        },
        {
          id: 'slot-4',
          startTime: '2026-03-18T13:00:00.000Z',
          durationMinutes: 30,
          status: 'cancelled',
          note: 'Tyre check',
        },
      ],
      reservations: [
        {
          id: 'reservation-1',
          slotId: 'slot-2',
          requesterId: 'requester-1',
          requesterName: 'Alice',
          confirmationDeadline: '2026-03-18T10:15:00.000Z',
        },
        {
          id: 'reservation-2',
          slotId: 'slot-3',
          requesterId: 'requester-2',
          requesterName: 'Bob',
          confirmationDeadline: '2026-03-18T10:45:00.000Z',
        },
      ],
      errorMessage: null,
      expiredMessagesBySlotId: {},
    });
  });

  it('reserves an available slot and creates a reservation', () => {
    const store = useReservationStore.getState();

    store.reserveSlot('slot-1', {
      requesterId: 'requester-3',
      requesterName: 'Charlie',
    });

    const nextState = useReservationStore.getState();
    const updatedSlot = nextState.slots.find((slot) => slot.id === 'slot-1');
    const createdReservation = nextState.reservations.find(
      (reservation) => reservation.slotId === 'slot-1'
    );

    expect(updatedSlot?.status).toBe('reserved');
    expect(createdReservation).toMatchObject({
      slotId: 'slot-1',
      requesterId: 'requester-3',
      requesterName: 'Charlie',
    });
    expect(nextState.errorMessage).toBeNull();
  });

  it('confirms a reserved slot', async () => {
    const store = useReservationStore.getState();

    await store.confirmReservation('slot-2');

    const nextState = useReservationStore.getState();
    const updatedSlot = nextState.slots.find((slot) => slot.id === 'slot-2');

    expect(updatedSlot?.status).toBe('confirmed');
    expect(nextState.errorMessage).toBeNull();
  });

it('cancels a reserved slot', async () => {
  const store = useReservationStore.getState();

  await store.cancelReservation('slot-2');

  const nextState = useReservationStore.getState();
  const updatedSlot = nextState.slots.find((slot) => slot.id === 'slot-2');

  expect(updatedSlot?.status).toBe('cancelled');
  expect(nextState.errorMessage).toBeNull();
});

  it('expires a reservation, reverts the slot to available, and stores an expiry message', () => {
    const store = useReservationStore.getState();

    store.expireReservation('slot-2');

    const nextState = useReservationStore.getState();
    const updatedSlot = nextState.slots.find((slot) => slot.id === 'slot-2');
    const reservation = nextState.reservations.find(
      (item) => item.slotId === 'slot-2'
    );

    expect(updatedSlot?.status).toBe('available');
    expect(reservation).toBeUndefined();
expect(nextState.expiredMessagesBySlotId['slot-2']).toEqual({
  message: 'Your reservation expired because it was not confirmed in time.',
  requesterId: 'requester-1',
});
    expect(nextState.errorMessage).toBeNull();
  });

  it('sets an error when trying to reserve a non-available slot', () => {
    const store = useReservationStore.getState();

    store.reserveSlot('slot-2', {
      requesterId: 'requester-3',
      requesterName: 'Charlie',
    });

    const nextState = useReservationStore.getState();

    expect(nextState.errorMessage).toBe(
      'Only available slots can be reserved.'
    );
  });

  it('sets an error when trying to confirm a non-reserved slot', async () => {
    const store = useReservationStore.getState();

    await store.confirmReservation('slot-3');

    const nextState = useReservationStore.getState();

    expect(nextState.errorMessage).toBe(
      'Only reserved slots can be confirmed.'
    );
  });
});