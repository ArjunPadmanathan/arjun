import { BookingStatus } from '@/types';

const FLOW: { status: BookingStatus; label: string }[] = [
  { status: 'REQUESTED', label: 'Requested' },
  { status: 'QUOTED', label: 'Quoted' },
  { status: 'ACCEPTED', label: 'Confirmed' },
  { status: 'EN_ROUTE', label: 'On the way' },
  { status: 'ARRIVED', label: 'Arrived' },
  { status: 'IN_PROGRESS', label: 'In progress' },
  { status: 'COMPLETED', label: 'Completed' },
  { status: 'CONFIRMED', label: 'Confirmed & paid' },
];

export default function StatusTimeline({ status }: { status: BookingStatus }) {
  if (status === 'CANCELLED' || status === 'DISPUTED') {
    return (
      <div className="rounded-xl bg-red-50 px-4 py-3 font-medium text-red-600">
        {status === 'CANCELLED' ? 'This booking was cancelled.' : 'This booking is under dispute review.'}
      </div>
    );
  }

  const currentIndex = FLOW.findIndex((s) => s.status === status);

  return (
    <div className="flex flex-wrap gap-2">
      {FLOW.map((step, i) => {
        const state = i < currentIndex ? 'done' : i === currentIndex ? 'current' : 'upcoming';
        return (
          <div
            key={step.status}
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
              state === 'done'
                ? 'bg-secondary/10 text-secondary-dark'
                : state === 'current'
                  ? 'bg-primary text-white'
                  : 'bg-slate-100 text-slate-400'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                state === 'done' ? 'bg-secondary' : state === 'current' ? 'bg-white' : 'bg-slate-300'
              }`}
            />
            {step.label}
          </div>
        );
      })}
    </div>
  );
}
