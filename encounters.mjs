import {episodes,refs,cities,themes} from "./encounter-data.mjs";
import {land} from "./encounter-land.mjs";
const $=id=>document.getElementById(id),people=[...new Set(episodes.flatMap(e=>e.people))].sort((a,b)=>a.localeCompare(b,"zh"));
const of=n=>episodes.filter(e=>e.people.includes(n)), both=(a,b)=>of(a).filter(e=>e.people.includes(b));
const near=n=>[...new Set(of(n).flatMap(e=>e.people))].filter(v=>v!==n);
const relation=(a,b)=>both(a,b).some(e=>e.direct)?"solid":both(a,b).length?"shared":"parallel";
const pairs=new Set();
for(const n of people)for(const m of near(n))pairs.add([n,m].sort().join("/"));
const person=n=>`<button class="name" data-person="${n}">${n}</button>`;
const pair=(x,y,t)=>`<button class="link" data-pair="${x},${y}">${t||x+" × "+y} ↗</button>`;
const source=i=>`<a target="_blank" rel="noopener" href="${refs[i][1]}">[${i+1}] ${refs[i][0]} ↗</a>`;
const row=e=>`<button class="record" data-event="${e.id}"><span>${e.year} · ${e.city}</span><b>${e.title}</b><small>${e.kind} ↗</small></button>`;
const evidence=e=>`<div class="evidence"><small>${e.year} · ${e.city}　/　${e.kind}</small><h3>${e.title}</h3><p>${e.note}</p><div>${e.people.map(person).join("")}</div>${e.sources.map(source).join("")}</div>`;
const dialog=$("popup");
let mode=0,a="邓小平",b="蒋经国",focus=9,topic=0,timer,networkPage=0;
function stop(){clearInterval(timer);timer=null;if($("playback"))$("playback").textContent="▷ 播放"}
function modal(title,body){
 stop();dialog.innerHTML=`<div class="modal-head"><h2 id="dialog-title">${title}</h2><button id="close" aria-label="关闭">×</button></div>${body}`;
 $("close").onclick=()=>dialog.close();if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function profile(n){
 modal(n,`<div class="switch"><button data-center="${n}">查看关系图</button><button data-route="${n}">人生轨迹</button>${n!==a?pair(a,n,"与"+a+"对照"):""}</div><p>${of(n).length} 条记录　·　${near(n).length} 位关联人物</p>${of(n).map(row).join("")}<p>共同记录中的人物</p>${near(n).map(person).join("")}`);
}
function search(){
 modal("检索人物与地点",'<input type="search" id="q" placeholder="姓名、城市、机构、年份" aria-label="关键词"><div id="matches"></div>');
 const q=$("q");q.focus();
 q.oninput=()=>{const s=q.value.trim();$("matches").innerHTML=people.filter(n=>n.includes(s)).map(person).join("")+
 episodes.filter(e=>[e.title,e.city,e.year,e.kind,themes[e.topic],...e.people].join(" ").includes(s)).map(row).join("")||"未收录相关记录"};q.oninput()
}
$("search").onclick=search;
function select(id,n,skip=""){
 return `<select id="${id}" aria-label="${id==="first"?"中心人物":"对照人物"}">${people.filter(v=>v!==skip).map(v=>`<option ${v===n?"selected":""}>${v}</option>`).join("")}</select>`
}
const titles=["双人交集","人物关系","地理地图","人生轨迹"];
function change(m){
 stop();dialog.close();mode=m;networkPage=0;render();$("explore").scrollIntoView();
}
function render(){
 $("modes").innerHTML=titles.map((t,i)=>`<button data-mode="${i}" aria-pressed="${i===mode}">${t}</button>`).join("");
 $("tools").innerHTML=(mode!==2?select("first",a):"")+
 (mode===0?"<span>与</span>"+select("second",b,a):"")+
 (mode===1?'<small>点姓名查阅关系依据</small>':"")+
 (mode>1?'<button id="playback">▷ 播放</button><input id="tick" aria-label="事件时间轴" type="range" min="0"><output id="stamp"></output>':"");
 if($("first"))$("first").onchange=e=>{const old=a;a=e.target.value;if(a===b)b=old;networkPage=0;stop();render()};
 if($("second"))$("second").onchange=e=>{b=e.target.value;render()};
 if(mode===0)compare();else if(mode===1)graph();else atlas();
}
function compare(){
 const same=both(a,b),via=near(a).filter(n=>near(b).includes(n));
 const parallel=of(a).filter(x=>!same.includes(x)&&of(b).some(y=>!same.includes(y)&&x.city===y.city&&x.year===y.year));
 $("display").innerHTML=`<div class="comparison"><div><h3>共同记录 · ${same.length}</h3>${same.map(e=>`<div class="cross">${row(e)}<p>${e.note}</p><button class="link" data-pin="${e.id}">定位到${e.city} →</button></div>`).join("")||"<p>现有资料中未找到共同记录。</p>"}
 ${parallel.length&&!same.length?`<p>同城同年线索，未证实见面</p>${parallel.map(row).join("")}`:""}</div>
 <div><h3>共同关联人物 · ${via.length}</h3><p>两人各自与以下人物有共同记录。点姓名可查两段依据。</p>
 ${via.map(n=>`<button class="name" data-via="${n}">${n}</button>`).join("")||"暂未发现中间人物。"}
 <div class="switch"><button data-center="${a}">${a}的关系图</button><button data-center="${b}">${b}的关系图</button></div></div></div>
 <div class="duo">${[a,b].map(n=>`<div><h3>${person(n)}</h3>${of(n).map(row).join("")}</div>`).join("")}</div>`;
}
function graph(){
 const related=near(a),extra=people.filter(n=>n!==a&&!related.includes(n)&&of(a).some(x=>of(n).some(y=>x.city===y.city&&x.year===y.year)));
 const names=related.concat(extra),pages=Math.ceil(names.length/8),slice=names.slice(networkPage*8,networkPage*8+8);
 const nodes=slice.map((n,i)=>{const t=2*Math.PI*i/slice.length-Math.PI/2;return {n,x:50+37*Math.cos(t),y:50+39*Math.sin(t),cls:relation(a,n)}});
 $("display").innerHTML=`<div class="network"><div><div class="web"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${nodes.map(p=>`<line x1="50" y1="50" x2="${p.x}" y2="${p.y}" class="${p.cls}"/>`).join("")}</svg>
 <button class="hub" data-person="${a}">${a}</button>${nodes.map(p=>`<button style="left:${p.x}%;top:${p.y}%" data-edge="${p.n}">${p.n}</button>`).join("")}</div>
 <small>实线 · 互动记载　虚线 · 共同记录　点线 · 同城同年</small>
 ${pages>1?`<button class="link" id="more">换一组　${networkPage+1} / ${pages} →</button>`:""}</div>
 <div><h3>${a}　·　${names.length} 位关联人物</h3>${slice.map(n=>`<button class="record" data-edge="${n}"><b>${n}</b>${both(a,n).map(e=>e.kind).join("、")||"同城同年"} ↗</button>`).join("")||"暂无共同记录"}</div></div>`;
 if($("more"))$("more").onclick=()=>{networkPage=(networkPage+1)%pages;graph()}
}
const coast=land.map(r=>"M"+r.map(([x,y])=>x+","+-y).join(" ")+"Z").join("");
$("backdrop").setAttribute("viewBox","-10 -75 160 53");$("backdrop").setAttribute("preserveAspectRatio","xMidYMid slice");
$("backdrop").innerHTML=`<path d="${coast}"/>`;
function atlas(){
 const seq=mode===2?episodes:of(a);
 let idx=Math.max(0,seq.findIndex(e=>e.id===focus)),scale=1,cx=64,cy=40;
 $("display").innerHTML='<div class="network"><div><div id="geo"><svg id="globe" aria-label="世界海岸线与事件城市" preserveAspectRatio="none"></svg><div id="markers"></div><div class="zoom"><button id="plus" aria-label="放大">＋</button><button id="minus" aria-label="缩小">−</button><button id="world">世界</button><button id="reset">复位</button></div></div><small>城市点可选，拖动平移。地点取城市中心，连线仅示经历顺序。</small></div><div id="place"></div></div><div id="eventlist"></div>';
 const globe=$("globe"),geo=$("geo"),tick=$("tick");
 tick.max=seq.length-1;tick.disabled=$("playback").disabled=seq.length===1;
 globe.innerHTML=`<path d="${coast}"/><polyline id="route"/>`;
 const stops=[...new Set(seq.map(e=>e.city))];
 function paint(){
 const width=146/scale,height=width*geo.clientHeight/geo.clientWidth;
 const left=cx-width/2,top=cy+height/2;
 globe.setAttribute("viewBox",[left,-top,width,height].join(" "));
 $("markers").innerHTML=stops.map(c=>{
 const [lon,lat]=cities[c],x=(lon-left)/width*100,y=(top-lat)/height*100;
 return `<button data-city="${c}" style="left:${x}%;top:${y}%" aria-label="${c}" aria-pressed="${seq[idx].city===c}"><span>${c}</span></button>`;
 }).join("");
 }
 function show(i,follow=false){
 idx=i;const e=seq[i];focus=e.id;tick.value=i;$("stamp").textContent=e.year+" 年";
 if(follow)[cx,cy]=cities[e.city];
 $("route").setAttribute("points",mode===3?seq.slice(0,i+1).map(r=>cities[r.city][0]+","+-cities[r.city][1]).join(" "):"");
 $("place").innerHTML=evidence(e);
 $("eventlist").innerHTML=`<h3>${mode===3?a+"的收录经历":e.city+" · 全部年份"}</h3>`+seq.filter(v=>mode===3||v.city===e.city).map(v=>`<button class="record" data-move="${seq.indexOf(v)}" aria-pressed="${e===v}"><span>${v.year} · ${v.city}</span><b>${v.title}</b>${v.kind}</button>`).join("");
 paint();
 }
 geo.onclick=e=>{const city=e.target.closest("[data-city]")?.dataset.city;if(city){stop();const match=seq.findIndex(v=>v.city===city&&v.year===seq[idx].year);show(match<0?seq.findIndex(v=>v.city===city):match,scale>1)}};
 $("eventlist").onclick=e=>{const i=e.target.closest("[data-move]")?.dataset.move;if(i!==undefined){stop();show(+i,scale>1)}};
 tick.oninput=()=>{stop();show(+tick.value,scale>1)};
 $("playback").onclick=()=>{if(timer)return stop();if(idx===seq.length-1)show(0,true);$("playback").textContent="Ⅱ 暂停";timer=setInterval(()=>{show(idx+1,true);if(idx===seq.length-1)stop()},3000)};
 $("plus").onclick=()=>{scale=Math.min(10,scale*1.5);[cx,cy]=cities[seq[idx].city];paint()};
 $("minus").onclick=()=>{scale=Math.max(.36,scale/1.5);paint()};
 $("world").onclick=()=>{cx=0;cy=0;scale=.39;paint()};
 $("reset").onclick=()=>{cx=64;cy=40;scale=1;paint()};
 let drag;
 globe.onpointerdown=e=>{globe.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,cx,cy]};
 globe.onpointermove=e=>{if(drag){const k=146/scale/geo.clientWidth;cx=Math.min(180,Math.max(-180,drag[2]+(drag[0]-e.clientX)*k));cy=Math.min(90,Math.max(-90,drag[3]+(e.clientY-drag[1])*k));paint()}};
 globe.onlostpointercapture=()=>drag=null;
 show(idx);window.onresize=()=>{if(geo.isConnected)paint()};
}
function catalog(){
 $("topics").innerHTML=themes.map((t,i)=>`<button data-topic="${i}" aria-pressed="${topic===i}">${t}</button>`).join("");
 $("catalog").innerHTML=episodes.filter(e=>e.topic===topic).map(row).join("");
}
document.addEventListener("click",ev=>{
 const el=ev.target.closest("button");if(!el)return;
 const d=el.dataset;
 if(d.person)profile(d.person);
 if(d.event||d.evidence)modal("记录与出处",(d.event||d.evidence).split(",").map(i=>evidence(episodes[i])+`<button class="link" data-pin="${i}">在地图上查看 →</button>`).join(""));
 if(d.topic){topic=+d.topic;catalog()}
 if(d.mode)change(+d.mode);
 if(d.pair){[a,b]=d.pair.split(",");change(0)}
 if(d.route||d.center){a=d.route||d.center;if(a===b)b=people.find(n=>n!==a);focus=of(a)[0].id;change(d.route?3:1)}
 if(d.pin){focus=+d.pin;change(2)}
 if(d.via)modal("经由"+d.via,[a,b].map(n=>pair(n,d.via)+both(n,d.via).map(evidence).join("")).join(""));
 if(d.edge){
 const n=d.edge,common=both(a,n);
 const items=common.length?common:of(a).concat(of(n)).filter(x=>of(x.people.includes(a)?n:a).some(y=>x.year===y.year&&x.city===y.city));
 modal(a+" × "+n,pair(a,n,"双人交集")+`<button class="name" data-center="${n}">以${n}为中心</button>`+(!common.length?"<p>仅有同城同年线索，不能确定见面。</p>":"")+items.map(evidence).join(""));
 }
});
$("counts").textContent=people.length+" 人 · "+pairs.size+" 对人物有共同记录";
$("bibliography").innerHTML=refs.map((_,i)=>source(i)).join("");
catalog();render();

