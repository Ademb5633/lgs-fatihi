/* Yapay zekâ istemcisi. Anahtar burada YOK: istekler yalnızca kendi sunucumuzdaki /api/ai adresine gider. */
const AI = {
  async ask(o) {
    let r;
    try { r = await fetch('/api/ai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) }); }
    catch (e) { throw new Error('Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.'); }
    let d = null;
    try { d = await r.json(); } catch (e) { /* JSON değil */ }
    if (!d) throw new Error(r.status === 404
      ? 'Yapay zekâ servisi bulunamadı. Site Cloudflare Pages üzerinde yayında olmalı (GitHub Pages sunucu kodu çalıştıramaz).'
      : 'Sunucudan beklenmeyen bir yanıt geldi.');
    if (!d.ok) throw new Error(d.message || 'Bilinmeyen hata');
    return d;
  },

  parseQuestions(text) {
    let v = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '').trim());
    if (!Array.isArray(v)) v = Object.values(v).find(Array.isArray) || [];
    return v.filter(q => q && typeof q.soru === 'string' && Array.isArray(q.sec) && q.sec.length === 4 && Number.isInteger(q.dogru) && q.dogru >= 0 && q.dogru < 4)
      .map(q => ({ soru: q.soru, sec: q.sec.map(String), dogru: q.dogru, cozum: String(q.cozum || '') }));
  },

  async generateQuestions() {
    const g = id => $('#' + id).value, n = Math.min(10, Math.max(1, +g('uSayi') || 3));
    const btn = $('#uAi'), old = btn.textContent;
    btn.disabled = true; btn.textContent = 'Üretiliyor...';
    try {
      const d = await AI.ask({
        json: true, maxTokens: 4096, temperature: 0.8,
        system: 'Sen LGS formatında özgün çoktan seçmeli soru yazan deneyimli bir öğretmensin. Yalnızca geçerli JSON döndür.',
        prompt: `Ders: ${g('uDers')}\nÜnite: ${g('uUnite')}\nKonu: ${g('uKonu')}\nKazanım: ${g('uKaz')}\nSınıf: ${g('uSinif')}\nZorluk: ${g('uZor') || 'karışık'}\nSoru sayısı: ${n}\n\nSadece şu biçimde bir JSON dizisi ver: [{"soru":"...","sec":["...","...","...","..."],"dogru":0,"cozum":"..."}]\nKurallar: tam 4 seçenek, seçeneklerde A) B) gibi önek olmasın, "dogru" 0-3 arası doğru seçenek sırası, çözüm kısa ve doğru olsun, hesapları kontrol et.`
      });
      let qs;
      try { qs = AI.parseQuestions(d.text); } catch (e) { qs = []; }
      if (!qs.length) throw new Error(d.truncated ? 'Yanıt yarıda kesildi, soru okunamadı. Soru sayısını azaltıp tekrar dene.' : 'Yapay zekâ yanıtı okunamadı. Tekrar dene.');
      Uret.out = qs.map(q => ({ ...q, ders: g('uDers'), konu: g('uKonu'), zorluk: g('uZor') || 'orta' }));
      $('#uOut').innerHTML = (d.truncated ? '<div class="banner">Yanıt yarıda kesildi; yalnızca tamamlanan sorular gösteriliyor.</div>' : '') +
        Uret.out.map((q, i) => Q.card(q, i, `<button class="btn sm" data-save="${i}">${ic('plus')} Soruyu kaydet</button>`)).join('');
      Log.add(Uret.out.length + ' soru yapay zekâ ile üretildi');
    } catch (e) { toast(e.message); $('#uOut').innerHTML = `<div class="banner">${esc(e.message)}</div>`; }
    finally { btn.disabled = false; btn.textContent = old; }
  },

  init() {
    $('#uSaveAll').insertAdjacentHTML('beforebegin', '<button class="btn" id="uAi">Yapay zekâ ile üret</button>');
    $('#uAi').onclick = AI.generateQuestions;
    $('[data-page="ayarlar"]').insertAdjacentHTML('beforeend', '<div class="card"><h3>Yapay zekâ</h3><p class="note">Bağlantı sunucu tarafında yönetilir; anahtar tarayıcıya gönderilmez.</p><div class="row"><button class="btn" id="aiTest">Bağlantıyı test et</button><button class="btn ghost" id="aiModels">Modelleri listele</button></div><p class="note" id="aiOut"></p></div>');
    $('#aiTest').onclick = async () => {
      $('#aiOut').textContent = 'Test ediliyor...';
      try { const d = await AI.ask({ prompt: 'Sadece "tamam" yaz.', maxTokens: 256, temperature: 0 }); $('#aiOut').textContent = `Başarılı. Model: ${d.model}. Yanıt: ${d.text.trim().slice(0, 60)}`; }
      catch (e) { $('#aiOut').textContent = e.message; }
    };
    $('#aiModels').onclick = async () => {
      $('#aiOut').textContent = 'Modeller alınıyor...';
      try {
        const r = await fetch('/api/models'), d = await r.json();
        $('#aiOut').textContent = d.ok ? d.models.map(m => m.id).join(', ') : d.message;
      } catch (e) { $('#aiOut').textContent = 'Sunucuya ulaşılamadı veya servis bulunamadı.'; }
    };
  }
};
AI.init();
