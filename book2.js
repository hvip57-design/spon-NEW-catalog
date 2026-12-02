var fbSound = true, fbIdx = 0, fbItems = [], fbTx = 0, fbTy = 0, fbImgCache = {}, fbBusy = false;

(function(){
  var old = document.getElementById('fbCurlStyle');
  if(old) old.remove();
  var st = document.createElement('style');
  st.id = 'fbCurlStyle';
  st.textContent = `
    @keyframes fbCurlNext {
      0% { transform: perspective(1600px) rotateY(0deg) skewY(0deg) translateX(0); box-shadow: 0 15px 40px rgba(0,0,0,.5); }
      35% { transform: perspective(1600px) rotateY(-48deg) skewY(5deg) translateX(18px) scale(.95); box-shadow: -35px 25px 60px rgba(0,0,0,.75); }
      70% { transform: perspective(1600px) rotateY(-12deg) skewY(1.5deg) translateX(4px) scale(.99); }
      100% { transform: perspective(1600px) rotateY(0deg) skewY(0deg) translateX(0) scale(1); box-shadow: 0 15px 40px rgba(0,0,0,.5); }
    }
    @keyframes fbCurlPrev {
      0% { transform: perspective(1600px) rotateY(0deg) skewY(0deg) translateX(0); box-shadow: 0 15px 40px rgba(0,0,0,.5); }
      35% { transform: perspective(1600px) rotateY(48deg) skewY(-5deg) translateX(-18px) scale(.95); box-shadow: 35px 25px 60px rgba(0,0,0,.75); }
      70% { transform: perspective(1600px) rotateY(12deg) skewY(-1.5deg) translateX(-4px) scale(.99); }
      100% { transform: perspective(1600px) rotateY(0deg) skewY(0deg) translateX(0) scale(1); box-shadow: 0 15px 40px rgba(0,0,0,.5); }
    }
    @keyframes fbCreaseMove {
      0% { opacity: 0; background-position: 0% 50%; }
      35% { opacity: 0.55; background-position: 65% 50%; }
      100% { opacity: 0; background-position: 100% 50%; }
    }
    .fb-sheet-wrap { position: relative; overflow: hidden; will-change: transform; }
    .fb-curl-next { transform-origin: right center; animation: fbCurlNext 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    .fb-curl-prev { transform-origin: left center; animation: fbCurlPrev 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    .fb-curl-next::after, .fb-curl-prev::after {
      content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 20;
      background: linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.28) 45%, rgba(255,255,255,0.45) 52%, rgba(0,0,0,0.18) 62%, rgba(0,0,0,0) 100%);
      background-size: 200% 100%;
      animation: fbCreaseMove 0.65s ease-out forwards;
    }
  `;
  document.head.appendChild(st);
})();

function fbPlaySound(){
  if(!fbSound) return;
  try {
    var c = new (window.AudioContext || window.webkitAudioContext)();
    var l = c.sampleRate * 0.24, b = c.createBuffer(1, l, c.sampleRate), d = b.getChannelData(0);
    for(var i=0; i<l; i++) d[i] = (Math.random()*2-1) * Math.sin(i/l*Math.PI) * 0.35;
    var src = c.createBufferSource(); src.buffer = b;
    var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1050;
    src.connect(f); f.connect(c.destination); src.start();
  } catch(e){}
}

function fbGetSortedImgs(p){
  if(!p || !p.images || !p.images.length) return [];
  var arr = p.images.slice().sort(function(a, b){
    var na = String(a).split('/').pop(), nb = String(b).split('/').pop();
    return na.localeCompare(nb, undefined, {numeric: true});
  });
  return arr.slice(0, 3);
}

function fbSlideImg(btn, dir, code){
  var imgs = fbImgCache[code] || [];
  if(imgs.length <= 1) return;
  var box = btn.parentElement;
  var imgEl = box.querySelector('img');
  var indEl = box.querySelector('.fb-img-ind');
  var cur = parseInt(box.getAttribute('data-idx') || '0', 10);
  cur = (cur + dir + imgs.length) % imgs.length;
  box.setAttribute('data-idx', cur);
  if(imgEl) imgEl.src = imgs[cur];
  if(indEl) indEl.textContent = (cur + 1) + ' / ' + imgs.length;
}

