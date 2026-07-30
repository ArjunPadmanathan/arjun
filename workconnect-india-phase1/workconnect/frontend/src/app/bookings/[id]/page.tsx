'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, Star } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { api, ApiError } from '@/lib/api';
import { Booking } from '@/types';
import StatusTimeline from '@/components/StatusTimeline';

// Polls for status changes so the customer sees progress without a manual
// refresh. Swap this for a Socket.io subscription in Phase 2 — the polling
// interval is deliberately short (5s) to approximate that experience today.
const POLL_MS = 5000;

export default function BookingDetailPage({ params }: { params: { id: string } }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<Booking>(`/bookings/${params.id}`)
      .then(setBooking)
      .catch(() => setError('Could not load this booking.'));
  }, [params.id]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push(`/login?next=${encodeURIComponent(`/bookings/${params.id}`)}`);
    }
  }, [authLoading, user, router, params.id]);

  useEffect(() => {
    if (!user) return;
    load();
    const interval = setInterval(load, POLL_MS);
    return () => clearInterval(interval);
  }, [user, load]);

  async function runAction(fn: () => Promise<unknown>) {
    setBusy(true);
    setActionError(null);
    try {
      await fn();
      load();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'That action failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (authLoading || !user) return null;
  if (error) return <p className="mx-auto max-w-2xl px-6 py-10 text-red-600">{error}</p>;
  if (!booking) return <p className="mx-auto max-w-2xl px-6 py-10 text-slate-400">Loading\u2026</p>;

  const isWorker = user.role === 'WORKER';

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-display text-2xl font-bold text-ink">{booking.category.name} job</h1>
      <p className="mt-1 text-slate-500">
        {booking.address.line1}, {booking.address.city}
      </p>

      <div className="mt-6">
        <StatusTimeline status={booking.status} />
      </div>

      <div className="card mt-6 p-5">
        <h2 className="font-display font-semibold text-ink">Job description</h2>
        <p className="mt-1 text-slate-600">{booking.description}</p>
        {booking.quotedPrice && (
          <p className="mt-3 font-data text-lg font-semibold text-ink">
            Quoted: ₹{Number(booking.quotedPrice).toFixed(0)}
          </p>
        )}
      </div>

      {['ACCEPTED', 'EN_ROUTE', 'ARRIVED'].includes(booking.status) && booking.otpCode && !isWorker && (
        <div className="card mt-4 flex items-center gap-3 border-accent bg-accent/5 p-4">
          <KeyRound className="text-accent-dark" />
          <div>
            <p className="text-sm text-slate-600">Share this code with the worker on arrival:</p>
            <p className="font-data text-2xl font-bold tracking-widest text-ink">{booking.otpCode}</p>
          </div>
        </div>
      )}

      {actionError && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{actionError}</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        {isWorker && booking.status === 'REQUESTED' && <QuoteForm bookingId={booking.id} onDone={load} />}

        {isWorker && booking.status === 'ACCEPTED' && (
          <button disabled={busy} className="btn-primary" onClick={() => runAction(() => api(`/bookings/${booking.id}/en-route`, { method: 'POST' }))}>
            Start heading to job
          </button>
        )}

        {isWorker && booking.status === 'EN_ROUTE' && (
          <button disabled={busy} className="btn-primary" onClick={() => runAction(() => api(`/bookings/${booking.id}/arrived`, { method: 'POST' }))}>
            I&apos;ve arrived
          </button>
        )}

        {isWorker && booking.status === 'ARRIVED' && <OtpForm bookingId={booking.id} onDone={load} />}

        {isWorker && booking.status === 'IN_PROGRESS' && (
          <button disabled={busy} className="btn-primary" onClick={() => runAction(() => api(`/bookings/${booking.id}/complete`, { method: 'POST' }))}>
            Mark job complete
          </button>
        )}

        {!isWorker && booking.status === 'QUOTED' && (
          <button disabled={busy} className="btn-primary" onClick={() => runAction(() => api(`/bookings/${booking.id}/accept`, { method: 'POST' }))}>
            Accept quote
          </button>
        )}

        {!isWorker && booking.status === 'COMPLETED' && (
          <button disabled={busy} className="btn-primary" onClick={() => runAction(() => api(`/bookings/${booking.id}/confirm`, { method: 'POST' }))}>
            Confirm &amp; pay
          </button>
        )}

        {['REQUESTED', 'QUOTED', 'ACCEPTED', 'EN_ROUTE'].includes(booking.status) && (
          <button
            disabled={busy}
            className="btn-secondary"
            onClick={() => {
              const reason = window.prompt('Reason for cancelling?');
              if (reason) runAction(() => api(`/bookings/${booking.id}/cancel`, { method: 'POST', body: { reason } }));
            }}
          >
            Cancel booking
          </button>
        )}
      </div>

      {!isWorker && booking.status === 'CONFIRMED' && <ReviewForm bookingId={booking.id} />}
    </div>
  );
}

function QuoteForm({ bookingId, onDone }: { bookingId: string; onDone: () => void }) {
  const [price, setPrice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    const value = Number(price);
    if (!value || value <= 0) {
      setError('Enter a valid price.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api(`/bookings/${bookingId}/quote`, { method: 'POST', body: { quotedPrice: value } });
      onDone();
    } catch {
      setError('Could not send the quote. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex w-full items-end gap-2">
      <div className="flex-1">
        <label className="label">Quoted price (₹)</label>
        <input className="input" type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} />
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
      <button disabled={busy} onClick={submit} className="btn-primary">
        {busy ? 'Sending\u2026' : 'Send quote'}
      </button>
    </div>
  );
}

function OtpForm({ bookingId, onDone }: { bookingId: string; onDone: () => void }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await api(`/bookings/${bookingId}/verify-otp`, { method: 'POST', body: { otpCode: code } });
      onDone();
    } catch {
      setError('Incorrect code — ask the customer to read it out again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex w-full items-end gap-2">
      <div className="flex-1">
        <label className="label">Enter the customer&apos;s 6-digit code to start the job</label>
        <input className="input font-data tracking-widest" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} />
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
      <button disabled={busy} onClick={submit} className="btn-primary">
        {busy ? 'Verifying\u2026' : 'Start job'}
      </button>
    </div>
  );
}

function ReviewForm({ bookingId }: { bookingId: string }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await api(`/bookings/${bookingId}/review`, { method: 'POST', body: { rating, comment, photoUrls: [] } });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 409 ? 'You already reviewed this job.' : 'Could not submit review.');
    } finally {
      setBusy(false);
    }
  }

  if (submitted) return <p className="mt-6 text-secondary-dark">Thanks for your review!</p>;

  return (
    <div className="card mt-6 p-5">
      <h2 className="font-display font-semibold text-ink">Rate this worker</h2>
      <div className="mt-2 flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}>
            <Star size={22} className={n <= rating ? 'fill-accent text-accent' : 'text-slate-300'} />
          </button>
        ))}
      </div>
      <textarea
        className="input mt-3"
        placeholder="How did it go? (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <button disabled={busy} onClick={submit} className="btn-primary mt-3">
        {busy ? 'Submitting\u2026' : 'Submit review'}
      </button>
    </div>
  );
}
