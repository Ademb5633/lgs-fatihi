/* Örnek müfredat, örnek soru havuzu, soru üretme, deneme, soru bankası */
const CUR={
 'Matematik':{'Üslü İfadeler':{'Üslü Sayılar':['ÖRNEK-M1 Sayıları üslü biçimde ifade eder.','ÖRNEK-M2 Üslü sayılarla işlem yapar.']},'Cebirsel İfadeler':{'Özdeşlikler':['ÖRNEK-M3 Özdeşlikleri kullanarak çarpanlara ayırır.']}},
 'Türkçe':{'Okuma':{'Paragraf':['ÖRNEK-T1 Paragrafın ana düşüncesini belirler.']},'Dil Bilgisi':{'Fiilimsiler':['ÖRNEK-T2 Fiilimsileri cümle içinde ayırt eder.']}},
 'Fen Bilimleri':{'Madde ve Endüstri':{'Periyodik Sistem':['ÖRNEK-F1 Elementleri periyodik sistemde yerleştirir.']},'Basınç':{'Katı Basıncı':['ÖRNEK-F2 Basıncı etkileyen değişkenleri açıklar.']}}
};
const SEED=[
 {ders:'Matematik',konu:'Üslü Sayılar',zorluk:'kolay',soru:'2³ × 2⁴ işleminin sonucu kaçtır?',sec:['2⁷','2¹²','4⁷','2¹'],dogru:0,cozum:'Tabanlar eşit olduğundan üsler toplanır: 3 + 4 = 7.'},
 {ders:'Matematik',konu:'Üslü Sayılar',zorluk:'kolay',soru:'(3²)³ ifadesi aşağıdakilerden hangisine eşittir?',sec:['3⁵','3⁶','3⁸','9⁵'],dogru:1,cozum:'Üssün üssünde üsler çarpılır: 2 × 3 = 6.'},
 {ders:'Matematik',konu:'Üslü Sayılar',zorluk:'orta',soru:'(−2)⁴ − 2⁴ işleminin sonucu kaçtır?',sec:['0','32','−32','16'],dogru:0,cozum:'(−2)⁴ = 16 ve 2⁴ = 16 olduğundan fark 0 olur.'},
 {ders:'Matematik',konu:'Özdeşlikler',zorluk:'orta',soru:'x² − 9 ifadesinin çarpanlarına ayrılmış hali hangisidir?',sec:['(x − 3)(x + 3)','(x − 3)²','(x + 3)²','(x − 9)(x + 1)'],dogru:0,cozum:'İki kare farkı: a² − b² = (a − b)(a + b).'},
 {ders:'Matematik',konu:'Özdeşlikler',zorluk:'zor',soru:'(x + 4)² ifadesinin açılımı hangisidir?',sec:['x² + 8x + 16','x² + 16','x² + 4x + 16','x² + 8x + 8'],dogru:0,cozum:'(a + b)² = a² + 2ab + b² olduğundan x² + 8x + 16 bulunur.'},
 {ders:'Türkçe',konu:'Paragraf',zorluk:'kolay',soru:'"Kitaplar, insanı hiç gitmediği yerlere götüren sessiz yol arkadaşlarıdır. Bir sayfayı çevirdiğimizde başka bir ülkenin sokaklarında dolaşabiliriz." Bu parçanın ana düşüncesi hangisidir?',sec:['Kitaplar bizi farklı dünyalarla tanıştırır.','Seyahat etmek pahalıdır.','Sokaklar kalabalıktır.','Kitap okumak zor bir iştir.'],dogru:0,cozum:'Parça, kitapların okuru farklı yerlere ve dünyalara götürdüğünü anlatır.'},
 {ders:'Türkçe',konu:'Fiilimsiler',zorluk:'orta',soru:'Aşağıdaki cümlelerin hangisinde zarf-fiil vardır?',sec:['Koşarak okula yetişti.','Okula gitti.','Kitap güzeldi.','Çocuklar bahçedeydi.'],dogru:0,cozum:'"Koşarak" sözcüğü -arak ekiyle kurulmuş bir zarf-fiildir.'},
 {ders:'Fen Bilimleri',konu:'Periyodik Sistem',zorluk:'orta',soru:'Periyodik sistemde aynı grupta bulunan elementler için hangisi söylenebilir?',sec:['Kimyasal özellikleri birbirine benzer.','Atom numaraları aynıdır.','Proton sayıları eşittir.','Hepsi aynı periyottadır.'],dogru:0,cozum:'Aynı gruptaki elementlerin son kabuk elektron sayıları aynı olduğundan özellikleri benzerdir.'},
 {ders:'Fen Bilimleri',konu:'Katı Basıncı',zorluk:'kolay',soru:'Ağırlığı değişmeyen bir cismin zemine uyguladığı basıncı artırmak için ne yapılmalıdır?',sec:['Temas yüzey alanı azaltılmalıdır.','Temas yüzey alanı artırılmalıdır.','Zemin sertleştirilmelidir.','Cisim daha yükseğe konmalıdır.'],dogru:0,cozum:'Basınç = kuvvet / yüzey alanı olduğundan alan azaldıkça basınç artar.'},
 {ders:'Fen Bilimleri',konu:'Katı Basıncı',zorluk:'zor',soru:'40 N ağırlığındaki bir cisim, 0,5 m² yüzeye dik basınç uyguluyorsa basınç kaç Pa olur?',sec:['80 Pa','20 Pa','200 Pa','0,0125 Pa'],dogru:0,cozum:'P = F / A = 40 / 0,5 = 80 Pa.'}
];

