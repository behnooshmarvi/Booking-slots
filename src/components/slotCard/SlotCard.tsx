import { deriveSlotViewState } from '../../domain/deriveSlotViewState';
import type { Slot, Viewer } from '../../domain/types';
import { useReservationStore } from '../../store/reservationStore';
import styles from './SlotCard.module.css';

interface SlotCardProps {
  slot: Slot;
  viewer: Viewer;
}

const requesterNames: Record<string, string> = {
  'requester-1': 'Alice',
  'requester-3': 'Charlie',
};

function formatDateTime(isoString: string) {
  return new Intl.DateTimeFormat('en-DE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(isoString));
}

function getCardStateClass(kind: string) {
  const map: Record<string, string> = {
    available: styles.available,
    'reserved-pending-operator': styles.pendingOperator,
    'reserved-pending-owner': styles.pendingOwner,
    'reserved-pending-other': styles.pendingOther,
    confirmed: styles.confirmed,
    'unavailable': styles.pendingOther,
    cancelled: styles.cancelled,
  };

  return map[kind] ?? '';
}

function getGlowClass(kind: string) {
  const map: Record<string, string> = {
    available: styles.glowAvailable,
    'reserved-pending-operator': styles.glowPendingOperator,
    'reserved-pending-owner': styles.glowPendingOwner,
    'reserved-pending-other': styles.glowPendingOther,
    confirmed: styles.glowConfirmed,
    'unavailable': styles.glowUnavailable,
    cancelled: styles.glowCancelled,
  };

  return map[kind] ?? '';
}

function getBadgeClass(kind: string) {
  if (kind === 'available') return styles.badgeAvailable;
  if (kind === 'confirmed') return styles.badgeConfirmed;
  if (kind === 'unavailable') return styles.badgeUnavailable;
  if (kind === 'cancelled') return styles.badgeCancelled;
  if (kind === 'reserved-pending-owner') return styles.badgePendingOwner;


  return styles.badgePending;
}

export function SlotCard({ slot, viewer }: SlotCardProps) {
  const reservation = useReservationStore((state) =>
    state.getReservationBySlotId(slot.id)
  );

  const reserveSlot = useReservationStore((state) => state.reserveSlot);
  const confirmReservation = useReservationStore(
    (state) => state.confirmReservation
  );
  const cancelReservation = useReservationStore(
    (state) => state.cancelReservation
  );

const expiredMessageEntry = useReservationStore(
  (state) => state.expiredMessagesBySlotId[slot.id]
);

const shouldShowExpiredMessage =
  viewer.role === 'requester' &&
  !!viewer.requesterId &&
  expiredMessageEntry?.requesterId === viewer.requesterId;

  const viewState = deriveSlotViewState(slot, reservation, viewer);

  const handleReserve = () => {
    if (viewer.role !== 'requester' || !viewer.requesterId) {
      return;
    }

    reserveSlot(slot.id, {
      requesterId: viewer.requesterId,
      requesterName: requesterNames[viewer.requesterId] ?? 'Requester',
    });
  };

  const handleConfirm = async () => {
    await confirmReservation(slot.id);
  };

  const handleCancel = async () => {
    await cancelReservation(slot.id);
  };

  return (
    <article className={`${styles.card} ${getCardStateClass(viewState.kind)}`}>
      <div className={`${styles.topGlow} ${getGlowClass(viewState.kind)}`} />

      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <h3 className={styles.title}>{slot.note ?? 'Service slot'}</h3>
          {viewState.subtitle && (
            <p className={styles.subtitle}>{viewState.subtitle}</p>
          )}
        </div>

        <div className={styles.badges}>
          <span className={`${styles.badge} ${getBadgeClass(viewState.kind)}`}>
            {viewState.title}
          </span>
        </div>
      </div>

      <div className={styles.metaGrid}>
        <div className={styles.metaCard}>
          <p className={styles.metaLabel}>Start</p>
          <p className={styles.metaValue}>{formatDateTime(slot.startTime)}</p>
        </div>

        <div className={styles.metaCard}>
          <p className={styles.metaLabel}>Duration</p>
          <p className={styles.metaValue}>{slot.durationMinutes} minutes</p>
        </div>

        {reservation && slot.status === 'reserved' && (
          <div className={styles.metaCard}>
            <p className={styles.metaLabel}>Confirmation deadline</p>
            <p className={styles.metaValue}>
              {formatDateTime(reservation.confirmationDeadline)}
            </p>
          </div>
        )}
      </div>

      {viewState.requesterName && (
        <div className={styles.requesterCard}>
          <p className={styles.requesterLabel}>Requester</p>
          <p className={styles.requesterName}>{viewState.requesterName}</p>
        </div>
      )}

{shouldShowExpiredMessage && expiredMessageEntry && (
  <p className={styles.expiredMessage}>{expiredMessageEntry.message}</p>
)}

      <div className={styles.actions}>
        {viewState.actions.canReserve && (
          <button
            type="button"
            className={`${styles.button} ${styles.primaryButton}`}
            onClick={handleReserve}
          >
            Reserve slot
          </button>
        )}

        {viewState.actions.canConfirm && (
          <button
            type="button"
            className={`${styles.button} ${styles.successButton}`}
            onClick={handleConfirm}
          >
            Confirm reservation
          </button>
        )}

        {viewState.actions.canCancel && (
          <button
            type="button"
            className={`${styles.button} ${styles.dangerButton}`}
            onClick={handleCancel}
          >
            Cancel reservation
          </button>
        )}
      </div>
    </article>
  );
}