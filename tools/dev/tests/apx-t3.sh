cd /tmp/slw/apx
rm -rf work && mkdir -p work/apex && cd work
node ../mock.js 8766 > ../mock.out 2>&1 & MP=$!
sleep 1
U=http://127.0.0.1:8766
echo '{"on":true,"observe":false,"cpaMax":15,"ask":200,"name":"Apex"}' > apex/config.json
export APEX_DIR=$PWD/apex SL_META_URL=$U SL_CAKTO_URL=$U SL_TG_URL=$U FB_TOKEN=t FB_ACCT=123 CK_ID=a CK_SEC=b TG_TOKEN=T TG_CHAT=55
node /home/claude/sharkweb/desktop/apexcloud.js >/dev/null
PID=$(python3 -c "import json;print(json.load(open('apex/memory.json'))['pend'][0]['id'])")
curl -s -X POST $U/_tgq -d "{\"update_id\":10,\"callback_query\":{\"id\":\"c1\",\"data\":\"ok:$PID\",\"message\":{\"chat\":{\"id\":55}}}}" >/dev/null
# mensagem de outro chat deve ser ignorada
curl -s -X POST $U/_tgq -d '{"update_id":11,"message":{"text":"pausar tudo","chat":{"id":999}}}' >/dev/null
node /home/claude/sharkweb/desktop/apexcloud.js
curl -s $U/_state > ../state2.json
curl -s -X POST $U/_tgq -d '{"update_id":12,"message":{"text":"pausar tudo","chat":{"id":55}}}' >/dev/null
node /home/claude/sharkweb/desktop/apexcloud.js
curl -s $U/_state > ../state3.json
kill $MP
