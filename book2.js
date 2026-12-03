var fbSound=true,fbIdx=0,fbAllItems=[],fbItems=[],fbCat='الكل',fbTx=0,fbTy=0,fbImgCache={},fbBusy=false,fbExitWarn=0,fbCart=JSON.parse(localStorage.getItem('spon_fb_cart')||'[]'),fbWa='966920035427';

(function(){
  if(document.getElementById('fbProStyle'))return;
  var st=document.createElement('style');st.id='fbProStyle';
  st.textContent=`
    @keyframes fbCurlNext{0%{transform:perspective(1800px) rotateY(-95deg) skewY(6deg);opacity:.2}45%{transform:perspective(1800px) rotateY(-35deg) skewY(3deg) scale(.97);box-shadow:-30px 20px 55px rgba(0,0,0,.7);opacity:1}100%{transform:perspective(1800px) rotateY(0deg) skewY(0deg) scale(1);opacity:1}}
    @keyframes fbCurlPrev{0%{transform:perspective(1800px) rotateY(95deg) skewY(-6deg);opacity:.2}45%{transform:perspective(1800px) rotateY(35deg) skewY(-3deg) scale(.97);box-shadow:30px 20px 55px rgba(0,0,0,.7);opacity:1}100%{transform:perspective(1800px) rotateY(0deg) skewY(0deg) scale(1);opacity:1}}
    @keyframes fbCrease{0%{opacity:0;background-position:0 50%}35%{opacity:.55;background-position:65% 50%}100%{opacity:0;background-position:100% 50%}}
    .fb-sheet-wrap{position:relative;overflow:hidden;will-change:transform}
    .fb-curl-next{transform-origin:right center;animation:fbCurlNext .6s cubic-bezier(.22,1,.36,1) forwards}
    .fb-curl-prev{transform-origin:left center;animation:fbCurlPrev .6s cubic-bezier(.22,1,.36,1) forwards}
    .fb-curl-next::after,.fb-curl-prev::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:20;background:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.28) 45%,rgba(255,255,255,.45) 52%,rgba(0,0,0,.18) 62%,transparent 100%);background-size:200% 100%;animation:fbCrease .6s ease-out forwards}
    .fb-cats::-webkit-scrollbar{display:none}
    .fb-cat-pill{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.2);padding:5px 13px;border-radius:20px;font-size:12px;font-weight:bold;white-space:nowrap;cursor:pointer;transition:.2s}
    .fb-cat-pill.active{background:#f05a28;border-color:#f05a28;box-shadow:0 2px 10px rgba(240,90,40,.45)}
    #fbToast{position:fixed;bottom:70px;left:50%;transform:translateX(-50%);background:rgba(20,12,42,.95);color:#fff;border:1px solid rgba(255,255,255,.25);padding:10px 20px;border-radius:30px;font-size:13px;font-weight:bold;z-index:1000005;opacity:0;pointer-events:none;transition:opacity .25s}
    #fbToast.show{opacity:1}
  `;
  document.head.appendChild(st);
})();

function fbToast(msg){
  var t=document.getElementById('fbToast');
  if(!t){t=document.createElement('div');t.id='fbToast';document.body.appendChild(t);}
  t.textContent=msg;t.classList.add('show');
  clearTimeout(t._tm);t._tm=setTimeout(function(){t.classList.remove('show');},2200);
}

function fbPlaySound(){if(!fbSound)return;try{var c=new(window.AudioContext||window.webkitAudioContext)(),l=c.sampleRate*.22,b=c.createBuffer(1,l,c.sampleRate),d=b.getChannelData(0);for(var i=0;i<l;i++)d[i]=(Math.random()*2-1)*Math.sin(i/l*Math.PI)*.35;var src=c.createBufferSource();src.buffer=b;var f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1050;src.connect(f);f.connect(c.destination);src.start();}catch(e){}}

function fbGetSortedImgs(p){if(!p||!p.images||!p.images.length)return[];return p.images.slice().sort(function(a,b){return String(a).split('/').pop().localeCompare(String(b).split('/').pop(),undefined,{numeric:true});}).slice(0,3);}

function fbSlideImg(btn,dir,code){var imgs=fbImgCache[code]||[];if(imgs.length<=1)return;var box=btn.parentElement,cur=(parseInt(box.getAttribute('data-idx')||'0',10)+dir+imgs.length)%imgs.length;box.setAttribute('data-idx',cur);var imgEl=box.querySelector('img'),indEl=box.querySelector('.fb-img-ind');if(imgEl)imgEl.src=imgs[cur];if(indEl)indEl.textContent=(cur+1)+' / '+imgs.length;}

function fbZoom(src){
  if(!src)return;
  var z=document.getElementById('fbZoomBox');
  if(!z){z=document.createElement('div');z.id='fbZoomBox';z.style.cssText='display:flex;position:fixed;inset:0;z-index:1000002;background:rgba(0,0,0,.9);align-items:center;justify-content:center;padding:16px';z.onclick=function(){z.style.display='none';};z.innerHTML='<img style="max-width:96%;max-height:90vh;object-fit:contain;border-radius:12px;background:#fff;padding:8px">';document.body.appendChild(z);}
  else{z.style.display='flex';}
  z.querySelector('img').src=src;
}

function fbShareProd(code,nm){
  var txt='شاهد هذا المنتج من كتالوج SPON:\nموديل ['+code+'] '+nm+'\n'+location.origin+location.pathname;
  if(navigator.share){navigator.share({title:nm,text:txt}).catch(function(){});}
  else{window.open('https://wa.me');}
}

function fbUpdateBadge(){var tot=fbCart.reduce(function(s,x){return s+x.qty;},0);var el=document.getElementById('fbCartCnt');if(el)el.textContent=tot;localStorage.setItem('spon_fb_cart',JSON.stringify(fbCart));}

