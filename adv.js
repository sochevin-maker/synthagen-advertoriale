(function(){
var C=window.SGA,d=document,q=function(s,r){return (r||d).querySelector(s)},qa=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
var onStore=/(^|\.)synthagenlabs\.com$/.test(location.hostname);
function zl(v){var s=(Math.round(v*100)/100).toFixed(2).split('.');return s[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ')+','+s[1]+' zł'}
function promo(){return C.tiers&&C.tiers.length&&Date.now()<Date.parse(C.promoEnd)}
function pct(v){var p=0;if(!promo())return 0;C.tiers.forEach(function(t){if(v>=t[0])p=t[1]});return p}
function pk(u){var p=0;(C.pack||[]).forEach(function(t){if(u>=t[0])p=t[1]});return p}
function calc(o){var u=0,base=0;o.items.forEach(function(it){var pr=C.products[it[0]];u+=it[1];base+=pr.p*it[1]});var p=pk(u);return {units:u,base:base,pct:p,price:base*(1-p/100),day:base*(1-p/100)/o.days}}
function link(o){return C.store+'/cart/'+o.items.map(function(it){return C.products[it[0]].v+':'+it[1]}).join(',')+'?attributes[advertorial]='+encodeURIComponent(C.slug)+'&ref=advertorial&discount='+encodeURIComponent(C.code||'CZASNAZMIANE')}
var cur=null;
function paint(){
  qa('.opt').forEach(function(el){var o=C.opts[+el.dataset.i],c=calc(o);
    q('[data-pr]',el).innerHTML='<b>'+zl(c.price)+'</b>'+(c.pct?'<s>'+zl(c.base)+'</s><em>−'+c.pct+'%</em>':'');
    q('[data-pd]',el).textContent=zl(c.day)+' dziennie · '+o.days+' dni';});
  if(cur!==null)pick(cur,true);
  
  qa('[data-tiers]').forEach(function(ul){ul.innerHTML=(C.pack||[]).map(function(t){return '<li>od '+t[0]+'\u00a0słoików <b>−'+t[1]+'%</b></li>'}).join('')});
}
function pick(i,silent){cur=i;var o=C.opts[i],c=calc(o);
  qa('.opt').forEach(function(el){el.setAttribute('aria-checked',+el.dataset.i===i?'true':'false')});
  qa('[data-buy]').forEach(function(a){a.href=link(o)});
  var lab=q('[data-buylabel]');if(lab)lab.textContent='Zamawiam: '+zl(c.price);
  var st=q('[data-stx]');if(st)st.innerHTML='<b>'+o.short+'</b><span>'+zl(c.price)+(c.pct?' · rabat −'+c.pct+'%':'')+'</span>';
}
qa('.opt').forEach(function(el){el.addEventListener('click',function(){pick(+el.dataset.i)});
  el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(+el.dataset.i)}})});
qa('[data-buy]').forEach(function(a){a.addEventListener('click',function(e){
  var o=C.opts[cur],c=calc(o);
  try{(window.dataLayer=window.dataLayer||[]).push({event:'advertorial_cta',advertorial:C.slug,option:o.key,value:Math.round(c.price*100)/100,currency:'PLN'})}catch(_){}
  if(!onStore)return;
  e.preventDefault();a.setAttribute('aria-busy','true');
  fetch('/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({items:o.items.map(function(it){return {id:C.products[it[0]].v,quantity:it[1]}})})})
  .then(function(r){if(!r.ok)throw 0;return fetch('/cart/update.js',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({attributes:{advertorial:C.slug}})})})
  .then(function(){location.href='/cart'})
  .catch(function(){location.href=a.href});
})});
/* ceny na żywo, gdy strona stoi w sklepie */
if(onStore){Promise.all(Object.keys(C.products).map(function(k){var pr=C.products[k];return fetch('/products/'+pr.h+'.js').then(function(r){return r.json()}).then(function(j){j.variants.forEach(function(v){if(v.id===pr.v&&v.available)pr.p=v.price/100})}).catch(function(){})})).then(paint)}
/* checklista */
var ck=qa('.check button'),res=q('.check .res'),cnt=q('.check .cnt');
ck.forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');
  var n=ck.filter(function(x){return x.getAttribute('aria-pressed')==='true'}).length;
  if(cnt)cnt.textContent=n+' / '+ck.length;
  if(res){var m=C.check||{};res.innerHTML=n===0?(m[0]||''):n<3?(m[1]||''):(m[2]||'')}})});
