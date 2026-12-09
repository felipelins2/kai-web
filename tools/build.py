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


BACKI = ic('<path d="M15 6l-6 6 6 6"/>', 18)
CHECK = ic('<path d="M5 12.5l4.5 4.5L19 7"/>', 17)
CHEV = '<svg class="chev" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
PM = ic('<path d="M5 12h14"/>', 18)
PP = ic('<path d="M12 5v14M5 12h14"/>', 18)
TRANSLATED = {'pt', 'en', 'es', 'fr', 'de', 'it', 'ja', 'ru', 'sl', 'ur', 'id', 'ar', 'arz', 'zh', 'wuu'}   # idiomas com interface traduzida no app
langs = json.load(open(os.path.join(ROOT, 'tools', 'langs.json')))


def lang_row(c, n, pt):
    return (f'<button type="button" class="pf-ch" data-lang="{c}" data-find="{escape((n + " " + pt).lower())}"><span class="pf-ct"><b>{escape(n)}</b><small>{escape(pt)}</small></span>'
            f'<span class="pf-ck">{CHECK}</span></button>')


lang_a = ''.join(lang_row(*l) for l in langs if l[0] in TRANSLATED)
lang_b = ''.join(lang_row(*l) for l in langs if l[0] not in TRANSLATED)

presets = {
    'Cor única': ['Mar profundo', 'Grafite', 'Noite', 'Espuma', 'Branco', 'Areia'],
    'Assistência visual': ['Tritanopia', 'Protanopia e deuteranopia'],
    'Divertidos': ['Pôr do sol', 'Recife', 'Lagoa', 'Kite'],
}
preset_html = ''.join(
    f'<p class="pf-h">{g}</p><div class="pf-grid2">' + ''.join(
        f'<button type="button" class="pf-sw" data-theme-id="{escape(n)}"><i></i><span>{escape(n)}</span></button>' for n in names) + '</div>'
    for g, names in presets.items())

I_SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
I_MOON = '<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>'
I_PHONE = '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'
I_PENCIL = '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>'
I_WAVES = '<path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>'
I_WIND = '<path d="M3 8h10a3 3 0 10-3-3M3 12h15a3 3 0 11-3 3M3 16h7"/>'
I_BIKE = '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-8h5l3 8M10 8H8"/>'
I_HIKE = '<circle cx="13" cy="4.5" r="1.8"/><path d="M11 9l-2 5 3 2 1 5M11 9l4 2 2 3M9 14l-3 6M18 8v13"/>'
I_SHARE = '<path d="M14 4l7 7-7 7M21 11H8a5 5 0 00-5 5v3"/>'
I_SHARE2 = '<path d="M12 3v12M8 7l4-4 4 4M5 12v8h14v-8"/>'
I_IMPORT = '<path d="M12 15V3M8 11l4 4 4-4M5 12v8h14v-8"/>'
I_SPARK = '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'
PLAY = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>'


def back(label='Preferências', to='root'):
    return f'<button type="button" class="pf-back" data-back="{to}">{BACKI}<span>{label}</span></button>'


def prow(scr, icon, title, pv):
    return (f'<button type="button" class="pf-row" data-go-scr="{scr}">{ic(icon, 20)}<span class="pf-rt">{title}</span>'
            f'<em class="pf-rv" data-draw="prefval" data-pv="{pv}">—</em>{CHEV}</button>')


def pact(act, icon, title, cls=''):
    return f'<button type="button" class="pf-row pf-act {cls}" data-act="{act}">{ic(icon, 20)}<span class="pf-rt">{title}</span></button>'


def tile(attr, icon, title, extra=''):
    return f'<button type="button" class="pf-tile" {attr}{extra}>{ic(icon, 24)}<span class="pf-ck">{CHECK}</span><b>{title}</b></button>'



