const FACES_RIGHT=false;
// Sprite kelinci tampak depan (d) dan belakang (u): diam (i), jongkok (c), melayang (a). Dibuat per piksel agar serasi dengan sprite samping.
const RB=(()=>{const BODY='#cecfe0',SH='#b9baca',TAIL='#eceef8',EYE='#000',NOSE='#9a93ad';
 const mk=(back,pose)=>{const c=document.createElement('canvas');c.width=32;c.height=48;const g=c.getContext('2d');
  const el=(x,y,rx,ry,col)=>{g.fillStyle=col;for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++)if(i*i/(rx*rx)+j*j/(ry*ry)<=1.02)g.fillRect(x+i,y+j,1,1)};
  const P={i:{bx:16,by:36,brx:9,bry:10,hy:21,ey:8,eh:9,fy:45,fx:6,fry:2,fw:4},
           c:{bx:16,by:39,brx:11,bry:7,hy:29,ey:17,eh:8,fy:45,fx:8,fry:2,fw:5},
           a:{bx:16,by:32,brx:9,bry:9,hy:17,ey:5,eh:8,fy:43,fx:6,fry:3,fw:4}}[pose];
  // kaki belakang
  el(16-P.fx,P.fy,P.fw,P.fry,SH);el(16+P.fx,P.fy,P.fw,P.fry,SH);
  // badan
  el(P.bx,P.by,P.brx,P.bry,BODY);el(P.bx,P.by+P.bry-2,P.brx-2,2,SH);
  // telinga (dari depan: bagian dalam gelap; dari belakang: sisi luar gelap)
  const lean=pose=='a'?2:0;
  for(const s of[-1,1]){const ex=16+s*5+s*lean;el(ex,P.ey+Math.floor(P.eh/2),3,P.eh,BODY);el(ex-(back?s:0)*1,P.ey+Math.floor(P.eh/2)+1,1,P.eh-3,SH)}
  // kepala
  el(16,P.hy,8,pose=='c'?6:7,BODY);
  if(!back){const e=P.hy-1;g.fillStyle=EYE;g.fillRect(12,e,1,2);g.fillRect(19,e,1,2);g.fillStyle=NOSE;g.fillRect(15,e+4,2,1);g.fillStyle=SH;g.fillRect(14,e+5,4,1);
   if(pose!='a'){el(13,P.by+1,1,3,SH);el(19,P.by+1,1,3,SH)}} // kaki depan
  else{el(16,P.by+P.bry-3,4,3,TAIL);g.fillStyle=SH;g.fillRect(12,P.by+P.bry-1,9,1)} // ekor kapas
  return c};
 const o={};for(const [dir,back] of [['d',0],['u',1]])for(const ps of['i','c','a'])o[dir+ps]=mk(back,ps);return o})();
let fd='s';
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),f2=x=>Math.round(x*100)/100;
/* Matematika vektor dihitung di Rust (game_wasm/src/engine.rs) lewat window.VV; JS hanya membungkus V={x,y}. */
const V=(x,y)=>({x,y}),add=(a,b)=>V(a.x+b.x,a.y+b.y),sub=(a,b)=>V(a.x-b.x,a.y-b.y),mul=(a,s)=>V(a.x*s,a.y*s),
 dot=(a,b)=>VV.vec_dot(a.x,a.y,b.x,b.y),nrm=a=>VV.vec_norm(a.x,a.y),
 unit=a=>{const r=VV.vec_unit(a.x,a.y);return V(r[0],r[1])},
 proj=(u,a)=>{const r=VV.vec_project(u.x,u.y,a.x,a.y);return V(r[0],r[1])},
 slide=(v,n)=>{const r=VV.vec_slide(v.x,v.y,n.x,n.y);return V(r[0],r[1])};
/* ================= DUNIA LUAS: peta, zona, gerbang ================= */
const GW=84,GH=54,VW=800,VH=480;
// r = [x0,y0,x1,y1) dalam tile. th: 0 luar ruangan, 1 dalam ruangan. s = titik muncul.
const ZN=[
 {n:'Kebun Wortel 1',r:[3,3,29,20],th:0,k:1,need:4,sp:.6,rg:110,fov:30,fx:'sun',s:[8,16]},
 {n:'Kebun Wortel 2',r:[29,3,55,20],th:0,k:1,need:5,sp:.8,rg:125,fov:33,fx:'sun',s:[31,16]},
 {n:'Kebun Wortel 3',r:[55,3,81,20],th:0,k:1,need:6,sp:1,rg:140,fov:36,fx:'sun',s:[57,16]},
 {n:'Parit',r:[55,20,81,36],th:0,fx:'ripple',s:[67,22]},
 {n:'Gudang Bawah Tanah',r:[55,36,81,51],th:1,fx:'door',s:[67,38]},
 {n:'Gerbang Menara',r:[29,36,55,51],th:0,fx:'gate',s:[52,45]},
 {n:'Menara L1: Altar',r:[3,36,29,51],th:1,fx:'rise',s:[26,45]},
 {n:'Menara L2: Cermin',r:[3,20,29,36],th:1,fx:'mirror',s:[15,33]},
 {n:'Puncak Menara',r:[29,20,55,36],th:1,fx:'bolt',s:[31,25]}];
const SCN=ZN,LV=ZN;
// gerbang: z = zona asal (syarat GOAL[z]); t = ubin penutup
const GT=[
 {z:0,t:[[28,15],[28,16],[29,15],[29,16]],h:1,nm:'Gerbang timur kebun'},
 {z:1,t:[[54,15],[54,16],[55,15],[55,16]],h:1,nm:'Gerbang kebun ketiga'},
 {z:2,t:[[67,19],[68,19],[67,20],[68,20]],h:1,nm:'Gerbang parit'},
 {z:3,t:[[67,35],[68,35],[67,36],[68,36]],h:0,nm:'Pintu gudang'},
 {z:4,t:[[54,44],[54,45],[55,44],[55,45]],h:1,nm:'Gerbang menara'},
 {z:5,t:[[28,44],[28,45],[29,44],[29,45]],h:1,nm:'Pintu menara'},
 {z:6,t:[[15,35],[16,35],[15,36],[16,36]],h:0,nm:'Tangga lantai 2'},
 {z:7,t:[[28,25],[28,26],[29,25],[29,26]],h:1,nm:'Tangga puncak'}];
const GOPEN=GT.map(()=>false);
// pusat gerbang (piksel) untuk panah misi
GT.forEach(g=>{g.cx=g.t.reduce((a,p)=>a+p[0],0)/4*TS+TS/2;g.cy=g.t.reduce((a,p)=>a+p[1],0)/4*TS+TS/2});
const FMD=[{z:0,a:[21,6],b:[21,14]},{z:1,a:[50,6],b:[50,14]},{z:2,a:[58,7],b:[77,7]},{z:2,a:[76,9],b:[76,15]}];
const PATCH=[[9,11,18,13,0],[33,10,45,13,1],[59,10,70,13,2]];
const CRT=[[9,11],[11,11],[13,11],[15,11],[17,11],[10,13],[12,13],[14,13],[16,13],
 [34,10],[36,10],[38,10],[40,10],[42,10],[44,10],[35,12],[37,12],[39,12],[41,12],[43,12],
 [60,10],[62,10],[64,10],[66,10],[68,10],[70,10],[61,12],[63,12],[65,12],[67,12],[69,12]];
const STX=[['PB1',3,60,24],['PB2',3,74,24],['T03',4,59,40],['PS',4,65,40],['T07',4,71,40],['T10',4,60,47],['T06',4,75,47],['BOSS1',5,41,42],['T09',6,9,41],['T11',6,21,41],['T12',7,22,27],['BOSS2',8,42,27]];
const ST=STX.map(a=>({z:a[1],sc:a[1],x:a[2],y:a[3],id:a[0]}));
const NPW={'Pip':[0,6,10],'Mbok Sapi':[1,38,12],'Kucing Jingga':[2,73,11],'Penjaga Parit':[3,65,24],'Kambing Gembul':[4,67,44],'Domba Wolly':[6,14,45],'Bayangan Kelly':[7,9,26]};