const Q={
  bank:[],sel:new Set(),
  load(){let b=Store.get('bank',null);if(!b){b=SEED.slice(0,3).map(q=>({...q,id:uid()}));Store.set('bank',b)}Q.bank=b},
  save(){Store.set('bank',Q.bank)},
  add(qs){let n=0;qs.forEach(q=>{if(!Q.bank.some(b=>b.soru===q.soru)){Q.bank.push({...q,id:uid()});n++}});Q.save();if(n)Log.add(n+' soru kaydedildi');toast(n?n+' soru kaydedildi':'Bu sorular zaten kayıtlı');return n},
  shuf:a=>[...a].sort(()=>Math.random()-.5),
  card(q,i,act=''){return `<article class="card"><div class="chips"><span class="chip">${esc(q.ders)}</span><span class="chip soft">${esc(q.konu)}</span><span class="chip soft cap">${esc(q.zorluk)}</span></div><p class="qt">${i+1}. ${esc(q.soru)}</p><ol class="opts">${q.sec.map((s,k)=>`<li><b>${'ABCD'[k]}</b><span>${esc(s)}</span></li>`).join('')}</ol><details><summary>Cevap ve çözüm</summary><p><b>Doğru cevap: ${'ABCD'[q.dogru]}</b><br>${esc(q.cozum)}</p></details><div class="row">${act}</div></article>`}
};

const Uret={
  out:[],
  init(){
    const g=id=>$('#'+id);fill(g('uDers'),Object.keys(CUR));
    function s1(){fill(g('uUnite'),Object.keys(CUR[g('uDers').value]));s2()}
    function s2(){fill(g('uKonu'),Object.keys(CUR[g('uDers').value][g('uUnite').value]));s3()}
    function s3(){fill(g('uKaz'),CUR[g('uDers').value][g('uUnite').value][g('uKonu').value])}
    g('uDers').onchange=s1;g('uUnite').onchange=s2;g('uKonu').onchange=s3;s1();
    g('uGo').onclick=Uret.go;
    g('uSaveAll').onclick=()=>Uret.out.length?Q.add(Uret.out):toast('Önce soru oluştur');
    g('uOut').onclick=e=>{const b=e.target.closest('[data-save]');if(b)Q.add([Uret.out[+b.dataset.save]])};
  },
  go(){
    const ders=$('#uDers').value,konu=$('#uKonu').value,zor=$('#uZor').value;
    let pool=SEED.filter(q=>q.ders===ders&&(!zor||q.zorluk===zor));
    if(!pool.length)pool=SEED.filter(q=>q.ders===ders);
    pool=Q.shuf(pool).sort((a,b)=>(b.konu===konu)-(a.konu===konu));
    const n=Math.min(10,Math.max(1,+$('#uSayi').value||3));
    Uret.out=pool.slice(0,n);
    $('#uOut').innerHTML=(Uret.out.length<n?`<div class="banner">Demo havuzunda bu seçim için ${Uret.out.length} örnek soru var.</div>`:'')+Uret.out.map((q,i)=>Q.card(q,i,`<button class="btn sm" data-save="${i}">${ic('plus')} Soruyu kaydet</button>`)).join('');
    Log.add(Uret.out.length+' örnek soru üretildi (demo)');
  }
};

