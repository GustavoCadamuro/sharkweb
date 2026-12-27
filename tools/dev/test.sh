#!/bin/bash
# Roda a bateria inteira e mostra SO o resumo e as falhas. Log completo em /tmp/slw/last.log.
#   bash tools/dev/test.sh            -> tudo
#   bash tools/dev/test.sh t166 t152  -> so esses testes do aplicativo (Electron)
#   bash tools/dev/test.sh apex       -> motor do Apex + nuvem + interface do Apex
D="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$D/../.." && pwd)"; W=/tmp/slw
[ -d $W/spd ] && [ -x $W/et/node_modules/.bin/electron ] || bash $D/setup.sh
cp $D/tests/apx-engine.js $W/apx/t1.js 2>/dev/null || true
bash $D/sync.sh; (cd $R && python3 tools/port.py >/dev/null)
(pgrep -f ftpsrv87 >/dev/null) || (nohup python3 /tmp/ftpsrv87.py >/tmp/ftp.out 2>&1 &)
sleep 1; : > $W/last.log; ok=0; bad=0
rep(){ # nome, ok, fail, err  (+ linhas de falha)
  if [ "$3" != 0 ] || [ "${4:-0}" != 0 ]; then bad=$((bad+1)); echo "FALHOU $1 (ok=$2 falha=$3 erro=${4:-0})"; echo "$5" | head -4 | sed 's/^/    /'; else ok=$((ok+1)); fi; }
runel(){ t=$1; [ "$t" = t166 ] && { runapx; return; }
   cd $W/spd; out=$(timeout 150 xvfb-run -a -s "-screen 0 1600x1000x24" ../et/node_modules/.bin/electron --no-sandbox --disable-gpu $t.js 2>&1); echo "== $t" >> $W/last.log; echo "$out" >> $W/last.log
  rep $t $(echo "$out"|grep -c '^OK') $(echo "$out"|grep -c '^FAIL') $(echo "$out"|grep -c '^ERR ') "$(echo "$out"|grep -E '^(FAIL|ERR )')"; }
runpw(){ t=$1; cd /tmp/v63fx; out=$(timeout 170 python3 $t.py 2>&1); echo "== $t" >> $W/last.log; echo "$out" >> $W/last.log
  rep $t $(echo "$out"|grep -c '^OK') $(echo "$out"|grep -c '^FAIL') $(echo "$out"|grep -c Traceback) "$(echo "$out"|grep -E '^FAIL|Error')"; }
runapx(){ cd $W/apx; out=$(node t1.js 2>&1; bash t3.sh 2>&1; bash t5.sh 2>&1); echo "== apex" >> $W/last.log; echo "$out" >> $W/last.log
  rep apex $(echo "$out"|grep -c '^OK') $(echo "$out"|grep -c '^FAIL') $(echo "$out"|grep -c '^ERR ') "$(echo "$out"|grep -E '^(FAIL|ERR )')"; }
runvp(){ out=$(node $D/tests/vpr-engine.js 2>&1); echo "== viper" >> $W/last.log; echo "$out" >> $W/last.log
  rep viper $(echo "$out"|grep -c '^OK') $(echo "$out"|grep -c '^FAIL') $(echo "$out"|grep -c '^ERR ') "$(echo "$out"|grep -E '^(FAIL|ERR )')"; }
if [ "$1" = apex ]; then runapx
elif [ "$1" = viper ]; then runvp; shift; for t in "$@"; do runel $t; done
elif [ $# -gt 0 ]; then for t in "$@"; do runel $t; done
else
  (cd $R/www && (setsid nohup python3 -m http.server 8920 --bind 127.0.0.1 >/tmp/srv8920.log 2>&1 &)); sleep 1.2
  cd $W/spd; sed 's/const OPS=process.env.OPS==.1.;/const OPS=true;/' t140.js > t140a.js; sed 's/const OPS=process.env.OPS==.1.;/const OPS=false;/' t140.js > t140b.js
  for t in $(cat $D/pw/LIST); do runpw $t; done
  for t in $(cat $D/tests/LIST); do runel $t; done
  runapx; runvp
  out=$(node /tmp/h60/sync60.js 2>&1); echo "$out" >> $W/last.log; rep sync60 $(echo "$out"|grep -c '^OK') $(echo "$out"|grep -c '^FAIL') 0 "$(echo "$out"|grep '^FAIL')"
fi
echo "RESULTADO: $ok grupos ok, $bad com falha  (log: $W/last.log)"
