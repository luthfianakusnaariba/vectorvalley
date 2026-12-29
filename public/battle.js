/* Layar battle bergaya RPG giliran (panel sendiri). Desain dan sprite orisinal Vector Valley.
   Serang = jawab soal aljabar linear. Benar = musuh terkena. Salah = Kelly terkena.
   Memakai: S, P, C, AT, RB, story, chips, save, toast, R, TS, dirRow dari game.js. */
// Battle hanya melawan penjaga: Kapten Rubah (B1) dan Guardian Eigen (B2). NPC ramah tidak bisa ditantang.
const BS={ // sprite musuh: [kunci C, lebar, tinggi, skala, jenis]
 fox:['cat',48,48,3.4,'dir'],og:['og',32,36,4.4,'anim'],chick:['chick',16,16,8,'bob'],cow:['cow',32,32,4.2,'bob'],
 cat:['cat',48,48,3.2,'dir'],sheep:['sheep',48,48,3.2,'dir'],goat:['goat',48,48,3.2,'dir']};
const BTLCSS=`#btl{position:absolute;inset:0;z-index:4;container-type:size;font-family:'Pixelify Sans',system-ui,sans-serif;color:#2a2a2a;overflow:hidden}
#btl[hidden]{display:none}
#btl canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
#btm{position:absolute;left:0;right:0;bottom:0;height:28%;display:flex;gap:1.2cqw;padding:1.2cqw;background:linear-gradient(#6b5642,#4f3d2d);border-top:.6cqw solid #2e2218;box-shadow:0 -1cqw 2cqw rgba(0,0,0,.25);transform:translateY(0);transition:transform .45s cubic-bezier(.2,.9,.3,1.2)}
#btl.pre #btm{transform:translateY(110%)}
#btx{flex:1.25;background:linear-gradient(#fffdf4,#f3eed9);border:.6cqw solid #2e2218;border-radius:1.4cqw;padding:1.3cqw 2cqw;font-size:2.55cqw;line-height:1.3;overflow:hidden;position:relative;cursor:pointer;box-shadow:inset 0 0 0 .35cqw #d9c9a0}
#btx.adv::after{content:'▼';position:absolute;right:1.6cqw;bottom:.6cqw;font-size:2.2cqw;color:#d9591a;animation:btb .5s infinite alternate}
@keyframes btb{to{transform:translateY(.7cqw)}}
#bto{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:1cqw}
#bto button{position:relative;display:flex;align-items:center;justify-content:center;gap:.8cqw;font:700 2.9cqw 'Pixelify Sans',system-ui,sans-serif;letter-spacing:.1cqw;border:.5cqw solid #2e2218;border-radius:1.5cqw;color:#fff;text-shadow:.2cqw .2cqw 0 rgba(0,0,0,.35);cursor:pointer;box-shadow:0 .6cqw 0 rgba(0,0,0,.35),inset 0 .5cqw 0 rgba(255,255,255,.35);transition:transform .08s;animation:btpop .35s backwards}
#bto button:nth-child(2){animation-delay:.04s}#bto button:nth-child(3){animation-delay:.08s}#bto button:nth-child(4){animation-delay:.12s}
@keyframes btpop{from{transform:scale(.4);opacity:0}}
#bto button svg{width:3.6cqw;height:3.6cqw;flex:none;filter:drop-shadow(.2cqw .2cqw 0 rgba(0,0,0,.35))}
#bto button:hover{transform:translateY(-.2cqw)}
#bto button:active{transform:translateY(.4cqw);box-shadow:inset 0 .5cqw 0 rgba(255,255,255,.2)}
#bto button.on{outline:.55cqw solid #fff;outline-offset:-1.2cqw;animation:btsel .5s infinite alternate}
#bto button.on::before{content:'▶';position:absolute;left:.9cqw;font-size:2cqw;color:#fff;animation:btarr .45s infinite alternate}
@keyframes btsel{to{filter:brightness(1.18)}}@keyframes btarr{to{transform:translateX(.6cqw)}}
#bto .a{background:linear-gradient(#f0808b,#d0586a)}#bto .b{background:linear-gradient(#f3ad4a,#d98a22)}#bto .c{background:linear-gradient(#72c456,#4a9a35)}#bto .d{background:linear-gradient(#5b9ad8,#3a74b4)}#bto .e{background:linear-gradient(#a98862,#85643f);font-size:2.5cqw}
#btq{position:absolute;left:3cqw;right:3cqw;top:4cqw;bottom:3cqw;background:linear-gradient(#fffdf4,#f6f0dc);border:.7cqw solid #2e2218;border-radius:1.8cqw;padding:1.8cqw 2.6cqw;overflow:auto;font-size:2.45cqw;line-height:1.4;box-shadow:0 1cqw 0 rgba(0,0,0,.28),inset 0 0 0 .4cqw #d9c9a0;animation:btup .3s cubic-bezier(.2,.9,.3,1.1)}
@keyframes btup{from{transform:translateY(14%) scale(.96);opacity:0}}
#btq[hidden]{display:none}#btq.sh{animation:btsh .35s}@keyframes btsh{25%{transform:translateX(-1.4cqw)}75%{transform:translateX(1.4cqw)}}
#btq h3{margin:0 0 .8cqw;font-size:2.9cqw;color:#d9591a;display:flex;align-items:center;gap:1cqw}
#btq .pp{display:inline-flex;gap:.5cqw;margin-left:auto}#btq .pp i{width:1.6cqw;height:1.6cqw;border:.3cqw solid #2e2218;background:#fff;transform:rotate(45deg)}#btq .pp i.d{background:#e0a030}#btq .pp i.c{background:#d9591a}
#btq .an{width:14cqw;font:inherit;padding:.6cqw 1cqw;border:.4cqw solid #8a5a2b;border-radius:1cqw;margin:.4cqw .6cqw .4cqw 0;background:#fffaf0}
#btq .an:focus{outline:.4cqw solid #f3ad4a;outline-offset:.1cqw}
#btq .sub{margin:.6cqw 0;padding:.6cqw 1cqw;background:#f1ecdc;border-radius:1cqw}
#btq .bb{margin-top:1.2cqw;display:flex;gap:1.2cqw;align-items:center;flex-wrap:wrap}
#btq button{font:700 2.6cqw 'Pixelify Sans',system-ui,sans-serif;padding:.8cqw 2.4cqw;border:.4cqw solid #2e2218;border-radius:1.2cqw;background:linear-gradient(#72c456,#4a9a35);color:#fff;cursor:pointer;box-shadow:0 .5cqw 0 rgba(0,0,0,.3);text-shadow:.15cqw .15cqw 0 rgba(0,0,0,.3)}
#btq button:active{transform:translateY(.4cqw);box-shadow:none}
#btq button.g{background:linear-gradient(#ddcfae,#c2b08a);color:#3b2f24;text-shadow:none}#btq #bfb{color:#b3261e;font-weight:700}`;
(()=>{const st=document.createElement('style');st.textContent=BTLCSS;document.head.appendChild(st);
 const d=document.createElement('div');d.id='btl';d.hidden=true;d.innerHTML='<canvas id="btc" width="800" height="480"></canvas><div id="btq" hidden></div><div id="btm"><div id="btx"></div><div id="bto"></div></div>';
 document.querySelector('.stage').appendChild(d)})();

