'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { LocateFixed, Search, Loader2 } from 'lucide-react';
import { useGeolocation } from '@/lib/useGeolocation';

export default function Hero() {
  const router = useRouter();
  const { coords, status, request } = useGeolocation();
  const [query, setQuery] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (coords) {
      params.set('lat', String(coords.lat));
      params.set('lng', String(coords.lng));
    }
    router.push(`/search?${params.toString()}`);
  }

  return (
    <section className="relative overflow-hidden bg-mesh-trust">
      <div className="mx-auto max-w-6xl px-6 pb-20 pt-16 sm:pt-24">
        <div className="max-w-2xl">
          <span className="mb-4 inline-block rounded-full bg-white/60 px-3 py-1 font-data text-xs font-semibold uppercase tracking-wider text-primary-dark ring-1 ring-primary/20">
            Serving 40+ trades across India
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-tight text-ink sm:text-5xl">
            Verified workers, at your door, on your time.
          </h1>
          <p className="mt-4 max-w-lg text-lg text-slate-600">
            Electricians, plumbers, mechanics, and more — background-checked and rated by your
            neighbours. Book in minutes, track them live.
          </p>
        </div>

        {/* Signature glass search card — the one deliberate glassmorphism moment on the page. */}
        <form
          onSubmit={handleSubmit}
          className="mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl border border-white/60 bg-white/70 p-3 shadow-card-hover backdrop-blur-xl sm:flex-row"
        >
          <div className="flex flex-1 items-center gap-2 rounded-xl bg-white px-4 py-3">
            <Search size={18} className="text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What do you need help with? e.g. electrician"
              className="w-full bg-transparent font-body text-ink outline-none placeholder:text-slate-400"
            />
          </div>

          <button
            type="button"
            onClick={request}
            className="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 font-body text-sm font-medium text-ink ring-1 ring-slate-200 hover:bg-slate-50"
          >
            {status === 'locating' ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <LocateFixed size={16} className={status === 'granted' ? 'text-secondary' : 'text-slate-500'} />
            )}
            {status === 'granted' ? 'Location set' : 'Use my location'}
          </button>

          <button type="submit" className="btn-primary">
            Find workers
          </button>
        </form>
        {status === 'denied' && (
          <p className="mt-2 text-sm text-slate-500">
            Location access was denied — you can still search, or enter a location manually on the next page.
          </p>
        )}
      </div>
    </section>
  );
}
