/* Kai-web · interface. Roda no site independente (com js/shim.js) e no artefato (com o runtime `dash`). */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var EMBED = !!(window.dash && window.dash.standalone);
  var S = { spot: 'banzai', q: '', hm: 'wave_height', hv: 'chart', dd: 5, dm: 'wave_max', msg: '', sound: false, ftab: 'fav' };
  var ANIM = true, DUR = 700;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function h(tag, cls) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) e.append(arguments[i]);
    return e;
  }
  function sv(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) e.append(arguments[i]);
    return e;
  }
  function mark(e, src, field, row) {
    e.setAttribute('data-source', src); e.setAttribute('data-field', field);
    e.setAttribute('data-row', String(row || 0)); return e;
  }
  function val(src, field, text, row, cls) { return mark(h('span', cls || 'val', text), src, field, row); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ================= preferências ================= */
  var DEF = {
    mode: 'light', surf: true, kite: true, cycling: true, trekking: true, home: 'banzai',
    lang: 'auto', units: 'metric', height: 175, weight: 75, voice: 'apple|', rate: 1,
    cred: { google: '', elevenLabs: '', awsKey: '', awsSecret: '', awsRegion: 'us-east-1' },
    theme: 'Branco', scale: null,
    custom: { bg: '#FFFFFF', bars: '#FFFFFF', sel: '#DDEBE8', acc: '#0F6F6B', alert: '#E2502B', font: 'Rubik', grad: false, darkBars: false }
  };
  var PRESETS = {
    'Mar profundo': { bg: '#052B34', bars: '#04222A', sel: '#1B6B6E', acc: '#7FE3D6', alert: '#FF6A45', grad: true },
    'Grafite': { bg: '#3A3B3F', bars: '#26272A', sel: '#5A5C62', acc: '#7FE3D6', alert: '#FF6A45', grad: false },
    'Noite': { bg: '#0E1A2B', bars: '#0A1320', sel: '#24406A', acc: '#8FD3E8', alert: '#FF6A45', grad: true },
    'Espuma': { bg: '#EAF5F2', bars: '#FFFFFF', sel: '#CFE6E1', acc: '#0F6F6B', alert: '#E2502B', grad: true },
    'Branco': { bg: '#FFFFFF', bars: '#FFFFFF', sel: '#DDEBE8', acc: '#0F6F6B', alert: '#E2502B', grad: false },
    'Areia': { bg: '#F3ECE0', bars: '#FFFFFF', sel: '#E3D6C1', acc: '#8A5A1F', alert: '#C2412A', grad: false },
    'Tritanopia': { bg: '#10161A', bars: '#0B1013', sel: '#33414A', acc: '#7FD3C7', alert: '#E8453C', grad: false, scale: { dark: ['#7FD3C7', '#F7B2C4', '#E8453C'], light: ['#1F8A7E', '#C2557A', '#B3261E'] } },
    'Protanopia e deuteranopia': { bg: '#1B1726', bars: '#120F1A', sel: '#3D3557', acc: '#6CB4EE', alert: '#E07A1F', grad: false, scale: { dark: ['#6CB4EE', '#F5C26B', '#E07A1F'], light: ['#2F6FB0', '#B58200', '#B35A0E'] } },
    'Pôr do sol': { bg: '#2A1B3D', bars: '#1E1330', sel: '#C4566B', acc: '#FFB38A', alert: '#FF6A45', grad: true },
    'Recife': { bg: '#DFF4F2', bars: '#FFFFFF', sel: '#FFC9B8', acc: '#C24A33', alert: '#C2412A', grad: true },
    'Lagoa': { bg: '#0F3B3A', bars: '#0A2B2A', sel: '#2E8B57', acc: '#B7F5A3', alert: '#FF6A45', grad: true },
    'Kite': { bg: '#FFF6D6', bars: '#FFFFFF', sel: '#FFD23F', acc: '#1D4ED8', alert: '#C2412A', grad: false }
  };
  var FONTS = {
    Rubik: 'Rubik,system-ui,sans-serif',
    sf: '-apple-system,system-ui,"SF Pro Text",sans-serif',
    Atkinson: 'Atkinson,system-ui,sans-serif',
    Nunito: 'Nunito,system-ui,sans-serif'
  };
  var VOICES = { apple: 'Apple', google: 'Google', elevenLabs: 'ElevenLabs', amazon: 'Amazon' };
  var SPORTS = { surf: 'Surf', kite: 'Kite', cycling: 'Cycling', trekking: 'Trekking' };
  var VCAT = {"google":[["pt-BR-Standard-A","Standard A","pt-BR","f",""],["pt-BR-Standard-B","Standard B","pt-BR","m",""],["pt-BR-Standard-C","Standard C","pt-BR","f",""],["pt-BR-Wavenet-A","WaveNet A","pt-BR","f",""],["pt-BR-Wavenet-B","WaveNet B","pt-BR","m",""],["pt-BR-Wavenet-C","WaveNet C","pt-BR","f",""],["pt-BR-Neural2-A","Neural2 A","pt-BR","f",""],["pt-BR-Neural2-B","Neural2 B","pt-BR","m",""],["pt-PT-Wavenet-A","WaveNet A","pt-PT","f",""],["pt-PT-Wavenet-B","WaveNet B","pt-PT","m",""],["en-US-Standard-C","Standard C","en-US","f",""],["en-US-Standard-D","Standard D","en-US","m",""],["en-US-Wavenet-D","WaveNet D","en-US","m",""],["en-US-Wavenet-F","WaveNet F","en-US","f",""],["en-US-Neural2-F","Neural2 F","en-US","f",""],["en-US-Neural2-J","Neural2 J","en-US","m",""],["en-GB-Wavenet-A","WaveNet A","en-GB","f",""],["en-GB-Wavenet-B","WaveNet B","en-GB","m",""],["es-ES-Wavenet-B","WaveNet B","es-ES","m",""],["es-ES-Wavenet-C","WaveNet C","es-ES","f",""],["es-US-Neural2-A","Neural2 A","es-US","f",""],["es-US-Neural2-B","Neural2 B","es-US","m",""],["fr-FR-Wavenet-A","WaveNet A","fr-FR","f",""],["fr-FR-Wavenet-B","WaveNet B","fr-FR","m",""],["de-DE-Wavenet-A","WaveNet A","de-DE","f",""],["de-DE-Wavenet-B","WaveNet B","de-DE","m",""],["it-IT-Wavenet-A","WaveNet A","it-IT","f",""],["it-IT-Wavenet-C","WaveNet C","it-IT","m",""],["ja-JP-Wavenet-A","WaveNet A","ja-JP","f",""],["ja-JP-Wavenet-C","WaveNet C","ja-JP","m",""]],"elevenLabs":[["21m00Tcm4TlvDq8ikWAM","Rachel","multi","f",""],["EXAVITQu4vr4xnSDxMaL","Sarah","multi","f",""],["FGY2WhTYpPnrIDTdsKH5","Laura","multi","f",""],["XB0fDUnXU5powFXDhCwa","Charlotte","multi","f",""],["Xb7hH8MSUJpSbSDYk0k2","Alice","multi","f",""],["XrExE9yKIg1WjnnlVkGX","Matilda","multi","f",""],["cgSgspJ2msm6clMCkdW9","Jessica","multi","f",""],["pFZP5JQG7iQjIQuC4Bku","Lily","multi","f",""],["AZnzlk1XvdvUeBnXmlld","Domi","multi","f",""],["MF3mGyEYCl7XYWbV9V6O","Elli","multi","f",""],["pNInz6obpgDQGcFmaJgB","Adam","multi","m",""],["ErXwobaYiN019PkySvjV","Antoni","multi","m",""],["TxGEqnHWrfWFTfGW9XjX","Josh","multi","m",""],["VR6AewLTigWG4xSOukaG","Arnold","multi","m",""],["yoZ06aMxZJJ28mfd3POQ","Sam","multi","m",""],["IKne3meq5aSn9XLyUdCD","Charlie","multi","m",""],["JBFqnCBsd6RMkjVDRZzb","George","multi","m",""],["N2lVS1w4EtoT3dr4eOWO","Callum","multi","m",""],["TX3LPaxmHKxFdv7VOQHJ","Liam","multi","m",""],["bIHbv24MWmeRgasZH58o","Will","multi","m",""],["cjVigY5qzO86Huf0OWal","Eric","multi","m",""],["iP95p4xoKVk53GoZ742B","Chris","multi","m",""],["nPczCjzI2devNBz1zQrb","Brian","multi","m",""],["onwK4e9ZLuTAKqWW03F9","Daniel","multi","m",""],["pqHfZKP75CvOlQylNhV4","Bill","multi","m",""]],"amazon":[["Camila","Camila","pt-BR","f","standard"],["Vitoria","Vitória","pt-BR","f","standard"],["Ricardo","Ricardo","pt-BR","m","standard"],["Thiago","Thiago","pt-BR","m","neural"],["Ines","Inês","pt-PT","f","standard"],["Cristiano","Cristiano","pt-PT","m","standard"],["Joanna","Joanna","en-US","f","standard"],["Matthew","Matthew","en-US","m","standard"],["Salli","Salli","en-US","f","standard"],["Joey","Joey","en-US","m","standard"],["Kendra","Kendra","en-US","f","standard"],["Kimberly","Kimberly","en-US","f","standard"],["Ruth","Ruth","en-US","f","neural"],["Stephen","Stephen","en-US","m","neural"],["Amy","Amy","en-GB","f","standard"],["Emma","Emma","en-GB","f","standard"],["Brian","Brian","en-GB","m","standard"],["Arthur","Arthur","en-GB","m","neural"],["Lucia","Lucía","es-ES","f","standard"],["Enrique","Enrique","es-ES","m","standard"],["Sergio","Sergio","es-ES","m","neural"],["Mia","Mía","es-MX","f","standard"],["Andres","Andrés","es-MX","m","neural"],["Lupe","Lupe","es-US","f","standard"],["Pedro","Pedro","es-US","m","neural"],["Lea","Léa","fr-FR","f","standard"],["Remi","Rémi","fr-FR","m","neural"],["Vicki","Vicki","de-DE","f","standard"],["Daniel","Daniel","de-DE","m","neural"],["Bianca","Bianca","it-IT","f","standard"],["Adriano","Adriano","it-IT","m","neural"],["Mizuki","Mizuki","ja-JP","f","standard"],["Takumi","Takumi","ja-JP","m","standard"]]};   /* vozes dos provedores (mesmas do app): [id, nome, idioma, gênero f/m, motor] */
  var TAGS = { surf: 'surf', kite: 'kite', cycling: 'bike', trekking: 'trilha' };
  var P = loadPrefs();
  S.spot = P.home || 'banzai';
  function loadPrefs() {
    var p = clone(DEF);
    try {
      var s = localStorage.getItem('kai.prefs');
      if (s) { var o = JSON.parse(s); for (var k in o) if (k === 'custom') { for (var c in o.custom) p.custom[c] = o.custom[c]; } else if (k === 'cred') { for (var d in o.cred) p.cred[d] = o.cred[d]; } else p[k] = o[k]; }
      if (String(p.voice).indexOf('|') < 0) p.voice = p.voice + '|';   /* formato antigo: só o provedor */
    } catch (e) { /* sem armazenamento: usa o padrão */ }
    return p;
  }
  function savePrefs() { try { localStorage.setItem('kai.prefs', JSON.stringify(P)); } catch (e) { /* ok */ } }

  function rgb(hex) { var n = parseInt(hex.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function toHex(a) { return '#' + a.map(function (x) { var v = Math.max(0, Math.min(255, Math.round(x))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function mix(a, b, t) { var x = rgb(a), y = rgb(b); return toHex([0, 1, 2].map(function (i) { return x[i] * (1 - t) + y[i] * t; })); }
  function darken(c, t) { return mix(c, '#000000', t); }
  function rgba(c, a) { var x = rgb(c); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + a + ')'; }
  function lum(c) {
    var x = rgb(c).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * x[0] + 0.7152 * x[1] + 0.0722 * x[2];
  }
  function hsl(hh, s, l) {
    s /= 100; l /= 100;
    var a = s * Math.min(l, 1 - l);
    var f = function (n) { var k = (n + hh / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return toHex([f(0) * 255, f(8) * 255, f(4) * 255]);
  }
  var VARS = ['--bg', '--ink', '--sec', '--panel', '--control', '--sel', '--bd', '--bar', '--acc', '--buoy', '--alert', '--wf', '--mf', '--sf', '--pop', '--ff'];
  function customVars(c, scale) {
    var light = lum(c.bg) > 0.45, ink = light ? '#062229' : '#F3FBF9', o = {};
    o['--ink'] = ink; o['--sec'] = rgba(ink, 0.72);
    o['--bg'] = c.grad ? 'linear-gradient(180deg,' + c.bg + ',' + mix(c.bg, c.sel, 0.35) + ')' : c.bg;
    o['--panel'] = light ? (lum(c.bg) > 0.9 ? mix(c.bg, ink, 0.06) : 'rgba(255,255,255,.74)') : 'rgba(255,255,255,.08)';
    o['--control'] = light ? rgba(ink, 0.07) : 'rgba(255,255,255,.13)';
    o['--bar'] = c.darkBars ? rgba(darken(c.bars, 0.55), 0.92) : rgba(c.bars, light ? 0.86 : 0.7);
    o['--sel'] = rgba(c.sel, light ? 0.75 : 0.85);
    o['--bd'] = rgba(ink, light ? 0.12 : 0.14);
    o['--acc'] = (light && lum(c.acc) > 0.45) ? darken(c.acc, 0.45) : c.acc;
    o['--alert'] = light ? darken(c.alert, 0.15) : mix(c.alert, '#FFFFFF', 0.3);
    o['--buoy'] = c.alert;
    o['--pop'] = light ? mix(c.bg, '#FFFFFF', 0.6) : darken(c.bg, 0.1);
    var sc = scale ? (light ? scale.light : scale.dark) : (light ? ['#3FA9C9', '#2FB37A', '#E0A100'] : ['#8FD3E8', '#7FE3A8', '#FFD27A']);
    o['--wf'] = sc[0]; o['--mf'] = sc[1]; o['--sf'] = sc[2];
    o['--ff'] = FONTS[c.font] || FONTS.Rubik;
    return o;
  }
  function applyTheme() {
    var v = $('#kw'); if (!v) return;
    var mode = P.mode;
    if (mode === 'system') mode = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    v.classList.remove('t-light', 't-dark', 't-custom', 'sys');
    if (P.mode === 'system') v.classList.add('sys');
    VARS.forEach(function (k) { v.style.removeProperty(k); });
    if (mode === 'custom') {
      v.classList.add('t-custom');
      var vars = customVars(P.custom, P.scale);
      for (var k in vars) v.style.setProperty(k, vars[k]);
      if (lum(P.custom.bg) <= 0.45) v.classList.add('t-dark');
    } else v.classList.add('t-' + mode);
  }

  /* unidades (os dados ficam sempre em métrico) */
  var IMP = function () { return P.units === 'imperial'; };
  var cvL = function (m) { return IMP() ? m * 3.28084 : m; };
  var uL = function () { return IMP() ? 'ft' : 'm'; };
  var cvS = function (kn) { return IMP() ? kn * 1.15078 : kn; };
  var uS = function () { return IMP() ? 'mph' : 'nós'; };
  var cvT = function (c) { return IMP() ? c * 9 / 5 + 32 : c; };
  var cvR = function (mm) { return IMP() ? mm / 25.4 : mm; };
  var uR = function () { return IMP() ? 'in' : 'mm'; };
  function fmt(v, d) {
    d = d || 0;
    if (Math.abs(v) < 0.5 * Math.pow(10, -d)) v = 0;
    return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  var f1 = function (n) { return fmt(n, 1); };
  var f2 = function (n) { return fmt(n, 2); };
  var f0 = function (n) { return fmt(n, 0); };
  var fR = function (mm) { return IMP() ? f2(cvR(mm)) : f1(mm); };
  var has = function (v) { return v != null && isFinite(v); };

  var waveCls = function (m) { return m < 1 ? 's-w' : m < 1.8 ? 's-m' : 's-s'; };
  var windCls = function (k) { return k <= 18 ? 's-w' : k <= 25 ? 's-m' : 's-s'; };

  /* ================= animação: todo número sai de 0 até o valor ================= */
  var REDUCED = function () { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  /* número que sobe de 0: o texto final já está no DOM; a animação só passa por cima */
  function cnt(src, field, row, to, dec, suf, cls) {
    var e = mark(h('span', 'cnt' + (cls ? ' ' + cls : ''), fmt(to, dec) + (suf || '')), src, field, row);
    e.setAttribute('data-to', String(to)); e.setAttribute('data-dec', String(dec || 0));
    if (suf) e.setAttribute('data-suf', suf);
    return e;
  }
  function plain(n, dec, suf) { var e = h('span', 'cnt', fmt(n, dec) + (suf || '')); e.setAttribute('data-to', String(n)); e.setAttribute('data-dec', String(dec || 0)); if (suf) e.setAttribute('data-suf', suf); return e; }
  function fill(el, p, dir) {
    p = Math.max(0, Math.min(1, p));
    el.setAttribute('data-fill', String(p)); el.setAttribute('data-dir', dir || 'w');
    el.style[dir === 'h' ? 'height' : 'width'] = (p * 100).toFixed(1) + '%';
    return el;
  }
  function gaugeAt(g, p) {
    p = Math.max(0, Math.min(1, p));
    var a = Math.PI * (1 - p), x = 120 + 95 * Math.cos(a), y = 120 - 95 * Math.sin(a);
    var dot = g.querySelector('.gdot'), pr = g.querySelector('.gprog');
    if (dot) { dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', y.toFixed(1)); }
    if (pr) pr.setAttribute('stroke-dasharray', (p * 100).toFixed(1) + ' 100');
  }
  function tweenIn(root) {
    if (!ANIM || REDUCED()) return;
    var cn = $$('.cnt', root), rg = $$('[data-ring]', root), fl = $$('[data-fill]', root), gg = $$('[data-gauge]', root);
    if (!cn.length && !rg.length && !fl.length && !gg.length) return;
    function apply(e) {
      cn.forEach(function (n) { n.textContent = fmt(+n.getAttribute('data-to') * e, +n.getAttribute('data-dec')) + (n.getAttribute('data-suf') || ''); });
      rg.forEach(function (c) { var C = +c.getAttribute('data-c'), p = +c.getAttribute('data-ring'); c.setAttribute('stroke-dasharray', (p * e * C).toFixed(1) + ' ' + C); });
      fl.forEach(function (f) { var p = +f.getAttribute('data-fill'); f.style[f.getAttribute('data-dir') === 'h' ? 'height' : 'width'] = (p * e * 100).toFixed(1) + '%'; });
      gg.forEach(function (g) { gaugeAt(g, +g.getAttribute('data-gauge') * e); });
    }
    apply(0);
    var t0 = null;
    function step(now) {
      if (t0 === null) t0 = now;
      var t = Math.min(1, (now - t0) / DUR);
      apply(1 - Math.pow(1 - t, 3));
      if (t < 1) requestAnimationFrame(step); else apply(1);
    }
    requestAnimationFrame(step);
  }

  /* ================= dados ================= */
  function dsRows(id) { var d = dash.data(id); return d && d.status === 'ok' && d.data ? d.data : []; }
  var sportsOf = function (s) { return (s.sports || '').split(',').filter(Boolean); };
  var enabled = function (s) { return sportsOf(s).some(function (k) { return P[k] !== false; }); };
  function titleOf(s) {
    var first = s.place.split(' • ')[0];
    return (first.length > 3 && first !== s.name && first !== 'Mahé') ? s.name + ' · ' + first : s.name;
  }
  /* lista na ordem de exibição: o spot preferido sempre primeiro */
  function ordered() {
    var list = dsRows('spots').map(function (s, i) { return { s: s, i: i }; }).filter(function (x) { return enabled(x.s); });
    list.sort(function (a, b) { return ((a.s.id === P.home) ? 0 : 1) - ((b.s.id === P.home) ? 0 : 1) || a.i - b.i; });
    return list;
  }
  /* ids dos favoritos (os do mini mapa; sem ele, so o spot preferido) */
  function favIds() {
    var f = (window.MiniMapa && MiniMapa.favorites) ? MiniMapa.favorites() : [{ id: P.home }];
    return f.map(function (x) { return x.id; });
  }
  /* lista do Box 2: Favoritos ou Ao vivo */
  function boxList() {
    var ids = favIds();
    return ordered().filter(function (x) { return S.ftab === 'live' ? !!x.s.cam : ids.indexOf(x.s.id) >= 0; });
  }
  function ctx() {
    var sp = dsRows('spots'); if (!sp.length) return null;
    var si = -1, i;
    for (i = 0; i < sp.length; i++) if (sp[i].id === S.spot) { si = i; break; }
    if (si < 0) { si = 0; S.spot = sp[0].id; }
    var s = sp[si], nw = dsRows('now'), n = null, ni = -1, hr = [], dy = [];
    for (i = 0; i < nw.length; i++) if (nw[i].spot === s.id) { n = nw[i]; ni = i; break; }
    var all = dsRows('hourly'); for (i = 0; i < all.length; i++) if (all[i].spot === s.id) hr.push({ r: all[i], i: i });
    all = dsRows('daily'); for (i = 0; i < all.length; i++) if (all[i].spot === s.id) dy.push({ r: all[i], i: i });
    if (!n || !hr.length || !dy.length) return null;
    var k = 0; for (i = 0; i < hr.length; i++) if (hr[i].r.hour === n.hour) { k = i; break; }
    return { s: s, si: si, n: n, ni: ni, hr: hr.slice(k).concat(hr.slice(0, k)), dy: dy, land: s.kind === 'land', sp: sportsOf(s) };
  }
  function D(name, fn) {
    dash.draw(name, function (el) {
      var x = ctx();
      if (!x) { el.replaceChildren('—'); return; }
      fn(el, x);
      tweenIn(el);
      if (name === 'wind' && window.Detalhes) Detalhes.refresh();
    });
  }

  /* qualidade 0–100 do momento, por tipo de spot */
  function score(x, r) {
    var sc;
    if (x.land) {
      sc = 92 - Math.max(0, Math.abs(r.temp - 21) - 3) * 5 - Math.max(0, r.rain_prob - 15) * 0.7 - Math.max(0, r.wind_kn - 12) * 2;
    } else if (x.sp.indexOf('kite') >= 0 && x.sp.indexOf('surf') < 0) {
      var w = r.wind_kn;
      sc = w < 8 ? w * 3 : w <= 16 ? 24 + (w - 8) * 5.5 : w <= 26 ? 68 + (w - 16) * 3.2 : Math.max(40, 100 - (w - 26) * 6);
    } else {
      sc = Math.min(1, (r.wave_height || 0) / 3.5) * 62 + Math.min(1, (r.wave_period || 0) / 14) * 28 - Math.max(0, r.wind_kn - 12) * 1.8 + 8;
    }
    return Math.max(0, Math.min(100, sc));
  }
  var RATE = function (x) { return x.land ? ['Regular', 'Boa', 'Ótima', 'Ideal'] : ['Regular', 'Boa', 'Ótima', 'Épica']; };
  var rateIdx = function (q) { return q < 30 ? 0 : q < 55 ? 1 : q < 78 ? 2 : 3; };

  /* nascer e pôr do sol (equação do nascer do sol, sem internet) */
  function sunTimes(lat, lon) {
    var rad = Math.PI / 180, JD = Date.now() / 864e5 + 2440587.5;
    var n = Math.ceil(JD - (2451545.0 + 0.0009) + 69.184 / 86400);
    var Js = n + 0.0009 - lon / 360;
    var M = (357.5291 + 0.98560028 * Js) % 360;
    var C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
    var lam = (M + C + 180 + 102.9372) % 360;
    var Jt = 2451545.0 + Js + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * lam * rad);
    var sd = Math.sin(lam * rad) * Math.sin(23.4397 * rad), cd = Math.cos(Math.asin(sd));
    var co = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * sd) / (Math.cos(lat * rad) * cd);
    if (co > 1 || co < -1) return null;
    var w = Math.acos(co) / rad;
    return { rise: (Jt - w / 360 - 2440587.5) * 864e5, set: (Jt + w / 360 - 2440587.5) * 864e5 };
  }
  function clock(ms, tz) {
    try { return new Intl.DateTimeFormat('pt-BR', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(ms); } catch (e) { return '—'; }
  }

  /* ================= peças gráficas ================= */
  function strip(hm, per) {
    var W = 400, H = 62, amp = Math.min(18, 5 + hm * 6), cyc = Math.max(1.5, 30 / per);
    function path(a, c, ph, base, close) {
      var d = '';
      for (var i = 0; i <= 80; i++) {
        var x = i / 80 * W, y = base + a * Math.sin(2 * Math.PI * c * i / 80 + ph);
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      return close ? d + 'L' + W + ' ' + H + 'L0 ' + H + 'Z' : d;
    }
    return sv('svg', { viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none', role: 'img', 'class': 'strip',
      'aria-label': 'Faixa de ondulação: ondas de ' + f1(cvL(hm)) + ' ' + uL() + ' com período de ' + per + ' s' },
      sv('path', { d: path(amp * 0.7, cyc * 1.3, 1.9, 30, true), 'class': 'l1' }),
      sv('path', { d: path(amp, cyc, 0.4, 36, true), 'class': 'l2' }),
      sv('path', { d: path(amp, cyc, 0.4, 36, false), 'class': 'ln' }));
  }
  function compass(deg, cls, label) {
    var s = sv('svg', { viewBox: '-60 -60 120 120', 'class': 'compass ' + (cls || ''), role: 'img', 'aria-label': label },
      sv('circle', { r: 54, 'class': 'ring' }));
    for (var a = 0; a < 360; a += 10) {
      var maj = a % 90 === 0, r1 = maj ? 46 : 50, rd = a * Math.PI / 180;
      s.append(sv('line', { x1: (Math.sin(rd) * r1).toFixed(1), y1: (-Math.cos(rd) * r1).toFixed(1), x2: (Math.sin(rd) * 54).toFixed(1), y2: (-Math.cos(rd) * 54).toFixed(1), 'class': 'tk' }));
    }
    [['N', 0, -33], ['E', 35, 4], ['S', 0, 41], ['O', -35, 4]].forEach(function (l) {
      s.append(sv('text', { x: l[1], y: l[2], 'text-anchor': 'middle' }, l[0]));
    });
    s.append(sv('g', { transform: 'rotate(' + (deg + 180) + ')' },
      sv('polygon', { points: '0,-30 9,-8 3,-8 3,26 -3,26 -3,-8 -9,-8', 'class': 'ar' })));
    return s;
  }
  function bar(p, warm) { return h('div', 'hbar' + (warm ? ' warm' : ''), fill(h('i', ''), p, 'w')); }
  function sl(t) { return h('div', 'sl', t); }

  /* ================= Box 1 · agora ================= */
  D('wave', function (el, x) {
    var n = x.n;
    if (x.land) {
      el.replaceChildren(sl('Temperatura'),
        h('div', 'hero', cnt('now', 'temp', x.ni, cvT(n.temp), 0, '°')),
        h('div', 'l1', val('now', 'condition', n.condition, x.ni)),
        h('div', 'l2', 'Temperatura do ar agora'));
      return;
    }
    el.replaceChildren(sl('Ondulação'),
      h('div', 'hero ' + waveCls(n.wave_height), cnt('now', 'wave_height', x.ni, cvL(n.wave_height), 1), h('span', 'unit', uL())),
      h('div', 'l1', val('now', 'surf_label', n.surf_label, x.ni), ' · swell ', val('now', 'wave_dir_label', n.wave_dir_label, x.ni)),
      h('div', 'l2', 'Altura das ondas na arrebentação'),
      mark(strip(n.wave_height, n.wave_period), 'now', 'wave_height', x.ni));
  });
  D('wind', function (el, x) {
    var n = x.n, c = windCls(n.wind_kn);
    el.replaceChildren(sl('Vento'), h('div', 'row ' + c,
      compass(n.wind_dir, c, 'Bússola: vento de ' + n.wind_dir_label + ' a ' + f0(cvS(n.wind_kn)) + ' ' + uS()),
      h('div', 'hero', cnt('now', 'wind_kn', x.ni, cvS(n.wind_kn), 0), h('span', 'unit', uS()))),
      h('div', 'l1', 'Rajada ', cnt('now', 'wind_gust', x.ni, cvS(n.wind_gust), 0), ' ' + uS() + ' · de ', val('now', 'wind_dir_label', n.wind_dir_label, x.ni)),
      h('div', 'l2', 'Vento médio; rajada é o pico'));
  });
  D('clima', function (el, x) {
    var n = x.n, d0 = x.dy[0];
    if (x.land) {
      el.replaceChildren(sl('Sensação térmica'),
        h('div', 'hero', cnt('now', 'feels', x.ni, cvT(n.feels), 0, '°')),
        h('div', 'l1', 'Mín ', cnt('daily', 'temp_min', d0.i, cvT(d0.r.temp_min), 0, '°'), ' · máx ', cnt('daily', 'temp_max', d0.i, cvT(d0.r.temp_max), 0, '°')),
        h('div', 'l2', 'Como o corpo sente o clima'));
      return;
    }
    el.replaceChildren(sl('Clima'),
      h('div', 'hero', cnt('now', 'temp', x.ni, cvT(n.temp), 0, '°')),
      h('div', 'l1', 'Sensação ', cnt('now', 'feels', x.ni, cvT(n.feels), 0, '°'), ' · ', val('now', 'condition', n.condition, x.ni)),
      h('div', 'l2', 'Temperatura do ar e sensação'));
  });
  D('chuva', function (el, x) {
    var n = x.n;
    el.replaceChildren(sl('Chuva'),
      h('div', 'hero', cnt('now', 'rain_prob', x.ni, n.rain_prob, 0), h('span', 'unit', '%')),
      h('div', 'l1', cnt('now', 'rain_next3h', x.ni, cvR(n.rain_next3h), IMP() ? 2 : 1), ' ' + uR() + ' em 3 h'),
      h('div', 'l2', 'Chance de chuva nas próximas horas'));
  });
  function mini(el, label, valueNode, unit, capLine, p, warm) {
    el.replaceChildren(sl(label), h('div', 'big', valueNode, unit ? h('small', '', unit) : null), p == null ? null : bar(p, warm), h('div', 'l2', capLine));
  }
  D('periodo', function (el, x) {
    var n = x.n;
    if (x.land) mini(el, 'UV', cnt('now', 'uv', x.ni, n.uv, 0), '', 'Índice ultravioleta', n.uv / 11);
    else mini(el, 'Período', cnt('now', 'wave_period', x.ni, n.wave_period, 0), 's', 'Segundos entre ondas', n.wave_period / 20);
  });
  D('direcao', function (el, x) {
    var n = x.n;
    if (x.land) { mini(el, 'Umidade', cnt('now', 'humidity', x.ni, n.humidity, 0), '%', 'Umidade do ar', n.humidity / 100); return; }
    el.replaceChildren(sl('Direção'), h('div', 'dirrow', compass(n.wave_dir, '', 'Ondulação vinda de ' + n.wave_dir_label),
      h('div', 'big', val('now', 'wave_dir_label', n.wave_dir_label, x.ni))),
      h('div', 'l2', cnt('now', 'wave_dir', x.ni, n.wave_dir, 0, '°'), ' · origem'));
  });
  D('mare', function (el, x) {
    var n = x.n;
    if (x.land) { mini(el, 'Nuvens', cnt('now', 'cloud', x.ni, n.cloud, 0), '%', 'Céu coberto', n.cloud / 100); return; }
    if (!has(n.tide_m)) { mini(el, 'Maré', h('span', '', '—'), '', 'Sem dado de maré aqui', null); return; }
    mini(el, 'Maré', cnt('now', 'tide_m', x.ni, cvL(n.tide_m), 1), uL(), (n.tide_state === 'enchendo' ? '↑ Sobe agora' : '↓ Desce agora'), Math.min(1, Math.max(0, n.tide_m / 2.2)));
  });
  D('agua', function (el, x) {
    var n = x.n;
    if (x.land) { mini(el, 'Rajada', cnt('now', 'wind_gust', x.ni, cvS(n.wind_gust), 0), uS(), 'Pico de vento', Math.min(1, n.wind_gust / 40)); return; }
    if (!has(n.water_temp)) { mini(el, 'Água', h('span', '', '—'), '', 'Sem dado do mar', null); return; }
    mini(el, 'Água', cnt('now', 'water_temp', x.ni, cvT(n.water_temp), 0, '°'), '', 'Temperatura do mar', Math.max(0.06, Math.min(1, (n.water_temp - 15) / 17)), true);
  });

  /* ================= Box 3 · info do spot ================= */
  D('gauge', function (el, x) {
    var q = score(x, x.n), p = q / 100, names = RATE(x), idx = rateIdx(q), n = x.n, main, cap;
    if (x.land) { main = cnt('now', 'temp', x.ni, cvT(n.temp), 0, '°'); cap = 'Temperatura, chuva e vento'; }
    else if (x.sp.indexOf('kite') >= 0 && x.sp.indexOf('surf') < 0) { main = cnt('now', 'wind_kn', x.ni, cvS(n.wind_kn), 0); cap = 'Vento para a pipa'; }
    else { main = cnt('now', 'wave_height', x.ni, cvL(n.wave_height), 1); cap = 'Altura, período e vento'; }
    var unit = x.land ? '' : (x.sp.indexOf('kite') >= 0 && x.sp.indexOf('surf') < 0) ? uS() : uL();
    var svg = sv('svg', { viewBox: '0 0 240 150', 'class': 'gsvg', role: 'img', 'aria-label': 'Medidor de qualidade: ' + names[idx] },
      sv('path', { d: 'M25 120 A95 95 0 0 1 215 120', 'class': 'gbase', pathLength: 100 }),
      sv('path', { d: 'M25 120 A95 95 0 0 1 215 120', 'class': 'gprog', pathLength: 100, 'stroke-dasharray': (p * 100).toFixed(1) + ' 100' }));
    var pos = [[25, 120], [72.5, 37.7], [167.5, 37.7], [215, 120]];
    pos.forEach(function (c) { svg.append(sv('circle', { cx: c[0], cy: c[1], r: 4.5, 'class': 'gtk' })); });
    svg.append(sv('circle', { r: 9, 'class': 'gdot', cx: 25, cy: 120 }));
    var g = h('div', 'gauge'); g.append(svg);
    var lp = [['10.4%', '90%', 'e'], ['30.2%', '14%', 'u'], ['69.8%', '14%', 'u'], ['89.6%', '90%', 'e']];
    names.forEach(function (nm, i) {
      var s = h('span', 'gl gl-' + lp[i][2] + (i === idx ? ' on' : ''), nm); s.style.left = lp[i][0]; s.style.top = lp[i][1]; g.append(s);
    });
    g.append(h('div', 'gv', h('div', 'gnum', main, unit ? h('small', '', unit) : null), h('div', 'gq', names[idx])));
    g.setAttribute('data-gauge', String(p)); gaugeAt(g, p);
    el.replaceChildren(sl('Qualidade'), g, h('div', 'l2', cap));
  });
  D('insight', function (el, x) {
    var r = x.hr, best = 0, bs = -1, i, sun = sunTimes(x.s.lat, x.s.lon);
    var sr = sun ? parseInt(clock(sun.rise, x.s.tz), 10) : 0, ss = sun ? parseInt(clock(sun.set, x.s.tz), 10) : 23;
    for (i = 0; i + 2 < r.length; i++) {
      if (r[i].r.hour < sr || r[i + 2].r.hour > ss || r[i + 2].r.hour < r[i].r.hour) continue;   /* só com sol e sem virar o dia */
      var sc = (score(x, r[i].r) + score(x, r[i + 1].r) + score(x, r[i + 2].r)) / 3;
      if (sc > bs) { bs = sc; best = i; }
    }
    var sh = r[best].r.hour, win = (sh < 10 ? '0' : '') + sh + 'h–' + (((sh + 3) % 24) < 10 ? '0' : '') + ((sh + 3) % 24) + 'h' + (sh < x.n.hour ? ' amanhã' : '');
    var rows = [['Melhor janela', win]];
    if (!x.land && r.every(function (q) { return has(q.r.tide_m); })) {
      var t = r.map(function (q) { return q.r.tide_m; }), ev = null;
      for (i = 1; i < t.length - 1; i++) {
        if (t[i] > t[i - 1] && t[i] >= t[i + 1]) { ev = 'Alta ' + r[i].r.hour + 'h'; break; }
        if (t[i] < t[i - 1] && t[i] <= t[i + 1]) { ev = 'Baixa ' + r[i].r.hour + 'h'; break; }
      }
      rows.push(['Próxima maré', ev || '—']);
    } else if (x.land) {
      var rain = null;
      for (i = 0; i < r.length; i++) if (r[i].r.rain_prob >= 50) { rain = r[i].r.hour; break; }
      rows.push(['Próxima chuva', rain == null ? 'Sem previsão' : (rain === r[0].r.hour ? 'Agora' : rain + 'h')]);
    }
    rows.push(['Nascer · pôr do sol', sun ? clock(sun.rise, x.s.tz) + ' · ' + clock(sun.set, x.s.tz) : 'Sol o dia todo']);
    var box = h('div', 'ins');
    rows.forEach(function (q) { box.append(h('div', 'ir', h('span', 'il', q[0]), h('b', 'iv', q[1]))); });
    el.replaceChildren(sl('Hoje no spot'), box, h('div', 'l2', 'Pela previsão'));
  });
  var HM = {
    wave_height: { name: 'Altura', unit: function () { return ' ' + uL(); }, f: function (v) { return f1(cvL(v)); } },
    wave_period: { name: 'Período', unit: function () { return ' s'; }, f: f0 },
    water_temp: { name: 'Água', unit: function () { return '°'; }, f: function (v) { return f0(cvT(v)); } },
    tide_m: { name: 'Maré', unit: function () { return ' ' + uL(); }, f: function (v) { return f1(cvL(v)); } },
    temp: { name: 'Temp.', unit: function () { return '°'; }, f: function (v) { return f0(cvT(v)); } },
    rain_prob: { name: 'Chuva', unit: function () { return '%'; }, f: f0 },
    wind_kn: { name: 'Vento', unit: function () { return ' ' + uS(); }, f: function (v) { return f0(cvS(v)); } }
  };
  var HM_SEA = ['wave_height', 'wave_period', 'water_temp', 'tide_m'], HM_LAND = ['temp', 'rain_prob', 'wind_kn'];
  D('hourly', function (el, x) {
    var keys = (x.land ? HM_LAND : HM_SEA).filter(function (k) { return x.hr.some(function (q) { return has(q.r[k]); }); });
    if (keys.indexOf(S.hm) < 0) S.hm = keys[0];
    var key = S.hm, M = HM[key], n = x.n, rows = x.hr;
    var tabs = h('div', 'tabs');
    tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Métrica por hora');
    keys.forEach(function (k) {
      var b = h('button', 'tabb' + (k === key ? ' on' : ''), HM[k].name); b.type = 'button'; b.setAttribute('data-hm', k); b.setAttribute('aria-pressed', k === key ? 'true' : 'false'); tabs.append(b);
    });
    var tg = h('button', 'tgl' + (S.hv === 'table' ? ' table' : '')); tg.type = 'button'; tg.setAttribute('data-hv', ''); tg.setAttribute('aria-label', 'Alternar entre gráfico e tabela');
    tg.append(sv('svg', { 'class': 'i-list', viewBox: '0 0 24 24', width: 16, height: 16, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'aria-hidden': 'true' }, sv('path', { d: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01' })),
      sv('svg', { 'class': 'i-bars', viewBox: '0 0 24 24', width: 16, height: 16, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'aria-hidden': 'true' }, sv('path', { d: 'M6 20V11M12 20V5M18 20v-6' })));
    var head = h('div', 'phead', tabs, tg);
    var vals = rows.map(function (q) { return q.r[key]; }).filter(has);
    var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    var desc = M.name + ' hora a hora, de ' + M.f(mn) + M.unit() + ' a ' + M.f(mx) + M.unit();
    var body;
    if (S.hv === 'table') {
      body = h('div', 'tbl'); body.setAttribute('role', 'table'); body.setAttribute('aria-label', desc);
      rows.forEach(function (q, k) {
        if (!has(q.r[key])) return;
        body.append(h('div', 'trw' + (k === 0 ? ' now' : ''), h('span', '', (q.r.hour < 10 ? '0' : '') + q.r.hour + 'h'), mark(h('b', '', M.f(q.r[key]) + M.unit()), 'hourly', key, q.i)));
      });
    } else {
      var lo = (key === 'wave_height' || key === 'wave_period' || key === 'rain_prob' || key === 'wind_kn') ? 0 : mn - (mx - mn) * 0.35 - 0.3, span = Math.max(0.01, (mx - lo) * 1.1);
      body = h('div', 'bars'); body.setAttribute('role', 'img'); body.setAttribute('aria-label', desc);
      rows.forEach(function (q, k) {
        var v = q.r[key], now = k === 0, b = h('div', 'bar' + (key === 'wave_height' && has(v) ? ' ' + waveCls(v) : '') + (now ? ' now' : ''));
        var i = mark(h('i', ''), 'hourly', key, q.i); i.style.height = has(v) ? Math.max(5, (v - lo) / span * 100) + '%' : '3px';
        var top = h('span', 'bv', now && has(v) ? M.f(v) : ''); if (now) mark(top, 'hourly', key, q.i);
        b.append(top, i, h('em', '', k % 4 === 0 ? String(q.r.hour) : '')); body.append(b);
      });
    }
    el.replaceChildren(head, body, h('div', 'l2', 'A partir de agora'));
  });
  D('days', function (el, x) {
    var dy = x.dy.slice(0, S.dd), land = x.land;
    var key = land ? (S.dm === 'wave_max' ? 'temp_max' : 'temp_avg') : S.dm;
    var sel = h('select', 'sel'); sel.setAttribute('data-dd', ''); sel.setAttribute('aria-label', 'Quantidade de dias');
    [7, 5, 3].forEach(function (k) { var o = h('option', '', k + ' dias'); o.value = String(k); if (k === S.dd) o.selected = true; sel.append(o); });
    var seg = h('div', 'seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Tipo de valor');
    [['wave_max', 'Máx'], ['wave_avg', 'Méd']].forEach(function (k) {
      var b = h('button', k[0] === S.dm ? 'on' : '', k[1]); b.type = 'button'; b.setAttribute('data-dm', k[0]); b.setAttribute('aria-pressed', k[0] === S.dm ? 'true' : 'false'); seg.append(b);
    });
    function v(d) { return land ? (key === 'temp_max' ? d.r.temp_max : (d.r.temp_min + d.r.temp_max) / 2) : d.r[key]; }
    var vs = dy.map(v).filter(has), mx = Math.max.apply(null, vs) || 1, mnv = Math.min.apply(null, vs);
    var wrap = h('div', 'days'); wrap.style.gridTemplateColumns = 'repeat(' + dy.length + ',1fr)'; wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', (land ? 'Temperatura ' : 'Onda ') + (S.dm === 'wave_max' ? 'máxima' : 'média') + ' prevista para ' + dy.length + ' dias');
    dy.forEach(function (d) {
      var val0 = v(d);
      var f = mark(fill(h('i', ''), has(val0) ? (land ? (val0 - mnv * 0.6) / (mx - mnv * 0.6 || 1) : val0 / Math.max(3, mx)) : 0, 'h'), 'daily', land ? 'temp_max' : key, d.i);
      var num = !has(val0) ? h('b', '', '—') : land ? (key === 'temp_max' ? cnt('daily', 'temp_max', d.i, cvT(val0), 0, '°') : plain(cvT(val0), 0, '°')) : cnt('daily', key, d.i, cvL(val0), 1);
      wrap.append(h('div', 'day', mark(h('span', 'dw', d.r.dow), 'daily', 'dow', d.i),
        h('div', 'dc ' + (land ? 's-m' : waveCls(val0)), f), num));
    });
    el.replaceChildren(h('div', 'phead', sel, seg), wrap, h('div', 'l2', land ? 'Temperatura por dia' : 'Onda máxima ou média'));
  });
  D('b3links', function (el, x) {
    var s = x.s, a = h('a', 'pillink', 'Maps ↗'), b = h('a', 'pillink', 'Windy ↗');
    a.href = 'https://www.google.com/maps?q=' + s.lat + ',' + s.lon; b.href = 'https://www.windy.com/' + s.lat + '/' + s.lon + '?' + s.lat + ',' + s.lon + ',10';
    [a, b].forEach(function (l) { l.target = '_blank'; l.rel = 'noopener'; });
    a.setAttribute('aria-label', 'Abrir no Google Maps'); b.setAttribute('aria-label', 'Abrir no Windy');
    mark(a, 'spots', 'lat', x.si); mark(b, 'spots', 'lon', x.si);
    el.replaceChildren(h('span', 'coord', s.lat.toFixed(3).replace('.', ','), ' · ', s.lon.toFixed(3).replace('.', ',')), a, b);
  });

  /* ================= Box 2 · favoritos ================= */
  D('favhead', function (el) {
    var n = boxList().length, live = S.ftab === 'live';
    el.replaceChildren(h('div', 'favn', plain(n, 0)), h('div', 'l2', live ? (n === 1 ? 'spot ao vivo' : 'spots ao vivo') : (n === 1 ? 'spot salvo' : 'spots salvos')));
  });
  var PIN = function () {
    return sv('svg', { viewBox: '0 0 24 24', width: 14, height: 14, 'class': 'pin', role: 'img', 'aria-label': 'Spot preferido' },
      sv('path', { d: 'M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z', fill: 'currentColor' }), sv('circle', { cx: 12, cy: 10, r: 2.6, fill: 'var(--pop,#fff)' }));
  };
  function favRow(x, on) {
    var s = x.s, tags = sportsOf(s).map(function (k) { return TAGS[k]; }).join(' · ');
    var b = h('button', 'fav' + (on ? ' on' : ''),
      h('span', 'fa', h('span', 'fn', mark(h('span', '', s.name), 'spots', 'name', x.i), s.id === P.home ? PIN() : null),
        mark(h('small', '', s.place), 'spots', 'place', x.i)),
      h('span', 'fb', h('span', 'ft', tags), s.cam ? h('span', 'fl', h('i', ''), 'ao vivo') : null));
    b.type = 'button'; b.setAttribute('data-spot', s.id);
    if (s.id === P.home) b.setAttribute('title', 'Spot preferido do seu perfil');
    return b;
  }
  function spotList(el, q, src, emptyMsg) {
    if (!dsRows('spots').length) { el.replaceChildren('—'); return; }
    var items = [];
    (src || ordered()).forEach(function (x) {
      if (q && (x.s.name + ' ' + x.s.place).toLowerCase().indexOf(q.toLowerCase()) < 0) return;
      items.push(h('li', '', favRow(x, x.s.id === S.spot)));
    });
    el.replaceChildren.apply(el, items.length ? items : [h('li', 'empty', emptyMsg || 'Nenhum spot. Ative um esporte em Preferências.')]);
  }
  dash.draw('favlist', function (el) { spotList(el, '', boxList(), S.ftab === 'live' ? 'Nenhum spot com câmera ao vivo. Ative um esporte em Preferências.' : 'Nenhum favorito ainda. Abra o mini mapa e toque em “Incluir nos favoritos”.'); var on = $('.fav.on', el); if (on) el.scrollTop = Math.max(0, on.offsetTop - (el.clientHeight - on.offsetHeight) / 2); });
  dash.draw('spotlist', function (el) { spotList(el, ''); });
  dash.draw('searchlist', function (el) { spotList(el, S.q); });

  /* ================= Box 4 · câmeras ao vivo ================= */
  var FRAME_ALLOW = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  function poster(s) {
    var bg = sv('svg', { 'class': 'bg', viewBox: '0 0 640 360', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' },
      sv('defs', {}, sv('linearGradient', { id: 'sky', x1: 0, y1: 0, x2: 0, y2: 1 }, sv('stop', { offset: 0, 'stop-color': '#9FD6E8' }), sv('stop', { offset: 1, 'stop-color': '#F7E6C4' }))),
      sv('rect', { width: 640, height: 150, fill: 'url(#sky)' }),
      sv('circle', { cx: 500, cy: 96, r: 26, fill: '#FFF3C4', opacity: 0.95 }),
      sv('path', { d: 'M0 150H640V360H0Z', fill: '#1B7F96' }),
      sv('path', { d: 'M0 190C80 170 160 210 240 190S400 170 480 192 600 205 640 190V360H0Z', fill: '#16697F' }),
      sv('path', { d: 'M0 240C100 215 180 262 280 238S470 215 560 240 620 250 640 242V360H0Z', fill: '#0F5568' }),
      sv('path', { d: 'M0 300C120 280 220 322 340 300S540 284 640 304V360H0Z', fill: '#0B4455' }),
      sv('path', { d: 'M60 236c40-34 110-34 150 0M330 250c46-40 126-40 170 0', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.85 }));
    var play = h('a', 'play'); play.href = 'https://www.youtube.com/watch?v=' + s.cam; play.target = '_blank'; play.rel = 'noopener'; play.setAttribute('aria-label', 'Assistir a câmera ao vivo no YouTube');
    play.append(sv('svg', { viewBox: '0 0 24 24', width: 26, height: 26 }, sv('path', { d: 'M8 5l11 7-11 7z', fill: 'currentColor' })));
    var link = h('a', 'glass br', 'Assistir no YouTube ↗'); link.href = play.href; link.target = '_blank'; link.rel = 'noopener';
    return h('div', 'media', bg, h('span', 'glass tl live', h('i', ''), 'AO VIVO'), play, link);
  }
  D('cam', function (el, x) {
    var s = x.s;
    if (!s.cam) {
      el.replaceChildren(h('div', 'nocam', h('b', '', 'Este spot ainda não tem câmera ao vivo'), h('span', '', 'Escolha uma câmera na lista abaixo ou siga com a previsão deste spot.')));
      return;
    }
    if (!EMBED) { el.replaceChildren(poster(s)); return; }
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + s.cam + '?autoplay=1&mute=' + (S.sound ? 0 : 1) + '&playsinline=1&rel=0';
    f.title = 'Câmera ao vivo: ' + s.name + ' • ' + s.place;
    f.setAttribute('allow', FRAME_ALLOW); f.setAttribute('allowfullscreen', ''); f.setAttribute('frameborder', '0');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin'); f.className = 'frame';
    var kids = [h('div', 'media', f)];
    if (location.protocol === 'file:') kids.push(h('p', 'camnote', 'Aberto direto do arquivo: o YouTube pode recusar tocar. Rode ./start.sh e abra http://localhost:8080 (veja o README).'));
    el.replaceChildren.apply(el, kids);
  });
  dash.draw('camname', function (el) {
    var x = ctx(); if (!x) { el.replaceChildren('—'); return; }
    el.replaceChildren(mark(h('span', '', x.s.name + ' • ' + x.s.place), 'spots', 'name', x.si));
  });
  function hue(id) { var a = 0; for (var i = 0; i < id.length; i++) a = (a * 31 + id.charCodeAt(i)) % 360; return a; }
  dash.draw('camlist', function (el) {
    var list = ordered().filter(function (x) { return x.s.cam; }), items = [];
    list.forEach(function (x) {
      var th = h('span', 'th'); th.style.background = 'linear-gradient(135deg,hsl(' + hue(x.s.id) + ',45%,42%),hsl(' + ((hue(x.s.id) + 40) % 360) + ',50%,30%))';
      if (EMBED) th.style.backgroundImage = 'url(https://i.ytimg.com/vi/' + x.s.cam + '/mqdefault.jpg),' + th.style.background;
      var b = h('button', 'cc' + (x.s.id === S.spot ? ' on' : ''), th, h('span', 'ct', h('b', '', x.s.name), h('small', '', x.s.place.split(' • ')[0] === x.s.name ? x.s.place : x.s.place.split(' • ')[0])));
      b.type = 'button'; b.setAttribute('data-spot', x.s.id); b.setAttribute('aria-label', 'Câmera: ' + x.s.name + ' • ' + x.s.place);
      items.push(b);
    });
    el.replaceChildren.apply(el, items);
    var on = $('.cc.on', el); if (on) el.scrollLeft = Math.max(0, on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2);
  });

  /* ================= barra superior e textos ================= */
  D('place', function (el, x) { el.replaceChildren(mark(h('span', '', titleOf(x.s)), 'spots', 'name', x.si)); });
  D('headline', function (el, x) {
    var n = x.n, t = mark(h('span', '', titleOf(x.s)), 'spots', 'name', x.si);
    if (x.land) { el.replaceChildren(t, ' agora: ', val('now', 'temp', f0(cvT(n.temp)) + '°', x.ni), ' (sensação ', val('now', 'feels', f0(cvT(n.feels)) + '°', x.ni), '), vento de ', val('now', 'wind_kn', f0(cvS(n.wind_kn)), x.ni), ' ' + uS() + ' e ', val('now', 'rain_prob', f0(n.rain_prob), x.ni), '% de chance de chuva.'); return; }
    el.replaceChildren(t, ' agora: ondas de ', val('now', 'wave_height', f1(cvL(n.wave_height)), x.ni), ' ' + uL() + ' a ', val('now', 'wave_period', f0(n.wave_period), x.ni),
      ' s, vento de ', val('now', 'wind_kn', f0(cvS(n.wind_kn)), x.ni), ' ' + uS() + ' e ', val('now', 'rain_prob', f0(n.rain_prob), x.ni), '% de chance de chuva.');
  });
  D('srcnote', function (el, x) {
    var live = dash.sourceOf && dash.sourceOf(x.s.id) === 'live';
    el.replaceChildren(live ? 'Open-Meteo · ao vivo · ' + x.n.updated : 'Dados de exemplo' + (EMBED ? ' (sem conexão com o Open-Meteo)' : ''));
    el.classList.toggle('isLive', !!live);
  });

  /* textos dos menus de preferências */
  function sportsText() {
    var on = Object.keys(SPORTS).filter(function (k) { return P[k]; }).map(function (k) { return SPORTS[k]; });
    return on.length === 0 ? 'Nenhum' : on.length > 2 ? on[0] + ', ' + on[1] + ' +' + (on.length - 2) : on.join(' e ');
  }
  var TRANSLATED = ['pt', 'en', 'es', 'fr', 'de', 'it', 'ja', 'ru', 'sl', 'ur', 'id', 'ar', 'arz', 'zh', 'wuu'];
  var curLang = function () { return P.lang === 'auto' ? 'pt' : P.lang; };
  var langName = function (c) { var b = $('[data-lang="' + c + '"] b'); return b ? b.textContent : 'Português (Brasil)'; };
  var PROV = {
    apple: { title: 'Apple · vozes do iPhone', short: 'Apple', sub: 'Não precisa de internet' },
    google: { title: 'Google', short: 'Google', sub: 'Nível gratuito, pede a chave da sua conta' },
    elevenLabs: { title: 'ElevenLabs', short: 'ElevenLabs', sub: 'Nível gratuito, pede a chave da sua conta' },
    amazon: { title: 'Amazon', short: 'Amazon', sub: 'Nível gratuito, pede a chave da sua conta' }
  };
  var vprov = function () { return String(P.voice).split('|')[0] || 'apple'; };
  var vid = function () { return String(P.voice).split('|').slice(1).join('|'); };
  function credOk(p) {
    var c = P.cred;
    return p === 'apple' || (p === 'google' && !!c.google) || (p === 'elevenLabs' && !!c.elevenLabs) || (p === 'amazon' && !!c.awsKey && !!c.awsSecret && !!c.awsRegion);
  }
  /* vozes do provedor: no dispositivo, as do navegador no idioma do app; nos demais, o catálogo do app */
  function voicesOf(p) {
    if (p === 'apple') {
      var pre = curLang().split('-')[0], out = [{ id: '', name: 'Automática (melhor voz do idioma)', sub: pre }];
      try {
        (window.speechSynthesis.getVoices() || []).filter(function (v) { return v.lang.toLowerCase().indexOf(pre) === 0; })
          .forEach(function (v) { out.push({ id: v.voiceURI, name: v.name, sub: v.lang + (v.localService ? '' : ' · online') }); });
      } catch (e) { /* sem síntese de voz */ }
      return out;
    }
    var key = p === 'google' ? 'google' : p === 'elevenLabs' ? 'elevenLabs' : 'amazon';
    return VCAT[key].map(function (r) {
      return { id: r[0], name: r[1], sub: (r[2] === 'multi' ? 'multilíngue' : r[2]) + ' · ' + (r[3] === 'f' ? 'feminina' : 'masculina') + (r[4] ? ' · ' + r[4] : '') };
    });
  }
  function curVoice() {
    var list = voicesOf(vprov()); return list.filter(function (v) { return v.id === vid(); })[0] || list[0];
  }
  var SAMPLE = 'Oi! Eu sou o kai. Hoje o mar está bom para surfar: ondas de um metro e meio e vento fraco.';
  var playing = null;
  function playVoice(id) {
    try {
      var ss = window.speechSynthesis;
      if (playing === id) { ss.cancel(); playing = null; redraw(['voicecur', 'voicelist']); return; }
      ss.cancel();
      var u = new SpeechSynthesisUtterance(SAMPLE); u.lang = 'pt-BR'; u.rate = P.rate;
      if (vprov() === 'apple' && id) { var v = ss.getVoices().filter(function (x) { return x.voiceURI === id; })[0]; if (v) { u.voice = v; u.lang = v.lang; } }
      u.onend = u.onerror = function () { playing = null; redraw(['voicecur', 'voicelist']); };
      playing = id; ss.speak(u); redraw(['voicecur', 'voicelist']);
    } catch (e) { say('Voz indisponível neste navegador.'); }
  }
  var playBtn = function (id, label) {
    var on = playing === id, b = h('button', 'pf-play', h('i', '', on ? '■' : sv('svg', { viewBox: '0 0 24 24', width: 14, height: 14, fill: 'currentColor' }, sv('path', { d: 'M8 5l11 7-11 7z' }))));
    b.type = 'button'; b.setAttribute('data-play', id); b.setAttribute('aria-label', on ? 'Parar' : 'Tocar amostra'); return b;
  };
  var CHK = function () { return sv('svg', { viewBox: '0 0 24 24', width: 17, height: 17, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, sv('path', { d: 'M5 12.5l4.5 4.5L19 7' })); };
  var CHV = function () { return sv('svg', { viewBox: '0 0 24 24', width: 14, height: 14, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'class': 'chev' }, sv('path', { d: 'M9 6l6 6-6 6' })); };
  dash.draw('prefval', function (el) {
    var k = el.getAttribute('data-pv'), t = '—';
    if (k === 'appearance') t = { light: 'Claro', dark: 'Escuro', system: 'Sistema', custom: 'Custom' }[P.mode];
    else if (k === 'sports') t = sportsText();
    else if (k === 'language') t = langName(curLang());
    else if (k === 'units') t = IMP() ? 'Imperial' : 'Métrico';
    else if (k === 'rider') t = IMP() ? f0(P.height / 2.54) + ' in · ' + f0(P.weight * 2.20462) + ' lb' : f0(P.height) + ' cm · ' + f0(P.weight) + ' kg';
    else if (k === 'voice') t = PROV[vprov()].short;
    el.replaceChildren(t);
  });
  dash.draw('modenote', function (el) {
    el.replaceChildren({ light: 'Branco em todas as telas.', dark: 'Fundo do mar em todas as telas.', system: 'Segue o claro ou escuro do dispositivo.', custom: 'Usa o seu tema personalizado.' }[P.mode]);
  });
  dash.draw('langinfo', function (el) {
    el.replaceChildren(curLang() === 'pt' ? '' : 'Interface em português (tradução em breve)');
  });
  dash.draw('riderv', function (el) {
    var w = el.getAttribute('data-rv') === 'w';
    el.replaceChildren(w ? (IMP() ? f0(P.weight * 2.20462) + ' lb' : f0(P.weight) + ' kg') : (IMP() ? f0(P.height / 2.54) + ' in' : f0(P.height) + ' cm'));
  });
  var kiteFor = function (kn) { return Math.min(17, Math.max(5, Math.round(P.weight * 2.667 * (1 + (P.height - 175) / 175 * 0.2) / kn))); };
  dash.draw('kitenote', function (el) {
    el.replaceChildren('Com ' + kiteFor(18) + ' m² a ' + f0(cvS(18)) + ' ' + uS() + ' e ' + kiteFor(25) + ' m² a ' + f0(cvS(25)) + ' ' + uS() + '.');
  });
  dash.draw('prefmsg', function (el) { el.replaceChildren(S.msg); });
  dash.draw('voiceprov', function (el) {
    var rows = Object.keys(PROV).map(function (k) {
      var b = h('button', 'pf-ch' + (k === vprov() ? ' on' : ''), h('span', 'pf-ct', h('b', '', PROV[k].title), h('small', '', PROV[k].sub)), h('span', 'pf-ck', CHK()));
      b.type = 'button'; b.setAttribute('data-prov', k); return b;
    });
    el.replaceChildren.apply(el, rows);
  });
  dash.draw('voicecur', function (el) {
    var v = curVoice(), go = h('button', 'pf-go', h('span', '', v ? v.name : '—'), CHV());
    go.type = 'button'; go.setAttribute('data-go-scr', 'voicelist');
    el.replaceChildren(h('p', 'pf-h', 'Voz'), h('div', 'pf-vcur', playBtn(v ? v.id : '', 'amostra'), go));
  });
  dash.draw('voicecred', function (el) {
    var p = vprov(), out = [];
    function field(label, key, secure) {
      var i = h('input', 'pf-cred'); i.type = secure === false ? 'text' : 'password'; i.value = P.cred[key] || ''; i.placeholder = label;
      i.setAttribute('aria-label', label); i.setAttribute('data-cred', key); i.autocomplete = 'off'; i.spellcheck = false; out.push(i);
    }
    var hint = function (t) { out.push(h('p', 'pf-note', t)); };
    if (p === 'google') { field('Chave de API do Google Cloud', 'google'); hint('Google Cloud Console › APIs e serviços › Credenciais › Chave de API (com a API Text-to-Speech ativada).'); }
    else if (p === 'elevenLabs') { field('Chave de API da ElevenLabs', 'elevenLabs'); hint('elevenlabs.io › perfil › API Keys.'); }
    else if (p === 'amazon') {
      field('Access key ID (AWS)', 'awsKey'); field('Secret access key (AWS)', 'awsSecret'); field('Região (ex.: us-east-1)', 'awsRegion', false);
      hint('Console da AWS › IAM › usuário com a permissão AmazonPollyReadOnlyAccess › chaves de acesso.');
    }
    if (p !== 'apple' && !credOk(p)) out.push(h('p', 'pf-info', 'Sem a chave, o kai usa a voz do dispositivo.'));
    el.replaceChildren.apply(el, out);
  });
  dash.draw('voicelist', function (el) {
    var q = (($('[data-voiceq]') || {}).value || '').toLowerCase(), list = voicesOf(vprov()), cur = curVoice();
    var wrap = $('[data-voiceq-wrap]'); if (wrap) wrap.style.display = list.length > 8 ? '' : 'none';
    var rows = list.filter(function (v) { return !q || v.name.toLowerCase().indexOf(q) >= 0; }).map(function (v) {
      var b = h('div', 'pf-ch' + (cur && v.id === cur.id ? ' on' : ''), playBtn(v.id),
        h('button', 'pf-ct pf-vsel', h('b', '', v.name), h('small', '', v.sub)), h('span', 'pf-ck', CHK()));
      b.querySelector('.pf-vsel').setAttribute('data-vsel', v.id);
      b.querySelector('.pf-vsel').style.cssText = 'border:0;background:none;text-align:left;color:inherit;padding:0';
      return b;
    });
    el.replaceChildren.apply(el, rows.length ? rows : [h('p', 'pf-note', 'Nenhuma voz encontrada.')]);
  });
  dash.draw('themeprev', function (el) {
    var v = customVars(P.custom, P.scale), st = '--pv-bg:' + v['--bg'] + ';--pv-ink:' + v['--ink'] + ';--pv-ff:' + v['--ff'] + ';--pv-bar:' + v['--bar'] + ';--pv-bd:' + v['--bd'] + ';--pv-sel:' + v['--sel'] + ';--pv-panel:' + v['--panel'] + ';--pv-sec:' + v['--sec'] + ';--pv-acc:' + v['--acc'] + ';--pv-alert:' + v['--alert'];
    var d = h('div', 'pf-prev', h('div', 'bar', h('b', '', 'kai'), h('i', '', 'Ondulação'), h('em', '', 'Vento')),
      h('div', 'pn', h('small', '', 'Itacaré · Tiririca'), h('div', '', h('strong', '', '1,8 m'), h('span', '', 'SE · 12 s'), h('u', ''))));
    d.setAttribute('style', st); d.setAttribute('aria-hidden', 'true'); el.replaceChildren(d);
  });
  dash.draw('homesel', function (el) {
    var opts = dsRows('spots').map(function (s) { var o = h('option', '', titleOf(s)); o.value = s.id; return o; });
    el.replaceChildren.apply(el, opts); el.value = P.home;
  });

  /* ================= interação ================= */
  var DATA_DRAWS = ['wave', 'wind', 'clima', 'chuva', 'periodo', 'direcao', 'mare', 'agua', 'gauge', 'insight', 'hourly', 'days', 'b3links', 'place', 'headline', 'srcnote', 'kitenote'];
  var LIST_DRAWS = ['favhead', 'favlist', 'camlist', 'spotlist', 'searchlist'];
  var SPOT_DRAWS = DATA_DRAWS.concat(LIST_DRAWS, ['cam', 'camname']);
  var REDRAW_UNITS = ['wave', 'wind', 'clima', 'chuva', 'periodo', 'direcao', 'mare', 'agua', 'gauge', 'insight', 'hourly', 'days', 'headline', 'kitenote', 'prefval', 'riderv'];
  function syncFtab() {
    $$('[data-ftab]').forEach(function (b) { var on = b.getAttribute('data-ftab') === S.ftab; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  function redraw(names) { names.forEach(function (n) { dash.draw(n); }); }
  function play(names) { ANIM = true; redraw(names); ANIM = false; }
  function setOn(sel, test) {
    $$(sel).forEach(function (b) { var on = test(b); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  function syncSound() {
    $$('[data-sound]').forEach(function (b) {
      b.classList.toggle('on', S.sound); b.setAttribute('aria-pressed', S.sound ? 'true' : 'false');
      b.setAttribute('aria-label', S.sound ? 'Desativar o som da câmera' : 'Ativar o som da câmera');
      b.querySelector('.snd-on').style.display = S.sound ? '' : 'none'; b.querySelector('.snd-off').style.display = S.sound ? 'none' : '';
    });
  }
  function syncPrefs() {
    setOn('[data-mode],[data-modeon]', function (b) { return (b.getAttribute('data-mode') || b.getAttribute('data-modeon')) === P.mode; });
    setOn('[data-sport]', function (b) { return !!P[b.getAttribute('data-sport')]; });
    setOn('[data-lang]', function (b) { return b.getAttribute('data-lang') === curLang(); });
    setOn('[data-units]', function (b) { return b.getAttribute('data-units') === P.units; });
    setOn('[data-theme-id]', function (b) { return P.mode === 'custom' && b.getAttribute('data-theme-id') === P.theme; });
    $$('[data-theme-id] i').forEach(function (i) { var c = PRESETS[i.parentNode.getAttribute('data-theme-id')]; if (c) i.style.background = 'linear-gradient(135deg,' + c.bg + ',' + mix(c.bg, c.sel, 0.6) + ')'; });
    $$('[data-ck]').forEach(function (i) { i.value = P.custom[i.getAttribute('data-ck')].toLowerCase(); });
    $$('[data-ckb]').forEach(function (i) { i.checked = !!P.custom[i.getAttribute('data-ckb')]; });
    $$('[data-font]').forEach(function (i) { i.value = P.custom.font; });
    $$('[data-home]').forEach(function (i) { if (i.options.length) i.value = P.home; });
    redraw(['prefval', 'riderv', 'kitenote', 'modenote', 'langinfo', 'themeprev', 'voiceprov', 'voicecur', 'voicecred', 'voicelist', 'prefmsg', 'homesel']);
  }
  function commit(rd) { savePrefs(); applyTheme(); syncPrefs(); if (rd) redraw(rd); }
  function closePops(except) {
    $$('.pop.open').forEach(function (p) { if (p !== except) p.classList.remove('open'); });
    $$('[data-pop]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }
  function showScr(pop, name) {
    $$('.pscr', pop).forEach(function (s) { s.classList.toggle('on', s.getAttribute('data-scr') === name); });
    pop.scrollTop = 0;
  }
  var fold = function (x) { return String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); };
  function filterLangs(q) {
    q = fold(q); var shown = 0;
    $$('[data-lang]').forEach(function (b) { var ok = !q || fold(b.getAttribute('data-find')).indexOf(q) >= 0; b.hidden = !ok; if (ok) shown++; });
    $$('[data-langlist]').forEach(function (l) { l.hidden = !$$('[data-lang]', l).some(function (b) { return !b.hidden; }); });
    var oth = $('[data-langother]'); if (oth) oth.hidden = !!q || !$$('[data-lang]', $$('[data-langlist]')[1]).length;
    var none = $('[data-langnone]'); if (none) none.hidden = shown > 0;
  }
  function say(t) { S.msg = t; redraw(['prefmsg']); }

  /* troca de spot: tudo recarrega e os números sobem de novo desde o zero */
  function selectSpot(id, keepPops) {
    var sp = dsRows('spots'); if (!sp.some(function (s) { return s.id === id; })) return;
    S.spot = id; if (!keepPops) closePops();
    play(SPOT_DRAWS);
    if (dash.live) dash.live(id, function () { if (S.spot === id) play(DATA_DRAWS); });
  }
  function ensureVisible() {
    var list = ordered();
    if (!list.length) return;
    var cur = null; list.forEach(function (x) { if (x.s.id === S.spot) cur = x; });
    if (!cur) selectSpot(list[0].s.id, true);
  }
  function stepCam(dir) {
    var list = ordered().filter(function (x) { return x.s.cam; }); if (!list.length) return;
    var i = -1; list.forEach(function (x, k) { if (x.s.id === S.spot) i = k; });
    i = i < 0 ? (dir > 0 ? 0 : list.length - 1) : (i + dir + list.length) % list.length;
    selectSpot(list[i].s.id);
  }

  function useCustom(c, scale, name) {
    P.custom = { bg: c.bg, bars: c.bars, sel: c.sel, acc: c.acc, alert: c.alert, font: P.custom.font, grad: !!c.grad, darkBars: false };
    P.scale = scale || null; P.theme = name || ''; P.mode = 'custom';
  }
  var HEX = /^#[0-9a-fA-F]{6}$/;
  function act(a) {
    if (a === 'invite') {
      var txt = 'Conheça o kai: previsão de surf, kite, bike e trekking com agente de IA.';
      var copy = function () { try { navigator.clipboard.writeText(txt).then(function () { say('Convite copiado.'); }, function () { say(txt); }); } catch (e) { say(txt); } };
      if (navigator.share) navigator.share({ text: txt }).catch(function () { /* cancelado */ }); else copy();
    } else if (a === 'signout') say('Sessão encerrada (demonstração).');
    else if (a === 'delete') $$('[data-confirm]').forEach(function (c) { c.classList.add('show'); });
    else if (a === 'delete-no') $$('[data-confirm]').forEach(function (c) { c.classList.remove('show'); });
    else if (a === 'delete-yes') {
      P = clone(DEF); S.msg = 'Preferências apagadas.';
      try { localStorage.removeItem('kai.prefs'); localStorage.removeItem('kai.favs'); } catch (e) { /* ok */ }
      try { window.speechSynthesis.cancel(); } catch (e) { /* ok */ }
      if (window.MiniMapa && MiniMapa.reload) MiniMapa.reload();
      $$('[data-confirm]').forEach(function (c) { c.classList.remove('show'); });
      commit(REDRAW_UNITS.concat(LIST_DRAWS, ['prefmsg']));
    } else if (a === 'theme-share') {
      var code = JSON.stringify(P.custom);
      try { navigator.clipboard.writeText(code).then(function () { say('Código do tema copiado.'); }, function () { say(code); }); } catch (e) { say(code); }
    } else if (a === 'theme-import-open') $$('[data-import]').forEach(function (c) { c.classList.toggle('show'); });
    else if (a === 'theme-import') {
      var ta = $('[data-import] textarea');
      try {
        var o = JSON.parse(ta.value);
        if (!['bg', 'bars', 'sel', 'acc', 'alert'].every(function (k) { return HEX.test(o[k] || ''); })) throw new Error('x');
        useCustom(o, null, ''); if (FONTS[o.font]) P.custom.font = o.font; P.custom.darkBars = !!o.darkBars;
        say('Tema aplicado.'); commit();
      } catch (e) { say('Código de tema inválido.'); }
    } else if (a === 'theme-random') {
      var hue = Math.floor(Math.random() * 360), dark = Math.random() < 0.5;
      useCustom({ bg: hsl(hue, 30, dark ? 12 : 94), bars: hsl(hue, 30, dark ? 8 : 100), sel: hsl(hue, 35, dark ? 30 : 84), acc: hsl((hue + 30) % 360, 70, dark ? 72 : 30), alert: '#E2502B', grad: Math.random() < 0.5 }, null, '');
      commit();
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : e.target.parentElement;
    if (!t) return;
    var pb = t.closest('[data-pop]');
    if (pb) {
      var pop = pb.closest('.top').querySelector('[data-pop-for="' + pb.getAttribute('data-pop') + '"]');
      var open = !pop.classList.contains('open');
      closePops(pop);
      pop.classList.toggle('open', open);
      pb.setAttribute('aria-expanded', open ? 'true' : 'false');
      return;
    }
    var sb = t.closest('[data-spot]');
    if (sb) { selectSpot(sb.getAttribute('data-spot')); return; }
    var cm = t.closest('[data-cam]');
    if (cm) { stepCam(+cm.getAttribute('data-cam')); return; }
    var ft = t.closest('[data-ftab]');
    if (ft) { S.ftab = ft.getAttribute('data-ftab'); syncFtab(); redraw(['favhead', 'favlist']); return; }
    if (t.closest('[data-sound]')) { S.sound = !S.sound; syncSound(); redraw(['cam']); return; }
    var hm = t.closest('[data-hm]');
    if (hm) { S.hm = hm.getAttribute('data-hm'); dash.draw('hourly'); return; }
    if (t.closest('[data-hv]')) { S.hv = S.hv === 'chart' ? 'table' : 'chart'; dash.draw('hourly'); return; }
    var dm = t.closest('[data-dm]');
    if (dm) { S.dm = dm.getAttribute('data-dm'); dash.draw('days'); return; }
    var pp = t.closest('.pop-prefs');
    if (pp) {
      var x;
      if (t.closest('[data-close-pop]')) { closePops(); return; }
      if ((x = t.closest('[data-go-scr]'))) { showScr(pp, x.getAttribute('data-go-scr')); return; }
      if ((x = t.closest('[data-back]'))) { showScr(pp, x.getAttribute('data-back') || 'root'); return; }
      if ((x = t.closest('[data-step]'))) {
        var sp = x.getAttribute('data-step').split(':'), dl = +sp[1];
        if (sp[0] === 'height') P.height = Math.min(230, Math.max(100, P.height + dl * (IMP() ? 2.54 : 1)));
        else P.weight = Math.min(200, Math.max(30, P.weight + dl / (IMP() ? 2.20462 : 1)));
        savePrefs(); redraw(['prefval', 'riderv', 'kitenote']); return;
      }
      if ((x = t.closest('[data-prov]'))) {
        var np = x.getAttribute('data-prov'), pre = curLang().split('-')[0], vs = voicesOf(np);
        var pf = np === 'apple' ? null : vs.filter(function (v) { return v.sub.indexOf(pre) === 0; })[0] || vs[0];
        P.voice = np + '|' + (pf ? pf.id : ''); try { window.speechSynthesis.cancel(); } catch (e) { /* ok */ } playing = null; commit(); return;
      }
      if ((x = t.closest('[data-vsel]'))) {
        P.voice = vprov() + '|' + x.getAttribute('data-vsel'); try { window.speechSynthesis.cancel(); } catch (e) { /* ok */ } playing = null;
        commit(); showScr(pp, 'voice'); return;
      }
      if ((x = t.closest('[data-play]'))) { playVoice(x.getAttribute('data-play')); return; }
      if ((x = t.closest('[data-mode]'))) { P.mode = x.getAttribute('data-mode'); commit(); return; }
      if ((x = t.closest('[data-sport]'))) { var k = x.getAttribute('data-sport'); P[k] = !P[k]; commit(LIST_DRAWS); ensureVisible(); return; }
      if ((x = t.closest('[data-lang]'))) { P.lang = x.getAttribute('data-lang'); commit(); return; }
      if ((x = t.closest('[data-units]'))) { P.units = x.getAttribute('data-units'); commit(REDRAW_UNITS); return; }
      if ((x = t.closest('[data-theme-id]'))) { var n = x.getAttribute('data-theme-id'); useCustom(PRESETS[n], PRESETS[n].scale, n); commit(); return; }
      if ((x = t.closest('[data-tt]'))) {
        var which = x.getAttribute('data-tt');
        setOn('[data-tt]', function (b) { return b === x; });
        $$('[data-tp]').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-tp') === which); });
        return;
      }
      if ((x = t.closest('[data-act]'))) { act(x.getAttribute('data-act')); return; }
      return;
    }
    if (!t.closest('.pop')) closePops();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePops(); });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t.matches) return;
    if (t.matches('.sq')) { S.q = t.value; dash.draw('searchlist'); }
    else if (t.matches('[data-ck]')) { P.custom[t.getAttribute('data-ck')] = t.value.toUpperCase(); P.scale = null; P.theme = ''; P.mode = 'custom'; commit(); }
    else if (t.matches('[data-langq]')) filterLangs(t.value);
    else if (t.matches('[data-voiceq]')) redraw(['voicelist']);
    else if (t.matches('[data-cred]')) { P.cred[t.getAttribute('data-cred')] = t.value.trim(); savePrefs(); var iv = $('.pf-info', t.parentNode); if (iv) iv.hidden = true; }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t.matches) return;
    if (t.matches('[data-dd]')) { S.dd = +t.value; dash.draw('days'); }
    else if (t.matches('[data-home]')) { P.home = t.value; savePrefs(); redraw(LIST_DRAWS); S.msg = 'Spot preferido salvo. Ele carrega primeiro ao abrir o Kai-web.'; redraw(['prefmsg']); }
    else if (t.matches('[data-font]')) { P.custom.font = t.value; P.mode = 'custom'; commit(); }
    else if (t.matches('[data-ckb]')) { P.custom[t.getAttribute('data-ckb')] = t.checked; P.mode = 'custom'; commit(); }
  });
  if (window.matchMedia) {
    try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if (P.mode === 'system') applyTheme(); }); } catch (e) { /* ok */ }
  }

  /* ================= tamanho ================= */
  function layout() {
    var root = document.getElementById('kx'); if (!root) return;
    var stage = $('.stage', root), v = $('#kw', root);
    var w = Math.max(280, stage.clientWidth);
    root.classList.toggle('narrow', w < 900);
    root.classList.toggle('med', w >= 900 && w < 1180);
    if (w < 900) { v.style.setProperty('--h', 'auto'); v.style.height = 'auto'; return; }
    var H = Math.max(640, Math.min(1000, (window.innerHeight || 800) - 64));
    v.style.setProperty('--h', H + 'px'); v.style.height = H + 'px';
  }
  window.addEventListener('resize', layout);

  /* ================= início: o spot preferido carrega primeiro ================= */
  var started = false;
  function start() {
    if (started) return;
    var sp = dsRows('spots'); if (!sp.length) return;
    started = true;
    var home = sp.filter(function (s) { return s.id === P.home; })[0] || sp[0];
    S.spot = home.id;
    layout(); syncSound();
    if (!EMBED) play(SPOT_DRAWS);   /* no artefato os dados chegam depois do script */
    if (!enabled(home)) { var f = ordered()[0]; if (f) selectSpot(f.s.id); }
    if (dash.live) dash.live(S.spot, function () { play(DATA_DRAWS); });
    setTimeout(function () { ANIM = false; }, 900);
  }
  dash.onData(function () { layout(); start(); });
  applyTheme(); syncPrefs(); layout(); syncSound();

  /* ================= janelas de Vento e Clima (componente isolado: js/detalhes.js) ================= */
  var dpWind = $('[data-dp="wind"]'), dpClima = $('[data-dp="clima"]');
  function uvText(u) { return u <= 2 ? 'Baixo' : u <= 5 ? 'Moderado' : u <= 7 ? 'Alto' : u <= 10 ? 'Muito alto' : 'Extremo'; }
  function detailData(kind) {
    var x = ctx(); if (!x) return null;
    var s = x.s, n = x.n, d0 = x.dy[0].r;
    var windy = { zoom: 8, overlay: kind === 'wind' ? 'wind' : 'temp', metricWind: IMP() ? 'mph' : 'kt', metricTemp: IMP() ? '°F' : '°C' };
    if (kind === 'wind') {
      return {
        place: titleOf(s), lat: s.lat, lng: s.lon, speedUnit: uS(), kite: x.sp.indexOf('kite') >= 0, windy: windy,
        now: { v: cvS(n.wind_kn), gust: cvS(n.wind_gust), dir: n.wind_dir, cls: windCls(n.wind_kn) },
        hours: x.hr.map(function (q) { return { hour: q.r.hour, v: cvS(q.r.wind_kn), dir: q.r.wind_dir, cls: windCls(q.r.wind_kn), kite: kiteFor(Math.max(1, q.r.wind_kn)) }; }),
        days: x.dy.map(function (q) { return { label: q.r.dow, max: cvS(q.r.wind_max), cls: windCls(q.r.wind_max) }; })
      };
    }
    var un = IMP() ? '°F' : '°C', un0 = '°', df = n.feels - n.temp;
    var days = x.dy.slice(0, 6);
    windy.zoom = 7;
    return {
      place: titleOf(s), lat: s.lat, lng: s.lon, windy: windy, unit: un0, cond: n.condition,
      temp: cvT(n.temp), feels: cvT(n.feels), min: cvT(d0.temp_min), max: cvT(d0.temp_max),
      uv: n.uv, uvText: uvText(n.uv),
      feelsText: df <= -2 ? 'Mais fria que o termômetro' : df >= 2 ? 'Mais quente que o termômetro' : 'Parecida com a temperatura',
      summary: n.condition + '. Máxima de ' + f0(cvT(d0.temp_max)) + un + ' e mínima de ' + f0(cvT(d0.temp_min)) + un + '; chance de chuva de ' + n.rain_prob + '% agora.',
      hours: x.hr.slice(0, 6).map(function (q, k) { return { label: k === 0 ? 'Agora' : (q.r.hour < 10 ? '0' : '') + q.r.hour + 'h', temp: cvT(q.r.temp), rain: q.r.rain_prob }; }),
      days: days.map(function (q, k) { return { label: q.r.dow, rain: q.r.rain_prob, min: cvT(q.r.temp_min), max: cvT(q.r.temp_max), current: k === 0 ? cvT(n.temp) : null }; })
    };
  }
  if (window.Detalhes && EMBED) {
    Detalhes.init({
      root: $('#kw'), embed: EMBED, source: detailData,
      openers: { wind: dpWind, clima: dpClima },
      beforeOpen: function () { if (window.MiniMapa && MiniMapa.close) MiniMapa.close(); }
    });
  } else {
    /* prévia do artefato: sem janelas, então a área não finge ser um botão */
    [dpWind, dpClima].forEach(function (el) {
      if (!el) return;
      ['role', 'tabindex', 'aria-label', 'data-dp'].forEach(function (a) { el.removeAttribute(a); });
      el.classList.remove('hit');
    });
  }

  /* ================= mini mapa dos favoritos (componente isolado: js/minimapa.js) ================= */
  var mmBtn = $('[data-mm-open]');
  if (mmBtn) {
    mmBtn.addEventListener('click', function () { if (window.Detalhes) Detalhes.close(); }, true);
    if (!window.MiniMapa || !EMBED) mmBtn.hidden = true;   /* a prévia do artefato não carrega mapas */
    else {
      var mmSpot = function (s) { return { id: s.id, name: s.name, region: s.place, lat: s.lat, lng: s.lon, cam: s.cam || null }; };
      MiniMapa.init({
        root: $('#kw'), opener: mmBtn,
        spots: function () { return dsRows('spots').map(mmSpot); },
        seed: function () { return dsRows('spots').filter(function (s) { return s.id === P.home; }).map(mmSpot); },
        onChange: function () { redraw(['favhead', 'favlist']); }
      });
      redraw(['favhead', 'favlist']);
    }
  }
})();
