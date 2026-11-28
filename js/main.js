(function () {
  'use strict';

  var D = window.PORTFOLIO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function icon(id) { return '<svg aria-hidden="true"><use href="#i-' + id + '"/></svg>'; }
  function techIcon(name, file, eager) {
    return file
      ? '<img src="assets/icons/' + esc(file) + '.svg" alt="" width="24" height="24"' + (eager ? '' : ' loading="lazy"') + '>'
      : '<span class="ini" aria-hidden="true">' + esc(name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()) + '</span>';
  }

  /* ---------- Toast ---------- */
  var toastTimer = 0;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------- Hero ---------- */
  function renderHero() {
    $('#hero-tech').innerHTML = D.heroTech.map(function (t) {
      return '<li><span class="orb">' + techIcon(t.name, t.icon, true) + '</span><span>' + esc(t.name) + '</span></li>';
    }).join('');
    $$('[data-stat="projects"]').forEach(function (el) { el.textContent = D.projects.length; });
  }

  function countUp(el, target) {
    if (reduceMotion) { el.textContent = target; return; }
    var start = performance.now(), dur = 1200;
    (function step(now) {
      var k = Math.min(1, (now - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    })(start);
  }

  function initSync() {
    var fill = $('#sync-fill'), pct = $('#sync-pct');
    if (reduceMotion) { fill.style.width = '100%'; pct.textContent = '100%'; return; }
    requestAnimationFrame(function () { fill.style.width = '100%'; });
    var start = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - start) / 1600);
      pct.textContent = Math.round(100 * (1 - Math.pow(1 - k, 3))) + '%';
      if (k < 1) requestAnimationFrame(step);
    })(start);
  }

  function initTyping() {
    var el = $('#typed'), roles = D.profile.roles;
    if (!el || reduceMotion || roles.length < 2) return;
    var ri = 0, ci = roles[0].length, deleting = true;
    function tick() {
      var word = roles[ri];
      ci += deleting ? -1 : 1;
      el.textContent = word.slice(0, ci);
      var delay = deleting ? 28 : 55;
      if (!deleting && ci === word.length) { deleting = true; delay = 2200; }
      else if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; delay = 300; }
      setTimeout(tick, delay);
    }
    setTimeout(tick, 2600);
  }

  function loadStats() {
    fetch('https://api.github.com/users/' + D.profile.github)
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) { if (typeof d.public_repos === 'number') countUp($('#stat-repos'), d.public_repos); })
      .catch(function () { $('#stat-repos').textContent = '--'; });

    if (D.viewsCounter) {
      fetch(D.viewsCounter)
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) { if (typeof d.value === 'number') countUp($('#stat-views'), d.value); })
        .catch(function () { $('#stat-views').textContent = '--'; });
    }
  }

  /* ---------- Marquee ---------- */
  function renderMarquee() {
    var items = D.marquee.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    $('#marquee').innerHTML = '<ul>' + items + '</ul><ul aria-hidden="true">' + items + '</ul>';
  }

  /* ---------- About ---------- */
  function renderAbout() {
    $('#soft-skills').innerHTML = D.softSkills.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
  }

  function initClock() {
    var el = $('#clock'); if (!el) return;
    var fmt;
    try { fmt = new Intl.DateTimeFormat('en-GB', { timeZone: D.profile.timezone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); }
    catch (e) { return; }
    var tick = function () { el.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- Skills ---------- */
  function level(p) { return p >= 90 ? 'Advanced' : p >= 78 ? 'Proficient' : 'Intermediate'; }

  function renderSkills() {
    $('#skill-tabs').innerHTML = D.skills.map(function (g, i) {
      return '<button type="button" class="skill-tab" role="tab" id="tab-' + g.id + '" aria-controls="panel-' + g.id + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '"><b>' + g.num + '</b>' + esc(g.title) + '</button>';
    }).join('');
    $('#skill-panels').innerHTML = D.skills.map(function (g, i) {
      return '<div class="skill-panel" role="tabpanel" id="panel-' + g.id + '" aria-labelledby="tab-' + g.id + '"' + (i ? ' hidden' : '') + '>' +
        '<p>' + esc(g.blurb) + '</p><div class="skill-grid">' +
        g.items.map(function (s, k) {
          var lv = level(s.pct);
          return '<article class="glass skill-card" data-spot style="animation-delay:' + (k * 60) + 'ms">' +
            '<div class="sk-head"><span class="sk-icon">' + techIcon(s.name, s.icon) + '</span>' +
            '<div class="sk-title"><h3>' + esc(s.name) + '</h3><p>' + esc(s.sub) + '</p></div>' +
            '<span class="sk-pct" aria-hidden="true">' + s.pct + '%</span></div>' +
            '<div class="sk-bar" role="meter" aria-label="' + esc(s.name) + ' proficiency" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + s.pct + '"><span data-w="' + s.pct + '"></span></div>' +
            '<div class="sk-foot"><span class="level' + (lv === 'Advanced' ? ' adv' : '') + '">' + lv + '</span>' + (s.note ? '<span>' + esc(s.note) + '</span>' : '') + '</div>' +
            '</article>';
        }).join('') + '</div></div>';
    }).join('');

    var tabs = $$('.skill-tab');
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        panel.hidden = !on;
        if (on) { fillBars(panel); initSpot(panel); }
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
        else if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
        else if (n) { e.preventDefault(); select(tabs[(i + n + tabs.length) % tabs.length], true); }
      });
    });
  }

  function fillBars(scope) {
    $$('.sk-bar span', scope).forEach(function (b) {
      b.style.width = '0';
      requestAnimationFrame(function () { requestAnimationFrame(function () { b.style.width = b.getAttribute('data-w') + '%'; }); });
    });
  }

  /* ---------- Projects ---------- */
  function mockup(p) {
    var rows = (p.screens || []).map(function (s) { return '<div class="ui-row">' + esc(s) + '</div>'; }).join('');
    if (p.type === 'Mobile') return '<div class="phone" aria-hidden="true"><div class="screen"><div class="ui-title">' + esc(p.name) + '</div><div class="ui-hero"></div>' + rows + '</div></div>';
    return '<div class="browser" aria-hidden="true"><div class="bar"><i></i><i></i><i></i></div><div class="screen"><div class="ui-title">' + esc(p.name) + '</div><div class="ui-hero"></div>' + rows + '</div></div>';
  }

  function projectCard(p, i, featured) {
    var label = p.type === 'Mobile' ? 'Mobile app' : p.type === 'Web' ? 'Web system' : 'Enterprise web';
    var size = featured ? '' : ' btn-sm';
    var actions = '';
    if (p.video) actions += '<a class="btn btn-primary' + size + '" href="' + esc(p.video) + '" target="_blank" rel="noopener">' + icon('play') + 'Watch demo<span class="sr-only"> of ' + esc(p.name) + '</span></a>';
    if (p.code) actions += '<a class="btn btn-ghost' + size + '" href="' + esc(p.code) + '" target="_blank" rel="noopener">' + icon('code') + 'View code<span class="sr-only"> for ' + esc(p.name) + '</span></a>';
    else actions += '<span class="private-note">' + icon('code') + 'Private repository (client project)</span>';

    var media = p.image
      ? '<figure class="cover"><img src="' + esc(p.image) + '" alt="' + esc(p.imageAlt || p.name) + '" width="1536" height="1024"' + (featured ? '' : ' loading="lazy"') + ' decoding="async"></figure>'
      : mockup(p);

    return '<div class="tilt-scene reveal" data-type="' + esc(p.type) + '">' +
      '<article class="glass p-card" data-spot data-tilt>' +
        '<div class="p-media"><span class="p-index">' + String(i + 1).padStart(2, '0') + '</span>' + media + '</div>' +
        '<div class="p-body">' +
          '<div class="badges">' + (featured ? '<span class="badge badge-feat">Featured</span>' : '') +
            '<span class="badge">' + label + '</span><span class="badge badge-status">' + esc(p.status) + '</span></div>' +
          '<h3>' + esc(p.name) + '</h3>' +
          '<p class="p-tagline">' + esc(p.tagline) + '</p>' +
          '<p class="p-desc">' + esc(p.description) + '</p>' +
          '<ul class="tags" aria-label="Tech used">' + p.tech.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
          '<div class="p-actions">' + actions + '</div>' +
        '</div>' +
      '</article></div>';
  }

  function renderProjects() {
    var list = D.projects;
    var feat = $('#featured');
    feat.className = 'featured';
    feat.innerHTML = list.length ? projectCard(list[0], 0, true) : '';
    $('#project-grid').innerHTML = list.slice(1).map(function (p, i) { return projectCard(p, i + 1, false); }).join('');

    $$('.filter').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        $$('.filter').forEach(function (b) { var on = b === btn; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
        $$('.tilt-scene').forEach(function (card) {
          var type = card.getAttribute('data-type');
          var show = f === 'all' || (f === 'Mobile' ? type === 'Mobile' : type !== 'Mobile');
          card.hidden = !show;
          if (show) card.classList.add('in');
        });
      });
    });
  }

  /* ---------- GitHub repos ---------- */
  function repoItem(r) {
    return '<li class="repo"><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' +
      '<span class="repo-name">' + esc(r.name) + '</span>' +
      '<span class="repo-desc">' + esc(r.desc || 'No description yet.') + '</span>' +
      '<span class="repo-meta">' + (r.lang ? '<span class="lang-dot">' + esc(r.lang) + '</span>' : '') + (r.meta ? '<span>' + esc(r.meta) + '</span>' : '') + '</span>' +
      '</a></li>';
  }
  function fallbackRepos() {
    return D.projects.filter(function (p) { return p.code; }).slice(0, 3).map(function (p) {
      return { name: p.code.split('/').pop(), desc: p.tagline, lang: p.tech[0], url: p.code };
    });
  }
  function loadRepos() {
    var box = $('#repos');
    var render = function (repos) { box.innerHTML = repos.map(repoItem).join(''); };
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 6000);
    fetch('https://api.github.com/users/' + D.profile.github + '/repos?sort=updated&per_page=12', ctrl ? { signal: ctrl.signal } : {})
      .then(function (res) { if (!res.ok) throw 0; return res.json(); })
      .then(function (data) {
        clearTimeout(timer);
        var repos = data.filter(function (r) { return !r.fork; }).slice(0, 3).map(function (r) {
          var d = new Date(r.pushed_at || r.updated_at);
          return { name: r.name, desc: r.description, lang: r.language, url: r.html_url,
            meta: 'Updated ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) };
        });
        render(repos.length ? repos : fallbackRepos());
      })
      .catch(function () { clearTimeout(timer); render(fallbackRepos()); });
  }

  /* ---------- Journey ---------- */
  function renderJourney() {
    var ol = $('#timeline');
    ol.insertAdjacentHTML('beforeend', D.journey.map(function (j) {
      return '<li class="tl-item reveal"><span class="tl-node" aria-hidden="true"></span>' +
        '<article class="glass tl-card" data-spot><div class="tl-meta"><span class="tl-when">' + esc(j.when) + '</span><span class="badge">' + esc(j.kind) + '</span></div>' +
        '<h3>' + esc(j.title) + '</h3><p>' + esc(j.text) + '</p></article></li>';
    }).join(''));
  }

  function initTimelineFill() {
    var ol = $('#timeline'), fill = $('#tl-fill');
    if (!ol || !fill) return;
    var ticking = false;
    function update() {
      ticking = false;
      var r = ol.getBoundingClientRect(), vh = window.innerHeight;
      var k = Math.max(0, Math.min(1, (vh * .6 - r.top) / r.height));
      fill.style.height = (k * 100) + '%';
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Contact ---------- */
  var CONTACT_ICON = { Email: 'mail', Phone: 'phone', WhatsApp: 'chat', LinkedIn: 'linkedin', GitHub: 'github', Location: 'pin' };
  function renderContact() {
    $('#contact-list').innerHTML = D.contact.map(function (c) {
      var inner = '<span class="c-ico">' + icon(CONTACT_ICON[c.label] || 'ext') + '</span><span class="c-text"><small>' + esc(c.label) + '</small><span>' + esc(c.value) + '</span></span>';
      var ext = /^https?:/.test(c.href) ? ' target="_blank" rel="noopener"' : '';
      var row = c.href ? '<a class="c-row" href="' + esc(c.href) + '"' + ext + '>' + inner + '</a>' : '<div class="c-row">' + inner + '</div>';
      var copy = c.copy ? '<button type="button" class="copy-btn" data-copy="' + esc(c.value) + '" aria-label="Copy ' + esc(c.label.toLowerCase()) + ' address">' + icon('copy') + '</button>' : '';
      return '<li class="c-item">' + row + copy + '</li>';
    }).join('');

    $$('[data-copy]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-copy');
        var done = function () { toast('Copied: ' + v); };
        if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, function () { toast('Copy failed. Please select the text.'); });
        else {
          var ta = document.createElement('textarea'); ta.value = v; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); } catch (e) { toast('Copy failed. Please select the text.'); }
          ta.remove();
        }
      });
    });
  }

  function initForm() {
    var form = $('#contact-form'), note = $('#form-note'), btn = $('#send-btn');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      $$('input[required], textarea[required]', form).forEach(function (f) {
        var ok = f.value.trim() !== '' && (f.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
        f.setAttribute('aria-invalid', String(!ok));
        if (!ok && !bad) bad = f;
      });
      if (bad) { note.className = 'form-note err'; note.textContent = 'Please fill in every field with a valid email address.'; bad.focus(); return; }

      var data = new FormData(form);
      data.append('access_key', D.form.accessKey);
      data.append('from_name', 'Portfolio contact form');
      var label = btn.querySelector('span');
      btn.disabled = true; label.textContent = 'Sending...';
      note.className = 'form-note'; note.textContent = '';

      fetch(D.form.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.success !== false }; }); })
        .then(function (res) {
          if (res.ok) {
            note.className = 'form-note ok'; note.textContent = 'Thank you! Your message was sent successfully.';
            toast('Message delivered successfully!'); form.reset();
            $$('[aria-invalid]', form).forEach(function (f) { f.removeAttribute('aria-invalid'); });
          } else {
            note.className = 'form-note err'; note.textContent = 'Something went wrong. Please reach out directly via WhatsApp or email.';
          }
        })
        .catch(function () { note.className = 'form-note err'; note.textContent = 'Connection error. Please message directly on WhatsApp or email.'; })
        .then(function () { btn.disabled = false; label.textContent = 'Send message'; });
    });
  }

  /* ---------- Header / nav ---------- */
  function initHeader() {
    var header = $('.site-header'), burger = $('#burger'), nav = $('#nav'), toTop = $('#to-top');
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 10);
      toTop.classList.toggle('show', window.scrollY > 700);
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); burger.focus(); } });
    window.matchMedia('(min-width: 960px)').addEventListener('change', function (e) { if (e.matches) setOpen(false); moveIndicator(); });
  }

  function moveIndicator() {
    var ind = $('.nav-indicator'), active = $('.nav-link.active');
    if (!ind) return;
    if (!active) { ind.classList.remove('on'); return; }
    var list = $('#nav-list').getBoundingClientRect(), r = active.getBoundingClientRect();
    ind.style.width = (r.width - 24) + 'px';
    ind.style.transform = 'translateX(' + (r.left - list.left + 12) + 'px)';
    ind.classList.add('on');
  }

  function initActiveNav() {
    if (!('IntersectionObserver' in window)) return;
    var links = $$('.nav-link'), byId = {};
    links.forEach(function (l) { byId[l.getAttribute('href').slice(1)] = l; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove('active'); l.removeAttribute('aria-current'); });
        var link = byId[en.target.id];
        if (link) { link.classList.add('active'); link.setAttribute('aria-current', 'true'); }
        moveIndicator();
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    window.addEventListener('resize', moveIndicator);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);
  }

  /* ---------- Reveal ---------- */
  function initReveal() {
    var items = $$('.reveal');
    var onIn = function (el) {
      el.classList.add('in');
      if (el.id === 'skill-panels') { var p = $('.skill-panel:not([hidden])'); if (p) fillBars(p); }
    };
    if (reduceMotion || !('IntersectionObserver' in window)) { items.forEach(onIn); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { onIn(en.target); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Pointer effects (desktop only) ---------- */
  function initSpot(scope) {
    if (!finePointer) return;
    $$('[data-spot]', scope).forEach(function (el) {
      if (el._spot) return; el._spot = true;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  function initTilt() {
    if (reduceMotion || !finePointer) return;
    $$('[data-tilt]').forEach(function (card) {
      var raf = 0;
      card.addEventListener('pointermove', function (e) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          var r = card.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          card.style.transform = 'rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg) translateY(-6px)';
        });
      });
      card.addEventListener('pointerleave', function () { cancelAnimationFrame(raf); card.style.transform = ''; });
    });
  }

  /* ---------- Hero globe (js/hero-globe.js) ---------- */
  function initGlobe() {
    var canvas = $('#globe');
    if (!canvas || !window.HeroGlobe) return;
    var small = window.matchMedia('(max-width: 899px)').matches;
    var opts = {
      color: [0, 223, 255],   // neon cyan  #00DFFF
      accent: [23, 107, 206], // primary    #176BCE
      dots: 14000,
      base: true,
      rings: true,
      stars: true
    };
    if (small) {
      // Phones: the globe is a faint background here, so draw far less of it
      opts.dots = 4500;    // fewer land dots
      opts.maxDpr = 1.25;  // lower canvas resolution
      opts.fps = 30;       // half the frames
      opts.arcs = 10;      // fewer network arcs
      opts.rings = false;  // orbit rings are ~500 line draws per frame
      opts.stars = false;  // the page already has a star background
    }
    window.HeroGlobe(canvas, opts);
  }

  // Start the globe after the page has loaded and the browser is idle,
  // so building it never delays the first paint or the first tap.
  function scheduleGlobe() {
    var run = function () {
      if ('requestIdleCallback' in window) requestIdleCallback(initGlobe, { timeout: 1500 });
      else setTimeout(initGlobe, 200);
    };
    if (document.readyState === 'complete') run(); else window.addEventListener('load', run, { once: true });
  }

  /* ---------- Boot ---------- */
  scheduleGlobe();
  renderHero();
  renderMarquee();
  renderAbout();
  renderSkills();
  renderProjects();
  renderJourney();
  renderContact();
  initHeader();
  initActiveNav();
  initReveal();
  initSpot(document);
  initTilt();
  initSync();
  initTyping();
  initClock();
  initTimelineFill();
  initForm();
  loadStats();
  loadRepos();

  // Content above is rendered by JS, so a #section link opened directly lands too early: jump again.
  if (location.hash.length > 1) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) requestAnimationFrame(function () { target.scrollIntoView({ behavior: 'auto' }); });
  }
})();
