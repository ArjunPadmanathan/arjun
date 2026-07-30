'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Wrench } from 'lucide-react';

export default function Navbar() {
  const { user, logout, loading } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <Wrench size={16} strokeWidth={2.5} />
          </span>
          WorkConnect
        </Link>

        <nav className="flex items-center gap-6 font-body text-sm">
          <Link href="/search" className="text-slate-600 hover:text-ink">
            Find a worker
          </Link>

          {loading ? null : user ? (
            <>
              <Link href="/dashboard" className="text-slate-600 hover:text-ink">
                My bookings
              </Link>
              <span className="hidden text-slate-400 sm:inline">Hi, {user.fullName.split(' ')[0]}</span>
              <button onClick={() => logout()} className="btn-secondary !px-4 !py-2 text-sm">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-slate-600 hover:text-ink">
                Log in
              </Link>
              <Link href="/signup" className="btn-primary !px-4 !py-2 text-sm">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
