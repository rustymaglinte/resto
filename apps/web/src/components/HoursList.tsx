import { hoursSummary } from '@lutong-bahay/shared/restaurant';
import { cx } from '../ui/cx';
import styles from './HoursList.module.css';

/** Opening hours as a definition list, grouped ("Tue – Thu  11 AM – 9 PM"). */
export function HoursList({ className }: { className?: string }) {
  return (
    <dl className={cx(styles.list, className)}>
      {hoursSummary().map((h) => (
        // <div> grouping inside <dl> is valid HTML and lets each day/time pair share a grid row
        <div key={h.days} className={styles.row}>
          <dt>{h.days}</dt>
          <dd>{h.time}</dd>
        </div>
      ))}
    </dl>
  );
}
