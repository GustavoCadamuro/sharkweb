#!/usr/bin/env python3
"""Gera docs/MAPA.md (resumo curto) e docs/FUNCOES.txt (onde fica cada funcao).
Uso: python3 tools/map.py   (o release.sh e o test.sh ja rodam isso)
Como usar: grep '^nomeDaFuncao ' docs/FUNCOES.txt  ->  arquivo e linha; depois Read com offset/limit."""
import re, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = R + '/desktop'
def rd(f): return open(f, encoding='utf8').read().split('\n')
idx = rd(D + '/index.html')
sec, fn, heavy = [], [], []
pat_fn = re.compile(r'^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)')
pat_c = re.compile(r'^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>')
pat_s = re.compile(r'/\*\s*=+\s*(.*?)\s*=*\s*\*/')
for i, l in enumerate(idx, 1):
    m = pat_s.search(l)
    if m and len(m.group(1)) > 2: sec.append((i, m.group(1)[:90]))
    m = pat_fn.match(l) or pat_c.match(l)
    if m: fn.append(('index.html', m.group(1), i))
    if len(l) > 6000: heavy.append((i, len(l)))
for f in sorted(os.listdir(D)):
    if not f.endswith('.js') or f in ('acorn.js', 'nacl.js'): continue
    L = rd(D + '/' + f)
    for i, l in enumerate(L, 1):
        m = pat_fn.match(l) or pat_c.match(l)
        if m and f != 'index.html': fn.append((f, m.group(1), i))
        h = re.search(r"(?:ipcMain\.handle|h)\(\s*'([\w:.-]+)'", l)
        if h and ':' in h.group(1): fn.append((f, 'ipc:' + h.group(1), i))
heads = {}
for f in sorted(os.listdir(D)):
    if f.endswith('.js'):
        t = rd(D + '/' + f)[:3]
        c = next((re.sub(r'^/\*+\s*|\s*\*+/$|^//\s*', '', x).strip() for x in t if x.strip().startswith(('/*', '//'))), '')
        heads[f] = (c[:110], sum(1 for _ in open(D + '/' + f, encoding='utf8')))
out = ['# Mapa do Shark Lab (gerado por tools/map.py, nao editar)', '',
       'Procure uma funcao: `grep "^nome " docs/FUNCOES.txt` (arquivo, linha). Leia so o trecho: Read com offset/limit.',
       'ATENCAO: o index.html tem linhas enormes (uma tela inteira em 1 linha). Sempre use limit pequeno e `cut -c1-300` ao inspecionar.', '',
       '## Arquivos', '']
for f, (c, n) in heads.items(): out.append(f'- `{f}` ({n} linhas) {c}')
out += ['- `index.html` (%d linhas) tela inteira do app (CSS + HTML + 1 script grande). O celular e gerado a partir dele por `tools/port.py` (www/)' % len(idx),
        '- `../mobile/m-core.js` camada do celular (mesma `api` do desktop); `m-ui.js`, `boot.js`, `speed.js`, `sw.js`', '',
        '## Secoes do index.html (marcadores)', '']
out += [f'- {i}: {t}' for i, t in sec]
out += ['', '## Linhas gigantes (mais de 6000 caracteres)', '', ', '.join(f'{i} ({n//1000}k)' for i, n in heavy) or 'nenhuma']
os.makedirs(R + '/docs', exist_ok=True)
open(R + '/docs/MAPA.md', 'w', encoding='utf8').write('\n'.join(out) + '\n')
open(R + '/docs/FUNCOES.txt', 'w', encoding='utf8').write('\n'.join(f'{n} {f}:{i}' for f, n, i in fn) + '\n')
print('mapa:', len(sec), 'secoes,', len(fn), 'funcoes')
