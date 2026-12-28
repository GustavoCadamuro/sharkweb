#!/usr/bin/env node
/* Reconhecimento de voz de mentira para os testes (no lugar do whisper-cli): escreve o arquivo .json com as palavras e o tempo de cada uma. */
const fs=require('fs'),a=process.argv.slice(2),of=a[a.indexOf('-of')+1];
try{fs.appendFileSync('/tmp/e211-whisper.log','run\n')}catch(e){}
const W=[["Professor",0,.5],["de",.5,.6],["Robótica,",.6,1.2],["já",1.3,1.45],["imaginou",1.45,2],["ter",2,2.2],["centenas",2.2,2.8],["de",2.8,2.9],["slides",2.9,3.4],["prontos?",3.4,4],["[Música]",4,4.5],["São",4.6,4.8],["mais",4.8,5],["de",5,5.1],["500",5.1,5.7],["slides",5.7,6.2],["organizados",6.2,7],["por",7,7.2],["tema.",7.2,7.8],["Clique",9,9.4],["em",9.4,9.5],["Saiba",9.5,9.9],["mais.",9.9,10.4]];
process.stderr.write('whisper_print_progress_callback: progress =  50%\n');
if(a.includes('-oj')&&of)fs.writeFileSync(of+'.json',JSON.stringify({transcription:W.map(w=>({text:' '+w[0],offsets:{from:Math.round(w[1]*1000),to:Math.round(w[2]*1000)}}))}));
process.stderr.write('whisper_print_progress_callback: progress = 100%\n');process.stdout.write(W.map(w=>w[0]).join(' ')+'\n');
