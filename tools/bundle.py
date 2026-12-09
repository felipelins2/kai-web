#!/usr/bin/env python3
"""Gera dist/kai-web.html: um único arquivo (CSS, JS, dados, fontes e logo embutidos)."""
import base64, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(os.path.join(R, p), encoding='utf-8').read()
b64 = lambda p: base64.b64encode(open(os.path.join(R, p), 'rb').read()).decode()
html = rd('index.html')
css = re.sub(r"url\('\.\./(fonts/[^']+)'\)", lambda m: "url('data:font/ttf;base64,%s')" % b64(m.group(1)), rd('css/kai-web.css'))
logo = 'data:image/png;base64,' + b64('assets/logo.png')
css += '\n' + rd('css/minimapa.css')
css += '\n' + rd('css/detalhes.css')
html = html.replace('<link rel="stylesheet" href="css/kai-web.css">\n<link rel="stylesheet" href="css/minimapa.css">\n<link rel="stylesheet" href="css/detalhes.css">', '<style>\n' + css + '\n</style>')
html = html.replace('assets/logo.png', logo)
def sc(m):
    return '<script>\n' + rd(m.group(1)).replace('</script', '<\\/script') + '\n</script>'
html = re.sub(r'<script src="(js/[^"]+)"></script>', sc, html)
os.makedirs(os.path.join(R, 'dist'), exist_ok=True)
out = os.path.join(R, 'dist', 'kai-web.html')
open(out, 'w', encoding='utf-8').write(html)
print(out, len(html) // 1024, 'KB')
