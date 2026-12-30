import { getAuth } from 'firebase/auth';

// Override in .env.local for local dev:
// VITE_KB_FN_URL=http://127.0.0.1:5001/karanarjun-pvt-ltd/us-central1/fiinnyAIKnowledgeQuery
const KB_FN_URL =
  import.meta.env.VITE_KB_FN_URL ??
  'https://us-central1-karanarjun-pvt-ltd.cloudfunctions.net/fiinnyAIKnowledgeQuery';

export interface KBSource {
  title: string;
  route: string | null;
  module: string;
  document_type: string;
}

export interface KBResponse {
  answer: string;
  sources: KBSource[];
  callsRemaining: number;
  model: string;
}

export async function askKnowledgeBase(
  question: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
): Promise<KBResponse> {
  if (!KB_FN_URL) {
    throw new Error('KB function URL not configured. Set VITE_KB_FN_URL in .env.local.');
  }

  const token = await getAuth().currentUser?.getIdToken(false);
  if (!token) throw new Error('Not authenticated.');

  const res = await fetch(KB_FN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      question,
      history: history.slice(-6).map(m => ({ role: m.role, content: m.content })),
    }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
  return data as KBResponse;
}