function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const MW=[];
(function buildWorld(){
 for(let y=0;y<GH;y++)MW.push(Array(GW).fill('W'));
 const rnd=mulberry(20261228),set=(x,y,c)=>{if(x>=0&&y>=0&&x<GW&&y<GH)MW[y][x]=c},get=(x,y)=>(MW[y]||[])[x];
 const inR=(z,x,y)=>x>=z.r[0]&&x<z.r[2]&&y>=z.r[1]&&y<z.r[3];
 const rs=new Set(),res=(x0,y0,x1,y1,p=0)=>{for(let y=y0-p;y<=y1+p;y++)for(let x=x0-p;x<=x1+p;x++)rs.add(x+','+y)};
 const line=(a,b,p)=>{const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));for(let i=0;i<=n;i++){const x=Math.round(a[0]+(b[0]-a[0])*i/(n||1)),y=Math.round(a[1]+(b[1]-a[1])*i/(n||1));res(x,y,x,y,p)}};
 ZN.forEach(z=>{for(let y=z.r[1];y<z.r[3];y++)for(let x=z.r[0];x<z.r[2];x++)set(x,y,'.')});
 ZN.forEach(z=>{const[x0,y0,x1,y1]=z.r,c=z.th?'X':'#';for(let x=x0;x<x1;x++){set(x,y0,c);set(x,y1-1,c)}for(let y=y0;y<y1;y++){set(x0,y,c);set(x1-1,y,c)}});
 GT.forEach(g=>g.t.forEach(p=>set(p[0],p[1],'G')));
 // jalur tanah (hanya luar ruangan), lebar 2 ubin
 const dirt=(a,b)=>{const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));for(let i=0;i<=n;i++){const x=Math.round(a[0]+(b[0]-a[0])*i/(n||1)),y=Math.round(a[1]+(b[1]-a[1])*i/(n||1));for(const[dx,dy]of[[0,0],[1,0],[0,1],[1,1]])if(get(x+dx,y+dy)=='.')set(x+dx,y+dy,'=');}res(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(b[0],a[0])+1,Math.max(a[1],b[1])+1,1)};
 dirt([5,15],[28,15]);dirt([6,10],[6,15]);          // kebun 1
 dirt([30,15],[53,15]);dirt([38,12],[38,15]);       // kebun 2
 dirt([56,15],[67,15]);dirt([67,15],[67,19]);dirt([73,11],[73,15]); // kebun 3
 dirt([67,21],[67,26]);dirt([67,30],[67,34]);       // parit
 dirt([30,44],[53,44]);dirt([41,43],[41,44]);       // gerbang menara
 // sungai, jembatan, anak sungai
 for(let y=27;y<=29;y++)for(let x=56;x<80;x++)set(x,y,'W');
 for(let y=27;y<=29;y++)for(const x of[67,68])set(x,y,'j');
 for(let y=4;y<=11;y++)for(const x of[12,13])set(x,y,'~');
 for(let y=4;y<=8;y++)for(const x of[36,37])set(x,y,'~');
 res(12,4,13,11,0);res(36,4,37,8,0);res(56,27,79,29,0);res(67,27,68,29,2);
 // patch tanah garapan
 PATCH.forEach(p=>{for(let y=p[1];y<=p[3];y++)for(let x=p[0];x<=p[2];x++)set(x,y,'p');res(p[0],p[1],p[2],p[3],1)});
 // rumah
 [[23,4,0],[47,4,1],[72,4,2]].forEach(h=>{for(let y=h[1];y<h[1]+2;y++)for(let x=h[0];x<h[0]+3;x++)set(x,y,'H');res(h[0],h[1],h[0]+2,h[1]+3,1)});
 // titik penting dicadangkan
 ZN.forEach(z=>res(z.s[0],z.s[1],z.s[0],z.s[1],2));
 GT.forEach(g=>g.t.forEach(p=>res(p[0],p[1],p[0],p[1],2)));
 ST.forEach(s=>res(s.x,s.y,s.x,s.y,1));
 Object.values(NPW).forEach(n=>res(n[1],n[2],n[1],n[2],1));
 FMD.forEach(f=>line(f.a,f.b,1));
 // koridor ruang dalam
 line([67,37],[67,45],1);line([56,44],[67,44],1);line([16,44],[27,44],1);line([15,37],[15,45],1);line([15,26],[15,34],1);line([16,25],[28,25],1);line([30,25],[45,25],1);line([45,25],[45,27],1);line([56,22],[56,26],0);
 // dekorasi luar ruangan: sabuk hutan, semak, bunga
 const place=(z,x,y,c)=>{if(get(x,y)=='.'&&!rs.has(x+','+y))set(x,y,c)};
 ZN.forEach((z,i)=>{if(z.th)return;const[x0,y0,x1,y1]=z.r;
  for(let y=y0+1;y<y1-1;y++)for(let x=x0+1;x<x1-1;x++){if(get(x,y)!='.'||rs.has(x+','+y))continue;
   const edge=Math.min(x-x0,x1-1-x,y-y0,y1-1-y),r=rnd(),pd=edge<=2?.5:edge<=4?.16:.045;
   if(r<pd)set(x,y,'T');else if(r<pd+.045)set(x,y,'b');else if(r<pd+.12)set(x,y,'f');}});
 // dekorasi dalam ruangan
 const rm=(i,c,pts)=>pts.forEach(p=>{if(get(p[0],p[1])=='.'&&!rs.has(p[0]+','+p[1]))set(p[0],p[1],c)});
 rm(4,'o',[[58,38],[63,38],[72,38],[77,38],[58,49],[63,49]]);rm(4,'C',[[57,43],[78,43],[78,49],[57,49]]);
 for(let x=59;x<=63;x++)rm(4,'k',[[x,43]]);for(let x=70;x<=74;x++)rm(4,'k',[[x,43]]);rm(4,'k',[[73,49],[74,49],[76,40],[77,40]]);
 rm(6,'o',[[6,38],[12,38],[19,38],[25,38],[6,49],[25,49]]);rm(6,'C',[[4,43],[27,43],[4,49],[27,49]]);rm(6,'k',[[8,47],[9,47],[22,47],[23,47],[10,48]]);
 rm(7,'o',[[6,22],[12,22],[19,22],[25,22],[6,33],[25,33]]);rm(7,'C',[[4,24],[27,24],[4,33]]);rm(7,'k',[[8,30],[9,30],[22,30]]);
 rm(8,'o',[[32,22],[36,22],[48,22],[52,22],[32,34],[36,34],[48,34],[52,34]]);rm(8,'C',[[42,34],[53,24],[31,34]]);rm(8,'k',[[40,31],[44,31]]);
})();
const SOLC='#XTbHkCoW',GI={};GT.forEach((g,i)=>g.t.forEach(p=>GI[p[0]+','+p[1]]=i));
const zoneAt=(tx,ty)=>{for(let i=0;i<ZN.length;i++){const r=ZN[i].r;if(tx>=r[0]&&tx<r[2]&&ty>=r[1]&&ty<r[3])return i}return -1};

/* ================= STATE ================= */
const DEF=()=>({sc:0,sol:{},got:{},car:0,coin:0,spot:0,att:0,wrong:0,lc:{},seen:{},talk:{},brk:{},hp:3,tm:420,day:1,wx:0,px:0,py:0,fg:''});
let S=DEF();try{Object.assign(S,JSON.parse(localStorage.getItem('vv3')||'{}'))}catch(e){}
const save=()=>{try{S.px=b.x;S.py=b.y;localStorage.setItem('vv3',JSON.stringify(S))}catch(e){}};
const BR=()=>S.sol.PB1&&S.sol.PB2;
const K={};let hop=null,hy=0,busyT=false,paused=false,tk=0,b=V(ZN[0].s[0]*TS+16,ZN[0].s[1]*TS+16),vel=V(0,0),fl=false,near=null,toastT=0,dirv=V(1,0),atk=null,inv=0,bn=null,camx=0,camy=0,fgDirty=false;
const chAt=(x,y)=>{const c=(MW[y]||[])[x];if(c==null)return'W';return(c=='b'||c=='k'||c=='C')&&S.brk[x+','+y]&&c!='C'?'.':c};
const gOpenAt=(x,y)=>{const i=GI[x+','+y];return i!=null&&GOPEN[i]};
const solT=(x,y)=>{const c=chAt(x,y);if(c=='G')return!gOpenAt(x,y);if(c=='j')return!BR();return SOLC.includes(c)};
const tile=(px,py)=>chAt(Math.floor(px/TS),Math.floor(py/TS));
const sol=q=>q=='#'||SOLC.includes(q),isW=q=>q=='~'||q=='W'||q=='j';
const hit=(x,y)=>[[-10,-8],[10,-8],[-10,10],[10,10]].some(o=>solT(Math.floor((x+o[0])/TS),Math.floor((y+o[1])/TS)));
const zoneAtPx=(x,y)=>zoneAt(Math.floor(x/TS),Math.floor(y/TS));

const AL={PB1:'T08',PB2:'T09',PS:'T04'},LB={PB1:'Kristal A',PB2:'Kristal B',PS:'Persamaan',T03:'Kunci',T07:'Arah',T10:'Dimensi',T06:'Perhitungan',T09:'Zona',T11:'Ortonormal',T12:'Cermin',BOSS1:'Kapten Rubah',BOSS2:'Guardian Eigen'};
const GOOD=15;
const NP=[
{sc:0,x:3,y:2,k:'chick',nm:'Pip',fb:['Cit cit! Tanya soal kerucut atau Pak Tani.'],tp:[['Siapa kamu?','siapa kamu pip','Aku Pip, burung pemandu. Kamu Kelly, kelinci kecil yang bisa membaca arah dan angka.'],['Cara menghindar?','cara hindar petani tips kerucut','Kamu terlihat bila arahmu searah kerucut pandangnya (dot product besar) dan jaraknya dekat. Tahan Shift untuk mengendap.'],['Soal parit?','parit air arus sungai','Arus parit menambah vektor dorong w ke kecepatanmu.']]},
{sc:1,x:3,y:2,k:'cow',nm:'Mbok Sapi',fb:['Mooo. Mau jual wortel?'],tp:[['Wortel hilang?','wortel hilang orthon','Semua wortel lenyap sejak Orthon berkuasa. Selamatkan yang tersisa.'],['Jual wortel (T01)','jual dagang lapak','@T01']]},
{sc:2,x:9,y:9,k:'cat',nm:'Kucing Jingga',fb:['Meong. Coba kata: orthon, serpihan.'],tp:[['Soal Orthon?','orthon petani','Orthon takut pada perubahan. Senternya makin jauh, hati-hati.'],['Serpihan emas?','serpihan emas wortel','Serpihan Wortel Emas ada di ujung ladang ini. Kumpulkan wortel dulu, nanti gerbangnya terbuka.']]},
{sc:3,x:6,y:5,k:'sheep',nm:'Penjaga Parit',fb:['Mbee. Tanyakan soal kristal atau jembatan.'],tp:[['Kenapa kristal?','kristal kenapa bohong','Dua kristal searah itu bohong. Mereka tampak dua, tapi hanya satu arah.'],['Cara jembatan?','jembatan cara basis','Selesaikan Kristal A dan B. Bahan jembatan harus bebas linear agar membentang bidang.']]},
{sc:4,x:9,y:8,k:'goat',nm:'Kambing Gembul',fb:['Embee. Coba: kunci, persamaan, arah, dimensi.'],tp:[['Kunci?','kunci invers determinan','Invers lewat [A | I] menjadi [I | A inverse]. Syaratnya det ≠ 0.'],['Persamaan?','persamaan spl solusi','SPL bisa unik, tak hingga, atau tak konsisten. Ax = 0 selalu punya solusi trivial.'],['Arah dan dimensi?','arah dimensi rank silang','Hasil kali silang tegak lurus kedua vektor. Rank + nulitas = jumlah kolom.']]},
{sc:6,x:9,y:8,k:'sheep',nm:'Domba Wolly',fb:['Mbee. Tanyakan zona atau ortonormal.'],tp:[['Zona?','zona subruang','Subruang harus memuat vektor nol dan tertutup terhadap penjumlahan dan skalar.'],['Ortonormal?','ortonormal gram schmidt','Gram-Schmidt: kurangi proyeksi, lalu bagi dengan panjang.']]},
{sc:7,x:6,y:6,k:'kelly',nm:'Bayangan Kelly',fb:['Aku kamu. Tinggal saja di sini.'],tp:[['Siapa kamu?','siapa kamu','Aku kamu. Kenapa menuju puncak? Tinggal saja di sini, di tempat yang aman.'],['Pantulan yang benar? (T12)','pantulan benar hitung','@T12']]}];
/* Soal dan kunci jawaban dibuat/diperiksa di Rust (game_wasm/src/puzzles.rs). Kunci tidak pernah sampai ke JS. */
function vvProblem(id){const seed=(Math.random()*4294967296)>>>0,p=JSON.parse(VV.make_puzzle(id,seed));if(!p||!p.q)throw new Error('Soal tidak dikenal: '+id);
 return{t:p.t,q:p.q,h:p.h,n:p.n,chk:v=>VV.check_puzzle(id,seed,JSON.stringify(v))}}
const P=new Proxy({},{get:(_,id)=>()=>vvProblem(String(id))});
function chat(n,txt){window.SFX&&SFX.select();paused=true;$('dl').hidden=false;$('nn').textContent=n.nm;$('nt').textContent=txt||'Halo, Kelinci! Mau ngobrol apa?';
 $('nb').style.setProperty('--tl',Math.max(6,Math.min(88,(n.x*TS+16)/6.4-3))+'%');const ch=$('ch');
 ch.innerHTML=n.tp.map((t,i)=>`<button class="cb" data-t="${i}">${t[0]}</button>`).join('')+`<button class="cb p" data-x="1">Sampai nanti!</button>`;
 ch.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x)return close();if(b.dataset.t!==undefined)say(n,+b.dataset.t)}}
function say(n,i){const r=i>=0?n.tp[i][2]:n.fb[R(0,n.fb.length-1)];if(r[0]=='@'){close();return puz(r.slice(1))}
 if(i>=0&&!S.talk[n.nm+i]){S.talk[n.nm+i]=1;S.coin+=2;toast('+2 koin info');save();chips()}chat(n,r)}