/* postęp, sticky */
var bar=q('.prog'),sticky=q('.sticky'),hero=q('.hero'),offer=q('#oferta');
function sc(){var h=d.documentElement,max=h.scrollHeight-h.clientHeight;if(bar)bar.style.transform='scaleX('+(max>0?h.scrollTop/max:0)+')';
  if(sticky&&hero&&offer){var hb=hero.getBoundingClientRect().bottom,ob=offer.getBoundingClientRect();sticky.classList.toggle('on',hb<0&&!(ob.top<innerHeight&&ob.bottom>0))}}
addEventListener('scroll',sc,{passive:true});addEventListener('resize',sc);
/* licznik do prawdziwego końca promocji + informacja Omnibus */
var NM={"gut-balance":"GUT BALANCE™","pure-butyrate-sodium-butyrate":"PURE BUTYRATE™","nova-cellcare-antiaging":"NOVA CELLCARE™","pure-oxilligence-antioxidant":"PURE OXILLIGENCE™","gluco-ageprotect-metabolic":"GLUCO AGEPROTECT™","vital-omega-pro-omega-klasy-premium":"VITAL OMEGA PRO™","nl-bpc-157-heksadekapeptyd":"NL-BPC-157™"};
var head=q('.offer .head'),cdEl=null;
if(head&&promo()){cdEl=d.createElement('div');cdEl.className='cd';cdEl.setAttribute('aria-label','Do końca promocji');
  cdEl.innerHTML=['dni','godz','min','sek'].map(function(l){return '<span><b data-u="'+l+'">00</b><small>'+l+'</small></span>'}).join('');
  var bmEl=q('.bm',head);(bmEl&&bmEl.nextSibling)?head.insertBefore(cdEl,bmEl.nextSibling):head.appendChild(cdEl);
  var tick=function(){var t=Math.max(0,Date.parse(C.promoEnd)-Date.now()),s=Math.floor(t/1000),v={dni:Math.floor(s/86400),godz:Math.floor(s%86400/3600),min:Math.floor(s%3600/60),sek:s%60};
    Object.keys(v).forEach(function(k){var e=q('[data-u="'+k+'"]',cdEl);if(e)e.textContent=(v[k]<10?'0':'')+v[k]});if(t<=0){cdEl.hidden=true}};
  tick();setInterval(tick,1000)}
var fine=q('.offer .fine');
if(fine&&promo()){var om=d.createElement('p');om.className='fine om';
  om.textContent='Najniższa cena z 30 dni przed obniżką: '+Object.keys(C.products).map(function(k){var pr=C.products[k];return (NM[pr.h]||k)+' '+zl(pr.p)+' za słoik'}).join(', ')+'.';
  fine.parentNode.insertBefore(om,fine.nextSibling)}
