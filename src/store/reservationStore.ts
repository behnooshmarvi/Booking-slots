import { create } from 'zustand';
import { initialReservations, initialSlots } from '../data/mockData';
import type { Reservation, Slot } from '../domain/types';
import { simulateServerAction } from './mockApi';
import {
  clearReservationExpiry,
  scheduleReservationExpiry,
} from './deadlineScheduler';

interface RequesterInput {
  requesterId: string;
  requesterName: string;
}

interface ReservationStoreState {
  slots: Slot[];
  reservations: Reservation[];
  errorMessage: string | null;
expiredMessagesBySlotId: Record<
  string,
  {
    message: string;
    requesterId: string;
  }
>;
  clearError: () => void;
  getReservationBySlotId: (slotId: string) => Reservation | null;

  reserveSlot: (slotId: string, requester: RequesterInput) => void;
  confirmReservation: (slotId: string) => Promise<void>;
  cancelReservation: (slotId: string) => Promise<void>;
  expireReservation: (slotId: string) => void;
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export const useReservationStore = create<ReservationStoreState>((set, get) => ({
  slots: initialSlots,
  reservations: initialReservations,
  errorMessage: null,
  expiredMessagesBySlotId: {},

  clearError: () => set({ errorMessage: null }),

  getReservationBySlotId: (slotId: string) => {
    return get().reservations.find((reservation) => reservation.slotId === slotId) ?? null;
  },

reserveSlot: (slotId, requester) => {
  const slot = get().slots.find((item) => item.id === slotId);
  const existingReservation = get().getReservationBySlotId(slotId);

  if (!slot) {
    set({ errorMessage: 'Slot not found.' });
    return;
  }

  const canReserveAvailable = slot.status === 'available';

  const canReserveCancelledByAnotherRequester =
    slot.status === 'cancelled' &&
    existingReservation &&
    existingReservation.requesterId !== requester.requesterId;

  if (!canReserveAvailable && !canReserveCancelledByAnotherRequester) {
    set({ errorMessage: 'Only available slots can be reserved.' });
    return;
  }

  const reservation: Reservation = {
    id: `reservation-${Date.now()}`,
    slotId,
    requesterId: requester.requesterId,
    requesterName: requester.requesterName,
    confirmationDeadline: addMinutes(new Date(), 5).toISOString(),
  };

  set((state) => ({
    slots: state.slots.map((item) =>
      item.id === slotId ? { ...item, status: 'reserved' } : item
    ),
    reservations: [
      ...state.reservations.filter((item) => item.slotId !== slotId),
      reservation,
    ],
    errorMessage: null,
expiredMessagesBySlotId: Object.fromEntries(
  Object.entries(state.expiredMessagesBySlotId).filter(
    ([existingSlotId]) => existingSlotId !== slotId
  )
),
  }));

  scheduleReservationExpiry(
    slotId,
    reservation.confirmationDeadline,
    (expiredSlotId) => {
      get().expireReservation(expiredSlotId);
    }
  );
},

confirmReservation: async (slotId) => {
  const { getReservationBySlotId, slots } = get();

  const reservation = getReservationBySlotId(slotId);
  const slot = slots.find((item) => item.id === slotId);

  if (!slot) {
    set({ errorMessage: 'Slot not found.' });
    return;
  }

  if (!reservation) {
    set({ errorMessage: 'Reservation not found.' });
    return;
  }

  if (slot.status !== 'reserved') {
    set({ errorMessage: 'Only reserved slots can be confirmed.' });
    return;
  }

  const previousState = get();

  clearReservationExpiry(slotId);

  set((state) => ({
    slots: state.slots.map((item) =>
      item.id === slotId ? { ...item, status: 'confirmed' } : item
    ),
    errorMessage: null,
  }));

  try {
    await simulateServerAction();
  } catch {
    set(previousState);

    scheduleReservationExpiry(
      slotId,
      reservation.confirmationDeadline,
      (expiredSlotId) => {
        get().expireReservation(expiredSlotId);
      }
    );

    set({
      errorMessage: 'Failed to confirm reservation. Changes reverted.',
    });
  }
},

cancelReservation: async (slotId) => {
  const { getReservationBySlotId, slots } = get();

  const reservation = getReservationBySlotId(slotId);
  const slot = slots.find((item) => item.id === slotId);

  if (!slot) {
    set({ errorMessage: 'Slot not found.' });
    return;
  }

  if (!reservation) {
    set({ errorMessage: 'Reservation not found.' });
    return;
  }

  if (slot.status !== 'reserved') {
    set({ errorMessage: 'Only reserved slots can be cancelled.' });
    return;
  }

  const previousState = get();

  clearReservationExpiry(slotId);

  set((state) => ({
    slots: state.slots.map((item) =>
      item.id === slotId ? { ...item, status: 'cancelled' } : item
    ),
    errorMessage: null,
  }));

  try {
    await simulateServerAction();
  } catch {
    set(previousState);

    scheduleReservationExpiry(
      slotId,
      reservation.confirmationDeadline,
      (expiredSlotId) => {
        get().expireReservation(expiredSlotId);
      }
    );

    set({
      errorMessage: 'Failed to cancel reservation. Changes reverted.',
    });
  }
},

expireReservation: (slotId) => {
  const reservation = get().getReservationBySlotId(slotId);
  const slot = get().slots.find((item) => item.id === slotId);

  if (!slot || !reservation || slot.status !== 'reserved') {
    return;
  }

  clearReservationExpiry(slotId);

  set((state) => ({
    slots: state.slots.map((item) =>
      item.id === slotId ? { ...item, status: 'available' } : item
    ),
    reservations: state.reservations.filter(
      (item) => item.slotId !== slotId
    ),
expiredMessagesBySlotId: {
  ...state.expiredMessagesBySlotId,
  [slotId]: {
    message: 'Your reservation expired because it was not confirmed in time.',
    requesterId: reservation.requesterId,
  },
},
    errorMessage: null,
  }));
},
}));