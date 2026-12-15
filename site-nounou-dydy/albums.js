(function () {
  var boxes = document.querySelectorAll('.albums');
  if (!boxes.length) return;
  var teaser = document.getElementById('home-albums');
  var MAX_PREVIEW = 8;

  function load() {
    // 1) albums.php (automatique si l'hébergement gère le PHP)  2) albums-data.js (généré par le script)
    return fetch('albums.php', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { if (!j || !j.albums) throw 0; return j.albums; })
      .catch(function () { return (window.ALBUMS_DATA && window.ALBUMS_DATA.albums) || []; });
  }

  function fmtDate(d) {
    if (!d) return '';
    var p = d.split('-'), o = { year: 'numeric' };
    if (p.length > 1) o.month = 'long';
    if (p.length > 2) o.day = 'numeric';
    var dt = new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
    return dt.toLocaleDateString('fr-FR', o);
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.textContent = html;
    return e;
  }

  // ---------- visionneuse ----------
  var lb, lbImg, lbCount, lbCap, current = [], idx = 0, startX = null;
  function buildLightbox() {
    lb = el('div', 'lightbox');
    lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.hidden = true;
    lbImg = el('img'); lbImg.alt = '';
    lbCap = el('div', 'lb-cap'); lbCount = el('div', 'lb-count');
    var close = el('button', 'lb-btn lb-close', '×'); close.setAttribute('aria-label', 'Fermer');
    var prev = el('button', 'lb-btn lb-prev', '‹'); prev.setAttribute('aria-label', 'Photo précédente');
    var next = el('button', 'lb-btn lb-next', '›'); next.setAttribute('aria-label', 'Photo suivante');
    lb.appendChild(lbImg); lb.appendChild(lbCap); lb.appendChild(lbCount);
    lb.appendChild(close); lb.appendChild(prev); lb.appendChild(next);
    document.body.appendChild(lb);
    close.onclick = closeLb; prev.onclick = function (e) { e.stopPropagation(); go(-1); };
    next.onclick = function (e) { e.stopPropagation(); go(1); };
    lb.onclick = function (e) { if (e.target === lb) closeLb(); };
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    });
    lb.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX; startX = null;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    });
  }
  function show() {
    var p = current[idx];
    lbImg.src = p.src; lbCap.textContent = p.title;
    lbCount.textContent = (idx + 1) + ' / ' + current.length;
  }
  function go(d) { idx = (idx + d + current.length) % current.length; show(); }
  function openLb(list, i) {
    if (!lb) buildLightbox();
    current = list; idx = i; show(); lb.hidden = false; document.body.classList.add('lb-open');
  }
  function closeLb() { lb.hidden = true; lbImg.src = ''; document.body.classList.remove('lb-open'); }

  // ---------- rendu ----------
  // modes : 'latest' = dernier album daté (accueil) ; 'dated' = albums datés (sorties) ;
  //         'fixed' = albums sans date (Activités, Ballades…), présentés à part
  function render(box, all) {
    var mode = box.getAttribute('data-mode') || 'all';
    var albums = all;
    if (mode === 'latest') albums = all.filter(function (a) { return a.date; }).slice(0, 1);
    else if (mode === 'dated') albums = all.filter(function (a) { return a.date; });
    else if (mode === 'fixed') albums = all.filter(function (a) { return !a.date; });

    box.innerHTML = '';
    var section = box.closest('section');
    if (!albums.length) {
      if (mode === 'fixed' || mode === 'latest') { if (section) section.hidden = true; return; }  // rien à montrer : on masque
      box.appendChild(el('p', 'albums-empty', 'Les premiers albums arrivent très bientôt — revenez après nos prochaines sorties !'));
      return;
    }
    if (section) section.hidden = false;

    albums.forEach(function (a) {
      var list = a.photos.map(function (f) { return { src: a.folder + '/' + f, title: a.title }; });
      var wrap = el('article', 'album');
      var head = el('div', 'album-head');
      head.appendChild(el('h3', null, a.title));
      var meta = [fmtDate(a.date), a.photos.length + (a.photos.length > 1 ? ' photos' : ' photo')].filter(Boolean).join(' · ');
      head.appendChild(el('span', 'album-meta', meta));
      wrap.appendChild(head);

      var grid = el('div', 'album-grid');
      var limit = mode === 'latest' ? 4 : MAX_PREVIEW;
      list.forEach(function (p, i) {
        var b = el('button', 'thumb' + (i >= limit ? ' extra' : ''));
        b.type = 'button'; b.setAttribute('aria-label', a.title + ' — photo ' + (i + 1));
        var im = el('img'); im.src = p.src; im.alt = a.title + ' (photo ' + (i + 1) + ')'; im.loading = 'lazy'; im.decoding = 'async';
        b.appendChild(im); b.onclick = function () { openLb(list, i); };
        grid.appendChild(b);
      });
      wrap.appendChild(grid);
      if (list.length > limit) {
        var more = el('button', 'btn btn-secondary album-more', 'Voir les ' + list.length + ' photos');
        more.type = 'button';
        more.onclick = function () {
          var open = grid.classList.toggle('open');
          more.textContent = open ? 'Réduire' : 'Voir les ' + list.length + ' photos';
        };
        wrap.appendChild(more);
      }
      box.appendChild(wrap);
    });
  }
  load().then(function (albums) { boxes.forEach(function (b) { render(b, albums); }); });
})();
