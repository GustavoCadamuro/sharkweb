const{app,BrowserWindow}=require('electron');const fs=require('fs'),path=require('path');
const UD='/tmp/e147-ud';fs.rmSync(UD,{recursive:true,force:true});fs.mkdirSync(UD,{recursive:true});app.setPath('userData',UD);const sl=t=>new Promise(r=>setTimeout(r,t));
for(const id of['pa','pb','pc']){const d=path.join(UD,'mirrors',id);fs.mkdirSync(d,{recursive:true});fs.cpSync('/tmp/p1fx',d,{recursive:true})}
fs.writeFileSync(UD+'/pages.json',JSON.stringify([{id:'pa',name:'Front A',mirror:true,files:1,ops:[],updated:10,domain:'loja.com',pub:true,url:'https://loja.com/'},{id:'pb',name:'Upsell B',mirror:true,files:1,ops:[],updated:9},{id:'pc',name:'Solta C',mirror:true,files:1,ops:[],updated:8},
{id:'pr1',kind:'product',name:'Prod 1',items:[{pid:'pa',role:'front'},{pid:'pb',role:'up'}],updated:3},{id:'pr2',kind:'product',name:'Prod 2',items:[{pid:'pc',role:'front'}],updated:2},{id:'pr3',kind:'product',name:'Prod 3',items:[],updated:1}]));
require('/home/claude/sharkweb/desktop/main.js');
const ok=(n,c,x)=>console.log((c?'OK   ':'FAIL ')+n+(x!==undefined?' '+x:''));
app.whenReady().then(async()=>{try{let w;for(let i=0;i<100&&!w;i++){await sl(50);w=BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().startsWith('file:'))}
w.webContents.on('console-message',(e,l,m)=>{if(l>=3)console.log('CONSOLE',m.slice(0,200))});w.show();await sl(1500);const ev=c=>w.webContents.executeJavaScript(c);
const order=()=>ev("[...document.querySelectorAll('.pdg .pdc')].map(c=>c.dataset.id).join(',')");
const rc=(sel,id)=>ev(`(()=>{const c=document.querySelector('${sel}[data-id="${id}"]');const r=c.getBoundingClientRect();c.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:r.left+20,clientY:r.top+20}));return 1})()`);
const pick=t=>ev(`[...document.querySelectorAll('#lmenu button')].find(b=>b.textContent.trim()=='${t}').click()`);
await ev("go('prod')");await sl(600);
ok('ordem inicial por recência',await order()=='pr1,pr2,pr3',await order());
await rc('.pdg .pdc','pr3');await sl(150);
ok('menu tem Fixar e Duplicar',await ev("[...document.querySelectorAll('#lmenu button')].map(b=>b.textContent.trim()).join('|')")=='Fixar|Duplicar');
await pick('Fixar');await sl(300);ok('Prod 3 fixado vai para o topo',(await order())=='pr3,pr1,pr2',await order());
await rc('.pdg .pdc','pr2');await pick('Fixar');await sl(300);ok('segundo fixado fica na frente do primeiro',(await order())=='pr2,pr3,pr1',await order());
ok('ícone de fixado aparece',await ev("document.querySelectorAll('.pdg .pdc.pinned .pini').length")==2);
// arrastar pr2 para depois de pr3
await ev(`(()=>{const q=id=>document.querySelector('.pdg .pdc[data-id="'+id+'"]').getBoundingClientRect();const a=q('pr2'),b=q('pr3');const ev=(t,x,y)=>document.dispatchEvent(new MouseEvent(t,{bubbles:true,clientX:x,clientY:y,button:0}));const el=document.querySelector('.pdg .pdc[data-id="pr2"]');el.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,clientX:a.left+30,clientY:a.top+20,button:0}));ev('mousemove',a.left+60,a.top+22);ev('mousemove',b.left+b.width*.9,b.top+b.height*.7);ev('mousemove',b.left+b.width*.92,b.top+b.height*.72);ev('mouseup',b.left+b.width*.92,b.top+b.height*.72);return 1})()`);await sl(400);
ok('arrastar muda a posição dos fixados',(await order())=='pr3,pr2,pr1',await order());
// duplicar produto 1
await rc('.pdg .pdc','pr1');await pick('Duplicar');await sl(2500);
const st=JSON.parse(await ev("JSON.stringify({pr:pages.filter(p=>p.kind=='product').map(p=>({id:p.id,n:p.name,it:(p.items||[]).map(i=>i.pid)})),pg:pages.filter(p=>!p.kind).map(p=>({id:p.id,n:p.name,d:p.domain,pub:p.pub}))})"));
const cp=st.pr.find(p=>/Prod 1 \(cópia\)/.test(p.n));ok('produto "(cópia)" criado com 2 páginas novas',cp&&cp.it.length==2&&!cp.it.includes('pa')&&!cp.it.includes('pb'),JSON.stringify(cp));
const cpg=st.pg.filter(p=>/\(cópia\)/.test(p.n));ok('páginas copiadas sem domínio e não publicadas',cpg.length==2&&cpg.every(p=>!p.d&&!p.pub),JSON.stringify(cpg));
ok('original intacto (domínio mantido)',st.pg.find(p=>p.id=='pa').d=='loja.com'&&st.pr.find(p=>p.id=='pr1').it.join()=='pa,pb');
ok('arquivos da cópia existem',cp.it.every(id=>fs.existsSync(UD+'/mirrors/'+id+'/index.html')));
// páginas
await ev("go('list')");await sl(800);
await rc('#gr .card','pc');await pick('Fixar');await sl(300);
ok('página fixada fica primeiro na lista',(await ev("document.querySelector('#gr .card').dataset.id"))=='pc',await ev("[...document.querySelectorAll('#gr .card')].map(c=>c.dataset.id).join(',')"));
await rc('#gr .card','pb');await pick('Duplicar');await sl(1500);
ok("duplicar página pelo menu",await ev("pages.filter(p=>/Upsell B \\(cópia\\)/.test(p.name)).length")==2);
await sl(1200);const saved=JSON.parse(fs.readFileSync(UD+'/pages.json','utf8'));
ok('fixados salvos no disco',saved.find(p=>p.id=='pc').pin==1&&saved.find(p=>p.id=='pr3').pin==1);
}catch(e){console.log('ERR',e)}app.exit(0)});