const IN=[[['Narasi','Kelly bangun dan seluruh wortelnya lenyap.'],['Pak Tani Orthon','Pencuri kecil! Wortel-wortel itu harus tetap di tempatnya. Tidak ada yang boleh berubah di lembah ini!'],['Pip','Lihat kerucut pandangnya! Kalau arahmu searah dengannya, kamu terlihat. Itu hasil kali titik! Kumpulkan wortelmu kembali.']],
[['Pip','Orthon makin waspada. Kerucut pandangnya lebih lebar dan ia berjalan lebih cepat.']],[['Pip','Ladang terakhir. Cari serpihan Wortel Emas di sini.']],
[['Penjaga Parit','Hanya yang paham ruang boleh menyeberang. Bangun jembatan dari dua kristal bebas linear.']],
[['Narasi','Kelly menyusup ke gudang tempat catatan Sang Arsitek disimpan. Lima terminal menjaga lima gerbang.']],
[['Narasi','Menara menjulang di depan Kelly. Kapten Rubah Gradien menghadang.']],
[['Narasi','Lantai 1, Altar. Ubah tiga kristal menjadi basis ortonormal dan periksa zona subruang.']],
[['Narasi','Lantai 2, Cermin. Laser dibelokkan lewat matriks transformasi.'],['Bayangan Kelly','Aku kamu. Kenapa menuju puncak? Tinggal saja di sini, di tempat yang aman.']],
[['Pak Tani Orthon','Lembah ini sempurna kalau tidak ada yang berubah. Akan kubekukan selamanya!'],['Kelly','Kamu salah paham. Ada arah yang tidak berubah meski ruangnya berubah: vektor eigen!']]];
const OUT=[[],[],[['Narasi','Kelly menemukan serpihan Wortel Emas dan catatan: Cari Arsitek di seberang parit.']],[],[['Catatan Arsitek','Wortel Emas retak karena dimensi lembah diperkecil. Pelakunya: Orthon.']],[],[],[],[]];
const MSG=['Kumpulkan 4 wortel dulu.','Kumpulkan 5 wortel dulu.','Kumpulkan 6 wortel dulu.','Bangun jembatan dulu (Kristal A dan B).','Selesaikan kelima terminal gudang.','Kalahkan Kapten Rubah dulu.','Selesaikan zona dan ortonormal.','Selesaikan panel cermin.',''];
const GOAL=[()=>(S.lc[0]||0)>=4,()=>(S.lc[1]||0)>=5,()=>(S.lc[2]||0)>=6,BR,()=>['T03','PS','T07','T10','T06'].every(k=>S.sol[k]),()=>S.sol.B1,()=>S.sol.T09&&S.sol.T11,()=>S.sol.T12,()=>0];
const PG=[['Pondasi',['PB1','PB2'],'Kombinasi linear: w = c₁v₁ + c₂v₂. Basis adalah himpunan bebas linear yang membentang ruang. Vektor searah tidak bebas linear.'],['Kunci',['T03'],'det(A) = ad − bc untuk 2×2. Invers ada jika det ≠ 0; cari dengan Gauss-Jordan [A | I] → [I | A⁻¹].'],['Persamaan',['PS'],'SPL punya solusi unik, tak hingga, atau tidak ada. Ax = 0 selalu punya solusi trivial; non-trivial jika ada variabel bebas.'],['Arah',['T07'],'u × v tegak lurus terhadap u dan v: (u₂v₃−u₃v₂, u₃v₁−u₁v₃, u₁v₂−u₂v₁).'],['Dimensi',['T10'],'rank = jumlah pivot, nulitas = n − rank. Transpos menukar baris dan kolom.'],['Perhitungan',['T06'],'Cramer: xᵢ = det(Aᵢ)/det(A). Pilih alat (det, invers, eliminasi) sesuai kasus.'],['Keseimbangan',['T09','T11'],'Subruang memuat 0 dan tertutup + dan skalar. Gram-Schmidt: u₂ = v₂ − proj, lalu normalkan.'],['Cermin',['T12'],'T(v) = Av. Kolom A adalah bayangan vektor basis. Rotasi, refleksi, dan skala adalah transformasi linear.'],['Jati diri',['B2'],'Av = λv: v adalah arah yang tidak berubah. Cari λ dari det(A − λI) = 0, lalu selesaikan (A − λI)v = 0.']];
/* ================= MESIN DUNIA ================= */
const WX=['Cerah','Berawan','Hujan'],PW=[[.7,.3,.2],[.2,.4,.4],[.1,.3,.4]]; // PW[i][j] = peluang berikutnya i dari sekarang j (kolom berjumlah 1)
const pwv=(j)=>[PW[0][j],PW[1][j],PW[2][j]];
const PI_W=(()=>{let x=[1/3,1/3,1/3];for(let n=0;n<200;n++){const y=[0,0,0];for(let i=0;i<3;i++)for(let j=0;j<3;j++)y[i]+=PW[i][j]*x[j];x=y}return x})();
const rain=()=>S.wx==2,isNight=()=>{const h=S.tm/60;return h<5||h>=20};
const daylight=()=>{const h=S.tm/60;if(h>=6.5&&h<=17.5)return 1;if(h>=5&&h<6.5)return(h-5)/1.5;if(h>17.5&&h<20)return 1-(h-17.5)/2.5;return 0};
const clock=()=>{const m=Math.floor(S.tm)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const temp=()=>Math.round(20+7*Math.sin((S.tm/1440-.3)*2*Math.PI)-S.wx*2);
/* --- objek dunia --- */
let FM=FMD.map(f=>({z:f.z,p:V(f.a[0]*TS+16,f.a[1]*TS+16),a:V(f.a[0]*TS+16,f.a[1]*TS+16),z2:V(f.b[0]*TS+16,f.b[1]*TS+16),t:1,face:V(0,1),al:0}));
const NPS=NP;NPS.forEach(n=>{const w=NPW[n.nm];if(w){n.z=w[0];n.sc=w[0];n.x=w[1];n.y=w[2]}});
let PK=[],PT=[],RD=[],FF=[],cloud=[];
const CRR=CRT.map(c=>({x:c[0],y:c[1],z:zoneAt(c[0],c[1]),k:c[0]+','+c[1]}));
const burst=(x,y,col,n,sp,up)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,s=(.3+Math.random())*sp;PT.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(up||0),l:25+Math.random()*25,m:50,c:col,s:2+Math.random()*2,g:.05})}};
const dropC=(x,y,n)=>{for(let i=0;i<n;i++)PK.push({x,y,vx:(Math.random()-.5)*3,vy:-2-Math.random()*2,z:0,t:'c',l:0,gy:y+8+Math.random()*6})};
const dropH=(x,y)=>PK.push({x,y,vx:0,vy:-3,z:0,t:'h',l:0,gy:y+10});
const toast=t=>{const e=$('ts');e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,2600)};
const open=h=>{$('mb').innerHTML=h;$('m').hidden=false;paused=true},close=()=>{$('m').hidden=true;$('dl').hidden=true;paused=false;for(const k in K)K[k]=0};
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function chips(){$('chips').innerHTML=ZN.map((l,i)=>`<span class="chip${GOAL[i]&&GOAL[i]()?' on':i==S.sc?' cur':''}" title="${l.n}">${i+1}</span>`).join('');const L=ZN[S.sc];$('bar').innerHTML=`<span class="st"><i class="ic i-star"></i>${S.sc+1}/9 · ${L.n}</span>`+(L.k?`<span class="st"><i class="ic i-car"></i>Wortel ${S.lc[S.sc]||0}/${L.need}</span>`:'')+`<span class="st"><i class="ic i-ray"></i>Ketahuan ${S.spot}×</span><span class="st"><i class="ic i-x"></i>Salah ${S.wrong}</span><span class="st"><i class="ic i-coin"></i>Koin ${S.coin||0}</span>`}
/* --- kamera & zona --- */
const camTarget=()=>{const z=ZN[S.sc],cl=(v,lo,hi)=>hi<lo?(lo+hi)/2:Math.max(lo,Math.min(hi,v));return[cl(b.x-VW/2,z.r[0]*TS,z.r[2]*TS-VW),cl(b.y-VH/2-20,z.r[1]*TS,z.r[3]*TS-VH)]};
function snapCam(){[camx,camy]=camTarget()}
function enterZone(zi,first){const z=ZN[zi];S.sc=zi;chips();save();
 if(!S.seen['z'+zi]){S.seen['z'+zi]=1;save();trans(z.fx,z.n,TRS[zi],null,true).then(()=>intro())}
 else bn={t:0,a:z.n,b:TRS[zi]}}
function warpTo(zi){const z=ZN[zi];b=V(z.s[0]*TS+16,z.s[1]*TS+16);vel=V(0,0);hop=null;hy=0;snapCam();S.sc=zi}
function reveal(){const tx=Math.floor(b.x/TS),ty=Math.floor(b.y/TS),r=9;let ch=false;for(let y=ty-r;y<=ty+r;y++)for(let x=tx-r;x<=tx+r;x++){if(x<0||y<0||x>=GW||y>=GH)continue;if((x-tx)**2+(y-ty)**2>r*r)continue;const i=y*GW+x;if(!FG[i]){FG[i]=1;fgx.clearRect(x*2,y*2,2,2);ch=true}}if(ch)fgDirty=true}
const FG=new Uint8Array(GW*GH),fgc=document.createElement('canvas');fgc.width=GW*2;fgc.height=GH*2;const fgx=fgc.getContext('2d');fgx.fillStyle='#1d1a2e';fgx.fillRect(0,0,GW*2,GH*2);
try{if(S.fg){const bin=atob(S.fg);for(let i=0;i<Math.min(bin.length,FG.length);i++)if(bin.charCodeAt(i)){FG[i]=1;fgx.clearRect((i%GW)*2,Math.floor(i/GW)*2,2,2)}}}catch(e){}
const packFG=()=>{let s='';for(let i=0;i<FG.length;i++)s+=String.fromCharCode(FG[i]);return btoa(s)};
/* --- peta mini: gambar sekali --- */
const mmc=document.createElement('canvas');mmc.width=GW*2;mmc.height=GH*2;(function(){const g=mmc.getContext('2d');for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const c=MW[y][x],z=zoneAt(x,y),th=z>=0?ZN[z].th:0;let col='#3d7fc4';
 if(c=='#'||c=='X')col='#4a3a55';else if(c=='T')col='#2f6b2a';else if(c=='G')col='#f2b84a';else if(c=='=')col='#d7b46a';else if(c=='p')col='#8a5a2b';else if(c=='~')col='#6fb7ee';else if(c=='j')col='#a8742f';else if(c=='H')col='#d9591a';else if(c=='W')col='#3d7fc4';else if(c=='o'||c=='k'||c=='C')col='#b79a5a';else if(c=='b'||c=='f')col='#5fae44';else col=th?'#9a8fb0':'#7ac75b';
 g.fillStyle=col;g.fillRect(x*2,y*2,2,2)}})();
