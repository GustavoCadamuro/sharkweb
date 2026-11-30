#!/bin/bash
# baixa o APK do release apk-atual e confere o certificado fixo
D="$(cd "$(dirname "$0")" && pwd)"; OUT=${1:-/mnt/user-data/outputs}; mkdir -p $OUT; REPO=GustavoCadamuro/sharkweb
ID=$(gh api repos/$REPO/releases/tags/apk-atual --jq '.assets[] | select(.name=="SharkLab.apk") | .id')
gh api -H "Accept: application/octet-stream" repos/$REPO/releases/assets/$ID > $OUT/SharkLab.apk
python3 $D/apkcert.py $OUT/SharkLab.apk | grep -q 511b9a456af4a13bfb5438147a09415af0d2cbc35a23ec910af54697cbdd0239 && echo "APK ok, certificado igual ($(stat -c %s $OUT/SharkLab.apk) bytes)" || { echo "ATENCAO: certificado do APK DIFERENTE"; exit 4; }
