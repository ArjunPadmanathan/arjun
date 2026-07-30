'use client';

import { useEffect, useState, FormEvent, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, MapPin } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { api, ApiError } from '@/lib/api';
import { Address, Booking } from '@/types';
import { useGeolocation } from '@/lib/useGeolocation';

function NewBookingForm() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const workerId = searchParams.get('workerId');
  const categoryId = searchParams.get('categoryId');

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    api<Address[]>('/users/me/addresses')
      .then((list) => {
        setAddresses(list);
        const def = list.find((a) => a.isDefault) ?? list[0];
        if (def) setSelectedAddressId(def.id);
        if (list.length === 0) setShowNewAddress(true);
      })
      .catch(() => setAddresses([]));
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!workerId || !categoryId) {
      setError('Missing worker information — please go back and pick a worker again.');
      return;
    }
    if (!selectedAddressId) {
      setError('Please select or add an address for the job.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const booking = await api<Booking>('/bookings', {
        method: 'POST',
        body: { workerId, categoryId, addressId: selectedAddressId, description, photoUrls: [] },
      });
      router.push(`/bookings/${booking.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create the booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-display text-2xl font-bold text-ink">Describe the job</h1>
      <p className="mt-1 text-slate-500">The worker will send you a price quote based on this.</p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-6">
        <div>
          <label className="label">Job location</label>
          <div className="flex flex-col gap-2">
            {addresses.map((a) => (
              <label
                key={a.id}
                className={`card flex cursor-pointer items-start gap-3 p-3 ${
                  selectedAddressId === a.id ? 'ring-2 ring-primary' : ''
                }`}
              >
                <input
                  type="radio"
                  name="address"
                  checked={selectedAddressId === a.id}
                  onChange={() => setSelectedAddressId(a.id)}
                  className="mt-1"
                />
                <div>
                  <p className="font-medium text-ink">{a.label}</p>
                  <p className="text-sm text-slate-500">
                    {a.line1}, {a.city}, {a.state} {a.pincode}
                  </p>
                </div>
              </label>
            ))}

            {!showNewAddress && (
              <button
                type="button"
                onClick={() => setShowNewAddress(true)}
                className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm font-medium text-slate-500 hover:border-primary hover:text-primary"
              >
                <Plus size={16} /> Add a new address
              </button>
            )}

            {showNewAddress && (
              <NewAddressForm
                onSaved={(addr) => {
                  setAddresses((prev) => [addr, ...prev]);
                  setSelectedAddressId(addr.id);
                  setShowNewAddress(false);
                }}
                onCancel={() => setShowNewAddress(false)}
              />
            )}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="description">
            What needs to be done?
          </label>
          <textarea
            id="description"
            className="input min-h-[120px]"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Kitchen tap is leaking from the base, needs a new washer or valve replacement."
            minLength={10}
            required
          />
        </div>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? 'Sending request\u2026' : 'Send booking request'}
        </button>
      </form>
    </div>
  );
}

function NewAddressForm({ onSaved, onCancel }: { onSaved: (a: Address) => void; onCancel: () => void }) {
  const { coords, status, request } = useGeolocation();
  const [form, setForm] = useState({ label: 'Home', line1: '', city: '', state: '', pincode: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    if (!coords) {
      setError('Please share your location so the worker can find you accurately.');
      return;
    }
    if (!form.line1 || !form.city || !form.state || !/^\d{6}$/.test(form.pincode)) {
      setError('Please fill in all fields with a valid 6-digit PIN code.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const addr = await api<Address>('/users/me/addresses', {
        method: 'POST',
        body: { ...form, latitude: coords.lat, longitude: coords.lng, isDefault: true },
      });
      onSaved(addr);
    } catch {
      setError('Could not save this address. Please check the details and try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card flex flex-col gap-3 p-4">
      <input
        className="input"
        placeholder="Label (Home, Office...)"
        value={form.label}
        onChange={(e) => setForm({ ...form, label: e.target.value })}
      />
      <input
        className="input"
        placeholder="House / street address"
        value={form.line1}
        onChange={(e) => setForm({ ...form, line1: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-3">
        <input
          className="input"
          placeholder="City"
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
        />
        <input
          className="input"
          placeholder="State"
          value={form.state}
          onChange={(e) => setForm({ ...form, state: e.target.value })}
        />
      </div>
      <input
        className="input"
        placeholder="PIN code"
        value={form.pincode}
        onChange={(e) => setForm({ ...form, pincode: e.target.value })}
      />

      <button
        type="button"
        onClick={request}
        className="flex w-fit items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600 hover:bg-slate-200"
      >
        <MapPin size={14} className={status === 'granted' ? 'text-secondary' : ''} />
        {status === 'granted' ? 'Location captured' : 'Share precise location'}
      </button>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-2">
        <button type="button" onClick={handleSave} disabled={saving} className="btn-primary !py-2 text-sm">
          {saving ? 'Saving\u2026' : 'Save address'}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary !py-2 text-sm">
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function NewBookingPage() {
  return (
    <Suspense fallback={null}>
      <NewBookingForm />
    </Suspense>
  );
}
