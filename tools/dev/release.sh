#!/bin/bash
# Lanca uma versao: pacote do PC + commit + push + espera o APK + confere o certificado.
#   bash tools/dev/release.sh "v63.83: o que mudou\n\nCo-Authored-By: ...\nClaude-Session: ..."
# Saidas: /mnt/user-data/outputs/SharkLab.zip e SharkLab.apk (se a pasta existir; senao /tmp/slw/out)
set -e
D="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$D/../.." && pwd)"; W=/tmp/slw; REPO=GustavoCadamuro/sharkweb
OUT=/mnt/user-data/outputs; [ -d $OUT ] || { OUT=$W/out; mkdir -p $OUT; }
CERT=511b9a456af4a13bfb5438147a09415af0d2cbc35a23ec910af54697cbdd0239
[ "$1" = --apk ] && { bash $D/apk.sh $OUT; exit; }
[ -n "$1" ] || { echo "uso: release.sh \"mensagem do commit\""; exit 1; }
cd $R && python3 tools/port.py | tail -1 && python3 tools/map.py
git add -A && git commit -q -m "$(printf '%b' "$1")" && git push -q origin main
SHA=$(git rev-parse HEAD); echo "commit $SHA"
# nome com a versao no zip e na pasta: com o nome igual, ele reinstalava o zip antigo da pasta Downloads (24/12)
V=$(printf '%s' "$1" | sed -n '1s/^v\([0-9.]*\):.*/\1/p'); [ -n "$V" ] || { echo "a mensagem precisa comecar com vXX.YY:"; exit 1; }
bash $D/sync.sh; N=SharkLab-$V; Z=$OUT/$N.zip; rm -rf $OUT/SharkLab*.zip $W/rel; mkdir -p $W/rel; cp -r $W/pk/CriadorDePaginas $W/rel/$N; printf '%s\r\n' "$V" > $W/rel/$N/app/versao.txt; (cd $W/rel && zip -qr $Z $N)
ls -la $Z | awk '{print "zip", $5, "bytes"}'
[ "$SKIP_APK" = 1 ] && { echo "so PC (APK so quando ele pedir: release.sh --apk)"; exit 0; }
for i in $(seq 1 70); do
  r=$(curl -s -m 20 "https://api.github.com/repos/$REPO/actions/runs?per_page=5&_t=$RANDOM" | python3 -c "
import sys,json
d=json.load(sys.stdin);w=[x for x in d.get('workflow_runs',[]) if x['head_sha']=='$SHA']
print((w[0]['status']+' '+str(w[0]['conclusion'])) if w else 'none')")
  case "$r" in "completed success") break;; completed*) echo "APK falhou: $r"; exit 2;; esac; sleep 8
done
[ "$r" = "completed success" ] || { echo "APK ainda nao terminou ($r). Rode de novo so o final: bash tools/dev/release.sh --apk"; exit 3; }
bash $D/apk.sh $OUT
