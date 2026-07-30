import { ShieldCheck, Star, Briefcase } from 'lucide-react';

interface Props {
  verified: boolean;
  rating: number;
  ratingCount: number;
  completedJobs: number;
}

export default function TrustStrip({ verified, rating, ratingCount, completedJobs }: Props) {
  return (
    <div className="verify-strip">
      <span className={`flex items-center gap-1 ${verified ? 'text-secondary' : 'text-slate-400'}`}>
        <ShieldCheck size={14} />
        {verified ? 'ID VERIFIED' : 'UNVERIFIED'}
      </span>
      <span className="h-3 w-px bg-slate-600" />
      <span className="flex items-center gap-1 text-accent">
        <Star size={14} fill="currentColor" />
        {rating.toFixed(1)} ({ratingCount})
      </span>
      <span className="h-3 w-px bg-slate-600" />
      <span className="flex items-center gap-1">
        <Briefcase size={14} />
        {completedJobs} jobs
      </span>
    </div>
  );
}
