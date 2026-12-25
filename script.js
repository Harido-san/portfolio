'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const media=matchMedia('(prefers-reduced-motion: reduce)');
let moving=!media.matches, audio=null, sound=false, visible=true, charge=0, frame=0, phase=0, roleIndex=0;
function tone(start,end,length=.13){
  if(!sound||!audio)return;
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.type='sine';o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+length);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.084,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+length);
  o.connect(g).connect(audio.destination);o.start(t);o.stop(t+length+.02);
}
$('#sound').onclick=()=>{
  if(!window.AudioContext&&!window.webkitAudioContext){$('#sound span').textContent='Unavailable';return}
  audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();
  sound=!sound;$('#sound').setAttribute('aria-pressed',sound);$('#sound span').textContent=sound?'Sound on':'Sound off';tone(390,920,.3)
};
document.addEventListener('click',e=>{if(e.target.closest('a,button,summary')&&!e.target.closest('#sound,#boost'))tone(730,490,.09)});
const rings=$('#rings');
let marks='';
for(let j=0;j<3;j++){
  const radius=[267,237,291][j],count=[180,96,360][j];
  marks+='<g>';
  for(let i=0;i<count;i++){
    const big=i%(j===0?15:12)===0;
    if(j===1&&i%24>16)continue;
    marks+='<path transform="rotate('+i*360/count+' 300 300)" d="M300 '+(300-radius)+'v'+(big?12:j===1?6:3)+'" stroke-width="'+(big?1.5:1)+'" opacity="'+(big?.91:j===2?.23:.52)+'"/>';
  }
  marks+='<circle cx="300" cy="300" r="'+(radius-14)+'" opacity=".21" stroke-width=".8"/>';
  marks+='<circle cx="300" cy="300" r="'+(radius-10)+'" opacity="'+(j===2?.34:.8)+'" stroke-width="'+(j===1?2:1)+'" stroke-dasharray="'+['87 14 5 6 174 335 34 152','57 91 3 5 3 7 106 210','13 5 6 6 92 131'][j]+'"/>';
  if(j===0)marks+='<circle cx="300" cy="300" r="272" stroke="#ffa15e" stroke-width="3" stroke-dasharray="25 821"/><circle cx="300" cy="28" r="3" fill="#ffb478" stroke="none"/>';
  marks+='</g>';
}
rings.innerHTML=marks;
const canvas=$('#dust'),ctx=canvas.getContext('2d'),orbit=$('.orbit');
let w,h,ratio,centerX,centerY,particles=[],last=0;
function size(){
  const r=orbit.getBoundingClientRect(),b=canvas.getBoundingClientRect();w=b.width;h=b.height;ratio=Math.min(devicePixelRatio,1.8);
  canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
  centerX=r.left+r.width*.466-b.left;centerY=r.top+r.height*.47-b.top;
  particles=Array.from({length:Math.min(380,Math.floor(w*h/2900))},(_,i)=>({a:Math.random()*Math.PI*2,r:Math.random(),v:Math.random()*.045+.019,z:Math.random()**2*1.5+.4,warm:i%6===0}));
  draw(0)
}
function draw(dt){
  ctx.clearRect(0,0,w,h);
  const speed=1+charge*10,extent=Math.max(w*.62,h*.71);
  for(const p of particles){
    p.r=(p.r+p.v*speed*dt)%1;
    const rad=p.r*extent,ax=Math.cos(p.a),ay=Math.sin(p.a);
    const x=centerX+rad*ax,y=centerY+rad*ay;
    if(x<0||x>w||y<0||y>h)continue;
    ctx.globalAlpha=(.35+.35*Math.sin(p.a*22+phase*1.4)+.16)*Math.sin(Math.PI*p.r)*(x<w*.52?.28:1);
    ctx.fillStyle=p.warm?'#ff9551':'#68dcff';
    if(charge>.05){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+ax*charge*28,y+ay*charge*28);ctx.strokeStyle=ctx.fillStyle;ctx.stroke()}
    ctx.fillRect(x,y,p.z,p.z)
  }
  ctx.globalAlpha=1
}
function animate(t){
  if(!moving||!visible)return;
  if(t-last>27){const dt=Math.min(.08,(t-last)/1000);last=t;phase+=dt;charge=Math.max(0,charge-dt*.65);draw(dt)}
  frame=requestAnimationFrame(animate)
}
function refresh(){cancelAnimationFrame(frame);if(visible&&moving)frame=requestAnimationFrame(animate)}
function motion(value){
  artwork.motion(value);
  const label=value?'Pause animations':'Resume animations';
  $('#pause').title=label;$('#pause').setAttribute('aria-label',label);
  $('#pause path').setAttribute('d',value?'M7 5v14M16 5v14':'M7 5l11 7-11 7Z');
  moving=value;document.documentElement.classList.toggle('still',!moving);$('#motion').setAttribute('aria-pressed',moving);
  $('#motion span').textContent=moving?'Pause motion':'Play motion';$('#motion path').setAttribute('d',moving?'M7 5v14M16 5v14':'M7 5l11 7-11 7Z');
  if(!moving){orbit.removeAttribute('style');charge=0;$('#role').textContent='AI Developer'}
  refresh()
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe($('#home'));
size();window.addEventListener('resize',size);motion(moving);media.addEventListener('change',e=>motion(!e.matches));
$('#pause').onclick=$('#motion').onclick=()=>motion(!moving);
$('#home').addEventListener('pointermove',e=>{
  if(moving&&e.pointerType==='mouse'){
    orbit.style.setProperty('--dx',(e.clientX/w-.6)*17+'px');orbit.style.setProperty('--dy',(e.clientY/h-.5)*20+'px');
  }
});
let boostTimer;
function boost(){
  clearTimeout(boostTimer);orbit.classList.remove('boosted');void orbit.offsetWidth;
  orbit.classList.add('boosted');$('.power').textContent='Boost active';charge=moving?1:0;
  tone(85,470,.8);tone(200,45,1.65);
  boostTimer=setTimeout(()=>{orbit.classList.remove('boosted');$('.power').textContent='Stable'},2050)
}
$('#boost').onclick=boost;
const roles=['AI Developer','Cybersecurity Graduate','Computer Engineering Student'];
setInterval(()=>{
  if(!moving||!visible||document.hidden)return;
  const target=roles[++roleIndex%roles.length];let i=0;
  const timer=setInterval(()=>{if(!moving||i>=target.length){clearInterval(timer);return}$('#role').textContent=target.slice(0,++i)},28)
},5200);
const uae=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dubai',hour:'2-digit',minute:'2-digit',second:'2-digit'});
function clock(){$('#clock').textContent=uae.format(new Date())}clock();setInterval(clock,1000);
const projects=[
 ['OasisGuard AI','AI','Team project','I worked on an irrigation planner for date farms. It turns weather and crop data into daily water estimates and explains the inputs in English and Arabic.','FastAPI · Streamlit · FAO-56','AzXGroups/Oasisguard_AI'],
 ['LogSentinel AI','Security','Security monitoring','LogSentinel reads raw Linux logs and uses unsupervised learning to flag unusual activity. It helps an analyst decide which events deserve a closer look.','Python · Linux · Machine learning','Harido-san/LogSentinel-AI'],
 ['FinTech Fraud Engine','Security','Financial software','This pipeline brings fraud detection and system monitoring together so suspicious activity can be investigated alongside the behavior of the application.','Python · Fraud detection · Monitoring','Harido-san/FinTech-Fraud-Engine'],
 ['AI Document Parser','AI','Language processing','The parser turns unstructured PDFs and text into a list of tasks, deadlines, and organizations. It combines rules with statistical recognition of named entities.','Python · NLP · PDF extraction','Harido-san/ai-document-parser'],
 ['Ad Signal Analyzer','Software','Discord application','A Discord bot reviews advertising creative for clarity, audience fit, credibility, and emotional appeal. It also checks whether the next step is clear to the reader.','Python · Discord · AI analysis','Harido-san/AD-BOT-PREMIUM'],
 ['FAQ Intelligence Assistant','AI','Conversational AI','A company FAQ assistant that explores how to keep answering common questions when one model provider becomes unavailable.','Gemini · Ollama · Web integration',''],
 ['Autonomous Response Platforms','Research','Research concept','I’m exploring how aerial and ground robots could work together during a search. A drone could survey an area while a ground vehicle carries supplies to a location identified from above.','Robotics · UAV · UGV',''],
 ['Engineering Computation Lab','Research','Coursework','I use MATLAB to explore how mathematical operations change a signal. Repeating a calculation on the same input helps me check each step.','MATLAB · Signal processing · Testing','']
];
function select(index,byClick=false){
  const [name,,type,desc,stack,repo]=projects[index];
  $$('#projects button').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.index)===index));
  $('#detail').innerHTML='<canvas width="600" height="225" class="plot" aria-hidden="true"></canvas>'+'<div class="data-label">'+type+'</div><h3>'+name+'</h3><p>'+desc+'</p><div class="tech">'+stack+'</div>'+(repo?'<a class="text-link" href="https://github.com/'+repo+'"><svg><use href="#gh"/></svg>View repository</a>':'');
  artwork.attach($('#detail canvas'),index);
  if(byClick&&matchMedia('(max-width:780px)').matches){
    const list=$('#projects'), active=list.querySelector('[aria-pressed=true]');
    list.scrollTo({left:active.offsetLeft-list.offsetLeft-(list.clientWidth-active.offsetWidth)/2,behavior:moving?'smooth':'instant'});
  }
}
function filter(group){
  $$('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===group));$('#projects').replaceChildren();
  projects.forEach(([name,type],i)=>{
    if(group!=='All'&&group!==type)return;
    const b=document.createElement('button');b.textContent=name;b.dataset.index=i;b.setAttribute('aria-controls','detail');b.onclick=()=>select(i,true);$('#projects').append(b)
  });
  $('#projects').scrollLeft=0;select(Number($('#projects button').dataset.index))
}
for(const group of ['All','AI','Security','Software','Research']){
  const b=document.createElement('button');b.textContent=group;b.onclick=()=>filter(group);$('#filters').append(b)
}
filter('All');
const nav=$('#nav');
function menu(on){nav.classList.toggle('open',on);$('#menu').setAttribute('aria-expanded',on)}
$('#menu').onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
window.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function active(){
  $('#progress').style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';
  $('header').classList.toggle('scrolled',scrollY>120);
  let id='home';for(const section of $$('main>section'))if(section.getBoundingClientRect().top<innerHeight*.38)id=section.id;
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)id='contact';
  $$('#nav a').forEach(a=>{const here=a.hash==='#'+id;a.classList.toggle('active',here);if(here)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
window.addEventListener('scroll',active,{passive:true});active();
const dialog=$('#terminal'),output=$('#log'),input=$('#command');
const answers={
 help:'Commands: about, projects, skills, contact, boost, clear, exit. Use the up and down keys for command history.',
 about:'Harido-san · Computer engineering student, AI developer and cybersecurity graduate.',
 projects:projects.map(p=>p[0]).join('\n'),
 skills:'Python, FastAPI, Streamlit, MATLAB, machine learning, natural language processing and defensive security.',
 contact:'Find me on GitHub at github.com/Harido-san or open a discussion in the Contact section.'
};
function print(text,prompt=false){
  const row=document.createElement(prompt?'b':'div');
  if(prompt)row.textContent=text+'\n';
  else text.split('\n').forEach((line,i)=>{
    const span=document.createElement('span');span.textContent=line+'\n';
    span.style.setProperty('--delay',i*64+'ms');row.append(span)
  });
  output.append(row);output.scrollTop=output.scrollHeight
}
print('Harido-san engineering console. Local demo.');print('Type help to see the available commands.');
const historyList=[];let pointer=0;
function run(text){
  const key=text.trim().toLowerCase();if(!key)return;
  historyList.push(text);pointer=historyList.length;input.value='';print('visitor@hs:~$ '+text,true);
  if(key==='clear')output.replaceChildren();
  else if(key==='exit'){dialog.close();return}
  else if(key==='boost'){dialog.close();window.scrollTo({top:0,behavior:'instant'});boost();return}
  else print(Object.hasOwn(answers,key)?answers[key]:'Unknown command. Type help for options.');
  input.focus()
}
$('form').onsubmit=e=>{e.preventDefault();run(input.value)};
input.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();pointer=Math.max(0,Math.min(historyList.length,pointer+(e.key==='ArrowUp'?-1:1)));input.value=historyList[pointer]||''}};
for(const key of ['help','about','projects','skills','boost','clear']){const b=document.createElement('button');b.textContent=key;b.onclick=()=>run(key);$('#shortcuts').append(b)}
function openTerminal(){dialog.showModal();input.focus();output.scrollTop=output.scrollHeight}
$$('[data-term]').forEach(b=>b.onclick=openTerminal);$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{
  const box=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))dialog.close()
};
artwork.attach($('#radar'),'radar');
const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    entry.target.classList.add('entered');reveal.unobserve(entry.target)
  }
},{rootMargin:'0px 0px -5% 0px'});
$$('.module .kicker,.module h2,#filters,#capabilities details,.about p,#contact .actions,#detail,#projects').forEach(el=>reveal.observe(el));
new ResizeObserver(active).observe(document.body);
if(location.hash==='#terminal')openTerminal();