function fbItemHtml(p, singleMob){
  if(!p) return '';
  var code = String(p.model || p.code || p.c || '');
  var nm = p.name_ar || p.ar || p.name_en || p.en || code;
  var ds = p.desc_ar || p.da || p.desc_en || p.de || '';
  var cat = p.category || (p.t && p.t[0]) || 'SPON';
  var imgs = fbGetSortedImgs(p);
  fbImgCache[code] = imgs;

  var mediaHtml = '';
  if(singleMob){
    var hasMulti = imgs.length > 1;
    mediaHtml = '<div data-idx="0" style="width:100%;height:56%;min-height:185px;background:#f8f9fa;border-radius:10px;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative">' +
      '<span style="position:absolute;top:8px;left:8px;background:#1e1e2f;color:#fff;padding:3px 9px;border-radius:6px;font-size:12px;font-weight:bold;z-index:2">'+code+'</span>' +
      '<span style="position:absolute;top:8px;right:8px;background:#fff0eb;color:#f05a28;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:bold;z-index:2">'+cat+'</span>' +
      (imgs[0] ? '<img src="'+imgs[0]+'" style="width:100%;height:100%;object-fit:contain;padding:8px;pointer-events:none">' : '📦') +
      (hasMulti ? '<button data-c="'+code+'" onclick="event.stopPropagation();fbSlideImg(this,-1,this.getAttribute(\'data-c\'))" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:rgba(30,30,47,0.75);color:#fff;border:none;width:38px;height:38px;border-radius:50%;font-size:20px;cursor:pointer;z-index:3">›</button>' : '') +
      (hasMulti ? '<button data-c="'+code+'" onclick="event.stopPropagation();fbSlideImg(this,1,this.getAttribute(\'data-c\'))" style="position:absolute;left:8px;top:50%;transform:translateY(-50%);background:rgba(30,30,47,0.75);color:#fff;border:none;width:38px;height:38px;border-radius:50%;font-size:20px;cursor:pointer;z-index:3">‹</button>' : '') +
      (hasMulti ? '<span class="fb-img-ind" style="position:absolute;bottom:6px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.65);color:#fff;padding:2px 10px;border-radius:12px;font-size:11px;font-weight:bold">1 / '+imgs.length+'</span>' : '') +
    '</div>';
  } else {
    var cols = imgs.length ? imgs.map(function(src){
      return '<div style="flex:1;height:100%;background:#fff;border-radius:6px;border:1px solid #eee;display:flex;align-items:center;justify-content:center;overflow:hidden">' +
        '<img src="'+src+'" style="width:100%;height:100%;object-fit:contain;padding:3px;pointer-events:none">' +
      '</div>';
    }).join('') : '📦';
    mediaHtml = '<div style="width:100%;height:52%;min-height:115px;background:#f8f9fa;border-radius:8px;display:flex;gap:5px;padding:4px;align-items:center;justify-content:center;overflow:hidden;position:relative">' +
      '<span style="position:absolute;top:5px;left:5px;background:#1e1e2f;color:#fff;padding:2px 7px;border-radius:5px;font-size:11px;font-weight:bold;z-index:2">'+code+'</span>' +
      '<span style="position:absolute;top:5px;right:5px;background:#fff0eb;color:#f05a28;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:bold;z-index:2">'+cat+'</span>' +
      cols +
    '</div>';
  }

  return '<div style="border:1px solid #e5e7eb;border-radius:12px;padding:'+(singleMob?'14px':'8px')+';display:flex;flex-direction:column;justify-content:space-between;background:#fff;flex:1;min-height:0">' +
    mediaHtml +
    '<div style="padding-top:8px;display:flex;flex-direction:column;justify-content:space-between;flex:1">' +
      '<div>' +
        '<div style="font-size:'+(singleMob?'18px':'14.5px')+';font-weight:800;color:#2b125a;line-height:1.3;'+(singleMob?'':'white-space:nowrap;overflow:hidden;text-overflow:ellipsis')+'">'+nm+'</div>' +
        '<div style="font-size:'+(singleMob?'14px':'12.5px')+';color:#333;line-height:1.45;margin-top:5px;display:-webkit-box;-webkit-line-clamp:'+(singleMob?'4':'2')+';-webkit-box-orient:vertical;overflow:hidden">'+ds+'</div>' +
      '</div>' +
      '<button data-c="'+code+'" onclick="event.stopPropagation();fbAdd(this.getAttribute(\'data-c\'),this)" style="margin-top:8px;width:100%;background:#f05a28;color:#fff;border:none;padding:'+(singleMob?'12px':'7px')+';border-radius:9px;font-weight:bold;font-size:'+(singleMob?'16px':'13.5px')+';cursor:pointer">🛒 أضف للسلة</button>' +
    '</div>' +
  '</div>';
}

