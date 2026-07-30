import { ShieldCheck, MapPin, MessageCircle, IndianRupee } from 'lucide-react';
import Hero from '@/components/Hero';
import CategoryGrid from '@/components/CategoryGrid';
import { Category } from '@/types';
import { serverApi } from '@/lib/server-api';

const STEPS = [
  {
    icon: MapPin,
    title: 'Share your location',
    body: 'We surface verified workers already near you, sorted by distance and rating.',
  },
  {
    icon: ShieldCheck,
    title: 'Pick a verified worker',
    body: 'Every profile shows ID verification, ratings, and completed job count up front.',
  },
  {
    icon: MessageCircle,
    title: 'Book, track, chat',
    body: 'Confirm the job, watch them arrive on the map, and message them directly.',
  },
  {
    icon: IndianRupee,
    title: 'Pay when it\u2019s done',
    body: 'Confirm the work, pay securely in-app, and get a GST invoice automatically.',
  },
];

export default async function LandingPage() {
  let categories: Category[] = [];
  try {
    categories = await serverApi<Category[]>('/categories');
  } catch {
    // Backend not reachable at build/request time (e.g. first-ever local run
    // before `docker compose up`) — degrade gracefully instead of a 500.
    categories = [];
  }

  return (
    <>
      <Hero />

      {categories.length > 0 && <CategoryGrid categories={categories} />}

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-2xl font-bold text-ink">How it works</h2>
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <div key={step.title} className="flex flex-col gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
                  <step.icon size={20} />
                </span>
                <span className="font-data text-xs font-semibold text-slate-400">STEP {i + 1}</span>
                <h3 className="font-display font-bold text-ink">{step.title}</h3>
                <p className="text-sm text-slate-500">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="card flex flex-col items-start gap-4 bg-ink p-8 text-surface sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">Are you a skilled worker?</h2>
            <p className="mt-1 text-slate-300">
              Join WorkConnect, get verified, and start receiving jobs in your area.
            </p>
          </div>
          <a href="/signup?role=WORKER" className="btn-accent shrink-0">
            Register as a worker
          </a>
        </div>
      </section>
    </>
  );
}
