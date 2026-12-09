/* Kai-web · MiniMapa — painel com mini mapa em globo (componente isolado).
 *
 *   MiniMapa.init({
 *     root:    elemento que carrega os tokens de tema (o mesmo da aparência ativa),
 *     opener:  botão que abre o painel,
 *     spots:   function () -> [{id, name, region, lat, lng, cam}]   (lista única do Kai),
 *     seed:    function () -> favoritos iniciais (usado só na 1ª vez),
 *     store:   { load(): array|null, save(array) }  (padrão: localStorage; troque por Supabase depois)
 *   })
 *
 * O MapLibre só é baixado na 1ª abertura. Cores vêm dos tokens CSS do tema. */
(function () {
  var LIB = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl';
  var O, panel, scrim, els = {}, favs = [], current = null;
  var map = null, ready = false, selMarker = null, favMarkers = [], opened = false, loading = null;
  var st = { local: [], remote: [], loading: false, err: false, idx: -1 }, deb, seq = 0;

  var norm = function (s) { return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var same = function (a, b) { return a.id && a.id === b.id || (Math.abs(a.lat - b.lat) < 1e-4 && Math.abs(a.lng - b.lng) < 1e-4); };
  var isFav = function (s) { return favs.some(function (f) { return same(f, s); }); };
  var reduced = function () { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  function h(tag, cls) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) e.append(arguments[i]);
    return e;
  }
  function svg(inner, w, fill) {
    var d = document.createElement('div');
    d.innerHTML = '<svg viewBox="0 0 24 24" width="' + w + '" height="' + w + '" fill="' + (fill || 'none') + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
    return d.firstChild;
  }
  var STAR = '<path d="M12 17.3l-5.8 3.4 1.6-6.5L2.7 9.7l6.7-.6L12 3l2.6 6.1 6.7.6-5.1 4.5 1.6 6.5z"/>';
  var tok = function (n) { return getComputedStyle(panel).getPropertyValue(n).trim(); };

  /* ---------- favoritos (guardados no navegador; o `store` pode ser trocado) ---------- */
  var KEY = 'kai.favs';
  var localStore = {
    load: function () { try { var v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : null; } catch (e) { return null; } },
    save: function (l) { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) { /* sem armazenamento */ } }
  };

  /* ---------- DOM ---------- */
  function build() {
    scrim = h('div', 'mm-scrim');
    panel = h('aside', 'mm');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Mini mapa dos favoritos');
    panel.inert = true;
    els.q = h('input'); els.q.type = 'search'; els.q.placeholder = 'Buscar praia ou spot…'; els.q.autocomplete = 'off'; els.q.spellcheck = false; els.q.setAttribute('aria-label', 'Buscar praia ou spot');
    var search = h('label', 'mm-search', svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', 18), els.q);
    els.locate = h('button', 'mm-ib', svg('<path d="M3 11l18-8-8 18-2-8-8-2z"/>', 20, 'currentColor'));
    els.locate.type = 'button'; els.locate.setAttribute('aria-label', 'Usar minha localização'); els.locate.title = 'Usar minha localização';
    els.close = h('button', 'mm-ib', svg('<path d="M6 6l12 12M18 6L6 18"/>', 18));
    els.close.type = 'button'; els.close.setAttribute('aria-label', 'Fechar o mini mapa'); els.close.title = 'Fechar';
    els.results = h('div', 'mm-results'); els.results.setAttribute('role', 'listbox'); els.results.setAttribute('aria-label', 'Resultados da busca');
    var top = h('div', 'mm-top', search, els.locate, els.close, els.results);

    els.list = h('div', 'mm-list'); els.list.setAttribute('aria-label', 'Spots favoritos');
    els.map = h('div', 'mm-map');
    els.err = h('div', 'mm-err'); els.err.setAttribute('role', 'status');
    els.reset = h('button', 'mm-reset', svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', 14), 'Ver planeta');
    els.reset.type = 'button';
    els.name = h('div', 'nm'); els.meta = h('span', 'loc');
    els.live = h('span', 'mm-live', h('span', 'mm-cam'), 'ao vivo'); els.live.hidden = true;
    els.fav = h('button', 'mm-fav'); els.fav.type = 'button';
    els.card = h('div', 'mm-spot', h('div', 'info', els.name, h('div', 'mt', els.meta, els.live)), els.fav); els.card.hidden = true;
    var globe = h('div', 'mm-globe', els.map, els.err, els.reset, els.card);
    els.toast = h('div', 'mm-toast'); els.toast.setAttribute('role', 'status');
    panel.append(top, h('div', 'mm-body', els.list, globe), els.toast);
    O.root.append(scrim, panel);
  }
  function toast(msg) { els.toast.textContent = msg; els.toast.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { els.toast.classList.remove('on'); }, 2200); }

  /* ---------- abrir / fechar ---------- */
  function open() {
    if (!panel) return;
    panel.inert = false; panel.classList.add('on'); scrim.classList.add('on');
    if (O.opener) O.opener.setAttribute('aria-expanded', 'true');
    setTimeout(function () { els.q.focus({ preventScroll: true }); }, reduced() ? 0 : 60);
    if (!opened) { opened = true; initMap(); }
    setTimeout(function () { if (map) map.resize(); }, reduced() ? 0 : 520);
  }
  function close() {
    if (!panel || !panel.classList.contains('on')) return;
    panel.classList.remove('on'); scrim.classList.remove('on'); panel.inert = true; hideResults();
    if (O.opener) { O.opener.setAttribute('aria-expanded', 'false'); O.opener.focus({ preventScroll: true }); }
  }
  function onKey(e) {
    if (!panel.classList.contains('on')) return;
    if (e.key === 'Escape') { e.stopPropagation(); if (els.results.classList.contains('on')) hideResults(); else close(); return; }
    if (e.key === 'Tab') {   /* mantém o foco dentro do painel */
      var f = Array.prototype.slice.call(panel.querySelectorAll('button,input,[tabindex="0"]')).filter(function (x) { return !x.disabled && x.offsetParent !== null; });
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); }
    }
  }

  /* ---------- lista, cartão e favoritar ---------- */
  function renderList() {
    var el = els.list; el.replaceChildren(h('h3', '', 'Favoritos'));
    if (!favs.length) el.append(h('div', 'mm-empty', 'Nenhum favorito ainda. Busque um spot e toque em “Incluir nos favoritos”.'));
    favs.forEach(function (s) {
      var b = h('button', 'mm-item' + (current && same(current, s) ? ' act' : ''), h('span', 'mm-cam' + (s.cam ? '' : ' off')),
        h('span', '', h('div', 'n', s.name), h('div', 'r', s.region || '')));
      b.type = 'button'; b.onclick = function () { select(s); };
      el.append(b);
    });
    renderFavMarkers();
  }
  function renderCard() {
    if (!current) { els.card.hidden = true; return; }
    els.card.hidden = false;
    els.name.textContent = current.name;
    els.meta.textContent = (current.region ? current.region + ' · ' : '') + current.lat.toFixed(3) + ', ' + current.lng.toFixed(3);
    els.live.hidden = !current.cam;
    var fav = isFav(current);
    els.fav.className = 'mm-fav' + (fav ? ' is' : '');
    els.fav.replaceChildren(svg(STAR, 18, fav ? 'currentColor' : 'none'), h('span', '', fav ? 'Nos favoritos' : 'Incluir nos favoritos'));
  }
  function toggleFav() {
    if (!current) return;
    if (isFav(current)) { favs = favs.filter(function (f) { return !same(f, current); }); toast('Removido dos favoritos'); }
    else { var c = {}; for (var k in current) c[k] = current[k]; if (!c.id) c.id = 'u' + Date.now(); favs.push(c); current = c; toast('Incluído nos favoritos'); }
    O.store.save(favs); renderCard(); renderList();
    if (O.onChange) O.onChange(favs.slice());
  }

  /* ---------- mapa (MapLibre, carregado só na 1ª abertura) ---------- */
  function loadLib() {
    if (window.maplibregl) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (ok, fail) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = (O.libBase || LIB) + '.css'; document.head.appendChild(l);
      var s = document.createElement('script'); s.src = (O.libBase || LIB) + '.js'; s.onload = ok; s.onerror = function () { loading = null; fail(new Error('lib')); };
      document.head.appendChild(s);
    });
    return loading;
  }
  function mapStyle() {
    return {
      version: 8, projection: { type: 'globe' },
      sources: {
        sat: { type: 'raster', tileSize: 256, maxzoom: 19, attribution: 'Imagem © Esri, Maxar, Earthstar Geographics', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'] },
        lab: { type: 'raster', tileSize: 256, maxzoom: 17, tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'] }
      },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': tok('--panel') } },
        { id: 'sat', type: 'raster', source: 'sat' },
        { id: 'lab', type: 'raster', source: 'lab', paint: { 'raster-opacity': 0.8 } }
      ],
      sky: skyFor()
    };
  }
  function skyFor() {
    return { 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0], 'sky-color': tok('--acc'), 'horizon-color': tok('--sel'),
      'fog-color': tok('--pop'), 'sky-horizon-blend': 0.5, 'horizon-fog-blend': 0.5, 'fog-ground-blend': 0.2 };
  }
  function themeMap() {   /* trocou a aparência com o painel aberto: repinta o globo na hora */
    if (!map || !ready) return;
    try { map.setPaintProperty('bg', 'background-color', tok('--panel')); if (map.setSky) map.setSky(skyFor()); } catch (e) { /* ok */ }
  }
  function initMap() {
    els.err.textContent = 'Carregando o mapa…'; els.err.classList.add('on');
    loadLib().then(function () {
      els.err.classList.remove('on');
      map = new maplibregl.Map({ container: els.map, style: mapStyle(), center: [-150, 18], zoom: 1.35, pitch: 0, bearing: 0, maxPitch: 75, attributionControl: { compact: true } });
      map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
      map.on('load', function () {
        ready = true; renderFavMarkers(); map.resize();
        setTimeout(function () { select(current || favs[0] || null); }, 700);
      });
      map.on('error', function (e) { if (e && e.error && /Failed to fetch|NetworkError/i.test(String(e.error.message))) console.warn('Tile indisponível', e.error.message); });
    }).catch(function () {
      els.err.textContent = 'Não foi possível carregar o mapa (sem conexão). A busca e os favoritos continuam funcionando.'; els.err.classList.add('on');
    });
  }
  function mk(cls, s) {
    var d = h('div', 'mm-mk' + (cls ? ' ' + cls : '')); d.title = s.name; return d;
  }
  function renderFavMarkers() {
    favMarkers.forEach(function (m) { m.remove(); }); favMarkers = [];
    if (!ready) return;
    favs.forEach(function (s) {
      var el = mk('', s); el.onclick = function (e) { e.stopPropagation(); select(s); };
      favMarkers.push(new maplibregl.Marker({ element: el }).setLngLat([s.lng, s.lat]).addTo(map));
    });
  }
  function select(s) {
    if (!s) return;
    current = s; renderCard(); renderList(); hideResults();
    if (!ready) return;
    if (selMarker) selMarker.remove();
    selMarker = new maplibregl.Marker({ element: mk('sel', s) }).setLngLat([s.lng, s.lat]).addTo(map);
    var to = { center: [s.lng, s.lat], zoom: 14.2, pitch: 55, bearing: -20 };
    if (reduced()) map.jumpTo(to);   /* sem voo animado: salto direto */
    else map.flyTo({ center: to.center, zoom: to.zoom, pitch: to.pitch, bearing: to.bearing, duration: 4200, curve: 1.7, essential: true });
  }
  function overview() {
    if (!ready) return;
    var to = { center: current ? [current.lng, current.lat] : [-45, -15], zoom: 1.4, pitch: 0, bearing: 0 };
    if (reduced()) map.jumpTo(to); else map.flyTo({ center: to.center, zoom: to.zoom, pitch: 0, bearing: 0, duration: 2600, essential: true });
  }

  /* ---------- localização ---------- */
  function locate() {
    if (!navigator.geolocation) { toast('Geolocalização não disponível neste navegador'); return; }
    var b = els.locate; b.classList.add('spin', 'on');
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = pos.coords.latitude, lng = pos.coords.longitude, name = 'Minha localização', region = '';
      fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&accept-language=pt-BR&lat=' + lat + '&lon=' + lng)
        .then(function (r) { return r.json(); })
        .then(function (j) { var a = j.address || {}; name = a.suburb || a.neighbourhood || a.village || a.town || a.city || name; region = [a.city || a.town || a.municipality, a.state].filter(Boolean).join(', '); })
        .catch(function () { /* mantém o nome genérico */ })
        .then(function () { b.classList.remove('spin'); select({ id: null, name: name, region: region, lat: lat, lng: lng, cam: null }); });
    }, function (err) {
      b.classList.remove('spin', 'on');
      toast(err.code === 1 ? 'Permissão de localização negada' : 'Não consegui obter a localização');
    }, { enableHighAccuracy: true, timeout: 10000 });
  }

  /* ---------- busca: 1) spots do Kai  2) qualquer lugar ---------- */
  function hideResults() { els.results.classList.remove('on'); st.idx = -1; }
  function pool() {
    var all = O.spots(), extra = favs.filter(function (f) { return !all.some(function (s) { return s.id === f.id; }); });
    return all.concat(extra);
  }
  function onInput() {
    clearTimeout(deb); var v = els.q.value.trim();
    if (v.length < 2) { hideResults(); return; }
    var nv = norm(v);
    st.local = pool().filter(function (s) { return norm(s.name + ' ' + s.region).indexOf(nv) >= 0; }).slice(0, 6);
    st.remote = []; st.loading = true; st.err = false; st.idx = -1; renderResults();
    deb = setTimeout(function () { remote(v); }, 450);
  }
  function onSearchKey(e) {
    var all = st.local.concat(st.remote);
    if (e.key === 'ArrowDown') { st.idx = Math.min(all.length - 1, st.idx + 1); renderResults(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { st.idx = Math.max(0, st.idx - 1); renderResults(); e.preventDefault(); }
    else if (e.key === 'Enter') { var s = all[Math.max(0, st.idx)]; if (s) pick(s); }
  }
  function remote(v) {
    var my = ++seq;
    fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=pt-BR&q=' + encodeURIComponent(v))
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (my !== seq) return;
        st.remote = j.map(function (x) {
          var p = x.display_name.split(',').map(function (t) { return t.trim(); });
          return { id: 'osm' + x.place_id, name: x.name || p[0], region: p.slice(1, 4).join(', '), lat: +x.lat, lng: +x.lon, cam: null };
        });
      })
      .catch(function () { if (my === seq) { st.remote = []; st.err = true; } })
      .then(function () { if (my !== seq) return; st.loading = false; renderResults(); });
  }
  function row(s, i) {
    var b = h('button', 'mm-res' + (i === st.idx ? ' act' : ''), h('span', 'mm-cam' + (s.cam ? '' : ' off')),
      h('div', 't', h('div', '', s.name), h('small', '', s.region || '')));
    b.type = 'button'; b.setAttribute('role', 'option'); b.onclick = function () { pick(s); }; return b;
  }
  function renderResults() {
    var box = els.results; box.replaceChildren(); box.classList.add('on'); var i = 0;
    if (st.local.length) { box.append(h('div', 'mm-rh', 'Seus spots')); st.local.forEach(function (s) { box.append(row(s, i++)); }); }
    box.append(h('div', 'mm-rh', 'Outros lugares'));
    if (st.loading) box.append(h('div', 'mm-note', 'Buscando…'));
    else if (st.remote.length) st.remote.forEach(function (s) { box.append(row(s, i++)); });
    else box.append(h('div', 'mm-note', st.err ? 'Sem conexão com o buscador.' : 'Nada encontrado.'));
  }
  function pick(s) { els.q.value = ''; els.q.blur(); select(s); }

  /* ---------- início ---------- */
  function init(o) {
    O = o; O.store = O.store || localStore;
    favs = O.store.load();
    if (!favs) { favs = (O.seed ? O.seed() : []) || []; if (favs.length) O.store.save(favs); }
    build();
    O.opener.setAttribute('aria-haspopup', 'dialog'); O.opener.setAttribute('aria-expanded', 'false');
    O.opener.addEventListener('click', open);
    scrim.addEventListener('click', close); els.close.addEventListener('click', close);
    els.reset.addEventListener('click', overview); els.locate.addEventListener('click', locate); els.fav.addEventListener('click', toggleFav);
    els.q.addEventListener('input', onInput); els.q.addEventListener('keydown', onSearchKey);
    panel.addEventListener('click', function (e) { if (!e.target.closest('.mm-top')) hideResults(); });
    document.addEventListener('keydown', onKey, true);
    try { new MutationObserver(themeMap).observe(O.root, { attributes: true, attributeFilter: ['class', 'style'] }); } catch (e) { /* ok */ }
    renderList(); renderCard();
  }
  function reload() {   /* os favoritos foram apagados fora do painel (Apagar minha conta) */
    favs = O.store.load() || (O.seed ? O.seed() : []) || []; current = null;
    if (favs.length) O.store.save(favs);
    renderCard(); renderList();
  }
  window.MiniMapa = { init: init, open: open, close: close, reload: reload, favorites: function () { return favs.slice(); } };
})();
