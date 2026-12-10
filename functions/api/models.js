import { listModels, json, checkOrigin, errorResponse } from '../_lib/router.js';

export async function onRequestGet({ request, env }) {
  try {
    checkOrigin(request);
    return json({ ok: true, models: await listModels(env) });
  } catch (e) { return errorResponse(e); }
}
