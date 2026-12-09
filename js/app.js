/* Ortak yardımcılar, ayarlar, ana sayfa, grafik merkezi ve başlatma */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const Store={
  get(k,d){try{const v=localStorage.getItem('lf_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('lf_'+k,JSON.stringify(v))}catch(e){}}
};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2600)}
function fill(sel,items,first){sel.innerHTML=(first!==undefined?`<option value="">${first}</option>`:'')+items.map(i=>`<option>${esc(i)}</option>`).join('')}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),8000)}
const Log={add(t){const r=Store.get('recent',[]);r.unshift({t,d:new Date().toLocaleString('tr-TR')});Store.set('recent',r.slice(0,6))}};

const Settings={
  get(){return Store.get('settings',{theme:'light',name:'Öğretmen',sayi:3})},
  apply(){const s=Settings.get();document.documentElement.dataset.theme=s.theme;
    $$('.pname').forEach(e=>e.textContent=s.name);$('#profName').textContent=s.name;$('#avatar').textContent=(s.name[0]||'Ö').toLocaleUpperCase('tr-TR');
    $('#sTheme').value=s.theme;$('#sName').value=s.name;$('#sSayi').value=s.sayi;$('#uSayi').value=s.sayi},
  init(){
    $('#sTheme').onchange=e=>document.documentElement.dataset.theme=e.target.value;
    $('#sSave').onclick=()=>{Store.set('settings',{theme:$('#sTheme').value,name:$('#sName').value.trim()||'Öğretmen',sayi:Math.min(10,Math.max(1,+$('#sSayi').value||3))});Settings.apply();toast('Ayarlar kaydedildi')};
    $('#sReset').onclick=()=>{if(confirm('Tüm demo verileri silinsin mi?')){Object.keys(localStorage).filter(k=>k.startsWith('lf_')).forEach(k=>localStorage.removeItem(k));location.reload()}};
    Settings.apply();
  }
};

const Home={render(){
  const st=[['Kayıtlı soru',Q.bank.length],['Hazırlanan deneme',Store.get('exams',[]).length],['Oluşturulan PDF',Store.get('pdfCount',0)]];
  $('#stats').innerHTML=st.map(([a,b])=>`<div class="card stat"><span>${a}</span><b>${b}</b></div>`).join('')+'<div class="card stat soft"><span>İstatistikler</span><small>Ayrıntılı analizler ileride burada gösterilecek.</small></div>';
  const r=Store.get('recent',[]);
  $('#recent').innerHTML=r.length?r.map(x=>`<li><span>${esc(x.t)}</span><small>${x.d}</small></li>`).join(''):'<li><span>Henüz çalışma yok. Soru Üret ile başlayabilirsin.</span></li>';
}};

const G={
  svg:i=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#fff"/>${i}</svg>`,
  grid(){let s='';for(let i=0;i<=400;i+=20)s+=`<path d="M${i} 0V400M0 ${i}H400" stroke="${i==200?'#201A2D':'#E9E4F5'}" stroke-width="${i==200?1.5:1}"/>`;
    for(const v of [-8,-4,4,8])s+=`<text x="${200+v*20}" y="214" font-size="10" text-anchor="middle" fill="#777085">${v}</text><text x="192" y="${204-v*20}" font-size="10" text-anchor="end" fill="#777085">${v}</text>`;return s},
  fn(f){let d='';for(let x=-10;x<=10.001;x+=.25){d+=(d?'L':'M')+(200+x*20).toFixed(1)+' '+(200-f(x)*20).toFixed(1)}return G.svg(G.grid()+`<path d="${d}" fill="none" stroke="#7C3AED" stroke-width="2.5"/>`)},
  dogru:(a,b)=>G.fn(x=>a*x+b),
  parabol:(a,b,c)=>G.fn(x=>a*x*x+b*x+c),
  daire(a){const s=Math.min(18,170/a),r=a*s;return G.svg(`<circle cx="200" cy="200" r="${r}" fill="#EDE9FE" stroke="#7C3AED" stroke-width="3"/><path d="M200 200H${200+r}" stroke="#5B21B6" stroke-width="2"/><circle cx="200" cy="200" r="4" fill="#5B21B6"/><text x="${200+r/2}" y="190" font-size="16" text-anchor="middle" fill="#201A2D">r = ${a}</text>`)},
  dikdortgen(a,b){const s=Math.min(320/a,320/b),w=a*s,h=b*s,x=(400-w)/2,y=(400-h)/2;return G.svg(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#EDE9FE" stroke="#7C3AED" stroke-width="3"/><text x="200" y="${y+h+24}" font-size="16" text-anchor="middle" fill="#201A2D">${a}</text><text x="${x+w+10}" y="200" font-size="16" fill="#201A2D">${b}</text>`)},
  ucgen(a,b,c){
    if(a<=0||b<=0||c<=0||a+b<=c||a+c<=b||b+c<=a)return '';
    const X=(b*b+c*c-a*a)/(2*c),Y=Math.sqrt(Math.max(0,b*b-X*X)),mn=Math.min(0,X),mx=Math.max(c,X),s=Math.min(320/(mx-mn),300/Y),P=(px,py)=>[40+(px-mn)*s,360-py*s],A=P(0,0),B=P(c,0),C=P(X,Y);
    const mid=(p,q,t)=>`<text x="${(p[0]+q[0])/2}" y="${(p[1]+q[1])/2+(t==='c'?24:-8)}" font-size="16" text-anchor="middle" fill="#201A2D">${t==='a'?a:t==='b'?b:c}</text>`;
    return G.svg(`<polygon points="${A} ${B} ${C}" fill="#EDE9FE" stroke="#7C3AED" stroke-width="3" stroke-linejoin="round"/>${mid(B,C,'a')}${mid(A,C,'b')}${mid(A,B,'c')}`);
  },
  draw(){
    const t=$('#gType').value,a=+$('#gA').value,b=+$('#gB').value,c=+$('#gC').value,o=$('#gOut');
    if(t==='tablo'){const r=Math.min(12,Math.max(1,a|0)),k=Math.min(8,Math.max(1,b|0));let h='<div class="tscroll"><table class="tbl">';
      for(let i=0;i<r;i++){h+='<tr>';for(let j=0;j<k;j++){const tg=i?'td':'th';h+=`<${tg} contenteditable="true">${i?'':'Başlık '+(j+1)}</${tg}>`}h+='</tr>'}
      o.innerHTML=h+'</table></div><p class="note">Hücrelere dokunarak düzenleyebilirsin.</p>';return}
    if((t==='daire'&&a<=0)||(t==='dikdortgen'&&(a<=0||b<=0))){o.innerHTML='<p class="note">Lütfen pozitif değerler gir.</p>';return}
    o.innerHTML=G[t](a,b,c)||'<p class="note">Bu kenar uzunlukları bir üçgen oluşturmaz.</p>';
  },
  init(){
    $('#gGo').onclick=G.draw;
    $('#gSvg').onclick=()=>{const s=$('#gOut svg');if(!s)return toast('Önce bir grafik çiz');download(new Blob([s.outerHTML],{type:'image/svg+xml'}),'sekil.svg')};
    G.draw();
  }
};

document.addEventListener('pagechange',e=>{
  if(e.detail==='home')Home.render();
  if(e.detail==='banka')Banka.render();
  if(e.detail==='pdf')PDFX.info();
});
Q.load();Uret.init();Deneme.init();Banka.init();Muf.init();PDFX.init();G.init();Settings.init();Nav.init();
