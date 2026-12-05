"""Monta o index.html do Kai-web (site independente) e, em ../kai-web-artifact, os arquivos da prévia no artefato.

Rodar a partir da pasta do projeto:  python3 tools/spots.py && python3 tools/build.py
"""
import json
import os
import re
from html import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(os.path.dirname(ROOT), 'kai-web-artifact')
LOGO_ARTIFACT = '/_blob/acd8d9e563e74bdf47590af9cf71158a'


def ic(p, w=20):
    return f'<svg viewBox="0 0 24 24" width="{w}" height="{w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{p}</svg>'


KAIBTN = '<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#4F9B99"/><text x="20" y="27" text-anchor="middle" font-family="Rubik,system-ui" font-weight="700" font-size="22" fill="#fff">k</text><circle cx="31" cy="31" r="7.5" fill="#062229" stroke="#fff" stroke-width="1.5"/><path d="M27.5 30h1.2l.8-1.2h3l.8 1.2h1.2v3.6h-7z" fill="#fff"/></svg>'
PREFS_ICON = ic('<path d="M4 6h8M16 6h4M4 12h3M11 12h9M4 18h10M18 18h2"/><circle cx="14" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>')
CHEV = '<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
BACK = '<button type="button" class="pback" data-back>' + ic('<path d="M15 6l-6 6 6 6"/>', 16) + '<span>Preferências</span></button>'
STAR = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z" fill="currentColor"/></svg>'


def pb(name, label, inner, cls='rbtn'):
    return f'<button type="button" class="{cls}" data-pop="{name}" aria-label="{label}" aria-expanded="false">{inner}</button>'


def row(scr, icon, title, pv):
    return (f'<button type="button" class="prow" data-go-scr="{scr}">{ic(icon, 18)}<span class="pr-t">{title}</span>'
            f'<em class="pr-v" data-draw="prefval" data-pv="{pv}">—</em>{CHEV}</button>')


def action(act, icon, title, cls=''):
    return f'<button type="button" class="prow act {cls}" data-act="{act}">{ic(icon, 18)}<span class="pr-t">{title}</span></button>'


langs = json.load(open(os.path.join(ROOT, 'tools', 'langs.json')))
lang_rows = '<button type="button" class="pitem" data-lang="auto"><span>Automático</span><small>Segue o dispositivo</small></button>' + ''.join(
    f'<button type="button" class="pitem" data-lang="{c}"><span>{escape(n)}</span><small>{escape(pt)}</small></button>' for c, n, pt in langs)

presets = {
    'Cor única': ['Mar profundo', 'Grafite', 'Noite', 'Espuma', 'Branco', 'Areia'],
    'Assistência visual': ['Tritanopia', 'Protanopia e deuteranopia'],
    'Divertidos': ['Pôr do sol', 'Recife', 'Lagoa', 'Kite'],
}
preset_html = ''.join(
    f'<p class="pgt">{g}</p><div class="swatches">' + ''.join(f'<button type="button" class="sw-chip" data-theme-id="{escape(n)}"><i></i><span>{escape(n)}</span></button>' for n in names) + '</div>'
    for g, names in presets.items())

