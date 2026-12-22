const $=id=>document.getElementById(id), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let t=0,dir=1,scen=0;
function fit(c){const r=devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*r)){c.width=w*r;c.height=h*r}const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,h);return[x,w,h]}
function ring(x,cx,cy,rx,color,fill){x.beginPath();x.ellipse(cx,cy,rx,rx*.32,0,0,7);x.strokeStyle=color;x.stroke();if(fill){x.fillStyle=fill;x.fill()}}
function dot(x,a,b,r,c){x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=c;x.fill()}
function cyl(x,cx,top,R,c){const ry=R*.3,H=34;for(let i=2;i>=0;i--){const y=top+i*(H+7),g=x.createLinearGradient(cx-R,0,cx+R,0);g.addColorStop(0,'#05060a');g.addColorStop(.35,c);g.addColorStop(.5,'#aab4c3');g.addColorStop(.65,c);g.addColorStop(1,'#05060a');
x.fillStyle=g;x.beginPath();x.ellipse(cx,y,R,ry,0,Math.PI,0,true);x.lineTo(cx+R,y+H);x.ellipse(cx,y+H,R,ry,0,0,Math.PI);x.closePath();x.fill();
x.beginPath();x.ellipse(cx,y,R,ry,0,0,7);x.fillStyle=c;x.fill();x.strokeStyle='#ffffff77';x.stroke();dot(x,cx+R*.65,y+H*.7,2,Math.sin(t*6+i*2+cx)>0?'#fff':'#333')}}
function db(){const[x,w,h]=fit($('db')),R=w*.12,L=w*.19,E=w*.81,O='#E11D48',P='#3b82f6';
[[L,dir>0?O:P,dir>0?'ORACLE':'POSTGRESQL'],[E,dir>0?P:O,dir>0?'POSTGRESQL':'ORACLE']].forEach(([cx,c,n])=>{const g=x.createRadialGradient(cx,h-48,0,cx,h-48,R*1.6);g.addColorStop(0,c+'66');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(cx-R*2,h-80,R*4,64);cyl(x,cx,h*.25,R,c);x.fillStyle='#ddd';x.font='11px monospace';x.textAlign='center';x.fillText(n,cx,h-12)});
x.shadowBlur=4;for(let i=0;i<24;i++){const p=(t*.3+i*.618)%1,lane=(i%3-1)*48,c=p<.5?(dir>0?O:P):(dir>0?P:O);x.shadowColor=c;
for(let k=5;k>=0;k--){const q=p-k*.014;if(q<0)continue;x.globalAlpha=1-k/6;dot(x,L+R+(E-L-2*R)*q,h*.48+lane*Math.sin(q*Math.PI),3.5-k*.45,c)}}x.globalAlpha=1;x.shadowBlur=0}
function radar(){const[x,w,h]=fit($('radar')),cx=w/2,cy=h*.68,R=Math.min(w*.42,150),c=['#819bbd','#e8913f','#e05252'][scen];
const f=x.createRadialGradient(cx,cy,0,cx,cy,R);f.addColorStop(0,c+'44');f.addColorStop(1,c+'05');ring(x,cx,cy,R,c+'aa',f);[.66,.33,(t*.5)%1].forEach(k=>ring(x,cx,cy,Math.max(1,R*k),c+'55'));
for(let i=0;i<6;i++){x.beginPath();x.ellipse(cx,cy,Math.max(1,Math.abs(Math.cos(t*.25+i*.52))*R),R*.8,0,Math.PI,2*Math.PI);x.strokeStyle=c+'33';x.stroke()}
const a=(t*1.8)%(2*Math.PI);for(let i=0;i<24;i++){x.beginPath();x.moveTo(cx,cy);x.ellipse(cx,cy,R,R*.32,0,a-(i+1)*.05,a-i*.05);x.fillStyle=c+(90-i*3.6|0).toString(16).padStart(2,'0');x.fill()}
dot(x,cx,cy,5,'#fff');
if(scen){const u=t*.5,px=cx+Math.cos(u)*R*.6,py=cy+Math.sin(u)*R*.2;dot(x,px,py,scen>1?7:4,c);ring(x,px,py,8+(t*16)%14,c+'66')}}
const logs=['Radar: scanning\nYOLO: standby\nGSM: no alert','Radar: motion detected\nYOLO: animal, not a person\nGSM: no alert (false alarm filtered)','Radar: motion detected\nYOLO: human confirmed\nESP32 → UART → GSM: SMS/call sent'];
$('rlog').textContent=logs[0];
$('scen').onclick=e=>{const b=e.target.closest('button');if(!b)return;scen=+b.dataset.s;[...$('scen').children].forEach(n=>n.classList.toggle('on',n===b));$('rlog').textContent=logs[scen]};
$('flip').onclick=()=>dir*=-1;
function wood(){const m=+$('moist').value,bad=$('fault').checked||!m,s=bad?'Probe fault':m<12?'Dry':m<=20?'Moderate':'Wet',c=bad?'#E11D48':m<12?'#998fb3':m<=20?'#819bbd':'#7ea9b3';
$('stage').style.setProperty('--c',c);$('pct').textContent=bad?'--':m+'%';$('state').textContent=s;$('fill').style.width=(bad?0:m*2.5)+'%';$('water').style.height=(bad?0:m*2.5)+'%';
$('serial').textContent=`[DHT11] Temp: 26.5 C | Humidity: 57%\n[PROBE] Moisture: ${bad?'--':m+'%'}\n[CLASS] Condition: ${s}`}
$('moist').oninput=$('fault').onchange=wood;wood();
(function loop(){db();radar();if(!still)t+=.016;requestAnimationFrame(loop)})();
for(let i=0;i<8;i++){const d=document.createElement('i');d.className='drop';d.style.cssText=`left:${22+i*8}%;animation-delay:${-i*.37}s`;$('stage').append(d)}

