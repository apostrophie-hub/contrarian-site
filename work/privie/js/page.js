/* Privie case study: page behavior */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
if(!calm)document.documentElement.classList.add("js");
const seen=(el,fn,th=.3)=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);fn(e.target)}}),{threshold:th});io.observe(el)};
$$(".up").forEach(e=>seen(e,t=>t.classList.add("in"),.15));
const ICON=k=>`<svg aria-hidden="true"><use href="#i-${k}"/></svg>`;
const AG=PrivieStore.AG;

/* hero: the living store */
{const cv=$("#store"),hero=$("#top"),card=$("#acard");
const tog=[[0,true]];const pa=t=>{let v=true;for(const [a,b] of tog)if(a<=t)v=b;return v};
const T0=36,start=performance.now();const now=()=>calm?44:T0+(performance.now()-start)/1000;
const S=PrivieStore.make(cv,{since:T0-40,privacyAt:pa});
const lay=()=>{const r=cv.getBoundingClientRect(),ph=innerWidth<900;S.size(r.width,r.height);S.opt.anchor=ph?[.5,.5]:[Math.min(.9,.81+Math.max(0,1440-r.width)/1440*.6),.55];S.opt.zoom=ph?1.5:1.02;S.opt.center=ph?[5.8,9.2]:[8,6.5]};
lay();addEventListener("resize",()=>{lay();draw()});
let vis=true;new IntersectionObserver(e=>{vis=e[0].isIntersecting},{threshold:0}).observe(cv);
const fmt=n=>n.toLocaleString("en-US");
const hud=t=>{const s=S.stats(t);$("#h1n").textContent=fmt(s.walked);$("#h2n").textContent=s.conv+"%";const k=$("#h3n");k.textContent=fmt(s.kept);k.style.color=s.kept?"#F2874A":""};
const showCard=t=>{const i=S.sel;if(i<0){card.classList.remove("on");return}const c=S.card(i,t),p=S.screen()[i];if(!p)return;
 card.innerHTML=`<div class="tp"><h3>${c.name}</h3><span class="st"><i></i>Live</span></div><span class="lb">Current task</span><span class="ob">${c.task}</span><div class="bar"><i style="width:${Math.round((c.busy?c.prog:.15+.7*((t*.13+i*.3)%1))*100)}%"></i></div><dl><div><dt>Uses</dt><dd>${c.uses}</dd></div><div><dt class="n">Never keeps</dt><dd>${c.never}</dd></div></dl>`;
 const r=cv.getBoundingClientRect(),hr=hero.getBoundingClientRect();
 if(innerWidth>=900){let x=p.x+24,y=p.y-40+(r.top-hr.top);if(x+290>r.width)x=p.x-304;card.style.left=x+"px";card.style.top=Math.max(20,y)+"px"}else{card.style.top=(r.top-hr.top+r.height-200)+"px";card.style.left=""}
 card.classList.add("on")};
let last=-1;
function draw(){const t=now();S.draw(t);hud(t);if(S.sel>=0&&(t-last>.25||last<0)){showCard(t);last=t}}
function loop(){if(vis)draw();requestAnimationFrame(loop)}
document.fonts.ready.then(()=>{lay();draw();if(!calm)requestAnimationFrame(loop)});
const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener("pointermove",e=>{const [x,y]=pos(e),h=S.hit(x,y);S.hover=h;cv.style.cursor=h>=0?"pointer":"default";if(calm)draw()});
cv.addEventListener("pointerleave",()=>{S.hover=-1});
cv.addEventListener("click",e=>{const [x,y]=pos(e),h=S.hit(x,y);S.sel=h===S.sel?-1:h;last=-1;showCard(now());if(calm)draw()});
$("#gate").addEventListener("click",()=>{const b=$("#gate"),on=b.getAttribute("aria-checked")!=="true";b.setAttribute("aria-checked",on);tog.push([now(),on]);
 $("#gatet").textContent=on?"The gate is on. Nothing about anyone gets kept.":"The gate is off. This is how most stores work. Watch the profiles pile up.";if(calm)draw()})}

