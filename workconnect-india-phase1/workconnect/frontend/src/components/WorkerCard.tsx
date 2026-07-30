import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { WorkerSearchResult } from '@/types';
import TrustStrip from './TrustStrip';

export default function WorkerCard({ worker }: { worker: WorkerSearchResult }) {
  return (
    <Link
      href={`/workers/${worker.id}`}
      className="card group flex flex-col gap-4 p-5 transition-shadow hover:shadow-card-hover"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-light font-display text-lg font-bold text-primary">
            {worker.user.fullName.charAt(0)}
          </div>
          <div>
            <h3 className="font-display font-bold text-ink">{worker.user.fullName}</h3>
            <p className="text-sm text-slate-500">{worker.category.name}</p>
          </div>
        </div>
        {worker.isAvailable && (
          <span className="flex items-center gap-1.5 rounded-full bg-secondary/10 px-2.5 py-1 text-xs font-semibold text-secondary-dark">
            <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
            Available now
          </span>
        )}
      </div>

      <TrustStrip
        verified={worker.verificationStatus === 'VERIFIED'}
        rating={worker.ratingAvg}
        ratingCount={worker.ratingCount}
        completedJobs={worker.completedJobs}
      />

      <div className="flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="flex items-center gap-1 text-sm text-slate-500">
          <MapPin size={14} />
          {worker.distanceKm.toFixed(1)} km away
        </span>
        {worker.hourlyRate && (
          <span className="font-data text-base font-semibold text-ink">
            ₹{Number(worker.hourlyRate).toFixed(0)}
            <span className="text-xs font-normal text-slate-400">/hr</span>
          </span>
        )}
      </div>
    </Link>
  );
}
