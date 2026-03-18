import type { Reservation, Slot } from '../domain/types';

const twentySecondsFromNow = new Date(Date.now() + 20_000).toISOString();

export const initialSlots: Slot[] = [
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
];

export const initialReservations: Reservation[] = [
  {
    id: 'reservation-1',
    slotId: 'slot-2',
    requesterId: 'requester-1',
    requesterName: 'Alice',
    confirmationDeadline: twentySecondsFromNow,
  },
  {
    id: 'reservation-2',
    slotId: 'slot-3',
    requesterId: 'requester-2',
    requesterName: 'Bob',
    confirmationDeadline: twentySecondsFromNow,
  },
];