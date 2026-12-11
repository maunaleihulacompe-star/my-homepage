// Maunalei FINAL — 動きだけを足す（文章は変えない）
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag, cls) { var e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); return e; }

  var hero = document.querySelector('.theme-home .hero.hero-photo');
  if (hero) {
    // 背景写真を順番に切り替える
    var dir = 'assets/images/results/';
    var photos = [['hero-stage', 'center 45%'], ['banner', '55% center'], ['overall', 'center 22%'], ['lei-wall', 'center'], ['hall', 'center 55%']];
    var box = el('div', 'c-slides'), dots = el('div', 'c-dots');
    var slides = photos.map(function (p, i) {
      var s = el('div', 'c-slide');
      s.style.backgroundPosition = p[1];
      if (i === 0) s.style.backgroundImage = 'url(' + dir + p[0] + '.jpg)';
      box.appendChild(s);
      dots.appendChild(document.createElement('i'));
      return s;
    });
    hero.prepend(box);
    var now = 0;
    function load(i) { slides[i].style.backgroundImage = 'url(' + dir + photos[i][0] + '.jpg)'; }
    function show(i) {
      var prev = slides[now];
      if (i !== now) { prev.classList.remove('on'); dots.children[now].classList.remove('on'); setTimeout(function () { if (!prev.classList.contains('on')) prev.classList.remove('move'); }, 1700); }
      now = i;
      slides[i].classList.add('on', 'move');
      dots.children[i].classList.add('on');
      load((i + 1) % slides.length);
    }
    show(0);
    if (!still) { hero.appendChild(dots); setInterval(function () { if (!document.hidden) show((now + 1) % slides.length); }, 5000); }

    // 長い感謝の言葉はヒーローの下へ移して大きく見せる
    var thanks = hero.querySelector('.hero-thanks');
    if (thanks) {
      var sec = document.createElement('section');
      sec.className = 'c-thanks';
      var wrap = document.createElement('div');
      wrap.className = 'wrap';
      wrap.appendChild(thanks);
      sec.appendChild(wrap);
      hero.after(sec);
      var words = thanks.querySelectorAll('.ph');
      if (!still && words.length) {
        var fill = function () {
          var r = thanks.getBoundingClientRect(), h = window.innerHeight;
          var p = Math.min(1, Math.max(0, (h * 0.88 - r.top) / (r.height * 0.8)));
          words.forEach(function (w, i) {
            var o = Math.min(1, Math.max(0, p * (words.length + 1) - i));
            w.classList.add('c-fill');
            w.style.opacity = String(0.14 + 0.86 * o);
          });
        };
        addEventListener('scroll', fill, { passive: true });
        addEventListener('resize', fill);
        fill();
      }
    }
  }

  // 「Maunalei」の文字は太字にする（文章は変えない）
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), found = [], node;
  while ((node = walker.nextNode())) {
    if (/Maunalei|MAUNALEI/.test(node.nodeValue) && !node.parentNode.closest('script,style,option,textarea,h1,.brand')) found.push(node);
  }
  found.forEach(function (t) {
    var frag = document.createDocumentFragment();
    t.nodeValue.split(/(Maunalei|MAUNALEI)/).forEach(function (part, i) {
      if (!part) return;
      if (i % 2) { var s = document.createElement('span'); s.className = 'c-mn'; s.textContent = part; frag.appendChild(s); }
      else frag.appendChild(document.createTextNode(part));
    });
    t.replaceWith(frag);
  });

  if (still) return;

  // 帯の背景写真を動かす（ゆっくりズーム＋スクロールで少しずれる）
  var narrow = window.matchMedia('(max-width: 820px)').matches;
  var bands = [];
  document.querySelectorAll('.h-results, .r-hero, .r-overall, .r-hula-band, .r-closing').forEach(function (sec) {
    if (narrow && sec.classList.contains('r-overall')) return; // スマホは全身が見える元の配置のまま
    var cs = getComputedStyle(sec);
    if (cs.backgroundImage === 'none') return;
    var bg = el('div', 'c-band-bg');
    bg.style.backgroundImage = cs.backgroundImage;
    bg.style.backgroundPosition = cs.backgroundPosition;
    sec.style.setProperty('background-image', 'none', 'important');
    sec.classList.add('c-band');
    sec.prepend(bg);
    bands.push([sec, bg]);
  });
  var waiting = false;
  function parallax() {
    waiting = false;
    var h = window.innerHeight;
    bands.forEach(function (b) {
      var r = b[0].getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) return;
      var max = r.height * 0.1;
      var y = Math.max(-max, Math.min(max, (r.top + r.height / 2 - h / 2) * -0.14));
      b[1].style.translate = '0 ' + y.toFixed(1) + 'px';
    });
  }
  addEventListener('scroll', function () { if (!waiting) { waiting = true; requestAnimationFrame(parallax); } }, { passive: true });
  parallax();

  // ふわっと現れる
  if (!('IntersectionObserver' in window)) return;
  var targets = document.querySelectorAll(
    '.h-results .wrap>*, .section-head, .h-prod .card, .h-steps li, .h-photosale .card, .split>div, .contact .wrap>*, .r-card, .r-lei, .r-frame-card, .r-sub-title, .r-closing .wrap>*'
  );
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  targets.forEach(function (t) {
    var i = Array.prototype.indexOf.call(t.parentNode.children, t);
    t.style.setProperty('--d', (i % 4) * 0.08 + 's');
    t.classList.add('c-rv');
    io.observe(t);
  });
})();
