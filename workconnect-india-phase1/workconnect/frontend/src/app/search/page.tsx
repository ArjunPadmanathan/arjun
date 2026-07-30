'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, SlidersHorizontal } from 'lucide-react';
import { api } from '@/lib/api';
import { SearchResponse } from '@/types';
import WorkerCard from '@/components/WorkerCard';

// Falls back to central Chennai if the browser didn't share a location —
// keeps the page usable (and the seed data demoable) without forcing
// location permission before showing anything.
const FALLBACK_COORDS = { lat: 13.0827, lng: 80.2707 };

function SearchPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const lat = searchParams.get('lat') ?? String(FALLBACK_COORDS.lat);
  const lng = searchParams.get('lng') ?? String(FALLBACK_COORDS.lng);
  const categoryId = searchParams.get('categoryId') ?? '';
  const radiusKm = searchParams.get('radiusKm') ?? '10';
  const sortBy = searchParams.get('sortBy') ?? 'distance';
  const availableNow = searchParams.get('availableNow') === 'true';
  const verifiedOnly = searchParams.get('verifiedOnly') === 'true';

  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === null || value === '') params.delete(key);
      else params.set(key, value);
      router.push(`/search?${params.toString()}`);
    },
    [router, searchParams],
  );

  useEffect(() => {
    setLoading(true);
    setError(null);
    const qs = new URLSearchParams({ lat, lng, radiusKm, sortBy });
    if (categoryId) qs.set('categoryId', categoryId);
    if (availableNow) qs.set('availableNow', 'true');
    if (verifiedOnly) qs.set('verifiedOnly', 'true');

    api<SearchResponse>(`/workers/search?${qs.toString()}`, { auth: false })
      .then(setResults)
      .catch(() => setError('Could not load workers right now. Please try again.'))
      .finally(() => setLoading(false));
  }, [lat, lng, categoryId, radiusKm, sortBy, availableNow, verifiedOnly]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-bold text-ink">Workers near you</h1>
        {!searchParams.get('lat') && (
          <p className="text-sm text-accent-dark">
            Showing results for Chennai — go back and share your location for results near you.
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4">
        <SlidersHorizontal size={16} className="text-slate-400" />

        <select
          value={radiusKm}
          onChange={(e) => updateParam('radiusKm', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="2">Under 2 km</option>
          <option value="5">Under 5 km</option>
          <option value="10">Under 10 km</option>
          <option value="25">Under 25 km</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => updateParam('sortBy', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="distance">Nearest first</option>
          <option value="rating">Highest rated</option>
          <option value="price">Lowest price</option>
          <option value="experience">Most experienced</option>
        </select>

        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={availableNow}
            onChange={(e) => updateParam('availableNow', e.target.checked ? 'true' : null)}
            className="rounded border-slate-300 text-primary focus:ring-primary"
          />
          Available now
        </label>

        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => updateParam('verifiedOnly', e.target.checked ? 'true' : null)}
            className="rounded border-slate-300 text-primary focus:ring-primary"
          />
          Verified only
        </label>
      </div>

      <div className="mt-6">
        {loading && (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="animate-spin" />
          </div>
        )}

        {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

        {!loading && !error && results && results.items.length === 0 && (
          <p className="py-20 text-center text-slate-500">
            No workers found in this radius yet. Try widening the search radius.
          </p>
        )}

        {!loading && !error && results && results.items.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.items.map((worker) => (
              <WorkerCard key={worker.id} worker={worker} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchPageInner />
    </Suspense>
  );
}