let BT=null; window.BTL=false;
const bsleep=ms=>new Promise(r=>setTimeout(r,ms));
const BHP=3,POT=6;
const ICON={f:'<svg viewBox="0 0 24 24"><path d="M4 20l3-1 11-11-2-2L5 17l-1 3z" fill="#fff"/><path d="M16 6l2 2 3-3-2-2z" fill="#ffd24a"/></svg>',
 b:'<svg viewBox="0 0 24 24"><path d="M7 8c0-3 2-5 5-5s5 2 5 5v1H7V8z" fill="#fff"/><rect x="5" y="9" width="14" height="12" rx="3" fill="#fff"/><rect x="9" y="13" width="6" height="4" rx="1" fill="#d98a22"/></svg>',
 n:'<svg viewBox="0 0 24 24"><path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1V5z" fill="#fff"/><path d="M12 6v14" stroke="#4a9a35" stroke-width="1.5"/></svg>',
 r:'<svg viewBox="0 0 24 24"><path d="M3 11h10M2 15h8M5 7h9" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M14 5l7 7-7 7v-4h-2V9h2z" fill="#fff"/></svg>'};
const THEME={day:{s0:'#8fd3f4',s1:'#e8f7cc',g:'#86c957',h1:'#a9dc7f',h2:'#7fc15a',p:'#9fdc62',sun:'#fff4a8'},
 dusk:{s0:'#f08a5d',s1:'#ffd29a',g:'#6f9a46',h1:'#8a7f4a',h2:'#5f7f3a',p:'#8dba55',sun:'#ffe9b0'},
 storm:{s0:'#2b1f4a',s1:'#6a4c93',g:'#3e5a3a',h1:'#46385f',h2:'#2f3f35',p:'#5d8a4e',sun:'#c9b3ff'}};