/* --- latar statis --- */
const bgc=document.createElement('canvas');bgc.width=GW*TS;bgc.height=GH*TS;
function hash(x,y,s){let h=(x*374761393+y*668265263+(s||0)*2147483647)|0;h=(h^h>>>13)*1274126177|0;return((h^h>>>16)>>>0)/4294967296}
function paintBG(){const g=bgc.getContext('2d');g.imageSmoothingEnabled=false;
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const c=MW[y][x],z=zoneAt(x,y),X=x*TS,Y=y*TS;if(c=='W'||c=='~'||c=='j'||z<0)continue;const th=ZN[z].th;
  if(th){const t=[C.fl1,C.fl1,C.fl2,C.fl1,C.fl3][(y*5+x*3)%5];g.drawImage(AT,t[0],t[1],16,16,X,Y,TS,TS);if(hash(x,y,3)<.12){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(X+4,Y+6,10,2)}}
  else{g.drawImage(AT,C.sg[0],C.sg[1],16,16,X,Y,TS,TS);const h=hash(x,y,1);g.fillStyle=h<.3?'rgba(40,110,40,.16)':h>.75?'rgba(190,240,120,.12)':'rgba(0,0,0,0)';g.fillRect(X,Y,TS,TS);
   for(let q=0;q<3;q++){const hh=hash(x,y,10+q);if(hh<.3){const tx=X+4+Math.floor(hash(x,y,20+q)*24),ty=Y+8+Math.floor(hash(x,y,30+q)*20);g.fillStyle=hh<.15?'#3d7a2d':'#8ee06a';g.fillRect(tx,ty,1,3);g.fillRect(tx+2,ty+1,1,2);g.fillRect(tx-2,ty+1,1,2)}}}
  if(c=='='||c=='G'&&!th){g.drawImage(AT,C.dt[0],C.dt[1],32,32,X,Y,TS,TS);if(hash(x,y,5)<.2){g.fillStyle='rgba(90,60,20,.18)';g.fillRect(X+8,Y+10,6,3)}}
  if(c=='p'){g.drawImage(AT,C.dt[0],C.dt[1],32,32,X,Y,TS,TS);g.fillStyle='rgba(70,35,12,.5)';g.fillRect(X,Y,TS,TS)}
  if(c=='#'){const hz=MW[y][x-1]=='#'||MW[y][x+1]=='#'||MW[y][x-1]=='G'||MW[y][x+1]=='G';const q=hz?C.fh:C.fv;g.drawImage(AT,q[0],q[1],16,16,X,Y,TS,TS)}
  if(c=='X'){g.drawImage(AT,C.wm[0],C.wm[1],16,16,X,Y,TS,TS);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(X,Y+TS-6,TS,6)}
  if(c=='G'&&th){const t=C.fl1;g.drawImage(AT,t[0],t[1],16,16,X,Y,TS,TS)}}}
/* --- masukan dan hop --- */
const dirRow=v=>Math.abs(v.x)>Math.abs(v.y)?(v.x<0?1:2):(v.y<0?3:0);
const AN=(a,x,y,w,h,px,py,sc,fx)=>{cx.save();cx.translate(px,py);if(fx)cx.scale(-1,1);cx.drawImage(AT,a[0]+x,a[1]+y,w,h,-w*sc/2,-h*sc,w*sc,h*sc);cx.restore()};
function tryAttack(){if(atk||paused||busyT||$('end').style.display=='flex')return;window.SFX&&SFX.swing();atk={t:0,d:dirv,done:false}}
function doHit(){const c=add(b,mul(dirv,24)),r=30;let any=false;
 for(let ty=Math.floor((c.y-r)/TS);ty<=Math.floor((c.y+r)/TS);ty++)for(let tx=Math.floor((c.x-r)/TS);tx<=Math.floor((c.x+r)/TS);tx++){const ch=chAt(tx,ty),k=tx+','+ty,px=tx*TS+16,py=ty*TS+16;if(Math.hypot(px-c.x,py-c.y)>r+14)continue;
  if(ch=='b'){S.brk[k]=1;any=true;burst(px,py,'#5fae44',14,2.2,1);burst(px,py,'#8ee06a',8,1.6,1);const q=Math.random();if(q<.45)dropC(px,py,1+(Math.random()<.3?1:0));else if(q<.6&&S.hp<3)dropH(px,py)}
  else if(ch=='k'){S.brk[k]=1;any=true;burst(px,py,'#a8742f',16,2.6,1);burst(px,py,'#6b4318',8,2,1);dropC(px,py,2)}
  else if(ch=='C'&&!S.brk[k]){S.brk[k]=1;any=true;burst(px,py,'#ffd24a',18,2.8,2);dropC(px,py,5);if(S.hp<3)dropH(px,py);toast('Peti terbuka!')}
  else if(ch=='T'){any=true;burst(px,py-30,'#6fbf4a',6,1.3,0);if(hash(tx,ty,99)<.5&&!S.brk['t'+k]){S.brk['t'+k]=1;dropC(px,py,1)}}}
 if(any){window.SFX&&SFX.hit();save()}}
/* --- petani --- */
const fz=f=>ZN[f.z],fRange=f=>(fz(f).rg||130)*(isNight()?.75:1)*(rain()?.85:1);
function sees(f){const to=sub(b,f.p);if(!VV.farmer_in_cone(f.p.x,f.p.y,f.face.x,f.face.y,b.x,b.y,fRange(f),fz(f).fov||35))return false;for(let i=1;i<9;i++){const q=add(f.p,mul(to,i/9));if(sol(tile(q.x,q.y)))return false}return true}
function caught(f){window.SFX&&SFX.hurt();S.spot++;S.hp--;inv=120;FM.forEach(x=>x.al=0);const zi=S.sc;
if(S.hp<=0){S.hp=3;toast('Kelly pingsan dan terbangun di awal area. Hati pulih.')}else toast('Ketahuan! Kelly kehilangan satu hati.');
 burst(b.x,b.y,'#ff5a6a',16,2.4,1);warpTo(zi);chips();save()}
/* --- loop game --- */
function step(){if(paused||busyT||$('end').style.display=='flex')return;tk++;
 S.tm+=.05;if(S.tm>=1440){S.tm-=1440;S.day++}
 if(tk%3000==0){const v=pwv(S.wx);let r=Math.random(),n=0;for(;n<2&&r>=v[n];n++)r-=v[n];if(n!=S.wx){S.wx=n;toast('Cuaca berubah: '+WX[n])}save()}
 const g=n=>K[n],iv=V((g('d')||g('arrowright')?1:0)-(g('a')||g('arrowleft')?1:0),(g('s')||g('arrowdown')?1:0)-(g('w')||g('arrowup')?1:0));
 if(!hop&&!atk&&(iv.x||iv.y)){const sn=g('shift');hop={u:unit(iv),n:sn?15:12,d:sn?16:32,t:0};dirv=hop.u;window.SFX&&SFX.hop();fd=Math.abs(hop.u.x)>=Math.abs(hop.u.y)?'s':hop.u.y<0?'u':'d';if(fd=='s')fl=hop.u.x<0}
 let v=V(0,0);if(hop){v=mul(hop.u,hop.d/hop.n);hop.t++;hy=Math.sin(Math.PI*hop.t/hop.n)*(hop.d>20?18:9);if(hop.t>=hop.n)hop=null}else hy=0;
 {const r=VV.river_step(v.x,v.y,.6,0,tile(b.x,b.y+8)=='~');v=V(r[0],r[1])}
 let nx=b.x+v.x,ny=b.y+v.y;if(hit(nx,b.y)){v=slide(v,V(1,0));nx=b.x}if(hit(nx,ny)){v=slide(v,V(0,1));ny=b.y}b=V(nx,ny);vel=v;
 if(atk){atk.t++;if(atk.t==6)doHit();if(atk.t>=18)atk=null}
 if(inv>0)inv--;
 const zi=zoneAtPx(b.x,b.y);if(zi>=0&&zi!=S.sc)enterZone(zi);
 // wortel
 CRR.forEach(c=>{if(!S.got[c.k]&&Math.hypot(c.x*TS+16-b.x,c.y*TS+16-b.y)<18){S.got[c.k]=1;S.lc[c.z]=(S.lc[c.z]||0)+1;S.car++;window.SFX&&SFX.carrot();burst(c.x*TS+16,c.y*TS+10,'#ff9f43',10,1.8,1.5);save();chips();toast('+1 wortel')}});
 // pickup
 PK=PK.filter(p=>{p.l++;p.vy+=.25;p.x+=p.vx;p.y+=p.vy;if(p.y>p.gy){p.y=p.gy;p.vy*=-.45;p.vx*=.7;if(Math.abs(p.vy)<.6)p.vy=0}
  if(p.l>25&&Math.hypot(p.x-b.x,p.y-b.y-6)<20){if(p.t=='c'){S.coin++;window.SFX&&SFX.coin();burst(p.x,p.y,'#ffd24a',6,1.4,1)}else{S.hp=Math.min(3,S.hp+1);window.SFX&&SFX.heal();burst(p.x,p.y,'#ff5a6a',8,1.6,1)}chips();return false}return p.l<1800});
 PT=PT.filter(p=>{p.l--;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.98;return p.l>0});
 // gerbang
 if(tk%10==0)GT.forEach((gt,i)=>{const o=!!GOAL[gt.z]();if(o&&!GOPEN[i]){GOPEN[i]=true;if(tk>5){burst(gt.cx,gt.cy,'#ffd24a',30,2.5,1.5);(window.SFX&&SFX.gate(),toast(gt.nm+' terbuka!'));if(!S.seen['o'+gt.z]&&OUT[gt.z]&&OUT[gt.z].length){S.seen['o'+gt.z]=1;save();story(OUT[gt.z])}chips()}}else if(!o&&GOPEN[i])GOPEN[i]=false});
 // petani
 FM.forEach(f=>{if(f.z!=S.sc&&Math.hypot(f.p.x-b.x,f.p.y-b.y)>520)return;const to=sub(b,f.p),hear=f.z==S.sc&&nrm(to)<34*nrm(vel)*(rain()?.7:1);
  if(hear){const c=VV.chase_dir(f.p.x,f.p.y,b.x,b.y);f.face=V(c[0],c[1])}else{const tg=f.t?f.z2:f.a,d=sub(tg,f.p);if(nrm(d)<2)f.t=1-f.t;f.face=unit(d);f.p=add(f.p,mul(f.face,ZN[f.z].sp||.8))}
  if(f.z==S.sc&&inv<=0){if(f.al===0&&sees(f))window.SFX&&SFX.alert();f.al=Math.max(0,Math.min(1,f.al+(sees(f)?.012:-.006)));if(f.al>=1)caught(f)}else f.al=Math.max(0,f.al-.01)});
 near=null;let bd=46;[...NPS,...ST].forEach(o=>{const d=Math.hypot(o.x*TS+16-b.x,o.y*TS+16-b.y);if(d<bd){bd=d;near=o}});
 if(bn){bn.t++;if(bn.t>200)bn=null}
 if(tk%4==0)reveal();if(tk%240==0&&fgDirty){S.fg=packFG();fgDirty=false;save()}
 if(tk%6==0)hud()}
