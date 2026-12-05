# Kai-web

Versão web (dashboard) do app kai: previsão de surf, kite, bike e trekking em uma tela.
Projeto separado do Kai App. HTML, CSS e JavaScript puros, sem build obrigatório.

## Como rodar

```bash
./start.sh        # abre em http://localhost:8080
```

Abra por `http://localhost`, não clicando no arquivo: o YouTube recusa tocar embeds sem origem
(`file://`). No GitHub Pages (https) funciona direto.

## O que tem

- **Agora**: ondulação, vento, clima, chuva, período, direção, maré e água. Todo número sobe de 0 até o valor ao carregar e ao trocar de spot.
- **Favoritos**: 41 spots, com marcador no spot preferido (Preferências > Seu perfil). Ele carrega primeiro.
- **Câmeras ao vivo**: embeds do YouTube com autoplay (sem som; botão de som no cabeçalho), lista de câmeras e setas.
- **Info do spot**: medidor de qualidade, melhor janela, próxima maré, nascer e pôr do sol, por hora e próximos dias.
- **Preferências**: aparência/temas, esportes (Surf, Kite, Cycling, Trekking), idioma, unidades, perfil, voz.

## Dados

Com internet, usa o Open-Meteo (forecast e marine). Sem internet, mostra dados de exemplo
e avisa no topo. Spots e exemplos ficam em `tools/spots.py` (gera `js/data.js`).

## Alterar spots/câmeras

Edite a lista `S` em `tools/spots.py` e rode:

```bash
python3 tools/spots.py && python3 tools/build.py
```
