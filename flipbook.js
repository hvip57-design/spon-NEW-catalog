function(){
  var style = document.createElement('style');
  style.innerHTML = `
    #fbBtn { position: fixed; bottom: 20px; left: 20px; z-index: 99999; background: linear-gradient(135deg,#3b1f78,#f05a28); color: #fff; border: none; padding: 14px 22px; border-radius: 50px; font-weight: bold; font-size: 16px; cursor: pointer; box-shadow: 0 6px 20px rgba(0,0,0,0.35); display: flex; align-items: center; gap: 8px; font-family: inherit; }
    #fbModal { display: none; position: fixed; inset: 0; z-index: 999999; background: radial-gradient(circle at center, #2d1b54 0%, #140b29 100%); flex-direction: column; align-items: center; justify-content: space-between; padding: 14px; color: #fff; user-select: none; }
    #fbModal.open { display: flex; }
    .fb-top { width: 100%; max-width: 1050px; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
    .fb-top button { background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3); color: #fff; padding: 8px 14px; border-radius: 10px; cursor: pointer; font-weight: bold; }
    .fb-stage { position: relative; width: 100%; max-width: 1000px; height: 75vh; perspective: 2200px; display: flex; align-items: center; justify-content: center; }
    .fb-book { position: relative; width: 100%; height: 100%; display: flex; justify-content: center; align-items: stretch; }
    .fb-page { background: #fff; color: #1e1e2f; border-radius: 14px; box-shadow: 0 18px 45px rgba(0,0,0,0.45); padding: 18px; display: flex; flex-direction: column; justify-content: space-between; overflow-y: auto; width: 48%; max-width: 460px; }
    .fb-page.single { width: 96%; max-width: 440px; }
    .fb-page.cover { background: linear-gradient(145deg, #3b1f78 0%, #5b2fa8 55%, #f05a28 100%); color: #fff; align-items: center; justify-content: center; text-align: center; }
    .fb-page.flip-next { animation: flipNextAnim 0.45s ease; }
    .fb-page.flip-prev { animation: flipPrevAnim 0.45s ease; }
    @keyframes flipNextAnim { 0% { transform: rotateY(0deg); } 50% { transform: rotateY(-25deg) scale(0.97); } 100% { transform: rotateY(0deg); } }
    @keyframes flipPrevAnim { 0% { transform: rotateY(0deg); } 50% { transform: rotateY(25deg) scale(0.97); } 100% { transform: rotateY(0deg); } }
    .fb-spine { width: 6px; background: rgba(0,0,0,0.25); border-radius: 3px; margin: 10px 0; }
    .fb-img-box { width: 100%; height: 210px; background: #f8f9fa; border-radius: 10px; display: flex; align-items: center; justify-content: center; overflow: hidden; margin-bottom: 10px; position: relative; }
    .fb-img-box img { max-width: 100%; max-height: 100%; object-fit: contain; }
    .fb-code { position: absolute; top: 8px; left: 8px; background: #1e1e2f; color: #fff; padding: 3px 9px; border-radius: 6px; font-size: 12px; font-weight: bold; }
    .fb-cat { display: inline-block; background: #fff0eb; color: #f05a28; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; margin-bottom: 6px; }
    .fb-title { font-size: 17px; font-weight: 800; margin: 4px 0; color: #2b125a; }
    .fb-desc { font-size: 13px; color: #555; line-height: 1.5; max-height: 85px; overflow-y: auto; margin-bottom: 10px; }
    .fb-add { width: 100%; background: #f05a28; color: #fff; border: none; padding: 11px; border-radius: 10px; font-weight: bold; font-size: 14px; cursor: pointer; }
    .fb-nav { display: flex; align-items: center; gap: 16px; }
    .fb-nav button { background: #f05a28; color: #fff; border: none; width: 44px; height: 44px; border-radius: 50%; font-size: 20px; font-weight: bold; cursor: pointer; }
    .fb-nav button:disabled { background: rgba(255,255,255,0.2); cursor: not-allowed; }
    .fb-pnum { text-align: center; font-size: 11px; color: #999; margin-top: 6px; }
    @media (max-width: 768px) { .fb-page { width: 96%; max-width: 420px; } .fb-spine { display: none; } }
  `;
  document.head.appendChild(style);

  var soundOn = true, idx = 0, items = [], touchX = 0;

  function playFlipSound(){
    if(!soundOn) return;
    try {
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      var dur = 0.2, sr = ctx.sampleRate, len = sr * dur;
      var buf = ctx.createBuffer(1, len, sr), data = buf.getChannelData(0);
      for(var i=0; i<len; i++){ data[i] = (Math.random()*2-1) * Math.sin((i/len)*Math.PI) * 0.35; }
      var src = ctx.createBufferSource(); src.buffer = buf;
      var filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 1100;
      src.connect(filter); filter.connect(ctx.destination); src.start();
    } catch(e){}
  }

  function getProducts(){
    if(typeof PRODUCTS !== 'undefined' && Array.isArray(PRODUCTS)){
      return PRODUCTS.filter(function(p){ return !(typeof isStopped==='function' && isStopped(p)) && (typeof hasImages==='function' ? hasImages(p) : (p.images && p.images.length)); });
    }
    return [];
  }

  function isMobile(){ return window.innerWidth <= 768; }

  function renderPageHtml(p, pageNum, single){
    if(!p) return '';
    var code = p.model || p.code || p.c || '';
    var nm = p.name_ar || p.ar || p.name_en || p.en || code;
    var desc = p.desc_ar || p.da || p.desc_en || p.de || '';
    var cat = p.category || (p.t && p.t[0]) || 'SPON';
    var img = (p.images && p.images[0]) ? p.images[0] : '';
    return '<div class="fb-page '+(single?'single':'')+'">' +
      '<div>' +
        '<div class="fb-img-box"><span class="fb-code">'+code+'</span>'+(img?'<img src="'+img+'" alt="'+nm+'">':'📦')+'</div>' +
        '<span class="fb-cat">'+cat+'</span>' +
        '<div class="fb-title">'+nm+'</div>' +
        '<div class="fb-desc">'+desc+'</div>' +
      '</div>' +
      '<div>' +
        '<button class="fb-add" onclick="fbAddToCart(\''+code+'\',this)">🛒 أضف للسلة</button>' +
        '<div class="fb-pnum">- '+pageNum+' -</div>' +
      '</div>' +
    '</div>';
  }

  window.fbAddToCart = function(code, btn){
    if(typeof addToCart === 'function'){ addToCart(code); }
    else {
      var btns = document.querySelectorAll('button');
      for(var i=0;i<btns.length;i++){
        if(btns[i].getAttribute('onclick') && btns[i].getAttribute('onclick').indexOf(code) > -1){ btns[i].click(); break; }
      }
    }
    if(btn){ var old = btn.textContent; btn.textContent = '✅ تمت الإضافة'; setTimeout(function(){ btn.textContent = old; }, 1000); }
  };

  function drawBook(dir){
    var book = document.getElementById('fbBook');
    var info = document.getElementById('fbInfo');
    var mob = isMobile();
    if(idx === 0){
      book.innerHTML = '<div class="fb-page cover single">' +
        '<img src="logo.webp" onerror="this.style.display=\'none\'" style="height:64px;background:#fff;padding:8px 20px;border-radius:14px;margin-bottom:18px;">' +
        '<h2 style="font-size:26px;margin:0 0 10px;">كتالوج منتجات SPON</h2>' +
        '<p style="opacity:0.9;max-width:300px;line-height:1.6;">تصفح جميع المنتجات بتجربة الكتاب التفاعلي وأضف طلبك للسلة مباشرة</p>' +
        '<button onclick="fbStep(1)" style="margin-top:20px;background:#fff;color:#3b1f78;border:none;padding:12px 28px;border-radius:30px;font-weight:bold;font-size:16px;cursor:pointer;">افتح الكتالوج 📖</button>' +
      '</div>';
      info.textContent = 'الغلاف (' + items.length + ' منتج)';
    } else {
      var p1 = items[idx - 1];
      var p2 = mob ? null : items[idx];
      book.innerHTML = renderPageHtml(p1, idx, mob) + (!mob && p2 ? '<div class="fb-spine"></div>' + renderPageHtml(p2, idx + 1, false) : '');
      info.textContent = mob ? ('صفحة ' + idx + ' من ' + items.length) : ('صفحة ' + idx + (p2 ? ' - ' + (idx+1) : '') + ' من ' + items.length);
    }
    if(dir){
      book.querySelectorAll('.fb-page').forEach(function(pg){ pg.classList.add(dir === 'next' ? 'flip-next' : 'flip-prev'); });
      playFlipSound();
    }
    document.getElementById('fbPrev').disabled = (idx <= 0);
    document.getElementById('fbNext').disabled = (idx >= items.length);
  }

  window.fbStep = function(delta){
    var step = isMobile() ? 1 : 2;
    if(delta > 0){
      if(idx === 0) idx = 1;
      else if(idx + step <= items.length) idx += step;
      else return;
      drawBook('next');
    } else {
      if(idx <= 1) idx = 0;
      else idx = Math.max(1, idx - step);
      drawBook('prev');
    }
  };

  function startFlipbook(){
    if(document.getElementById('fbBtn')) return;
    var btn = document.createElement('button');
    btn.id = 'fbBtn';
    btn.innerHTML = '📖 عرض ككتاب';
    document.body.appendChild(btn);

    var modal = document.createElement('div');
    modal.id = 'fbModal';
    modal.innerHTML = '<div class="fb-top"><button id="fbClose">✕ إغلاق الكتاب</button><span id="fbInfo" style="font-size:14px;font-weight:bold;"></span><button id="fbSound">🔊 الصوت: يعمل</button></div><div class="fb-stage"><div class="fb-book" id="fbBook"></div></div><div class="fb-nav"><button id="fbPrev" onclick="fbStep(-1)">›</button><span style="font-size:13px;opacity:0.8;">اسحب الصفحة أو استخدم الأسهم</span><button id="fbNext" onclick="fbStep(1)">‹</button></div>';
    document.body.appendChild(modal);

    btn.onclick = function(){ items = getProducts(); idx = 0; modal.classList.add('open'); drawBook(); };
    document.getElementById('fbClose').onclick = function(){ modal.classList.remove('open'); };
    document.getElementById('fbSound').onclick = function(){ soundOn = !soundOn; this.textContent = soundOn ? '🔊 الصوت: يعمل' : '🔇 الصوت: صامت'; };

    var stage = modal.querySelector('.fb-stage');
    stage.addEventListener('touchstart', function(e){ touchX = e.changedTouches[0].screenX; }, {passive:true});
    stage.addEventListener('touchend', function(e){ var dx = e.changedTouches[0].screenX - touchX; if(Math.abs(dx) > 45){ if(dx > 0) fbStep(1); else fbStep(-1); } }, {passive:true});
<button id="fbBtn" onclick="openFlipbook()" style="position:fixed;bottom:20px;left:20px;z-index:99999;background:linear-gradient(135deg,#3b1f78,#f05a28);color:#fff;border:none;padding:13px 22px;border-radius:50px;font-weight:bold;font-size:15px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.35)">📖 عرض ككتاب</button>
<script src="book.js"></script>
