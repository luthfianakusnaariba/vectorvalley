/* Suara Vector Valley: seluruh bunyi dibuat lewat Web Audio API + file WAV di public/sfx/
   SFX.xxx() = efek suara. SFX.music('dunia'|'battle'|'bos'|'bos2'|'menang'|null) = musik latar. */
window.SFX=(()=>{let ac=null,mg=null,sg=null,muted=false,mus=null,vol={m:.5,s:.8};
 try{muted=localStorage.getItem('vvmute')=='1'}catch(e){}
 const ctx=()=>{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A();mg=ac.createGain();sg=ac.createGain();mg.gain.value=muted?0:vol.m*.22;sg.gain.value=muted?0:vol.s*.5;mg.connect(ac.destination);sg.connect(ac.destination)}if(ac.state=='suspended')ac.resume();return ac};
 const T=(f,d,type='square',v=.5,to=null,dl=0,dest)=>{const a=ctx();if(!a||muted)return;const t=a.currentTime+dl,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||sg);o.start(t);o.stop(t+d+.05)};
 const N=(d,v=.4,hp=800,dl=0,dest)=>{const a=ctx();if(!a||muted)return;const t=a.currentTime+dl,n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='highpass';f.frequency.value=hp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(dest||sg);s.start(t)};
 const nf=m=>440*Math.pow(2,(m-69)/12);
 const WAV={step:new Audio('sfx/step.wav'),alert:new Audio('sfx/alert.wav'),eat:new Audio('sfx/eat.wav')};
 const playW=(k,v=1)=>{if(muted||!WAV[k])return false;try{const a=WAV[k].cloneNode();a.volume=Math.min(1,v);a.play().catch(()=>{});return true}catch(e){return false}};
 // musik: pola sederhana, penjadwal lookahead
 const SONG={
  dunia:{bpm:84,steps:16,lead:{w:'triangle',v:.5,n:[72,0,76,0,79,0,76,0,74,0,77,0,81,0,77,0,72,0,76,0,79,0,84,0,83,0,79,0,76,0,74,0]},bass:{w:'triangle',v:.55,n:[48,0,0,0,55,0,0,0,53,0,0,0,55,0,0,0,48,0,0,0,55,0,0,0,53,0,0,0,43,0,0,0]},hat:0},
  battle:{bpm:148,steps:16,lead:{w:'square',v:.32,n:[69,0,72,69,0,76,0,72,74,0,77,74,0,81,0,77,69,0,72,69,0,76,0,81,80,0,76,0,72,0,71,0]},bass:{w:'triangle',v:.7,n:[45,45,0,45,45,0,45,0,50,50,0,50,50,0,50,0,45,45,0,45,45,0,45,0,52,52,0,52,43,43,0,43]},hat:1},
  bos:{bpm:168,steps:16,lead:{w:'sawtooth',v:.26,n:[64,0,67,64,0,71,0,67,69,0,72,69,0,76,0,72,64,0,67,64,0,71,0,76,75,0,71,0,67,0,66,0]},bass:{w:'square',v:.34,n:[40,40,0,40,40,0,40,40,43,43,0,43,43,0,43,43,40,40,0,40,40,0,40,40,47,47,0,47,45,45,0,45]},hat:1},
  bos2:{bpm:176,steps:16,lead:{w:'sawtooth',v:.26,n:[62,0,65,62,0,69,0,65,68,0,71,68,0,74,0,71,62,0,65,62,0,69,0,74,73,0,69,0,65,0,64,0]},bass:{w:'square',v:.36,n:[38,0,38,38,0,38,38,0,41,0,41,41,0,41,41,0,38,0,38,38,0,38,38,0,45,0,45,43,0,43,41,0]},hat:2}};
 function runSong(name){const s=SONG[name],a=ctx();if(!s||!a)return null;const sp=60/s.bpm/2;let step=0,next=a.currentTime+.1,alive=true;
  const tick=()=>{if(!alive)return;while(next<a.currentTime+.3){if(!muted){const i=step%(s.lead.n.length),l=s.lead.n[i],b=s.bass.n[i];
    if(l)T(nf(l),sp*1.6,s.lead.w,s.lead.v,null,next-a.currentTime,mg);if(b)T(nf(b),sp*1.8,s.bass.w,s.bass.v,null,next-a.currentTime,mg);
    if(s.hat&&i%2==0)N(.04,.12,6000,next-a.currentTime,mg);if(s.hat==2&&i%4==2)N(.05,.1,3000,next-a.currentTime,mg)}step++;next+=sp}};
  tick();const iv=setInterval(tick,90);return{stop(){alive=false;clearInterval(iv)}}}
 const api={
  unlock(){ctx()},
  get muted(){return muted},
  toggle(){muted=!muted;try{localStorage.setItem('vvmute',muted?'1':'0')}catch(e){}if(ctx()){mg.gain.value=muted?0:vol.m*.22;sg.gain.value=muted?0:vol.s*.5}if(!muted&&api.cur)api.music(api.cur,true);return muted},
  music(name,force){if(name===api.cur&&!force&&mus)return;api.cur=name;if(mus){mus.stop();mus=null}if(!name||muted)return;
   if(name=='menang'){[72,76,79,84,79,84,88].forEach((m,i)=>T(nf(m),.28,'square',.45,null,i*.14,mg));return}
   if(!ctx())return;mus=runSong(name)},
  click(){T(660,.06,'square',.3,880)},move(){T(520,.045,'square',.25)},select(){T(520,.05,'square',.3);T(780,.09,'square',.3,null,.05)},back(){T(520,.07,'square',.25,300)},
  blip(){T(380+Math.random()*60,.03,'square',.12)},
  hop(){T(300,.09,'sine',.3,560)},
  carrot(){if(!playW('eat',.5)){T(660,.08,'square',.3);T(990,.14,'square',.3,null,.07)}},
  coin(){T(988,.06,'square',.28);T(1319,.16,'square',.28,null,.06)},
  heal(){[523,659,784,1047].forEach((f,i)=>T(f,.12,'triangle',.4,null,i*.07))},
  swing(){N(.12,.35,1500);T(500,.12,'sawtooth',.18,150)},hit(){N(.09,.4,500);T(180,.1,'square',.3,70)},
  gate(){[392,523,659,784,1047].forEach((f,i)=>T(f,.2,'triangle',.4,null,i*.09))},
  alert(){if(!playW('alert',.6)){T(880,.1,'square',.3);T(660,.14,'square',.3,null,.1)}},  hurt(){N(.18,.5,300);T(220,.25,'sawtooth',.35,60)},
  start(){[392,392,392,523,659,784].forEach((f,i)=>T(f,.12,'square',.35,null,i*.07));N(.4,.2,2000,.1)},
  crit(){N(.1,.45,900);T(880,.08,'square',.35);T(1175,.1,'square',.35,null,.07);T(1760,.22,'square',.3,null,.14)},
  miss(){T(200,.22,'sawtooth',.35,90);T(150,.25,'square',.3,70,.1)},
  enemyAtk(){N(.2,.4,400);T(140,.25,'sawtooth',.3,60)},
  faint(){T(600,.7,'square',.35,60)},win(){[523,523,523,659,587,659,784].forEach((f,i)=>T(f,i==6?.5:.13,'square',.4,null,i*.12))},
  lose(){[392,370,349,330].forEach((f,i)=>T(f,.3,'triangle',.45,null,i*.22))},
  low(){T(880,.08,'square',.25);T(880,.08,'square',.25,null,.16)},
  coinCount(){T(1568,.04,'square',.2)}};
 return api})();
// tombol Suara di header + buka kunci audio pada interaksi pertama
(()=>{const mk=()=>{const h=document.querySelector('header');if(!h||document.getElementById('snd'))return;const b=document.createElement('button');b.id='snd';b.className='g';b.style.cssText='margin-left:6px';const up=()=>{b.textContent=SFX.muted?'Suara: mati':'Suara: nyala'};up();b.onclick=()=>{SFX.unlock();SFX.toggle();up()};h.appendChild(b)};
 document.addEventListener('DOMContentLoaded',mk);if(document.readyState!='loading')mk();
 const first=()=>{SFX.unlock();if(!SFX.cur&&!window.BTL)SFX.music('dunia');removeEventListener('pointerdown',first,true);removeEventListener('keydown',first,true)};
 addEventListener('pointerdown',first,true);addEventListener('keydown',first,true);
 addEventListener('click',e=>{if(e.target.closest('button')&&e.target.id!='snd'&&!e.target.closest('#btl'))SFX.click()},true)})();
