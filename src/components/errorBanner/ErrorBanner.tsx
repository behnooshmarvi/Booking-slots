import styles from './ErrorBanner.module.css';

interface ErrorBannerProps {
  message: string | null;
  onDismiss: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  if (!message) {
    return null;
  }

  return (
    <div className={styles.banner} role="alert">
      <div className={styles.content}>
        <span className={styles.icon}>!</span>
        <p className={styles.text}>{message}</p>
      </div>

      <button
        type="button"
        className={styles.dismiss}
        onClick={onDismiss}
      >
        Dismiss
      </button>
    </div>
  );
}