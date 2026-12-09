/* PDF Merkezi: sayfalar canvas ile çizilir (Türkçe karakterler korunur), JPEG olarak PDF'e gömülür. */
const PDFX={
  items:[],
  src(){return PDFX.items.length?PDFX.items:Q.bank},
  info(){$('#pInfo').textContent=`Kaynak: ${PDFX.src().length} soru`+(PDFX.items.length?' (seçilen sorular)':' (tüm soru bankası)')},
  init(){$('#pPrev').onclick=()=>PDFX.run(false);$('#pDl').onclick=()=>PDFX.run(true)},
  async make(){
    const items=PDFX.src();if(!items.length){toast('PDF için soru yok');return null}
    try{await document.fonts.load('600 26px Inter')}catch(e){}
    const W=1240,H=1754,M=110,F='Inter,-apple-system,Helvetica,Arial,sans-serif',cols=+$('#pCols').value,num=$('#pNum').checked;
    const title=$('#pTitle').value.trim()||'LGS Soru Kitapçığı',pg=[];
    const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);return[c,x]};
    const wrap=(x,t,f,w)=>{x.font=f;const o=[];let l='';t.split(/\s+/).forEach(s=>{const n=l?l+' '+s:s;if(x.measureText(n).width>w&&l){o.push(l);l=s}else l=n});if(l)o.push(l);return o};
    const txt=(x,t,px,py,f,col,al)=>{x.font=f;x.fillStyle=col;x.textAlign=al||'left';x.fillText(t,px,py)};
    let [c,x]=mk();const sade=$('#pCover').value==='sade',fg=sade?'#201A2D':'#fff';
    if(!sade){const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#5B21B6');g.addColorStop(1,'#A78BFA');x.fillStyle=g;x.fillRect(0,0,W,H)}
    else{x.fillStyle='#7C3AED';x.fillRect(M,560,160,10)}
    txt(x,'LGS Fatihi',M,160,`700 40px ${F}`,sade?'#7C3AED':'#fff');
    wrap(x,title,`700 84px ${F}`,W-2*M).forEach((l,i)=>txt(x,l,M,700+i*108,`700 84px ${F}`,fg));
    txt(x,`${items.length} soru · ${new Date().toLocaleDateString('tr-TR')}`,M,H-160,`500 30px ${F}`,sade?'#777085':'#EDE9FE');
    pg.push(c);
    let n=1;
    const head=()=>{const [c,x]=mk();n++;txt(x,'LGS Fatihi · '+title,M,80,`600 22px ${F}`,'#777085');txt(x,String(n),W-M,H-60,`500 22px ${F}`,'#777085','right');x.fillStyle='#E9E4F5';x.fillRect(M,100,W-2*M,2);return[c,x]};
    const gap=50,cw=(W-2*M-(cols-1)*gap)/cols,Y0=150,YM=H-110;
    [c,x]=head();let col=0,y=Y0;
    items.forEach((q,i)=>{
      const L=[];
      wrap(x,(num?`${i+1}. `:'')+q.soru,`600 26px ${F}`,cw).forEach(t=>L.push([t,`600 26px ${F}`,0,36]));
      q.sec.forEach((s,k)=>wrap(x,`${'ABCD'[k]}) ${s}`,`400 24px ${F}`,cw-30).forEach((t,j)=>L.push([t,`400 24px ${F}`,j?58:30,33])));
      const h=L.reduce((a,l)=>a+l[3],0)+30;
      if(y+h>YM&&y>Y0){if(col+1<cols)col++;else{pg.push(c);[c,x]=head();col=0}y=Y0}
      L.forEach(l=>{y+=l[3];txt(x,l[0],M+col*(cw+gap)+l[2],y,l[1],'#201A2D')});
      y+=30;
    });
    pg.push(c);
    if($('#pKey').checked){[c,x]=head();txt(x,'Cevap Anahtarı',M,210,`700 44px ${F}`,'#5B21B6');
      items.slice(0,155).forEach((q,i)=>txt(x,`${i+1}. ${'ABCD'[q.dogru]}`,M+(i%5)*210,300+Math.floor(i/5)*52,`600 30px ${F}`,'#201A2D'));pg.push(c)}
    const jp=pg.map(p=>Uint8Array.from(atob(p.toDataURL('image/jpeg',.85).split(',')[1]),ch=>ch.charCodeAt(0)));
    return{blob:PDFX.pdf(jp,W,H),thumbs:pg.map(p=>p.toDataURL('image/jpeg',.6)),title};
  },
  pdf(jp,w,h){
    const E=new TextEncoder(),parts=[],off=[];let len=0;
    const put=b=>{if(typeof b==='string')b=E.encode(b);parts.push(b);len+=b.length};
    const obj=(n,fn)=>{off[n]=len;put(`${n} 0 obj\n`);fn();put('\nendobj\n')};
    const N=jp.length;put('%PDF-1.4\n');
    obj(1,()=>put('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2,()=>put(`<< /Type /Pages /Count ${N} /Kids [${jp.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`));
    jp.forEach((d,i)=>{const p=3+i*3,s='q 595 0 0 842 0 0 cm /Im Do Q';
      obj(p,()=>put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im ${p+2} 0 R >> >> /Contents ${p+1} 0 R >>`));
      obj(p+1,()=>put(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`));
      obj(p+2,()=>{put(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${d.length} >>\nstream\n`);put(d);put('\nendstream')});
    });
    const total=3*N+2,xr=len;
    put(`xref\n0 ${total+1}\n0000000000 65535 f \n`);
    for(let i=1;i<=total;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');
    put(`trailer\n<< /Size ${total+1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);
    return new Blob(parts,{type:'application/pdf'});
  },
  async run(dl){
    toast('PDF hazırlanıyor...');
    const r=await PDFX.make();if(!r)return;
    $('#pOut').innerHTML=r.thumbs.map((t,i)=>`<img class="thumb" src="${t}" alt="Sayfa ${i+1}">`).join('');
    if(dl){
      download(r.blob,r.title.replace(/[^\wığüşöçİĞÜŞÖÇ]+/g,'-')+'.pdf');
      Store.set('pdfCount',Store.get('pdfCount',0)+1);Log.add(`"${r.title}" PDF olarak oluşturuldu`);
      toast('PDF hazır. İndirme başlamazsa tarayıcının indirilenler bölümüne bak.');
    }else toast('Önizleme hazır');
  }
};
