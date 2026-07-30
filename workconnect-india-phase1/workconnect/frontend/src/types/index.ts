export type Role = 'CUSTOMER' | 'WORKER' | 'ADMIN';

export type BookingStatus =
  | 'REQUESTED'
  | 'QUOTED'
  | 'ACCEPTED'
  | 'EN_ROUTE'
  | 'ARRIVED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'DISPUTED';

export interface AuthUser {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  role: Role;
  avatarUrl: string | null;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

export interface WorkerSearchResult {
  id: string;
  bio: string | null;
  skills: string[];
  yearsExperience: number;
  hourlyRate: string | null;
  calloutFee: string | null;
  ratingAvg: number;
  ratingCount: number;
  completedJobs: number;
  isAvailable: boolean;
  verificationStatus: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  distanceKm: number;
  category: { id: string; name: string; slug: string };
  user: { id: string; fullName: string; avatarUrl: string | null };
}

export interface SearchResponse {
  items: WorkerSearchResult[];
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
}

export interface Address {
  id: string;
  label: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  isDefault: boolean;
}

export interface Booking {
  id: string;
  status: BookingStatus;
  description: string;
  photoUrls: string[];
  quotedPrice: string | null;
  finalPrice: string | null;
  otpCode: string | null;
  scheduledFor: string | null;
  createdAt: string;
  category: Category;
  address: Address;
  worker?: { user: { fullName: string; avatarUrl: string | null } };
}
