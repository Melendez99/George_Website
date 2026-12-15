import type { APIRoute } from 'astro';

export const prerender = false;

// Tiny first-party event log. Writes to a Supabase table `site_events` when SUPABASE_URL and SUPABASE_SERVICE_KEY are set.
// With no env vars it does nothing, so the site works either way.
const hits = new Map<string, number[]>();
const ok = (n: string) => /^[a-z0-9_:-]{2,40}$/.test(n);

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || clientAddress || 'anon';
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000); recent.push(now); hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  if (recent.length > 30) return new Response(null, { status: 204 });
  let b: any; try { b = JSON.parse(await request.text()); } catch { return new Response(null, { status: 204 }); }
  const name = String(b?.n ?? ''); if (!ok(name)) return new Response(null, { status: 204 });
  const url = process.env.SUPABASE_URL || (import.meta as any).env?.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY || (import.meta as any).env?.SUPABASE_SERVICE_KEY;
  if (url && key) {
    try {
      await fetch(`${url}/rest/v1/site_events`, {
        method: 'POST',
        headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json', prefer: 'return=minimal' },
        body: JSON.stringify({ name, path: String(b?.p ?? '').slice(0, 200), label: String(b?.l ?? '').slice(0, 120), country: request.headers.get('x-vercel-ip-country') ?? null }),
      });
    } catch { /* ignore */ }
  }
  return new Response(null, { status: 204 });
};
