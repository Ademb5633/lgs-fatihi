import { generate, json, checkOrigin, errorResponse, AIError } from '../_lib/router.js';

export async function onRequestPost({ request, env }) {
  try {
    checkOrigin(request);
    let b;
    try { b = await request.json(); } catch (e) { throw new AIError('bad_request', 'Geçersiz istek.', 400); }
    const prompt = String((b && b.prompt) || '').trim();
    if (!prompt) throw new AIError('bad_request', 'Boş istek gönderilemez.', 400);
    if (prompt.length > 12000) throw new AIError('bad_request', 'İstek çok uzun (en fazla 12000 karakter).', 400);
    const r = await generate(env, {
      prompt,
      system: String(b.system || '').slice(0, 4000),
      json: !!b.json,
      maxTokens: Math.min(8192, Math.max(256, +b.maxTokens || 2048)),
      temperature: Math.min(1, Math.max(0, b.temperature === undefined ? 0.7 : +b.temperature))
    });
    return json({ ok: true, ...r });
  } catch (e) { return errorResponse(e); }
}

export const onRequest = () => json({ ok: false, code: 'method', message: 'Yalnızca POST kullanılır.' }, 405);