/* Black Month: pasek, CTA w hero, baner w treści, link do konfiguratora */
if(promo()){
  var maxP=C.tiers.reduce(function(m,t){return Math.max(m,t[1])},0);
  var BMURL=(C.bmUrl||'https://synthagenlabs.com/pages/black-month')+'?utm_source=advertorial&utm_medium=journal&utm_campaign=black-month&utm_content='+encodeURIComponent(C.slug);
  var left=function(){var t=Math.max(0,Date.parse(C.promoEnd)-Date.now()),dd=Math.floor(t/86400000),hh=Math.floor(t%86400000/3600000);return dd+' dni '+hh+' godz.'};
  var trk=function(where){return function(){try{(window.dataLayer=window.dataLayer||[]).push({event:'advertorial_bm_click',advertorial:C.slug,placement:where})}catch(_){}}};
  var go=function(e){e.preventDefault();var o=q('#oferta');if(o)o.scrollIntoView({behavior:'smooth',block:'start'})};
  /* 1. pasek na samej górze */
  var ad=q('.adbar');
  if(ad){var bmBarEl=d.createElement('div');bmBarEl.className='bmbar g';
    bmBarEl.innerHTML='<div class="in wide"><span class="t"><b>Rabat pakietowy</b><span class="x">Im większy koszyk, tym większy rabat: do −'+maxP+'% · koniec za <em data-bmleft>'+left()+'</em></span><span class="xs">do −'+maxP+'%</span></span><a href="'+BMURL+'" data-bm="topbar"><span class="lg">Zobacz ofertę</span><span class="sm">Oferta</span> →</a></div>';
    ad.parentNode.insertBefore(bmBarEl,ad);q('[data-bm="topbar"]',bmBarEl).addEventListener('click',trk('topbar'));
    setInterval(function(){var e=q('[data-bmleft]');if(e)e.textContent=left()},30000)}
  /* 2. hero: znaczek i dwa przyciski */
  var eb=q('.hero .eyebrow');if(eb){var ch=d.createElement('span');ch.className='chip bmchip';ch.innerHTML='<i></i>Rabat do −'+maxP+'%';eb.insertBefore(ch,eb.firstChild)}
  var hc=q('.hero .hero-copy')||q('.hero .in');
  if(hc){var hb=d.createElement('div');hb.className='bmhero';
    hb.innerHTML='<a class="cta" href="#oferta" data-bm="hero"><span>Zobacz ofertę</span><i aria-hidden="true">↓</i></a><a class="sec" href="'+BMURL+'" data-bm="hero-config">Zbuduj własny zestaw →</a>';
    hc.appendChild(hb);q('[data-bm="hero"]',hb).addEventListener('click',function(e){trk('hero')();go(e)});q('[data-bm="hero-config"]',hb).addEventListener('click',trk('hero-config'))}
  /* 3. baner przed wejściem produktu */
  var rv=q('.reveal');
  if(rv){var bd=d.createElement('div');bd.className='bmband g';
    bd.innerHTML='<div class="in col"><div><span class="mono">Rabat pakietowy</span><p>Im większy koszyk, tym większy rabat: <b>do −'+maxP+'%</b>. Rabat nalicza się sam w koszyku, a dla czytelników dodatkowe <b>−10% z kodem '+(C.code||'CZASNAZMIANE')+'</b> (razem nawet −55%).</p></div><a class="cta" href="#oferta" data-bm="band"><span>Przejdź do oferty</span><i aria-hidden="true">↓</i></a></div>';
    rv.parentNode.insertBefore(bd,rv);q('[data-bm="band"]',bd).addEventListener('click',function(e){trk('band')();go(e)})}
  /* 4. w ofercie: link do konfiguratora */
  var buy=q('.offer .buy');
  if(buy){var cl=d.createElement('a');cl.className='bmlink';cl.href=BMURL;cl.setAttribute('data-bm','offer-config');
    cl.innerHTML='Wolisz złożyć zestaw z różnych produktów? <b>Otwórz konfigurator →</b>';
    var ctaEl=q('.cta',buy);ctaEl&&ctaEl.nextSibling?buy.insertBefore(cl,ctaEl.nextSibling):buy.appendChild(cl);cl.addEventListener('click',trk('offer-config'))}
  /* 5. sticky: znaczek */
  var stx=q('.sticky .in');if(stx){var sp=d.createElement('span');sp.className='bmpill';sp.textContent='BM −'+maxP+'%';stx.insertBefore(sp,stx.firstChild)}
}
var def=0;C.opts.forEach(function(o,i){if(o.def)def=i});paint();pick(def);sc();
})();
