'use strict';
/* v63.84: uso do Claude na semana. Guarda SO o que o proprio Claude informa (rate_limit_event); nunca estima. */
const fs=require('fs'),path=require('path'),os=require('os');
let S=null;
const F=()=>{try{return path.join(require('electron').app.getPath('userData'),'claude-uso.json')}catch{return null}};
function load(){if(S)return S;S={five_hour:null,seven_day:null};try{const j=JSON.parse(fs.readFileSync(F(),'utf8'));for(const k of Object.keys(S))if(j&&j[k]&&typeof j[k].u=='number')S[k]=j[k]}catch{}return S}
const kind=t=>{t=String(t||'').toLowerCase();return /seven|week|7/.test(t)&&!/opus|sonnet|fable|haiku|overage/.test(t)?'seven_day':/five|5/.test(t)&&!/seven/.test(t)?'five_hour':''};
function get(){const s=load(),o={};for(const k of Object.keys(s)){const x=s[k];o[k]=x?{u:x.u,reset:x.reset||0,at:x.at||0,a:x.a?1:0,stale:!!(x.reset&&Date.now()>x.reset)}:null}return o}
function note(info){try{if(!info||typeof info!='object')return;const k=kind(info.rateLimitType||info.rate_limit_type);if(!k)return;let u=info.utilization,ap=0;if(typeof u!='number'&&typeof info.surpassedThreshold=='number'){u=info.surpassedThreshold;ap=1}if(/reject/i.test(String(info.status||''))&&typeof u!='number')u=1;if(typeof u!='number'||!(u>=0))return;
  u=Math.min(1,u);let r=+(info.resetsAt||info.resets_at)||0;if(r&&r<1e12)r*=1000;put(k,u,r,ap);bump()}catch{}}
function put(k,u,r,ap){const s=load();s[k]={u,reset:r,at:Date.now(),a:ap?1:0};const f=F();if(f)fs.writeFile(f,JSON.stringify(s),()=>{});
  try{for(const w of require('electron').BrowserWindow.getAllWindows())if(!w.isDestroyed())w.webContents.send('usage:evt',get())}catch{}}
/* v63.85: uso REAL da conta (o mesmo numero do /usage do Claude: conversa + Shark Lab juntos). Le so o login do proprio Claude no PC dele e pergunta a Anthropic; nada e guardado alem das porcentagens. */
function tok(){try{const d=process.env.CLAUDE_CONFIG_DIR||path.join(os.homedir(),'.claude'),j=JSON.parse(fs.readFileSync(path.join(d,'.credentials.json'),'utf8')),o=j&&(j.claudeAiOauth||j.oauth||j);return o&&o.accessToken||''}catch{return ''}}
let last=0,busy=null;
async function real(force){if(busy)return busy;if(!force&&Date.now()-last<15000)return 0;last=Date.now();busy=(async()=>{try{const t=tok();if(!t)return 0;const r=await fetch(process.env.SL_USAGE_URL||'https://api.anthropic.com/api/oauth/usage',{headers:{Authorization:'Bearer '+t,'anthropic-beta':'oauth-2025-04-20'},signal:AbortSignal.timeout(8000)});if(!r.ok)return 0;const j=await r.json();let n=0;for(const k of['five_hour','seven_day']){const x=j&&j[k];if(x&&typeof x.utilization=='number'){put(k,Math.max(0,Math.min(1,x.utilization/100)),Date.parse(x.resets_at)||0,0);n++}}return n}catch{return 0}finally{busy=null}})();return busy}
/* v63.124: medalhao sem atraso: confere a cada 60 s, ao voltar para a janela e logo depois de cada uso do Claude */
let soon=null;function bump(ms){clearTimeout(soon);soon=setTimeout(()=>real(true),ms||2500)}
function start(){setTimeout(()=>real(true),2000);const t=setInterval(()=>real(true),60000);if(t.unref)t.unref();try{require('electron').app.on('browser-window-focus',()=>{if(Date.now()-last>15000)real(true)})}catch{}}
async function refresh(){await real(false);return get()}
module.exports={note,get,start,refresh,real,bump};