PREFS = f'''<div class="pop pop-prefs" data-pop-for="prefs">
<div class="pscr on" data-scr="root">
<div class="pf-head"><h2 class="pf-t">Preferências</h2><button type="button" class="pf-x" data-close-pop aria-label="Fechar">{ic('<path d="M6 6l12 12M18 6L6 18"/>', 18)}</button></div>
<div class="pf-acct"><img src="@@LOGO@@" alt="" width="52" height="52"><div><b>kai</b><span>Premium</span></div></div>
<div class="pf-group">
{prow('appearance', I_PENCIL, 'Aparência', 'appearance')}
{prow('sports', I_WAVES, 'Esportes', 'sports')}
{prow('language', '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', 'Idioma', 'language')}
{prow('units', '<path d="M4 17L17 4l3 3L7 20zM8 13l2 2M11 10l2 2M14 7l2 2"/>', 'Unidades', 'units')}
</div><div class="pf-group">
{prow('rider', '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', 'Seu perfil · pipa', 'rider')}
{prow('voice', '<path d="M4 12v0M8 8v8M12 4v16M16 8v8M20 12v0"/>', 'Voz do kai', 'voice')}
</div><div class="pf-group">
{pact('invite', I_SHARE, 'Convidar amigos para o kai', 'teal')}
{pact('signout', '<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>', 'Sair')}
{pact('delete', '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', 'Apagar minha conta', 'alert')}
<div class="pf-confirm" data-confirm role="alertdialog" aria-label="Apagar a conta deste aparelho?"><b>Apagar a conta deste aparelho?</b><p>Seus spots, preferências e chaves de voz neste aparelho serão apagados. Isso não pode ser desfeito.</p><div><button type="button" class="pf-btn alert" data-act="delete-yes">Apagar</button><button type="button" class="pf-btn" data-act="delete-no">Cancelar</button></div></div>
</div>
<p class="pf-note">As alterações valem na hora e ficam salvas ao fechar.</p><p class="pf-note" data-draw="prefmsg"></p>
<div class="pf-save"><button type="button" class="pf-savebtn" data-close-pop>Salvar</button></div>
</div>

<div class="pscr" data-scr="appearance">{back()}<h2 class="pf-t">Aparência</h2>
<p class="pf-h">Modo de cor</p><p class="pf-sub">Escolha se o kai fica claro, escuro, segue o dispositivo ou usa o seu tema.</p>
<div class="pf-grid2">
{tile('data-mode="light"', I_SUN, 'Claro')}{tile('data-mode="dark"', I_MOON, 'Escuro')}
{tile('data-mode="system"', I_PHONE, 'Sistema')}{tile('data-go-scr="theme" data-modeon="custom"', I_PENCIL, 'Custom')}
</div><p class="pf-note" data-draw="modenote"></p></div>

<div class="pscr" data-scr="theme">{back('Aparência', 'appearance')}<h2 class="pf-t">Tema personalizado</h2>
<p class="pf-sub">Começa com as cores que você usa agora. Ao mudar algo, o kai passa para o modo Custom.</p>
<div class="pf-tabs" role="tablist"><button type="button" class="on" role="tab" data-tt="presets" aria-pressed="true">Temas do kai</button><button type="button" role="tab" data-tt="mine" aria-pressed="false">Tema personalizado</button></div>
<div class="tpane on" data-tp="presets">{preset_html}</div>
<div class="tpane" data-tp="mine">
<div class="pf-acts"><button type="button" class="pf-ab" data-act="theme-share">{ic(I_SHARE2, 20)}<span>Compartilhar</span></button><button type="button" class="pf-ab" data-act="theme-import-open">{ic(I_IMPORT, 20)}<span>Importar</span></button><button type="button" class="pf-ab" data-act="theme-random">{ic(I_SPARK, 20)}<span>Surpreenda-me</span></button></div>
<div class="import" data-import><textarea class="pf-ta" rows="3" aria-label="Código do tema" placeholder="Cole aqui o código do tema"></textarea><button type="button" class="pf-btn" data-act="theme-import">Aplicar tema</button></div>
<div class="pf-group">
<label class="pf-fr">Fundo<input type="color" data-ck="bg" value="#ffffff"></label><label class="pf-fr">Barras<input type="color" data-ck="bars" value="#ffffff"></label>
<label class="pf-fr">Selecionados<input type="color" data-ck="sel" value="#ddebe8"></label><label class="pf-fr">Destaque<input type="color" data-ck="acc" value="#0f6f6b"></label>
<label class="pf-fr">Alertas<input type="color" data-ck="alert" value="#e2502b"></label></div>
<div class="pf-group">
<label class="pf-fr">Fonte<select class="pf-sel" data-font aria-label="Fonte"><option value="Rubik">Rubik</option><option value="sf">San Francisco</option><option value="Atkinson">Atkinson Hyperlegible</option><option value="Nunito">Nunito</option></select></label>
<label class="pf-fr">Degradê no fundo<input class="pf-switch" type="checkbox" role="switch" data-ckb="grad"></label>
<label class="pf-fr">Barras escuras<input class="pf-switch" type="checkbox" role="switch" data-ckb="darkBars"></label></div>
</div>
<p class="pf-h">Prévia</p><div data-draw="themeprev"></div>
<p class="pf-note" data-draw="prefmsg"></p></div>

<div class="pscr" data-scr="sports">{back()}<h2 class="pf-t">Esportes</h2>
<div class="pf-grid2">
{tile('data-sport="surf"', I_WAVES, 'Surf')}{tile('data-sport="kite"', I_WIND, 'Kite')}
{tile('data-sport="cycling"', I_BIKE, 'Cycling')}{tile('data-sport="trekking"', I_HIKE, 'Trekking')}
</div><p class="pf-note">Alertas e comparação de spots seguem os esportes ligados. Cycling e Trekking usam a previsão do tempo, sem ondas nem maré.</p></div>

<div class="pscr" data-scr="language">{back()}<h2 class="pf-t">Idioma</h2>
<label class="pf-search">{ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', 18)}<input type="search" data-langq placeholder="Buscar idioma" autocomplete="off" spellcheck="false" aria-label="Buscar idioma"></label>
<p class="pf-info" data-draw="langinfo"></p>
<div class="pf-list" data-langlist>{lang_a}</div>
<p class="pf-h" data-langother>Outros idiomas</p>
<div class="pf-list" data-langlist>{lang_b}</div>
<p class="pf-note" data-langnone hidden>Nenhum idioma encontrado.</p></div>

<div class="pscr" data-scr="units">{back()}<h2 class="pf-t">Unidades</h2>
<div class="pf-group">
<button type="button" class="pf-ch" data-units="metric"><span class="pf-ct"><b>Métrico</b><small>Metros, nós, °C, milímetros</small></span><span class="pf-ck">{CHECK}</span></button>
<button type="button" class="pf-ch" data-units="imperial"><span class="pf-ct"><b>Imperial</b><small>Pés, mph, °F, polegadas</small></span><span class="pf-ck">{CHECK}</span></button></div>
<p class="pf-note">O kai responde nas unidades escolhidas.</p></div>

<div class="pscr" data-scr="rider">{back()}<h2 class="pf-t">Seu perfil</h2><p class="pf-sub">Usado para calcular o tamanho da pipa.</p>
<div class="pf-grid2">
<div class="pf-step"><span>Altura</span><div><button type="button" data-step="height:-1" aria-label="Diminuir altura">{PM}</button><b data-draw="riderv" data-rv="h">—</b><button type="button" data-step="height:1" aria-label="Aumentar altura">{PP}</button></div></div>
<div class="pf-step"><span>Peso</span><div><button type="button" data-step="weight:-1" aria-label="Diminuir peso">{PM}</button><b data-draw="riderv" data-rv="w">—</b><button type="button" data-step="weight:1" aria-label="Aumentar peso">{PP}</button></div></div>
</div>
<p class="pf-note" data-draw="kitenote">—</p>
<p class="pf-h">Spot preferido</p>
<label class="pf-fr pf-box">Carrega primeiro<select class="pf-sel" data-home data-draw="homesel" aria-label="Spot preferido"></select></label>
<p class="pf-note">O spot preferido é o primeiro a carregar quando você entra e fica marcado em Favoritos.</p><p class="pf-note" data-draw="prefmsg"></p></div>

<div class="pscr" data-scr="voice">{back()}<h2 class="pf-t">Voz do kai</h2><p class="pf-sub">Lê as condições (botão de voz) e as respostas da conversa.</p>
<p class="pf-h">Provedor</p>
<div class="pf-group" data-draw="voiceprov"></div>
<div data-draw="voicecur"></div>
<div data-draw="voicecred"></div>
<p class="pf-note">As vozes do dispositivo não precisam de internet; Google, ElevenLabs e Amazon têm nível gratuito e pedem a chave da sua conta.</p></div>

<div class="pscr" data-scr="voicelist">{back('Voz do kai', 'voice')}<h2 class="pf-t">Voz</h2>
<label class="pf-search" data-voiceq-wrap>{ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', 18)}<input type="search" data-voiceq placeholder="Buscar voz" autocomplete="off" aria-label="Buscar voz"></label>
<div class="pf-list" data-draw="voicelist"></div></div>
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
{PREFS.replace('@@LOGO@@', logo)}
</header>'''