const Deneme={
  cur:null,
  init(){
    $('#dDers').innerHTML=Object.keys(CUR).map(d=>`<label class="check"><input type="checkbox" value="${d}" checked> ${d}</label>`).join('');
    $('#dGo').onclick=Deneme.go;
    $('#dOut').onclick=e=>{const b=e.target.closest('[data-act]');if(!b||!Deneme.cur)return;
      if(b.dataset.act==='bank')Q.add(Deneme.cur.sorular);
      else{PDFX.items=Deneme.cur.sorular;$('#pTitle').value=Deneme.cur.ad;Nav.go('pdf')}};
  },
  go(){
    const ds=$$('#dDers input:checked').map(i=>i.value),n=Math.min(30,Math.max(1,+$('#dSayi').value||6));
    const z={kolay:+$('#dK').value||0,orta:+$('#dO').value||0,zor:+$('#dZ').value||0};
    if(!ds.length)return toast('En az bir ders seç');
    if(z.kolay+z.orta+z.zor!==100)return toast('Zorluk dağılımının toplamı 100 olmalı');
    const pool=SEED.filter(q=>ds.includes(q.ders));let res=[];
    for(const k in z)res.push(...Q.shuf(pool.filter(q=>q.zorluk===k)).slice(0,Math.round(n*z[k]/100)));
    const rest=Q.shuf(pool.filter(q=>!res.includes(q)));
    while(res.length<n&&rest.length)res.push(rest.shift());
    res=res.slice(0,n);
    const ex={ad:$('#dAd').value.trim()||'Deneme',sure:Math.max(5,+$('#dSure').value||40),sorular:res,n};
    const all=Store.get('exams',[]);all.push({ad:ex.ad,n:res.length});Store.set('exams',all);
    Deneme.cur=ex;Log.add(`"${ex.ad}" denemesi oluşturuldu`);Deneme.show();
  },
  show(){
    const e=Deneme.cur,c=k=>e.sorular.filter(q=>q.zorluk===k).length;
    $('#dOut').innerHTML=`<div class="card"><h3>${esc(e.ad)}</h3><div class="chips"><span class="chip">${e.sorular.length} soru</span><span class="chip soft">${e.sure} dakika</span><span class="chip soft">Kolay ${c('kolay')}</span><span class="chip soft">Orta ${c('orta')}</span><span class="chip soft">Zor ${c('zor')}</span></div>${e.sorular.length<e.n?`<div class="banner">Demo havuzunda yalnızca ${e.sorular.length} soru var.</div>`:''}<div class="row"><button class="btn" data-act="pdf">PDF'e aktar</button><button class="btn ghost" data-act="bank">Soru bankasına ekle</button></div></div>`+e.sorular.map((q,i)=>Q.card(q,i)).join('');
  }
};

