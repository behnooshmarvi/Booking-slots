import type { Reservation, Slot, Viewer } from './types';
import type { SlotViewState } from './viewTypes';

export function deriveSlotViewState(
  slot: Slot,
  reservation: Reservation | null,
  viewer: Viewer
): SlotViewState {
  if (slot.status === 'available') {
    return {
      kind: 'available',
      title: 'Available',
      subtitle: 'This slot can be reserved.',
      actions: {
        canReserve: viewer.role === 'requester',
        canConfirm: false,
        canCancel: false,
      },
    };
  }

  if (slot.status === 'reserved') {
    if (!reservation) {
      throw new Error('Reserved slot must have a reservation');
    }

    if (viewer.role === 'operator') {
      return {
        kind: 'reserved-pending-operator',
        title: 'Pending confirmation',
        subtitle: 'Review and confirm or cancel this reservation.',
        requesterName: reservation.requesterName,
        actions: {
          canReserve: false,
          canConfirm: true,
          canCancel: true,
        },
      };
    }

    const isOwner = viewer.requesterId === reservation.requesterId;

    if (isOwner) {
      return {
        kind: 'reserved-pending-owner',
        title: 'Reserved',
        subtitle: 'Awaiting operator confirmation.',
        actions: {
          canReserve: false,
          canConfirm: false,
          canCancel: false,
        },
      };
    }

    return {
      kind: 'reserved-pending-other',
      title: 'Pending confirmation',
      subtitle: 'This slot is currently being processed.',
      actions: {
        canReserve: false,
        canConfirm: false,
        canCancel: false,
      },
    };
  }

if (slot.status === 'confirmed') {
  if (viewer.role === 'operator') {
    return {
      kind: 'confirmed',
      title: 'Confirmed',
      subtitle: 'This reservation has been confirmed.',
      requesterName: reservation ? reservation.requesterName : undefined,
      actions: {
        canReserve: false,
        canConfirm: false,
        canCancel: false,
      },
    };
  }

  const isOwner =
    reservation && viewer.requesterId === reservation.requesterId;

  if (isOwner) {
    return {
      kind: 'confirmed',
      title: 'Confirmed',
      subtitle: 'Your reservation has been confirmed.',
      actions: {
        canReserve: false,
        canConfirm: false,
        canCancel: false,
      },
    };
  }

  return {
    kind: 'unavailable',
    title: 'Not available',
    subtitle: 'This slot has already been confirmed for another requester.',
    actions: {
      canReserve: false,
      canConfirm: false,
      canCancel: false,
    },
  };
}

if (slot.status === 'cancelled') {
  if (viewer.role === 'operator') {
    return {
      kind: 'cancelled',
      title: 'Cancelled',
      subtitle: 'This reservation was cancelled.',
      requesterName: reservation ? reservation.requesterName : undefined,
      actions: {
        canReserve: false,
        canConfirm: false,
        canCancel: false,
      },
    };
  }

  const isOwner =
    reservation && viewer.requesterId === reservation.requesterId;

  if (isOwner) {
    return {
      kind: 'cancelled',
      title: 'Cancelled',
      subtitle: 'Your reservation was cancelled.',
      actions: {
        canReserve: false,
        canConfirm: false,
        canCancel: false,
      },
    };
  }

  return {
    kind: 'available',
    title: 'Available',
    subtitle: 'This slot can be reserved.',
    actions: {
      canReserve: true,
      canConfirm: false,
      canCancel: false,
    },
  };
}

  throw new Error(`Unsupported slot status: ${slot.status}`);
}