PREFS = f'''<div class="pop pop-prefs" data-pop-for="prefs">
<div class="pscr on" data-scr="root"><p class="pt">Preferências</p>
<div class="pgroup">
{row('appearance','<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>','Aparência','appearance')}
{row('sports','<path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>','Esportes','sports')}
{row('language','<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>','Idioma','language')}
{row('units','<path d="M4 17L17 4l3 3L7 20zM8 13l2 2M11 10l2 2M14 7l2 2"/>','Unidades','units')}
</div><div class="pgroup">
{row('rider','<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>','Seu perfil','rider')}
{row('voice','<path d="M4 12v0M8 8v8M12 4v16M16 8v8M20 12v0"/>','Voz do kai','voice')}
</div><div class="pgroup">
{action('invite','<path d="M14 4l7 7-7 7M21 11H8a5 5 0 00-5 5v3"/>','Convidar amigos para o kai','teal')}
{action('signout','<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>','Sair')}
{action('delete','<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>','Apagar minha conta','alert')}
<div class="confirm" data-confirm><p>Isso limpa todas as preferências deste navegador.</p><button type="button" class="pbtn alert" data-act="delete-yes">Apagar agora</button><button type="button" class="pbtn" data-act="delete-no">Cancelar</button></div>
</div><p class="pn" data-draw="prefmsg"></p></div>

<div class="pscr" data-scr="appearance">{BACK}<p class="pt">Aparência</p><p class="pgt">Modo de cor</p>
<div class="ptiles">
<button type="button" class="ptile" data-mode="light">Claro</button><button type="button" class="ptile" data-mode="dark">Escuro</button>
<button type="button" class="ptile" data-mode="system">Sistema</button><button type="button" class="ptile" data-mode="custom">Custom</button></div>
<button type="button" class="prow" data-go-scr="theme"><span class="pr-t">Tema personalizado</span>{CHEV}</button>
<p class="pn">Só o modo Custom aceita temas, cores, fonte, degradê e barras escuras.</p></div>

<div class="pscr" data-scr="theme">{BACK}<p class="pt">Tema personalizado</p>
<div class="seg wide" role="group" aria-label="Abas do tema"><button type="button" class="on" data-tt="presets" aria-pressed="true">Temas do kai</button><button type="button" data-tt="mine" aria-pressed="false">Tema personalizado</button></div>
<div class="tpane on" data-tp="presets">{preset_html}</div>
<div class="tpane" data-tp="mine">
<div class="chips"><button type="button" class="pill" data-act="theme-share">Compartilhar</button><button type="button" class="pill" data-act="theme-import-open">Importar</button><button type="button" class="pill" data-act="theme-random">Surpreenda-me</button></div>
<div class="import" data-import><textarea class="ta" rows="3" aria-label="Código do tema" placeholder="Cole aqui o código do tema"></textarea><button type="button" class="pbtn" data-act="theme-import">Aplicar tema</button></div>
<div class="colors">
<label>Fundo<input type="color" data-ck="bg" value="#ffffff"></label><label>Barras<input type="color" data-ck="bars" value="#ffffff"></label>
<label>Selecionados<input type="color" data-ck="sel" value="#ddebe8"></label><label>Destaque<input type="color" data-ck="acc" value="#0f6f6b"></label>
<label>Alertas<input type="color" data-ck="alert" value="#e2502b"></label></div>
<label class="frow">Fonte<select class="sel" data-font aria-label="Fonte"><option value="Rubik">Rubik</option><option value="sf">San Francisco</option><option value="Atkinson">Atkinson Hyperlegible</option><option value="Nunito">Nunito</option></select></label>
<label class="frow">Degradê no fundo<input type="checkbox" data-ckb="grad"></label>
<label class="frow">Barras escuras<input type="checkbox" data-ckb="darkBars"></label>
<p class="pn" data-draw="prefmsg"></p></div></div>

<div class="pscr" data-scr="sports">{BACK}<p class="pt">Esportes</p>
<div class="ptiles"><button type="button" class="ptile" data-sport="surf">Surf</button><button type="button" class="ptile" data-sport="kite">Kite</button>
<button type="button" class="ptile" data-sport="cycling">Cycling</button><button type="button" class="ptile" data-sport="trekking">Trekking</button></div>
<p class="pn">Só os esportes ligados aparecem em Favoritos, nas câmeras e na busca. Cycling e Trekking usam a previsão do tempo (sem ondas nem maré).</p></div>

<div class="pscr" data-scr="language">{BACK}<p class="pt">Idioma</p><div class="plistbox">{lang_rows}</div>
<p class="pn">Aqui só o português está traduzido; o app traz os 12 idiomas da interface.</p></div>

<div class="pscr" data-scr="units">{BACK}<p class="pt">Unidades</p>
<button type="button" class="pitem big" data-units="metric"><span>Métrico</span><small>m · nós · °C · mm · km · kg</small></button>
<button type="button" class="pitem big" data-units="imperial"><span>Imperial</span><small>ft · mph · °F · in · mi · lb</small></button></div>

<div class="pscr" data-scr="rider">{BACK}<p class="pt">Seu perfil</p>
<label class="frow">Spot preferido <select class="sel" data-home data-draw="homesel" aria-label="Spot preferido"></select></label>
<label class="frow">Altura <span class="num"><input type="number" data-rider="height" min="1" step="1" aria-label="Altura"><span data-draw="ridersym" data-rs="h">—</span></span></label>
<label class="frow">Peso <span class="num"><input type="number" data-rider="weight" min="1" step="1" aria-label="Peso"><span data-draw="ridersym" data-rs="w">—</span></span></label>
<p class="kite" data-draw="kitesize">—</p>
<p class="pn">O spot preferido é o primeiro a carregar quando você entra e fica marcado em Favoritos. Pipa: peso × 2,67 ÷ nós, com pequeno ajuste pela altura (5 a 17 m²).</p><p class="pn" data-draw="prefmsg"></p></div>

<div class="pscr" data-scr="voice">{BACK}<p class="pt">Voz do kai</p>
<p class="pn">Lê as condições e as respostas da conversa.</p>
<button type="button" class="pitem big" data-voice="apple"><span>Apple · vozes do iPhone</span><small>Sem internet e sem conta</small></button>
<button type="button" class="pitem big" data-voice="google"><span>Google Cloud Text-to-Speech</span><small>Grátis até 4 milhões de caracteres/mês (Standard)</small></button>
<button type="button" class="pitem big" data-voice="elevenLabs"><span>ElevenLabs</span><small>Plano Free: 10 mil caracteres/mês</small></button>
<button type="button" class="pitem big" data-voice="amazon"><span>Amazon Polly</span><small>Nível gratuito: 5 milhões de caracteres/mês no 1º ano</small></button>
<label class="frow">Velocidade <input type="range" min="0.8" max="1.5" step="0.05" data-rate aria-label="Velocidade da voz"><span class="num2" data-draw="ratev">—</span></label>
<button type="button" class="pbtn" data-act="voice-test">Testar voz</button>
<p class="pn">Os serviços de nuvem pedem a chave da sua conta, configurada no app.</p><p class="pn" data-draw="prefmsg"></p></div>
</div>'''


