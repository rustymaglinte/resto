import { usePageTitle } from '../ui/usePageTitle';
import { useSession } from './authClient';
import styles from './admin.module.css';

export function DashboardPage() {
  usePageTitle('Admin');
  const { data } = useSession();
  return (
    <section>
      <h1 className={styles.title}>Magandang araw, {data?.user.name.split(' ')[0]}!</h1>
      <div className={styles.card}>
        <p>Reservations and orders will appear here soon.</p>
      </div>
    </section>
  );
}
