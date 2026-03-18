import { useEffect, useMemo, useState } from 'react';
import { ErrorBanner } from './components/errorBanner/ErrorBanner';
import { RoleSwitcher } from './components/roleSwitcher/RoleSwitcher';
import { SlotList } from './components/slotList/SlotList';
import type { Viewer } from './domain/types';
import {
  clearAllReservationExpiryTimers,
  scheduleReservationExpiry,
} from './store/deadlineScheduler';
import { useReservationStore } from './store/reservationStore';
import styles from './App.module.css';

const viewers: { label: string; value: Viewer }[] = [
  { label: 'Operator', value: { role: 'operator' } },
  { label: 'Alice', value: { role: 'requester', requesterId: 'requester-1' } },
  { label: 'Charlie', value: { role: 'requester', requesterId: 'requester-3' } },
];

export default function App() {
  const [selectedViewerLabel, setSelectedViewerLabel] = useState('Operator');

  const slots = useReservationStore((state) => state.slots);
  const reservations = useReservationStore((state) => state.reservations);
  const errorMessage = useReservationStore((state) => state.errorMessage);
  const clearError = useReservationStore((state) => state.clearError);
  const expireReservation = useReservationStore((state) => state.expireReservation);

  const selectedViewer =
    viewers.find((viewer) => viewer.label === selectedViewerLabel)?.value ??
    viewers[0].value;

  useEffect(() => {
    clearAllReservationExpiryTimers();

    reservations.forEach((reservation) => {
      const slot = slots.find((item) => item.id === reservation.slotId);

      if (slot?.status === 'reserved') {
        scheduleReservationExpiry(
          reservation.slotId,
          reservation.confirmationDeadline,
          expireReservation
        );
      }
    });

    return () => {
      clearAllReservationExpiryTimers();
    };
  }, [reservations, slots, expireReservation]);

  const heading = useMemo(() => {
    if (selectedViewer.role === 'operator') {
      return 'Operator workspace';
    }

    if (selectedViewer.requesterId === 'requester-1') {
      return 'Requester — Alice';
    }

    return 'Requester — Charlie';
  }, [selectedViewer]);

  const metaText = useMemo(() => {
    if (selectedViewer.role === 'operator') {
      return 'Manage incoming reservations and resolve pending slots.';
    }

    return 'Review slot availability and track your reservation status.';
  }, [selectedViewer]);

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.hero}>
          <h1 className={styles.title}>
            Booking<span className={styles.titleAccent}>Slots</span>
          </h1>
        </header>

        <section className={styles.topPanel}>
          <div className={styles.panel}>
            <RoleSwitcher
              options={viewers.map((viewer) => viewer.label)}
              selectedValue={selectedViewerLabel}
              onChange={setSelectedViewerLabel}
            />
          </div>

          <ErrorBanner message={errorMessage} onDismiss={clearError} />
        </section>

        <section className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>{heading}</h2>
          </div>
          <div className={styles.sectionMeta}>{metaText}</div>
        </section>

        <div className={styles.grid}>
          <SlotList viewer={selectedViewer} slots={slots} />
        </div>
      </div>
    </main>
  );
}