def top(logo):
    return f'''<header class="top"><div class="brand"><img class="logo" src="{logo}" alt="kai" width="36" height="36"><span>Premium</span></div>
<div class="acts">
{pb('loc','Localização', ic('<path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',18)+'<span data-draw="place">—</span>', 'chip loc')}
{pb('kai','Pergunte ao kai', KAIBTN, 'rbtn kaibtn')}
{pb('spots','Meus spots', ic('<path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>'))}
{pb('more','Compartilhar e ouvir', ic('<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>'))}
{pb('search','Busca', ic('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'))}
{pb('prefs','Preferências', PREFS_ICON)}
</div>
<div class="pop" data-pop-for="loc"><p class="pt">Localização</p><button type="button" class="pbtn" disabled>Usar minha localização</button><p class="pn">O GPS entra na versão final.</p></div>
<div class="pop" data-pop-for="kai"><p class="pt">Pergunte ao kai</p><div class="chips"><span class="pill">Como está o mar agora?</span><span class="pill">Vale surfar às 16h?</span><span class="pill">Vai chover hoje?</span></div><p class="pn">O agente do app entra na versão final.</p></div>
<div class="pop" data-pop-for="spots"><p class="pt">Meus spots</p><ul class="plist" data-draw="spotlist"></ul></div>
<div class="pop" data-pop-for="more"><p class="pt">Mais</p><button type="button" class="pbtn">Compartilhar previsão</button><button type="button" class="pbtn">Ouvir previsão</button></div>
<div class="pop" data-pop-for="search"><p class="pt">Busca</p><input class="sq" type="search" placeholder="Buscar praia" aria-label="Buscar praia"><ul class="plist" data-draw="searchlist"></ul></div>
{PREFS}
</header>'''


EXPAND = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>'
SND = ('<svg class="snd-off" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/></svg>'
       '<svg class="snd-on" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:none"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>')
PREV = ic('<path d="M15 6l-6 6 6 6"/>', 18)
NEXT = ic('<path d="M9 6l6 6-6 6"/>', 18)

