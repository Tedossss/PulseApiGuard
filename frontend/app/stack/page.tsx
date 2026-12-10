import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import RequestScene from './RequestScene';
import styles from './request.module.css';

export const metadata: Metadata = {
  title: 'Stack walkthrough',
  description: 'An interactive illustration of an API request, a cold cache, a warm cache, and a deployment.',
};

export default function StackPage() {
  return (
    <main className={styles.page}>
      <div className={styles.heading}>
        <Link href="/"><ArrowLeft aria-hidden="true" size={18}/> PulseGuard</Link>
        <h1>Stack walkthrough</h1>
        <p>Follow a sample incident request through the stack, then send it again to see what the cache changes. The walkthrough uses sample data.</p>
      </div>
      <RequestScene/>
    </main>
  );
}