/* 1: the bar sweeps the record */
{const sheet=$("#sheet"),lid=$("#lid"),cnt=$("#cnt"),rows=$$("#rows .rw"),who=rows.filter(r=>!r.classList.contains("want")),want=rows.find(r=>r.classList.contains("want"));
let y=0,user=false,anim=0,ki=-1;
const mids=()=>rows.map(r=>r.offsetTop+r.offsetHeight/2);
const maxY=()=>want.offsetTop+want.offsetHeight+4;
const set=v=>{const m=mids(),mx=maxY();y=Math.max(0,Math.min(mx,v));lid.style.top=y+"px";let n=0;
who.forEach((r,i)=>{const on=y>m[i];r.classList.toggle("x",on);if(on)n++});
want.classList.toggle("k",y>=m[rows.length-1]);const done=n===who.length&&y>=mx-1;sheet.classList.toggle("safe",done);
const left=who.length-n;cnt.textContent=done?"Kept: 1 want":left?left+(left===1?" thing":" things")+" about her":"Nothing about her";
lid.setAttribute("aria-valuenow",n);lid.setAttribute("aria-valuetext",n?n+" of "+who.length+" details covered"+(done?". The want is kept and answered.":""):"Nothing covered")};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const go=(to,ms=2600)=>{cancelAnimationFrame(anim);const from=y,t0=performance.now();const step=now=>{const t=Math.min(1,(now-t0)/ms);set(from+(to-from)*ease(t));if(t<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)};
const yAt=e=>e.clientY-sheet.getBoundingClientRect().top;
let drag=false,off=0;
lid.addEventListener("pointerdown",e=>{user=true;ki=-1;cancelAnimationFrame(anim);drag=true;off=yAt(e)-y;lid.setPointerCapture(e.pointerId);e.preventDefault()});
lid.addEventListener("pointermove",e=>{if(drag)set(yAt(e)-off)});
const up=()=>{drag=false};lid.addEventListener("pointerup",up);lid.addEventListener("pointercancel",up);
sheet.addEventListener("click",e=>{if(e.target.closest("#lid"))return;user=true;ki=-1;go(yAt(e),500)});
lid.addEventListener("keydown",e=>{const m=mids();if(ki<0)ki=who.filter((r,j)=>y>m[j]).length+(sheet.classList.contains("safe")?1:0);
if(e.key==="ArrowDown"||e.key==="ArrowRight"){ki=Math.min(rows.length,ki+1)}else if(e.key==="ArrowUp"||e.key==="ArrowLeft"){ki=Math.max(0,ki-1)}else if(e.key==="Home"){ki=0}else if(e.key==="End"){ki=rows.length}else return;
e.preventDefault();user=true;go(ki===0?0:ki>=rows.length?maxY():(m[ki-1]+m[Math.min(ki,rows.length-1)])/2+2,300)});
$("#again").addEventListener("click",()=>{user=true;ki=-1;set(0);setTimeout(()=>go(maxY()),250)});
set(0);addEventListener("resize",()=>set(y));
if(calm)set(maxY());else seen(sheet,()=>setTimeout(()=>{if(!user)go(maxY(),3000)},700),.6);
document.fonts&&document.fonts.ready.then(()=>set(y))}

/* 2: take the bar away */
{const st=$("#stage"),b=$("#tgl");b.addEventListener("click",()=>{const off=st.classList.toggle("off");b.setAttribute("aria-pressed",off);b.querySelector("span").textContent=off?"Put the bar back":"Take the bar away"})}

/* 3: the film: picks the phone or desktop file, buffers before it plays, never starts mid stall */
{const v=$("#reel"),b=$("#reelb"),ic=b.querySelector("path");let user=false,want=false,armed=false;const PLAY="M3 1l13 8-13 8z",STOP="M2 1h5v16H2zM11 1h5v16h-5z";
const small=matchMedia("(max-width:900px)").matches||(navigator.connection&&navigator.connection.saveData);
if(small){v.poster=v.dataset.posterS}
const arm=()=>{if(armed)return;armed=true;v.preload="auto";v.src=small?v.dataset.srcS:v.dataset.src;v.load()};
const go=()=>{want=true;arm();if(v.readyState>=3){const p=v.play();if(p)p.catch(()=>{})}};
v.addEventListener("canplaythrough",()=>{if(want&&v.paused){const p=v.play();if(p)p.catch(()=>{})}});
v.addEventListener("play",()=>{ic.setAttribute("d",STOP);b.setAttribute("aria-label","Pause the film")});v.addEventListener("pause",()=>{ic.setAttribute("d",PLAY);b.setAttribute("aria-label","Play the film")});
b.addEventListener("click",()=>{user=true;if(v.paused)go();else{want=false;v.pause()}});
new IntersectionObserver(e=>{if(e[0].isIntersecting)arm()},{rootMargin:"1200px 0px"}).observe(v);
if(!calm)new IntersectionObserver(e=>{if(user)return;if(e[0].isIntersecting)go();else{want=false;v.pause()}},{threshold:.4}).observe(v)}

/* 4: the agents, with live sample tasks */
{const ags=$("#ags");
ags.innerHTML=AG.map((a,i)=>`<li class="ag glass"><div class="tp"><span class="ic">${ICON(a.k)}</span><span class="st"><i></i>Live</span></div><h3>${a.n}</h3><p class="lb">Current task</p><p class="ob">${a.tasks[0]}</p><div class="bar"><i style="width:${20+i*7}%"></i></div><dl><div><dt>Uses</dt><dd>${a.uses}</dd></div><div><dt class="n">Never keeps</dt><dd class="k">${a.never}</dd></div></dl></li>`).join("");
if(!calm){let n=0,on=false;seen(ags,()=>{on=true},.1);setInterval(()=>{if(!on||document.hidden)return;n++;ags.querySelectorAll(".ag").forEach((li,i)=>{const b=li.querySelector(".bar i"),w=parseFloat(b.style.width),nw=w+8+((i*7+n*3)%9);if(nw>=100){b.style.transition="none";b.style.width="6%";const o=li.querySelector(".ob");o.style.opacity=0;setTimeout(()=>{o.textContent=AG[i].tasks[(Math.floor(n/3)+i)%AG[i].tasks.length];o.style.opacity=1},300)}else{b.style.transition="width .9s cubic-bezier(.2,.8,.2,1)";b.style.width=nw+"%"}})},900)}}

/* 5: be the associate: show three pairs, read the moment */
{const reads=$("#reads"),wc=$("#wc"),rt=$("#rt"),rl=$("#rl"),tr=$$("#trace li"),T=[$("#t1"),$("#t2"),$("#t3"),$("#t4")],opts=$$(".opt");
const NAME=["Option 1, Ridgeback Trail 4","Option 2, Scree Runner GTX","Option 3, Switchback Wide"];
const READ=["Glanced, put it back in 2 seconds. Probably not her style.","Picked it up, turned it over, held it 6 seconds. Likely a yes.","Checked the tag twice, then looked back at option 2."];
const DOOR="Walked in fast and checked the time twice. Probably in a rush.";
const BRAIN=[["In stock","Size 10 wide: 4 in back, 2 at the mall store"],["30 day price","$139 today, the lowest in 30 days"],["Selling","Top trail shoe this week, 62% sold through"],["This weekend","Rain all 3 days"],["In the mall","Race expo Saturday"]];
let shown=[],steps=[];const gap=calm?0:420;
const add=(lab,txt)=>{const li=document.createElement("li");li.className="nw";li.innerHTML=`<span>${lab}</span>${txt}`;reads.appendChild(li);const n=reads.children.length;wc.textContent=n+(n===1?" read":" reads")};
const step=(k,txt)=>{tr[k].classList.add("on");T[k].textContent=txt};
const move=()=>{const has=i=>shown.includes(i);
 if(has(1)){rt.innerHTML=`<b>Lead with the Scree Runner GTX.</b> She held it longest. Bring size 10 wide from the back now and keep it short: she seems pressed for time. If she asks about price, $139 is the lowest it has been in 30 days, the same for everyone.`;
  step(3,"Stock, 30 day prices, sales, events");rl.innerHTML=BRAIN.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join("")}
 else if(has(0)&&has(2)){rt.innerHTML="<b>Neither landed.</b> Show her the Scree Runner GTX next.";rl.innerHTML=""}
 else if(has(0)){rt.innerHTML="<b>Probably not her style.</b> Show her a different pair.";rl.innerHTML=""}
 else if(has(2)){rt.innerHTML="<b>She's weighing it.</b> Show one more pair before you decide.";rl.innerHTML=""}};
const show=i=>{if(shown.includes(i))return;shown.push(i);const b=opts[i];b.setAttribute("aria-pressed","true");b.querySelector("em").textContent="Shown";
 add(NAME[i],READ[i]);step(2,`${shown.length} of 3 shown`);move()};
const reset=()=>{steps.forEach(clearTimeout);steps=[];shown=[];reads.innerHTML="";tr.forEach(li=>li.classList.remove("on"));T.forEach(x=>x.textContent="Waiting");
 opts.forEach(b=>{b.setAttribute("aria-pressed","false");b.querySelector("em").textContent="Show"});
 rt.textContent="Show her a pair to start.";rl.innerHTML="";
 add("At the door",DOOR);step(0,"Pace read. No name taken.");step(1,"Never sent: name, face print, card")};
opts.forEach((b,i)=>b.addEventListener("click",()=>{steps.forEach(clearTimeout);steps=[];show(i)}));
$("#all").addEventListener("click",()=>{steps.forEach(clearTimeout);steps=[];[0,1,2].filter(i=>!shown.includes(i)).forEach((i,k)=>steps.push(setTimeout(()=>show(i),k*gap)))});
$("#clr").addEventListener("click",()=>{reset();opts[0].focus()});
reset();
seen($("#try"),()=>{if(!shown.length&&!calm)steps.push(setTimeout(()=>{if(!shown.length)show(0)},900))},.35)}

/* 6: the real site in frames */
{const fit=()=>$$(".vp").forEach(v=>{const f=v.querySelector("iframe"),w=+v.dataset.w,s=v.clientWidth/w;f.style.width=w+"px";f.style.height=(v.clientHeight/s)+"px";f.style.transform=`scale(${s})`});
seen($("#site"),()=>{$$(".vp iframe").forEach(f=>{if(getComputedStyle(f).display!=="none")f.src=f.dataset.src});fit()},.05);addEventListener("resize",fit);fit()}
}
