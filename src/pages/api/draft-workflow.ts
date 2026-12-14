import type { APIRoute } from 'astro';
import { draftLocal } from '../../data/draft';

export const prerender = false;

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 8;
}

const SYSTEM = `You turn a business owner's description of a manual task into a draft automation workflow. Reply with JSON only:
{"title": string, "trigger": string, "steps": string[] (4 to 6 short steps), "tools": string[] (3 to 5 common tools), "note": string}
Rules: plain words, no hype, no prices, no time estimates, no client names. Steps describe what happens, in order. If the description is not about a business task, return a generic draft for "capture, check, act, notify".`;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
  let body: any;
  try { body = await request.json(); } catch { return out({ error: 'bad request' }, 400); }
  const task = String(body?.task ?? '').trim().slice(0, 600);
  if (task.length < 8) return out({ error: 'Describe the task in a sentence.' }, 400);
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || clientAddress || 'anon';
  if (limited(ip)) return out({ ...draftLocal(task), source: 'rules' });

  const key = process.env.GEMINI_API_KEY || (import.meta as any).env?.GEMINI_API_KEY;
  if (key) {
    try {
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM }] },
          contents: [{ role: 'user', parts: [{ text: task }] }],
          generationConfig: { maxOutputTokens: 500, temperature: 0.3, responseMimeType: 'application/json' },
        }),
      });
      if (r.ok) {
        const d: any = await r.json();
        const text = d?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') ?? '';
        const j = JSON.parse(text);
        if (j && Array.isArray(j.steps) && j.steps.length) {
          return out({
            title: String(j.title ?? 'Draft workflow').slice(0, 80),
            trigger: String(j.trigger ?? '').slice(0, 160),
            steps: j.steps.slice(0, 6).map((s: any) => String(s).slice(0, 160)),
            tools: (Array.isArray(j.tools) ? j.tools : []).slice(0, 5).map((s: any) => String(s).slice(0, 40)),
            hoursSaved: 'Depends on volume. Use the calculator below.',
            note: String(j.note ?? 'A rough AI draft. A real scope needs a short look at your tools and volumes.').slice(0, 200),
            source: 'ai',
          });
        }
      }
    } catch { /* fall back to rules */ }
  }
  return out({ ...draftLocal(task), source: 'rules' });
};
