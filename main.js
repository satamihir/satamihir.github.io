/* ═══════════════════════════════════════════════
   MIHIR'S WORLD — scroll choreography
   ═══════════════════════════════════════════════ */
(function () {
  'use strict';

  var root   = document.documentElement;
  var body   = document.body;
  var intro  = document.getElementById('intro');
  var mask   = document.querySelector('.mask');
  var art    = document.querySelector('.art');
  var poseFront = document.querySelector('.pose-front');
  var poseTurn  = document.querySelector('.pose-turn');
  var backdrop = document.querySelector('.backdrop');
  var cold   = document.querySelector('.cold');
  var sheen  = document.querySelector('.lens-frame .sheen');
  var spineFill = document.querySelector('.spine-fill');
  var tlItems = Array.prototype.slice.call(document.querySelectorAll('.tl-item'));

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = window.matchMedia('(max-width: 760px)').matches;

  /* ───────────── helpers ───────────── */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  /* ───────────── theme ───────────── */
  var themeBtn = document.getElementById('theme');
  var savedTheme = null;
  try { savedTheme = localStorage.getItem('mw-theme'); } catch (e) {}
  if (savedTheme) root.setAttribute('data-theme', savedTheme);
  else if (window.matchMedia('(prefers-color-scheme: light)').matches) root.setAttribute('data-theme', 'light');

  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('mw-theme', next); } catch (e) {}
  });

  /* ───────────── recruiter mode ───────────── */
  var recruiterBtn = document.getElementById('recruiter');
  var savedPlain = null;
  try { savedPlain = localStorage.getItem('mw-plain'); } catch (e) {}

  function setPlain(on, jump) {
    body.classList.toggle('plain', on);
    recruiterBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) {
      body.classList.add('entered');
      revealAll();
      if (jump) window.scrollTo(0, 0);
    } else if (jump) {
      window.scrollTo(0, 0);
      body.classList.remove('entered');
      paintIntro();
    }
    try { localStorage.setItem('mw-plain', on ? '1' : '0'); } catch (e) {}
  }

  recruiterBtn.addEventListener('click', function () {
    setPlain(!body.classList.contains('plain'), true);
  });

  /* ───────────── act 0 + act 1 ─────────────
     the glasses resolve into focus on load (CSS), then scroll takes over:
     p 0.00 -> 0.15   the cold-open type lifts away
     p 0.06 -> 0.26   FRAME 1 -> FRAME 2: pose-front crossfades to pose-turn, once,
                      and stays there — no fading back. Plain opacity, not a 3D
                      transform, so it can't collapse edge-on or get stuck.
     p 0.20 -> 0.44   the backdrop lifts — the world shows through the lenses
     p 0.26 -> 0.54   the blue glass clears
     p 0.40 -> 1.00   both lenses grow about their own centres. pose-turn carries
                      the same .side-l/.side-r classes as pose-front, so THIS is
                      the pose that grows and merges — no hand-off back to frame 1.
     p 0.40 -> 0.68   the pair drifts down so the merged aperture sits centred
     p 0.70 -> 0.90   the frame defocuses and fades — it has passed your eyes
     p 0.92 -> 0.99   what is left of the mask fades out, handing off to the page
  */
  var LENS_DY   = 104;    // lens centre y=356 -> visible centre y=460
  var SCALE_MAX = 4.6;

  function paintIntro() {
    if (!intro || body.classList.contains('plain')) return;

    var range = intro.offsetHeight - window.innerHeight;
    var p = range > 0 ? clamp(window.scrollY / range, 0, 1) : 1;

    // cold-open type — untouched at rest so its load-in animation can play
    if (p > 0.001) {
      var coldOut = seg(p, 0, 0.15);
      cold.style.opacity = String(1 - coldOut);
      cold.style.transform = 'translateY(' + (-40 * coldOut) + 'px)';
    } else {
      cold.style.removeProperty('opacity');
      cold.style.removeProperty('transform');
    }

    // frame 1 -> frame 2, once. No return trip.
    var turnO = seg(p, 0.06, 0.26);
    poseTurn.style.opacity = turnO.toFixed(3);
    poseFront.style.opacity = (1 - turnO).toFixed(3);

    // the backdrop lifts, then the glass clears — the world shows through the lenses
    backdrop.style.opacity = String(1 - seg(p, 0.20, 0.44));
    mask.style.setProperty('--tint-o', String(1 - seg(p, 0.26, 0.54)));

    // both lenses come at you — exponential, so the rush reads as constant
    mask.style.setProperty('--s', String(Math.pow(SCALE_MAX, seg(p, 0.40, 1))));
    mask.style.setProperty('--dy', (LENS_DY * easeOut(seg(p, 0.40, 0.68))) + 'px');

    // once the lenses have merged the frame is past your eyes: it drops out of
    // focus and out of view, which also clears the sliver of bridge left at the join
    var pass = seg(p, 0.70, 0.90);
    art.style.opacity = String(1 - pass);
    // the defocus is the expensive part — skip it on small screens
    if (!narrow) art.style.filter = pass > 0.02 ? 'blur(' + (pass * 18).toFixed(1) + 'px)' : '';

    // hand off to the world
    mask.style.opacity = String(1 - seg(p, 0.92, 0.99));

    if (p > 0.60) body.classList.add('entered');
    else body.classList.remove('entered');

    intro.style.pointerEvents = p >= 1 ? 'none' : '';
  }

  /* ───────────── reveals ───────────── */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  function revealAll() {
    for (var i = 0; i < revealEls.length; i++) revealEls[i].classList.add('in');
    for (var j = 0; j < tlItems.length; j++) tlItems[j].classList.add('lit');
  }

  if (reducedMotion) {
    revealAll();
  } else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en, k) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = Math.min(sibs, 5) * 70 + 'ms';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });

    var lit = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('lit'); lit.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -35% 0px' });
    tlItems.forEach(function (el) { lit.observe(el); });
  } else {
    revealAll();
  }

  /* ───────────── ambient: spine fill + lens sheen ───────────── */
  function paintAmbient() {
    if (spineFill && !body.classList.contains('plain')) {
      var tl = document.querySelector('.timeline');
      if (tl) {
        var r = tl.getBoundingClientRect();
        var prog = clamp((window.innerHeight * 0.6 - r.top) / r.height, 0, 1);
        spineFill.style.height = (prog * 100) + '%';
      }
    }
    if (sheen) {
      var y = (window.scrollY * 0.06) % 240;
      sheen.style.setProperty('--sheen-y', (y - 120) + 'px');
    }
  }

  /* ───────────── rAF scroll loop ───────────── */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      paintIntro();
      paintAmbient();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ───────────── the cold-open line, typed ───────────── */
  var LINE = 'bright future. dark mode.';
  var typedEl = document.getElementById('typed');

  function typeLine() {
    if (!typedEl) return;
    if (reducedMotion) { typedEl.textContent = LINE; return; }
    var i = 0;
    (function tick() {
      typedEl.textContent = LINE.slice(0, ++i);
      if (i >= LINE.length) return;
      // uneven cadence reads as a person typing; pause on the punctuation
      var gap = LINE.charAt(i - 1) === '.' ? 340 : 38 + Math.random() * 62;
      setTimeout(tick, gap);
    })();
  }

  /* ───────────── email, revealed on click (spam-shy) ───────────── */
  var user = 'mihirs.sata21';
  var host = 'gmail.com';
  var addr = user + '@' + host;
  var emailCard = document.getElementById('emailcard');
  var emailText = document.getElementById('emailtext');

  emailCard.addEventListener('click', function (e) {
    if (emailCard.getAttribute('href') === '#') {
      e.preventDefault();
      emailText.textContent = addr;
      emailCard.setAttribute('href', 'mailto:' + addr);
    }
  });
  document.getElementById('mailbtn').addEventListener('click', function () {
    emailText.textContent = addr;
    emailCard.setAttribute('href', 'mailto:' + addr);
  });

  /* ───────────── boot ───────────── */
  if (savedPlain === '1' || reducedMotion) {
    if (typedEl) typedEl.textContent = LINE;
    setPlain(true, false);
  } else {
    // a fresh visit always starts at the cold open
    if (!window.location.hash) {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      window.scrollTo(0, 0);
    }
    // let the load-in animation finish, then hand the type over to scroll
    cold.addEventListener('animationend', function () {
      cold.classList.remove('booting');
    }, { once: true });
    if (window.scrollY > 4) cold.classList.remove('booting');
    setTimeout(typeLine, 2000);

    paintIntro();
    paintAmbient();
  }
})();