function hud(){const fs=FM.filter(f=>f.z==S.sc),f=fs.sort((p,q)=>nrm(sub(b,p.p))-nrm(sub(b,q.p)))[0],c=f?dot(unit(f.face),unit(sub(b,f.p))):0,v=pwv(S.wx);
 $('vp').textContent=`p = (${b.x.toFixed(0)}, ${b.y.toFixed(0)})\nv = (${vel.x.toFixed(2)}, ${vel.y.toFixed(2)})\n‖v‖ = ${nrm(vel).toFixed(2)} px/frame\n`+(f?`d petani = (${unit(f.face).x.toFixed(2)}, ${unit(f.face).y.toFixed(2)})\ncos θ = ${c.toFixed(2)} (batas ${Math.cos((ZN[S.sc].fov||35)*Math.PI/180).toFixed(2)})\njarak = ${nrm(sub(b,f.p)).toFixed(0)} px (maks ${fRange(f).toFixed(0)})\nkecurigaan = ${(f.al*100).toFixed(0)}%`:'Tidak ada petani di area ini.')+`\n\nCuaca ${WX[S.wx]} → peluang berikut\nx = P·e = (${v.map(q=>q.toFixed(2)).join(', ')})\nπ ≈ (${PI_W.map(q=>q.toFixed(2)).join(', ')})`}

function story(L,cb){if(!L||!L.length){close();return cb&&cb()}let i=0;paused=true;$('dl').hidden=false;$('m').hidden=true;const sh=()=>{$('nn').textContent=L[i][0];$('nt').textContent=L[i][1];$('nb').style.setProperty('--tl','10%');$('ch').innerHTML=`<button class="cb p">${i<L.length-1?'Lanjut':'Mulai'}</button>`;$('ch').onclick=()=>{if(++i<L.length)sh();else{close();cb&&cb()}}};sh()}
function intro(){if(S.seen[S.sc])return;S.seen[S.sc]=1;save();story(IN[S.sc])}
function puz(id,o){o=o||{};const p=o.p||P[id](),n=p.n||p.a.length;
 open(`<h3>${p.t}</h3>${o.hd?`<p><b>${o.hd}</b></p>`:''}<div>${p.q}</div><div class="row">${Array.from({length:n},(_,i)=>`<input class="an" type="number" step="any" placeholder="jawaban ${i+1}">`).join('')}</div><p id="fb"></p><div class="bt"><button id="ok">Periksa</button><button class="g" id="hn">Langkah manual</button><button class="g x">Tutup</button></div>`);
 $('ok').onclick=()=>{const v=[...mb_.querySelectorAll('.an')].map(e=>parseFloat(e.value));S.att++;const good=p.chk?p.chk(v):v.every((x,i)=>Math.abs(x-p.a[i])<=.02);
  if(good){if(o.ok){close();return o.ok()}const f=!S.sol[id];S.sol[id]=1;if(f)S.coin+=10;save();close();chips();toast(f?'Panel selesai! Cek Buku catatan.':'Benar lagi')}
  else{S.wrong++;save();chips();if(o.bad)return o.bad();$('fb').textContent='Belum tepat. Cek perhitungannya atau buka langkah manual.'}};
 $('hn').onclick=()=>$('fb').innerHTML=p.h}
const Q1=[{g:()=>vvProblem('B1_1')},{g:()=>vvProblem('B1_2')},{g:()=>vvProblem('B1_3')}];
const Q2=[{s:[['Pak Tani Orthon','Perisai Guardian menolak semua serangan biasa!']]},
{s:[['Kelly','Serangan biasa mental. Selidiki perisainya!']],g:()=>vvProblem('B2_2')},
{g:()=>vvProblem('B2_3')},
{g:()=>vvProblem('B2_4')}];
const FT={BOSS1:()=>fight('B1',[['Kapten Rubah','Kelinci kecil. Pemangsa dan mangsa, itu hukum alam. Orthon menyuruhku menjaga gerbang ini.'],['Kelly','Hukum alam? Aku punya hukum yang lebih kuat. Aljabar linear!']],Q1,[['Kapten Rubah','Orthon bukan penjaga lembah. Dia takut pada hal yang berubah.'],['Narasi','Rubah menyerahkan kunci gerbang.']]),
BOSS2:()=>fight('B2',[['Pak Tani Orthon','Majulah kalau berani, kelinci!']],Q2,[['Pak Tani Orthon','Arah yang tidak berubah... jadi perubahan tidak menghapus jati diri.']],ending)};
function ending(){const g=S.wrong<=GOOD;story(g?[['Pak Tani Orthon','Aku salah. Perubahan tidak menghapus jati diri.'],['Narasi','Orthon melepas segel. Sang Arsitek bebas, Wortel Emas utuh, dan lembah pulih penuh.']]:[['Narasi','Orthon kalah dan segel terbuka, tetapi ia kabur dengan serpihan Wortel Emas. Lembah pulih sebagian.'],['Pip','Kita belum selesai, Kelly.']],()=>finale(g))}
function finale(g){S.fin=g?2:1;save();
 trans('gold','TAMAT',g?'Akhir Baik: lembah pulih penuh':'Akhir Biasa: lembah pulih sebagian',()=>showEnd(g));}
function showEnd(g){const e=$('end'),pg=PG.filter(p=>p[1].every(k=>S.sol[k])).length;
 e.innerHTML=`<h1>TAMAT</h1><h2>${g?'Akhir Baik':'Akhir Biasa'}</h2><p>${g?'Orthon sadar bahwa perubahan tidak menghapus jati diri. Segel terlepas, Sang Arsitek bebas, dan Wortel Emas utuh kembali. Vector Valley pulih sepenuhnya.':'Orthon kalah dan segel terbuka, tetapi ia kabur membawa serpihan Wortel Emas. Lembah pulih sebagian. Pip: "Kita belum selesai, Kelly."'}</p>
 <div class="st"><span>Salah total: ${S.wrong} (batas akhir baik: ${GOOD})</span><span>Ketahuan petani: ${S.spot}×</span><span>Halaman catatan: ${pg}/${PG.length}</span><span>Koin: ${S.coin}</span></div>
 <p>Kamu memakai vektor, basis, matriks, SPL, subruang, transformasi linear, dan nilai eigen untuk menyelamatkan lembah.</p>
 <div class="bt"><button id="e1">Main lagi dari awal</button><button class="g" id="e2">Buku catatan</button><button class="g" id="e3">Kembali ke puncak</button></div>`;
 for(let i=0;i<40;i++){const c=document.createElement('i');c.className='cf';c.style.left=Math.random()*100+'%';c.style.background=['#ffd24a','#fff','#9ece6a','#f7768e','#7aa2f7'][i%5];c.style.animationDuration=(3+Math.random()*4)+'s';c.style.animationDelay=(-Math.random()*5)+'s';e.appendChild(c)}
 e.style.display='flex';paused=true;
 $('e1').onclick=()=>{S=DEF();save();location.reload()};
 $('e2').onclick=nbook;
 $('e3').onclick=()=>{e.style.display='none';paused=false}}
function nbook(){open('<h3>Buku Catatan Sang Arsitek</h3>'+PG.map((p,i)=>{const u=p[1].every(k=>S.sol[k]);return`<p><b>${i+1}. ${u?p[0]:'???'}</b><br>${u?p[2]:'Selesaikan panelnya untuk membuka halaman ini.'}</p>`}).join('')+'<div class="bt"><button class="g x">Tutup</button></div>')}
const mb_=$('mb');$('m').onclick=e=>{if(e.target.classList.contains('x')||e.target.id=='m')close()};
function act(){if(paused||busyT||!near||$('end').style.display=='flex')return;if(near.k)return chat(near);if(FT[near.id])return FT[near.id]();puz(near.id)}
const TRK=['sun','sun','sun','ripple','door','gate','rise','mirror','bolt'];
const TRS=['Kebun yang sunyi, wortel lenyap','Orthon makin waspada','Cari serpihan Wortel Emas','Penjaga Parit menunggu','Arsip Sang Arsitek yang disegel','Kapten Rubah Gradien menghadang','Lantai 1: Altar Ortonormal','Lantai 2: Ruang Cermin','Puncak: Orthon dalam Guardian Eigen'];
const FXK={
 sun:{bg:'#fff2b8',fx:'repeating-conic-gradient(#ffe27a 0 10deg,#fff2b8 10deg 20deg)',o:'inset(0 50% 0 50%)',f:'inset(0 0 0 0)',an:'spin',c:'#4a3a00'},
 ripple:{bg:'#0b2a4a',fx:'repeating-radial-gradient(circle at 50% 50%,#1d5f9a 0 16px,#0b2a4a 16px 28px)',o:'circle(0% at 50% 100%)',f:'circle(150% at 50% 100%)',an:'pulse',c:'#fff'},
 door:{bg:'#2b1a0e',fx:'linear-gradient(90deg,#5a3a1e 0 49%,#120a05 49% 51%,#5a3a1e 51%)',o:'circle(0% at 50% 50%)',f:'circle(150% at 50% 50%)',an:'door',c:'#fff'},
 gate:{bg:'#23262e',fx:'repeating-linear-gradient(0deg,#5b606c 0 14px,#2f323b 14px 18px)',o:'inset(50% 0 50% 0)',f:'inset(0 0 0 0)',an:'shake',c:'#fff'},
 rise:{bg:'#10173a',fx:'linear-gradient(0deg,#7aa2f7,#1d2a66 45%,#080b1f)',o:'inset(100% 0 0 0)',f:'inset(0 0 0 0)',an:'slide',c:'#fff'},
 mirror:{bg:'#0e2230',fx:'conic-gradient(from 20deg,#bff3ff,#2a6f8a,#eaffff,#1b4a60,#bff3ff)',o:'polygon(50% 50%,50% 50%,50% 50%,50% 50%)',f:'polygon(0 0,100% 0,100% 100%,0 100%)',an:'skew',c:'#fff'},
 gold:{bg:'#1c1608',fx:'conic-gradient(from 0deg,#ffd24a,#9ece6a,#ffd24a,#73daca,#ffd24a)',o:'circle(0% at 50% 50%)',f:'circle(150% at 50% 50%)',an:'spin',c:'#fff'},
 bolt:{bg:'#1a0d24',fx:'radial-gradient(circle at 50% 30%,#fff7b0,#ff9a4d 25%,#5b1f6e 60%,#12061a)',o:'circle(0% at 50% 30%)',f:'circle(150% at 50% 30%)',an:'flash',c:'#fff'}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function trans(k,t,s,swap,fast){const f=FXK[k]||FXK.sun,el=$('tr'),fx=$('trf');busyT=true;for(const q in K)K[q]=0;
 $('trt').textContent=t;$('trs').textContent=s||'';el.style.background=f.bg;el.style.color=f.c;fx.style.background=f.fx;fx.style.opacity=.55;el.style.display='flex';let lp=null;
 const A={spin:[[{transform:'rotate(0)'},{transform:'rotate(360deg)'}],3000],pulse:[[{transform:'scale(.6)'},{transform:'scale(1.4)'}],1800],door:[[{transform:'scaleX(1)'},{transform:'scaleX(.15)'},{transform:'scaleX(1)'}],1800],shake:[[{transform:'translateY(-3%)'},{transform:'translateY(3%)'}],160],slide:[[{transform:'translateY(30%)'},{transform:'translateY(-30%)'}],1800],skew:[[{transform:'skewX(0) rotate(0)'},{transform:'skewX(14deg) rotate(25deg)'}],1400],flash:[[{opacity:.2},{opacity:.9},{opacity:.3}],300]}[f.an];
 if(A)lp=fx.animate(A[0],{duration:A[1],iterations:Infinity,direction:'alternate'});
 await el.animate([{clipPath:f.o},{clipPath:f.f}],{duration:fast?450:700,easing:'ease-in',fill:'forwards'}).finished;
 if(swap)swap();await wait(fast?500:1100);
 await el.animate([{clipPath:f.f},{clipPath:f.o}],{duration:fast?450:700,easing:'ease-out',fill:'forwards'}).finished;
 if(lp)lp.cancel();el.style.display='none';busyT=false}
/* ================= GAMBAR DUNIA ================= */
const WDEP=(()=>{const d=[];for(let y=0;y<GH;y++){d.push([]);for(let x=0;x<GW;x++){let m=4;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const c=(MW[y+j]||[])[x+i];if(c&&c!='W'&&c!='~'&&c!='j')m=Math.min(m,Math.max(Math.abs(i),Math.abs(j)))}d[y].push(m)}}return d})();
const rr=(x,y,w,h,r)=>{cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()};
const pan=(x,y,w,h,a)=>{cx.fillStyle=`rgba(255,246,220,${a||.93})`;rr(x,y,w,h,9);cx.fill();cx.lineWidth=3;cx.strokeStyle='#745573';cx.stroke()};
const FNT="'Pixelify Sans','Gluten',ui-monospace,monospace";
const txt=(s,x,y,col,sz,al)=>{cx.font=`bold ${sz||12}px ${FNT}`;cx.textAlign=al||'left';cx.fillStyle=col||'#4a3049';cx.fillText(s,x,y)};
const otxt=(s,x,y,sz,al,col)=>{cx.font=`bold ${sz||11}px ${FNT}`;cx.textAlign=al||'center';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(s,x,y);cx.fillStyle=col||'#fff';cx.fillText(s,x,y)};
function heart(x,y,s,full){cx.beginPath();cx.moveTo(x,y+s*.3);cx.bezierCurveTo(x,y-s*.2,x-s*.9,y-s*.2,x-s*.9,y+s*.3);cx.bezierCurveTo(x-s*.9,y+s*.8,x-s*.2,y+s*1.0,x,y+s*1.3);cx.bezierCurveTo(x+s*.2,y+s*1.0,x+s*.9,y+s*.8,x+s*.9,y+s*.3);cx.bezierCurveTo(x+s*.9,y-s*.2,x,y-s*.2,x,y+s*.3);cx.fillStyle=full?'#ff5a6a':'#8b6c8a';cx.fill();cx.lineWidth=2;cx.strokeStyle='#745573';cx.stroke();if(full){cx.fillStyle='rgba(255,255,255,.55)';cx.fillRect(x-s*.55,y+s*.05,s*.22,s*.22)}}
function coinIc(x,y,r){cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle='#ffd24a';cx.fill();cx.lineWidth=2;cx.strokeStyle='#745573';cx.stroke();cx.beginPath();cx.arc(x,y,r*.55,0,7);cx.strokeStyle='#e0a826';cx.lineWidth=1.5;cx.stroke()}
function sunIc(x,y,k){cx.save();cx.translate(x,y);if(k==0){cx.fillStyle='#ffd24a';cx.beginPath();cx.arc(0,0,6,0,7);cx.fill();cx.strokeStyle='#e0a826';cx.lineWidth=2;for(let i=0;i<8;i++){const a=i*.785;cx.beginPath();cx.moveTo(Math.cos(a)*9,Math.sin(a)*9);cx.lineTo(Math.cos(a)*12,Math.sin(a)*12);cx.stroke()}}
 else{cx.fillStyle=k==2?'#8aa0bd':'#e8eef7';cx.strokeStyle='#745573';cx.lineWidth=2;cx.beginPath();cx.arc(-4,2,5,0,7);cx.arc(3,-1,6,0,7);cx.arc(8,3,4,0,7);cx.fill();cx.fillRect(-4,2,12,6);if(k==2){cx.strokeStyle='#3d93dd';cx.beginPath();cx.moveTo(-3,10);cx.lineTo(-5,14);cx.moveTo(3,10);cx.lineTo(1,14);cx.moveTo(8,10);cx.lineTo(6,14);cx.stroke()}}cx.restore()}
