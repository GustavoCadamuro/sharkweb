#!/bin/bash
# copia o codigo do repositorio para as arvores usadas nos testes (v49, dk140) e para o pacote do PC (pk)
D="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$D/../.." && pwd)"; W=/tmp/slw
mkdir -p $W/v49 $W/pk/CriadorDePaginas/app
for f in $(cd $R/desktop && ls *.js icon.png shark2.ico index.html capfont.*); do cp $R/desktop/$f $W/v49/$f; cp $R/desktop/$f $W/pk/CriadorDePaginas/app/$f; done
cp $D/pack/app-package.json $W/v49/package.json; cp $D/pack/app-package.json $W/pk/CriadorDePaginas/app/package.json
rm -rf $W/v49/node_modules $W/pk/CriadorDePaginas/app/node_modules; cp -r $D/pack/nm $W/v49/node_modules; cp -r $D/pack/nm $W/pk/CriadorDePaginas/app/node_modules
cp $D/pack/INSTALAR.bat $W/pk/CriadorDePaginas/INSTALAR.bat
rm -rf /tmp/dk140; cp -r $R/desktop /tmp/dk140; ln -s $W/v49/node_modules /tmp/dk140/node_modules
cp $D/tests/*.js /tmp/slw/spd/ 2>/dev/null || true
cp -r $D/fixtures/slw/adl/. $W/adl/ 2>/dev/null || true; cp $D/mocks/mockclaude.js $D/mocks/krmock.js $W/cc/ 2>/dev/null || true