EXPAND = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>'
SND = ('<svg class="snd-off" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/></svg>'
       '<svg class="snd-on" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:none"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>')
PREV = ic('<path d="M15 6l-6 6 6 6"/>', 18)
NEXT = ic('<path d="M9 6l6 6-6 6"/>', 18)

GRID = f'''<main class="grid">
<section class="card b1" aria-label="Condições agora"><div class="stack">
<div class="sec s1" data-draw="wave">—</div>
<div class="sec s2 hit" data-draw="wind" data-dp="wind" role="button" tabindex="0" aria-label="Vento: abrir detalhes">—</div>
<div class="sec s3 hit" data-draw="clima" data-dp="clima" role="button" tabindex="0" aria-label="Clima: abrir detalhes">—</div>
<div class="sec s4" data-draw="chuva">—</div>
<div class="minis"><div data-draw="periodo">—</div><div data-draw="direcao">—</div><div data-draw="mare">—</div><div data-draw="agua">—</div></div>
</div></section>
<section class="card b2" aria-label="Favoritos"><div class="fhd"><div class="ftabs" role="group" aria-label="Filtrar a lista"><button type="button" class="lbl on" data-ftab="fav" aria-pressed="true">Favoritos</button><button type="button" class="lbl" data-ftab="live" aria-pressed="false">Ao vivo</button></div><span class="fact"><button type="button" class="sqb" data-mm-open aria-label="Abrir o mini mapa dos favoritos">{EXPAND}</button></span></div>
<div class="favhead" data-draw="favhead">—</div>
<ul class="favlist" data-draw="favlist" aria-label="Lista de spots favoritos"></ul></section>
<section class="card b3" aria-label="Info do spot"><div class="b3hd"><h3 class="lbl">Info do spot</h3><div class="b3links" data-draw="b3links"></div></div>
<div class="b3body"><div class="pn3" data-draw="gauge">—</div><div class="pn3" data-draw="insight">—</div><div class="pn3" data-draw="hourly">—</div><div class="pn3" data-draw="days">—</div></div></section>
<section class="card b4" aria-label="Câmeras ao vivo"><div class="b4hd"><span class="rec" aria-hidden="true"></span><h3 class="lbl">Câmera ao vivo</h3><span class="camname" data-draw="camname">—</span>
<button type="button" class="sqb" data-sound aria-pressed="false" aria-label="Ativar o som da câmera">{SND}</button>
<button type="button" class="sqb" data-cam="-1" aria-label="Câmera anterior">{PREV}</button><button type="button" class="sqb" data-cam="1" aria-label="Próxima câmera">{NEXT}</button></div>
<div class="camwrap"><div class="bd" data-draw="cam">—</div></div>
<div class="camlist" data-draw="camlist" aria-label="Lista de câmeras"></div></section>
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
<link rel="stylesheet" href="css/detalhes.css">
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
<script src="js/detalhes.js"></script>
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