/* --- objektif --- */
const OTX=i=>[`Panen ${ZN[0].need} wortel (${Math.min(S.lc[0]||0,ZN[0].need)}/${ZN[0].need}), lalu buka gerbang timur.`,`Panen ${ZN[1].need} wortel (${Math.min(S.lc[1]||0,ZN[1].need)}/${ZN[1].need}) tanpa ketahuan petani.`,`Panen ${ZN[2].need} wortel (${Math.min(S.lc[2]||0,ZN[2].need)}/${ZN[2].need}), dua petani berjaga.`,'Pecahkan Kristal A dan B untuk membangun jembatan.',`Selesaikan 5 terminal gudang (${['T03','PS','T07','T10','T06'].filter(k=>S.sol[k]).length}/5).`,'Tantang Kapten Rubah Gradien.',`Selesaikan Zona dan Ortonormal (${['T09','T11'].filter(k=>S.sol[k]).length}/2).`,'Selesaikan panel Cermin.','Kalahkan Guardian Eigen!'][i];
function objI(){for(let i=0;i<9;i++)if(!(GOAL[i]&&GOAL[i]()))return i;return 8}
const stById=id=>ST.find(s=>s.id==id),stPos=s=>V(s.x*TS+16,s.y*TS+16),dst=p=>Math.hypot(p.x-b.x,p.y-b.y);
function objPos(){const i=objI();
 if(i<=2){const need=ZN[i].need;if((S.lc[i]||0)<need){const c=CRR.filter(c=>c.z==i&&!S.got[c.k]).sort((p,q)=>Math.hypot(p.x*TS-b.x,p.y*TS-b.y)-Math.hypot(q.x*TS-b.x,q.y*TS-b.y))[0];if(c)return V(c.x*TS+16,c.y*TS+16)}return V(GT[i].cx,GT[i].cy)}
 const all={3:['PB1','PB2'],4:['T03','PS','T07','T10','T06'],5:['BOSS1'],6:['T09','T11'],7:['T12'],8:['BOSS2']}[i];
 const open_=k=>S.sol[k]||(k=='BOSS1'&&S.sol.B1)||(k=='BOSS2'&&S.sol.B2);const left=all.filter(k=>!open_(k)).map(stById);
 if(left.length)return stPos(left.sort((p,q)=>dst(stPos(p))-dst(stPos(q)))[0]);
 return i<8?V(GT[i].cx,GT[i].cy):stPos(stById('BOSS2'))}
function wrap(s,n){const w=s.split(' '),o=[];let l='';w.forEach(x=>{if((l+' '+x).trim().length>n){o.push(l);l=x}else l=(l+' '+x).trim()});if(l)o.push(l);return o}
/* --- gerbang --- */
function drawGate(g,i){const o=GOPEN[i],xs=g.t.map(p=>p[0]),ys=g.t.map(p=>p[1]),X=Math.min(...xs)*TS,Y=Math.min(...ys)*TS,w=Math.max(...xs)*TS+TS-X,h=Math.max(...ys)*TS+TS-Y,hz=h>w;
 cx.save();
 if(g.h){if(!o){cx.fillStyle='#8a5a2b';cx.fillRect(X+2,Y+4,w-4,h-8);cx.fillStyle='#6b4318';if(hz)for(let q=Y+10;q<Y+h-6;q+=10)cx.fillRect(X+2,q,w-4,2);else for(let q=X+10;q<X+w-6;q+=10)cx.fillRect(q,Y+4,2,h-8);cx.fillStyle='#3a3a44';cx.fillRect(X+2,Y+4,w-4,4);cx.fillRect(X+2,Y+h-8,w-4,4);cx.fillStyle='#ffd24a';cx.beginPath();cx.arc(X+w/2,Y+h/2,6,0,7);cx.fill();cx.strokeStyle='#745573';cx.lineWidth=2;cx.stroke()}
  else{cx.fillStyle='#6b4318';if(hz){cx.fillRect(X,Y,w,5);cx.fillRect(X,Y+h-5,w,5)}else{cx.fillRect(X,Y,5,h);cx.fillRect(X+w-5,Y,5,h)}}}
 else{if(!o){cx.fillStyle='#23262e';cx.fillRect(X,Y,w,h);cx.fillStyle='#8a90a0';if(hz)for(let q=Y+3;q<Y+h;q+=8)cx.fillRect(X+3,q,w-6,3);else for(let q=X+3;q<X+w;q+=8)cx.fillRect(q,Y+3,3,h-6);cx.fillStyle='#ffd24a';cx.beginPath();cx.arc(X+w/2,Y+h/2,6,0,7);cx.fill();cx.strokeStyle='#4a3049';cx.lineWidth=2;cx.stroke()}
  else{cx.fillStyle='rgba(255,226,120,.22)';cx.fillRect(X,Y,w,h);cx.fillStyle='#5b606c';if(hz){cx.fillRect(X,Y,w,4);cx.fillRect(X,Y+h-4,w,4)}else{cx.fillRect(X,Y,4,h);cx.fillRect(X+w-4,Y,4,h)}}}
 cx.restore()}
