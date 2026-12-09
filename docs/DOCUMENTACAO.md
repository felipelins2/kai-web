# Kai-web · Documentação do projeto

## 1. Visão geral

Dashboard web do kai, em uma tela de quatro caixas. É estático: HTML, CSS e JavaScript sem framework.
Projeto separado do Kai App (Swift); nada aqui altera o app.

## 2. Estrutura de arquivos

```
index.html            gerado por tools/build.py
css/kai-web.css       layout, temas, caixas e Preferências (.pf-*)
css/minimapa.css      painel do mini mapa (.mm-*)
css/detalhes.css      janelas de Vento e Clima (.dp-*)
js/shim.js            camada de dados: dash.data / draw / onData e Open-Meteo (live)
js/data.js            catálogo de spots e dados de exemplo (gerado por tools/spots.py)
js/kai-web.js         lógica da página (caixas, preferências, abas, ligação dos componentes)
js/minimapa.js        componente isolado: MiniMapa
js/detalhes.js        componente isolado: Detalhes (Vento e Clima)
tools/spots.py        lista de spots, câmeras e dados de exemplo
tools/build.py        gera index.html e a prévia do artefato
tools/bundle.py       gera dist/kai-web.html (arquivo único)
dist/kai-web.html     arquivo para publicar
fonts/, assets/       Rubik, Atkinson Hyperlegible e logo
start.sh              servidor local em :8080
```

## 3. Build

```bash
python3 tools/spots.py   # só se mudar spots/exemplos
python3 tools/build.py   # index.html
python3 tools/bundle.py  # dist/kai-web.html
```

`build.py` contém o HTML das caixas (`GRID`) e o menu de Preferências (`PREFS`). `bundle.py` embute
CSS, JS, fontes (base64) e logo no arquivo único (cerca de 2 MB).

## 4. Dados

- `dash.data(id)` entrega as tabelas `spots`, `now`, `hourly` (24 h por spot) e `daily`.
- Com internet, `shim.js` busca Open-Meteo (forecast e marine) e converte para essas tabelas. Sem
  internet, usa os exemplos de `data.js` e mostra o aviso no topo.
- Os dados ficam sempre em unidades métricas. A conversão acontece só na exibição (`cvS`, `cvT`, `cvL`).
- Não existem por hora: rajada, céu e UV. Por isso a rajada aparece só "agora" e a previsão por hora
  do Clima mostra a chance de chuva, sem ícone de céu.

## 5. Temas

`#kw` (classe `.v`) define os tokens: `--bg --ink --sec --panel --control --sel --bd --bar --acc --buoy
--alert --wf --mf --sf --pop --ff`. As classes `t-light`, `t-dark`, `t-custom` e `sys` (Sistema,
azul) trocam os tokens. Custom grava as cores inline (`customVars`). Componentes novos usam só esses
tokens, sem cores fixas, e por isso acompanham a troca de aparência na hora.

## 6. Componentes isolados

### MiniMapa (`js/minimapa.js`)

`MiniMapa.init({ root, opener, spots, seed, store, onChange })`, mais `open`, `close`, `reload`,
`favorites`. Carrega o MapLibre 5.6.0 do CDN só na primeira abertura. Busca primeiro nos spots do Kai e
depois no Nominatim. Favoritos em `localStorage` (`kai.favs`); o `store` pode ser trocado por Supabase
sem mexer na interface. Quando os favoritos mudam, chama `onChange` (a lista do Box 2 se atualiza).

### Detalhes (`js/detalhes.js`)

`Detalhes.init({ root, embed, openers: { wind, clima }, source, beforeOpen })`, mais `open`, `close`,
`refresh`, `isOpen`. Não conhece unidades nem spots: `source(kind)` entrega dados já convertidos
(montados por `detailData` em `kai-web.js`). O Windy é um iframe criado ao abrir e descartado ao
fechar. Na prévia do artefato (`!EMBED`), aparece só um link para o Windy.

Contrato de `source('wind')`: `place, lat, lng, speedUnit, kite, now{v,gust,dir,cls}, hours[{hour,v,dir,cls,kite}], days[{label,max,cls}], windy{}`.
Contrato de `source('clima')`: `place, temp, feels, cond, min, max, unit, uv, uvText, feelsText, summary, hours[{label,temp,rain}], days[{label,rain,min,max,current}], windy{}`.

Regras comuns às duas janelas: mesmo tamanho (`min(780px, 100vw-48px, 100dvh-48px)`), entram pela
direita, tela cheia abaixo de 720 px, Esc fecha e devolve o foco, uma janela aberta fecha a outra, e
`prefers-reduced-motion` desliga a transição. Os nomes de classe levam o prefixo do componente
(`mm-`, `dp-`) porque o tema raiz usa a classe `v`.

## 7. Preferências

Estado em `P`, salvo em `localStorage` (`kai.prefs`): `mode, surf, kite, cycling, trekking, home, lang,
units, height, weight, voice ("provedor|id"), cred, theme, scale, custom`. Telas: menu, Aparência,
Tema personalizado, Esportes, Idioma, Unidades, Seu perfil, Voz do kai e lista de vozes. O texto e os
tamanhos seguem `PreferenciasView.swift` do app. "Spot preferido" é um extra do web, dentro de Seu perfil.
"Apagar minha conta" limpa `kai.prefs` e `kai.favs` neste navegador.

## 8. Box 2 · Favoritos / Ao vivo

`S.ftab` guarda a aba (`fav` ou `live`). A lista usa `boxList()`: em `fav`, os spots cujo id está em
`MiniMapa.favorites()`; em `live`, os spots com câmera. Favoritos vindos da busca livre (sem spot do
Kai) não aparecem nessa lista.

## 9. Testes manuais feitos

Verificados em navegador simulado (Playwright, 1440×900, 1100×800 e 390×844): sem erros de console,
sem rolagem horizontal, painéis com 780×780 e tela cheia no celular, Esc e foco, troca de tema. O
vídeo do YouTube, os mapas de satélite e o Windy foram testados só com respostas simuladas. A
conferência real depende de `https` ou `localhost` com internet.

## 10. Pendências

- Repositório próprio no GitHub (ainda não enviado).
- Login e Supabase (favoritos na nuvem, evento "spot selecionado").
- Tradução dos outros idiomas e vozes em nuvem (Google, ElevenLabs, Amazon).
- Menu de Preferências em tela cheia no celular (hoje é um menu que cai do botão).
