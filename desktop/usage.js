'use strict';
/* v63.84: uso do Claude na semana. Guarda SO o que o proprio Claude informa (rate_limit_event); nunca estima. */
const fs=require('fs'),path=require('path');
let S=null;
const F=()=>{try{return path.join(require('electron').app.getPath('userData'),'claude-uso.json')}catch{return null}};
function load(){if(S)return S;S={five_hour:null,seven_day:null};try{const j=JSON.parse(fs.readFileSync(F(),'utf8'));for(const k of Object.keys(S))if(j&&j[k]&&typeof j[k].u=='number')S[k]=j[k]}catch{}return S}
const kind=t=>{t=String(t||'').toLowerCase();return /seven|week|7/.test(t)&&!/opus|sonnet/.test(t)?'seven_day':/five|5/.test(t)&&!/seven/.test(t)?'five_hour':''};
function get(){const s=load(),o={};for(const k of Object.keys(s)){const x=s[k];o[k]=x?{u:x.u,reset:x.reset||0,at:x.at||0,a:x.a?1:0,stale:!!(x.reset&&Date.now()>x.reset)}:null}return o}
function note(info){try{if(!info||typeof info!='object')return;const k=kind(info.rateLimitType||info.rate_limit_type);if(!k)return;let u=info.utilization,ap=0;if(typeof u!='number'&&typeof info.surpassedThreshold=='number'){u=info.surpassedThreshold;ap=1}if(/reject/i.test(String(info.status||''))&&typeof u!='number')u=1;if(typeof u!='number'||!(u>=0))return;
  u=Math.min(1,u);let r=+(info.resetsAt||info.resets_at)||0;if(r&&r<1e12)r*=1000;const s=load();s[k]={u,reset:r,at:Date.now(),a:ap};const f=F();if(f)fs.writeFile(f,JSON.stringify(s),()=>{});
  try{for(const w of require('electron').BrowserWindow.getAllWindows())if(!w.isDestroyed())w.webContents.send('usage:evt',get())}catch{}}catch{}}
module.exports={note,get};