function drawTree(tx,ty,by,bx){const q=C.trees[(ty*3+tx)%C.trees.length],sw=Math.sin(tk/70+tx*.7+ty*.3)*.012;let a=1;if(b.y<by-6&&b.y>by-86&&Math.abs(b.x-bx)<42)a=.5;cx.save();cx.globalAlpha=a;cx.translate(bx,by+4);cx.transform(1,0,sw,1,0,0);cx.drawImage(AT,q[0],q[1],q[2],q[3],-q[2]*.95/2,-q[3]*.95,q[2]*.95,q[3]*.95);cx.restore()}
/* --- gambar utama --- */
function draw(){
 const[tx_,ty_]=camTarget();camx+=(tx_-camx)*.14;camy+=(ty_-camy)*.14;const CX=Math.round(camx),CY=Math.round(camy),z=ZN[S.sc],indoor=z.th==1;
 cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.clearRect(0,0,VW,VH);cx.fillStyle='#2f86c9';cx.fillRect(0,0,VW,VH);
 cx.save();cx.translate(-CX,-CY);
 const x0=Math.max(0,(CX/TS|0)-1),y0=Math.max(0,(CY/TS|0)-1),x1=Math.min(GW-1,((CX+VW)/TS|0)+1),y1=Math.min(GH-1,((CY+VH)/TS|0)+3),L=[],LBL=[],SHD=[];
 const wn=q=>q=='W'||q=='~'||q=='j'||q==null;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=MW[y][x];if(c!='W'&&c!='~'&&c!='j')continue;const X=x*TS,Y=y*TS,dp=WDEP[y][x];
  cx.fillStyle=c=='~'?'#5db0ee':dp>=3?'#2d7fc2':dp==2?'#3489cd':'#3d93dd';cx.fillRect(X,Y,TS,TS);
  cx.fillStyle='rgba(255,255,255,.3)';const o=(((tk/25|0)+y)%2)*8;cx.fillRect(X+4+o,Y+9,10,2);cx.fillRect(X+16-o,Y+21,10,2);
  cx.fillStyle='#bfe6ff';if(!wn((MW[y]||[])[x-1]))cx.fillRect(X,Y,3,TS);if(!wn((MW[y]||[])[x+1]))cx.fillRect(X+TS-3,Y,3,TS);if(!wn((MW[y-1]||[])[x]))cx.fillRect(X,Y,TS,3);if(!wn((MW[y+1]||[])[x]))cx.fillRect(X,Y+TS-3,TS,3);
  if(c=='W'&&dp>=2&&hash(x,y,7)<.05){const bob=Math.sin(tk/30+x)*1.5;cx.fillStyle='#4fae5a';cx.beginPath();cx.ellipse(X+16,Y+16+bob,9,6,0,0,7);cx.fill();cx.fillStyle='#6fd07a';cx.beginPath();cx.ellipse(X+14,Y+15+bob,5,3,0,0,7);cx.fill();if(hash(x,y,8)<.5){cx.fillStyle='#ff9fc4';cx.beginPath();cx.arc(X+20,Y+14+bob,2.5,0,7);cx.fill()}}
  if(c=='j'&&BR()){cx.fillStyle='#a8742f';cx.fillRect(X,Y+4,TS,TS-8);cx.fillStyle='#6b4318';for(let q=0;q<4;q++)cx.fillRect(X+q*8,Y+4,2,TS-8)}}
 cx.drawImage(bgc,0,0);
 ST.forEach(s=>{if(s.x*TS<CX-60||s.x*TS>CX+VW+60||s.y*TS<CY-80||s.y*TS>CY+VH+60)return;const sx=s.x*TS+16,sy=s.y*TS+16,done=S.sol[s.id]||(s.id=='BOSS1'&&S.sol.B1)||(s.id=='BOSS2'&&S.sol.B2);
  cx.fillStyle=done?'rgba(143,224,143,.55)':'rgba(255,154,77,.45)';cx.beginPath();cx.arc(sx,sy,16+Math.sin(tk/15)*1.5,0,7);cx.fill();
  if(!s.id.startsWith('BOSS')){const q=C.ic[AL[s.id]||s.id];if(q)cx.drawImage(AT,q[0],q[1],q[2],q[3],sx-14,sy-14,28,28)}
  else L.push({y:sy+14,f:()=>{if(s.id=='BOSS1'){const k=C.cat;cx.drawImage(AT,k[0]+48,k[1]+dirRow(sub(b,V(sx,sy)))*48,48,48,sx-40,sy+14-80,80,80)}else{const o=C.og;cx.drawImage(AT,o[0]+((tk/12|0)%4)*32,o[1],32,36,sx-36,sy+14-80,72,81)}}});
  LBL.push([(LB[s.id]||s.id)+(done?' ✓':''),sx,sy+28])});
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=chAt(x,y);if(c=='.'||c=='W'||c=='~'||c=='j'||c=='#'||c=='X'||c=='='||c=='G'||c=='p')continue;const X=x*TS,Y=y*TS,bx=X+16,by=Y+TS;
  if(c=='T'){SHD.push([bx,by-4,24,8]);L.push({y:by,f:()=>drawTree(x,y,by,bx)})}
  else if(c=='b'){SHD.push([bx,by-4,13,5]);L.push({y:by,f:()=>AN(C.fl[5],0,0,32,32,bx,by+2,1.25)})}
  else if(c=='f'){const q=C.fl[(x+y)%5];AN(q,0,0,32,32,bx,by+2,1)}
  else if(c=='H'&&MW[y][x-1]!='H'&&MW[y-1][x]!='H'){const q=C.house;SHD.push([X+48,by+6,50,10]);L.push({y:by+TS,f:()=>AN(q,0,0,q[2],q[3],X+48,by+TS,.88)})}
  else if(c=='k'){SHD.push([bx,by-3,12,4]);L.push({y:by,f:()=>AN(C.cr,0,0,16,24,bx,by,2)})}
  else if(c=='C'){const op=S.brk[x+','+y];SHD.push([bx,by-3,13,4]);L.push({y:by,f:()=>{cx.save();if(op)cx.filter='brightness(.55)';AN(C.ch,0,0,16,16,bx,by,2);cx.restore()}})}
  else if(c=='o'){SHD.push([bx,by-3,12,4]);L.push({y:by,f:()=>AN(C.co,0,0,16,48,bx,by,1.5)})}}
 cx.fillStyle='rgba(0,0,0,.2)';SHD.forEach(s=>{cx.beginPath();cx.ellipse(s[0],s[1],s[2],s[3],0,0,7);cx.fill()});
 GT.forEach((g,i)=>{if(Math.abs(g.cx-CX-VW/2)>VW/2+80||Math.abs(g.cy-CY-VH/2)>VH/2+80)return;drawGate(g,i)});
 CRR.forEach(c=>{if(S.got[c.k])return;const X=c.x*TS;if(X<CX-40||X>CX+VW+40)return;L.push({y:c.y*TS+30,f:()=>AN(C.cj,0,0,C.cj[2],C.cj[3],X+16,c.y*TS+30,1)})});
 FM.forEach(f=>{if(f.z!=S.sc)return;const a=Math.atan2(f.face.y,f.face.x),w=(ZN[f.z].fov||35)*Math.PI/180;cx.fillStyle=`rgba(255,${230-f.al*150|0},90,${.2+f.al*.3})`;cx.beginPath();cx.moveTo(f.p.x,f.p.y);cx.arc(f.p.x,f.p.y,fRange(f),a-w,a+w);cx.closePath();cx.fill()});
 FM.forEach(f=>{if(Math.abs(f.p.x-CX-VW/2)>VW/2+60||Math.abs(f.p.y-CY-VH/2)>VH/2+80)return;L.push({y:f.p.y+14,f:()=>{cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(f.p.x,f.p.y+13,12,4,0,0,7);cx.fill();cx.drawImage(AT,[1,0,1,2][(tk/10|0)%4]*48,64+dirRow(f.face)*96,48,96,f.p.x-26,f.p.y+14-104,52,104);if(f.al>.05&&f.z==S.sc){const t=f.al>.6?'!!':'?';cx.font='bold 24px sans-serif';cx.textAlign='center';cx.fillStyle=f.al>.6?'#ff4040':'#ffd45e';cx.strokeStyle='#000';cx.lineWidth=3;cx.strokeText(t,f.p.x,f.p.y-96);cx.fillText(t,f.p.x,f.p.y-96)}}})});
 NPS.forEach(n=>{const px=n.x*TS+16,py=n.y*TS+16;if(Math.abs(px-CX-VW/2)>VW/2+60||Math.abs(py-CY-VH/2)>VH/2+80)return;const k=C[n.k],bob=(tk/20|0)%2;L.push({y:py+14,f:()=>{cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(px,py+13,13,4,0,0,7);cx.fill();
   if(n.k=='kelly'){const f=C.bi2[(tk/20|0)%C.bi2.length];cx.save();cx.globalAlpha=.55;cx.filter='brightness(.4)';cx.drawImage(AT,f[0],f[1],f[2],f[3],px-f[2]/2,py+14-f[3],f[2],f[3]);cx.restore()}
   else if(n.k=='chick')cx.drawImage(AT,k[0]+bob*16,k[1],16,16,px-20,py+14-40,40,40);
   else if(n.k=='cow')cx.drawImage(AT,k[0]+bob*32,k[1],32,32,px-30,py+14-60,60,60);
   else cx.drawImage(AT,k[0]+48,k[1]+dirRow(sub(b,V(px,py)))*48,48,48,px-30,py+14-60,60,60);
   LBL.push([n.nm,px,py+28])}})});
 PK.forEach(p=>L.push({y:p.y+4,f:()=>{const bob=Math.sin((tk+p.x)/8)*2;if(p.t=='c')coinIc(p.x,p.y-8+bob,6);else heart(p.x,p.y-14+bob,8,true)}}));
 L.push({y:b.y+10,f:()=>{if(inv>0&&((inv/5)|0)%2)return;const mv=!!hop||nrm(vel)>.1,F=mv?C.br2:C.bi2,k=F[hop?Math.min(F.length-1,(hop.t*F.length/hop.n)|0):mv?((tk/6)|0)%F.length:((tk/28)|0)%F.length];
   cx.fillStyle='rgba(0,0,0,.28)';cx.beginPath();cx.ellipse(b.x,b.y+10,Math.max(9,17-hy*.45),Math.max(3,6-hy*.15),0,0,7);cx.fill();cx.save();cx.translate(b.x,b.y+10-hy);const sq=hy/18;
   if(fd=='s'){if(fl===FACES_RIGHT)cx.scale(-1,1);const sc=1.15;cx.scale(1-.07*sq,1+.09*sq);cx.drawImage(AT,k[0],k[1],k[2],k[3],-k[2]*sc/2,-k[3]*sc,k[2]*sc,k[3]*sc)}
   else{const pr=hop?hop.t/hop.n:0,im=RB[fd+(hop?(pr<.18||pr>.88?'c':'a'):'i')],sc=1.3*(fd=='d'?1+.08*sq:1-.07*sq);cx.scale(sc,sc);cx.drawImage(im,-im.width/2,-im.height)}cx.restore()}});
 if(atk)L.push({y:b.y+12,f:()=>{const a=Math.atan2(atk.d.y,atk.d.x),p=atk.t/18,sw=Math.min(1,atk.t/9);cx.save();cx.translate(b.x+atk.d.x*10,b.y-12-hy+atk.d.y*10);cx.lineCap='round';cx.strokeStyle=`rgba(255,255,255,${.95*(1-p)})`;cx.lineWidth=6;cx.beginPath();cx.arc(0,0,26,a-1.2,a-1.2+2.4*sw);cx.stroke();cx.strokeStyle=`rgba(255,226,120,${.8*(1-p)})`;cx.lineWidth=3;cx.beginPath();cx.arc(0,0,20,a-1.1,a-1.1+2.2*sw);cx.stroke();cx.restore()}});
 LBL.push(['Kelly',b.x,b.y-62-hy]);
 L.sort((p,q)=>p.y-q.y).forEach(o=>o.f());
 PT.forEach(p=>{cx.globalAlpha=Math.min(1,p.l/12);cx.fillStyle=p.c;cx.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)});cx.globalAlpha=1;
 LBL.forEach(l=>otxt(l[0],l[1],l[2],l[0]=='Kelly'?13:11));
 if(near&&!paused)otxt('Tekan E',near.x*TS+16,near.y*TS-8,13);
 const op=objPos();if(op&&Math.abs(op.x-CX-VW/2)<VW/2&&Math.abs(op.y-CY-VH/2)<VH/2){const bo=Math.sin(tk/10)*4;cx.fillStyle='#ffd24a';cx.strokeStyle='#745573';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(op.x,op.y-40+bo);cx.lineTo(op.x-9,op.y-54+bo);cx.lineTo(op.x+9,op.y-54+bo);cx.closePath();cx.fill();cx.stroke()}
 cx.restore();
 lighting(indoor);hudDraw(op,CX,CY)}
