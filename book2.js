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
  else{window.location.href=('https://wa.me');}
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

function fbSendWA(){if(!fbCart.length)return fbToast("السلة فارغة!");var msg="مرحباً، أرغب بطلب المنتجات التالية من كتالوج SPON:\n\n"+fbCart.map(function(it,i){return(i+1)+". موديل ["+it.code+"] "+it.name+" (الكمية: "+it.qty+")";}).join("\n");if(navigator.clipboard)navigator.clipboard.writeText(msg).catch(function(){});var a=document.createElement("a");a.href="https://api.whatsapp.com/send?phone=966920035427"+String.fromCharCode(38)+"text="+encodeURIComponent(msg);a.target="_blank";document.body.appendChild(a);a.click();a.remove();} function fbSetCat(cat){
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
    media='<div data-idx="0" onclick="fbZoom(this.querySelector(\'img\')?this.querySelector(\'img\').src:\'\')" style="width:100%;height:55%;min-height:175px;background:#f8f9fa;border-radius:10px;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative;cursor:zoom-in"><span style="position:absolute;top:8px;left:8px;background:#1e1e2f;color:#fff;padding:3px 9px;border-radius:6px;font-size:12px;font-weight:bold;z-index:2">'+code+'</span><span style="position:absolute;top:8px;right:8px;background:#fff0eb;color:#f05a28;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:bold;z-index:2">'+cat+'</span>'+(imgs[0]?'<img src="'+imgs[0]+'" style="width:100%;height:100%;object-fit:contain;padding:8px">':'📦')+(m?'<button data-c="'+code+'" onclick="event.stopPropagation();fbSlideImg(this,-1,this.getAttribute(\'data-c\'))" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:rgba(30,30,47,.75);color:#fff;border:none;width:38px;height:38px;border-radius:50%;font-size:20px;cursor:pointer;z-index:3">›</button><button data-c="'+code+'" onclick="event.stopPropagation();fbSlideImg(this,1,this.getAttribute(\'data-c\'))" style="position:absolute;left:8px;top:50%;transform:translateY(-50%);background:rgba(30,30,47,.75);color:#fff;border:none;width:38px;height:38px;border-radius:50%;font-size:20px;cursor:pointer;z-index:3">‹</button><span class="fb-img-ind" style="position:absolute;bottom:6px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.65);color:#fff;padding:2px 10px;border-radius:12px;font-size:11px;font-weight:bold">1 / '+imgs.length+'</span>':'')+'</div>';
  }else{
    var cols=imgs.length?imgs.map(function(s){return'<div onclick="event.stopPropagation();fbZoom(\''+s+'\')" style="flex:1;height:100%;background:#fff;border-radius:6px;border:1px solid #eee;display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:zoom-in"><img src="'+s+'" style="width:100%;height:100%;object-fit:contain;padding:3px"></div>';}).join(''):'📦';
    media='<div style="width:100%;height:50%;min-height:110px;background:#f8f9fa;border-radius:8px;display:flex;gap:5px;padding:4px;align-items:center;justify-content:center;overflow:hidden;position:relative"><span style="position:absolute;top:5px;left:5px;background:#1e1e2f;color:#fff;padding:2px 7px;border-radius:5px;font-size:11px;font-weight:bold;z-index:2">'+code+'</span><span style="position:absolute;top:5px;right:5px;background:#fff0eb;color:#f05a28;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:bold;z-index:2">'+cat+'</span>'+cols+'</div>';
  }
  return'<div style="border:1px solid #e5e7eb;border-radius:12px;padding:'+(singleMob?'12px':'8px')+';display:flex;flex-direction:column;justify-content:space-between;background:#fff;flex:1;min-height:0">'+media+'<div style="padding-top:6px;display:flex;flex-direction:column;justify-content:space-between;flex:1"><div><div style="font-size:'+(singleMob?'17px':'14px')+';font-weight:800;color:#2b125a;line-height:1.3;'+(singleMob?'':'white-space:nowrap;overflow:hidden;text-overflow:ellipsis')+'">'+nm+'</div><div style="font-size:'+(singleMob?'13.5px':'12px')+';color:#333;line-height:1.4;margin-top:4px;display:-webkit-box;-webkit-line-clamp:'+(singleMob?'3':'2')+';-webkit-box-orient:vertical;overflow:hidden">'+ds+'</div></div><div style="display:flex;gap:6px;margin-top:8px"><button data-c="'+code+'" onclick="event.stopPropagation();fbAdd(this.getAttribute(\'data-c\'),this)" style="flex:1;background:#f05a28;color:#fff;border:none;padding:'+(singleMob?'11px':'7px')+';border-radius:9px;font-weight:bold;font-size:'+(singleMob?'15px':'13px')+';cursor:pointer">🛒 أضف للسلة</button><button data-c="'+code+'" data-n="'+nm.replace(/"/g,'')+'" onclick="event.stopPropagation();fbShareProd(this.getAttribute(\'data-c\'),this.getAttribute(\'data-n\'))" style="background:#f3f4f6;color:#2b125a;border:1px solid #ddd;padding:0 12px;border-radius:9px;font-weight:bold;cursor:pointer" title="مشاركة">📤</button></div></div></div>';
}

