/* Google Gemini sağlayıcısı (REST, v1beta). Anahtar yalnızca env.GEMINI_API_KEY'den okunur. */
import { AIError } from '../router.js';

const BASE = 'https://generativelanguage.googleapis.com/v1beta';
// Google fiyat sayfasında ücretsiz katmanı olan model olarak doğrulandı. GEMINI_MODEL ile değiştirilebilir.
const DEFAULT_MODEL = 'gemini-3.8-flash';
const TIMEOUT_MS = 25000;

const apiKey = (env) => {
  if (!env.GEMINI_API_KEY) throw new AIError('no_key', 'Sunucuda GEMINI_API_KEY tanımlı değil.', 500);
  return env.GEMINI_API_KEY;
};

function mapError(status, body) {
  const e = (body && body.error) || {};
  const st = e.status || '';
  const msg = String(e.message || '').toLowerCase();
  const det = JSON.stringify(e.details || '');
  if (status === 429 || st === 'RESOURCE_EXHAUSTED') {
    const daily = /per ?day|daily|billing|free/.test(msg);
    return daily
      ? new AIError('quota', 'Ücretsiz günlük kota doldu. Daha sonra tekrar dene. Ücretli kullanıma otomatik geçilmedi.', 429)
      : new AIError('rate_limit', 'Çok hızlı istek gönderildi (dakikalık sınır). Birkaç saniye bekleyip tekrar dene.', 429);
  }
  if (det.includes('API_KEY_INVALID') || msg.includes('api key not valid') || status === 401 || status === 403 || st === 'PERMISSION_DENIED' || st === 'UNAUTHENTICATED')
    return new AIError('invalid_key', 'API anahtarı geçersiz ya da bu işlem için yetkisiz. Anahtarı kontrol et.', 502);
  if (status === 404 || st === 'NOT_FOUND')
    return new AIError('model_not_found', 'Seçili model bulunamadı. /api/models adresinden güncel modelleri görüp GEMINI_MODEL değerini düzelt.', 502);
  if (status >= 500 || st === 'UNAVAILABLE' || st === 'DEADLINE_EXCEEDED')
    return new AIError('unavailable', 'Gemini servisi şu an kullanılamıyor. Biraz sonra tekrar dene.', 503);
  return new AIError('bad_request', 'Gemini isteği kabul etmedi.', 400);
}

async function call(url, opts) {
  let r;
  try { r = await fetch(url, { ...opts, signal: AbortSignal.timeout(TIMEOUT_MS) }); }
  catch (e) {
    if (e && e.name === 'TimeoutError') throw new AIError('timeout', 'Gemini yanıt vermedi (zaman aşımı). Tekrar dene.', 504);
    throw new AIError('network', 'Gemini sunucusuna ulaşılamadı. Bağlantıyı kontrol edip tekrar dene.', 502);
  }
  let body = null;
  try { body = await r.json(); } catch (e) { /* gövde JSON değil */ }
  if (!r.ok) throw mapError(r.status, body);
  return body || {};
}

export default {
  id: 'gemini',

  async generate(env, { system, prompt, json, maxTokens, temperature }) {
    const model = env.GEMINI_MODEL || DEFAULT_MODEL;
    const body = { contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: maxTokens, temperature } };
    if (system) body.systemInstruction = { parts: [{ text: system }] };
    if (json) body.generationConfig.responseMimeType = 'application/json';
    const d = await call(`${BASE}/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey(env) }, body: JSON.stringify(body)
    });
    if (d.promptFeedback && d.promptFeedback.blockReason) throw new AIError('blocked', 'İstek güvenlik filtresine takıldı. İçeriği değiştirip tekrar dene.', 422);
    const c = d.candidates && d.candidates[0];
    if (!c) throw new AIError('empty', 'Model boş yanıt döndürdü. Tekrar dene.', 502);
    const text = ((c.content && c.content.parts) || []).map(p => p.text || '').join('');
    const fr = c.finishReason || 'STOP';
    if (['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'SPII', 'RECITATION'].includes(fr)) throw new AIError('blocked', 'Yanıt güvenlik filtresi nedeniyle durduruldu.', 422);
    const truncated = fr === 'MAX_TOKENS';
    if (!text.trim()) throw new AIError(truncated ? 'truncated' : 'empty', truncated ? 'Yanıt, uzunluk sınırına takılıp boş kaldı. Daha kısa bir istek dene.' : 'Model boş yanıt döndürdü. Tekrar dene.', 502);
    return { text, model, finishReason: fr, truncated };
  },

  async listModels(env) {
    const d = await call(`${BASE}/models?pageSize=100`, { headers: { 'x-goog-api-key': apiKey(env) } });
    return (d.models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map(m => ({ id: String(m.name).replace(/^models\//, ''), name: m.displayName, inputTokenLimit: m.inputTokenLimit, outputTokenLimit: m.outputTokenLimit }));
  }
};