const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
function star4(g,x,y,r,col){g.fillStyle=col;g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*.3:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill()}
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function btxt(g,t,x,y,size,col,al,st){g.font=`bold ${size}px "Pixelify Sans",sans-serif`;g.textAlign=al||'left';if(st){g.lineWidth=5;g.strokeStyle=st;g.strokeText(t,x,y)}g.fillStyle=col;g.fillText(t,x,y)}

function bdraw(){if(!BT)return;const c=$('btc'),g=c.getContext('2d');g.imageSmoothingEnabled=false;const t=BT.t++,th=THEME[BT.theme];
 const ish=BT.shake>0?(Math.random()-.5)*BT.shake:0,jsh=BT.shake>0?(Math.random()-.5)*BT.shake*.6:0;BT.shake=Math.max(0,BT.shake-.7);
 g.save();g.clearRect(0,0,800,480);
 // langit
 const sky=g.createLinearGradient(0,0,0,230);sky.addColorStop(0,th.s0);sky.addColorStop(1,th.s1);g.fillStyle=sky;g.fillRect(0,0,800,480);
 g.fillStyle=th.sun;g.globalAlpha=.9;g.beginPath();g.arc(120,90,34,0,7);g.fill();g.globalAlpha=.25;g.beginPath();g.arc(120,90,52+Math.sin(t/30)*3,0,7);g.fill();g.globalAlpha=1;
 for(let i=0;i<4;i++){const x=((i*260+t*(.12+i*.05))%1100)-150;g.fillStyle=BT.theme=='storm'?'rgba(70,55,100,.9)':'rgba(255,255,255,.88)';[[0,0,58,17],[38,-9,44,15],[-38,5,38,12]].forEach(o=>{g.beginPath();g.ellipse(x+o[0],56+i*30+o[1],o[2],o[3],0,0,7);g.fill()})}
 if(BT.theme=='storm'&&BT.lt>0){g.fillStyle=`rgba(255,255,255,${BT.lt/10*.6})`;g.fillRect(0,0,800,480);BT.lt--}
 if(BT.theme=='storm'&&Math.random()<.004){BT.lt=10;BT.shake=Math.max(BT.shake,3)}
 // bukit berlapis
 const hill=(base,amp,fr,col,sp)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,240);for(let x=0;x<=800;x+=20)g.lineTo(x,base-Math.sin((x+t*sp)/fr)*amp);g.lineTo(800,240);g.fill()};
 hill(205,16,70,th.h1,.0);hill(222,12,48,th.h2,.0);
 g.fillStyle=th.g;g.fillRect(0,222,800,258);
 for(let i=0;i<16;i++){g.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.06)';g.beginPath();g.moveTo(i*80-150,480);g.lineTo(i*80-80,222);g.lineTo(i*80-35,222);g.lineTo(i*80-25,480);g.fill()}
 // pijakan
 const plat=(x,y,rx,ry)=>{g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(x,y+14,rx+4,ry,0,0,7);g.fill();g.fillStyle='#5a8f38';g.beginPath();g.ellipse(x,y+7,rx,ry,0,0,7);g.fill();g.fillStyle=th.p;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.15)';g.lineWidth=3;g.stroke();
  g.strokeStyle='#5a8f38';g.lineWidth=3;for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.3,gx=x+Math.cos(a)*rx*.86,gy=y+Math.sin(a)*ry*.86,sw=Math.sin(t/16+i)*2;g.beginPath();g.moveTo(gx,gy);g.lineTo(gx+sw,gy-9);g.stroke()}};
 plat(590,205,160,34);plat(205,315,170,38);
 // partikel latar (serbuk sari / bara / hujan)
 BT.amb.forEach(p=>{p.y+=p.vy;p.x+=p.vx+Math.sin(t/30+p.o)*.3;if(p.y<-10||p.y>490){p.y=p.vy<0?490:-10;p.x=Math.random()*800}g.globalAlpha=p.a;g.fillStyle=p.c;if(BT.theme=='storm'){g.fillRect(p.x,p.y,2,12)}else g.fillRect(p.x,p.y,p.s,p.s);g.globalAlpha=1});
 // masuk
 const it=Math.min(1,t/55),ein=ease((t-8)/38),kin=ease((t-14)/38);
 g.translate(ish,jsh);
 // musuh
 const E=BT.en,sp=BS[E.spr],k=C[sp[0]],w=sp[1],h=sp[2],sc=sp[3];let ex=590+(1-ein)*420,ey=203+Math.sin(t/20)*3,al=1,sq=1;
 if(BT.eFlash>0){BT.eFlash--;ex+=(BT.eFlash%4<2?-7:7)}
 if(BT.eDown){BT.eDownT=Math.min(1,(BT.eDownT||0)+.025);ey+=BT.eDownT*70;al=1-BT.eDownT;sq=1-BT.eDownT*.5}
 if(BT.eAtk>0){const q=Math.sin(BT.eAtk/22*Math.PI);BT.eAtk--;ex-=q*300;ey+=q*115;sq=1+q*.12}
 g.save();g.globalAlpha=al;g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(ex,205+10,w*sc*.32,9,0,0,7);g.fill();
 g.translate(ex,ey+8);g.scale(1,sq);
 const sx_=-w*sc/2,sy_=-h*sc;
 if(sp[4]=='dir')g.drawImage(AT,k[0]+48,k[1],w,h,sx_,sy_,w*sc,h*sc);else if(sp[4]=='anim')g.drawImage(AT,k[0]+((t/12|0)%4)*32,k[1],w,h,sx_,sy_,w*sc,h*sc);else g.drawImage(AT,k[0]+((t/22|0)%2)*w,k[1],w,h,sx_,sy_,w*sc,h*sc);
 if(BT.eFlash>0&&BT.eFlash%6<3){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,255,255,.85)';g.fillRect(sx_,sy_,w*sc,h*sc)}
 g.restore();
 // Kelly
 let kx=205-(1-kin)*380,ky=312;
 if(BT.pAtk>0){const q=Math.sin(BT.pAtk/24*Math.PI);BT.pAtk--;kx+=q*225;ky-=q*125}
 if(BT.pFlash>0){BT.pFlash--;kx+=(BT.pFlash%4<2?-8:8)}
 const im=RB.ui,kb=Math.sin(t/18)*2.2;g.save();if(BT.pFlash>0&&BT.pFlash%6<3)g.globalAlpha=.4;if(BT.lostT)g.globalAlpha=1-BT.lostT*.7;
 g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(205,316,52,11,0,0,7);g.fill();
 g.drawImage(im,kx-im.width*1.9,ky-im.height*3.8+kb+4+(BT.lostT||0)*30,im.width*3.8,im.height*3.8);g.restore();
 // efek tebasan pada musuh
 if(BT.sl){const q=BT.sl;q.t++;const n=3;for(let i=0;i<n;i++){const p0=(q.t-i*3)/9;if(p0<=0||p0>1.4)continue;const pr=Math.min(1,p0),ox=q.x-70+i*26,oy=q.y-80;g.strokeStyle=`rgba(255,${240-i*40},${180-i*50},${1.4-p0})`;g.lineWidth=9-i*2;g.lineCap='round';g.beginPath();g.moveTo(ox,oy);g.lineTo(ox+90*pr,oy+130*pr);g.stroke()}if(q.t>22)BT.sl=null}
 if(BT.cl){const q=BT.cl;q.t++;for(let i=0;i<3;i++){const p0=(q.t-i*2)/8;if(p0<=0||p0>1.3)continue;g.strokeStyle=`rgba(255,70,70,${1.3-p0})`;g.lineWidth=8;g.lineCap='round';g.beginPath();g.moveTo(q.x+60-i*30,q.y-70);g.lineTo(q.x-10-i*30,q.y-70+Math.min(1,p0)*120);g.stroke()}if(q.t>20)BT.cl=null}
 g.translate(-ish,-jsh);
 // percikan dan bintang
 BT.fx=BT.fx.filter(p=>p.l-->0);BT.fx.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.16;g.globalAlpha=Math.max(0,Math.min(1,p.l/16));if(p.st)star4(g,p.x,p.y,p.r||9,p.c);else{g.fillStyle=p.c;g.fillRect(p.x,p.y,p.r||6,p.r||6)}g.globalAlpha=1});
 // angka melayang
 BT.tx=BT.tx.filter(p=>p.l-->0);BT.tx.forEach(p=>{p.y-=1.1;g.globalAlpha=Math.min(1,p.l/14);btxt(g,p.s,p.x,p.y,p.z||34,p.c,'center','#2a2a2a');g.globalAlpha=1});
 // panel
 const bar=(x,y,w_,v,mx,seg)=>{rrect(g,x,y,w_,16,6);g.fillStyle='#2e2218';g.fill();rrect(g,x+2,y+2,w_-4,12,4);g.fillStyle='#e8e4d0';g.fill();const p=Math.max(0,v/mx),col=p>.5?['#7be25b','#3fb13a']:p>.25?['#ffe060','#e0a820']:['#ff7a6a','#d83a3a'];
  if(p>0){const gr=g.createLinearGradient(0,y,0,y+16);gr.addColorStop(0,col[0]);gr.addColorStop(1,col[1]);g.fillStyle=gr;rrect(g,x+2,y+2,Math.max(6,(w_-4)*p),12,4);g.fill()}
  if(seg>1){g.fillStyle='rgba(46,34,24,.7)';for(let i=1;i<seg;i++)g.fillRect(x+(w_*i/seg)-1,y+2,2,12)}};
 BT.dE+=(BT.eHP-BT.dE)*.09;BT.dP+=(BT.hp-BT.dP)*.1;
 const pan=(x,y,w_,h_,col)=>{g.save();g.translate(x,y);g.fillStyle='rgba(0,0,0,.25)';rrect(g,4,6,w_,h_,14);g.fill();g.fillStyle='#2e2218';rrect(g,0,0,w_,h_,14);g.fill();const gr=g.createLinearGradient(0,0,0,h_);gr.addColorStop(0,'#fffdf2');gr.addColorStop(1,'#efe8cf');g.fillStyle=gr;rrect(g,4,4,w_-8,h_-8,11);g.fill();g.fillStyle=col;g.fillRect(4,h_-12,w_-8,5);g.restore()};
 const pe=ease((t-4)/20),pk=ease((t-10)/20);
 g.save();g.translate(-(1-pe)*400,0);pan(14,22,340,88,'#d9591a');btxt(g,E.nm,34,56,25,'#2a2a2a');btxt(g,'Lv'+E.lv,334,56,22,'#2a2a2a','right');
 if(E.boss){g.fillStyle='#e0a030';rrect(g,34,64,52,18,5);g.fill();btxt(g,'BOSS',60,78,13,'#fff','center')}
 btxt(g,'HP',E.boss?96:34,82,16,'#d9591a');bar(E.boss?124:62,68,E.boss?150:190,BT.dE,BT.eMax,BT.eMax);
 btxt(g,'Fase',E.boss?284:258,82,12,'#7a6a4a','left');for(let i=0;i<BT.eMax;i++){g.save();g.translate((E.boss?284:258)+44+i*16,77);g.rotate(Math.PI/4);g.fillStyle=i<BT.eMax-BT.eHP?'#d9591a':'#fff';g.strokeStyle='#2e2218';g.lineWidth=2;g.fillRect(-5,-5,10,10);g.strokeRect(-5,-5,10,10);g.restore()}
 g.restore();
 g.save();g.translate((1-pk)*420,-10);pan(430,236,350,94,'#4a9a35');btxt(g,'Kelly',452,271,25,'#2a2a2a');btxt(g,'Lv'+BT.plv,758,271,22,'#2a2a2a','right');
 for(let i=0;i<BHP;i++){const hx=452+i*22,hy=296,on=i<BT.hp;g.fillStyle=on?'#e8445a':'#cfc7b0';g.beginPath();g.moveTo(hx+9,hy+15);g.bezierCurveTo(hx-8,hy+4,hx+2,hy-6,hx+9,hy+2);g.bezierCurveTo(hx+16,hy-6,hx+26,hy+4,hx+9,hy+15);g.fill();g.strokeStyle='#2e2218';g.lineWidth=2;g.stroke()}
 btxt(g,'HP',530,309,16,'#d9591a');bar(556,296,190,BT.dP,BHP,BHP);g.restore();
 // banner VS
 if(t<70){const q=t<14?ease(t/14):t>56?1-ease((t-56)/14):1;g.save();g.globalAlpha=q;g.fillStyle='rgba(20,14,30,.82)';g.fillRect(0,168,800,96);g.fillStyle=BT.en.boss?'#e0a030':'#4a9a35';g.fillRect(0,164,800,5);g.fillRect(0,263,800,5);
  btxt(g,E.nm,355-(1-q)*300,232,44,'#fff','right','#000');btxt(g,'VS',400,236,38,'#ffd24a','center','#000');btxt(g,'Kelly',445+(1-q)*300,232,44,'#fff','left','#000');g.restore()}
 // HP rendah
 if(BT.hp==1&&BT.ready){BT.lowT=(BT.lowT||0)+1;if(BT.lowT%100==1)SFX.low();g.strokeStyle=`rgba(255,40,40,${.25+Math.sin(t/8)*.2})`;g.lineWidth=14;g.strokeRect(0,0,800,480)}
 // vinyet
 const vg=g.createRadialGradient(400,240,260,400,240,520);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=vg;g.fillRect(0,0,800,480);
 // kilatan
 if(BT.flash>0){g.fillStyle=BT.fc;g.globalAlpha=BT.flash/14;g.fillRect(0,0,800,480);g.globalAlpha=1;BT.flash--}
 // wipe masuk (garis diagonal)
 if(t<30){g.fillStyle='#14101e';const p0=t/30;for(let i=0;i<14;i++){const sh=Math.min(1,Math.max(0,1-p0*1.5+i*.03))*70;if(sh>0){g.beginPath();g.moveTo(i*60,0);g.lineTo(i*60+sh,0);g.lineTo(i*60+sh-120,480);g.lineTo(i*60-120,480);g.fill()}}}
 // banner menang / kalah
 if(BT.ban){const q=BT.ban;q.t++;const a=ease(q.t/18);g.save();g.fillStyle=q.bg;g.globalAlpha=.85*a;g.fillRect(0,150,800,130);g.globalAlpha=1;g.translate(400,222);g.scale(.6+.4*a,.6+.4*a);g.globalAlpha=a;btxt(g,q.s,0,0,64,q.c,'center','#2a2a2a');if(q.sub)btxt(g,q.sub,0,44,24,'#fff','center','#2a2a2a');g.restore();
  if(q.conf)BT.conf.forEach(p=>{p.y+=p.vy;p.x+=Math.sin(p.y/20+p.o)*1.2;p.r+=.1;if(p.y>500){p.y=-10;p.x=Math.random()*800}g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-4,-2,8,5);g.restore()})}
 g.restore();if(BT.on)requestAnimationFrame(bdraw)}
