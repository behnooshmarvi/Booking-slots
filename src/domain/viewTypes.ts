
export type SlotViewStateKind =
  | 'available'
  | 'reserved-pending-owner'
  | 'reserved-pending-other'
  | 'reserved-pending-operator'
  | 'confirmed'
  | 'unavailable'
  | 'cancelled';

  export interface SlotViewActions {
  canReserve: boolean;
  canConfirm: boolean;
  canCancel: boolean;
}

export interface SlotViewState {
  kind: SlotViewStateKind;
  title: string;
  subtitle?: string;
  requesterName?: string;
  actions: SlotViewActions;
}
