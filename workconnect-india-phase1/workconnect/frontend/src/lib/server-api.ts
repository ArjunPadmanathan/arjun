// Server components run inside the Next.js server process, which in Docker
// reaches the backend over the internal network (e.g. http://backend:4000),
// not the browser-facing localhost URL. API_URL lets you override that;
// it defaults to the public URL so local `next dev` works with zero config.
const SERVER_API_BASE = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export async function serverApi<T>(path: string, revalidateSeconds = 60): Promise<T> {
  const res = await fetch(`${SERVER_API_BASE}${path}`, { next: { revalidate: revalidateSeconds } });
  if (!res.ok) throw new Error(`Server API request to ${path} failed: ${res.status}`);
  return res.json() as Promise<T>;
}