// Smart layer: live explanations and self-running demos (all simulated)
const add=(after,tag,id,text='')=>{const e=document.createElement(tag);e.id=id;e.textContent=text;$(after).after(e);return e};

// 2. Radar: auto demo until the visitor picks a scenario
let auto=!still,i=0;
const tag=add('scen','p','mode',auto?'● Auto demo — click a scenario to take control':'');tag.className='no';
$('scen').addEventListener('click',e=>{if(e.isTrusted&&e.target.closest('button')){auto=false;tag.textContent='Manual mode'}});
setInterval(()=>{if(auto){i=(i+1)%3;$('scen').children[i].click()}},4000);

// 3. Wood: plain-language advice and a drying cycle
const advice=add('serial','p','advice');advice.className='no';
const dry=add('advice','button','dry','▶ Run drying cycle');
function advise(){const m=+$('moist').value;advice.textContent=$('fault').checked||!m?'Advice: check the probe connection.':m<12?'Advice: wood is dry.':m<=20?'Advice: moderate, allow more drying.':'Advice: wet, needs drying.'}
let timer;const stop=()=>{clearInterval(timer);timer=0;dry.textContent='▶ Run drying cycle'};
dry.onclick=()=>{if(timer)return stop();$('fault').checked=false;$('moist').value=35;wood();advise();dry.textContent='■ Stop';
timer=setInterval(()=>{$('moist').value-=1;wood();advise();if(+$('moist').value<=10)stop()},200)};
$('moist').addEventListener('input',()=>{stop();advise()});$('fault').addEventListener('change',()=>{stop();advise()});advise();

// Radar alert colours: orange for an animal, red for a human
const paint=()=>{const c=['','#e8913f','#e05252'][scen];$('rlog').style.cssText=c?`color:${c};border:1px solid ${c}`:'';[...$('scen').children].forEach((b,n)=>b.style.cssText=c&&n===scen?`background:${c};border-color:${c};color:#0B0C10`:'')};
$('scen').addEventListener('click',paint);paint();
