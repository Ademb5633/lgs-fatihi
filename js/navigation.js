/* Sayfa geçişleri ve menü */
const PAGES=[['home','Ana Sayfa','home'],['uret','Soru Üret','spark'],['deneme','Deneme Oluştur','clip'],['banka','Soru Bankam','bookmark'],['pdf','PDF Merkezi','file'],['gorsel','Görsel ve Grafik Merkezi','image'],['mufredat','Müfredat Araştırma','book'],['kazanim','Kazanım Kütüphanesi','award'],['ayarlar','Ayarlar','gear']];
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const ic=n=>`<svg class="i"><use href="#i-${n}"/></svg>`;
const Nav={
  init(){
    $('#nav').innerHTML=PAGES.map(([id,t,i])=>`<a href="#${id}" data-link="${id}">${ic(i)}<span>${t}</span></a>`).join('');
    $('#menuBtn').onclick=()=>Nav.toggle();
    $('#scrim').onclick=()=>Nav.toggle(false);
    document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();Nav.go(g.dataset.go)}});
    addEventListener('hashchange',Nav.show);
    Nav.show();
  },
  go(id){if(location.hash.slice(1)===id)Nav.show();else location.hash=id},
  show(){
    const h=location.hash.slice(1),id=PAGES.some(p=>p[0]===h)?h:'home';
    $$('[data-page]').forEach(s=>s.hidden=s.dataset.page!==id);
    $$('#nav a').forEach(a=>a.classList.toggle('active',a.dataset.link===id));
    $('#pageTitle').textContent=PAGES.find(p=>p[0]===id)[1];
    Nav.toggle(false);scrollTo(0,0);
    document.dispatchEvent(new CustomEvent('pagechange',{detail:id}));
  },
  toggle(f){document.body.classList.toggle('menu-open',f)}
};