function fbAdd(c,b){
  if(typeof addToCart==='function'){try{addToCart(c);}catch(e){}}
  var p=fbAllItems.find(function(x){return String(x.model||x.code||x.c||'')===c;});
  var nm=p?(p.name_ar||p.ar||p.name_en||p.en||c):c;
  var ex=fbCart.find(function(x){return x.code===c;});
  if(ex)ex.qty++;else fbCart.push({code:c,name:nm,qty:1});
  fbUpdateBadge();
  fbToast('✅ تمت إضافة ['+c+'] للسلة');
  var o=b.textContent;b.textContent='✅ في السلة';setTimeout(function(){b.textContent=o;},900);
}

function fbOpenCart(){
  var cm=document.getElementById('fbCartModal');
  if(!cm){
    cm=document.createElement('div');cm.id='fbCartModal';cm.style.cssText='display:flex;position:fixed;inset:0;z-index:1000000;background:rgba(0,0,0,.78);align-items:center;justify-content:center;padding:16px;color:#1e1e2f';
    cm.innerHTML='<div style="background:#fff;width:100%;max-width:440px;border-radius:16px;padding:18px;max-height:82vh;display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0;color:#2b125a">🛒 سلة الطلبات</h3><button onclick="document.getElementById(\'fbCartModal\').style.display=\'none\'" style="border:none;background:#eee;padding:6px 12px;border-radius:8px;cursor:pointer;font-weight:bold">✕</button></div><div id="fbCartList" style="overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:8px"></div><div style="display:flex;gap:8px"><button onclick="fbSendWA()" style="flex:1;background:#25D366;color:#fff;border:none;padding:12px;border-radius:10px;font-weight:bold;font-size:15px;cursor:pointer">📲 إرسال الطلب عبر واتساب</button><button onclick="if(confirm(\'تفريغ السلة؟\')){fbCart=[];fbUpdateBadge();fbOpenCart();}" style="background:#fee2e2;color:#dc2626;border:none;padding:12px;border-radius:10px;font-weight:bold;cursor:pointer">🗑️</button></div></div>';
    document.body.appendChild(cm);
  }else{cm.style.display='flex';}
  var lst=document.getElementById('fbCartList');
  if(!fbCart.length){lst.innerHTML='<p style="text-align:center;color:#777;padding:24px">السلة فارغة حالياً — أضف منتجات من الشرائح أولاً</p>';return;}
  lst.innerHTML=fbCart.map(function(it,i){return'<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #eee;padding-bottom:8px;font-size:14px"><div style="flex:1;padding-left:8px"><strong style="color:#f05a28">'+it.code+'</strong> - '+it.name+'</div><div style="display:flex;align-items:center;gap:6px"><button onclick="fbChgQty('+i+',-1)" style="width:28px;height:28px;border:1px solid #ddd;background:#f9fafb;border-radius:6px;font-weight:bold;cursor:pointer">-</button><span style="font-weight:bold;min-width:18px;text-align:center">'+it.qty+'</span><button onclick="fbChgQty('+i+',1)" style="width:28px;height:28px;border:1px solid #ddd;background:#f9fafb;border-radius:6px;font-weight:bold;cursor:pointer">+</button></div></div>';}).join('');
}

function fbChgQty(i,d){fbCart[i].qty+=d;if(fbCart[i].qty<=0)fbCart.splice(i,1);fbUpdateBadge();fbOpenCart();}

function fbSendWA(){
  if(!fbCart.length)return fbToast('السلة فارغة!');
  var num=(typeof WHATSAPP_NUMBER!=='undefined'&&WHATSAPP_NUMBER)?String(WHATSAPP_NUMBER).replace(/[^0-9]/g,''):fbWa;
  var msg='مرحباً، أرغب بطلب المنتجات التالية من كتالوج SPON:\n\n'+fbCart.map(function(it,i){return(i+1)+'. موديل ['+it.code+'] '+it.name+' (الكمية: '+it.qty+')';}).join('\n');
  window.open('https://wa.me');
}

function fbSetCat(cat){
  fbCat=cat;
  fbItems=(cat==='الكل')?fbAllItems:fbAllItems.filter(function(p){return(p.category||(p.t&&p.t[0])||'SPON')===cat;});
  fbIdx=fbItems.length?1:0;
  fbRenderCats();
  fbDraw('next');
}

function fbRenderCats(){
  var bar=document.getElementById('fbCatsBar');
  if(!bar)return;
  var cats=['الكل'];
  fbAllItems.forEach(function(p){var c=p.category||(p.t&&p.t[0])||'SPON';if(cats.indexOf(c)===-1)cats.push(c);});
  bar.innerHTML=cats.map(function(c){return'<button class="fb-cat-pill '+(fbCat===c?'active':'')+'" onclick="fbSetCat(\''+c.replace(/'/g,"\\'")+'\')">'+c+'</button>';}).join('');
}

function fbJump(){
  var n=prompt('اكتب رقم المنتج للانتقال إليه (من 1 إلى '+fbItems.length+'):');
  var num=parseInt(n,10);
  if(num>=1&&num<=fbItems.length){fbIdx=num;fbDraw('next');}
}

function fbItemHtml(p,singleMob){
  if(!p)return'';
  var code=String(p.model||p.code||p.c||''),nm=p.name_ar||p.ar||p.name_en||p.en||code,ds=p.desc_ar||p.da||p.desc_en||p.de||'',cat=p.category||(p.t&&p.t[0])||'SPON',imgs=fbGetSortedImgs(p);fbImgCache[code]=imgs;
  var media='';
  if(singleMob){
    var m=imgs.length>1;
