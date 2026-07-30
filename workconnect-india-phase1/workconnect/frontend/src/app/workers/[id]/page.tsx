import { notFound } from 'next/navigation';
import { MapPin, Languages, Clock } from 'lucide-react';
import { serverApi } from '@/lib/server-api';
import TrustStrip from '@/components/TrustStrip';
import BookNowButton from '@/components/BookNowButton';

interface WorkerProfileDetail {
  id: string;
  bio: string | null;
  skills: string[];
  languages: string[];
  yearsExperience: number;
  hourlyRate: string | null;
  calloutFee: string | null;
  ratingAvg: number;
  ratingCount: number;
  completedJobs: number;
  verificationStatus: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  category: { id: string; name: string };
  user: { id: string; fullName: string; avatarUrl: string | null };
}

interface ReviewItem {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  author: { fullName: string };
}

export default async function WorkerProfilePage({ params }: { params: { id: string } }) {
  let worker: WorkerProfileDetail;
  let reviews: ReviewItem[] = [];

  try {
    worker = await serverApi<WorkerProfileDetail>(`/workers/${params.id}`, 30);
  } catch {
    notFound();
  }

  try {
    reviews = await serverApi<ReviewItem[]>(`/workers/${params.id}/reviews`, 30);
  } catch {
    reviews = [];
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="card flex flex-col gap-6 p-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-light font-display text-2xl font-bold text-primary">
            {worker.user.fullName.charAt(0)}
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">{worker.user.fullName}</h1>
            <p className="text-slate-500">{worker.category.name}</p>
            <div className="mt-3">
              <TrustStrip
                verified={worker.verificationStatus === 'VERIFIED'}
                rating={worker.ratingAvg}
                ratingCount={worker.ratingCount}
                completedJobs={worker.completedJobs}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          {worker.hourlyRate && (
            <span className="font-data text-2xl font-bold text-ink">
              ₹{Number(worker.hourlyRate).toFixed(0)}
              <span className="text-sm font-normal text-slate-400">/hr</span>
            </span>
          )}
          <BookNowButton workerId={worker.id} categoryId={worker.category.id} />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="card p-5 sm:col-span-2">
          <h2 className="font-display font-bold text-ink">About</h2>
          <p className="mt-2 text-slate-600">{worker.bio ?? 'No bio provided yet.'}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {worker.skills.map((skill) => (
              <span key={skill} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="card flex flex-col gap-4 p-5">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Clock size={16} className="text-slate-400" />
            {worker.yearsExperience} years experience
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Languages size={16} className="text-slate-400" />
            {worker.languages.join(', ') || 'Not specified'}
          </div>
          {worker.calloutFee && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <MapPin size={16} className="text-slate-400" />
              ₹{Number(worker.calloutFee).toFixed(0)} callout fee
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <h2 className="font-display font-bold text-ink">Reviews ({reviews.length})</h2>
        <div className="mt-4 flex flex-col gap-3">
          {reviews.length === 0 && <p className="text-sm text-slate-500">No reviews yet.</p>}
          {reviews.map((r) => (
            <div key={r.id} className="card p-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-ink">{r.author.fullName}</span>
                <span className="font-data text-sm text-accent-dark">{'★'.repeat(r.rating)}</span>
              </div>
              {r.comment && <p className="mt-1 text-sm text-slate-600">{r.comment}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
