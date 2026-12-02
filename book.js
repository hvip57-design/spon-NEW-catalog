var fbSound = true, fbIdx = 0, fbItems = [], fbTx = 0, fbTy = 0;

function fbPlaySound(){
  if(!fbSound) return;
  try {
    var c = new (window.AudioContext || window.webkitAudioContext)();
    var l = c.sampleRate * 0.2, b = c.createBuffer(1, l, c.sampleRate), d = b.getChannelData(0);
    for(var i=0; i<l; i++) d[i] = (Math.random()*2-1) * Math.sin(i/l*Math.PI) * 0.35;
    var src = c.createBufferSource(); src.buffer = b;
    var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100;
    src.connect(f); f.connect(c.destination); src.start();
  } catch(e){}
}

function fbItemHtml(p, singleMob){
  if(!p) return '';
  var code = p.model || p.code || p.c || '';
  var nm = p.name_ar || p.ar || p.name_en || p.en || code;
  var ds = p.desc_ar || p.da || p.desc_en || p.de || '';
  var cat = p.category || (p.t && p.t[0]) || 'SPON';
  var im = (p.images && p.images[0]) || '';
  return '<div style="border:1px solid #e5e7eb;border-radius:12px;padding:'+(singleMob?'14px':'8px')+';display:flex;flex-direction:column;justify-content:space-between;background:#fff;flex:1;min-height:0">' +
    '<div style="width:100%;height:'+(singleMob?'58%':'54%')+';min-height:115px;background:#f8f9fa;border-radius:10px;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative">' +
      '<span style="position:absolute;top:8px;left:8px;background:#1e1e2f;color:#fff;padding:3px 9px;border-radius:6px;font-size:12px;font-weight:bold">'+code+'</span>' +
      '<span style="position:absolute;top:8px;right:8px;background:#fff0eb;color:#f05a28;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:bold">'+cat+'</span>' +
      (im ? '<img src="'+im+'" style="width:100%;height:100%;object-fit:contain;padding:6px">' : '📦') +
    '</div>' +
    '<div style="padding-top:10px;display:flex;flex-direction:column;justify-content:space-between;flex:1">' +
      '<div>' +
        '<div style="font-size:'+(singleMob?'18px':'15px')+';font-weight:800;color:#2b125a;line-height:1.3;'+(singleMob?'':'white-space:nowrap;overflow:hidden;text-overflow:ellipsis')+'">'+nm+'</div>' +
        '<div style="font-size:'+(singleMob?'14px':'13px')+';color:#333;line-height:1.5;margin-top:6px;display:-webkit-box;-webkit-line-clamp:'+(singleMob?'4':'2')+';-webkit-box-orient:vertical;overflow:hidden">'+ds+'</div>' +
      '</div>' +
      '<button onclick="fbAdd(\''+code+'\',this)" style="margin-top:10px;width:100%;background:#f05a28;color:#fff;border:none;padding:'+(singleMob?'12px':'8px')+';border-radius:10px;font-weight:bold;font-size:'+(singleMob?'16px':'14px')+';cursor:pointer">🛒 أضف للسلة</button>' +
    '</div>' +
  '</div>';
}

