/* Privie: the living store. A deterministic isometric scene: draw(t) paints the store at time t.
   Shoppers walk in through the gate (the Privie bar). Their name tags are covered at the door.
   Every associate has an agent that reads the moment (pace, path, how a shopper reacts to each option),
   all plugged into the store brain, and nothing about who anyone is goes past the gate. */
(function(){
const C30=Math.cos(Math.PI/6),S30=.5,W=16,D=12;
const COL={abyss:"#04111A",night:"#0B2433",teal:"#1FB5A6",signal:"#7CF7EC",mist:"#EAF0F2",ember:"#F2874A",slate:"#8DA2AD"};
const hh=k=>{const x=Math.sin(k*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),seg=(t,a,b)=>cl((t-a)/(b-a)),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,oc=x=>1-Math.pow(1-x,3),lerp=(a,b,p)=>a+(b-a)*p;
const NAMES=["Maya E.","Omar K.","Lena P.","Jun W.","Grace O.","Mateo R.","Priya N.","Leo B.","Zara H.","Eli M.","Nora S.","Kofi A.","Ines V.","Ravi D.","Hana T.","Theo L.","Yara C.","Sam J.","Iris F.","Dev G.","Clara Q.","Amir Z.","Ruth Y.","Luca I."];
const WANTS=["Trail shoes, size 10","Rain jacket under $200","A gift for a nurse","Black dress, size 6","A quiet coffee grinder","Toddler rain boots","Linen sheets, queen","Headphones for the gym","A tent for 4","Wool socks for hiking","A lamp for reading","Cleats, youth size 4","A blender for ice","A carry on bag","Sunscreen for kids","A desk chair"];
const AG=[
 {k:"floor",n:"Floor associate's agent",uses:"Pace, picks, what she does with each option",never:"Who she is, or any guess about her",tasks:["Read her reaction to 3 trail shoes","Read his reaction to 2 rain jackets","Read their reaction to 3 gift ideas","Read her reaction to 2 black dresses"]},
 {k:"check",n:"Checkout associate's agent",uses:"The basket",never:"Who paid",tasks:["Count the sale toward true conversion","Pack the boots and say thanks","Count the sale toward true conversion"]},
 {k:"stock",n:"Stockroom associate's agent",uses:"On hand counts, the back room, nearby stores, deliveries due",never:"Who bought what",tasks:["Size 10 wide: 4 in back, 2 at the mall store","Move 12 rain jackets to the floor","Thursday truck: 40 boots, 3 sizes short"]},
 {k:"reg",n:"Register associate's agent",uses:"Proof the payment is good",never:"The card number",tasks:["Check the payment at register 2","Check the payment at register 2","Flag an odd return for a manager"]},
 {k:"aisle",n:"Aisle associate's agent",uses:"Where people stop, for how long, and what sells through",never:"Whose footsteps",tasks:["Aisle 3: 40 stopped, 3 bought","Boots: 62% sold through, refill the wall","Move new arrivals up front"]},
 {k:"door",n:"Door associate's agent",uses:"Pace and path at the door",never:"A name or a face",tasks:["Read who wants help and who is just looking","Read who is in a rush","Read who wants help and who is just looking"]},
 {k:"dock",n:"Dock associate's agent",uses:"Shipment records",never:"Supplier secrets",tasks:["Check in 12 cartons","Confirm the Tuesday truck","Trace a pallet to its farm"]},
 {k:"sign",n:"Display associate's agent",uses:"How many look, and for how long",never:"Who looked",tasks:["Rain gear sign: 22 looked, 6 stopped","Boots window: most stop, few come in","Gift table: busy at lunch"]},
 {k:"fit",n:"Fitting room associate's agent",uses:"Time in the room, items tried",never:"A body size, a face, or a guess about either",tasks:["Read the try on: bring a size up","Read the try on: show the blue","Read the try on: offer help"]},
 {k:"brain",n:"The store brain",uses:"Inventory, 30 day prices, sales, promos, deliveries, the layout, the area, local events",never:"Anyone's identity",tasks:["GTX boots: $139, lowest in 30 days","Rain gear: 9 days of stock left","Game day at 7: jerseys up front","True conversion today: 31%"]}];
const ST=[[8,4.6,0],[13.9,9.5,0],[2.6,2.2,0],[13.9,7.1,0],[11.9,5.9,0],[2.7,10.4,0],[14.1,1.2,0],[9.6,11.3,0],[1.5,8.3,0],[8,6,3.5]];
// static scenery
const SH=[0,1,2].map(i=>({x:5,y:3.2+i*2.6,w:6,d:.8,h:1.25,t:"shelf",i}));
const CO=[{x:12.6,y:6.2,w:1.15,d:.7,h:.85,t:"counter"},{x:12.6,y:8.7,w:1.15,d:.7,h:.85,t:"counter"}];
const BX=[[.7,.8,0],[1.5,.8,0],[.7,1.6,0],[1.5,1.6,0],[.7,.8,.7],[1.5,.8,.7],[.7,1.6,.7],[2.3,.8,0],[.7,2.4,0]].map(([x,y,z])=>({x,y,z,w:.7,d:.7,h:.68,t:"box"}));
const PA=[[12.6,.5],[13.7,.5],[14.8,.5]].map(([x,y])=>({x,y,w:.95,d:.95,h:.45,t:"pallet"}));
const MI={x:.45,y:7.4,w:.14,d:1.8,h:2.1,t:"mirror"},DESK={x:1.9,y:9.7,w:1.4,d:.7,h:.85,t:"counter"},SIGN={x:8.8,y:11.1,w:1.6,d:.14,h:1.4,z:.5,t:"sign"};
const GATE={x0:4.2,x1:7.0,y:12,h:2.3};
const SPEED=1.75,GAP=1.7;
function shopper(k){if(shopper.c[k])return shopper.c[k];
 const ts=k*GAP+hh(k)*.7,x0=4.9+hh(k+1)*1.3,a=hh(k+2)<.5?0:1,ay=a?7.5:4.9,ax=5.7+hh(k+3)*4.4,fit=hh(k+4)<.2,lane=a?9.9:7.4,buy=k%4===0||(k%4===2&&hh(k+8)<.5);
 const pts=[[x0,15.5,0],[x0,12,0],[x0,10.6,0]];if(fit)pts.push([1.9,8.6,1.6]);pts.push([4.4,ay,0],[ax,ay,2.4],[12.1,ay,0],[12.2,lane,0]);if(buy)pts.push([13.2,lane,1.5]);pts.push([16.6,lane,0],[19.5,lane,0]);
 let t=ts;const seg_=[];for(let i=0;i<pts.length;i++){if(i){const p=pts[i-1],q=pts[i],dt=Math.hypot(q[0]-p[0],q[1]-p[1])/SPEED;seg_.push({a:p,b:q,t0:t,t1:t+dt,mv:1});t+=dt}if(pts[i][2]>0){seg_.push({a:pts[i],b:pts[i],t0:t,t1:t+pts[i][2],mv:0,i});t+=pts[i][2]}}
 const tg=seg_[0].t1,dw=seg_.find(s=>!s.mv&&s.a[0]===ax),co=seg_.find(s=>!s.mv&&s.a[0]===13.2),ft=fit?seg_.find(s=>!s.mv&&s.a[0]===1.9):null;
 return shopper.c[k]={k,ts,te:t,seg:seg_,tg,dw,co,ft,buy,name:NAMES[(k*5+3)%NAMES.length],want:WANTS[Math.floor(hh(k+6)*WANTS.length)],pts:Math.round(40+hh(k+7)*16)*5}}
shopper.c={};
const posAt=(s,t)=>{for(const g of s.seg)if(t<=g.t1){const p=g.mv?io(seg(t,g.t0,g.t1))*0+seg(t,g.t0,g.t1):0;return [lerp(g.a[0],g.b[0],p),lerp(g.a[1],g.b[1],p),g.mv]}const l=s.seg[s.seg.length-1];return [l.b[0],l.b[1],0]};
const active=t=>{const out=[];const k1=Math.floor(t/GAP)+1;for(let k=Math.max(0,k1-14);k<=k1;k++){const s=shopper(k);if(t>=s.ts&&t<=s.te)out.push(s)}return out};
const kAfter=(t0,t1,f)=>{let n=0;for(let k=Math.max(0,Math.floor(t0/GAP)-14);k<=Math.floor(t1/GAP)+1;k++){const s=shopper(k);if(f(s))n++}return n};
function make(canvas,o={}){
 const ctx=canvas.getContext("2d");let cw=0,ch=0,dpr=1,u=40,ox=0,oy=0,hover=-1,sel=-1;const scr=[];
 const opt=Object.assign({anchor:[.5,.54],zoom:1,center:[8,6.5],privacyAt:()=>true,since:0,chips:true,labels:false},o);
 const glow=document.createElement("canvas");glow.width=glow.height=128;{const g=glow.getContext("2d"),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,"rgba(124,247,236,.9)");r.addColorStop(.25,"rgba(124,247,236,.35)");r.addColorStop(1,"rgba(124,247,236,0)");g.fillStyle=r;g.fillRect(0,0,128,128)}
 const eglow=document.createElement("canvas");eglow.width=eglow.height=128;{const g=eglow.getContext("2d"),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,"rgba(242,135,74,.8)");r.addColorStop(1,"rgba(242,135,74,0)");g.fillStyle=r;g.fillRect(0,0,128,128)}
 function size(w,h,d){dpr=d||Math.min(2,window.devicePixelRatio||1);cw=w;ch=h;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 const P=(x,y,z=0)=>[ox+(x-y)*C30*u,oy+(x+y)*S30*u-z*u*.86];
 function cam(c){const z=(c&&c.zoom)||opt.zoom,an=(c&&c.anchor)||opt.anchor,ce=(c&&c.center)||opt.center;u=Math.min(cw/25,ch/15.5)*z;ox=0;oy=0;const p=P(ce[0],ce[1],0);ox=cw*an[0]-p[0];oy=ch*an[1]-p[1]}
 const poly=(pts,fill,stroke,lw=1)=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}};
 const spr=(img,x,y,r,a)=>{if(a<=0)return;ctx.globalAlpha=a;ctx.drawImage(img,x-r,y-r,r*2,r*2);ctx.globalAlpha=1};
 function prism(b,top,left,right,edge,ea=1){const z=b.z||0,x=b.x,y=b.y,w=b.w,d=b.d,h=b.h;
  const A=P(x,y,z+h),B=P(x+w,y,z+h),Cc=P(x+w,y+d,z+h),Dd=P(x,y+d,z+h),Bb=P(x+w,y,z),Cb=P(x+w,y+d,z),Db=P(x,y+d,z);
  poly([Dd,Cc,Cb,Db],left);poly([Cc,B,Bb,Cb],right);poly([A,B,Cc,Dd],top);
  ctx.globalAlpha=ea;ctx.strokeStyle=edge;ctx.lineWidth=Math.max(1,u*.02);ctx.beginPath();[[A,B],[B,Cc],[Cc,Dd],[Dd,A],[Cc,Cb],[Dd,Db],[B,Bb],[Db,Cb],[Cb,Bb]].forEach(([p,q])=>{ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1])});ctx.stroke();ctx.globalAlpha=1;return {A,B,Cc,Dd,Bb,Cb,Db}}
 function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
 const fs=()=>cl(u*.21,10.5,22);
 function chip(x,y,txt,a,kind){if(a<=.01||!opt.chips)return;const s=fs();ctx.font=kind==="want"?`italic ${s*1.25}px "Instrument Serif",Georgia,serif`:`500 ${s}px "Geist Mono",ui-monospace,monospace`;
  const tw=ctx.measureText(txt).width,ph=s*(kind==="want"?1.9:1.95),pw=tw+s*1.5;let bx=x-pw/2,by=y-ph;
  ctx.globalAlpha=a;rr(bx,by,pw,ph,s*.4);ctx.fillStyle=kind==="ember"?"rgba(60,24,8,.82)":"rgba(5,22,30,.82)";ctx.fill();ctx.strokeStyle=kind==="ember"?"rgba(242,135,74,.85)":"rgba(124,247,236,.55)";ctx.lineWidth=Math.max(1,s*.08);ctx.stroke();
  ctx.fillStyle=kind==="ember"?"#FFC7A3":kind==="want"?"#fff":"#AFF7F0";ctx.textBaseline="middle";ctx.fillText(txt,bx+s*.75,by+ph/2+(kind==="want"?s*.05:s*.04));ctx.globalAlpha=1}
 function tag(x,y,txt,red,a){// a name tag; red 0..1 covers it with the bar
  if(a<=.01)return;const s=fs();ctx.font=`500 ${s}px "Geist Mono",ui-monospace,monospace`;const tw=ctx.measureText(txt).width,ph=s*1.8,pw=tw+s*1.3,bx=x-pw/2,by=y-ph;
  ctx.globalAlpha=a*(1-cl((red-1)*3));rr(bx,by,pw,ph,s*.35);ctx.fillStyle="rgba(60,24,8,.85)";ctx.fill();ctx.strokeStyle="rgba(242,135,74,.9)";ctx.lineWidth=Math.max(1,s*.08);ctx.stroke();ctx.fillStyle="#FFC7A3";ctx.textBaseline="middle";ctx.fillText(txt,bx+s*.65,by+ph/2+s*.04);
  if(red>0){const r=Math.min(1,red),k=io(cl(red-1)),Wt=u*.42,Ht=u*.1,w0=pw*r+4,ww=lerp(w0,Wt,k),xx=lerp(bx-2,x-Wt/2,k),hh_=lerp(ph+2,Ht,k),yy=lerp(by-1,y-u*.06,k);ctx.globalAlpha=a;rr(xx,yy,ww,hh_,Math.min(s*.3,hh_/2));ctx.fillStyle=COL.teal;ctx.fill();spr(glow,bx+pw*r,by+ph/2,s*2.2,.5*a*(red<1?1:0))}ctx.globalAlpha=1}
 function beam(a,b,t,al,col="124,247,236"){if(al<=.01)return;const g=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);g.addColorStop(0,`rgba(${col},${.9*al})`);g.addColorStop(1,`rgba(${col},${.25*al})`);
  ctx.strokeStyle=g;ctx.lineWidth=Math.max(1.2,u*.035);ctx.setLineDash([u*.12,u*.1]);ctx.lineDashOffset=-t*u*.9;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.setLineDash([]);
  ctx.globalCompositeOperation="lighter";spr(glow,b[0],b[1],u*.35,al*.8);ctx.globalCompositeOperation="source-over"}
 // agent positions and events at time t
 function agentState(t){const S=ST.map(s=>s.slice()),ev=AG.map(()=>({on:0,txt:"",tgt:null,task:0,prog:0}));const act=active(t);
  // shopping agent follows the newest shopper browsing an aisle
  {let cur=null,prev=null;const k1=Math.floor(t/GAP)+1;const list=[];for(let k=Math.max(0,k1-16);k<=k1;k++){const s=shopper(k);if(s.dw&&s.dw.t0-.6<=t)list.push(s)}list.sort((a,b)=>a.dw.t0-b.dw.t0);cur=list[list.length-1];prev=list[list.length-2];
   if(cur){const tg=s=>[s.dw.a[0]+.55,s.dw.a[1]-.45];const p=io(seg(t,cur.dw.t0-.6,cur.dw.t0+.2)),A=prev?tg(prev):[ST[0][0],ST[0][1]],B=tg(cur);S[0]=[lerp(A[0],B[0],p),lerp(A[1],B[1],p),0];
    if(t<cur.dw.t1+.2){ev[0]={on:cl(Math.min(seg(t,cur.dw.t0+1.0,cur.dw.t0+1.3),seg(cur.dw.t1+.2,cur.dw.t1-.2,cur.dw.t1+.2))),txt:["Held option 2 longest. Lead with it.","Put it back fast. Show another.","Kept your pick. Offer the wide fit.","Checked the tag twice. Show the $119 pair."][cur.k%4],tgt:cur,task:cur.k%4,prog:seg(t,cur.dw.t0,cur.dw.t1)}}else ev[0]={on:0,txt:"",tgt:null,task:cur.k%4,prog:1}}}
  for(const s of act){
   if(s.co&&t>=s.co.t0-.1&&t<=s.co.t1+.1){const p=seg(t,s.co.t0,s.co.t1);ev[3]={on:cl(Math.min(seg(t,s.co.t0-.1,s.co.t0+.25),seg(s.co.t1+.1,s.co.t1-.25,s.co.t1+.1))),txt:"Payment OK. Card never seen.",tgt:s,task:s.k%2,prog:p};
    if(t>s.co.t0+.5)ev[1]={on:cl(Math.min(seg(t,s.co.t0+.5,s.co.t0+.8),seg(s.co.t1+.1,s.co.t1-.25,s.co.t1+.1))),txt:["Sold. True conversion up.","No rush. Happy to chat.","Sold. True conversion up."][s.k%3],tgt:s,task:s.k%3,prog:seg(t,s.co.t0+.5,s.co.t1)}}
   if(s.ft&&t>=s.ft.t0-.1&&t<=s.ft.t1+.1)ev[8]={on:cl(Math.min(seg(t,s.ft.t0-.1,s.ft.t0+.25),seg(s.ft.t1+.1,s.ft.t1-.25,s.ft.t1+.1))),txt:["Asked for a size up. Bring it.","Held up the blue twice. Show it.","Third try on. Ask if she wants help."][s.k%3],tgt:s,task:0,prog:seg(t,s.ft.t0,s.ft.t1)};
   if(t>=s.tg+.3&&t<=s.tg+2.1)ev[5]={on:cl(Math.min(seg(t,s.tg+.3,s.tg+.6),seg(s.tg+2.1,s.tg+1.8,s.tg+2.1))),txt:["In a rush: 3 min. Boots first.","Just looking. Give space.","Wants help. Go now."][s.k%3],tgt:s,task:s.k%3,prog:seg(t,s.tg+.3,s.tg+2.1)}}
  const per=(i,P_,d,dur,txt,tasks)=>{const n=Math.floor((t-d)/P_),t0=n*P_+d,p=seg(t,t0,t0+dur);if(t>=t0&&t<=t0+dur){ev[i]={on:cl(Math.min(seg(t,t0,t0+.35),seg(t0+dur,t0+dur-.35,t0+dur))),txt:txt[((n%txt.length)+txt.length)%txt.length],tgt:null,task:((n%tasks)+tasks)%tasks,prog:p,n}}else ev[i]={on:0,txt:"",tgt:null,task:((n%tasks)+tasks)%tasks,prog:seg(t,t0,t0+dur),n}};
  per(2,6.4,.8,2.6,["10 wide: 4 in back, 2 nearby","12 rain jackets out","Truck Thursday: 40 boots"],3);
  per(6,7.6,2.2,2.4,["12 cartons checked in","Tuesday truck confirmed","Pallet traced to its farm"],3);
  per(4,5.2,3.1,1.8,["Aisle 3: 40 stop, 3 buy","Boots: 62% sold through","New arrivals: most stops"],3);
  per(7,8.2,1.4,2.4,["Rain gear sign: 22 looked","Boots window: 9 of 10 stop","Gift table: busy at lunch"],3);
  per(9,9.4,4.6,2.6,["GTX boots: lowest price in 30 days","Rain gear: 9 days of stock left","Game day at 7: jerseys up front","True conversion today: 31%"],4);
  S[9]=[8+Math.cos(t*.35)*1.2,6+Math.sin(t*.35)*1.2,3.4+Math.sin(t*1.3)*.15];
  return {S,ev,act}}
 function draw(t,c){cam(c);const pa=opt.privacyAt;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,cw,ch);
  const fade=c&&c.fade!=null?c.fade:1,build=c&&c.build!=null?c.build:1,agentsOn=c&&c.agents!=null?c.agents:1,gb=c&&c.gateBar!=null?c.gateBar:1;
  if(fade<=0)return;ctx.globalAlpha=1;
  // floor
  const F=[P(0,0),P(W,0),P(W,D),P(0,D)];
  ctx.save();ctx.globalAlpha=fade;
  const fg=ctx.createLinearGradient(F[0][0],F[0][1],F[2][0],F[2][1]);fg.addColorStop(0,"rgba(13,52,62,.95)");fg.addColorStop(1,"rgba(6,26,34,.95)");poly(F,fg,"rgba(124,247,236,.35)",Math.max(1,u*.025));
  ctx.lineWidth=Math.max(.6,u*.012);for(let i=1;i<W;i++){const a=P(i,0),b=P(i,D);ctx.strokeStyle=i%4?"rgba(124,247,236,.07)":"rgba(124,247,236,.14)";ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
  for(let j=1;j<D;j++){const a=P(0,j),b=P(W,j);ctx.strokeStyle=j%4?"rgba(124,247,236,.07)":"rgba(124,247,236,.14)";ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
  poly([P(0,0),P(4.3,0),P(4.3,4.2),P(0,4.2)],"rgba(31,181,166,.07)");poly([P(12.2,0),P(16,0),P(16,2.2),P(12.2,2.2)],null,null);
  for(let i=0;i<7;i++){const x=12.3+i*.55;poly([P(x,0),P(x+.25,0),P(x+.25,.3),P(x,.3)],"rgba(124,247,236,.18)")}
  // back walls
  const wall=(p0,p1,n)=>{const H=2.6*build;poly([P(...p0,0),P(...p1,0),P(...p1,H),P(...p0,H)],"rgba(124,247,236,.035)");ctx.strokeStyle="rgba(124,247,236,.45)";ctx.lineWidth=Math.max(1,u*.02);const a=P(...p0,H),b=P(...p1,H);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
   ctx.strokeStyle="rgba(124,247,236,.08)";for(let i=1;i<n;i++){const f=i/n,x=lerp(p0[0],p1[0],f),y=lerp(p0[1],p1[1],f),q=P(x,y,0),r=P(x,y,H);ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(r[0],r[1]);ctx.stroke()}};
  wall([0,D],[0,0],6);wall([0,0],[W,0],8);
  // traffic: each shopper leaves a short trail on the floor
  if(build>=1){ctx.globalCompositeOperation="lighter";for(const s of active(t)){if(t<s.tg)continue;for(let k=1;k<=14;k++){const tt=t-k*.2;if(tt<s.tg)break;const q=posAt(s,tt),pp=P(q[0],q[1],0);spr(glow,pp[0],pp[1],u*.22,.2*(1-k/15)*fade)}}ctx.globalCompositeOperation="source-over"}
  // objects, sorted by depth
  const {S,ev,act}=agentState(t);const objs=[];
  const glass=(b,hot)=>{const h0=b.h;b.h=h0*build;prism(b,hot?"rgba(60,170,170,.5)":"rgba(40,110,120,.42)","rgba(10,40,50,.78)","rgba(16,62,74,.78)","rgba(124,247,236,.55)");b.h=h0};
  SH.forEach(b=>objs.push({d:b.x+b.w/2+b.y+b.d/2,f:()=>{glass(b);if(build<1)return;const pr=ev[4],n=pr.n||0;for(let i=0;i<10;i++){const x=b.x+.3+i*.56,y=b.y+b.d;const lit=pr.on>0&&((i+n+b.i)%4===0);
     for(let r=0;r<2;r++){const p=P(x,y,.35+r*.45);ctx.fillStyle=["#F2874A","#7CF7EC","#EAF0F2","#1FB5A6","#C9D2D8"][(i*3+r+b.i)%5];ctx.globalAlpha=.75;ctx.fillRect(p[0]-u*.09,p[1]-u*.14,u*.18,u*.15);ctx.globalAlpha=1}
     const q=P(x+.12,y,.12);ctx.fillStyle=lit?"#7CF7EC":"rgba(124,247,236,.35)";ctx.fillRect(q[0]-u*.07,q[1]-u*.04,u*.14,u*.05);if(lit){ctx.globalCompositeOperation="lighter";spr(glow,q[0],q[1],u*.3,pr.on);ctx.globalCompositeOperation="source-over"}}}}));
  CO.forEach(b=>objs.push({d:b.x+b.w/2+b.y+b.d/2,f:()=>glass(b)}));objs.push({d:DESK.x+DESK.y+1,f:()=>glass(DESK)});
  BX.forEach(b=>objs.push({d:b.x+b.y+.7+(b.z||0)*.1,f:()=>{const h0=b.h;b.h=h0*build;prism(b,"rgba(120,90,60,.55)","rgba(50,36,24,.85)","rgba(78,56,36,.85)","rgba(242,180,120,.35)");b.h=h0}}));
  PA.forEach(b=>objs.push({d:b.x+b.y+1,f:()=>{const h0=b.h;b.h=h0*build;prism(b,"rgba(60,80,90,.6)","rgba(20,30,36,.85)","rgba(30,44,52,.85)","rgba(124,247,236,.25)");b.h=h0}}));
  objs.push({d:MI.x+MI.y+1,f:()=>{const on=ev[8].on;const h0=MI.h;MI.h=h0*build;prism(MI,`rgba(180,240,240,${.25+on*.4})`,`rgba(124,247,236,${.12+on*.35})`,`rgba(124,247,236,${.18+on*.3})`,"rgba(124,247,236,.8)");MI.h=h0}});
  objs.push({d:SIGN.x+SIGN.y+1,f:()=>{const on=ev[7].on,h0=SIGN.h;SIGN.h=h0*build;const p0=P(SIGN.x+SIGN.w/2,SIGN.y+.07,0),p1=P(SIGN.x+SIGN.w/2,SIGN.y+.07,SIGN.z);ctx.strokeStyle="rgba(124,247,236,.5)";ctx.lineWidth=Math.max(1,u*.04);ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.lineTo(p1[0],p1[1]);ctx.stroke();
    const k=prism(SIGN,"rgba(124,247,236,.4)",`rgba(20,90,96,${.85})`,"rgba(10,40,50,.9)","rgba(124,247,236,.8)");SIGN.h=h0;if(build<1)return;
    ctx.save();ctx.beginPath();[k.Dd,k.Cc,k.Cb,k.Db].forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.clip();
    for(let i=0;i<5;i++){const f=((t*.25+i/5)%1),y=SIGN.z+SIGN.h*(1-f),a=P(SIGN.x+.15,SIGN.y+.14,y),b=P(SIGN.x+SIGN.w*(.4+.5*hh(i+Math.floor(t*.25))),SIGN.y+.14,y);ctx.strokeStyle=`rgba(124,247,236,${.25+on*.5})`;ctx.lineWidth=u*.07;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}ctx.restore()}});
  // moving boxes: stock to shelf, truck to dock
  {const e=ev[2];if(e.on>0||e.prog>0&&e.prog<1){const p=io(e.prog),x=lerp(2.6,6+((e.n||0)%3)*1.6,p),y=lerp(2.6,3.0,p);objs.push({d:x+y,f:()=>prism({x:x-.25,y:y-.25,z:.15+Math.sin(p*Math.PI)*.6,w:.5,d:.5,h:.45},"rgba(150,110,70,.75)","rgba(60,42,26,.9)","rgba(92,66,40,.9)","rgba(242,180,120,.5)")})}}
  {const e=ev[6];if(e.prog>0&&e.prog<1){const p=io(e.prog),x=lerp(17.5,13.2,p);objs.push({d:x+1.6,f:()=>prism({x,y:1.25,w:.9,d:.9,h:.6},"rgba(150,110,70,.75)","rgba(60,42,26,.9)","rgba(92,66,40,.9)","rgba(242,180,120,.5)")})}}
  // gate posts
  const gateFlash=act.reduce((m,s)=>Math.max(m,1-cl(Math.abs(t-s.tg)/.35)),0);
  objs.push({d:GATE.x0+GATE.y-.2,f:()=>prism({x:GATE.x0-.09,y:GATE.y-.09,w:.18,d:.18,h:GATE.h*build},"rgba(124,247,236,.6)","rgba(20,80,86,.9)","rgba(30,100,106,.9)","rgba(124,247,236,.7)")});
  objs.push({d:GATE.x1+GATE.y+.3,f:()=>prism({x:GATE.x1-.09,y:GATE.y-.09,w:.18,d:.18,h:GATE.h*build},"rgba(124,247,236,.6)","rgba(20,80,86,.9)","rgba(30,100,106,.9)","rgba(124,247,236,.7)")});
  // shoppers
  for(const s of act){const [x,y,mv]=posAt(s,t);objs.push({d:x+y+.05,s,x,y,mv,f:null})}
  // agents
  S.forEach((p,i)=>objs.push({d:p[0]+p[1]+(i===9?40:0)+.02,a:i,p}));
  objs.sort((a,b)=>a.d-b.d);
  // gate curtain under people crossing: draw before objects with y>12
  const curtain=()=>{const H=GATE.h*build,a=P(GATE.x0,GATE.y,0),b=P(GATE.x1,GATE.y,0),c=P(GATE.x1,GATE.y,H),d=P(GATE.x0,GATE.y,H);
   poly([a,b,c,d],`rgba(31,181,166,${.08+gateFlash*.22})`);ctx.save();ctx.beginPath();[a,b,c,d].forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.clip();
   ctx.strokeStyle=`rgba(124,247,236,${.12+gateFlash*.4})`;ctx.lineWidth=Math.max(.6,u*.012);for(let i=0;i<14;i++){const z=((i/14+t*.12)%1)*H,p=P(GATE.x0,GATE.y,z),q=P(GATE.x1,GATE.y,z);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke()}ctx.restore()};
  if(gateFlash>0){const g0=P((GATE.x0+GATE.x1)/2,GATE.y,0);ctx.strokeStyle=`rgba(124,247,236,${gateFlash*.6})`;ctx.lineWidth=Math.max(1,u*.03);ctx.beginPath();ctx.ellipse(g0[0],g0[1],u*(2.6-gateFlash*1.2)*C30,u*(2.6-gateFlash*1.2)*S30,0,0,7);ctx.stroke()}
  let curtainDone=false;scr.length=0;
  for(const o of objs){if(!curtainDone&&o.d>GATE.x0+GATE.y+.6){curtain();curtainDone=true}
   if(o.f){o.f();continue}
   if(o.s){const s=o.s,[sx,sy]=P(o.x,o.y,0);const fin=cl(Math.min(seg(t,s.ts,s.ts+.4),seg(s.te,s.te-.6,s.te)));if(fin<=0)continue;ctx.globalAlpha=fin*fade;
    ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(sx,sy,u*.28,u*.14,0,0,7);ctx.fill();
    const bob=o.mv?Math.abs(Math.sin((t-s.ts)*7))*u*.04:0,bh=u*.72,bw=u*.3,top=sy-bh-u*.1-bob;
    const g=ctx.createLinearGradient(sx-bw/2,0,sx+bw/2,0);g.addColorStop(0,"#C9D6DC");g.addColorStop(1,"#F4F8F9");rr(sx-bw/2,top,bw,bh,bw/2);ctx.fillStyle=g;ctx.fill();
    ctx.beginPath();ctx.arc(sx,top-u*.17,u*.15,0,7);ctx.fillStyle="#F4F8F9";ctx.fill();ctx.globalAlpha=1;
    o.head=[sx,top-u*.34];o.feet=[sx,sy];continue}
   const i=o.a,p=o.p,[ax,ay]=P(p[0],p[1],p[2]),e=ev[i],on=Math.max(e.on,i===hover||i===sel?1:0);const ba=agentsOn<1?cl(agentsOn*10-i):1;const fl=Math.sin(t*2.2+i)*u*.05;
   if(i===9){if(ba<=0){scr[i]=null;continue}const cy=ay-u*.62-fl,hgt=u*1.0,wd=u*.3;
    ctx.globalCompositeOperation="lighter";spr(glow,ax,cy,u*(1.1+on*.5),(.6+on*.3)*ba);spr(glow,ax,cy,u*2.2,.18*ba);ctx.globalCompositeOperation="source-over";
    ctx.globalAlpha=ba;const g=ctx.createLinearGradient(0,cy-hgt/2,0,cy+hgt/2);g.addColorStop(0,"#E6FFFC");g.addColorStop(.5,COL.signal);g.addColorStop(1,COL.teal);rr(ax-wd/2,cy-hgt/2,wd,hgt,wd/2);ctx.fillStyle=g;ctx.fill();
    ctx.strokeStyle="rgba(230,255,252,.7)";ctx.lineWidth=Math.max(1,u*.025);ctx.beginPath();ctx.ellipse(ax,cy,u*.42,u*.14,0,0,7);ctx.stroke();
    if(i===hover||i===sel){ctx.strokeStyle="#fff";ctx.lineWidth=Math.max(1.5,u*.03);rr(ax-wd/2,cy-hgt/2,wd,hgt,wd/2);ctx.stroke()}ctx.globalAlpha=1;
    scr[i]={x:ax,y:cy,r:Math.max(18,u*.7),top:cy-hgt/2,hx:ax,hy:cy};continue}
   // the associate (staff): deep teal, always on the floor
   ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(ax,ay,u*.28,u*.14,0,0,7);ctx.fill();
   const bh=u*.74,bw=u*.31,top=ay-bh-u*.1,g=ctx.createLinearGradient(ax-bw/2,0,ax+bw/2,0);g.addColorStop(0,"#0B6F67");g.addColorStop(1,"#1FB5A6");rr(ax-bw/2,top,bw,bh,bw/2);ctx.fillStyle=g;ctx.fill();
   ctx.strokeStyle="rgba(124,247,236,.55)";ctx.lineWidth=Math.max(1,u*.02);ctx.stroke();
   ctx.beginPath();ctx.arc(ax,top-u*.17,u*.15,0,7);ctx.fillStyle="#D6EEEC";ctx.fill();
   if(i===hover||i===sel){ctx.strokeStyle="#fff";ctx.lineWidth=Math.max(1.5,u*.03);rr(ax-bw/2,top,bw,bh,bw/2);ctx.stroke()}
   // the agent: a small orb at the shoulder, lit when the agent boots
   const ox=ax+u*.34,oy=top-u*.12-fl;if(ba<=0){scr[i]={x:ox,y:oy,r:Math.max(18,u*.7),top:oy-u*.2,hx:ax+u*.1,hy:top+u*.1,off:1};continue}
   ctx.globalCompositeOperation="lighter";spr(glow,ox,oy,u*(.55+on*.4),(.55+on*.35)*ba);ctx.globalCompositeOperation="source-over";
   ctx.globalAlpha=ba;const og=ctx.createLinearGradient(0,oy-u*.16,0,oy+u*.16);og.addColorStop(0,"#E6FFFC");og.addColorStop(1,COL.signal);rr(ox-u*.07,oy-u*.16,u*.14,u*.32,u*.07);ctx.fillStyle=og;ctx.fill();ctx.globalAlpha=1;
   scr[i]={x:ox,y:oy,r:Math.max(18,u*.7),top:oy-u*.2,hx:ax+u*.1,hy:top+u*.1}}
  if(!curtainDone)curtain();
  {const b=scr[9];if(b){ctx.globalCompositeOperation="lighter";ctx.setLineDash([u*.06,u*.16]);ctx.lineDashOffset=-t*u*.6;ctx.lineWidth=Math.max(1,u*.018);
   scr.forEach((a,i)=>{if(i===9||!a||a.off)return;const al=(.22+ev[i].on*.35)*fade;ctx.strokeStyle=`rgba(124,247,236,${al})`;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.quadraticCurveTo((a.x+b.x)/2,Math.min(a.y,b.y)-u*.8,a.x,a.y);ctx.stroke()});
   ctx.setLineDash([]);ctx.globalCompositeOperation="source-over"}}
  // gate bar on top (the logo bar)
  if(gb>0){const H=GATE.h,a=P(GATE.x0-.12,GATE.y,H+.12),b=P(GATE.x1+.12,GATE.y,H+.12);ctx.globalAlpha=gb;ctx.globalCompositeOperation="lighter";for(let i=0;i<=6;i++){const f=i/6;spr(glow,lerp(a[0],b[0],f),lerp(a[1],b[1],f),u*.75,.22+gateFlash*.25)}ctx.globalCompositeOperation="source-over";
   ctx.lineCap="round";ctx.strokeStyle=COL.teal;ctx.lineWidth=u*.26;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.strokeStyle="rgba(230,255,252,.65)";ctx.lineWidth=u*.07;ctx.beginPath();ctx.moveTo(a[0],a[1]-u*.04);ctx.lineTo(b[0],b[1]-u*.04);ctx.stroke();ctx.lineCap="butt";ctx.globalAlpha=1}
  // beams from agents
  const heads={};for(const o of objs)if(o.s&&o.head)heads[o.s.k]=o.head;
  ev.forEach((e,i)=>{const a=scr[i];if(!a||a.off||e.on<=0)return;let b=null;if(e.tgt&&heads[e.tgt.k])b=heads[e.tgt.k];
   else if(i===2){const p=io(e.prog||0),x=lerp(2.6,6+((e.n||0)%3)*1.6,p),y=lerp(2.6,3.0,p);b=P(x,y,.6+Math.sin(p*Math.PI)*.6)}else if(i===6)b=P(lerp(17.5,13.2,io(e.prog||0))+.45,1.7,.6);else if(i===4)b=P(SH[(e.n||0)%3].x+3,SH[(e.n||0)%3].y+.8,.15);else if(i===7)b=P(SIGN.x+.8,SIGN.y,SIGN.z+.7);else if(i===8)b=P(MI.x,MI.y+.9,1);else if(i===9)b=P(8,4.9+((e.n||0)%2)*2.6,.2);
   if(b)beam([a.x,a.y],b,t,e.on*fade)});
  // tags over shoppers
  let kept=0;
  for(const o of objs){if(!o.s||!o.head)continue;const s=o.s,priv=pa(s.tg),[hx,hy]=o.head;const fin=cl(Math.min(seg(t,s.ts,s.ts+.4),seg(s.te,s.te-.6,s.te)))*fade;
   if(priv){const red=t<s.tg-.05?0:seg(t,s.tg-.05,s.tg+.4)*1.0+seg(t,s.tg+1.2,s.tg+1.8);
    if(red<2)tag(hx,hy-u*.08,s.name,Math.min(red,2),fin);
    if(red>=2){const bw=u*.42;ctx.globalAlpha=fin;rr(hx-bw/2,hy-u*.14,bw,u*.1,u*.03);ctx.fillStyle=COL.teal;ctx.fill();ctx.globalAlpha=1}
    if(s.dw&&t>=s.dw.t0-.2&&t<=s.dw.t0+1.3)chip(hx,hy-u*.3,s.want,fin*cl(Math.min(seg(t,s.dw.t0-.2,s.dw.t0+.2),seg(s.dw.t0+1.3,s.dw.t0+1.0,s.dw.t0+1.3))),"want")}
   else{tag(hx,hy-u*.08,s.name,0,fin);if(t>=s.tg&&t<=s.tg+1){const p=io(seg(t,s.tg,s.tg+1)),v=P(1.6,13.6,1.6);const x=lerp(hx,v[0],p),y=lerp(hy,v[1],p);ctx.globalCompositeOperation="lighter";spr(eglow,x,y,u*.3,1-p*.5);ctx.globalCompositeOperation="source-over"}}}
  // vault of kept profiles (only when privacy was off for someone)
  {const n=kAfter(opt.since,t,s=>s.tg>=opt.since&&s.tg<=t&&!pa(s.tg));kept=n;const v=P(1.6,13.6,1.6);
   if(n>0){for(let i=0;i<Math.min(n,14);i++){const y=v[1]-i*u*.08;rr(v[0]-u*.45,y-u*.1,u*.9,u*.2,u*.04);ctx.fillStyle=`rgba(242,135,74,${.35+.04*i})`;ctx.fill();ctx.strokeStyle="rgba(255,199,163,.8)";ctx.lineWidth=1;ctx.stroke()}
    chip(v[0],v[1]-Math.min(n,14)*u*.08-u*.25,`Profiles kept: ${n}`,fade,"ember")}}
  // agent chips
  ev.forEach((e,i)=>{const a=scr[i];if(!a||a.off&&i!==hover&&i!==sel)return;const al=Math.max(e.on,i===hover||i===sel?1:0);if(al>0)chip(a.x,a.top-u*.16,i===hover||i===sel?(e.on>.5?e.txt:AG[i].n):e.txt,al*fade,"agent")});
  ctx.restore();
  return {kept}}
 function stats(t){const pa=opt.privacyAt,s0=opt.since;const done=kAfter(s0,t,s=>s.tg>=s0&&s.te<=t),sold=kAfter(s0,t,s=>s.tg>=s0&&s.te<=t&&s.buy);return {walked:kAfter(s0,t,s=>s.tg>=s0&&s.tg<=t),done,sold,conv:done?Math.round(sold/done*100):0,helped:kAfter(s0,t,s=>s.co&&s.co.t1>=s0&&s.co.t1<=t),stripped:kAfter(s0,t,s=>s.tg>=s0&&s.tg<=t&&pa(s.tg))*6,kept:kAfter(s0,t,s=>s.tg>=s0&&s.tg<=t&&!pa(s.tg)),inside:active(t).filter(s=>t>=s.tg).length}}
 function hit(x,y){let best=-1,bd=1e9;scr.forEach((s,i)=>{if(!s)return;const d=Math.min(Math.hypot(x-s.x,y-s.y),Math.hypot(x-(s.hx??s.x),y-(s.hy??s.y)));if(d<s.r&&d<bd){bd=d;best=i}});return best}
 function card(i,t){const {ev}=agentState(t),e=ev[i],a=AG[i];return {name:a.n,uses:a.uses,never:a.never,task:a.tasks[(e.task||0)%a.tasks.length],prog:e.prog||0,busy:e.on>0}}
 const gateBar=()=>{const H=GATE.h,a=P(GATE.x0-.12,GATE.y,H+.12),b=P(GATE.x1+.12,GATE.y,H+.12);return {a,b,th:u*.26}};
 return {size,draw,stats,hit,card,gateBar,cam:c=>cam(c),set hover(v){hover=v},get hover(){return hover},set sel(v){sel=v},get sel(){return sel},opt,screen:()=>scr,P:(x,y,z)=>P(x,y,z),u:()=>u,agents:AG}}
window.PrivieStore={make,AG,GATE,shopper};
})();
