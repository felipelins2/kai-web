/* Kai-web · camada de dados do site independente.
 * Implementa a mesma interface `dash` que o artefato usa (data, draw, onData),
 * lê os dados de exemplo de js/data.js e, quando há internet, troca-os pela
 * previsão ao vivo do Open-Meteo para o spot escolhido. */
(function () {
  var K = window.KAI;
  var drawers = {}, listeners = [], src = {}, pending = {};
  var DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
  var DOW = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  var lab = function (d) { return DIRS[Math.floor(((d % 360) + 360) % 360 / 22.5 + 0.5) % 16]; };
  var surfLabel = function (h) { return h < 0.7 ? 'Pequena' : h < 1.4 ? 'Média' : h < 2.2 ? 'Grande' : h < 4 ? 'Muito grande' : 'Enorme'; };
  var COND = function (c) {
    if (c === 0) return 'Céu limpo'; if (c === 1) return 'Predominantemente limpo'; if (c === 2) return 'Parcialmente nublado';
    if (c === 3) return 'Nublado'; if (c === 45 || c === 48) return 'Neblina'; if (c >= 51 && c <= 57) return 'Garoa';
    if (c >= 61 && c <= 67) return 'Chuva'; if (c >= 71 && c <= 77) return 'Neve'; if (c >= 80 && c <= 82) return 'Pancadas de chuva';
    if (c >= 95) return 'Trovoadas'; return 'Parcialmente nublado';
  };

  function idxOf(id) { for (var i = 0; i < K.spots.length; i++) if (K.spots[i].id === id) return i; return -1; }
  function localParts(tz) {
    try {
      var p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()), o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return { h: +o.hour, m: +o.minute };
    } catch (e) { var d = new Date(); return { h: d.getHours(), m: d.getMinutes() }; }
  }
  var two = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------- exemplo: ajusta o "agora" à hora local de cada spot ---------- */
  function adaptSample() {
    var today = new Date();
    K.spots.forEach(function (s, i) {
      var n = K.now[i], lp = localParts(s.tz), h = lp.h, dl = n.feels - n.temp;
      var base = i * 24, r = K.hourly[base + h], nx = K.hourly[base + ((h + 1) % 24)];
      n.hour = h; n.updated = two(h) + ':' + two(lp.m);
      ['wave_height', 'wave_period', 'wind_kn', 'wind_dir', 'temp', 'rain_prob', 'rain_mm', 'water_temp', 'tide_m'].forEach(function (k) { n[k] = r[k]; });
      n.wind_dir_label = lab(n.wind_dir);
      if (s.kind !== 'land') { n.surf_label = surfLabel(n.wave_height); n.tide_state = nx.tide_m >= r.tide_m ? 'enchendo' : 'descendo'; }
      n.wind_gust = Math.max(n.wind_gust, Math.round(n.wind_kn * 1.3));
      n.feels = n.temp + dl;
    });
    K.daily.forEach(function (d) {
      var dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() + d.d);
      d.dow = d.d === 0 ? 'Hoje' : DOW[dt.getDay()];
      d.date = dt.getFullYear() + '-' + two(dt.getMonth() + 1) + '-' + two(dt.getDate());
    });
  }

  /* ---------- Open-Meteo ---------- */
  function getJSON(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
  }
  var nz = function (v) { return v == null || !isFinite(v) ? null : +v; };
  var n0 = function (v) { return v == null || !isFinite(v) ? 0 : +v; };
  function applyLive(si, fc, mr) {
    var s = K.spots[si], land = s.kind === 'land';
    var H = fc.hourly, M = mr && mr.hourly, off = (fc.utc_offset_seconds || 0) * 1000;
    var nowKey = new Date(Date.now() + off).toISOString().slice(0, 13);
    var i0 = -1;
    for (var i = 0; i < H.time.length; i++) if (H.time[i].slice(0, 13) === nowKey) { i0 = i; break; }
    if (i0 < 0 || i0 + 24 > H.time.length) throw new Error('hora');
    var mi = {};
    if (M) M.time.forEach(function (t, j) { mi[t] = j; });
    function mval(key, t) { if (!M || M[key] == null) return null; var j = mi[t]; return j == null ? null : nz(M[key][j]); }
    var rows = [];
    for (var k = i0; k < H.time.length; k++) {
      var t = H.time[k];
      rows.push({
        t: t, hour: +t.slice(11, 13),
        wave_height: land ? null : mval('wave_height', t), wave_period: land ? null : mval('wave_period', t),
        wave_dir: land ? null : mval('wave_direction', t), water_temp: land ? null : mval('sea_surface_temperature', t),
        tide_m: land ? null : mval('sea_level_height_msl', t),
        wind_kn: n0(H.wind_speed_10m[k]), wind_gust: n0(H.wind_gusts_10m[k]), wind_dir: n0(H.wind_direction_10m[k]),
        temp: n0(H.temperature_2m[k]), feels: n0(H.apparent_temperature[k]), humidity: n0(H.relative_humidity_2m[k]),
        uv: n0(H.uv_index && H.uv_index[k]), cloud: n0(H.cloud_cover[k]), code: n0(H.weather_code && H.weather_code[k]),
        rain_prob: n0(H.precipitation_probability[k]), rain_mm: n0(H.precipitation[k]), day: t.slice(0, 10)
      });
    }
    if (!land && rows[0].wave_height == null) throw new Error('sem ondas');
    var c = rows[0], next = rows[1] || c, rn3 = 0;
    for (var q = 0; q < 3 && q < rows.length; q++) rn3 += rows[q].rain_mm;
    var base = si * 24, hourly = [];
    for (var j = 0; j < 24; j++) {
      var r = rows[j];
      hourly.push({
        spot: s.id, hour: r.hour, wave_height: r.wave_height == null ? null : +r.wave_height.toFixed(1), wave_period: r.wave_period == null ? null : Math.round(r.wave_period),
        wind_kn: Math.round(r.wind_kn), wind_dir: Math.round(r.wind_dir), temp: Math.round(r.temp), rain_prob: Math.round(r.rain_prob),
        rain_mm: +r.rain_mm.toFixed(1), water_temp: r.water_temp == null ? null : Math.round(r.water_temp), tide_m: r.tide_m == null ? null : +r.tide_m.toFixed(2)
      });
    }
    var now = {
      spot: s.id, hour: c.hour,
      wave_height: c.wave_height == null ? null : +c.wave_height.toFixed(1), wave_period: c.wave_period == null ? null : Math.round(c.wave_period),
      wave_dir: c.wave_dir == null ? null : Math.round(c.wave_dir), wave_dir_label: c.wave_dir == null ? null : lab(c.wave_dir),
      surf_label: c.wave_height == null ? null : surfLabel(c.wave_height),
      tide_m: c.tide_m == null ? null : +c.tide_m.toFixed(2), tide_state: c.tide_m == null || next.tide_m == null ? null : (next.tide_m >= c.tide_m ? 'enchendo' : 'descendo'),
      water_temp: c.water_temp == null ? null : Math.round(c.water_temp),
      wind_kn: Math.round(c.wind_kn), wind_gust: Math.round(c.wind_gust), wind_dir: Math.round(c.wind_dir), wind_dir_label: lab(c.wind_dir),
      temp: Math.round(c.temp), feels: Math.round(c.feels), humidity: Math.round(c.humidity), uv: Math.round(c.uv), cloud: Math.round(c.cloud),
      condition: COND(c.code), rain_prob: Math.round(c.rain_prob), rain_mm: +c.rain_mm.toFixed(1), rain_next3h: +rn3.toFixed(1),
      updated: two(c.hour) + ':' + two(localParts(s.tz).m)
    };
    var days = {}, order = [];
    rows.forEach(function (r) {
      if (!days[r.day]) { days[r.day] = []; order.push(r.day); }
      days[r.day].push(r);
    });
    var daily = [];
    for (var d = 0; d < 7 && d < order.length; d++) {
      var rr = days[order[d]], wv = rr.map(function (x) { return x.wave_height; }).filter(function (x) { return x != null; });
      var dt = new Date(order[d] + 'T12:00:00');
      daily.push({
        spot: s.id, d: d, date: order[d], dow: d === 0 ? 'Hoje' : DOW[dt.getDay()],
        wave_max: wv.length ? +Math.max.apply(null, wv).toFixed(1) : null,
        wave_avg: wv.length ? +(wv.reduce(function (a, b) { return a + b; }, 0) / wv.length).toFixed(1) : null,
        wind_max: Math.round(Math.max.apply(null, rr.map(function (x) { return x.wind_kn; }))),
        temp_min: Math.round(Math.min.apply(null, rr.map(function (x) { return x.temp; }))),
        temp_max: Math.round(Math.max.apply(null, rr.map(function (x) { return x.temp; }))),
        rain_prob: Math.round(Math.max.apply(null, rr.map(function (x) { return x.rain_prob; }))),
        rain_mm: +rr.reduce(function (a, x) { return a + x.rain_mm; }, 0).toFixed(1)
      });
    }
    if (daily.length < 7) throw new Error('dias');
    K.now[si] = now;
    for (var u = 0; u < 24; u++) K.hourly[base + u] = hourly[u];
    for (var v = 0; v < 7; v++) K.daily[si * 7 + v] = daily[v];
  }
  function live(id, cb) {
    var si = idxOf(id);
    if (si < 0 || pending[id]) return;
    var s = K.spots[si];
    if (src[id] === 'live' && src[id + ':at'] && Date.now() - src[id + ':at'] < 10 * 60 * 1000) return;
    pending[id] = true;
    var q = 'latitude=' + s.lat + '&longitude=' + s.lon + '&timezone=auto&forecast_days=8';
    var fcU = 'https://api.open-meteo.com/v1/forecast?' + q + '&wind_speed_unit=kn&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,precipitation,cloud_cover,wind_speed_10m,wind_gusts_10m,wind_direction_10m,uv_index,weather_code';
    var mrU = 'https://marine-api.open-meteo.com/v1/marine?' + q + '&hourly=wave_height,wave_period,wave_direction,sea_surface_temperature,sea_level_height_msl';
    Promise.all([getJSON(fcU), s.kind === 'land' ? Promise.resolve(null) : getJSON(mrU).catch(function () { return null; })])
      .then(function (r) {
        applyLive(si, r[0], r[1]);
        src[id] = 'live'; src[id + ':at'] = Date.now();
        pending[id] = false; if (cb) cb();
      })
      .catch(function () { pending[id] = false; if (!src[id]) src[id] = 'sample'; });
  }

  adaptSample();
  window.dash = {
    standalone: true,
    data: function (id) { return { status: 'ok', data: K[id] }; },
    draw: function (n, f) {
      if (f) drawers[n] = f;
      var fn = drawers[n]; if (!fn) return;
      Array.prototype.slice.call(document.querySelectorAll('[data-draw="' + n + '"]')).forEach(function (e) { fn(e); });
    },
    onData: function (f) { listeners.push(f); setTimeout(f, 0); },
    live: live,
    sourceOf: function (id) { return src[id] || 'sample'; }
  };
})();
