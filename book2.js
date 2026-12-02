var fbSound=true,fbIdx=0,fbItems=[],fbTx=0,fbTy=0,fbImgCache={},fbBusy=false,fbCart=JSON.parse(localStorage.getItem('spon_fb_cart')||'[]');
(function(){
  if(document.getElementById('fbCurlStyle'))return;
  var st=document.createElement('style');st.id='fbCurlStyle';
  st.textContent='@keyframes fbCurlNext{0%{transform:perspective(1800px) rotateY(-95deg) skewY(6deg);opacity:.2}45%{transform:perspective(1800px) rotateY(-35deg) skewY(3deg) scale(.97);box-shadow:-30px 20px 55px rgba(0,0,0,.7);opacity:1}100%{transform:perspective(1800px) rotateY(0deg) skewY(0deg) scale(1);opacity:1}}@keyframes fbCurlPrev{0%{transform:perspective(1800px) rotateY(95deg) skewY(-6deg);opacity:.2}45%{transform:perspective(1800px) rotateY(35deg) skewY(-3deg) scale(.97);box-shadow:30px 20px 55px rgba(0,0,0,.7);opacity:1}100%{transform:perspective(1800px) rotateY(0deg) skewY(0deg) scale(1);opacity:1}}@keyframes fbCrease{0%{opacity:0;background-position:0 50%}35%{opacity:.55;background-position:65% 50%}100%{opacity:0;background-position:100% 50%}}.fb-sheet-wrap{position:relative;overflow:hidden;will-change:transform}.fb-curl-next{transform-origin:right center;animation:fbCurlNext .6s cubic-bezier(.22,1,.36,1) forwards}.fb-curl-prev{transform-origin:left center;animation:fbCurlPrev .6s cubic-bezier(.22,1,.36,1) forwards}.fb-curl-next::after,.fb-curl-prev::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:20;background:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.28) 45%,rgba(255,255,255,.45) 52%,rgba(0,0,0,.18) 62%,transparent 100%);background-size:200% 100%;animation:fbCrease .6s ease-out forwards}';
  document.head.appendChild(st);
})();
function fbPlaySound(){if(!fbSound)return;try{var c=new(window.AudioContext||window.webkitAudioContext)(),l=c.sampleRate*.22,b=c.createBuffer(1,l,c.sampleRate),d=b.getChannelData(0);for(var i=0;i<l;i++)d[i]=(Math.random()*2-1)*Math.sin(i/l*Math.PI)*.35;var src=c.createBufferSource();src.buffer=b;var f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1050;src.connect(f);f.connect(c.destination);src.start();}catch(e){}}
function fbGetSortedImgs(p){if(!p||!p.images||!p.images.length)return[];return p.images.slice().sort(function(a,b){return String(a).split('/').pop().localeCompare(String(b).split('/').pop(),undefined,{numeric:true});}).slice(0,3);}
function fbSlideImg(btn,dir,code){var imgs=fbImgCache[code]||[];if(imgs.length<=1)return;var box=btn.parentElement,cur=(parseInt(box.getAttribute('data-idx')||'0',10)+dir+imgs.length)%imgs.length;box.setAttribute('data-idx',cur);var imgEl=box.querySelector('img'),indEl=box.querySelector('.fb-img-ind');if(imgEl)imgEl.src=imgs[cur];if(indEl)indEl.textContent=(cur+1)+' / '+imgs.length;}
function fbUpdateBadge(){var tot=fbCart.reduce(function(s,x){return s+x.qty;},0);var el=document.getElementById('fbCartCnt');if(el)el.textContent=tot;localStorage.setItem('spon_fb_cart',JSON.stringify(fbCart));}
function fbAdd(c,b){
  if(typeof addToCart==='function'){try{addToCart(c);}catch(e){}}
  var p=fbItems.find(function(x){return String(x.model||x.code||x.c||'')===c;});
  var nm=p?(p.name_ar||p.ar||p.name_en||p.en||c):c;
  var ex=fbCart.find(function(x){return x.code===c;});
  if(ex)ex.qty++;else fbCart.push({code:c,name:nm,qty:1});
  fbUpdateBadge();
  var o=b.textContent;b.textContent='✅ تمت الإضافة';setTimeout(function(){b.textContent=o;},900);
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
  if(!fbCart.length)return alert('السلة فارغة!');
  var waNum=(typeof WHATSAPP_NUMBER!=='undefined'&&WHATSAPP_NUMBER)?String(WHATSAPP_NUMBER).replace(/[^0-9]/g,''):'';
  var msg='مرحباً، أرغب بطلب المنتجات التالية من كتالوج SPON:\n\n'+fbCart.map(function(it,i){return(i+1)+'. موديل ['+it.code+'] '+it.name+' (الكمية: '+it.qty+')';}).join('\n');
  window.open('https://wa.me');
}
function fbItemHtml(p,singleMob){
  if(!p)return'';
  var code=String(p.model||p.code||p.c||''),nm=p.name_ar||p.ar||p.name_en||p.en||code,ds=p.desc_ar||p.da||p.desc_en||p.de||'',cat=p.category||(p.t&&p.t[0])||'SPON',imgs=fbGetSortedImgs(p);fbImgCache[code]=imgs;
  var media='';
  if(singleMob){
    var m=imgs.length>1;
    media='<div data-idx="0" style="width:100%;height:56%;min-height:185px;background:#f8f9fa;border-radius:10px;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative"><span style="position:absolute;top:8px;left:8px;background:#1e1e2f;color:#fff;padding:3px 9px;border-radius:6px;font-size:12px;font-weight:bold;z-index:2">'+code+'</span><span style="position:absolute;top:8px;right:8px;background:#fff0eb;color:#f05a28;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:bold;z-index:2">'+cat+'</span>'+(imgs[0]?'<img src="'+imgs[0]+'" style="width:100%;height:100%;object-fit:contain;padding:8px;pointer-events:none">':'📦')+(m?'<button data-c="'+code+'" onclick="event.stopPropagation();fbSlideImg(this,-1,this.getAttribute(\'data-c\'))" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:rgba(30,30,47,.75);color:#fff;border:none;width:38px;height:38px;border-radius:50%;font-size:20px;cursor:pointer;z-index:3">›</button><button data-c="'+code+'" onclick="event.stopPropagation();fbSlideImg(this,1,this.getAttribute(\'data-c\'))" style="position:absolute;left:8px;top:50%;transform:translateY(-50%);background:rgba(30,30,47,.75);color:#fff;border:none;width:38px;height:38px;border-radius:50%;font-size:20px;cursor:pointer;z-index:3">‹</button><span class="fb-img-ind" style="position:absolute;bottom:6px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.65);color:#fff;padding:2px 10px;border-radius:12px;font-size:11px;font-weight:bold">1 / '+imgs.length+'</span>':'')+'</div>';
  }else{
    var cols=imgs.length?imgs.map(function(s){return'<div style="flex:1;height:100%;background:#fff;border-radius:6px;border:1px solid #eee;display:flex;align-items:center;justify-content:center;overflow:hidden"><img src="'+s+'" style="width:100%;height:100%;object-fit:contain;padding:3px;pointer-events:none"></div>';}).join(''):'📦';
    media='<div style="width:100%;height:52%;min-height:115px;background:#f8f9fa;border-radius:8px;display:flex;gap:5px;padding:4px;align-items:center;justify-content:center;overflow:hidden;position:relative"><span style="position:absolute;top:5px;left:5px;background:#1e1e2f;color:#fff;padding:2px 7px;border-radius:5px;font-size:11px;font-weight:bold;z-index:2">'+code+'</span><span style="position:absolute;top:5px;right:5px;background:#fff0eb;color:#f05a28;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:bold;z-index:2">'+cat+'</span>'+cols+'</div>';
  }