const Banka={
  init(){
    fill($('#bDers'),Object.keys(CUR),'Tüm dersler');
    ['bDers','bKonu'].forEach(i=>$('#'+i).onchange=Banka.render);
    $('#bAra').oninput=Banka.render;
    $('#globalSearch').onkeydown=e=>{if(e.key==='Enter'){$('#bAra').value=e.target.value;Nav.go('banka');Banka.render()}};
    $('#bList').onclick=e=>{
      const b=e.target.closest('[data-del],[data-edit]');if(!b)return;
      const id=b.dataset.del||b.dataset.edit,q=Q.bank.find(x=>x.id===id);if(!q)return;
      if(b.dataset.del){if(confirm('Bu soru silinsin mi?')){Q.bank=Q.bank.filter(x=>x.id!==id);Q.sel.delete(id);Q.save();Banka.render();toast('Soru silindi')}}
      else{const t=prompt('Soru metnini düzenle',q.soru);if(t&&t.trim()){q.soru=t.trim();Q.save();Banka.render();toast('Soru güncellendi')}}
    };
    $('#bList').onchange=e=>{if(e.target.matches('[data-sel]')){e.target.checked?Q.sel.add(e.target.dataset.sel):Q.sel.delete(e.target.dataset.sel);Banka.info()}};
    $('#bPdf').onclick=()=>{const s=Q.bank.filter(q=>Q.sel.has(q.id));if(!s.length)return toast('Önce en az bir soru seç');PDFX.items=s;Nav.go('pdf')};
  },
  list(){const d=$('#bDers').value,k=$('#bKonu').value,a=$('#bAra').value.toLowerCase();return Q.bank.filter(q=>(!d||q.ders===d)&&(!k||q.konu===k)&&(!a||(q.soru+' '+q.sec.join(' ')).toLowerCase().includes(a)))},
  render(){
    const kn=$('#bKonu'),cur=kn.value;fill(kn,[...new Set(Q.bank.map(q=>q.konu))],'Tüm konular');kn.value=cur;
    const l=Banka.list();
    $('#bList').innerHTML=l.length?l.map((q,i)=>Q.card(q,i,`<label class="check"><input type="checkbox" data-sel="${q.id}" ${Q.sel.has(q.id)?'checked':''}> Seç</label><button class="btn ghost sm" data-edit="${q.id}">${ic('edit')} Düzenle</button><button class="btn danger sm" data-del="${q.id}">${ic('trash')} Sil</button>`)).join(''):'<div class="card empty">Kayıtlı soru bulunamadı. Soru Üret sayfasından soru ekleyebilirsin.</div>';
    Banka.info();
  },
  info(){$('#bInfo').textContent=`${Q.sel.size} soru seçili`}
};

const Muf={
  init(){
    fill($('#mDers'),Object.keys(CUR));$('#mDers').onchange=Muf.render;Muf.render();
    $('#kAra').oninput=Muf.kaz;Muf.kaz();
    $('#kList').onclick=e=>{const b=e.target.closest('[data-u]');if(!b)return;const [d,u,k]=b.dataset.u.split('|');
      [['uDers',d],['uUnite',u],['uKonu',k]].forEach(([id,v])=>{const el=$('#'+id);el.value=v;el.onchange()});Nav.go('uret')};
    $('#lAdd').onclick=()=>{const n=$('#lName').value.trim(),u=$('#lUrl').value.trim();
      if(!n||!/^https?:\/\//i.test(u))return toast('Etiket ve https:// ile başlayan bir bağlantı gir');
      const l=Store.get('links',[]);l.push({id:uid(),n,u});Store.set('links',l);$('#lName').value=$('#lUrl').value='';Muf.links()};
    $('#lList').onclick=e=>{const b=e.target.closest('[data-ld]');if(b){Store.set('links',Store.get('links',[]).filter(l=>l.id!==b.dataset.ld));Muf.links()}};
    Muf.links();
  },
  render(){const d=CUR[$('#mDers').value];$('#mOut').innerHTML=Object.entries(d).map(([u,ks])=>`<article class="card"><h3>${esc(u)}</h3>${Object.entries(ks).map(([k,z])=>`<h4>${esc(k)}</h4><ul class="plain">${z.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</article>`).join('')},
  kaz(){
    const a=$('#kAra').value.toLowerCase(),r=[];
    for(const [d,us] of Object.entries(CUR))for(const [u,ks] of Object.entries(us))for(const [k,zs] of Object.entries(ks))zs.forEach(z=>{
      if(!a||(z+k+u+d).toLowerCase().includes(a))r.push(`<article class="card krow"><div><div class="chips"><span class="chip">${esc(d)}</span><span class="chip soft">${esc(u)} / ${esc(k)}</span></div><p>${esc(z)}</p></div><button class="btn ghost sm" data-u="${esc(d+'|'+u+'|'+k)}">Soru üret</button></article>`)});
    $('#kList').innerHTML=r.join('')||'<div class="card empty">Sonuç bulunamadı.</div>';
  },
  links(){const l=Store.get('links',[]);$('#lList').innerHTML=l.length?l.map(x=>`<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.n)}</a><button class="btn danger sm" data-ld="${x.id}">Sil</button></li>`).join(''):'<li><span>Henüz bağlantı eklenmedi.</span></li>'}
};
