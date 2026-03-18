import type { Slot, Viewer } from '../../domain/types';
import { SlotCard } from '../slotCard/SlotCard';
import styles from './SlotList.module.css';

interface SlotListProps {
  viewer: Viewer;
  slots: Slot[];
}

export function SlotList({ viewer, slots }: SlotListProps) {
  return (
    <section className={styles.list}>
      {slots.map((slot) => (
        <SlotCard key={slot.id} slot={slot} viewer={viewer} />
      ))}
    </section>
  );
}