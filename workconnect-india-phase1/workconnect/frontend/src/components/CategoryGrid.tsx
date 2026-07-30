import Link from 'next/link';
import { Zap, Droplet, Hammer, Wind, PaintBucket, Sparkles, Camera, Wrench } from 'lucide-react';
import { Category } from '@/types';

const ICONS: Record<string, typeof Wrench> = {
  electrician: Zap,
  plumber: Droplet,
  carpenter: Hammer,
  'ac-mechanic': Wind,
  painter: PaintBucket,
  'house-cleaner': Sparkles,
  'cctv-installer': Camera,
};

export default function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <h2 className="font-display text-2xl font-bold text-ink">Popular categories</h2>
      <p className="mt-1 text-slate-500">Can&apos;t find your trade? Every profession is welcome on WorkConnect.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((cat) => {
          const Icon = ICONS[cat.slug] ?? Wrench;
          return (
            <Link
              key={cat.id}
              href={`/search?categoryId=${cat.id}`}
              className="card flex items-center gap-3 p-4 transition-shadow hover:shadow-card-hover"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                <Icon size={18} />
              </span>
              <span className="font-body font-medium text-ink">{cat.name}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