/* --- cahaya, cuaca, suasana --- */
const dkc=document.createElement('canvas');dkc.width=VW;dkc.height=VH;const dkx=dkc.getContext('2d');
function lighting(indoor){const dl=daylight(),CX=Math.round(camx),CY=Math.round(camy);let dark=indoor?.4:(1-dl)*.62;if(!indoor&&rain())dark=Math.max(dark,.1+.14*dl);else if(!indoor&&S.wx==1)dark=Math.max(dark,.06);
 if(!indoor&&S.wx>=1)for(let i=0;i<4;i++){const x=((tk*.25+i*260)%(VW+500))-250,y=100+i*110+Math.sin(tk/200+i)*20,g=cx.createRadialGradient(x,y,10,x,y,170);g.addColorStop(0,`rgba(20,30,60,${S.wx==2?.2:.13})`);g.addColorStop(1,'rgba(20,30,60,0)');cx.fillStyle=g;cx.fillRect(x-170,y-170,340,340)}
 if(!indoor&&dl>0&&dl<1){const w=1-Math.abs(2*dl-1);cx.fillStyle=`rgba(255,150,70,${.16*w})`;cx.fillRect(0,0,VW,VH)}
 if(dark>.01){dkx.globalCompositeOperation='source-over';dkx.clearRect(0,0,VW,VH);dkx.fillStyle=`rgba(10,14,52,${dark})`;dkx.fillRect(0,0,VW,VH);
  if(dark>.18){const sx=b.x-CX,sy=b.y-CY-10,R=indoor?210:190,g=dkx.createRadialGradient(sx,sy,10,sx,sy,R);dkx.globalCompositeOperation='destination-out';g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.6,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');dkx.fillStyle=g;dkx.fillRect(sx-R,sy-R,R*2,R*2)}
  cx.drawImage(dkc,0,0)}
 if(rain()&&!indoor){while(RD.length<150)RD.push({x:Math.random()*(VW+80),y:Math.random()*VH,s:11+Math.random()*5});cx.strokeStyle='rgba(190,215,255,.55)';cx.lineWidth=1.2;cx.beginPath();RD.forEach(r=>{cx.moveTo(r.x,r.y);cx.lineTo(r.x-3,r.y+9);r.x-=2.2;r.y+=r.s;if(r.y>VH){r.y=-10;r.x=Math.random()*(VW+80)}});cx.stroke()}else if(RD.length)RD.length=0;
 if(!indoor&&!rain()){if(!FF.length)for(let i=0;i<30;i++)FF.push({x:Math.random()*VW,y:Math.random()*VH,a:Math.random()*6,s:.2+Math.random()*.4});
  const nt=1-dl;cx.globalCompositeOperation='lighter';FF.forEach(f=>{f.a+=.02;f.x+=Math.cos(f.a)*f.s-.18;f.y+=Math.sin(f.a*1.3)*f.s;if(f.x<-10)f.x=VW+10;if(f.y<-10)f.y=VH+10;if(f.y>VH+10)f.y=-10;
   if(nt>.3){const al=(.4+.6*Math.sin(f.a*3))*nt,g=cx.createRadialGradient(f.x,f.y,0,f.x,f.y,9);g.addColorStop(0,`rgba(255,240,140,${al})`);g.addColorStop(1,'rgba(255,240,140,0)');cx.fillStyle=g;cx.fillRect(f.x-9,f.y-9,18,18)}
   else if(dl>.6){cx.fillStyle='rgba(255,250,210,.5)';cx.fillRect(f.x,f.y,2,2)}});cx.globalCompositeOperation='source-over'}
 if(!indoor){const g=cx.createLinearGradient(0,0,0,110);g.addColorStop(0,'rgba(214,236,255,.2)');g.addColorStop(1,'rgba(214,236,255,0)');cx.fillStyle=g;cx.fillRect(0,0,VW,110)}
 const v=cx.createRadialGradient(VW/2,VH/2,VH*.45,VW/2,VH/2,VW*.62);v.addColorStop(0,'rgba(30,10,50,0)');v.addColorStop(1,`rgba(30,10,50,${indoor?.5:.32})`);cx.fillStyle=v;cx.fillRect(0,0,VW,VH)}
/* --- HUD di kanvas --- */
function hudDraw(o,CX,CY){
 pan(8,8,176,60);for(let i=0;i<3;i++)heart(26+i*26,17,9,i<S.hp);
 coinIc(24,52,7);txt(String(S.coin||0),36,57,'#4a3049',14);AN(C.cj,0,0,C.cj[2],C.cj[3],86,64,.7);txt(String(S.car||0),98,57,'#4a3049',14);
 cx.fillStyle='#fff';cx.fillRect(138,43,14,16);cx.strokeStyle='#745573';cx.lineWidth=2;cx.strokeRect(138,43,14,16);cx.fillStyle='#745573';cx.fillRect(141,47,8,2);cx.fillRect(141,51,8,2);const pg=PG.filter(p=>p[1].every(k=>S.sol[k])).length;txt(pg+'/'+PG.length,158,57,'#4a3049',13);
 pan(8,74,176,40);sunIc(28,94,S.wx);txt('Hari '+S.day+' · '+clock(),46,90,'#4a3049',13);txt(WX[S.wx]+' '+temp()+'°C',46,106,'#6b4a6b',12);
 const mx=VW-8-GW*2-8,my=8;pan(mx-4,my,GW*2+16,GH*2+34);cx.drawImage(mmc,mx+4,my+6);cx.drawImage(fgc,mx+4,my+6);
 cx.strokeStyle='#745573';cx.lineWidth=2;cx.strokeRect(mx+4,my+6,GW*2,GH*2);
 if(o){const ox=mx+4+o.x/TS*2,oy=my+6+o.y/TS*2;cx.fillStyle='#ffd24a';cx.beginPath();cx.arc(ox,oy,3.5+Math.sin(tk/8),0,7);cx.fill();cx.strokeStyle='#745573';cx.lineWidth=1.5;cx.stroke()}
 const pxm=mx+4+b.x/TS*2,pym=my+6+b.y/TS*2;cx.fillStyle=tk%40<28?'#fff':'#ff5a6a';cx.beginPath();cx.arc(pxm,pym,3,0,7);cx.fill();cx.strokeStyle='#4a3049';cx.lineWidth=1.5;cx.stroke();
 txt(ZN[S.sc].n,mx+4,my+GH*2+24,'#4a3049',12);
 const oy2=my+GH*2+42,lines=wrap(OTX(objI()),24);pan(mx-4,oy2,GW*2+16,22+lines.length*15);txt('Misi',mx+6,oy2+16,'#d9591a',13);lines.forEach((l,k)=>txt(l,mx+6,oy2+32+k*15,'#4a3049',11.5));
 if(o){const sx=o.x-CX,sy=o.y-CY;if(sx<20||sx>VW-20||sy<20||sy>VH-20){const a=Math.atan2(sy-VH/2,sx-VW/2),R=Math.min((VW/2-50)/Math.abs(Math.cos(a)||1e-6),(VH/2-50)/Math.abs(Math.sin(a)||1e-6));let ax=VW/2+Math.cos(a)*R,ay=VH/2+Math.sin(a)*R;if(ax<200&&ay<130)ay=134;if(ax>VW-210&&ay<240)ax=VW-214;cx.save();cx.translate(ax,ay);cx.rotate(a);cx.fillStyle='#ffd24a';cx.strokeStyle='#745573';cx.lineWidth=3;cx.beginPath();cx.moveTo(14,0);cx.lineTo(-8,-10);cx.lineTo(-4,0);cx.lineTo(-8,10);cx.closePath();cx.fill();cx.stroke();cx.restore();otxt(Math.round(Math.hypot(o.x-b.x,o.y-b.y)/TS)+' m',ax-Math.cos(a)*22,ay-Math.sin(a)*22+4,11)}}
 if(bn){const p=bn.t,al=p<20?p/20:p>170?(200-p)/30:1,w=330;cx.globalAlpha=Math.max(0,al);pan(VW/2-w/2-60,126,w,54);txt(bn.a,VW/2-60,150,'#4a3049',19,'center');txt(bn.b,VW/2-60,170,'#6b4a6b',12,'center');cx.globalAlpha=1}
 if(tk<900){cx.globalAlpha=Math.min(1,(900-tk)/120);cx.fillStyle='rgba(74,48,73,.82)';rr(VW/2-215,VH-34,430,24,10);cx.fill();txt('WASD lompat · Shift mengendap · E bicara/buka · Spasi serang · M peta',VW/2,VH-17,'#fff6dc',12,'center');cx.globalAlpha=1}
 const al=Math.max(0,...FM.filter(f=>f.z==S.sc).map(f=>f.al));if(al>.02){cx.fillStyle='rgba(74,48,73,.8)';rr(VW/2-60,VH-62,120,14,6);cx.fill();cx.fillStyle=al>.6?'#ff4040':'#ffd45e';rr(VW/2-58,VH-60,116*al,10,4);cx.fill()}}
/* --- peta besar --- */
function bigMap(){if(paused)return;open('<h3>Peta Lembah</h3><canvas id="bm" width="'+GW*4+'" height="'+GH*4+'" style="width:100%;image-rendering:pixelated;border:3px solid #745573;border-radius:10px;background:#1d1a2e"></canvas><div class="bt"><button class="g x">Tutup</button></div>');
 const c=$('bm'),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(mmc,0,0,GW*4,GH*4);g.drawImage(fgc,0,0,GW*4,GH*4);g.font='bold 13px sans-serif';g.textAlign='center';
 ZN.forEach((z,i)=>{if(!S.seen['z'+i])return;const x=(z.r[0]+z.r[2])/2*4,y=(z.r[1]+z.r[3])/2*4;g.lineWidth=3;g.strokeStyle='#000';g.strokeText(z.n,x,y);g.fillStyle='#fff';g.fillText(z.n,x,y)});
 const o=objPos();g.fillStyle='#ffd24a';g.beginPath();g.arc(o.x/TS*4,o.y/TS*4,5,0,7);g.fill();g.strokeStyle='#745573';g.stroke();
 g.fillStyle='#ff5a6a';g.beginPath();g.arc(b.x/TS*4,b.y/TS*4,6,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}
/* --- loop dan masukan --- */
let lastT=0,acc=0;function loop(t){requestAnimationFrame(loop);if(!lastT)lastT=t;acc+=Math.min(100,t-lastT);lastT=t;let n=0;while(acc>=16.667&&n<5){step();acc-=16.667;n++}draw()}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k=='escape')return window.BTL?0:close();if(paused)return;K[k]=1;if(k=='e')act();if(k==' '||k=='j')tryAttack();if(k=='m')bigMap();if(k.startsWith('arrow')||k==' ')e.preventDefault()});
addEventListener('keyup',e=>K[e.key.toLowerCase()]=0);
document.querySelectorAll('#pad button').forEach(e=>{const k=e.dataset.k;e.onpointerdown=()=>{K[k]=1;if(k=='e')act();if(k=='j')tryAttack()};e.onpointerup=e.onpointerleave=()=>K[k]=0});
$('nbk').onclick=()=>{if(!paused)nbook()};
if(S.fin)setTimeout(()=>showEnd(S.fin==2),400);
$('rs').onclick=()=>{try{localStorage.removeItem('vv3')}catch(e){}location.reload()};
(function init(){GT.forEach((g,i)=>GOPEN[i]=!!(GOAL[g.z]&&GOAL[g.z]()));
 if(S.px&&S.py){b=V(S.px,S.py);if(hit(b.x,b.y))b=V(ZN[0].s[0]*TS+16,ZN[0].s[1]*TS+16)}
 const zi=zoneAtPx(b.x,b.y);S.sc=zi<0?0:zi;snapCam();chips();reveal();
 if(!S.seen['z'+S.sc]){S.seen['z'+S.sc]=1;intro()}
 const go=()=>{paintBG();requestAnimationFrame(loop)};if(AT.complete&&AT.naturalWidth)go();else AT.onload=go})();
