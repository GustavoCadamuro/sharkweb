/* v63.85: tudo que salva vai direto para Downloads (sem janela), repetido vira "nome (2)" */
const{app,BrowserWindow,dialog,ipcMain}=require('electron');const fs=require('fs'),path=require('path'),http=require('http');
const W='/tmp/t175w';fs.rmSync(W,{recursive:true,force:true});fs.mkdirSync(W+'/dl',{recursive:true});
const UD='/tmp/e175-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);app.setPath('downloads',W+'/dl');const sl=t=>new Promise(r=>setTimeout(r,t));
fs.writeFileSync(UD+'/pages.json',JSON.stringify([]));delete process.env.SL_NO_DL_AUTO;
const srv=http.createServer((q,r)=>{r.setHeader('content-type','application/octet-stream');r.setHeader('content-disposition','attachment; filename="relatorio.csv"');r.end('a;b\n1;2\n')}).listen(8942,'127.0.0.1');
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined&&!c?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
const r1=await dialog.showSaveDialog(w,{title:'Salvar',defaultPath:'C:\\Users\\x\\Meu áudio.mp3'});
ok('salvar: sem janela, vai para Downloads com o nome sugerido',!r1.canceled&&r1.filePath==W+'/dl/Meu áudio.mp3',JSON.stringify(r1));
fs.writeFileSync(r1.filePath,'x');
const r2=await dialog.showSaveDialog(w,{defaultPath:'/qualquer/pasta/Meu áudio.mp3'});
ok('nome repetido vira "(2)" e nao sobrescreve',r2.filePath==W+'/dl/Meu áudio (2).mp3',JSON.stringify(r2));
const r3=await dialog.showSaveDialog({defaultPath:'sem janela mae.txt'});
ok('tambem funciona sem janela mae',r3.filePath==W+'/dl/sem janela mae.txt');
const r4=await dialog.showOpenDialog(w,{title:'Salvar as páginas em uma pasta',properties:['openDirectory']});
ok('escolher pasta para salvar tambem vai para Downloads',!r4.canceled&&r4.filePaths[0]==W+'/dl',JSON.stringify(r4));
w.webContents.downloadURL('http://127.0.0.1:8942/x');for(let i=0;i<40&&!fs.existsSync(W+'/dl/relatorio.csv');i++)await sl(250);
ok('download da tela cai direto em Downloads',fs.existsSync(W+'/dl/relatorio.csv')&&/1;2/.test(fs.readFileSync(W+'/dl/relatorio.csv','utf8')));
w.webContents.downloadURL('http://127.0.0.1:8942/x');for(let i=0;i<40&&!fs.existsSync(W+'/dl/relatorio (2).csv');i++)await sl(250);
ok('segundo download igual vira (2)',fs.existsSync(W+'/dl/relatorio (2).csv'),JSON.stringify(fs.readdirSync(W+'/dl')));
console.log('FIM');srv.close();app.exit(0)}catch(e){console.log('EXC',e&&e.stack||e);app.exit(1)}});
