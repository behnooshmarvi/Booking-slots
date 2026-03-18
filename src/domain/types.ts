export type ViewerRole = 'operator' | 'requester';

export type SlotStatus =
  | 'available'
  | 'reserved'
  | 'confirmed'
  | 'cancelled';

  export interface Slot {
  id: string;
  startTime: string;
  durationMinutes: number;
  status: SlotStatus;
  note?: string;
}

export interface Reservation {
  id: string;
  slotId: string;
  requesterId: string;
  requesterName: string;
  confirmationDeadline: string;
  expired?: boolean;
}

export interface Viewer {
  role: ViewerRole;
  requesterId?: string;
}