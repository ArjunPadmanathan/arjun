'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { api, ApiError } from '@/lib/api';
import { Category } from '@/types';
import { useGeolocation } from '@/lib/useGeolocation';

export default function WorkerOnboardingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { coords, status, request } = useGeolocation();

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [bio, setBio] = useState('');
  const [yearsExperience, setYearsExperience] = useState(1);
  const [hourlyRate, setHourlyRate] = useState('');
  const [serviceRadiusKm, setServiceRadiusKm] = useState(5);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login?next=/dashboard/worker-onboarding');
    if (!authLoading && user && user.role !== 'WORKER') router.push('/dashboard');
  }, [authLoading, user, router]);

  useEffect(() => {
    api<Category[]>('/categories', { auth: false }).then(setCategories).catch(() => setCategories([]));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!coords) {
      setError('Please share your base location so customers can find you nearby.');
      return;
    }
    if (!categoryId) {
      setError('Please choose your profession.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await api('/workers/me/profile', {
        method: 'POST',
        body: {
          categoryId,
          bio,
          yearsExperience: Number(yearsExperience),
          hourlyRate: hourlyRate ? Number(hourlyRate) : undefined,
          serviceRadiusKm: Number(serviceRadiusKm),
          baseLatitude: coords.lat,
          baseLongitude: coords.lng,
          skills: [],
          languages: [],
        },
      });
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save your profile. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto max-w-xl px-6 py-10">
      <h1 className="font-display text-2xl font-bold text-ink">Set up your worker profile</h1>
      <p className="mt-1 text-slate-500">This is what customers see when they search near them.</p>

      <div className="mt-4 flex items-start gap-2 rounded-xl bg-accent/10 px-4 py-3 text-sm text-accent-dark">
        <ShieldAlert size={18} className="mt-0.5 shrink-0" />
        Document verification (Aadhaar, PAN, police check) happens after this step, in Settings, before you can go
        live and receive bookings.
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <div>
          <label className="label">Profession</label>
          <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
            <option value="">Select your trade</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Short bio</label>
          <textarea className="input" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell customers about your experience" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Years of experience</label>
            <input
              type="number"
              min={0}
              className="input"
              value={yearsExperience}
              onChange={(e) => setYearsExperience(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="label">Hourly rate (₹)</label>
            <input type="number" min={0} className="input" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} />
          </div>
        </div>

        <div>
          <label className="label">Service radius: {serviceRadiusKm} km</label>
          <input
            type="range"
            min={1}
            max={25}
            value={serviceRadiusKm}
            onChange={(e) => setServiceRadiusKm(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        <button
          type="button"
          onClick={request}
          className="flex w-fit items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600 hover:bg-slate-200"
        >
          <MapPin size={14} className={status === 'granted' ? 'text-secondary' : ''} />
          {status === 'granted' ? 'Base location captured' : 'Share base location'}
        </button>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? 'Saving\u2026' : 'Save profile'}
        </button>
      </form>
    </div>
  );
}
