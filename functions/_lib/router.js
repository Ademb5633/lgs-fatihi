/* AI Router: sağlayıcıları tek yerden yönetir. Yeni sağlayıcı = providers/ altına dosya + aşağıdaki listeye ekleme. */
import gemini from './providers/gemini.js';

export const PROVIDERS = { gemini };

export class AIError extends Error {
  constructor(code, message, status = 500) { super(message); this.code = code; this.status = status; }
}

export const json = (o, s = 200) => new Response(JSON.stringify(o), {
  status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

// Yalnızca kendi sitenden gelen tarayıcı isteklerine izin verir (başka sitelerin kotanı kullanmasını engeller).
export function checkOrigin(request) {
  const o = request.headers.get('origin');
  if (o && new URL(o).host !== new URL(request.url).host) throw new AIError('forbidden', 'Bu isteğe izin verilmiyor.', 403);
}

// Sağlayıcıyı istemci değil sunucu belirler: AI_PROVIDER ortam değişkeni (varsayılan gemini).
export function getProvider(env) {
  const name = env.AI_PROVIDER || 'gemini';
  const p = PROVIDERS[name];
  if (!p) throw new AIError('provider_not_found', `"${name}" sağlayıcısı bu sürümde kurulu değil.`, 500);
  return p;
}

export const generate = (env, input) => getProvider(env).generate(env, input);
export const listModels = (env) => getProvider(env).listModels(env);

export function errorResponse(e) {
  if (e instanceof AIError) return json({ ok: false, code: e.code, message: e.message }, e.status);
  console.error('AI router beklenmeyen hata:', e && e.name);
  return json({ ok: false, code: 'internal', message: 'Beklenmeyen bir sunucu hatası oluştu.' }, 500);
}
