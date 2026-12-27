#!/usr/bin/env python3
"""Gera a pasta www/ (o app do celular) a partir da tela do computador (desktop/index.html).
Rode de novo sempre que o desktop/index.html for atualizado."""
import os, re, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D, M, W = R + '/desktop', R + '/mobile', R + '/www'
t = open(D + '/index.html', encoding='utf8').read()
i = t.index('<script>', t.index('<div id=toast>')); j = t.rindex('</script>')
head, js, tail = t[:i], t[i + 8:j], t[j + 9:]
assert 'mirror://' in js
js = js.replace('mirror://', '/m/')
if '<meta name=viewport' not in head and '<meta name="viewport"' not in head:
    head = head.replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><meta name="theme-color" content="#0b0c11"><link rel="manifest" href="manifest.webmanifest">', 1)
head = head.replace('</head>', '<link rel="stylesheet" href="m.css"></head>', 1) if '</head>' in head else head
head = head.replace('mirror://', '/m/')
body_js = '<script src="lib/jszip.min.js"></script><script src="speed.js"></script><script src="clonefix.js"></script><script src="trkx.js"></script><script src="m-core.js"></script><script src="m-ui.js"></script><script src="boot.js"></script>'
js = js.replace('neste computador','neste aparelho')
# Kraken so funciona no computador (usa o Claude do PC): o celular nao carrega o codigo dele, so um aviso
_ka = js.index('/* KRAKEN-PC:INI'); _kb = js.index('/* KRAKEN-PC:FIM */')
js = js[:_ka] + "const KR={busy:null};async function krView(){const m=$('#main');if(m)m.innerHTML='<div class=pad><p class=mut>O Kraken funciona no computador (ele usa o Claude instalado no seu PC).</p></div>'}\n" + js[_kb:]
def R(a, b):
    global js
    assert a in js, a[:60]
    js = js.replace(a, b)
# clonar: botão Cancelar e ignorar resultado se cancelado
R("`<p class=mut><i class=sp2></i>Copiando ${esc(h)} e conferindo as animações. Pode levar até 1 minuto...</p>`,[]);api.mirror({id,url:u}).then(r=>{b.remove();if(!r.ok)", "`<p class=mut><i class=sp2></i>Copiando ${esc(h)} e conferindo as animações. Pode levar até 1 minuto...</p>`,[['Cancelar',()=>{window.__c=id}]]);api.mirror({id,url:u}).then(r=>{b.remove();if(window.__c==id)return;if(!r.ok)")

# publicar pelo celular usa o ponto de encontro da sincronização (sem FTP no celular)
import re as _re
_a = '<div class="blk box" style="margin-top:14px"><h4>Hostinger (publicação por FTP)<span class=cfb data-k=ht></span></h4>'
_i = js.index(_a); _j = js.index('${domBlock()}', _i)
js = js[:_i] + '<div class="blk box" style="margin-top:14px"><h4>Hostinger<span class=cfb data-k=ht></span></h4><p class=mut style="margin:0;font-size:12px">${(cfg.sync&&cfg.sync.on&&cfg.ht&&cfg.ht.hub)?"Publicação pronta: o celular publica pelo ponto de encontro da sincronização, na sua Hostinger. Nada para configurar aqui. Pasta do site: <code>"+esc(cfg.ht.dir)+"</code>.":"Para publicar pelo celular, conecte a sincronização abaixo. O celular usa a configuração da Hostinger do computador, sem pedir a senha do FTP."}</p></div>' + js[_j:]
R("if(pth&&HA&&r.live&&r.live.state=='ok')probeFlow(HA,d,pth);", "if(!api.mobile&&pth&&HA&&r.live&&r.live.state=='ok')probeFlow(HA,d,pth);")
out = head + body_js + tail
os.makedirs(W + '/__sl', exist_ok=True)
open(W + '/index.html', 'w', encoding='utf8').write(out)
open(W + '/app.js', 'w', encoding='utf8').write(js)
for f in ['speed.js', 'clonefix.js', 'm-core.js', 'm-ui.js', 'sw.js', 'boot.js', 'm.css', 'manifest.webmanifest']:
    if os.path.exists(M + '/' + f): shutil.copy(M + '/' + f, W + '/' + f)
for f in ['patch.js', 'patch-x.js', 'agent.js', 'diag.js', 'acorn.js', 'h2i.js']: shutil.copy(D + '/' + f, W + '/__sl/' + f)
shutil.copy(D + '/icon.png', W + '/icon.png')
shutil.copy(D + '/trkx.js', W + '/trkx.js')
shutil.copy(D + '/apex.js', W + '/apex.js')
shutil.copy(D + '/apexlearn.js', W + '/apexlearn.js')
shutil.copy(D + '/rx.js', W + '/rx.js')
shutil.copy(D + '/viper.js', W + '/viper.js')
print('www gerado:', len(out), 'bytes html,', len(js), 'bytes js')

# v63.149: o que vai dentro da pagina publicada (endereco /pagina/, guardiao do 1 clique, regra do servidor) vem SEMPRE do main.js, para o celular nunca publicar com versao velha
import re as _re
_m = open(D + '/main.js', encoding='utf8').read()
_pj = _m[_m.index('function prettyJs('):]; _pj = _pj[:_pj.index('\n}\n') + 3]
_c = '\n'.join(_re.search(r'^const ' + n + r'=.*$', _m, _re.M).group(0) for n in ('SPG', 'TOKG', 'HTS'))
_f = W + '/speed.js'; _s = open(_f, encoding='utf8').read()
_i = _s.index('function prettyJs('); _j = _s.index('\n}\n', _i) + 3
open(_f, 'w', encoding='utf8').write(_s[:_i] + _pj + _c + '\n' + _s[_j:])