function fbSheetHtml(p1,p2,n,sg,cls){if(!p1)return'';return'<div class="fb-sheet-wrap '+cls+'" style="background:#f3f4f6;color:#1e1e2f;border-radius:14px;box-shadow:0 15px 40px rgba(0,0,0,.5);padding:8px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;width:'+(sg?'98%':'49.5%')+';max-width:580px;height:100%">'+fbItemHtml(p1,sg)+(!sg?(p2?fbItemHtml(p2,false):'<div style="flex:1"></div>'):'')+'<div style="text-align:center;font-size:11px;color:#666;line-height:1">- شريحة '+n+' -</div></div>';}

function fbDraw(dir){
  var bk=document.getElementById('fbBook'),inf=document.getElementById('fbInfo'),prog=document.getElementById('fbProg'),mob=window.innerWidth<=768,st=mob?1:4,cls=dir==='next'?'fb-curl-next':(dir==='prev'?'fb-curl-prev':'');
  var pct=fbItems.length?Math.round((fbIdx/fbItems.length)*100):0;
  if(prog)prog.style.width=pct+'%';
  if(fbIdx===0){
    bk.innerHTML='<div class="fb-sheet-wrap '+cls+'" style="background:linear-gradient(145deg,#3b1f78,#5b2fa8 55%,#f05a28);color:#fff;border-radius:14px;box-shadow:0 15px 40px rgba(0,0,0,.5);padding:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;width:96%;max-width:460px"><img src="logo.webp" onerror="this.style.display=\'none\'" style="height:68px;background:#fff;padding:8px 20px;border-radius:12px;margin-bottom:16px"><h2 style="font-size:26px;margin:0 0 10px">كتالوج منتجات SPON</h2><p style="opacity:.95;font-size:16px">تصفح المنتجات بتجربة الشرائح التفاعلية</p><button onclick="fbGo(1)" style="margin-top:20px;background:#fff;color:#3b1f78;border:none;padding:13px 30px;border-radius:30px;font-weight:bold;font-size:16px;cursor:pointer">ابدأ العرض 🖼️</button></div>';
    inf.textContent='البداية ('+fbItems.length+')';
  }else{
    var s=fbIdx-1;
    if(mob){bk.innerHTML=fbSheetHtml(fbItems[s],null,fbIdx,true,cls);inf.textContent=fbIdx+' / '+fbItems.length+' ▾';}
    else{var sh1=Math.ceil(fbIdx/2);bk.innerHTML=fbSheetHtml(fbItems[s],fbItems[s+1],sh1,false,cls)+(fbItems[s+2]?fbSheetHtml(fbItems[s+2],fbItems[s+3],sh1+1,false,cls):'');inf.textContent=(s+1)+'-'+Math.min(s+st,fbItems.length)+' / '+fbItems.length+' ▾';}
  }
  if(dir)fbPlaySound();
  document.getElementById('fbPrev').disabled=(fbIdx<=0);document.getElementById('fbNext').disabled=(fbIdx+st-1>=fbItems.length&&fbIdx>0);
}

function fbGo(d,fromBack){
  if(fbBusy)return;
  var st=window.innerWidth<=768?1:4;
  if(d>0){
    if(fbIdx===0)fbIdx=1;
    else if(fbIdx+st<=fbItems.length)fbIdx+=st;
    else return;
    if(!fromBack)history.pushState({fb:1},'');
    fbBusy=true;fbDraw('next');setTimeout(function(){fbBusy=false;},350);
  }else{
    if(fbIdx<=1)fbIdx=0;
    else fbIdx=Math.max(1,fbIdx-st);
    fbBusy=true;fbDraw('prev');setTimeout(function(){fbBusy=false;},350);
  }
}