function fbSheetHtml(pTop, pBot, sheetNum, single, curlCls){
  if(!pTop) return '';
  return '<div class="fb-sheet-wrap '+curlCls+'" style="background:#f3f4f6;color:#1e1e2f;border-radius:14px;box-shadow:0 15px 40px rgba(0,0,0,.5);padding:8px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;width:'+(single?'98%':'49.5%')+';max-width:580px;height:100%">' +
    fbItemHtml(pTop, single) +
    (!single ? (pBot ? fbItemHtml(pBot, false) : '<div style="flex:1"></div>') : '') +
    '<div style="text-align:center;font-size:11px;color:#666;line-height:1">- شريحة '+sheetNum+' -</div>' +
  '</div>';
}

function fbAdd(code, btn){
  if(typeof addToCart === 'function') addToCart(code);
  else {
    document.querySelectorAll('button').forEach(function(b){
      if(b.getAttribute('onclick') && b.getAttribute('onclick').indexOf(code) > -1) b.click();
    });
  }
  var old = btn.textContent; btn.textContent = '✅ تمت الإضافة';
  setTimeout(function(){ btn.textContent = old; }, 900);
}

function fbDraw(dir){
  var bk = document.getElementById('fbBook');
  var inf = document.getElementById('fbInfo');
  var hint = document.getElementById('fbHint');
  var mob = window.innerWidth <= 768;
  var step = mob ? 1 : 4;
  var curlCls = dir === 'next' ? 'fb-curl-next' : (dir === 'prev' ? 'fb-curl-prev' : '');
  if(hint) hint.textContent = 'اسحب يميناً أو يساراً لطيّ وتقليب الصفحة 📖';
  if(fbIdx === 0){
    bk.innerHTML = '<div class="fb-sheet-wrap '+curlCls+'" style="background:linear-gradient(145deg,#3b1f78,#5b2fa8 55%,#f05a28);color:#fff;border-radius:14px;box-shadow:0 15px 40px rgba(0,0,0,.5);padding:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;width:96%;max-width:460px">' +
      '<img src="logo.webp" onerror="this.style.display=\'none\'" style="height:68px;background:#fff;padding:8px 20px;border-radius:12px;margin-bottom:16px">' +
      '<h2 style="font-size:26px;margin:0 0 10px">كتالوج منتجات SPON</h2>' +      '<p style="opacity:.95;font-size:16px">تصفح المنتجات بتجربة الشرائح التفاعلية</p>' +
      '<button onclick="fbGo(1)" style="margin-top:20px;background:#fff;color:#3b1f78;border:none;padding:13px 30px;border-radius:30px;font-weight:bold;font-size:16px;cursor:pointer">ابدأ العرض 🖼️</button>' +
    '</div>';
    inf.textContent = 'البداية (' + fbItems.length + ' منتج)';
  } else {
    var start = fbIdx - 1;
    if(mob){
      bk.innerHTML = fbSheetHtml(fbItems[start], null, fbIdx, true, curlCls);
      inf.textContent = 'منتج ' + idx + ' من ' + fbItems.length;
    } else {
      var sheet1 = Math.ceil(fbIdx / 2);
      bk.innerHTML = fbSheetHtml(fbItems[start], fbItems[start+1], sheet1, false, curlCls) +
                     (fbItems[start+2] ? fbSheetHtml(fbItems[start+2], fbItems[start+3], sheet1 + 1, false, curlCls) : '');
      var endNum = Math.min(start + step, fbItems.length);
      inf.textContent = 'المنتجات ' + (start+1) + ' - ' + endNum + ' من ' + fbItems.length;
    }
  }
  if(dir) fbPlaySound();
  document.getElementById('fbPrev').disabled = (fbIdx <= 0);
  document.getElementById('fbNext').disabled = (fbIdx + step - 1 >= fbItems.length && fbIdx > 0);
}