function fbSheetHtml(pTop, pBot, sheetNum, single){
  if(!pTop) return '';
  return '<div style="background:#f3f4f6;color:#1e1e2f;border-radius:14px;box-shadow:0 15px 40px rgba(0,0,0,.5);padding:8px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;width:'+(single?'98%':'49.5%')+';max-width:560px;height:100%">' +
    fbItemHtml(pTop, single) +
    (!single ? (pBot ? fbItemHtml(pBot, false) : '<div style="flex:1"></div>') : '') +
    '<div style="text-align:center;font-size:12px;color:#666;line-height:1">- صفحة '+sheetNum+' -</div>' +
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

function fbDraw(play){
  var bk = document.getElementById('fbBook');
  var inf = document.getElementById('fbInfo');
  var hint = document.getElementById('fbHint');
  var mob = window.innerWidth <= 768;
  var step = mob ? 1 : 4;
  if(hint) hint.textContent = mob ? 'ارفع الصفحة للأعلى للتقليب ⬆️' : 'اسحب الصفحة أو استخدم الأسهم';
  if(fbIdx === 0){
    bk.innerHTML = '<div style="background:linear-gradient(145deg,#3b1f78,#5b2fa8 55%,#f05a28);color:#fff;border-radius:14px;box-shadow:0 15px 40px rgba(0,0,0,.5);padding:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;width:96%;max-width:460px">' +
      '<img src="logo.webp" onerror="this.style.display=\'none\'" style="height:68px;background:#fff;padding:8px 20px;border-radius:12px;margin-bottom:16px">' +
      '<h2 style="font-size:26px;margin:0 0 10px">كتالوج منتجات SPON</h2>' +
      '<p style="opacity:.95;font-size:16px">تصفح المنتجات بتجربة الكتاب التفاعلي</p>' +
      '<button onclick="fbGo(1)" style="margin-top:20px;background:#fff;color:#3b1f78;border:none;padding:13px 30px;border-radius:30px;font-weight:bold;font-size:16px;cursor:pointer">افتح الكتالوج 📖</button>' +
    '</div>';
    inf.textContent = 'الغلاف (' + fbItems.length + ' منتج)';
  } else {
    var start = fbIdx - 1;
    if(mob){
      bk.innerHTML = fbSheetHtml(fbItems[start], null, fbIdx, true);
      inf.textContent = 'منتج ' + fbIdx + ' من ' + fbItems.length;
    } else {
      var sheet1 = Math.ceil(fbIdx / 2);
      bk.innerHTML = fbSheetHtml(fbItems[start], fbItems[start+1], sheet1, false) +
                     (fbItems[start+2] ? fbSheetHtml(fbItems[start+2], fbItems[start+3], sheet1 + 1, false) : '');
      var endNum = Math.min(start + step, fbItems.length);
      inf.textContent = 'المنتجات ' + (start+1) + ' - ' + endNum + ' من ' + fbItems.length;
    }
  }
  if(play) fbPlaySound();
  document.getElementById('fbPrev').disabled = (fbIdx <= 0);
  document.getElementById('fbNext').disabled = (fbIdx + step - 1 >= fbItems.length && fbIdx > 0);
}

function fbGo(d){
  var st = window.innerWidth <= 768 ? 1 : 4;
  if(d > 0){
    if(fbIdx === 0) fbIdx = 1;
    else if(fbIdx + st <= fbItems.length) fbIdx += st;
    else return;
    fbDraw(1);
  } else {
    if(fbIdx <= 1) fbIdx = 0;
    else fbIdx = Math.max(1, fbIdx - st);
    fbDraw(1);
  }
}

function openFlipbook(){
  fbItems = (typeof PRODUCTS !== 'undefined') ? PRODUCTS.filter(function(p){ return !(typeof isStopped==='function'&&isStopped(p)) && (typeof hasImages==='function'?hasImages(p):(p.images&&p.images.length)); }) : [];
  var md = document.getElementById('fbModal');
  if(!md){
    md = document.createElement('div');
    md.id = 'fbModal';
    md.style.cssText = 'display:flex;position:fixed;inset:0;z-index:999999;background:#1a0f36;flex-direction:column;align-items:center;justify-content:space-between;padding:8px;color:#fff;touch-action:none';
    md.innerHTML = '<div style="width:100%;max-width:1160px;display:flex;justify-content:space-between;align-items:center">' +
      '<button onclick="document.getElementById(\'fbModal\').style.display=\'none\'" style="background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.3);color:#fff;padding:7px 14px;border-radius:10px;cursor:pointer;font-weight:bold">✕ إغلاق</button>' +
      '<span id="fbInfo" style="font-size:15px;font-weight:bold"></span>' +
      '<button onclick="fbSound=!fbSound;this.textContent=fbSound?\'🔊 الصوت: يعمل\':\'🔇 الصوت: صامت\'" style="background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.3);color:#fff;padding:7px 14px;border-radius:10px;cursor:pointer;font-weight:bold">🔊 الصوت: يعمل</button>' +
    '</div>' +
    '<div id="fbStage" style="width:100%;max-width:1160px;height:83vh;display:flex;align-items:center;justify-content:center"><div id="fbBook" style="width:100%;height:100%;display:flex;justify-content:center;gap:10px"></div></div>' +
    '<div style="display:flex;align-items:center;gap:16px">' +
      '<button id="fbPrev" onclick="fbGo(-1)" style="background:#f05a28;color:#fff;border:none;width:42px;height:42px;border-radius:50%;font-size:20px;cursor:pointer">›</button>' +
      '<span id="fbHint" style="font-size:13px">اسحب الصفحة أو استخدم الأسهم</span>' +
      '<button id="fbNext" onclick="fbGo(1)" style="background:#f05a28;color:#fff;border:none;width:42px;height:42px;border-radius:50%;font-size:20px;cursor:pointer">‹</button>' +
    '</div>';
    document.body.appendChild(md);
    var stg = document.getElementById('fbStage');
    stg.addEventListener('touchstart', function(e){
      fbTx = e.changedTouches[0].screenX;
      fbTy = e.changedTouches[0].screenY;
    }, {passive:true});
    stg.addEventListener('touchend', function(e){
      var dx = e.changedTouches[0].screenX - fbTx;
      var dy = e.changedTouches[0].screenY - fbTy;
      if(window.innerWidth <= 768){
        if(Math.abs(dy) > 45){ dy < 0 ? fbGo(1) : fbGo(-1); }
      } else {
        if(Math.abs(dx) > 45){ dx > 0 ? fbGo(1) : fbGo(-1); }
      }
    }, {passive:true});
  } else {
    md.style.display = 'flex';
  }
  fbIdx = 0;
  fbDraw(0);
}