window.addEventListener('popstate',function(){
  var zb=document.getElementById('fbZoomBox');
  if(zb&&zb.style.display==='flex'){zb.style.display='none';history.pushState({fb:1},'');return;}
  var cm=document.getElementById('fbCartModal');
  if(cm&&cm.style.display==='flex'){cm.style.display='none';history.pushState({fb:1},'');return;}
  var md=document.getElementById('fbModal');
  if(md&&md.style.display==='flex'){
    if(fbIdx>0){fbGo(-1,true);history.pushState({fb:1},'');}
    else if(Date.now()-fbExitWarn>2500){fbExitWarn=Date.now();fbToast('اضغط رجوع مرة أخرى للخروج');history.pushState({fb:1},'');}
  }
});

function openFlipbook(){
  fbAllItems=(typeof PRODUCTS!=='undefined')?PRODUCTS.filter(function(p){return!(typeof isStopped==='function'&&isStopped(p))&&(typeof hasImages==='function'?hasImages(p):(p.images&&p.images.length));}):[];
  fbItems=fbAllItems;fbCat='الكل';
  var md=document.getElementById('fbModal');
  if(!md){
    md=document.createElement('div');md.id='fbModal';md.style.cssText='display:flex;position:fixed;inset:0;z-index:999999;background:#1a0f36;flex-direction:column;align-items:center;justify-content:space-between;padding:6px 8px;color:#fff;touch-action:none;overflow:hidden';
    md.innerHTML='<div style="width:100%;max-width:1200px"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><button onclick="document.getElementById(\'fbModal\').style.display=\'none\'" style="background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.3);color:#fff;padding:6px 11px;border-radius:10px;cursor:pointer;font-weight:bold;font-size:13px">✕ إغلاق</button><button id="fbInfo" onclick="fbJump()" style="background:rgba(255,255,255,.1);border:none;color:#fff;padding:5px 12px;border-radius:12px;font-size:13px;font-weight:bold;cursor:pointer"></button><div style="display:flex;gap:6px"><button onclick="fbOpenCart()" style="background:#f05a28;border:none;color:#fff;padding:6px 12px;border-radius:10px;cursor:pointer;font-weight:bold;font-size:13px">🛒 السلة (<span id="fbCartCnt">0</span>)</button><button onclick="fbSound=!fbSound;this.textContent=fbSound?\'🔊\':\'🔇\'" style="background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.3);color:#fff;padding:6px 10px;border-radius:10px;cursor:pointer;font-weight:bold">🔊</button></div></div><div id="fbCatsBar" class="fb-cats" style="display:flex;gap:6px;overflow-x:auto;padding:7px 2px 3px"></div><div style="width:100%;height:3px;background:rgba(255,255,255,.15);border-radius:2px;overflow:hidden"><div id="fbProg" style="width:0%;height:100%;background:#f05a28;transition:width .3s"></div></div></div><div id="fbStage" style="width:100%;max-width:1200px;height:78vh;display:flex;align-items:center;justify-content:center;perspective:2000px"><div id="fbBook" style="width:100%;height:100%;display:flex;justify-content:center;gap:10px"></div></div><div style="display:flex;align-items:center;gap:16px"><button id="fbPrev" onclick="fbGo(-1)" style="background:#f05a28;color:#fff;border:none;width:42px;height:42px;border-radius:50%;font-size:20px;cursor:pointer">›</button><span id="fbHint" style="font-size:12.5px">اسحب لطيّ وتقليب الصفحة 📖</span><button id="fbNext" onclick="fbGo(1)" style="background:#f05a28;color:#fff;border:none;width:42px;height:42px;border-radius:50%;font-size:20px;cursor:pointer">‹</button></div>';
    document.body.appendChild(md);
    var stg=document.getElementById('fbStage');
    stg.addEventListener('touchstart',function(e){fbTx=e.changedTouches[0].clientX;fbTy=e.changedTouches[0].clientY;},{passive:true});
    stg.addEventListener('touchmove',function(e){e.preventDefault();},{passive:false});
    stg.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-fbTx,dy=e.changedTouches[0].clientY-fbTy;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){dx<0?fbGo(1):fbGo(-1);}},{passive:true});
  }else{md.style.display='flex';}
  fbRenderCats();
  fbUpdateBadge();
  history.pushState({fb:1},'');
  fbIdx=0;fbDraw('');
}


