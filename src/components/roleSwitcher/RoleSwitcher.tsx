import styles from './RoleSwitcher.module.css';

interface RoleSwitcherProps {
  options: string[];
  selectedValue: string;
  onChange: (value: string) => void;
}

export function RoleSwitcher({
  options,
  selectedValue,
  onChange,
}: RoleSwitcherProps) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.labelRow}>
        <span className={styles.label}>Active Viewer</span>
      </div>

      <div className={styles.container}>
        {options.map((option) => {
          const isActive = option === selectedValue;

          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              className={`${styles.button} ${isActive ? styles.active : ''}`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}