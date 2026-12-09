/* Kai-web · Detalhes — janelas de Vento e de Clima (mesmo tamanho e transição do mini mapa).
 *
 * Componente isolado: não conhece unidades, spots nem dados. Quem usa entrega, já convertidos:
 *   Detalhes.init({ root, embed, openers: { wind: el, clima: el }, source: function (kind) -> dados|null,
 *                   beforeOpen: function () })
 *   Detalhes.open(kind) · close() · refresh()
 *
 * `source('wind')`  -> { place, lat, lng, speedUnit, kite, now:{v,gust,dir,cls}, hours:[{hour,v,dir,cls,kite}],
 *                        days:[{label,max,cls}], windy:{ zoom, overlay, metricWind, metricTemp } }
 * `source('clima')` -> { place, temp, feels, cond, min, max, unit, uv, uvText, feelsText, summary,
 *                        hours:[{label,temp,rain}], days:[{label,rain,min,max,current}], windy:{...} }
 * Só usa os tokens de tema do Kai (nenhuma cor fixa). */
(function () {
  'use strict';
  var O, panel, scrim, els = {}, kind = null, selHour = 0, lastUrl = '', opener = null;

  function h(tag, cls, kids) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    for (var i = 2; i < arguments.length; i++) {
      var k = arguments[i];
      if (k == null || k === false) continue;
      e.append(k.nodeType ? k : document.createTextNode(String(k)));
    }
    return e;
  }
  var NS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) e.append(arguments[i]);
    return e;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function r0(v) { return String(Math.round(v)); }
  function r1(v) { return (Math.round(v * 10) / 10).toFixed(1).replace('.', ','); }
  var DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
  function dirName(d) { return DIRS[Math.round((((d % 360) + 360) % 360) / 22.5) % 16]; }

  var ICON = {
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    wind: '<path d="M3 9h11a3 3 0 10-3-3M3 15h15a3 3 0 11-3 3M3 12h7"/>',
    drop: '<path d="M12 3s6 6.4 6 11a6 6 0 11-12 0c0-4.6 6-11 6-11z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
    cloud: '<path d="M7 18a4 4 0 010-8 5.5 5.5 0 0110.6 1.5A3.3 3.3 0 0117 18z"/>',
    part: '<circle cx="8.5" cy="8" r="3"/><path d="M8.5 2v1.2M2.5 8h1.2M4.3 3.8l.9.9M12.7 3.8l-.9.9"/><path d="M9 19a3.5 3.5 0 010-7 5 5 0 019.6 1.4A2.8 2.8 0 0118 19z"/>',
    rain: '<path d="M7 14a4 4 0 010-8 5.5 5.5 0 0110.6 1.5A3.3 3.3 0 0117 14z"/><path d="M9 17l-1 3M13 17l-1 3M17 17l-1 3"/>',
    storm: '<path d="M7 13a4 4 0 010-8 5.5 5.5 0 0110.6 1.5A3.3 3.3 0 0117 13z"/><path d="M12 13l-2 4h3l-2 4"/>',
    fog: '<path d="M4 9h16M3 13h18M6 17h12"/>',
    snow: '<path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>'
  };
  function icon(name, size, cls) {
    var s = sv('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', 'class': cls || '' });
    s.innerHTML = ICON[name]; // texto fixo deste arquivo
    return s;
  }
  function skyIcon(c) {
    c = (c || '').toLowerCase();
    if (/trovoada|tempestade/.test(c)) return 'storm';
    if (/chuva|pancada|garoa/.test(c)) return 'rain';
    if (/neve/.test(c)) return 'snow';
    if (/neblina|nevoeiro/.test(c)) return 'fog';
    if (/parcial|poucas/.test(c)) return 'part';
    if (/nublado|encoberto/.test(c)) return 'cloud';
    return 'sun';
  }

  /* ---------- Windy embutido ---------- */
  function windyUrl(w, lat, lng) {
    var q = ['lat=' + lat, 'lon=' + lng, 'detailLat=' + lat, 'detailLon=' + lng, 'width=650', 'height=450', 'zoom=' + (w.zoom || 8),
      'level=surface', 'overlay=' + (w.overlay || 'wind'), 'product=ecmwf', 'menu=', 'message=true', 'marker=true', 'calendar=now',
      'pressure=', 'type=map', 'location=coordinates', 'detail=', 'metricWind=' + (w.metricWind || 'kt'),
      'metricTemp=' + encodeURIComponent(w.metricTemp || '°C'), 'radarRange=-1'];
    return 'https://embed.windy.com/embed2.html?' + q.join('&');
  }
  function mapBox(d) {
    var box = els.map; box.textContent = '';
    var url = windyUrl(d.windy || {}, d.lat, d.lng);
    if (O.embed) {
      var f = h('iframe', 'dp-frame');
      f.title = 'Mapa do Windy: ' + (d.kind === 'wind' ? 'vento' : 'temperatura') + ' em ' + d.place;
      f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.src = url;
      box.append(f);
    } else {
      var a = h('a', 'dp-link', icon('ext', 16), ' Abrir o mapa no Windy');
      a.href = 'https://www.windy.com/' + d.lat + '/' + d.lng + '?' + d.lat + ',' + d.lng + ',8'; a.target = '_blank'; a.rel = 'noopener';
      box.append(h('div', 'dp-nomap', h('p', '', 'O mapa do Windy aparece no site publicado.'), a));
    }
    lastUrl = url;
  }

  /* ---------- VENTO ---------- */
  function arrow(dir, size) {
    return sv('svg', { viewBox: '-20 -20 40 40', width: size, height: size, 'class': 'dp-arrow', role: 'img', 'aria-label': 'Vento de ' + dirName(dir) },
      sv('circle', { r: 18, 'class': 'ring' }),
      sv('g', { transform: 'rotate(' + (dir + 180) + ')' }, sv('polygon', { points: '0,-12 5,-2 1.6,-2 1.6,11 -1.6,11 -1.6,-2 -5,-2', 'class': 'ar' })));
  }
  function periods(hours) {
    var defs = [['Madrugada', 0, 6], ['Manhã', 6, 12], ['Tarde', 12, 18], ['Noite', 18, 24]], out = [];
    defs.forEach(function (p) {
      var hs = hours.filter(function (x) { return x.hour >= p[1] && x.hour < p[2]; });
      if (!hs.length) return;
      var sum = 0, mx = 0, sx = 0, sy = 0;
      hs.forEach(function (x) { sum += x.v; mx = Math.max(mx, x.v); sx += Math.sin(x.dir * Math.PI / 180); sy += Math.cos(x.dir * Math.PI / 180); });
      out.push({ name: p[0], avg: sum / hs.length, max: mx, dir: (Math.atan2(sx, sy) * 180 / Math.PI + 360) % 360, cls: hs[0].cls });
    });
    return out;
  }
  function renderWind(d) {
    var n = d.now, u = d.speedUnit, info = els.info; info.textContent = '';
    info.append(
      h('div', 'dp-hero ' + n.cls,
        arrow(n.dir, 64),
        h('div', 'dp-big', h('b', '', r0(n.v)), h('small', '', ' ' + u))),
      h('div', 'dp-l1', 'Rajada ' + r0(n.gust) + ' ' + u + ' · de ' + dirName(n.dir)),
      h('div', 'dp-l2', 'Vento médio; rajada é o pico'));

    /* gráfico interativo: próximas 24 h */
    var H = d.hours, W = 288, HT = 112, bw = W / H.length, mx = Math.max.apply(null, H.map(function (x) { return x.v; }).concat([1]));
    if (selHour >= H.length) selHour = 0;
    var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + (HT + 16), 'class': 'dp-chart', 'aria-hidden': 'true' });
    var bars = [];
    H.forEach(function (x, i) {
      var bh = Math.max(3, x.v / mx * (HT - 14));
      var g = sv('g', { 'class': 'dp-bar ' + x.cls + (i === selHour ? ' sel' : '') });
      g.append(sv('rect', { x: i * bw + 1, y: HT - bh, width: Math.max(2, bw - 2), height: bh, rx: 2 }));
      if (i % 3 === 0) { var t = sv('text', { x: i * bw + bw / 2, y: HT + 12, 'text-anchor': 'middle' }); t.textContent = pad(x.hour) + 'h'; g.append(t); }
      svg.append(g); bars.push(g);
    });
    var slider = h('div', 'dp-slider', svg);
    slider.tabIndex = 0; slider.setAttribute('role', 'slider');
    slider.setAttribute('aria-label', 'Vento hora a hora. Use as setas para trocar a hora.');
    slider.setAttribute('aria-valuemin', '0'); slider.setAttribute('aria-valuemax', String(H.length - 1));
    var detail = h('div', 'dp-hd');
    function paintHour() {
      var x = H[selHour];
      bars.forEach(function (b, i) { b.classList.toggle('sel', i === selHour); });
      slider.setAttribute('aria-valuenow', String(selHour));
      slider.setAttribute('aria-valuetext', pad(x.hour) + 'h: ' + r0(x.v) + ' ' + u + ' de ' + dirName(x.dir));
      detail.textContent = '';
      detail.append(
        h('div', 'dp-hh', selHour === 0 ? 'Agora · ' + pad(x.hour) + ':00' : pad(x.hour) + ':00'),
        h('div', 'dp-grid',
          item('Vento', r0(x.v) + ' ' + u, x.cls),
          item('Direção', dirName(x.dir) + ' · ' + r0(x.dir) + '°'),
          selHour === 0 ? item('Rajada', r0(n.gust) + ' ' + u) : null,
          d.kite ? item('Vela ideal', x.kite + ' m²') : null));
    }
    function pick(ev) {
      var r = svg.getBoundingClientRect(); if (!r.width) return;
      var i = Math.max(0, Math.min(H.length - 1, Math.floor((ev.clientX - r.left) / r.width * H.length)));
      if (i !== selHour) { selHour = i; paintHour(); }
    }
    slider.addEventListener('pointermove', pick);
    slider.addEventListener('pointerdown', pick);
    slider.addEventListener('keydown', function (e) {
      var k = e.key, i = selHour;
      if (k === 'ArrowRight' || k === 'ArrowUp') i++; else if (k === 'ArrowLeft' || k === 'ArrowDown') i--;
      else if (k === 'Home') i = 0; else if (k === 'End') i = H.length - 1; else return;
      e.preventDefault(); selHour = Math.max(0, Math.min(H.length - 1, i)); paintHour();
    });
    paintHour();
    info.append(h('h3', 'dp-h', 'Vento por hora'), slider, detail);

    var pr = periods(H);
    if (pr.length) {
      var grid = h('div', 'dp-periods');
      pr.forEach(function (p) {
        grid.append(h('div', 'dp-pt ' + p.cls, h('div', 'dp-n', p.name), h('div', 'dp-v', r0(p.avg) + ' ' + u), h('div', 'dp-s', 'máx. ' + r0(p.max) + ' · ' + dirName(p.dir))));
      });
      info.append(h('h3', 'dp-h', 'Por período'), grid);
    }
    if (d.days && d.days.length) {
      var ul = h('ul', 'dp-days');
      d.days.forEach(function (x) { ul.append(h('li', x.cls, h('span', '', x.label), h('b', '', 'até ' + r0(x.max) + ' ' + u))); });
      info.append(h('h3', 'dp-h', 'Próximos dias'), ul);
    }
  }
  function item(label, value, cls) {
    return h('div', 'dp-it' + (cls ? ' ' + cls : ''), h('span', 'dp-l', label), h('b', 'dp-v', value));
  }

  /* ---------- CLIMA ---------- */
  function renderClima(d) {
    var info = els.info, un = d.unit; info.textContent = '';
    info.append(
      h('div', 'dp-hero', icon(skyIcon(d.cond), 44, 'dp-sky'), h('div', 'dp-big', h('b', '', r0(d.temp) + un))),
      h('div', 'dp-l1', d.cond),
      h('div', 'dp-l2', 'Máx. ' + r0(d.max) + un + '  Mín. ' + r0(d.min) + un),
      h('p', 'dp-sum', d.summary));
    var row = h('div', 'dp-hours');
    d.hours.forEach(function (x) {
      row.append(h('div', 'dp-hc', h('span', 'dp-a', x.label), icon('drop', 16, 'dp-dr'), h('span', 'dp-r', r0(x.rain) + '%'), h('b', 'dp-t', r0(x.temp) + un)));
    });
    info.append(h('h3', 'dp-h', 'Previsão por hora'), row);

    var lo = Math.min.apply(null, d.days.map(function (x) { return x.min; })), hi = Math.max.apply(null, d.days.map(function (x) { return x.max; })), span = Math.max(1, hi - lo);
    var ul = h('ul', 'dp-week');
    d.days.forEach(function (x) {
      var a = (x.min - lo) / span * 100, b = (x.max - lo) / span * 100;
      var bar = h('span', 'dp-rb', h('i', '', ''));
      bar.firstChild.style.left = a + '%'; bar.firstChild.style.width = Math.max(b - a, 4) + '%';
      if (x.current != null) { var dot = h('em', ''); dot.style.left = ((x.current - lo) / span * 100) + '%'; bar.append(dot); }
      ul.append(h('li', '', h('span', 'dp-dw', x.label), h('span', 'dp-rp', icon('drop', 13, 'dp-dr'), r0(x.rain) + '%'), h('span', 'dp-mn', r0(x.min) + un), bar, h('span', 'dp-mx', r0(x.max) + un)));
    });
    info.append(h('h3', 'dp-h', 'Próximos ' + d.days.length + ' dias'), ul);

    info.append(h('div', 'dp-stats',
      h('div', 'dp-st', h('span', 'dp-l', 'Índice UV'), h('b', 'dp-v', String(d.uv)), h('span', 'dp-s', d.uvText)),
      h('div', 'dp-st', h('span', 'dp-l', 'Sensação'), h('b', 'dp-v', r0(d.feels) + un), h('span', 'dp-s', d.feelsText))));
  }

  /* ---------- painel ---------- */
  function build() {
    scrim = h('div', 'dp-scrim');
    panel = h('aside', 'dp');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-hidden', 'true'); panel.inert = true;
    els.title = h('h2', 'dp-title', ''); els.title.id = 'dp-title'; panel.setAttribute('aria-labelledby', 'dp-title');
    els.place = h('div', 'dp-place', '');
    els.close = h('button', 'dp-x', icon('close', 20)); els.close.type = 'button'; els.close.setAttribute('aria-label', 'Fechar');
    els.info = h('div', 'dp-info'); els.map = h('div', 'dp-map');
    panel.append(h('div', 'dp-top', h('div', 'dp-tt', els.title, els.place), els.close), h('div', 'dp-body', els.info, els.map));
    O.root.append(scrim, panel);
    scrim.addEventListener('click', close); els.close.addEventListener('click', close);
    document.addEventListener('keydown', onKey, true);
  }
  function onKey(e) {
    if (!panel || !panel.classList.contains('on')) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = [].slice.call(panel.querySelectorAll('button,a[href],iframe,[tabindex="0"]')).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (!panel.contains(a)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  }
  function render(keepMap) {
    var d = O.source(kind);
    if (!d) { els.info.textContent = ''; els.info.append(h('p', 'dp-l2', 'Sem dados para este spot agora.')); return; }
    d.kind = kind;
    els.title.textContent = kind === 'wind' ? 'Vento' : 'Clima';
    els.place.textContent = d.place;
    panel.classList.toggle('k-wind', kind === 'wind'); panel.classList.toggle('k-clima', kind === 'clima');
    var top = els.info.scrollTop;
    if (kind === 'wind') renderWind(d); else renderClima(d);
    els.info.scrollTop = top;
    var url = windyUrl(d.windy || {}, d.lat, d.lng);
    if (!keepMap || url !== lastUrl || !els.map.firstChild) mapBox(d);
  }
  function open(k, from) {
    if (!panel) return;
    if (O.beforeOpen) O.beforeOpen();
    if (kind !== k) selHour = 0;
    kind = k; opener = from || O.openers[k] || null;
    render(false);
    panel.inert = false; panel.removeAttribute('aria-hidden'); panel.classList.add('on'); scrim.classList.add('on');
    Object.keys(O.openers).forEach(function (n) { if (O.openers[n]) O.openers[n].setAttribute('aria-expanded', n === k ? 'true' : 'false'); });
    setTimeout(function () { els.close.focus(); }, 60);
  }
  function close() {
    if (!panel || !panel.classList.contains('on')) return;
    var had = panel.contains(document.activeElement);
    panel.classList.remove('on'); scrim.classList.remove('on'); panel.inert = true; panel.setAttribute('aria-hidden', 'true');
    Object.keys(O.openers).forEach(function (n) { if (O.openers[n]) O.openers[n].setAttribute('aria-expanded', 'false'); });
    els.map.textContent = ''; lastUrl = ''; /* descarrega o Windy ao fechar */
    if (had && opener && opener.focus) opener.focus();
  }
  function refresh() { if (panel && panel.classList.contains('on')) render(true); }
  function isOpen() { return !!(panel && panel.classList.contains('on')); }

  function init(o) {
    O = o; O.openers = O.openers || {};
    build();
    Object.keys(O.openers).forEach(function (k) {
      var el = O.openers[k]; if (!el) return;
      el.setAttribute('aria-haspopup', 'dialog'); el.setAttribute('aria-expanded', 'false');
      el.addEventListener('click', function () { if (isOpen() && kind === k) close(); else open(k, el); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (isOpen() && kind === k) close(); else open(k, el); }
      });
    });
  }
  window.Detalhes = { init: init, open: open, close: close, refresh: refresh, isOpen: isOpen };
})();
