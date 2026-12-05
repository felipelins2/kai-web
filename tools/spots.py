"""Catálogo de spots do Kai-web e dados de exemplo (determinísticos).

Rodar:  python3 tools/spots.py   -> escreve js/data.js e artifact/*.json
Os valores de exemplo só aparecem quando a previsão ao vivo (Open-Meteo)
não está disponível; o site avisa quando está usando exemplos.
"""
import datetime
import hashlib
import json
import math
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SP, BR, LIS = 'America/Sao_Paulo', 'America/Sao_Paulo', 'Europe/Lisbon'

# id, nome, local, lat, lon, fuso, esportes, câmera (id do vídeo no YouTube), tipo
S = [
    ('banzai', 'North Shore', 'Banzai Pipeline • HI', 21.665, -158.053, 'Pacific/Honolulu', 'surf', '2d5zeFKgPjU', 'sea'),
    ('copacabana', 'Rio de Janeiro', 'Copacabana • Posto 6 • RJ', -22.9876, -43.1913, BR, 'surf', 'Bz9Hkrk1NcY', 'sea'),
    ('boqueirao', 'Praia Grande', 'Boqueirão • SP', -24.0075, -46.4120, BR, 'surf', 'kawl6kTUfaE', 'sea'),
    ('lagoinha', 'Florianópolis', 'Lagoinha do Norte • SC', -27.3978, -48.4306, BR, 'surf', 'MQDs8aq_Bu0', 'sea'),
    ('jurere', 'Florianópolis', 'Jurerê Internacional • SC', -27.4398, -48.5081, BR, 'surf', 'wCMacsxZqLI', 'sea'),
    ('pitangueiras', 'Guarujá', 'Pitangueiras • SP', -23.9937, -46.2563, BR, 'surf', 'q5jrRV0Tc-Y', 'sea'),
    ('praiaforte', 'Cabo Frio', 'Praia do Forte • RJ', -22.8754, -42.0094, BR, 'surf', 'UY31kBPJWCY', 'sea'),
    ('santos3', 'Santos', 'Canal 3 • SP', -23.9722, -46.3300, BR, 'surf', 'wUFev9VmbsY', 'sea'),
    ('santos2', 'Santos', 'Gonzaga • Canal 2 • SP', -23.9690, -46.3340, BR, 'surf', 'fWYWcFH4w_I', 'sea'),
    ('enseada', 'Guarujá', 'Enseada • Posto 11 • SP', -23.9855, -46.2215, BR, 'surf', 'v5Y6WsD577M', 'sea'),
    ('arroiosilva', 'Arroio do Silva', 'Araranguá • SC', -28.9786, -49.4228, BR, 'surf', 'LJ2Y9OX_AHo', 'sea'),
    ('rincao', 'Balneário Rincão', 'Içara • SC', -28.8170, -49.2330, BR, 'surf', 'Ghb1EcQAPNU', 'sea'),
    ('ingleses', 'Florianópolis', 'Ingleses • SC', -27.4337, -48.3892, BR, 'surf', 'mmfsg28Xs2A', 'sea'),
    ('campeche', 'Florianópolis', 'Campeche • SC', -27.6718, -48.4694, BR, 'surf', 'rdCrFl1VlUQ', 'sea'),
    ('barralagoa', 'Florianópolis', 'Barra da Lagoa • SC', -27.5740, -48.4250, BR, 'surf', 'BuaUxHlGGXA', 'sea'),
    ('barralagoa2', 'Florianópolis', 'Barra da Lagoa 2 • SC', -27.5735, -48.4245, BR, 'surf', 'I-0f7Lf2ff0', 'sea'),
    ('praiagrande', 'Praia Grande', 'SP', -24.0300, -46.4700, BR, 'surf', 'N_UQicZLqv8', 'sea'),
    ('jatiuca', 'Maceió', 'Jatiúca • Posto 7 • AL', -9.6416, -35.7040, 'America/Maceio', 'surf', '39BQpSvKqIw', 'sea'),
    ('xangri', 'Xangri-Lá', 'RS', -29.8115, -50.0422, BR, 'surf', 'tPaw_qhLro0', 'sea'),
    ('itarare', 'São Vicente', 'Itararé • SP', -23.9789, -46.3818, BR, 'surf', 'pGo2_XteHGw', 'sea'),
    ('peruibe', 'Peruíbe', 'Quiosque Caravelas 37 • SP', -24.3190, -46.9987, BR, 'surf', 'gGQcYOflJx4', 'sea'),
    ('arraial', 'Arraial do Cabo', 'RJ', -22.9661, -42.0278, BR, 'surf', 'EGvlQoxwehI', 'sea'),
    ('pontanegra', 'Natal', 'Ponta Negra • RN', -5.8818, -35.1745, 'America/Fortaleza', 'surf', 's1M-3FQPQWk', 'sea'),
    ('pacifica', 'Pacifica', 'California • EUA', 37.5985, -122.5060, 'America/Los_Angeles', 'surf', 'TDcKozRHlKs', 'sea'),
    ('seychelles', 'Seychelles', 'Mahé', -4.6796, 55.4920, 'Indian/Mahe', 'surf', 'Thtj8Ht7Z_c', 'sea'),
    ('caparica1', 'Costa da Caparica', 'Almada • Portugal', 38.6450, -9.2360, LIS, 'surf', 'oDbKeeojgyk', 'sea'),
    ('caparica2', 'Santo António da Caparica', 'Almada • Portugal', 38.6480, -9.2350, LIS, 'surf', 'tPyuZmiVW2U', 'sea'),
    ('candeias', 'Candeias', 'Jaboatão • PE', -8.2090, -34.9190, 'America/Recife', 'surf', 'opvT9Rq9mM4', 'sea'),
    ('calhetas', 'Calhetas', 'Cabo de Santo Agostinho • PE', -8.3318, -34.9507, 'America/Recife', 'surf', 'sCmXpBwHvqY', 'sea'),
    ('toninhas', 'Ubatuba', 'Toninhas • Canto Direito • SP', -23.4548, -45.0570, BR, 'surf', 'ap50yYSfSHs', 'sea'),
    ('mambo', 'Curaçao', 'Mambo Beach', 12.0830, -68.8970, 'America/Curacao', 'surf', 'loHbMM9JfCs', 'sea'),
    ('saotorpes', 'Sines', 'São Torpes • Portugal', 37.9139, -8.7990, LIS, 'surf', '0HjEt-0nLII', 'sea'),
    ('meco', 'Sesimbra', 'Praia do Meco • Portugal', 38.4740, -9.1840, LIS, 'surf', 'EqnyST2s53I', 'sea'),
    ('paineiras', 'Rio de Janeiro', 'Paineiras • Corcovado • RJ', -22.9520, -43.2400, BR, 'cycling,trekking', '9bIznV-kAmg', 'land'),
    # spots salvos do app sem câmera
    ('itacare', 'Itacaré', 'Tiririca • BA', -14.2850, -38.9850, 'America/Bahia', 'surf', '', 'sea'),
    ('cumbuco', 'Cumbuco', 'Caucaia • CE', -3.6230, -38.7340, 'America/Fortaleza', 'kite', '', 'sea'),
    ('jeri', 'Jericoacoara', 'CE', -2.7900, -40.5120, 'America/Fortaleza', 'kite', '', 'sea'),
    ('joaquina', 'Joaquina', 'Florianópolis • SC', -27.6290, -48.4440, BR, 'surf', '', 'sea'),
    ('saquarema', 'Saquarema', 'Itaúna • RJ', -22.9358, -42.4753, BR, 'surf', '', 'sea'),
    ('arpoador', 'Arpoador', 'Ipanema • RJ', -22.9890, -43.1920, BR, 'surf', '', 'sea'),
    ('maresias', 'Maresias', 'São Sebastião • SP', -23.7980, -45.5600, BR, 'surf', '', 'sea'),
]

DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO']
DOW = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']


def lab(deg):
    return DIRS[int((deg % 360) / 22.5 + 0.5) % 16]


def rnd(sid, k):
    """número determinístico 0..1 por spot e chave"""
    h = hashlib.sha1((sid + k).encode()).hexdigest()
    return int(h[:8], 16) / 0xFFFFFFFF


def surf_label(h):
    return ('Pequena' if h < 0.7 else 'Média' if h < 1.4 else 'Grande' if h < 2.2 else 'Muito grande' if h < 4 else 'Enorme')


def sample_for(i, sp):
    sid, name, place, lat, lon, tz, sports, cam, kind = sp
    land = kind == 'land'
    r = lambda k: rnd(sid, k)
    if sid == 'banzai':
        # valores do print de referência do app
        h0, per, wdir, wind, gust, wd = 3.3, 11, 25, 16, 35, 90
        temp, feels, rain, water, tide0, phase = 26, 24, 43, 26, 0.51, 6.663
    else:
        h0 = round(0.6 + r('h') * 2.6, 1)
        per = int(7 + r('p') * 7)
        wdir = int(r('d') * 360)
        wind = int(5 + r('w') * 17)
        gust = int(wind * (1.3 + r('g') * 0.7))
        wd = int(r('wd') * 360)
        temp = round(31 - abs(lat) * 0.35 + (r('t') - 0.5) * 4)
        feels = temp + int((r('f') - 0.35) * 6)
        rain = int(r('r') * 70)
        water = int(max(14, min(29, 29 - abs(lat) * 0.32 + (r('wt') - 0.5) * 2)))
        tide0, phase = None, r('ph') * 12.4
    if land:
        h0, per, wdir, water = 0, 0, 0, 0
        wind, gust, wd, temp, feels, rain = 9, 15, 150, 24, 26, 35
    hum = int(55 + r('hu') * 35)
    uv = int(3 + r('uv') * 8)
    cloud = int(r('c') * 90)
    cond = 'Céu limpo' if cloud < 15 else 'Parcialmente nublado' if cloud < 55 else 'Nublado' if rain < 40 else 'Chuva fraca'
    tide = lambda h: round(1.0 + 0.9 * math.sin(2 * math.pi * (h - phase) / 12.4), 2)
    hourly = []
    for h in range(24):
        f = 1 + 0.10 * math.sin((h + r('hs') * 6) / 3.8)
        diurnal = math.cos((h - 14) / 24 * 2 * math.pi)
        hourly.append(dict(
            spot=sid, hour=h,
            wave_height=None if land else round(max(0.2, h0 * f), 1),
            wave_period=None if land else max(5, int(per + round(math.sin(h / 5.0 + r('ps'))))),
            wind_kn=max(1, int(round(wind * (0.7 + 0.15 * (1 + diurnal))))),
            wind_dir=(wd + (h - 12) * 2) % 360,
            temp=int(round(temp - 4.5 + 4.5 * diurnal + 0.0)),
            rain_prob=int(max(0, min(95, rain + 18 * math.sin(h / 3.1 + r('rs') * 6) - 8))),
            rain_mm=round(max(0, (rain - 40) / 40 * 0.5 * (1 + math.sin(h / 2.0))), 1),
            water_temp=None if land else water,
            tide_m=None if land else tide(h)))
    # a "tide0" de referência já cai no 14h com a fase calculada
    h14 = hourly[14]
    state = 'enchendo' if (not land and tide(15) > tide(14)) else 'descendo'
    now = dict(
        spot=sid, hour=14,
        wave_height=None if land else h0, wave_period=None if land else per,
        wave_dir=None if land else wdir, wave_dir_label=None if land else lab(wdir),
        surf_label=None if land else surf_label(h0),
        tide_m=h14['tide_m'], tide_state=None if land else state, water_temp=None if land else water,
        wind_kn=wind, wind_gust=gust, wind_dir=wd, wind_dir_label=lab(wd),
        temp=temp, feels=feels, humidity=hum, uv=uv, cloud=cloud, condition=cond,
        rain_prob=rain, rain_mm=0.0, rain_next3h=round(rain / 100 * 3.2, 1), updated='14:05')
    now['rain_mm'] = h14['rain_mm']
    hourly[14].update(wave_height=now['wave_height'], wave_period=now['wave_period'], wind_kn=wind, wind_dir=wd,
                      temp=temp, rain_prob=rain, water_temp=None if land else water)
    daily = []
    today = datetime.date(2026, 12, 5)
    for d in range(7):
        k = lambda s: r('d%d%s' % (d, s))
        day = today + datetime.timedelta(days=d)
        mx = None if land else round(max(0.4, h0 * (0.75 + k('a') * 0.7)), 1)
        daily.append(dict(
            spot=sid, d=d, date=day.isoformat(), dow='Hoje' if d == 0 else DOW[day.weekday()],
            wave_max=mx, wave_avg=None if land else round(mx * 0.78, 1),
            wind_max=int(wind * (0.8 + k('b') * 0.9)),
            temp_min=int(temp - 5 + (k('c') - 0.5) * 2), temp_max=int(temp + 2 + (k('e') - 0.5) * 3),
            rain_prob=int(max(0, min(95, rain + (k('f') - 0.5) * 50))), rain_mm=round(k('g') * 5, 1)))
    if sid == 'banzai':
        for d, v in enumerate([3.3, 3.2, 4.6, 4.6, 4.3, 3.4, 2.7]):
            daily[d]['wave_max'] = v
            daily[d]['wave_avg'] = round(v * 0.78, 1)
    return now, hourly, daily


def build():
    spots, now, hourly, daily = [], [], [], []
    for i, sp in enumerate(S):
        sid, name, place, lat, lon, tz, sports, cam, kind = sp
        spots.append(dict(id=sid, name=name, place=place, lat=lat, lon=lon, tz=tz, sports=sports, cam=cam, kind=kind))
        n, h, d = sample_for(i, sp)
        now.append(n); hourly += h; daily += d
    return dict(spots=spots, now=now, hourly=hourly, daily=daily)


if __name__ == '__main__':
    K = build()
    js = '/* Gerado por tools/spots.py: catálogo de spots e dados de EXEMPLO (usados só sem internet). */\nwindow.KAI = ' + json.dumps(K, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'js', 'data.js'), 'w').write(js)
    art = os.path.join(os.path.dirname(ROOT), 'kai-web-artifact')
    os.makedirs(art, exist_ok=True)
    for k, v in K.items():
        json.dump(v, open(os.path.join(art, k + '.json'), 'w'), ensure_ascii=False)
    print(len(S), 'spots;', len(K['hourly']), 'linhas por hora;', len(js) // 1024, 'KB data.js')
