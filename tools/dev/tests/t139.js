const{app,BrowserWindow,ipcMain}=require('electron');const fs=require('fs');
const UD='/tmp/e139-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
const calls=[];
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
ipcMain.removeHandler('trkSetup');ipcMain.handle('trkSetup',async(_,a)=>{calls.push(a);return{ok:true,hs:'x'}});
await sl(1200);const ev=c=>w.webContents.executeJavaScript(c);
await ev("cfg.trk={dom:'a.com',dir:'/d/a.com',hs:'h',px:'123456789012',ct:'tk',at:1,on:1};cfg.ht={host:'ftp.x',user:'u',pass:'p'};delete cfg.trkTok;trkAutoB=0");
await ev("trkAuto()");await sl(200);ok('sem chave de rastreamento: não mexe',calls.length==0);
await ev("cfg.trkTok='abcdefghijklmnopqrstuvwxyz012345';trkAuto()");await sl(300);
ok('atualiza o servidor 1 vez',calls.length==1&&calls[0].dir=='/d/a.com'&&calls[0].tok=='abcdefghijklmnopqrstuvwxyz012345'&&calls[0].px=='123456789012'&&calls[0].ct=='tk',JSON.stringify(calls[0]));
ok('marca versão nova',await ev("cfg.trk.v==TRKV&&TRKV==3"));
await ev("trkAuto()");await sl(200);ok('não repete',calls.length==1);
await ev("cfg.trk.v=1;cfg.trk.vt=Date.now();trkAuto()");await sl(200);ok('espera 1h antes de tentar de novo',calls.length==1);
await ev("cfg.trk.vt=0;trkAuto()");await sl(300);ok('tenta de novo depois',calls.length==2);
await ev("cfg.trk.v=1;cfg.trk.vt=0;cfg.ht=null;trkAuto()");await sl(200);ok('sem Hostinger configurada: não faz nada',calls.length==2);
// falha do FTP não quebra
ipcMain.removeHandler('trkSetup');ipcMain.handle('trkSetup',async()=>{throw new Error('ftp caiu')});
await ev("cfg.ht={host:'ftp.x'};cfg.trk.v=1;cfg.trk.vt=0;trkAuto()");await sl(300);ok('falha do FTP é silenciosa e fica pendente',await ev("cfg.trk.v==1&&trkAutoB==0"));
}catch(e){console.log('ERR',e)}app.exit(0)});
