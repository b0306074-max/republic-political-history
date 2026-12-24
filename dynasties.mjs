import {episodes, biographies, reigns, decisions} from "./ming-data.mjs";
import {events as hanEvents, people as hanPeople} from "./chronicle.mjs";

const stage = document.querySelector("#stage");
const popup = document.querySelector("#popup");
const people = [...biographies.keys()].sort((a,b)=>a.localeCompare(b,"zh-CN"));
const periods = [
  ["春秋","诸侯会盟与霸业","齐桓公、管仲、晋文公"],
  ["战国","七国变法与合纵连横","商鞅、苏秦、白起","war"],
  ["秦朝","六国归一与郡县治理","秦始皇、李斯、蒙恬"],
  ["楚汉","秦末起兵与楚汉相争","项羽、刘邦、韩信"],
  ["西汉","从文景之治到昭宣中兴","汉武帝、卫青、霍光"],
  ["东汉","光武中兴与外戚宦官","刘秀、马援、班超"],
  ["三国","三国风云","曹操、孙权、刘备","sg"],
  ["两晋南北朝","门阀政治与南北对峙","司马炎、谢安、刘裕"],
  ["隋朝","南北统一与大运河","杨坚、杨广、杨素"],
  ["唐朝","贞观之治与藩镇兴起","李世民、武则天、郭子仪"],
  ["五代十国","中原更迭与十国并立","朱温、李存勖、柴荣"],
  ["北宋","文官政治与变法之争","赵匡胤、王安石、司马光"],
  ["宋辽金夏","多政权并立与宋金和战","耶律阿保机、李元昊、岳飞"],
  ["元朝","行省制度与帝国治理","忽必烈、伯颜、脱脱"],
  ["明朝","大明风云","朱元璋、徐达、李善长","ming"],
  ["清朝","从八旗入关到晚清变局","康熙、雍正、慈禧"],
  ["民国","辛亥革命与近代转型","孙中山、蔡锷、宋庆龄"],
  ["共和国","共和国政治大明星兴衰史","中央机构名录与历届人物资料","prc"]
];
const features = {
  war:["战国","前475 — 前221","七雄逐鹿","循七国形势，读变法、合纵与兼并中的人物进退。","warring.html","warring.html#people","战国人物志"],
  ming:["明朝","1368 — 1644","大明风云","从开国北伐到晚明风云，另收南明纪事。","#ming","#figures","明代人物志"],
  sg:["汉末三国","184 — 280","三国风云","从黄巾起义到三分归晋，重访群雄争衡的岁月。","sanguo.html","sanguo.html#library","三国人物志"],
  prc:["近现代","1949 年起","共和国","沿中央委员会届次，查阅人物生涯与任职变动。","republic.html","republic.html#rank","查看排名榜"]
};
const samples = ["大明开国","靖难起兵","首下西洋","北京保卫战","考成法","诏狱六君子","北京陷落","南京立国"];
const founding = ["徐达","李善长","常遇春","刘基","汤和","李文忠","冯胜","邓愈","傅友德","廖永忠","蓝玉","沐英"];
const losses = new Map([
  ["胡惟庸案","胡惟庸"],["胡案再起","李善长"],["蓝玉案","蓝玉"],["南京陷落","朱允炆"],
  ["土木之变","王振"],["夺门之变","于谦"],["石亨下狱","石亨"],["西厂裁撤","汪直"],
  ["刘瑾伏诛","刘瑾"],["严嵩罢相","严嵩"],["高拱去位","高拱"],["魏忠贤败亡","魏忠贤"]
]);
const groups=["事件影响力","内阁","丞相","六部","宦官","将帅","开国功臣","失势记录","总榜"];
let episode=episodes[0], tab=groups[0], timer, pair=["朱元璋","朱棣"];
const pad=n=>String(n).padStart(2,"0");
const link=(e,label=e.title)=>`<a href="#ming/${e.id}">${label}</a>`;
const book=(vol)=>`<a class="source" target="_blank" rel="noopener" href="https://zh.wikisource.org/wiki/明史/卷${vol}">《明史》卷${vol} ↗</a>`;
const titles={明太祖:"朱元璋",洪武帝:"朱元璋",明成祖:"朱棣",永乐帝:"朱棣",建文帝:"朱允炆",明英宗:"朱祁镇",万历帝:"朱翊钧",崇祯帝:"朱由检",王阳明:"王守仁",朱载垕:"朱载坖"};
function personMatches(name,query){
  return name.includes(query)||Object.entries(titles).some(([alias,real])=>real===name&&alias.includes(query));
}
function avatar(name){
  const pos=["朱元璋","徐达","李善长","曹操","孙权","刘备"].indexOf(name);
  return pos<0 ? `<span class="monogram" aria-hidden="true">${name[0]}</span>` :
    `<span aria-hidden="true" class="face face-${pos%3} ${pos<3?"founder":""}"></span>`;
}
function home(key="ming"){
  const [era,dates,title,description,url,list,label]=features[key];
  const shortcuts=key==="prc" ? ["中央机构名录","排名榜","人物资料","历史节点","双人对照","资料与方法"] : [];
  stage.innerHTML=`<section class="cover ${key}"><div class="wrap">
    <div class="kicker">${era} <span>${dates}</span></div><h1>${title}</h1>
    <p>${description}</p><div class="actions"><a class="primary" href="${url}">进入${key==="war"?"战国":key==="ming"?"大明":key==="sg"?"三国":"共和国"}专区　→</a>
    <a class="secondary" href="${list}">${label}　↗</a></div></div></section>
    ${key==="prc"?'<div class="wrap note">照片出处　<a href="https://commons.wikimedia.org/wiki/File:Mao_Zedong_in_Soviet_Union_1957.png" target="_blank" rel="noopener">d/k · Public domain ↗</a></div>':""}
    <section class="wrap era-block"><div class="section-title"><h2>历代风云</h2><small>朱红标记为已开放专区</small></div>
    <div class="eras">${periods.map(([name,,,code],i)=>`<button data-era="${i}" class="${code?"available":""}" aria-pressed="${key===code}">${name}</button>`).join("")}</div></section>
    <section class="wrap showcase"><div class="section-title"><h2>${key==="prc"?"共和国档案":era+"人物榜"}</h2><a id="full" href="${url}">进入专区 →</a></div>
    ${key==="prc"?`<div class="links">${shortcuts.map((name,i)=>`<a href="republic.html#${["archive","rank","people","nodes","compare","method"][i]}">${name} ↗</a>`).join("")}</div>`:'<div class="quick"></div><div id="cards"></div>'}</section>`;
  if(key==="prc")return;
  if(key==="war"){
    stage.querySelector("#cards").innerHTML=`<div class="links"><a href="warring.html#e/32">商鞅变法 ↗</a><a href="warring.html#e/75">五国伐齐 ↗</a><a href="warring.html#e/100">长平之战 ↗</a><a href="warring.html#e/154">始皇定制 ↗</a><a href="warring.html#board">战国风云榜 ↗</a><a href="warring.html#travel">游士行迹 ↗</a></div>`;
    return;
  }
  const picks=key==="ming"?samples.map(t=>episodes.find(e=>e.title===t)):hanEvents.filter(e=>["黄巾起义","官渡之战","赤壁之战","夷陵之战","五丈原","三分归晋"].includes(e.title));
  const quick=stage.querySelector(".quick");
  quick.innerHTML=picks.map(e=>`<button data-pick="${e.id}">${e.title}</button>`).join("");
  function choose(e){
    const target=key==="ming"?"#ming/"+e.id:"sanguo.html#sg/"+e.id;
    quick.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",Number(b.dataset.pick)===e.id));
    stage.querySelector("#full").href=target;
    stage.querySelector("#cards").innerHTML=`<div class="cards">${e.cast.slice(0,3).map(p=>
      `<button class="card" data-name="${p.name}" data-origin="${key}">${avatar(p.name)}<span class="cardText"><small>第 ${p.rank} 位</small><strong>${p.name}</strong><span>${p.action}</span></span><em>↗</em></button>`).join("")}</div>
      <div class="note"><span>${e.year} 年 · ${e.title}　事件影响力编辑选评</span><a href="${target}">查看完整榜单 →</a></div>`;
  }
  quick.onclick=ev=>{
    const btn=ev.target.closest("button");
    if(btn)choose(picks.find(e=>e.id===Number(btn.dataset.pick)));
  };
  choose(key==="ming"?picks[0]:picks[2]);
}
function zone(){
  stage.innerHTML=`<div class="wrap zone"><div class="crumb"><a href="#home">历代首页</a>　/　大明专区</div>
    <section class="strip ming"><h1>大明风云</h1><p>1368 — 1644　附南明纪事至 1662 年</p></section>
    <div class="controls"><select id="reign" aria-label="选择时期">${[...reigns.keys()].map(r=>`<option>${r}</option>`).join("")}</select>
      <button data-step="-1" aria-label="上一事件">←</button><select id="event" aria-label="选择事件"></select>
      <button data-step="1" aria-label="下一事件">→</button><button id="play">▶ 播放</button></div>
    <div class="split"><aside><h2>大明年表</h2><div class="timeline">${episodes.map(e=>link(e,`<time>${e.year}</time>${e.title}`)).join("")}</div></aside>
    <section id="board"><div id="context"></div><div class="tabs">${groups.map(g=>`<button data-tab="${g}">${g}</button>`).join("")}</div><div id="ranking"></div></section></div></div>`;
}
function showEvent(){
  const e=episode;
  document.title=`${e.year} 年 · ${e.title} | 大明风云`;
  stage.querySelector("#reign").value=e.reign;
  stage.querySelector("#event").innerHTML=reigns.get(e.reign).map(n=>`<option value="${n.id}" ${n===e?"selected":""}>${n.year} 年　${n.title}</option>`).join("");
  stage.querySelectorAll("[data-step]").forEach(b=>b.disabled=!episodes[e.id+Number(b.dataset.step)]);
  const timeline=stage.querySelector(".timeline");
  timeline.querySelector("[aria-current]")?.removeAttribute("aria-current");
  const selected=timeline.children[e.id];
  selected.setAttribute("aria-current","step");
  timeline.scrollTop=selected.offsetTop-timeline.clientHeight/2+20;
  const lead=decisions[e.title];
  stage.querySelector("#context").innerHTML=`<div class="section-title"><h2>${e.title}</h2><button data-about>排名依据 ↗</button></div>
    <div class="context"><div><small>${e.reign}时期 · ${e.year} 年</small><strong>${e.emperor}</strong><span>${e.title==="移宫案"?"即将继位":e.title==="南京陷落"?"原在位皇帝":"在位皇帝"}</span></div>
    <div><small>${lead?"关键决策者 · 编辑选评":"事件焦点人物"}</small><strong>${lead||e.cast[0].name}</strong><span>${e.cast[0].name} · ${e.cast[0].action}</span></div></div>`;
  ranking();
}
function ranking(){
  const current=tab===groups[0];
  const lossesTab=tab==="失势记录";
  stage.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tab===tab));
  const previous=episodes[episode.id-1];
  let list, explanation;
  if(current){
    list=episode.cast.map(p=>{
      const last=previous?.cast.find(item=>item.name===p.name);
      const delta=last?.rank-p.rank;
      const change=!previous?"—":!last?"新入榜":!delta?"持平":(delta>0?"↑ ":"↓ ")+Math.abs(delta);
      return {...p,change};
    });
    explanation=`按事件影响力编排${previous?"，对比上一节点「"+previous.title+"」":""}。${book(episode.volume)}`;
  }else if(lossesTab){
    list=episodes.filter(e=>losses.has(e.title)).map(e=>{
      const name=losses.get(e.title);
      return {name,rank:e.year,action:e.title,change:"查看 →",event:e};
    });
    explanation="全时期选录 · 按年份排列，点击事件查看当时的去位或获罪经过。";
  }else{
    list=people.map(name=>{
      const records=biographies.get(name).filter(p=>tab==="总榜"||(tab==="开国功臣"?founding.includes(name):p.role===tab));
      return {name,records,count:records.length};
    }).filter(p=>p.count).sort((a,b)=>b.count-a.count);
    let rank=0;
    list.forEach((p,i)=>{
      if(!i||list[i-1].count!==p.count)rank=i+1;
      p.rank=rank;
      p.action=p.records.map(r=>r.episode.title).slice(0,2).join("、");
      p.change=p.count+" 次";
    });
    explanation=`全时期 · ${tab==="总榜"?"全部收录人物":tab==="开国功臣"?"开国功臣选录":"仅统计标注为“"+tab+"”的记录"}，按入榜次数排列，同数并列。${tab==="内阁"||tab==="丞相"?book(109)+book(110):tab==="宦官"?book(304)+book(305):""}`;
  }
  stage.querySelector("#ranking").innerHTML=`<p class="explain">${explanation}</p>
    <div class="row headings"><span>${lossesTab?"年份":"排名"}</span><span>人物</span><span>${current?"事件中的行动":"关联事件"}</span><span>${current?"变化":lossesTab?"详情":"次数"}</span></div>
    ${list.map(p=>`<button class="row" ${lossesTab?'data-go="'+p.event.id+'"':'data-name="'+p.name+'"'}><b>${pad(p.rank)}</b><strong>${avatar(p.name)}${p.name}</strong><span>${p.action}</span><span>${p.change}</span></button>`).join("")}`;
}
function recordsFor(name,sg=false){
  return (sg?hanPeople:biographies).get(name).map(record=>{
    const e=record.episode||record.event;
    const title=e.year+" 年 · "+e.title;
    return `<article><div>${sg?`<a href="sanguo.html#sg/${e.id}">${title}</a>`:link(e,title)}<b>第 ${record.rank} 位</b></div><p>${record.role?record.role+" · ":""}${record.action}</p>${sg?`<a class="source" href="https://zh.wikisource.org/wiki/資治通鑑/卷0${e.volume}" target="_blank" rel="noopener">《资治通鉴》卷${e.volume} ↗</a>`:book(e.volume)}</article>`;
  }).join("");
}
function grid(names){
  return names.map(n=>`<button data-name="${n}">${avatar(n)}<span>${n}<small>入榜 ${biographies.get(n).length} 次</small></span></button>`).join("")||"<p>暂无匹配人物</p>";
}
function figures(){
  return `<section class="wrap library"><div class="crumb"><a href="#ming">大明专区</a>　/　人物志</div><h1>明代人物志</h1><p>${people.length} 位相关人物，按拼音排列 · <a href="sanguo.html#library">三国人物志</a>　<a href="republic.html#people">共和国人物资料</a></p>
    <input type="search" id="filter" aria-label="筛选明代人物" placeholder="输入姓名，如张居正"><div class="persons">${grid(people)}</div></section>`;
}
function compare(){
  return `<section class="wrap library"><div class="crumb"><a href="#ming">大明专区</a>　/　双人对照</div><h1>明代人物对照</h1>
    <p>按事件年份对照入榜事迹。　<a href="sanguo.html#duel">三国对照</a>　<a href="republic.html#compare">共和国对照</a></p>
    <div class="duel">${pair.map((n,i)=>`<div><select aria-label="${i?"右":"左"}侧人物" data-side="${i}">${people.filter(p=>p!==pair[1-i]).map(p=>`<option${n===p?" selected":""}>${p}</option>`).join("")}</select><h2>${n}</h2><p>入榜 ${biographies.get(n).length} 次</p>${recordsFor(n)}</div>`).join("")}</div></section>`;
}
function modal(title,content){
  stop();
  popup.innerHTML=`<div class="modal-head"><h2 id="dialog-title">${title}</h2><button data-close aria-label="关闭">×</button></div>${content}`;
  if(!popup.open)popup.showModal();
  popup.scrollTop=0;
}
function search(q){
  const ming=q?people.filter(n=>personMatches(n,q)):["朱元璋","朱棣","张居正","于谦","戚继光","魏忠贤"];
  const selected=episodes.filter(e=>q?(e.title+e.year+e.reign).includes(q):samples.includes(e.title));
  const sg=[...hanPeople.keys()].filter(n=>q?n.includes(q):["曹操","刘备","孙权"].includes(n));
  const han=q?hanEvents.filter(e=>(e.title+e.year).includes(q)):[];
  popup.querySelector("#results").innerHTML=`<h3>明代人物</h3><div class="persons">${grid(ming)}</div>
    <h3>大明纪事</h3><div class="matches">${selected.map(e=>link(e,e.year+" · "+e.title)).join("")||"暂无匹配事件"}</div>
    <h3>三国人物与事件</h3><div class="matches">${sg.map(n=>`<button data-origin="sg" data-name="${n}">${n}</button>`).join("")}${han.map(e=>`<a href="sanguo.html#sg/${e.id}">${e.year} · ${e.title}</a>`).join("")||(!sg.length?"暂无匹配":"")}</div>
    <p><a class="source" href="warring.html#people">前往战国人物志检索 →</a></p><p><a class="source" href="republic.html#people">前往共和国人物资料检索 →</a></p>`;
}
function stop(){
  clearInterval(timer);
  timer=null;
  const button=stage.querySelector("#play");
  if(button)button.textContent="▶ 播放";
}
function go(id,playing=false){
  if(!playing)stop();
  episode=episodes[id];
  tab=groups[0];
  history.replaceState(null,"","#ming/"+id);
  showEvent();
  stage.querySelector(".tabs").scrollLeft=0;
  if(playing&&episode===episodes.at(-1))stop();
}
function render(){
  stop();
  popup.close();
  const [page,id]=location.hash.slice(1).split("/");
  const key=["ming","figures","versus"].includes(page)?page:"home";
  document.querySelectorAll("nav a").forEach(a=>{
    if(a.hash==="#"+key)a.setAttribute("aria-current","page");
    else a.removeAttribute("aria-current");
  });
  const within=key==="ming"&&stage.querySelector("#board");
  document.title="中华风云榜 · 历代风云";
  if(key==="ming"){
    if(!within)zone();
    episode=episodes[Number(id)]||episodes[0];
    tab=groups[0];
    showEvent();
    stage.querySelector(".tabs").scrollLeft=0;
  }else if(key==="figures")stage.innerHTML=figures();
  else if(key==="versus")stage.innerHTML=compare();
  else home(Object.hasOwn(features,id)?id:"ming");
  if(!within||within.getBoundingClientRect().top<0)window.scrollTo(0,0);
}
document.addEventListener("click",event=>{
  const anchor=event.target.closest("a");
  if(anchor){
    if(anchor.hash)popup.close();
    if(anchor.pathname===location.pathname&&anchor.hash===location.hash)render();
    return;
  }
  const b=event.target.closest("button");
  if(!b)return;
  const d=b.dataset;
  if("close" in d)popup.close();
  if("era" in d){
    const [name,title,examples,key]=periods[Number(d.era)];
    if(key)location.hash="home/"+key;
    else modal(name+" · "+title,`<p>代表人物　${examples}</p><p>本期仅开放索引。可先查阅以下专区。</p><div class="matches"><a href="sanguo.html">三国风云 →</a><a href="#ming">大明风云 →</a><a href="republic.html">共和国 →</a></div>`);
  }
  if("go" in d){go(Number(d.go));stage.querySelector("#context").scrollIntoView();}
  if(d.step)go(episode.id+Number(d.step));
  if(d.tab){stop();tab=d.tab;ranking();}
  if(b.id==="play"){
    if(timer)return stop();
    go(episode===episodes.at(-1)?0:episode.id);
    b.textContent="Ⅱ 暂停";
    timer=setInterval(()=>go(episode.id+1,true),4000);
  }
  if(d.name){
    const sg=d.origin==="sg";
    modal(d.name,`<div class="summary">${avatar(d.name)}<div>${sg?"三国":"明代"}人物志 · 入榜 ${(sg?hanPeople:biographies).get(d.name).length} 次<br>${sg?'<a class="link" href="sanguo.html#library">三国人物志 →</a>':`<button class="link" data-vs="${d.name}">与他人对照 →</button>`}</div></div>${recordsFor(d.name,sg)}`);
  }
  if(d.vs){
    pair=[d.vs,d.vs==="朱元璋"?"朱棣":"朱元璋"];
    if(location.hash==="#versus")render();
    else location.hash="versus";
  }
  if(b.id==="search"){
    modal("人物与事件检索",'<input type="search" id="query" aria-label="搜索关键词" placeholder="输入人名、年号、年份或事件"><div id="results"></div>');
    search("");
    popup.querySelector("input").focus();
  }
  if("about" in d)modal("榜单说明与史料",`<p>大明卷选编 ${episodes.length} 个事件、${people.length} 位相关人物，含南明和交战方。以事件发生时的帝位归属和当事人的行动分别呈现皇帝与决策者。年号按对应君主分期，含即位当年；同年多事分列。</p>
    <p>事件影响力由编辑依据决策、执行和事件后果排列。升降对比紧邻的上一事件，“新入榜”指上一节点未出现。人物受挫也可能居于事件前列。</p>
    <p>全时期分榜统计标注该身份的入榜次数。文臣领兵时可归入将帅。洪武丞相与后来内阁分列，人物页展示各次身份。失势记录按时间排列。入选范围有限，名次不能代表完整官阶或历史功过。</p>
    <p>本纪按皇帝分卷，南明参看诸王及相关列传。链接指向核查线索，具体事迹仍需结合列传复核。官职可参阅${book(109)}、${book(110)}；内廷参阅${book(304)}、${book(305)}。</p>
    <div class="matches"><a href="sanguo.html">三国专区 →</a><a href="republic.html#method">共和国资料与方法 →</a></div>`);
});
document.addEventListener("change",ev=>{
  const input=ev.target;
  if(input.id==="event")go(Number(input.value));
  if(input.id==="reign")go(reigns.get(input.value)[0].id);
  if(input.hasAttribute("data-side")){
    const side=Number(input.dataset.side);
    pair[side]=input.value;
    stage.innerHTML=compare();
    stage.querySelectorAll("[data-side]")[side].focus({preventScroll:true});
  }
});
document.addEventListener("input",ev=>{
  if(ev.target.id==="filter")stage.querySelector(".persons").innerHTML=grid(people.filter(n=>personMatches(n,ev.target.value.trim())));
  if(ev.target.id==="query")search(ev.target.value.trim());
});
window.addEventListener("hashchange",render);
render();

