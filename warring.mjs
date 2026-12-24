import {records,profiles,paths} from "./warring-data.mjs";
import {geography} from "./warring-map.mjs";
const $=id=>document.getElementById(id), states="秦赵魏韩齐燕楚", all=[...profiles.values()];
const phases=[
[475,"晋室分权","晋国内部卿族争权，东南吴越相争。韩、赵、魏尚为晋卿。"],
[403,"三家受封","韩、赵、魏获周室承认。魏凭河西与中原的据点向外扩张。"],
[375,"韩都新郑","韩灭郑，魏仍处在列国争夺的中心。"],
[356,"秦行新法","秦以耕战与军功整顿国政，魏在东方与齐交锋。"],
[341,"马陵转势","魏在马陵受挫，齐势上升，秦加紧争夺河西。"],
[316,"秦取巴蜀","秦获得西南腹地，东方诸国在合纵与连横之间选择。"],
[284,"燕师破齐","乐毅统兵攻入临淄，齐在莒与即墨维持抵抗。"],
[278,"楚都东迁","秦拔郢，楚向东转移。秦赵在太行山两侧争夺要地。"],
[260,"长平决战","上党之争引出秦赵决战。赵军遭受重创，邯郸面临威胁。"],
[257,"诸侯救赵","魏楚救赵，邯郸解围。秦继续谋求向东扩张。"],
[230,"六国相继亡","秦先取韩，继而分兵攻赵、魏、楚与燕，最后进军齐地。"],
[221,"天下归秦","齐王建降秦，六国尽亡。秦廷议定帝号与地方治理制度。"]];
const places={长平:[112.9,35.8],晋阳:[112.5,37.8],洛邑:[112.45,34.65],咸阳:[108.7,34.4],栎阳:[109.2,34.6],临淄:[118.3,36.8],郢:[112.2,30.4],新郑:[113.7,34.4],邯郸:[114.5,36.6],大梁:[114.3,34.8],寿春:[116.8,32.6],渑池:[111.8,34.8],即墨:[120.4,36.8],蓟:[116.4,39.9],上党:[113.1,36.2],安邑:[111,35.1],莒:[118.8,35.6],伊阙:[112.45,34.55],成都:[104.1,30.6],易水:[115.5,39.3],函谷关:[110.9,34.6],邺:[114.6,36.3],陈:[114.9,33.7],辽东:[123.2,41.3],兰陵:[118,34.8]};
const coord=([x,y])=>[(x-101)*50,(44-y)*50];
let current=records[100],timer,tab=0;
const option=(text,value)=>`<option value="${value}">${text}</option>`;
const ref=v=>`<a class="source" target="_blank" rel="noopener" href="https://zh.wikisource.org/wiki/史記/卷${String(v).padStart(3,"0")}">《史记》卷${v} ↗</a>`;
const person=n=>`<button data-person="${n}">${n}</button>`;
function map(y,place){
 const canvas=$("map").querySelector("canvas"),ctx=canvas.getContext("2d");
 canvas.width=1200;canvas.height=900;
 ctx.fillStyle="#c4d4ce";ctx.fillRect(0,0,1200,900);
 for(const group of ["land","water"])for(const shape of geography[group]){
  ctx.beginPath();shape.forEach((p,i)=>ctx[i?"lineTo":"moveTo"](...coord(p)));
  ctx.fillStyle="#f1e7d2";ctx.strokeStyle="#96b4b0";ctx.lineWidth=2;
  if(group==="land")ctx.fill();ctx.stroke();
 }
 const caps=[
 ["秦",y>383?[107.4,34.5]:y>350?places.栎阳:places.咸阳,15,48,0],
 ["赵",y>386?places.晋阳:y<=228?[114.6,39.8]:places.邯郸,40,24,222],
 ["魏",y>360?places.安邑:places.大梁,66,65,225],
 ["韩",y>375?[113.48,34.15]:places.新郑,34,66,230],
 ["齐",y<=284&&y>279?places.莒:places.临淄,82,40,221],
 ["燕",y<=226?places.辽东:places.蓟,71,13,222],
 ["楚",y>278?places.郢:y>241?places.陈:places.寿春,52,87,223]];
 $("pins").innerHTML=caps.map(([s,p,l,t,end])=>{
 if(y<=end)return "";
 const [x,z]=coord(p);
 ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(l*12,t*9);ctx.strokeStyle="#796441";ctx.stroke();
 ctx.beginPath();ctx.arc(x,z,6,0,7);ctx.fillStyle="#564731";ctx.fill();
 return `<button style="left:${l}%;top:${t}%" data-state="${s}" aria-pressed="${$("country").value===s}">${y>403&&"赵魏韩".includes(s)?s+"氏":s==="赵"&&y<=228?"代":s}</button>`;
 }).join("");
 if(places[place]){
 const [x,z]=coord(places[place]);ctx.strokeStyle="#a13222";ctx.lineWidth=6;ctx.beginPath();ctx.arc(x,z,17,0,7);ctx.stroke();
 }
}
function draw(id){
 current=records[id];const {year,title,cast,place,vol,type}=current;
 $("event").value=$("slider").value=id;$("prev").disabled=id===0;$("next").disabled=id===records.length-1;
 const phase=phases.findLast(p=>year<=p[0]);
 $("epochs").innerHTML=phases.map(p=>`<button aria-pressed="${phase===p}" data-id="${records.findIndex(e=>e.year<=p[0])}">${p[0]}</button>`).join("");
 map(year,place);
 $("story").innerHTML=`<small>前 ${year} 年　/　${place} ${places[place]?"":"（未定位）"}　/　${type}</small><h2>${title}</h2>
 <p><b>${phase[1]}</b>　${phase[2]}</p>${cast.map(c=>`<div class="line"><small>${c.state}</small>${person(c.name)}<span>${c.action}</span></div>`).join("")}<p>${ref(vol)}</p>`;
}
function stop(){clearInterval(timer);timer=null;$("play").textContent="▷　自动推演"}
function go(id,scroll=false){
 if(!records[id])return;
 draw(id);history.replaceState(null,"","#e/"+id);if(scroll)$("atlas").scrollIntoView();
}
$("event").innerHTML=records.map(e=>option("前"+e.year+" · "+e.title,e.id)).join("");
$("slider").max=records.length-1;
$("event").onchange=$("slider").oninput=e=>{stop();go(+e.target.value)};
$("prev").onclick=()=>{stop();go(current.id-1)};
$("next").onclick=()=>{stop();go(current.id+1)};
$("play").onclick=()=>{
 if(timer)return stop();
 if(current.id===records.length-1)go(0);
 $("play").textContent="Ⅱ　暂停推演";timer=setInterval(()=>{go(current.id+1);if(current.id===records.length-1)stop()},3500)
};
const categories=["总榜","君王","名将","名相","谋略","外交","四公子","兴衰","大战"];
const aliases={信陵君:"魏无忌",平原君:"赵胜",春申君:"黄歇",孟尝君:"田文",嬴政:"秦始皇 秦王政",商鞅:"卫鞅 公孙鞅",范雎:"范睢",荀子:"荀况",孟子:"孟轲",庄子:"庄周",秦庄襄王:"异人 子楚",冯驩:"冯谖"};
$("country").innerHTML=option("列国","")+[...states,"其他"].map(s=>option(s,s)).join("");
function rank(){
 $("tabs").innerHTML=categories.map((label,i)=>`<button aria-pressed="${i===tab}" data-tab="${i}">${label}</button>`).join("");
 const s=$("country").value;
 const rows=all.map(p=>{
 const entries=p.items.filter(({state,role,e,name})=>(!s||(s==="其他"?!states.includes(state):s===state))&&
 [true,role==="君",role==="将",role==="相","谋士".includes(role),role==="使"||e.type==="交",["信陵君","孟尝君","春申君","平原君"].includes(name),e.type==="变",e.type==="战"][tab]);
 return {name:p.name,n:entries.length,entries};
 }).filter(p=>p.n).sort((a,b)=>b.n-a.n);
 let pos=0;
 $("list").innerHTML=`<small>${["全部事件","以君主身份出场","以将领身份出场","以相臣身份出场","以谋士或士人身份出场","出使或参与外交事件","四公子相关事件","参与政局变动","参与战事"][tab]} · 按入选事件数排序，同数并列 · 共 ${rows.length} 人</small>`+
 (rows.length?rows.map(({name,n,entries},i)=>{
 if(!i||n!==rows[i-1].n)pos=i+1;
 return `<div class="line"><em>${String(pos).padStart(2,"0")}</em>${person(name)}<span>${[...new Set(entries.map(x=>x.state))].join("·")}　${entries[0].e.title}</span><small>${n} 次</small></div>`;
 }).join(""):"<p>该国暂无本类记录，可切换到列国。</p>");
}
$("country").onchange=()=>{rank();map(current.year,current.place)};
const pathText=n=>paths[n]?[...paths[n][0]].join(" → "):"";
$("routes").innerHTML=Object.keys(paths).map(n=>`<div>${person(n)}<small>${pathText(n)}</small></div>`).join("");
const match=(p,q)=>[p.name,aliases[p.name],p.state,p.bio,paths[p.name]?.[0],...p.items.flatMap(x=>[x.state,x.e.title])].some(v=>v?.includes(q));
function directory(){
 const result=all.filter(p=>match(p,$("query").value.trim()));
 $("total").textContent=result.length+" / "+all.length+" 人";
 $("directory").innerHTML=result.map(p=>person(p.name)).join("")||"未找到相关人物";
}
$("query").oninput=directory;
const dialog=$("popup");
function modal(title,body){
 stop();dialog.innerHTML=`<div class="modal-head"><h2 id="dt">${title}</h2><button aria-label="关闭" id="close">×</button></div>${body}`;
 $("close").onclick=()=>dialog.close();if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function detail(n){
 const p=profiles.get(n);
 modal(n,`<p>${aliases[n]||""}　${p.items.length?"入选 "+p.items.length+" 个事件":"人物小传 · 不计榜单"}</p>`+
 (paths[n]?`<p>${pathText(n)}　${ref(paths[n][1])}</p>`:"")+
 (p.bio?`<p>${p.state} · ${p.bio}　${ref(p.vol)}</p>`:"")+
 p.items.map(({state,e,action})=>`<div class="entry"><button data-id="${e.id}">前${e.year}　${e.title} ↗</button><p>${state} · ${action}　${ref(e.vol)}</p></div>`).join(""));
}
$("search").onclick=()=>{
 modal("检索战国",'<input type="search" id="find" placeholder="如白起、长平、前260" aria-label="搜索"><div id="results"></div>');
 const input=$("find");input.focus();
 input.oninput=()=>{
 const q=input.value.trim();
 $("results").innerHTML=records.filter(e=>(e.title+e.place+"前"+e.year).includes(q)).map(e=>`<button data-id="${e.id}">前${e.year} · ${e.title}</button>`).join("")+
 all.filter(p=>match(p,q)).map(p=>person(p.name)).join("")||"未找到匹配项";
 };input.oninput();
};
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 const {person:name,id,state,tab:index}=b.dataset;
 if(name)detail(name);
 if(id!==undefined){stop();dialog.close();go(+id,true)}
 if(state){stop();$("country").value=state;tab=0;$("country").onchange();location.hash="board";$("board").scrollIntoView()}
 if(index!==undefined){tab=+index;rank()}
});
function route(){
 const m=location.hash.match(/^#e\/(\d+)$/);if(m&&records[+m[1]]){stop();go(+m[1],true)}
 else if(["#people","#board","#travel","#atlas"].includes(location.hash))$(location.hash.slice(1)).scrollIntoView();
}
draw(current.id);rank();directory();route();addEventListener("hashchange",route);

