#!/bin/bash
# Prepara o ambiente de testes e de pacote em /tmp/slw (leva ~1 min na 1a vez; depois e instantaneo).
set -e
D="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$D/../.." && pwd)"; W=/tmp/slw
mkdir -p $W/spd $W/cc $W/apx $W/v49 /tmp/v63fx
# 1) electron (so baixa se faltar)
if [ ! -x $W/et/node_modules/.bin/electron ]; then mkdir -p $W/et && cd $W/et && echo '{"name":"t","main":"t_main.js"}' > package.json && npm i --silent --no-audit --no-fund electron@33.2.1 >/dev/null 2>&1; fi
# 2) testes, mocks, fixtures
cp $D/tests/*.js $D/tests/*.sh $W/spd/ 2>/dev/null || true
cp $D/mocks/mockclaude.js $W/cc/; cp $D/mocks/apx-mock.js $W/apx/mock.js
cp $D/tests/apx-engine.js $W/apx/t1.js; cp $D/tests/apx-t3.sh $W/apx/t3.sh; cp $D/tests/apx-t5.sh $W/apx/t5.sh
cp $D/pw/*.py /tmp/v63fx/; cp -r $D/fixtures/pages /tmp/v63fx/ 2>/dev/null || true
cp -r $D/fixtures/slw/. $W/
for f in p1fx p2fx popfx shfx spfx ftproot2; do rm -rf /tmp/$f; cp -r $D/fixtures/$f /tmp/$f; done
mkdir -p /tmp/h60 && cp $D/tests/sync60.js /tmp/h60/; cp $D/ftpsrv.py /tmp/ftpsrv87.py; cp $D/apkcert.py /tmp/apkcert.py
python3 -c "import pyftpdlib" 2>/dev/null || pip install --break-system-packages -q pyftpdlib >/dev/null 2>&1 || true
# servidor de verdade para as regras do .htaccess e o ponto de encontro (testes rules152, hubpub, t209): se faltar, tenta instalar
command -v apache2 >/dev/null 2>&1 || (apt-get install -y -q apache2 >/dev/null 2>&1 || true); command -v php >/dev/null 2>&1 || (apt-get install -y -q php-cli >/dev/null 2>&1 || true)
# certificado de mentira para o servidor https local do teste t142 (sem ele o teste morria antes de conferir qualquer coisa)
[ -s /tmp/k.pem ] && [ -s /tmp/c.pem ] || openssl req -x509 -newkey rsa:2048 -nodes -keyout /tmp/k.pem -out /tmp/c.pem -days 3650 -subj '/CN=site.exemplo.com' >/dev/null 2>&1 || true
# 3) copia do programa para as arvores de teste e do pacote
bash $D/sync.sh
echo "setup ok"