function bburst(x,y,col,n,st){for(let i=0;i<n;i++)BT.fx.push({x,y,vx:(Math.random()-.5)*8,vy:-Math.random()*6-1,c:Array.isArray(col)?col[i%col.length]:col,l:20+Math.random()*14,st:st&&i%2==0,r:st&&i%2==0?7+Math.random()*7:5})}
function bfloat(s,x,y,c,z){BT.tx.push({s,x,y,c,z,l:55})}

function btext(t,wait){return new Promise(res=>{const el=$('btx');el.classList.remove('adv');el.textContent='';let i=0,done=false;
 const fin=()=>{if(done)return;done=true;clearInterval(iv);el.textContent=t;if(wait===false){setTimeout(res,800);return}el.classList.add('adv');BT.adv=()=>{BT.adv=null;el.classList.remove('adv');SFX.move();res()}};
 const iv=setInterval(()=>{i++;el.textContent=t.slice(0,i);if(i%2==0&&t[i-1]!=' ')SFX.blip();if(i>=t.length)fin()},22);
 BT.skip=()=>{if(!done){fin();return true}return false}})}
const bsay=(t,w)=>btext(t,w);
function bmenu(items,msg){return new Promise(res=>{const o=$('bto');$('btx').classList.remove('adv');if(msg)$('btx').textContent=msg;
 o.innerHTML=items.map((m,i)=>`<button class="${m[2]}" data-i="${i}">${ICON[m[1]]||''}${m[0]}</button>`).join('');let sel=0;const bs=[...o.children];
 const mark=()=>bs.forEach((b,i)=>b.classList.toggle('on',i==sel));mark();
 const pick=i=>{BT.nav=null;SFX.select();o.innerHTML='';res(items[i][1])};
 o.onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.i)};
 o.onmouseover=e=>{const b=e.target.closest('button');if(b&&sel!=+b.dataset.i){sel=+b.dataset.i;mark();SFX.move()}};
 BT.nav=k=>{const n=bs.length,o0=sel;if(k=='arrowright')sel=(sel+1)%n;else if(k=='arrowleft')sel=(sel+n-1)%n;else if(k=='arrowdown')sel=(sel+2)%n;else if(k=='arrowup')sel=(sel+n-2)%n;else if(k=='enter'||k==' '||k=='e'||k=='j')return pick(sel);if(sel!=o0)SFX.move();mark()}})}
