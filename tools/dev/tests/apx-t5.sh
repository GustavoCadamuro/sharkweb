S=/tmp/slw
cd $S/apx; node mock.js 8777 > mock5.out 2>&1 & MP=$!; sleep 1
U=http://127.0.0.1:8777
cd $S/spd
SL_META_URL=$U SL_CAKTO_URL=$U SL_GH_URL=$U SL_TG_URL=$U SL_CLAUDE_BIN=$S/cc/mockclaude.js MOCK_LOG=/tmp/mock166.log timeout 150 xvfb-run -a -s "-screen 0 1600x1000x24" ../et/node_modules/.bin/electron --no-sandbox --disable-gpu t166.js 2>&1 | grep -E "^(OK|FAIL|ERR)"
kill $MP
