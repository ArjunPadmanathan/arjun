'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Booking } from '@/types';

const STATUS_COLOR: Record<string, string> = {
  REQUESTED: 'bg-slate-100 text-slate-600',
  QUOTED: 'bg-accent/10 text-accent-dark',
  ACCEPTED: 'bg-primary/10 text-primary',
  EN_ROUTE: 'bg-primary/10 text-primary',
  ARRIVED: 'bg-primary/10 text-primary',
  IN_PROGRESS: 'bg-primary/10 text-primary',
  COMPLETED: 'bg-secondary/10 text-secondary-dark',
  CONFIRMED: 'bg-secondary/10 text-secondary-dark',
  CANCELLED: 'bg-red-50 text-red-600',
  DISPUTED: 'bg-red-50 text-red-600',
};

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[] | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login?next=/dashboard');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user) api<Booking[]>('/bookings').then(setBookings).catch(() => setBookings([]));
  }, [user]);

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="font-display text-2xl font-bold text-ink">
        {user.role === 'WORKER' ? 'My jobs' : 'My bookings'}
      </h1>

      {bookings === null && <p className="mt-6 text-slate-400">Loading\u2026</p>}

      {bookings?.length === 0 && (
        <div className="card mt-6 p-8 text-center">
          <p className="text-slate-500">
            {user.role === 'WORKER' ? "You haven't received any job requests yet." : "You haven't booked anyone yet."}
          </p>
          {user.role === 'CUSTOMER' && (
            <Link href="/search" className="btn-primary mt-4 inline-flex">
              Find a worker
            </Link>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3">
        {bookings?.map((b) => (
          <Link key={b.id} href={`/bookings/${b.id}`} className="card flex items-center justify-between p-4 hover:shadow-card-hover">
            <div>
              <p className="font-display font-semibold text-ink">{b.category.name}</p>
              <p className="text-sm text-slate-500">
                {b.address.city} · {new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_COLOR[b.status]}`}>
              {b.status.replace('_', ' ')}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