function bask(p,title,ti,tot){return new Promise(res=>{const q=$('btq'),n=p.n||p.a.length;q.hidden=false;q.classList.remove('sh');
 const pips=Array.from({length:tot},(_,i)=>`<i class="${i<ti-1?'d':i==ti-1?'c':''}"></i>`).join('');
 q.innerHTML=`<h3>${title}<span class="pp">${pips}</span></h3><div>${p.q}</div><div class="bb">${Array.from({length:n},(_,i)=>`<input class="an" type="number" step="any" placeholder="jawaban ${i+1}">`).join('')}</div><div class="bb"><button id="bok">Serang!</button><button class="g" id="bbk">Kembali</button><span id="bfb"></span></div>`;
 const first=q.querySelector('.an');setTimeout(()=>first&&first.focus(),60);
 const go=()=>{const v=[...q.querySelectorAll('.an')].map(e=>parseFloat(e.value));if(v.some(isNaN)){$('bfb').textContent='Isi semua kolom jawaban dulu.';q.classList.remove('sh');void q.offsetWidth;q.classList.add('sh');SFX.back();return}
  S.att++;const good=p.chk?p.chk(v):v.every((x,i)=>Math.abs(x-p.a[i])<=.02);q.hidden=true;res(good)};
 $('bok').onclick=go;$('bbk').onclick=()=>{q.hidden=true;SFX.back();res(null)};q.querySelectorAll('.an').forEach(e=>e.onkeydown=ev=>{if(ev.key=='Enter')go()})})}
