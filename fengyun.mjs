import {events, people} from "./chronicle.mjs";

const stage = document.querySelector("#stage");
const popup = document.querySelector("#popup");
const featured = events.find(e => e.title === "赤壁之战");
const portraits = ["曹操", "孙权", "刘备"];
const names = [...people.keys()].sort((a,b) => a.localeCompare(b, "zh-CN"));
const totals = [...names].sort((a,b) => people.get(b).length - people.get(a).length);
const totalRank = name => totals.findIndex(other => people.get(other).length === people.get(name).length) + 1;
const overview = ["黄巾起义","官渡之战","赤壁之战","定军山之战","夷陵之战","五丈原","高平陵之变","三分归晋"];
const leading = ["袁绍","曹操","刘备","孙权","司马懿","诸葛亮","周瑜","吕布"];
const number = n => String(n).padStart(2, "0");
let timer;
let active = featured;
let category = "event";
let pair = ["曹操","刘备"];

function source(e) {
  return `<a class="source" target="_blank" rel="noopener noreferrer" href="https://zh.wikisource.org/wiki/資治通鑑/卷0${e.volume}">《资治通鉴》卷${e.volume} ↗</a>`;
}
function avatar(name) {
  const index = portraits.indexOf(name);
  return index < 0 ? `<span class="monogram" aria-hidden="true">${name[0]}</span>` :
    `<span class="face face-${index}" aria-hidden="true"></span>`;
}
function eventLink(e, label = e.title) {
  return `<a href="#sg/${e.id}">${label}</a>`;
}
function choices(list, selected) {
  return list.map(name => `<option${name===selected ? " selected" : ""}>${name}</option>`).join("");
}
function crumb(title) {
  return `<div class="crumb"><a href="#home">首页</a>　/　${title}</div>`;
}
function home() {
  return `<section class="cover"><div class="wrap">
    <div class="kicker">汉末三国　<span>184 — 280</span></div>
    <h1>三国风云</h1>
    <p>从黄巾起义到三分归晋，沿 ${events.length} 个历史节点，<br>看 ${names.length} 位人物的进退与沉浮。</p>
    <a class="primary" href="#sg">进入三国专区　→</a>
    <a class="secondary" href="republic.html">共和国专区　↗</a>
  </div></section>
  <section class="wrap block">
    <div class="section-title"><h2>风云人物榜</h2><a href="#sg">完整榜单　→</a></div>
    <div class="quick">${overview.map(title => {
      const e = events.find(item=>item.title===title);
      return `<button data-jump="${e.id}" aria-pressed="${e===active}">${title}</button>`;
    }).join("")}</div>
    <div id="highlights"></div>
  </section>
  <section class="wrap republic">
    <div><div class="kicker">近现代　<span>1949 年起</span></div><h2>共和国政治大明星兴衰史</h2>
    <p>按时期、届次与全会节点，查阅中央机构名录和人物生涯。</p>
    <a class="primary" href="republic.html">进入共和国专区　→</a></div>
    <div class="links">${Object.entries({archive:"中央机构名录",rank:"排名榜",people:"人物资料",nodes:"历史节点",compare:"双人对照",method:"资料与方法"}).map(([key,text])=>`<a href="republic.html#${key}">${text} <span>↗</span></a>`).join("")}</div>
  </section>`;
}
function highlights() {
  document.querySelectorAll("[data-jump]").forEach(b=>b.setAttribute("aria-pressed",Number(b.dataset.jump)===active.id));
  document.querySelector("#highlights").innerHTML = `<div class="cards">${active.cast.slice(0,3).map(({name, action, rank})=>
    `<button class="card" data-person="${name}">${avatar(name)}<span class="cardText"><small>第 ${rank} 位</small><strong>${name}</strong><span>${action}</span></span><em>↗</em></button>`).join("")}</div>
    <div class="note"><span>公元 ${active.year} 年 · ${active.title}　按事件影响力编排</span>${eventLink(active,"查看此役全榜 →")}</div>`;
  document.querySelector(".section-title a").href = "#sg/"+active.id;
}
function movement(name, rank, e) {
  const previous = events[e.id - 1]?.cast.find(item=>item.name===name);
  if (!previous) return e.id ? "新入榜" : "—";
  const delta = previous.rank-rank;
  return delta ? `<span class="${delta>0?"up":"down"}">${delta>0?"↑":"↓"} ${Math.abs(delta)}</span>` : "持平";
}
function board() {
  const all = category==="total";
  const list = all ? totals.map(name=>({name,rank:totalRank(name),action:people.get(name).length+" 次"})) : active.cast;
  return `<div class="section-title"><h2>${all?"入榜次数总榜":active.title}</h2><button data-info>排名依据 ↗</button></div>
    <div class="tabs"><button data-tab="event" aria-pressed="${!all}">事件影响力榜</button><button data-tab="total" aria-pressed="${all}">入榜次数总榜</button></div>
    <p class="explain">${all?"汇总全部 "+events.length+" 个节点，同次数并列。":"公元 "+active.year+" 年 · 编辑选评，变化对比"+(active.id?"上一节点「"+events[active.id-1].title+"」":"起始节点")+"。 "+source(active)}</p>
    <div class="row headings"><span>排名</span><span>人物</span><span>${all?"入榜次数":"事件中的行动"}</span><span>${all?"首次入榜":"变化"}</span></div>
    ${list.map(({name,rank,action})=>`<button data-person="${name}" class="row"><b>${number(rank)}</b><strong>${avatar(name)}${name}</strong><span>${action}</span><span>${all?people.get(name)[0].event.year+" 年":movement(name,rank,active)}</span></button>`).join("")}`;
}
function zone() {
  return `<div class="wrap zone">${crumb("三国专区")}
    <section class="strip"><h1>三国风云</h1><p>公元 184 — 280 年　｜　${events.length} 个节点 · ${names.length} 位人物</p></section>
    <div class="controls"><button data-step="-1" aria-label="上一节点">←</button>
    <select aria-label="历史节点" id="event">${events.map(e=>`<option value="${e.id}"${e===active?" selected":""}>${e.year} 年　${e.title}</option>`).join("")}</select>
    <button data-step="1" aria-label="下一节点">→</button><button id="play">▶ 播放</button></div>
    <div class="split"><aside><h2>大事年表</h2><div class="timeline">${events.map(e=>eventLink(e,`<time>${e.year}</time>${e.title}`)).join("")}</div></aside>
    <section id="board"></section></div></div>`;
}
function refresh() {
  document.querySelector("#board").innerHTML=board();
  document.querySelector("#event").value=active.id;
  document.querySelectorAll("[data-step]").forEach(b=>b.disabled=!events[active.id+Number(b.dataset.step)]);
  const timeline=document.querySelector(".timeline");
  timeline.querySelector("[aria-current]")?.removeAttribute("aria-current");
  const current=timeline.children[active.id];
  current.setAttribute("aria-current","step");
  timeline.scrollTop=current.offsetTop-timeline.clientHeight/2+current.offsetHeight/2;
  document.title=active.year+" 年 · "+active.title+" | 中华风云榜";
}
function stop() {
  clearInterval(timer);
  timer=null;
  const play=document.querySelector("#play");
  if(play)play.textContent="▶ 播放";
}
function advance() {
  if (active===events.at(-1)) return stop();
  active=events[active.id+1];
  history.replaceState(null,"","#sg/"+active.id);
  refresh();
  if(active===events.at(-1))stop();
}
function library() {
  return `<section class="wrap library">${crumb("三国人物志")}<h1>三国人物志</h1>
  <p>共 ${names.length} 人 · 按姓名拼音排序</p>
  <input type="search" id="filter" aria-label="筛选人物" placeholder="输入姓名，如诸葛亮">
  <div class="persons">${personGrid(names)}</div></section>`;
}
function personGrid(list) {
  return list.map(name=>`<button data-person="${name}">${avatar(name)}<span>${name}<small>入榜 ${people.get(name).length} 次</small></span></button>`).join("") || "<p>没有对应人物，请换个姓名。</p>";
}
function historyList(name) {
  return people.get(name).map(({event,action,rank})=>`<article><div>${eventLink(event,event.year+" 年 · "+event.title)}<b>第 ${rank} 位</b></div><p>${action}</p>${source(event)}</article>`).join("");
}
function duel() {
  return `<section class="wrap library">${crumb("双人对照")}<h1>双人对照</h1><p>对照两人在三国节点中的入榜记录。<a href="republic.html#compare">共和国人物对照 ↗</a></p>
    <div class="duel">${pair.map((name,i)=>`<div><select data-side="${i}" aria-label="${i?"右":"左"}侧人物">${choices(names.filter(n=>n!==pair[1-i]),name)}</select>
      <h2>${name}</h2><p>入榜 ${people.get(name).length} 次</p>${historyList(name)}</div>`).join("")}</div></section>`;
}
function modal(title,content) {
  stop();
  popup.innerHTML=`<div class="modal-head"><h2 id="dialog-title">${title}</h2><button aria-label="关闭" data-close>×</button></div>${content}`;
  if(!popup.open)popup.showModal();
  popup.scrollTop=0;
}
function profile(name) {
  modal(name,`<div class="summary">${avatar(name)}<div>三国人物志 · 入榜 ${people.get(name).length} 次<br><button class="link" data-vs="${name}">与他人对照 →</button></div></div>${historyList(name)}`);
}
function search(query) {
  const matched=names.filter(n=>n.includes(query));
  const found=events.filter(e=>e.title.includes(query)||String(e.year).includes(query));
  document.querySelector("#results").innerHTML=`<h3>人物</h3><div class="persons">${personGrid(query?matched:leading)}</div><h3>事件</h3><div class="matches">${found.map(e=>eventLink(e,e.year+" · "+e.title)).join("")||"暂无对应事件"}</div>`;
}
function render() {
  stop();
  popup.close();
  const [page="home",id]=location.hash.slice(1).split("/");
  const key=["sg","duel","library"].includes(page)?page:"home";
  document.querySelectorAll("nav a").forEach(a=>{
    if(a.hash==="#"+key)a.setAttribute("aria-current","page");
    else a.removeAttribute("aria-current");
  });
  document.title="中华风云榜";
  if(key==="sg"){
    active=events[Number(id)]??featured;
    category="event";
    if(!document.querySelector("#board"))stage.innerHTML=zone();
    refresh();
    return;
  }
  if(key==="home"){
    active=featured;
    stage.innerHTML=home();
    highlights();
  }else stage.innerHTML=key==="library"?library():duel();
}
document.addEventListener("click",event=>{
  const link=event.target.closest("a");
  if(link){
    if(popup.open&&link.hash)popup.close();
    if(link.hash===location.hash&&link.pathname===location.pathname){
      stop();
      if(link.closest(".timeline")){category="event";refresh();}
      window.scrollTo(0,0);
    }
    return;
  }
  const button=event.target.closest("button");
  if(!button)return;
  const d=button.dataset;
  if("close" in d)popup.close();
  if(d.jump){active=events[Number(d.jump)];highlights();}
  if(d.person)profile(d.person);
  if(d.vs){
    pair=[d.vs,d.vs==="曹操"?"刘备":"曹操"];
    popup.close();
    if(location.hash==="#duel")render();
    else location.hash="duel";
  }
  if(d.step)location.hash="sg/"+(active.id+Number(d.step));
  if(d.tab){stop();category=d.tab;refresh();}
  if(button.id==="play"){
    if(timer)return stop();
    category="event";
    if(active===events.at(-1)){
      active=events[0];
      history.replaceState(null,"","#sg/0");
    }
    refresh();
    button.textContent="Ⅱ 暂停";
    timer=setInterval(advance,3500);
  }
  if(button.id==="search"){
    modal("搜索三国人物或事件",'<input id="query" type="search" placeholder="姓名、年份或事件" aria-label="搜索关键词"><div id="results"></div>');
    search("");
    document.querySelector("#query").focus();
  }
  if("info" in d)modal("榜单说明与史料",`<p>事件影响力榜由编辑按人物在该事件中的决策、指挥、行动与后果综合排序，包含胜败双方。名次仅适用于所选事件，不能据此推断官阶、综合能力或历史功过。</p>
    <p>升降比较相邻两个事件的名次。“新入榜”表示上一事件未收录此人。总榜以每人入选的事件数计，同数并列，受选材影响。</p>
    <p>三国专区从东汉末年起叙，延至西晋灭吴。年份沿用史书系年。各条目附《资治通鉴》对应卷次，供回查纪事。人物事迹可参阅<a target="_blank" rel="noopener" href="https://zh.wikisource.org/wiki/三國志">《三国志》↗</a>。榜单名次为本站编排，插图为 AI 艺术想象。</p>
    <a href="republic.html#method">共和国专区的资料与方法 →</a>`);
});
document.addEventListener("input",e=>{
  if(e.target.id==="query")search(e.target.value.trim());
  if(e.target.id==="filter")document.querySelector(".persons").innerHTML=personGrid(names.filter(n=>n.includes(e.target.value.trim())));
});
document.addEventListener("change",e=>{
  if(e.target.id==="event")location.hash="sg/"+e.target.value;
  if(e.target.hasAttribute("data-side")){
    pair[Number(e.target.dataset.side)]=e.target.value;
    stage.innerHTML=duel();
    stage.querySelectorAll("[data-side]")[Number(e.target.dataset.side)].focus({preventScroll:true});
  }
});
window.addEventListener("hashchange",e=>{
  const withinZone=new URL(e.oldURL).hash.startsWith("#sg")&&location.hash.startsWith("#sg");
  render();
  if(!withinZone||window.scrollY>stage.querySelector("#board").offsetTop)window.scrollTo(0,0);
});
render();
