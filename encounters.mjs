import {citySources,cityRecords,cityTypes,cityImages} from "./city-data.mjs";
import {sites,later,faces} from "./places.mjs";
import {episodes,refs,cities,themes} from "./encounter-data.mjs";
import {land} from "./encounter-land.mjs";
Object.assign(faces,cityImages);
const $=id=>document.getElementById(id),people=[...new Set(episodes.flatMap(e=>e.people))].sort((a,b)=>a.localeCompare(b,"zh"));
// 数据表的下标仍供旧入口定位，展示顺序独立按时间排列。
// 3月同看简章先于入学，巴黎组织先发队先于抵达里昂。
const withinYear=new Map([[28,-1],[21,1],[22,2],[23,3],[24,4]]);
const ordered=[...episodes].sort((x,y)=>x.year-y.year||(withinYear.get(x.id)??0)-(withinYear.get(y.id)??0));
const of=n=>ordered.filter(e=>e.people.includes(n)), both=(a,b)=>of(a).filter(e=>e.people.includes(b));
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
 if(!people.includes(n))return modal(n,dossier(n));
 modal(n,`${biography(n)}${dossier(n)}<div class="switch"><button data-center="${n}">查看关系图</button><button data-route="${n}">人生轨迹</button>${n!==a?pair(a,n,"与"+a+"对照"):""}</div><p>${of(n).length} 条记录　·　${near(n).length} 位关联人物</p>${of(n).map(row).join("")}<p>共同记录中的人物</p>${near(n).map(person).join("")}`);
}
const aliases={redhall:"北大红楼 北大图书馆",moscow:"莫斯科中大 莫斯科中山大学",lyon:"里昂大学 里大",montargis:"蒙达尼 新民学会",shanghai:"一大会址 上海一大 兴业路",whampoa:"黄埔 长洲岛"};
function search(){
 modal("检索人物与地点",'<input type="search" id="q" placeholder="姓名、城市、机构、年份" aria-label="关键词"><div id="matches"></div>');
 const q=$("q");q.focus();
 q.oninput=()=>{const s=q.value.trim().replace("肖赞育","萧赞育").replace("关麟徵","关麟征");$("matches").innerHTML=citySearch(s)+sites.filter(v=>v.title.includes(s)||v.where.includes(s)||aliases[v.id].includes(s)).map(v=>`<button class="record" data-site="${v.id}">${v.title} · 群像 ↗</button>`).join("")+people.filter(n=>n.includes(s)).map(person).join("")+
 ordered.filter(e=>[e.title,e.city,e.year,e.kind,themes[e.topic],e.note,...e.people].join(" ").includes(s)).map(row).join("")||"未收录相关记录"};q.oninput()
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
 const related=near(a).sort((x,y)=>Number(relation(a,y)==="solid")-Number(relation(a,x)==="solid")),extra=people.filter(n=>n!==a&&!related.includes(n)&&of(a).some(x=>of(n).some(y=>x.city===y.city&&x.year===y.year)));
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
 const seq=mode===2?ordered:of(a);
 let idx=Math.max(0,seq.findIndex(e=>e.id===focus)),scale=1,cx=64,cy=40;
 $("display").innerHTML='<div class="network"><div><div id="geo"><svg id="globe" aria-label="世界海岸线与事件城市" preserveAspectRatio="none"></svg><div id="markers"></div><div class="zoom"><button id="plus" aria-label="放大">＋</button><button id="minus" aria-label="缩小">−</button><button id="world">世界</button><button id="reset">复位</button></div></div><small>“+”表示附近还有地点。点选或拖动地图。地点取城市中心，连线仅示经历顺序。</small></div><div id="place"></div></div><div id="eventlist"></div>';
 const globe=$("globe"),geo=$("geo"),tick=$("tick");
 tick.max=seq.length-1;tick.disabled=$("playback").disabled=seq.length===1;
 globe.innerHTML=`<path d="${coast}"/><polyline id="route"/>`;
 const stops=[...new Set(seq.map(e=>e.city))];
 const chooser=document.createElement("select");chooser.id="city-select";chooser.setAttribute("aria-label","定位城市");
 chooser.innerHTML=stops.map(c=>`<option>${c}</option>`).join("");geo.after(chooser);
 chooser.onchange=()=>locate(chooser.value,true);
 function paint(){
 const width=146/scale,height=width*geo.clientHeight/geo.clientWidth;
 const left=cx-width/2,top=cy+height/2;
 globe.setAttribute("viewBox",[left,-top,width,height].join(" "));
 const groups=[];
 for(const c of [seq[idx].city,...stops.filter(c=>c!==seq[idx].city)]){
  const [lon,lat]=cities[c],x=(lon-left)/width*100,y=(top-lat)/height*100;
  if(x<0||x>100||y<0||y>100)continue;
  const g=groups.find(p=>Math.abs(x-p.x)*geo.clientWidth<5100&&Math.abs(y-p.y)*geo.clientHeight<3300);
  if(g)g.names.push(c);else groups.push({x,y,names:[c]});
 }
 $("markers").innerHTML=groups.map(({x,y,names})=>{
  const c=names[0],many=names.length>1;
  return `<button data-city="${c}" data-group="${names.join(",")}" style="left:${x}%;top:${y}%" aria-label="${names.join("、")}" aria-pressed="${seq[idx].city===c}"><span>${c}${many?" +"+(names.length-1):""}</span></button>`;
 }).join("");
 }
 function show(i,follow=false){
 idx=i;const e=seq[i];focus=e.id;chooser.value=e.city;tick.value=i;$("stamp").textContent=e.year+" 年";
 if(follow)[cx,cy]=cities[e.city];
 $("route").setAttribute("points",mode===3?seq.slice(0,i+1).map(r=>cities[r.city][0]+","+-cities[r.city][1]).join(" "):"");
 $("place").innerHTML=evidence(e);
 $("eventlist").innerHTML=`<h3>${mode===3?a+"的收录经历":e.city+" · 全部年份"}</h3>`+seq.filter(v=>mode===3||v.city===e.city).map(v=>`<button class="record" data-move="${seq.indexOf(v)}" aria-pressed="${e===v}"><span>${v.year} · ${v.city}</span><b>${v.title}</b>${v.kind}</button>`).join("");
 paint();
 }
 function locate(city,follow){
  stop();dialog.close();
  const match=seq.findIndex(v=>v.city===city&&v.year===seq[idx].year);
  show(match<0?seq.findIndex(v=>v.city===city):match,follow);
 }
 geo.onclick=e=>{
  const group=e.target.closest("[data-group]")?.dataset.group.split(",");
  if(!group)return;
  if(group.length===1)return locate(group[0],scale>1);
  modal("选择地点",group.map(c=>`<button class="record" data-locate="${c}">${c}　·　${seq.filter(v=>v.city===c).length} 条记录</button>`).join(""));
  dialog.querySelectorAll("[data-locate]").forEach(btn=>btn.onclick=()=>locate(btn.dataset.locate,true));
 };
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
const stories=[
 [2,"陈赓","宋希濂","1924 — 1950","从珠江长堤到白公馆","一起报考黄埔的两人，26年后在重庆重逢。"],
 [0,"左权","邓文仪","1924 — 1926","从黄埔到莫斯科的两位同窗","在黄埔读过第一期，又都去莫斯科中山大学留学。"],
 [1,"邓小平","蔡畅","1923","巴黎咖啡馆里的见证人","见证蔡畅婚礼的青年，也曾和她一起宣誓。"],
 [2,"陈赓","蒋介石","1925","校长与学生的撤退","华阳战事失利后，黄埔一期的陈赓护送蒋介石脱险。"],
 [0,"邵力子","邵志刚","1926 前后","视察学校，也陪儿子听课","派往莫斯科的代表，在中大的课堂上还多了一重身份。"],
 [1,"聂荣臻","赵世炎","1921","一张兵营通行证","在里昂中法大学风波中，聂荣臻和罗喜闻设法救出同伴。"],
 [2,"周恩来","聂荣臻","1923 — 1925","巴黎开会，广州共事","两人先在旅欧青年团相遇，又在黄埔军校政治部共事。"],
 [0,"邓小平","蒋经国","1926","离开教室，一起去河边","一篇传记还记下了这群学生饭后结伴散步的习惯。"],
 [1,"陈毅","李立三","1921","从巴黎的传单到里昂的校门","两人先在巴黎油印通知，几个月后又在里昂争取入学。"]
];
function highlights(expanded=false){
 $("stories").innerHTML=stories.slice(0,expanded?stories.length:3).map(([k,x,y,years,title,desc])=>`<button data-pair="${x},${y}"><small>${themes[k]}　·　${years}</small><strong>${title}</strong><span>${desc}</span><b>${x} × ${y}　→</b></button>`).join("");
 $("expand").setAttribute("aria-expanded",expanded);
 $("expand").textContent=expanded?"收起 ↑":"再看 6 则 ↓";
}
$("expand").onclick=()=>highlights($("expand").getAttribute("aria-expanded")!=="true");
highlights();
function catalog(){
 $("topics").innerHTML=themes.map((t,i)=>`<button data-topic="${i}" aria-pressed="${topic===i}">${t}</button>`).join("");
 const entries=ordered.filter(e=>e.topic===topic);
 $("catalog").innerHTML=`<p>${new Set(entries.flatMap(e=>e.people)).size} 人 · ${entries.length} 条记录</p>`+entries.map(row).join("");
}
document.addEventListener("click",ev=>{
 const el=ev.target.closest("button");if(!el)return;
 const d=el.dataset;if(d.site)return openSite(d.site);
 if(d.person)profile(d.person);
 if(d.event||d.evidence)modal("记录与出处",(d.event||d.evidence).split(",").map(i=>evidence(episodes[i])+`<button class="link" data-pin="${i}">在地图上查看 →</button>`).join(""));
 if(d.topic){topic=+d.topic;catalog()}
 if(d.mode)change(+d.mode);
 if(d.pair){[a,b]=d.pair.split(",");focus=both(a,b)[0]?.id??of(a)[0].id;change(0)}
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
const entriesFor=s=>s.sections.flatMap(g=>g.entries);
const stopsFor=n=>sites.filter(s=>entriesFor(s).some(([name])=>name===n));
const face=(n,full=false)=>faces[n]?`<img src="${faces[n][0]}" alt="${n}肖像" ${full?"":'loading="lazy"'}>`:'<span class="missing">肖像待补</span>';
function attribution(n){
 if(!faces[n])return "暂无已确认可用的照片";
 const [,url,author,license,terms]=faces[n];
 return `<a href="${url}" target="_blank" rel="noopener">图源 ↗</a> · ${author} · <a href="${terms||url}" target="_blank" rel="noopener">${license} ↗</a>`;
}
function biography(n){
 if(!later[n])return "";
 return `<div class="biography">${face(n,true)}<div>${stopsFor(n).map(s=>`<button class="link" data-site="${s.id}">${s.title} · ${entriesFor(s).find(v=>v[0]===n)[1]} ↗</button>`).join("")}<p>${later[n]}</p></div></div><small class="byline">${attribution(n)}</small>`;
}
function gallery(){
 $("cityPanel").hidden=true;$("start").hidden=$("group").hidden=false;
 $("citiesNav").removeAttribute("aria-current");$("placesNav").setAttribute("aria-current","page");
 const site=sites.find(s=>location.hash==="#place/"+s.id)||sites[0];
 const total=entriesFor(site).length;
 $("places").innerHTML=sites.map((s,i)=>`<button data-site="${s.id}" aria-pressed="${s===site}"><span>0${i+1}</span>${s.title}</button>`).join("");
 $("overview").innerHTML=`<div><div class="eyebrow">风云际会　/　${site.where}</div><h1>${site.title}</h1><div class="dates">${site.era}　 · 　群像选录 ${total} 人</div></div><div><p>${site.intro}</p><button data-pin="${site.events[0]}">查看地图 ↗</button><button data-evidence="${site.events.join(",")}">相关记录与出处 ↗</button></div>`;
 $("group").innerHTML=site.sections.map(({label,entries})=>`<section><div class="head"><h2>${label} <small>${entries.length} 人</small></h2><small>肖像摄于不同时期，点人物查原图与经历</small></div><div class="portraitGrid">${entries.map(([n,role])=>`<button class="placard" data-person="${n}"><div class="photo">${face(n)}</div><strong>${n}</strong><span>${role}</span><p>${later[n]}</p></button>`).join("")}</div></section>`).join("")+
 `<div class="archiveLinks"><h3>从这里出发</h3>${site.events.map(i=>row(episodes[i])).join("")}<details><summary>史料与照片署名</summary>${site.refs.map(source).join("")}${entriesFor(site).map(([n])=>`<p>${n}　${attribution(n)}</p>`).join("")}</details></div>`;
}
function openSite(id){
 dialog.close();stop();
 if(location.hash==="#place/"+id)$("start").scrollIntoView();
 else location.hash="place/"+id;
}
const cityMeta={
 yanan:{title:"延安",era:"1937 — 1947",caption:"1946 年 3 月，延安机场检阅",intro:"从抗大的课堂到杨家岭的文艺座谈会，再到迎来中外访客的机场。沿着人物留下的记录，走进战时延安。",leads:"毛泽东 丁玲 朱德 冼星海 黄炎培 周恩来 艾青 刘少奇",shortcuts:[[1942,"杨家岭"],[1945,"延安机场"],[1939,"鲁迅艺术学院"]]},
 beiping:{title:"北平",era:"1918 — 1949",caption:"20 世纪 30 年代，北平街景",intro:"从红楼的阅览室出发，经过清华园、燕京大学，走到 1949 年的西苑机场。教育、战争和城市交接在这里相遇。",leads:"蔡元培 朱自清 李大钊 佟麟阁 胡适 郭沫若 叶剑英 黄炎培",shortcuts:[[1918,"北大红楼"],[1935,"清华园"],[1949,"西苑机场"]]}
};
const cityYear=r=>r.end===r.year?r.year:r.year+"—"+r.end;
const atYear=(r,y)=>!y||r.year<=y&&r.end>=y;
const cityPeriod=y=>y&&y<1928?"北京":y===1941?"北京（沦陷时期）":y===1949?"北平／北京":"北平";
const choose=(v,t,active)=>`<option value="${v}" ${v==active?"selected":""}>${t}</option>`;
const cityStaff=(r,n)=>r.members.find(m=>m.name===n);
const localRecords=n=>cityRecords.filter(r=>cityStaff(r,n));
const cityLink=r=>`<button class="record" data-rid="${r.id}"><span>${cityYear(r)} · ${r.place}</span><b>${r.title}</b> ↗</button>`;
const cityRef=k=>`<a class="source" href="${citySources[k][1]}" target="_blank" rel="noopener">${citySources[k][0]} ↗</a>`;
function seeRecord(r){
 modal(r.title,`<div class="evidence"><small>${cityYear(r)} · ${r.zone==="yanan"?"延安":cityPeriod(r.year)} · ${r.place}</small><p>${r.note}</p>${r.members.map(m=>person(m.name)).join("")}<p>史料出处</p>${r.sources.map(cityRef).join("")}<button class="link" data-focusplace="${r.id}">浏览该年该场所 →</button></div>`);
}
function dossier(n){
 const matched=localRecords(n);
 if(!matched.length)return "";
 return `<section class="dossier">${!later[n]&&faces[n]?`<div class="biography">${face(n,true)}<small>${attribution(n)}</small></div>`:""}<h3>城市足迹</h3>${matched.map(cityLink).join("")}</section>`;
}
function citySearch(q){
 if(!q)return "";
 return Object.entries(cityMeta).filter(([k,v])=>v.title.includes(q)||k==="beiping"&&q==="北京").map(([k,v])=>`<button class="record" data-zone="${k}">${v.title} · 城市群像 ↗</button>`).join("")+
 [...new Set(cityRecords.flatMap(r=>r.members.map(m=>m.name)))].filter(n=>!people.includes(n)&&n.includes(q)).map(person).join("")+
 cityRecords.filter(r=>[r.title,r.place,cityYear(r)].join(" ").includes(q)).map(cityLink).join("");
}
let currentCity="yanan",cityFilters={year:0,cat:"",place:""};
const cityPanel=$("cityPanel");
function openCity(zone,year=0,cat="",place="",scroll=true){
 stop();dialog.close();currentCity=zone;
 cityFilters={year,cat,place};
 $("start").hidden=$("group").hidden=true;cityPanel.hidden=false;
 $("citiesNav").setAttribute("aria-current","page");$("placesNav").removeAttribute("aria-current");
 const meta=cityMeta[zone],photo=cityImages[meta.title];
 $("cityTabs").innerHTML=Object.entries(cityMeta).map(([id,m])=>`<button data-zone="${id}" aria-pressed="${zone===id}">${m.title}<span>${m.era}</span></button>`).join("");
 $("cityIntro").innerHTML=`<div class="cityText"><div class="eyebrow">风云际会　 /　 城市群像</div><h1>${meta.title}</h1><p>${meta.intro}</p><div>${meta.shortcuts.map(([y,p])=>`<button data-season="${y}" data-venue="${p}"><span>${y} </span>${p} ↗</button>`).join("")}</div></div><figure><img src="${photo[0]}" alt="${meta.caption}"><figcaption>${meta.caption}　<a href="${photo[1]}" target="_blank" rel="noopener">${photo[2]} · ${photo[3]} ↗</a></figcaption></figure>`;
 updateCity();if(scroll)$("cityPanel").scrollIntoView();
}
function updateCity(){
 const {year,cat,place}=cityFilters,meta=cityMeta[currentCity];
 const rows=cityRecords.filter(r=>r.zone===currentCity);
 const venues=[...new Set(rows.map(r=>r.place))];
 const years=[...new Set(rows.flatMap(r=>Array.from({length:r.end-r.year+1},(_,i)=>r.year+i)))].sort();
 const counts=rows=>new Set(rows.flatMap(r=>r.members.map(m=>m.name))).size;
 const filtered=rows.filter(r=>atYear(r,year)&&(!place||r.place===place)&&(!cat||r.members.some(m=>m.category===cat)));
 const persons=new Map();
 for(const r of filtered)for(const m of r.members){
  if(cat&&m.category!==cat)continue;
  if(!persons.has(m.name))persons.set(m.name,[]);
  persons.get(m.name).push(r);
 }
 $("cityYear").innerHTML=choose(0,"全部年份",year)+years.map(y=>choose(y,y+" 年",year)).join("");
 $("cityCat").innerHTML=choose("","全部类别",cat)+Object.entries(cityTypes).map(([id,t])=>choose(id,t,cat)).join("");
 $("cityPlace").innerHTML=choose("","全部场所",place)+venues.map(p=>choose(p,p,place)).join("");
 $("cityTotals").textContent=counts(rows)+" 人 · "+venues.length+" 处地点与机构";
 $("cityTitle").textContent=(currentCity==="yanan"?"延安":cityPeriod(year))+" · "+(year||"历年")+"　"+persons.size+" 人";
 $("filterNote").textContent=[place,cityTypes[cat],filtered.length+" 条记录"].filter(Boolean).join("　/　");
 const featured=meta.leads.split(" ");
 const list=[...persons.keys()].sort((a,b)=>((featured.indexOf(a)+1)||99)-((featured.indexOf(b)+1)||99));
 const caption=n=>{const rs=persons.get(n),r=rs[0];return `<strong>${n}</strong><span>${cityTypes[cityStaff(r,n).category]} · ${year||cityYear(r)}</span><p>${r.place}　${r.title}${rs.length>1?" 等 "+rs.length+" 条":""}</p>`};
 const withImg=list.filter(n=>faces[n]),without=list.filter(n=>!faces[n]);
 $("cityPeople").innerHTML=persons.size?`<div class="portraitGrid">${withImg.map(n=>`<button class="placard" data-person="${n}"><div class="photo">${face(n)}</div>${caption(n)}</button>`).join("")}</div>${without.length?`<h3>文字名录 · ${without.length} 人</h3><div class="cityList">${without.map(n=>`<button class="placard" data-person="${n}">${caption(n)}</button>`).join("")}</div>`:""}`:'<p class="emptyCity">没有符合这组条件的记录。<button class="link" data-clear>清除筛选</button></p>';
 $("cityHistory").innerHTML=filtered.length?`<h3>地点与事件 · 查看名单和出处</h3>${filtered.map(cityLink).join("")}`:"";
 $("toRed").hidden=currentCity!=="beiping";
 const hash="#city/"+currentCity+"/"+year+"/"+encodeURIComponent(cat)+"/"+encodeURIComponent(place);
 history.replaceState(null,"",hash);
}
for(const [id,key] of [["cityYear","year"],["cityCat","cat"],["cityPlace","place"]]){
 $(id).onchange=e=>{cityFilters[key]=key==="year"?Number(e.target.value):e.target.value;updateCity()};
}
function resetCity(year=0,place=""){cityFilters={year,cat:"",place};updateCity();$("cityControls").scrollIntoView()}
function jumpCity(zone,year=0,place=""){
 dialog.close();const h="#city/"+zone+"/"+year+"//"+encodeURIComponent(place);
 if(location.hash===h)openCity(zone,year,"",place);else location.hash=h;
}
function readCity(scroll){
 const [,zone,y,c,p]=location.hash.split("/");
 if(!Object.hasOwn(cityMeta,zone))return openCity("yanan",0,"","",scroll);
 const decode=t=>{try{return decodeURIComponent(t||"")}catch{return ""}};
 const list=cityRecords.filter(r=>r.zone===zone);
 const validY=list.some(r=>atYear(r,+y))?+y:0;
 openCity(zone,validY,Object.hasOwn(cityTypes,decode(c))?decode(c):"",list.some(r=>r.place===decode(p))?decode(p):"",scroll);
}
document.addEventListener("click",ev=>{
 const d=ev.target.closest("button")?.dataset;if(!d)return;
 if(d.zone)jumpCity(d.zone);
 if(d.season)resetCity(+d.season,d.venue);
 if(d.clear!==undefined)resetCity();
 if(d.rid!==undefined)seeRecord(cityRecords[d.rid]);
 if(d.focusplace!==undefined){const r=cityRecords[d.focusplace];jumpCity(r.zone,r.year,r.place)}
});

window.addEventListener("hashchange",()=>{
 if(location.hash.startsWith("#city/"))return readCity(true);
 if(location.hash==="#start"&&$("start").hidden)return gallery();
 if(location.hash.startsWith("#place/")||!location.hash){gallery();$("start").scrollIntoView()}
});
gallery();if(location.hash.startsWith("#city/"))readCity(false);

catalog();render();