function bnote(p){return new Promise(res=>{const q=$('btq');q.hidden=false;q.innerHTML=`<h3>Catatan Sang Arsitek</h3><div>${p.h||'Tidak ada catatan untuk soal ini.'}</div><div class="bb"><button id="bnk">Kembali</button></div>`;$('bnk').onclick=()=>{q.hidden=true;SFX.back();res()}})}

async function battle(cfg){
 if(BT)return;paused=true;for(const k in K)K[k]=0;
 const ph=cfg.phases,steps=ph.filter(p=>p.g).length,theme=cfg.theme||'day';
 const amb=Array.from({length:theme=='storm'?60:22},()=>({x:Math.random()*800,y:Math.random()*480,vx:theme=='storm'?-1.5:(Math.random()-.5)*.4,vy:theme=='storm'?7+Math.random()*4:-(.2+Math.random()*.4),s:2+Math.random()*3,o:Math.random()*6,a:theme=='storm'?.35:.5+Math.random()*.4,c:theme=='dusk'?'#ffb35a':theme=='storm'?'#cdd6ff':'#fffbb0'}));
 BT={t:0,on:true,fx:[],tx:[],amb,conf:[],shake:0,flash:0,fc:'#fff',eFlash:0,pFlash:0,eAtk:0,pAtk:0,hp:BHP,dP:BHP,eMax:steps,eHP:steps,dE:steps,plv:cfg.plv||Math.max(5,cfg.lv-2),theme,lt:0,
  en:{nm:cfg.nm,lv:cfg.lv,spr:cfg.spr,boss:cfg.boss}};window.BTL=true;
 const L=$('btl');L.hidden=false;L.classList.add('pre');$('btq').hidden=true;$('bto').innerHTML='';$('btx').textContent='';
 SFX.music(null);SFX.start();bdraw();
 await bsleep(900);SFX.music(cfg.boss?(cfg.key=='B2'?'bos2':'bos'):'battle');L.classList.remove('pre');BT.ready=true;
 let won=false,fled=false,lost=false;
 await bsay(cfg.boss?`${cfg.nm} menghadang!`:`${cfg.nm} menantang latihan!`,true);
 for(const p of ph){if(won||fled||lost)break;
  if(p.s)for(const l of p.s)await bsay(`${l[0]}: ${l[1]}`,true);
  if(!p.g)continue;
  let cur=p.g();const ti=ph.filter(x=>x.g).indexOf(p)+1;
  while(true){
   const a=await bmenu([['SERANG','f','a'],['TAS','b','b'],['CATATAN','n','c'],['KABUR','r','d']],'Apa yang akan Kelly lakukan?');
   if(a=='f'){const ok=await bask(cur,`${cur.t.replace(/^Fase \d+: /,'')}`,ti,steps);
    if(ok===null)continue;
    if(ok){BT.pAtk=24;await bsleep(300);SFX.swing();BT.sl={t:0,x:590,y:190};await bsleep(160);SFX.crit();BT.eFlash=24;BT.flash=9;BT.fc='#fff';BT.shake=14;bburst(590,160,['#ffd24a','#fff','#ff9f43'],26,true);bfloat('KRITIS!',590,120,'#ffd24a',36);BT.eHP--;
     await bsay('Serangan kritis! Jawaban Kelly tepat sasaran.',false);
     if(BT.eHP<=0){SFX.faint();BT.eDown=1;await bsleep(1000);won=true}break}
    else{S.wrong++;chips();save();SFX.miss();BT.eAtk=22;await bsleep(330);SFX.enemyAtk();BT.cl={t:0,x:205,y:290};BT.pFlash=26;BT.flash=10;BT.fc='#e04040';BT.shake=16;bburst(205,250,['#ff6a6a','#ffd0d0'],18,true);BT.hp--;bfloat('−1 HP',205,200,'#ff5a5a',34);
     const mv=cfg.mv[R(0,cfg.mv.length-1)];await bsay(`Jawaban meleset! ${cfg.nm} ${mv}. (−1 HP)`,false);
     if(BT.hp<=0){lost=true;break}
     cur=p.g();await bsay('Soal baru muncul. Coba hitung lebih teliti.',false)}}
   else if(a=='b'){const it=await bmenu([[`Jus Wortel · ${POT}`,'b','e'],['Kembali','r','e']],`Koin: ${S.coin}. Jus Wortel memulihkan 1 HP.`);
    if(it=='b'){if(BT.hp>=BHP)await bsay('HP Kelly sudah penuh.',false);else if(S.coin<POT)await bsay('Koinmu belum cukup.',false);else{S.coin-=POT;BT.hp++;save();chips();SFX.heal();bburst(205,240,['#8fe08f','#fff'],22,true);BT.flash=8;BT.fc='#bfffbf';bfloat('+1 HP',205,200,'#7be25b',34);await bsay('Kelly meminum Jus Wortel. HP pulih 1.',false)}}}
   else if(a=='n'){await bnote(cur)}
   else if(a=='r'){if(cfg.boss){SFX.miss();await bsay('Tidak bisa kabur dari pertarungan ini!',false)}else{fled=true;await bsay('Kelly mundur dari latihan.',false);break}}
  }}
 if(won){SFX.music(null);SFX.win();BT.ban={t:0,s:'MENANG!',c:'#ffd24a',bg:'#2a1a4a',sub:cfg.nm+' kalah',conf:1};for(let i=0;i<70;i++)BT.conf.push({x:Math.random()*800,y:Math.random()*-480,vy:2+Math.random()*3,o:Math.random()*6,r:0,c:['#ffd24a','#fff','#ff7a8a','#7ad0ff','#9ae06a'][i%5]});
  await bsay(`${cfg.nm} kalah!`,true);BT.ban=null;BT.conf=[];
  if(cfg.win)for(const l of cfg.win)await bsay(`${l[0]}: ${l[1]}`,true);
  if(cfg.key){S.sol[cfg.key]=1}
  if(cfg.rw&&!S.sol['N'+cfg.nm]){S.sol['N'+cfg.nm]=1;const from=S.coin;S.coin+=cfg.rw;for(let i=0;i<cfg.rw;i+=2){SFX.coinCount();$('btx').textContent=`Kelly mendapat koin! ${from+Math.min(cfg.rw,i+1)}`;await bsleep(60)}$('btx').textContent=`Kelly mendapat ${cfg.rw} koin!`;await bsleep(900)}save();chips()}
 else if(lost){SFX.music(null);SFX.lose();BT.ban={t:0,s:'KELLY MUNDUR',c:'#cfd3dc',bg:'#1a1a22'};const lt=setInterval(()=>{if(BT)BT.lostT=Math.min(1,(BT.lostT||0)+.03)},30);
  await bsay('Kelly terdesak dan mundur. Coba lagi setelah belajar dari Catatan.',true);clearInterval(lt)}
 else SFX.back();
 const L2=$('btl');L2.style.transition='opacity .4s';L2.style.opacity=0;await bsleep(400);
 BT.on=false;window.BTL=false;L2.hidden=true;L2.style.opacity=1;BT=null;paused=false;for(const k in K)K[k]=0;
 SFX.music('dunia',true);
 if(won&&cfg.after)cfg.after()}

addEventListener('keydown',e=>{if(!BT)return;const k=e.key.toLowerCase();e.stopImmediatePropagation();
 if(e.target&&e.target.tagName=='INPUT'){return}
 if(k.startsWith('arrow')||k==' ')e.preventDefault();
 if(BT.nav){BT.nav(k);return}
 if(k=='enter'||k==' '||k=='e'||k=='j'){if(BT.skip&&BT.skip())return;if(BT.adv)BT.adv()}},true);
addEventListener('click',e=>{if(!BT)return;if(e.target.closest('#btx')){if(BT.skip&&BT.skip())return;if(BT.adv)BT.adv()}});
addEventListener('keyup',e=>{if(BT)e.stopImmediatePropagation()},true);

function fight(key,intro_,Q,win,after){if(S.sol[key])return toast('Sudah dikalahkan.');
 const B1=key=='B1';
 story(intro_,()=>battle({key,nm:B1?'Kapten Rubah':'Guardian Eigen',lv:B1?18:30,plv:B1?14:22,spr:B1?'fox':'og',boss:true,theme:B1?'dusk':'storm',mv:B1?['menerkam','mencakar dari bayangan']:['menghantam dengan perisai','melepas gelombang eigen'],phases:Q,win,after}))}
