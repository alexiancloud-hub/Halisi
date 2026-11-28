import { API_BASE, API_URL, REQUEST_TIMEOUT_MS } from '../config';
import { ChatMessage, Credit, CreditInput, User } from '../types';

export type ApiErrorKind = 'network' | 'timeout' | 'auth' | 'validation' | 'server' | 'unexpected' | 'client';

export class ApiError extends Error {
  kind: ApiErrorKind;
  status?: number;
  code?: string;
  constructor(kind: ApiErrorKind, message: string, status?: number, code?: string) {
    super(message);
    this.kind = kind;
    this.status = status;
    this.code = code;
  }
}

type Options = { method?: 'GET' | 'POST'; body?: unknown; token?: string | null; timeoutMs?: number };

async function request<T>(path: string, { method = 'GET', body, token, timeoutMs = REQUEST_TIMEOUT_MS }: Options = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (e) {
    if ((e as { name?: string })?.name === 'AbortError') {
      throw new ApiError('timeout', 'Le serveur met trop de temps à répondre. Réessayez dans un instant.');
    }
    throw new ApiError('network', `Connexion interrompue : le serveur ${API_URL} est injoignable. Vérifiez que le backend est lancé et que le téléphone est sur le même réseau.`);
  } finally {
    clearTimeout(timer);
  }

  let text = '';
  try {
    text = await res.text();
  } catch {
    throw new ApiError('network', 'Connexion interrompue pendant la réponse. Réessayez.');
  }

  let json: unknown = undefined;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      throw new ApiError('unexpected', 'Réponse inattendue du serveur. Réessayez plus tard.', res.status);
    }
  }

  if (!res.ok) {
    const err = (json as { error?: { code?: string; message?: string } } | undefined)?.error;
    const message = err?.message ?? 'Une erreur est survenue. Réessayez.';
    const kind: ApiErrorKind = res.status === 401 ? 'auth' : res.status === 422 ? 'validation' : res.status >= 500 ? 'server' : 'client';
    throw new ApiError(kind, message, res.status, err?.code);
  }
  if (json === undefined) throw new ApiError('unexpected', 'Réponse vide du serveur. Réessayez.', res.status);
  return json as T;
}

// ----- Gardes : on ne fait jamais confiance aveuglément à une réponse -----
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

function assertUser(x: unknown): User {
  if (!isObj(x) || typeof x.id !== 'string' || typeof x.full_name !== 'string' || typeof x.phone !== 'string') {
    throw new ApiError('unexpected', 'Profil reçu invalide. Réessayez plus tard.');
  }
  return {
    id: x.id,
    full_name: x.full_name,
    first_name: typeof x.first_name === 'string' ? x.first_name : x.full_name.split(' ')[0],
    birth_date: String(x.birth_date ?? ''),
    phone: x.phone,
    address: String(x.address ?? ''),
    verified: x.verified !== false,
    created_at: String(x.created_at ?? ''),
  };
}

function assertCredit(x: unknown): Credit {
  if (
    !isObj(x) ||
    typeof x.id !== 'string' ||
    typeof x.amount !== 'number' ||
    typeof x.score !== 'number' ||
    !['low', 'medium', 'high'].includes(String(x.risk_level)) ||
    !Array.isArray(x.factors) ||
    !Array.isArray(x.advice)
  ) {
    throw new ApiError('unexpected', "Résultat d'évaluation invalide. Réessayez plus tard.");
  }
  return x as unknown as Credit;
}

function assertSession(x: unknown): { token: string; user: User } {
  if (!isObj(x) || typeof x.token !== 'string') throw new ApiError('unexpected', 'Réponse de connexion invalide.');
  return { token: x.token, user: assertUser(x.user) };
}

// ----- Endpoints -----
export const api = {

  register: async (data: { full_name: string; birth_date: string; phone: string; address: string; selfie_base64: string }) =>
    assertSession(await request('/auth/register', { method: 'POST', body: data, timeoutMs: 45000 })),

  loginFace: async (data: { phone: string; selfie_base64: string }) =>
    assertSession(await request('/auth/login-face', { method: 'POST', body: data, timeoutMs: 45000 })),

  me: async (token: string) => assertUser(await request('/users/me', { token })),

  createCredit: async (token: string, input: CreditInput) =>
    assertCredit(await request('/credits', { method: 'POST', body: input, token, timeoutMs: 30000 })),

  listCredits: async (token: string): Promise<Credit[]> => {
    const res = await request<{ items?: unknown }>('/credits', { token });
    if (!Array.isArray(res.items)) throw new ApiError('unexpected', 'Liste de crédits invalide.');
    return res.items.map(assertCredit);
  },

  chat: async (message: string): Promise<Pick<ChatMessage, 'text' | 'isAdvice'> & { suggestions: string[] }> => {
    const res = await request<{ reply?: unknown; is_advice?: unknown; suggestions?: unknown }>('/chat', {
      method: 'POST',
      body: { message },
      timeoutMs: 15000,
    });
    if (typeof res.reply !== 'string') throw new ApiError('unexpected', "Réponse de l'assistant invalide.");
    return {
      text: res.reply,
      isAdvice: res.is_advice === true,
      suggestions: Array.isArray(res.suggestions) ? res.suggestions.filter((s): s is string => typeof s === 'string') : [],
    };
  },
};