GRID = f'''<main class="grid">
<section class="card b1" aria-label="Condições agora"><div class="stack">
<div class="sec s1" data-draw="wave">—</div>
<div class="sec s2" data-draw="wind">—</div>
<div class="sec s3" data-draw="clima">—</div>
<div class="sec s4" data-draw="chuva">—</div>
<div class="minis"><div data-draw="periodo">—</div><div data-draw="direcao">—</div><div data-draw="mare">—</div><div data-draw="agua">—</div></div>
</div></section>
<section class="card b2" aria-label="Favoritos"><div class="fhd"><h3 class="lbl">Favoritos</h3><span class="fact">{STAR}<button type="button" class="sqb" data-mm-open aria-label="Abrir o mini mapa dos favoritos">{EXPAND}</button></span></div>
<div class="favhead" data-draw="favhead">—</div>
<ul class="favlist" data-draw="favlist" aria-label="Lista de spots favoritos"></ul></section>
<section class="card b3" aria-label="Info do spot"><div class="b3hd"><h3 class="lbl">Info do spot</h3><div class="b3links" data-draw="b3links"></div></div>
<div class="b3body"><div class="pn3" data-draw="gauge">—</div><div class="pn3" data-draw="insight">—</div><div class="pn3" data-draw="hourly">—</div><div class="pn3" data-draw="days">—</div></div></section>
<section class="card b4" aria-label="Câmeras ao vivo"><div class="b4hd"><span class="rec" aria-hidden="true"></span><h3 class="lbl">Câmera ao vivo</h3><span class="camname" data-draw="camname">—</span>
<button type="button" class="sqb" data-sound aria-pressed="false" aria-label="Ativar o som da câmera">{SND}</button>
<button type="button" class="sqb" data-cam="-1" aria-label="Câmera anterior">{PREV}</button><button type="button" class="sqb" data-cam="1" aria-label="Próxima câmera">{NEXT}</button></div>
<div class="camwrap"><div class="bd" data-draw="cam">—</div></div>
<div class="camlist" data-draw="camlist" aria-label="Lista de câmeras"></div>
<p class="l2">Toca sozinha e sem som; use a lista ou as setas para trocar de câmera</p></section>
</main>'''


def body(logo):
    return f'''<div class="kx" id="kx">
<div class="sw"><h1>Kai-web</h1><p class="sent" data-draw="headline">—</p><span class="srcnote" data-draw="srcnote"></span></div>
<div class="stage"><div class="v t-light" id="kw">{top(logo)}
{GRID}</div></div>
</div>'''


STANDALONE = '''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kai-web</title>
<link rel="icon" href="assets/logo.png">
<link rel="stylesheet" href="css/kai-web.css">
<link rel="stylesheet" href="css/minimapa.css">
<style>
:root{--color-fg:#1a1a1a;--color-fg-muted:#55605e}
@media (prefers-color-scheme:dark){:root{--color-fg:#e9f2f0;--color-fg-muted:#9db0ac}body{background:#0d1214}}
body{margin:0;background:#eef1f0}
</style>
</head>
<body>
<div id="dash-root">
%s
</div>
<script src="js/data.js"></script>
<script src="js/shim.js"></script>
<script src="js/minimapa.js"></script>
<script src="js/kai-web.js"></script>
</body>
</html>
'''

if __name__ == '__main__':
    open(os.path.join(ROOT, 'index.html'), 'w').write(STANDALONE % body('assets/logo.png'))

    # prévia no artefato (runtime `dash`): mesmos CSS e JS, só trocam as fontes e o logo
    os.makedirs(ART, exist_ok=True)
    art_html = '<meta name="dash-one-writer">\n<meta name="dash-form" content="freeform">\n<link rel="stylesheet" href="kai-web.css">\n' + body(LOGO_ARTIFACT) + '\n<script src="kai-web.js"></script>\n'
    open(os.path.join(ART, 'index.html'), 'w').write(art_html)
    css = open(os.path.join(ROOT, 'css', 'kai-web.css')).read()
    blobs = {'Rubik.ttf': 'd79222cb4740d8b8770686ac0f9e9ddc', 'AtkinsonHyperlegible-Regular.ttf': '87dadc2b27de5f67ebb24676effa821b',
             'AtkinsonHyperlegible-Bold.ttf': '25a200dba766eb655fb164d229ae6c42', 'Nunito.ttf': 'd43361f9f7a520e16b9c4f23c0766442'}
    for f, b in blobs.items():
        css = css.replace("url('../fonts/%s')" % f, "url('/_blob/%s')" % b)
    open(os.path.join(ART, 'kai-web.css'), 'w').write(css)
    open(os.path.join(ART, 'kai-web.js'), 'w').write(open(os.path.join(ROOT, 'js', 'kai-web.js')).read())
    print('ok: index.html e prévia do artefato')