function fbGo(d){
  if(fbBusy) return;
  var st = window.innerWidth <= 768 ? 1 : 4;
  if(d > 0){
    if(fbIdx === 0) fbIdx = 1;
    else if(fbIdx + st <= fbItems.length) fbIdx += st;
    else return;
    fbBusy = true;
    fbDraw('next');
    setTimeout(function(){ fbBusy = false; }, 350);
  } else {
    if(fbIdx <= 1) fbIdx = 0;
    else fbIdx = Math.max(1, fbIdx - st);
    fbBusy = true;
    fbDraw('prev');
    setTimeout(function(){ fbBusy = false; }, 350);
  }
}

function openFlipbook(){
  fbItems = (typeof PRODUCTS !== 'undefined') ? PRODUCTS.filter(function(p){ return !(typeof isStopped==='function'&&isStopped(p)) && (typeof hasImages==='function'?hasImages(p):(p.images&&p.images.length)); }) : [];
  var md = document.getElementById('fbModal');
  if(!md){
    md = document.createElement('div');
    md.id = 'fbModal';
    md.style.cssText = 'display:flex;position:fixed;inset:0;z-index:999999;background:#1a0f36;flex-direction:column;align-items:center;justify-content:space-between;padding:8px;color:#fff;touch-action:none;overflow:hidden';
    md.innerHTML = '<div style="width:100%;max-width:1200px;display:flex;justify-content:space-between;align-items:center">' +
      '<button onclick="document.getElementById(\'fbModal\').style.display=\'none\'" style="background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.3);color:#fff;padding:7px 14px;border-radius:10px;cursor:pointer;font-weight:bold">✕ إغلاق</button>' +
      '<span id="fbInfo" style="font-size:15px;font-weight:bold"></span>' +
      '<button onclick="fbSound=!fbSound;this.textContent=fbSound?\'🔊 الصوت: يعمل\':\'🔇 الصوت: صامت\'" style="background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.3);color:#fff;padding:7px 14px;border-radius:10px;cursor:pointer;font-weight:bold">🔊 الصوت: يعمل</button>' +
    '</div>' +
    '<div id="fbStage" style="width:100%;max-width:1200px;height:83vh;display:flex;align-items:center;justify-content:center;perspective:2000px"><div id="fbBook" style="width:100%;height:100%;display:flex;justify-content:center;gap:10px"></div></div>' +
    '<div style="display:flex;align-items:center;gap:16px">' +
      '<button id="fbPrev" onclick="fbGo(-1)" style="background:#f05a28;color:#fff;border:none;width:42px;height:42px;border-radius:50%;font-size:20px;cursor:pointer">›</button>' +
      '<span id="fbHint" style="font-size:13px">اسحب يميناً أو يساراً لطيّ وتقليب الصفحة 📖</span>' +
      '<button id="fbNext" onclick="fbGo(1)" style="background:#f05a28;color:#fff;border:none;width:42px;height:42px;border-radius:50%;font-size:20px;cursor:pointer">‹</button>' +
    '</div>';
    document.body.appendChild(md);
    var stg = document.getElementById('fbStage');
    stg.addEventListener('touchstart', function(e){
      fbTx = e.changedTouches[0].clientX;
      fbTy = e.changedTouches[0].clientY;
    }, {passive:true});
    stg.addEventListener('touchmove', function(e){
      e.preventDefault();
    }, {passive:false});
    stg.addEventListener('touchend', function(e){
      var dx = e.changedTouches[0].clientX - fbTx;
      var dy = e.changedTouches[0].clientY - fbTy;
      if(Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)){
        dx > 0 ? fbGo(1) : fbGo(-1);
      }
    }, {passive:true});
  } else {
    md.style.display = 'flex';
  }
  fbIdx = 0;
  fbDraw('');
}

