import {faces} from './places.mjs';
import {cityImages} from './city-data.mjs';
import {loveImages} from './love-images.mjs';
import {bibliography,ties,chapters} from './love-data.mjs';

const $=id=>document.getElementById(id);
const pictures={...faces,...cityImages,...loveImages};
const names=[...new Set(ties.flatMap(e=>[e.a,e.b]))].sort((a,b)=>a.localeCompare(b,'zh'));
const links=n=>ties.filter(e=>e.a===n||e.b===n);
const other=(e,n)=>e.a===n?e.b:e.a;
const relation=(e,n)=>e.b===n?e.label:({父亲:'子女',母亲:'子女',继母:'继子',老师兼证婚人:'学生',证婚人:'新人',婚礼来宾:'新人',引荐人:'获引荐',继父:'继女',姨父:'外甥女',姨母:'外甥女',发报道喜:'收到贺电',安排播报:'受托播报',联欢会抱过:'联欢会相遇'}[e.label]||e.label);
const source=i=>`<a class="source" href="${bibliography[i][1]}" target="_blank" rel="noopener">${bibliography[i][0]} ↗</a>`;
const photo=n=>pictures[n]?`<img src="${pictures[n][0]}" alt="">`:`<i>${n[0]}</i>`;
const person=n=>`<button class="person" data-name="${n}">${n}</button>`;
const num=n=>String(n+1).padStart(2,'0');
const options=names.map(n=>`<option>${n}</option>`).join('');
$('from').innerHTML=$('to').innerHTML=options;
$('from').value='贺捷生';$('to').value='邓小平';
$('counts').textContent=`收录 ${names.length} 人 · ${ties.length} 条关系　查看史料与照片出处`;
$('sources').innerHTML=bibliography.map((_,i)=>source(i)).join('')+Object.keys(pictures).filter(n=>names.includes(n)).map(n=>{
 const [,url,by,license,terms]=pictures[n];
 return `<div><a href="${url}" target="_blank" rel="noopener">${n} ↗</a> · ${by} · ${terms?`<a href="${terms}">${license}</a>`:license}</div>`
}).join('');
$('rank').innerHTML=names.slice().sort((a,b)=>links(b).length-links(a).length).slice(0,5).map((n,i)=>`<button data-name="${n}"><small>${num(i)}</small>${photo(n)}${n}<span>${links(n).length} 人　↗</span></button>`).join('');
function path(){
 const start=$('from').value,end=$('to').value,queue=[[start,[]]],seen=new Set([start]);
 for(const [n,steps] of queue){
  if(n===end){
   $('result').innerHTML=`<p>最短路径 · ${steps.length} 步</p>`+steps.map(([s,e])=>`<div>${person(s)} <span>→ ${relation(e,s)} ·</span> ${person(other(e,s))} <a class="source" href="${bibliography[e.ref][1]}" target="_blank" rel="noopener">出处 ↗</a></div>`).join('');return;
  }
  for(const e of links(n)){const m=other(e,n);if(!seen.has(m)){seen.add(m);queue.push([m,[...steps,[n,e]]])}}
 }
 $('result').textContent='目前没有查到相连的记录。';
}
$('route').onsubmit=e=>{e.preventDefault();path()};path();
let chapter=3,step=0,center='',page=0,filter='',zoom=1,x=0,y=0;
const board=$('world'),vp=$('viewport');
function transform(){board.style.transform=`translate(${x}px,${y}px) scale(${zoom})`}
function reset(){zoom=1;x=y=0;transform()}
$('minus').onclick=()=>{zoom=Math.max(.65,zoom-.2);transform()};
$('plus').onclick=()=>{zoom=Math.min(2.8,zoom+.2);transform()};
$('reset').onclick=reset;
const fingers=new Map();
let distance=0,dragged=false;
const gap=()=>{const [a,b]=fingers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
vp.onpointerdown=e=>{
 if(!fingers.size)dragged=false;
 fingers.set(e.pointerId,e);e.target.setPointerCapture(e.pointerId);
 if(fingers.size===2)distance=gap();
};
vp.onpointermove=e=>{
 const old=fingers.get(e.pointerId);if(!old)return;
 const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY;
 if(!dragged&&Math.hypot(dx,dy)<5)return;
 dragged=true;fingers.set(e.pointerId,e);
 if(fingers.size===2){const d=gap();zoom=Math.min(2.8,Math.max(.65,zoom*d/(distance||1)));distance=d}
 else{x+=dx;y+=dy}
 transform();
};
vp.onpointerup=vp.onpointercancel=e=>fingers.delete(e.pointerId);
vp.addEventListener('click',e=>{if(dragged&&e.detail)e.stopPropagation()},true);
const colors={婚姻:'#983942',亲属:'#99682b',政务:'#375d72',交往:'#40675d',求学:'#375d72',师生:'#375d72',婚礼:'#40675d'};
function draw(nodes,edges){
 const w=vp.clientWidth,h=vp.clientHeight;
 const pt=i=>[nodes[i][1]*w/100,nodes[i][2]*h/100];
 let lines='',labels='';
 for(const [a,b,title,kind] of edges){
  const [u,v]=pt(a),[s,t]=pt(b),color=colors[kind];
  const shift=!center&&(chapter===0||chapter===6)&&a===0&&b===3?-.155*w:0;
  const left=(u+s)/2+shift,top=(v+t)/2+(shift?29:0);
  lines+=`<path d="M${u} ${v} Q${(s+u)/2+2*shift} ${(v+t)/2} ${s} ${t}" fill="none" stroke="${color}" stroke-width="1.6" ${title==='曾婚'?'stroke-dasharray="5 4"':''}/>`;
  labels+=`<span class="edge" style="left:${left}px;top:${top}px;color:${color}">${title}</span>`;
 }
 board.innerHTML=`<svg width="100%" height="100%">${lines}</svg>`+labels+nodes.map(([n,u,v],i)=>n?`<button class="node ${!i?'focal':''}" style="left:${u}%;top:${v}%" data-name="${n}">${photo(n)}<b>${n}</b></button>`:'').join('');
}
function story(){
 const c=chapters[chapter],steps=c.steps,[year,title,copy,ref]=steps[step],last=step===steps.length-1;
 $('edition').textContent=`风云情网　／　第 ${num(chapter)} 卷`;
 $('title').textContent=c.title;
 vp.classList.toggle('threeRows',chapter===3||chapter===5);
 const positions=c.positions??(chapter===0?[[50,16],[16,53],[84,53],[50,83]]:[[50,16],[15,50],[85,50],[50,84],[15,chapter===1?15:84],[85,chapter===1?15:84]]);
 const active=new Map();
 steps.slice(0,step+1).flatMap(s=>s[4]).forEach(e=>active.set(e.slice(0,2),e.slice(2)));
 const nodes=c.cast.map((n,i)=>[[...active.keys()].some(k=>k.includes(i))?n:null,...positions[i]]);
 if(c.positions&&!step){
  const ids=nodes.flatMap(([n],i)=>n?[i]:[]);
  if(ids.length===2)ids.forEach((k,i)=>{nodes[k]=[c.cast[k],i?73:27,i?61:39]});
 }
 if(!chapter&&!step){nodes[0]=['金维映',72,37];nodes[1]=['邓小平',28,63]}
 draw(nodes,[...active].map(([ij,label])=>{
 const [a,b]=[...ij].map(Number);
 return [a,b,label,links(c.cast[a]).find(e=>other(e,c.cast[a])===c.cast[b]).kind]
 }));
 $('story').innerHTML=`<div class="kicker">第 ${num(step)} 幕　/　${num(steps.length-1)}</div><h2>${year}</h2>
 <div class="progress">${steps.map((s,i)=>`<button aria-label="${s[0]}" class="${i<=step?'done':''}" data-step="${i}"></button>`).join('')}</div>
 <h3>${title}</h3><p>${copy}</p>${source(ref)}
 <div class="actions"><button data-step="${step-1}" ${step?'':'disabled'}>上一幕</button><button class="solid" ${last?'id="quiz"':`data-step="${step+1}"`}>${last?'猜一道题':step?'继续展开':'展开下一层'}　→</button></div>`;
 if(last)$('quiz').onclick=()=>quiz(c.quiz);
}
function quiz([q,answer,b,c,ref]){
 const choices=[b,c];choices.splice(Math.floor(Math.random()*3),0,answer);
 $('story').innerHTML=`<div class="kicker">卷末一问</div><h3>${q}</h3>${choices.map(n=>`<button class="answer">${n}</button>`).join('')}<p id="feedback"></p><button data-step="${step}">← 返回故事</button>`;
 document.querySelectorAll('.answer').forEach(el=>el.onclick=()=>{$('feedback').innerHTML=(el.textContent===answer?'答对了！':'答案是'+answer+'。')+source(ref)});
}
function focusMap(){
 vp.classList.remove('threeRows');
 const all=links(center),list=all.filter(e=>!filter||filter===e.kind),size=4;
 const part=list.slice(page*size,page*size+size);
 $('edition').textContent='人物关系　／　跨年代';$('title').textContent=center+'的关系图';
 const slots=[[14,16],[86,16],[14,83],[86,83]];
 draw([[center,50,50],...part.map((e,i)=>[other(e,center),...slots[i]])],part.map((e,i)=>[0,i+1,relation(e,center),e.kind]));
 $('story').innerHTML=`<button class="source" id="back">← 回到第 ${num(step)} 幕</button><h3>${center} · ${list.length} 人</h3>
 <div class="filters">${['',...new Set(all.map(e=>e.kind))].map(k=>`<button class="${filter===k?'on':''}" data-kind="${k}">${k||'全部'}</button>`).join('')}</div>
 ${part.map(e=>`<p>${person(other(e,center))}　${relation(e,center)} <a class="source" target="_blank" rel="noopener" href="${bibliography[e.ref][1]}">出处 ↗</a></p>`).join('')}
 ${list.length>size?`<div class="actions"><button data-page="-1" ${page?'':'disabled'}>上一组</button>${page+1} / ${Math.ceil(list.length/size)}<button data-page="1" ${(page+1)*size>=list.length?'disabled':''}>下一组</button></div>`:''}`;
 $('back').onclick=()=>{center='';render()};
}
function render(){
 reset();
 $('tabs').innerHTML=[3,4,5,6,0,1,2].map(i=>{const c=chapters[i];return `<button aria-label="${c.tab}" data-tab="${i}" aria-pressed="${i===chapter&&!center}">${num(i)}　${c.tab}</button>`}).join('');
 if(center)focusMap();else story();
}
function select(i){chapter=i;step=0;center='';render()}
$('random').onclick=()=>select((chapter+1+Math.floor(Math.random()*(chapters.length-1)))%chapters.length);
function profile(n){
 const card=$('card'),p=pictures[n];
 card.innerHTML=`<button id="close" aria-label="关闭">×</button>${photo(n)}<h2>${n}</h2>
 ${p?`<a class="source" href="${p[1]}" target="_blank" rel="noopener">${p[2]} · ${p[3]} ↗</a>`:'<small>暂无可用单人照</small>'}
 <button class="solid" id="pivot">以${n}为中心展开 →</button>
 ${['蒋经国','邓小平'].includes(n)?'<a href="encounters.html#place/moscow" class="source">查看莫斯科中山大学群像 →</a>':''}
 ${links(n).map(e=>`<div>${person(other(e,n))}　${relation(e,n)} <a class="source" href="${bibliography[e.ref][1]}" target="_blank" rel="noopener">史料 ↗</a></div>`).join('')}`;
 if(!card.open)card.showModal();card.scrollTop=0;
 $('close').onclick=()=>card.close();
 $('pivot').onclick=()=>{card.close();center=n;filter='';page=0;render();$('map').scrollIntoView()};
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.name)profile(d.name);
 if(d.tab!=null)select(+d.tab);
 if(d.step!=null){step=+d.step;render();if(innerWidth<800)$('map').scrollIntoView()}
 if(d.page){page+=+d.page;render()}
 if(d.kind!=null){filter=d.kind;page=0;render()}
});
render();
let width=vp.clientWidth;
new ResizeObserver(()=>{if(width!==vp.clientWidth){width=vp.clientWidth;render()}}).observe(vp);
