'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

export default function BookNowButton({ workerId, categoryId }: { workerId: string; categoryId: string }) {
  const { user } = useAuth();
  const router = useRouter();

  function handleClick() {
    const bookingUrl = `/booking/new?workerId=${workerId}&categoryId=${categoryId}`;
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(bookingUrl)}`);
      return;
    }
    router.push(bookingUrl);
  }

  return (
    <button onClick={handleClick} className="btn-primary w-full sm:w-auto">
      Book this worker
    </button>
  );
}
