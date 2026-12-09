# Kai-web

Versão web (dashboard) do app kai: previsão de surf, kite, bike e trekking em uma tela.
Projeto separado do Kai App. HTML, CSS e JavaScript puros; o único passo de build gera os arquivos
estáticos e o arquivo único para publicar.

Documentação completa: [`docs/DOCUMENTACAO.md`](docs/DOCUMENTACAO.md).

## Como rodar

```bash
./start.sh        # abre em http://localhost:8080
```

Abra por `http://localhost` ou `https`, não clicando no arquivo: o YouTube recusa tocar embeds sem
origem (`file://`) e a geolocalização do mini mapa exige origem segura.

## Publicar (Hostinger ou qualquer hospedagem estática)

```bash
python3 tools/build.py && python3 tools/bundle.py
```

Gera `dist/kai-web.html`, um único arquivo (CSS, JS, dados, fontes e logo embutidos). Renomeie para
`index.html` e envie para a pasta `public_html`. Acesse sempre por `https`.

## O que tem

- **Agora (Box 1)**: ondulação, vento, clima, chuva, período, direção, maré e água. Todo número sobe de 0 até o valor ao carregar e ao trocar de spot. Toque em **Vento** ou **Clima** para abrir a janela de detalhes.
- **Favoritos (Box 2)**: dois botões, **Favoritos** (os favoritados no mini mapa; no início, só o spot preferido) e **Ao vivo** (todos os spots com câmera). O botão de expandir abre o mini mapa.
- **Info do spot (Box 3)**: medidor de qualidade, melhor janela, próxima maré, nascer e pôr do sol, métricas por hora (Altura, Período, Água, Maré) e próximos dias.
- **Câmera ao vivo (Box 4)**: embeds do YouTube com autoplay mudo, botão de som, lista e setas.
- **Mini mapa**: painel quadrado vindo da direita (tela cheia abaixo de 720 px) com globo de satélite, busca nos spots do Kai e depois por endereço, localização, "Ver planeta" e favoritos guardados no navegador.
- **Janela de Vento**: velocidade, rajada, bússola, gráfico interativo das próximas 24 h (mouse, toque ou setas), períodos do dia, próximos dias e o mapa de vento do Windy.
- **Janela de Clima**: temperatura, condição, previsão por hora, 6 dias com barra de temperatura, UV, sensação e o mapa de temperatura do Windy.
- **Preferências** (no padrão do app): Aparência (Claro, Escuro, Sistema azul, Custom com Tema personalizado), Esportes (Surf, Kite, Cycling, Trekking), Idioma, Unidades, Seu perfil e Voz do kai.
- **Mobile (< 900 px)**: a câmera ao vivo vem logo abaixo do menu superior.

## Dados

Com internet, usa o Open-Meteo (forecast e marine). Sem internet, mostra dados de exemplo e avisa no
topo. Spots e exemplos ficam em `tools/spots.py` (gera `js/data.js`).

## Alterar spots/câmeras

Edite a lista `S` em `tools/spots.py` e rode:

```bash
python3 tools/spots.py && python3 tools/build.py && python3 tools/bundle.py
```

## Limites conhecidos

- Só o português está traduzido; os outros idiomas trocam apenas o nome na lista.
- Voz: só a voz do navegador toca. Google, ElevenLabs e Amazon têm a tela, mas não geram áudio.
- As chaves de voz digitadas em Preferências ficam em texto puro no navegador (`localStorage`).
- Favoritos do mini mapa ficam no navegador; não há login nem Supabase nesta versão.
- O Windy e o mapa de satélite precisam de internet e de `https`/`localhost`.
