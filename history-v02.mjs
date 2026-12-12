import {loadRoster} from "./roster.mjs";

const earliest = (date) => date.length === 4 ? date + "-01-01" : date.length === 7 ? date + "-01" : date;
const latest = (date) => {
  if (date.length === 10) return date;
  const [year, month] = date.split("-").map(Number);
  return date + "-" + new Date(Date.UTC(year, month, 0)).getUTCDate();
};

const collator = new Intl.Collator("zh-Hans");
const last = (a, b) => (b ?? "").localeCompare(a ?? "");

export function standings(data, at, domain) {
  const order = domain === "party" ? (data.standingOrders ?? []).find((item) =>
    item.start <= at && (!item.end || at < item.end)) : undefined;
  const rows = Object.entries(data.people).map(([name, person]) => {
    if (person.death && latest(person.death) <= at) {
      return {name, status: "已逝世", roles: [], candidates: []};
    }
    const relevant = person.roles.filter((role) => role.domain === domain && earliest(role.start) <= at);
    const active = relevant.filter((role) => !role.end || latest(role.end) > at);
    const uncertainDeath = person.death && earliest(person.death) <= at;
    const candidates = active.filter((role) => uncertainDeath || latest(role.start) > at ||
      (role.end && earliest(role.end) <= at) ||
      (role.uncertain && earliest(role.uncertain) <= at));
    const verified = active.filter((role) => !candidates.includes(role))
      .sort((a, b) => a.tier - b.tier || last(a.start, b.start));
    const roles = [...new Map(verified.slice().reverse().map((role) => [role.title, role])).values()]
      .sort((a, b) => a.tier - b.tier || last(a.start, b.start));
    const options = candidates.filter((role) => !roles.some((other) => other.title === role.title));
    const best = roles[0];
    if (options.some((role) => !best || role.tier <= best.tier)) {
      return {name, status: "资料待核", roles, candidates: options};
    }
    if (best) {
      const row = {name, status: "在榜", tier: best.tier, roles, candidates: options};
      if (order && roles.some((role) => role.title === order.title)) {
        const index = order.members.indexOf(name);
        if (index >= 0) {
          row.standingPlace = index + 1;
          row.standingSource = order.source;
        }
      }
      return row;
    }
    return {name, status: relevant.length ? "已离任" : "无已录职务", roles, candidates: options};
  });
  rows.sort((a, b) => (a.tier ?? Infinity) - (b.tier ?? Infinity) ||
    (a.standingPlace ?? Infinity) - (b.standingPlace ?? Infinity) || collator.compare(a.name, b.name));
  let previous;
  let rank;
  const groupEnds = new Map();
  for (const [index, row] of rows.entries()) {
    if (row.tier === undefined) {
      row.rank = null;
      continue;
    }
    if (previous?.tier !== row.tier || previous?.standingPlace !== row.standingPlace) {
      rank = index + 1;
    }
    previous = row;
    row.rank = rank;
    groupEnds.set(rank, index + 1);
  }
  for (const row of rows) row.rankEnd = groupEnds.get(row.rank) ?? null;
  return rows;
}

function rankLabel(row, fallback = "—") {
  if (row.rank === null) return fallback;
  return row.rank === row.rankEnd ? String(row.rank) : row.rank + "～" + row.rankEnd;
}

export function officesAt(person, at) {
  const specific = (person.offices ?? []).filter((office) => office.snapshot
    ? office.start === at : office.start <= at && (!office.end || at < office.end));
  if (specific.length) return [...new Map(specific.map((office) => [office.title, office])).values()];
  const rankedOffices = person.roles.filter((role) =>
    /(?:主席|总理|部长|书记|委员长|主任|总司令|总参谋长)$/.test(role.title) &&
    (role.start.length === 4 ? role.start + "-12-31" : latest(role.start)) <= at &&
    (!role.end || at < earliest(role.end)) &&
    (!role.uncertain || at < earliest(role.uncertain)));
  return [...new Map(rankedOffices.sort((a, b) => a.tier - b.tier || last(a.start, b.start))
    .map((role) => [role.title, role])).values()];
}

export function movement(row, prior) {
  if (!prior) return {text: "—", note: ""};
  if (row.status === "资料待核" || prior.status === "资料待核") {
    return {text: "待核", note: "涉及日期或职务状态待核"};
  }
  if (row.rank === null && prior.rank === null) return {text: "—", note: ""};
  if (row.rank === null) return {text: "退出", tone: "down", note: "上期第 " + rankLabel(prior) + " 名"};
  if (prior.rank === null) return {text: "新上榜", tone: "up", note: ""};
  if (row.rank !== row.rankEnd || prior.rank !== prior.rankEnd) {
    if (row.rank === prior.rank && row.rankEnd === prior.rankEnd) return {text: "持平", note: ""};
    const note = "上期 " + rankLabel(prior) + " · 本期 " + rankLabel(row);
    if (row.rankEnd < prior.rank) return {text: "↑ 上升", tone: "up", note};
    if (row.rank > prior.rankEnd) return {text: "↓ 下降", tone: "down", note};
    return {text: "区间变化", note};
  }
  const difference = prior.rank - row.rank;
  const retained = row.roles[0].title === prior.roles[0].title;
  const note = difference ? (retained ? "首要职务未变，榜单位置变化" : "上期首要职务：" + prior.roles[0].title) : "";
  return {
    text: difference ? (difference > 0 ? "↑ 上升 " : "↓ 下降 ") + Math.abs(difference) : "持平",
    tone: difference > 0 ? "up" : difference < 0 ? "down" : "",
    note,
  };
}

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);
const dateText = (date) => date?.length === 4 ? date + " 年" : date?.length === 7 ? date + "（月）" : date;
const personUrl = (name) => "#people/" + encodeURIComponent(name);
const time = (when) => '<time datetime="' + esc(when) + '">' + esc(dateText(when)) + "</time>";
const option = (value, label, selected) =>
  '<option value="' + esc(value) + '"' + (value === selected ? " selected" : "") + '>' + esc(label) + "</option>";

async function init() {
  const main = document.querySelector("#main");
  let data;
  try {
    const response = await fetch("./history-v02.json");
    if (!response.ok) throw new Error(response.statusText);
    data = await response.json();
  } catch {
    main.innerHTML = '<p role="alert">历史资料加载失败。请刷新页面。</p>';
    return;
  }
  const {nodes, people, domains, sources} = data;
  const names = Object.keys(people).sort(collator.compare);
  const maxIndex = nodes.length - 1;
  const nodeIndexByDate = new Map(nodes.map((node, index) => [node.at, index]));
  const legacyRankDates = nodes.filter((node) => !node.dateRouteOnly).map((node) => node.at);
  const rankUrl = (index, domain) => "#rank/" + nodes[index].at + "/" + domain;
  const boards = Object.fromEntries(Object.keys(domains).map((domain) => [
    domain, nodes.map((node) => standings(data, node.at, domain)),
  ]));
  const state = {
    page: "rank", index: maxIndex, domain: "party", filter: "", name: "邓小平",
    peopleFilter: "", compare: ["邓小平", "陈云"], chart: ["邓小平", "陈云", "叶剑英"],
    timer: null,
  };

  function citations(keys, full = false) {
    return keys.map((key) => {
      const item = sources[key];
      return '<a href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer">' +
        esc(full ? item.title : "出处 " + (keys.indexOf(key) + 1)) + "</a>";
    }).join(" ");
  }

  const picker = document.createElement("dialog");
  picker.className = "name-picker";
  picker.setAttribute("aria-labelledby", "picker-title");
  document.body.append(picker);
  let compareSlot = null;
  let selection = [];

  const archiveData = await loadRoster();
  let directory;
  function getDirectory() {
    if (!directory) {
      const archive = archiveData;
      const periods = archive.order.map(key => {
        const era = archive.eras[key];
        return {...era, leader: archive.people[era.person].name};
      });
      const photos = new Map(names.map(name => {
        const images = archive.photos[name] ?? [];
        const portrait = images.find(image => image.title === "Hua Guofeng.jpg") ??
          images.find(image => /cropped/i.test(image.title)) ?? images[0];
        return [name, portrait];
      }));
      directory = {periods, photos};
    }
    return directory;
  }

  const offices = [
    ["party", "中央主席／总书记", /中共中央(?:主席|总书记)$/],
    ["party", "中央副主席", /中共中央(?:第一)?副主席$/],
    ["party", "政治局常委", /中央政治局常委$/],
    ["party", "政治局委员", /中央政治局委员$/],
    ["party", "政治局候补委员", /中央政治局候补委员$/],
    ["party", "书记处书记及候补", /中央书记处(?:候补)?书记$/],
    ["party", "中央委员", /中央委员会委员$/],
    ["party", "中央候补委员", /中央委员会候补委员$/],
    ["state", "国家主席及副主席", /^(中华人民共和国|中央人民政府)副?主席$/],
    ["state", "国务院及政务院领导", /国务院|政务院/],
    ["state", "全国人大常委会领导", /全国人大常委会/],
    ["state", "中央人民政府委员", /中央人民政府委员会委员/],
    ["military", "军委主席", /(?:军委|军事委员会)主席$/],
    ["military", "军委副主席", /(?:军委|军事委员会)副主席$/],
    ["military", "军委常委及委员", /(?:军委|军事委员会)(?:常委|委员)$/],
  ];

  function refreshOffices() {
    const field = picker.querySelector("#pick-office");
    const domain = picker.querySelector("#pick-domain").value;
    const previous = field.value;
    field.innerHTML = '<option value="">全部职务</option><option value="leader">时期主要人物</option>' +
      offices.map(([scope, label], index) => !domain || scope === domain ? option(index, label, "") : "").join("");
    if (Array.from(field.options).some(item => item.value === previous)) field.value = previous;
  }

  function matchingNames(query) {
    const {periods} = getDirectory();
    const period = picker.querySelector("#pick-period").value;
    const domain = picker.querySelector("#pick-domain").value;
    const office = picker.querySelector("#pick-office").value;
    const selectedPeriods = period === "" ? periods : [periods[Number(period)]];
    return names.filter(name => {
      if (!name.includes(query)) return false;
      if (!period && !domain && !office) return true;
      const person = people[name];
      return selectedPeriods.some(era => {
        if (office === "leader" && era.leader !== name) return false;
        if (office === "leader" && !domain) return true;
        return person.roles.some(role => {
          if (domain && role.domain !== domain) return false;
          if (office && office !== "leader" && !offices[Number(office)][2].test(role.title)) return false;
          const start = latest(role.start) > era.start ? latest(role.start) : era.start;
          return start <= era.end && [role.end, role.uncertain, person.death].every(date => !date || start < earliest(date));
        });
      });
    });
  }

  function resetChoices() {
    picker.querySelector("input").value = "";
    for (const field of picker.querySelectorAll("select")) field.value = "";
    refreshOffices();
    updateChoices();
    picker.querySelector(".name-results").scrollTop = 0;
  }

  function updateChoices() {
    const query = picker.querySelector("input").value.trim();
    const results = matchingNames(query);
    picker.querySelector(".result-count").textContent = "符合条件 " + results.length + " 人";
    const multi = compareSlot === null;
    const full = multi && selection.length >= colors.length;
    picker.querySelector(".picked").innerHTML = multi ? selection.map(name =>
      '<button data-choice="' + esc(name) + '" aria-label="移除' + esc(name) + '">' + esc(name) + ' ×</button>').join("") : "";
    picker.querySelector(".picker-count").textContent = multi ?
      (full ? "已选满 4 人，移除一人后可替换" : "已选 " + selection.length + " / 4 人") : "选择后直接对照";
    picker.querySelector(".name-results").innerHTML = results.map(name => {
      const selected = multi ? selection.includes(name) : state.compare[compareSlot] === name;
      const disabled = multi ? full && !selected : state.compare[1 - compareSlot] === name;
      return '<button data-choice="' + esc(name) + '" aria-pressed="' + selected + '"' +
        (disabled ? " disabled" : "") + '>' + (getDirectory().photos.get(name) ?
          '<img alt="" loading="lazy">' : '<span class="no-photo" aria-hidden="true">' + esc(name[0]) + '</span>') +
          esc(name) + '</button>';
    }).join("") || '<p class="muted">没有符合条件的人物，请更换分类或重置筛选。</p>';
    for (const image of picker.querySelectorAll(".name-results img")) {
      const photo = getDirectory().photos.get(image.parentElement.dataset.choice);
      if (photo.focus) image.dataset.focus = photo.focus;
      image.src = photo.file;
    }
  }

  function openPicker(slot) {
    stopPlayback();
    const play = document.querySelector("#play");
    if (play) play.textContent = "播放";
    compareSlot = slot;
    selection = state.chart.slice();
    picker.innerHTML = '<header><h2 id="picker-title">' + (slot === null ? "选择趋势人物" : "更换人物 " + (slot + 1)) +
      '</h2><button data-cancel aria-label="关闭">×</button></header>' +
      '<input type="search" autofocus placeholder="输入姓名或姓氏" aria-label="搜索人物" autocomplete="off">' +
      '<div class="picker-filters"><label>历史时期<select id="pick-period"><option value="">全部时期</option>' +
      getDirectory().periods.map((era, i) => option(i, era.label, "")).join("") + '</select></label>' +
      '<label>职务领域<select id="pick-domain"><option value="">全部领域</option>' +
      Object.entries(domains).map(([key, label]) => option(key, label, "")).join("") + '</select></label>' +
      '<label>职务类别<select id="pick-office"></select></label></div>' +
      '<div class="picked"></div><div class="result-head"><span class="result-count" role="status"></span>' +
      '<button data-reset>重置筛选</button></div><div class="name-results"></div><footer><span class="picker-count" role="status"></span>' +
      (slot === null ? '<button class="primary" data-apply>完成</button>' : "") + '</footer>';
    refreshOffices();
    updateChoices();
    picker.showModal();
    picker.querySelector("input").focus();
  }

  picker.addEventListener("input", event => {
    if (event.target.id === "pick-domain") refreshOffices();
    updateChoices();
    picker.querySelector(".name-results").scrollTop = 0;
  });
  picker.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.isComposing && event.target.matches("input")) {
      event.preventDefault();
      picker.querySelector('.name-results button[aria-pressed="false"]:enabled')?.click();
    }
  });
  picker.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    const name = button.dataset.choice;
    if (button.hasAttribute("data-reset")) resetChoices();
    else if (button.hasAttribute("data-cancel")) picker.close();
    else if (button.hasAttribute("data-apply")) {
      state.chart = selection;
      picker.close();
      renderChart();
    } else if (name && compareSlot !== null) {
      state.compare[compareSlot] = name;
      picker.close();
      renderCompare();
      main.querySelectorAll("[data-compare]")[compareSlot].focus({preventScroll: true});
    } else if (name) {
      if (selection.includes(name)) selection = selection.filter(item => item !== name);
      else if (selection.length < colors.length) selection.push(name);
      const input = picker.querySelector("input");
      input.value = "";
      updateChoices();
      input.focus({preventScroll: true});
    }
  });

  function showPeriods(name) {
    stopPlayback();
    document.querySelector("#play").textContent = "播放";
    const rankPeriods = getDirectory().periods;
    const dialog = document.querySelector("#rank-periods");
    dialog.dataset.name = name;
    const choices = rankPeriods.map(period => {
      const entries = [];
      nodes.forEach((node, index) => {
        if (node.at < period.start || node.at > period.end) return;
        const row = boards[state.domain][index].find(item => item.name === name);
        if (row?.rank == null) return;
        entries.push(option(index, node.date + " · 第 " + rankLabel(row) + " 名 · " + node.label, state.index));
      });
      if (!entries.length) return "";
      const current = nodes[state.index].at;
      const active = current >= period.start && current <= period.end;
      return '<div class="period-row"><label><strong>' + esc(period.label) + '</strong> ' +
        '<span>' + esc(period.period) + (active ? " · 当前时期" : "") + '</span>' +
        '<select aria-label="' + esc(period.label) + '上榜节点">' + entries.join("") + '</select></label>' +
        '<button type="button" data-go-period aria-label="跳转到' + esc(period.label) + '">前往 →</button></div>';
    }).join("");
    dialog.innerHTML = '<form method="dialog"><button aria-label="关闭">×</button></form>' +
      '<h2 id="period-title">' + esc(name) + ' · 历年排名</h2><p class="muted">' +
      esc(domains[state.domain]) + ' · ' + (choices ? '选择上榜节点，定位到本人。' : '已收录节点中暂无上榜记录。') + '</p>' + choices;
    dialog.showModal();
  }

  function jumpToPerson(button) {
    const dialog = button.closest("dialog");
    const name = dialog.dataset.name;
    const index = Number(button.closest(".period-row").querySelector("select").value);
    dialog.close();
    selectRank(index, state.domain);
    const findPerson = () => Array.from(main.querySelectorAll("[data-track]")).find(item => item.dataset.track === name);
    if (!findPerson()) {
      state.filter = "";
      document.querySelector("#rank-search").value = "";
      rankTable();
    }
    const target = findPerson();
    const row = target.closest("tr");
    row.classList.add("rank-target");
    main.querySelector(".rank-table").parentElement.scrollLeft = 0;
    target.focus({preventScroll: true});
    row.scrollIntoView({block: "center", inline: "nearest"});
  }

  function rankTable() {
    const current = boards[state.domain][state.index];
    const {at, officeFollowUp} = nodes[state.index];
    const prior = new Map((boards[state.domain][state.index - 1] ?? []).map((row) => [row.name, row]));
    const matches = current.map((row) => {
      const membership = state.domain === "party" && row.roles.find((role) =>
        /届中央政治局(?:常委|委员)$/.test(role.title));
      const person = people[row.name];
      const offices = membership ? officesAt(person, at) : [];
      const upcoming = membership && officeFollowUp && person.offices?.find((office) =>
        !office.snapshot && office.start === officeFollowUp && !offices.some((current) => current.title === office.title));
      const previousOffice = upcoming && !offices.length ? person.offices
        .filter((office) => office.end && membership.start < office.end && office.end <= at)
        .sort((a, b) => last(a.end, b.end))[0] : undefined;
      return {row, membership, offices, upcoming, previousOffice};
    }).filter(({row, offices, upcoming, previousOffice}) =>
      !state.filter || [row.name, row.status, ...row.roles.map((role) => role.title),
        ...offices.flatMap((office) => [office.title, office.alsoKnownAs ?? ""]),
        upcoming?.title ?? "", previousOffice?.title ?? ""].some((value) => value.includes(state.filter)));
    document.querySelector("#board-count").textContent =
      "已上榜 " + current.filter((row) => row.rank !== null).length + " 人 / 共 " + names.length + " 人" +
      (state.filter ? " · 匹配 " + matches.length + " 人" : "");
    document.querySelector("#rank-body").innerHTML = matches.length ? matches.map(({row, membership, offices, upcoming, previousOffice}) => {
      const change = movement(row, prior.get(row.name));
      const role = row.roles[0] ?? row.candidates[0];
      const referenceKeys = new Set(role?.sources ?? []);
      if (row.standingSource) referenceKeys.add(row.standingSource);
      const mainOffice = offices[0];
      if (mainOffice) {
        for (const key of [...membership.sources, ...mainOffice.sources]) referenceKeys.add(key);
      }
      for (const key of [...(previousOffice?.sources ?? []), ...(upcoming?.sources ?? [])]) referenceKeys.add(key);
      const other = row.roles.slice(1);
      const lastChange = role ? (role.end && earliest(role.end) <= at
        ? "任期终点待核 · " + dateText(role.end) : "任期起点 · " + dateText(role.start)) : "";
      const officeDetails = (entry) => '<div>' + esc(entry.title) + '<span class="small">' +
        (entry.snapshot ? '核实节点 ' + time(entry.start) : '收录自 ' + time(entry.start) +
          (entry.end ? ' · 截至 ' + time(entry.end) + '（当日不含）' : '')) +
        ' · ' + citations(entry.sources) + '</span></div>';
      const position = mainOffice
        ? '<strong>' + esc(mainOffice.title) + '</strong><span class="small">' + esc(membership.title) + '</span>' +
          '<details class="small"><summary>' + (offices.length > 1 ? '另有 ' + (offices.length - 1) + ' 项职务' : '职务日期与出处') +
          '</summary>' + offices.map(officeDetails).join("") + '</details>'
        : (role ? esc(role.title) + '<span class="small">' + esc(lastChange) + '</span>' : '') +
          (membership && !upcoming && at >= "1989-06-24" ? '<span class="small">该节点暂无具体岗位记录</span>' : '') +
          (other.length ? '<details class="small"><summary>另有 ' + other.length + ' 项职务</summary>' +
          other.map((entry) => '<div>' + esc(entry.title) + ' · ' + citations(entry.sources) + '</div>').join("") + '</details>' : "");
      return '<tr><td>' + (row.rank === null ? "—" :
        '<span class="rank-number">' + rankLabel(row) + '</span>' +
        (row.standingPlace ? '<span class="small">常委名单第 ' + row.standingPlace + ' 位</span>' : "")) +
        '</td><td class="rank-person"><a class="person-link" href="' + personUrl(row.name) + '">' + esc(row.name) + '</a>' +
        '<button type="button" data-track="' + esc(row.name) + '" aria-haspopup="dialog" aria-label="查看' + esc(row.name) + '历年排名">时期 ▾</button></td>' +
        '<td><span class="' + (change.tone ?? "") + '">' + change.text + '</span><span class="small">' + esc(change.note) + '</span></td>' +
        '<td>' + (row.rank === null ? '<span class="pill">' + row.status + '</span> ' : "") +
        position +
        (previousOffice ? '<span class="small">此前任' + esc(previousOffice.title) + '（已离任）</span>' : '') +
        (upcoming ? '<span class="small">随后任命 · <a href="' + rankUrl(nodeIndexByDate.get(upcoming.start), state.domain) + '">' +
          time(upcoming.start) + ' 任' + esc(upcoming.title) + '</a></span>' : '') +
        '</td><td>' + citations([...referenceKeys]) + '</td></tr>';
    }).join("") : '<tr><td colspan="5">没有匹配的人物或职务。</td></tr>';
  }

  function renderRank() {
    const node = nodes[state.index];
    const tabs = Object.entries(domains).map(([key, label]) =>
      '<button type="button" data-domain="' + key + '" aria-pressed="' + (key === state.domain) + '">' + label + "</button>").join("");
    main.innerHTML = '<h2>排名榜</h2><p class="intro">按时点查看已录正式职务的名次和变化。<a href="#method">查看排序规则</a></p>' +
      '<section class="panel" aria-label="榜单设置"><div class="scope">' + tabs + '</div>' +
      '<div class="controls"><label class="node-field">查看时间 <select id="node">' +
      nodes.map((item, index) => option(index, item.date + " · " + item.label, state.index)).join("") +
      '</select></label><button id="prev"' + (state.index === 0 ? " disabled" : "") + '>上一节点</button>' +
      '<button id="next"' + (state.index === maxIndex ? " disabled" : "") + '>下一节点</button>' +
      '<button id="play" class="primary">' + (state.timer ? "暂停" : "播放") + '</button>' +
      '<label>搜索本榜 <input id="rank-search" type="search" value="' + esc(state.filter) + '" placeholder="姓名或职务"></label></div>' +
      '<p class="node-copy">' + esc(node.detail) + citations(node.sources) + '</p>' +
      (node.officeFollowUp ? '<p class="node-copy">国务院新一届副总理、国务委员于 <a href="' +
        rankUrl(nodeIndexByDate.get(node.officeFollowUp), state.domain) + '">' + time(node.officeFollowUp) + '</a> 正式任命。</p>' : '') +
      '</section>' +
      '<div class="board-head"><div><h3>' + domains[state.domain] + '排名</h3><p id="board-count" class="board-count" aria-live="polite"></p></div>' +
      '<button id="jump-chart" type="button">查看排名趋势 ↓</button></div>' +
      '<div class="table-wrap" tabindex="0" aria-label="排名表，可横向滚动"><table class="rank-table">' +
      '<thead><tr><th scope="col">名次</th><th scope="col">人物</th><th scope="col">较上期</th><th scope="col">当时职务／状态</th>' +
      '<th scope="col">依据</th></tr></thead><tbody id="rank-body"></tbody></table></div><dialog id="rank-periods" aria-labelledby="period-title"></dialog>' +
      '<section class="panel chart" id="trend" tabindex="-1"><div class="chart-heading"><h3>人物排名趋势</h3>' +
      '<div><button id="chart-add" class="primary">选择人物</button> <button id="chart-clear">清空</button></div></div>' +
      '<div id="chart-key" class="chart-key"></div><p class="small">按名次区间起点绘制，缺失处断开。点按或滑过折线图查看完整名次。</p>' +
      '<canvas id="rank-chart" tabindex="0" role="slider" aria-label="查看排名节点" aria-valuemin="0" aria-valuemax="' + maxIndex + '">' +
      '可通过下方表格查看完整名次。</canvas><div id="chart-info"></div><details><summary>查看趋势数据表</summary><div class="table-wrap">' +
      '<table id="trend-table"></table></div></details></section>';
    rankTable();
    renderChart();
  }

  const colors = ["#872f32", "#265e56", "#3d5290", "#8a4c0b"];

  function trendSeries() {
    return state.chart.map((name, index) => ({
      name, color: colors[index],
      positions: boards[state.domain].map((rows) => rows.find((row) => row.name === name)),
    }));
  }

  function renderChart() {
    const series = trendSeries();
    document.querySelector("#chart-key").innerHTML = series.map((entry) =>
      '<button data-remove-name="' + esc(entry.name) + '" aria-label="移除' + esc(entry.name) + '"><i style="background:' +
        entry.color + '"></i>' + esc(entry.name) + '　×</button>').join("");
    document.querySelector("#chart-add").textContent = "选择人物（" + series.length + "/4）";
    document.querySelector("#chart-clear").disabled = !state.chart.length;
    document.querySelector("#trend-table").innerHTML = series.length ?
      '<thead><tr><th scope="col">节点</th>' + series.map((entry) => '<th scope="col">' + esc(entry.name) + '</th>').join("") +
      '</tr></thead><tbody>' + nodes.map((node, index) => '<tr><th scope="row">' + esc(node.date) +
        '</th>' + series.map((entry) => '<td>' + rankLabel(entry.positions[index]) + '</td>').join("") + '</tr>').join("") +
      '</tbody>' : '<tbody><tr><td>请选择需要比较的人物。</td></tr></tbody>';
    const canvas = document.querySelector("#rank-chart");
    canvas.onpointermove = canvas.onpointerdown = event => {
      const x = event.clientX - canvas.getBoundingClientRect().left;
      const index = Math.round((x - 32) * maxIndex / (canvas.clientWidth - 52));
      drawTrend(Math.max(0, Math.min(maxIndex, index)));
    };
    canvas.onpointerleave = event => {
      if (event.pointerType === "mouse") drawTrend();
    };
    canvas.onkeydown = event => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const next = Number(canvas.getAttribute("aria-valuenow")) + (event.key === "ArrowLeft" ? -1 : 1);
      drawTrend(Math.max(0, Math.min(maxIndex, next)));
    };
    drawTrend();
  }

  function drawTrend(index = state.index) {
    const canvas = document.querySelector("#rank-chart");
    if (!canvas) return;
    const series = trendSeries();
    const positions = series.flatMap(item => item.positions.map(row => row.rank)).filter(Number.isInteger);
    const info = document.querySelector("#chart-info");
    canvas.hidden = !positions.length;
    if (!positions.length) {
      info.textContent = series.length ? "所选人物在当前榜单暂无名次。" : "请选择人物查看排名变化。";
      return;
    }
    const node = nodes[index];
    info.innerHTML = '<strong>' + esc(node.date) + '</strong> ' + esc(node.label) +
      '<div>' + series.map(item => '<span style="color:' + item.color + '">' + esc(item.name) + '　' +
        rankLabel(item.positions[index], "未上榜") + '</span>').join("") + '</div>';
    canvas.setAttribute("aria-valuenow", index);
    canvas.setAttribute("aria-valuetext", info.innerText);
    const ctx = canvas.getContext("2d");
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio, ratio);
    const worst = Math.max(5, ...positions);
    const step = Math.ceil(worst / 5);
    const limit = step * 5;
    const x = i => 32 + (width - 52) * i / maxIndex;
    const y = rank => 18 + (height - 54) * (rank - 1) / (limit - 1);
    ctx.font = "12px system-ui";
    ctx.textAlign = "right";
    ctx.fillStyle = "#685e51";
    ctx.strokeStyle = "#e5ded2";
    for (const rank of new Set([1, step, step*2, step*3, step*4, limit])) {
      if (rank === step && step < 3 && rank !== 1) continue;
      ctx.beginPath();
      ctx.moveTo(32, y(rank));
      ctx.lineTo(width - 20, y(rank));
      ctx.stroke();
      ctx.fillText(String(rank), 22, y(rank) + 4);
    }
    ctx.textAlign = "center";
    const intervals = width < 500 ? 3 : 7;
    for (let i = 0; i <= intervals; i++) {
      const tick = Math.round(maxIndex * i / intervals);
      ctx.fillText(nodes[tick].date.slice(0, 4), x(tick), height - 9);
    }
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = "#9e907d";
    ctx.beginPath();
    ctx.moveTo(x(index), 8);
    ctx.lineTo(x(index), height - 30);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineJoin = ctx.lineCap = "round";
    for (const entry of series) {
      ctx.strokeStyle = entry.color;
      ctx.lineWidth = width < 500 ? 2 : 2.6;
      ctx.beginPath();
      entry.positions.forEach(({rank}, i) => {
        if (rank === null) return;
        if (entry.positions[i-1]?.rank != null) ctx.lineTo(x(i), y(rank));
        else ctx.moveTo(x(i), y(rank));
      });
      ctx.stroke();
      entry.positions.forEach(({rank}, i) => {
        if (rank === null) return;
        const isolated = entry.positions[i-1]?.rank == null && entry.positions[i+1]?.rank == null;
        if (i !== index && !isolated) return;
        ctx.beginPath();
        ctx.arc(x(i), y(rank), i === index ? 4 : 2.5, 0, 2 * Math.PI);
        ctx.fillStyle = entry.color;
        ctx.fill();
        ctx.strokeStyle = "#fffdf8";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });
    }
  }

  function profile(name, full = true) {
    const person = people[name];
    const entries = person.events.map((entry) => ({...entry, type: "生涯事件"}));
    for (const role of person.roles) {
      entries.push({date: role.start, label: role.title, type: "任期起点", sources: role.sources});
      if (role.end && (!person.death || earliest(role.end) < earliest(person.death))) {
        entries.push({date: role.end, label: role.title, type: "任期终点", sources: role.sources});
      }
      if (role.uncertain) {
        entries.push({date: role.uncertain, label: role.title, type: "在任状态待核", sources: role.sources});
      }
    }
    const unique = new Map(entries.map((item) => [[item.date, item.type, item.label].join("|"), item]));
    const timeline = [...unique.values()].sort((a, b) => earliest(a.date).localeCompare(earliest(b.date)));
    const entryList = (items) => '<ol class="timeline">' + items.map((item) =>
      '<li>' + time(item.date) + '<div><span class="small">' + esc(item.type ?? item.category) + '</span>' +
      esc(item.label) + (item.sources ? '<div class="inline-links">' + citations(item.sources, true) + '</div>' : "") + '</div></li>').join("") + '</ol>';
    return '<article class="panel profile"' + (full ? ' id="profile"' : "") + '><h3>' + esc(name) + '</h3>' +
      '<p class="muted">有出处的任职与生涯节点 · ' + new Set(timeline.map((item) => item.date)).size + ' 个日期</p>' +
      entryList(timeline) +
      (full ? '<details class="section-block"><summary>历次名次</summary><div class="table-wrap"><table><thead><tr>' +
        '<th scope="col">节点</th>' + Object.values(domains).map((label) => '<th scope="col">' + label + '</th>').join("") +
        '</tr></thead><tbody>' + nodes.map((node, index) => '<tr><th scope="row">' + time(node.date) + '</th>' +
          Object.keys(domains).map((domain) => {
            const row = boards[domain][index].find((item) => item.name === name);
            return '<td><a href="' + rankUrl(index, domain) + '">' + rankLabel(row, row.status) + '</a></td>';
          }).join("") + '</tr>').join("") + '</tbody></table></div></details>' : "") +
      (person.legacy.length ? '<details class="section-block"><summary>v0.1 待复核记录（' + person.legacy.length + ' 条）</summary>' +
        '<p class="small">原版采样记录，尚未逐条补上出处。</p>' + entryList(person.legacy) + '</details>' : "") + '</article>';
  }

  function peopleGrid() {
    const results = names.filter((name) => name.includes(state.peopleFilter));
    document.querySelector("#people-count").textContent = "显示 " + results.length + " / " + names.length + " 人";
    document.querySelector("#people-grid").innerHTML = results.map((name) =>
      '<li><a class="panel person-link' + (state.name === name ? " active" : "") + '" href="' + personUrl(name) + '">' + esc(name) +
      '<span class="small">' + people[name].roles.length + ' 段任职记录</span></a></li>').join("");
  }

  function renderPeople() {
    main.innerHTML = '<h2>人物资料</h2><p class="intro">查看个人任职、生涯事件与历次名次。</p>' +
      '<label class="field">搜索姓名 <input id="people-search" type="search" value="' + esc(state.peopleFilter) + '"></label>' +
      '<p class="board-count" id="people-count" aria-live="polite"></p><ul class="people-grid" id="people-grid"></ul>' + profile(state.name);
    peopleGrid();
  }

  function renderNodes() {
    main.innerHTML = '<h2>历史节点</h2><p class="intro">' + nodes.length + ' 个公共节点，每个节点可查看 ' + names.length + ' 人的榜单状态。</p>' +
      '<ol class="history-list">' + nodes.map((node, index) => '<li class="panel">' + time(node.date) +
      '<div><h3><a href="' + rankUrl(index, state.domain) + '">' + esc(node.label) + '</a></h3>' +
      '<p>' + esc(node.detail) + '</p><div class="inline-links">' + citations(node.sources, true) +
      '</div></div></li>').join("") + '</ol>';
  }

  function renderCompare() {
    main.innerHTML = '<h2>双人对照</h2><p class="intro">并排查看两人的任职记录与出处。</p>' +
      '<div class="compare-select">' + state.compare.map((name, index) =>
        '<button data-compare="' + index + '" aria-haspopup="dialog"><strong>' + esc(name) + '</strong><span>更换 ▾</span></button>').join("") +
      '</div><div class="compare-grid">' + state.compare.map((name) => profile(name, false)).join("") + '</div>';
  }

  function renderMethod() {
    main.innerHTML = '<h2>资料与方法</h2><div class="panel section-block"><h3>排名口径</h3>' +
      '<p class="node-copy">每张榜在本站收录的 ' + names.length + ' 人中比较。样本包括早期 50 人、1976 年 9 月 9 日起任职的政治局正式成员（含十届留任者、十一至二十届常委和委员），以及部分另有出处的政务、军委领导。中央党务按所列机构职务层级排序，国家政务将国家机关主要负责人、' +
      '代理总理、副职和委员依次分层，军事领导按军委主席、副主席、常委、委员分层。</p>' +
      '<p class="node-copy">各榜按该时点资料可确认的最高层职务排序。同一梯队显示从第一位到最后一位的名次区间，例如 8～25。' +
      '党务榜从十三届起按公报或公开历史资料所列顺序细排在任常委，名次下方标出原名单位次。' +
      '七届中央书记处按当时机构设置列入高层，后续届次中央书记处按各届结构处理。' +
      '榜单序号表示本站采用的职务和公开名单顺序。常委和委员可查看已核实的同期具体岗位，岗位信息仅用于展示。' +
      '收录起点可能是岗位首次见于已核实资料的日期。</p>' +
      '<p class="node-copy">月级节点以月末观察。任职起止只知道月份时，月内尚无法确定的状态会标为待核。' +
      '换届日期可作为同届职务的区间边界，未发现明确离任日期的记录仍受资料范围限制。' +
      '无已录职务表示当前资料未覆盖；已离任表示本站记录的该口径任职区间已结束。' +
      '中央及国家机构主要名单为本版范围，地方职务、具体军种岗位和其他个人事件按资料逐步补录。</p>' +
      '<p class="node-copy">v0.1 的迁移条目单列为待复核。少数已知逝世日期用于截断任职区间，' +
      '逝世记录出处未逐条补齐时，会在人物档案的待复核区显示。' +
      '趋势图按公共节点等距排列，缺少可比较名次时断开。</p></div>' +
      '<section class="panel section-block"><h3>来源</h3><ul>' + Object.keys(sources).map((key) =>
        '<li>' + citations([key], true) + '</li>').join("") +
      '</ul><a href="./history-v02.json" download="history-v02.json">下载 v0.2 JSON</a></section>';
  }

  const renderers = {rank: renderRank, people: renderPeople, nodes: renderNodes, compare: renderCompare, method: renderMethod};

  function route() {
    if (picker.open) picker.close();
    main.querySelector("#rank-periods[open]")?.close();
    const [page, first, second] = location.hash.slice(1).split("/");
    if (!page || page === "archive" || page === "member") {
      stopPlayback();
      for (const link of document.querySelectorAll("[data-page]")) link.removeAttribute("aria-current");
      return;
    }
    const oldPage = state.page;
    state.page = Object.hasOwn(renderers, page) ? page : "rank";
    if (state.page === "rank") {
      const date = /^\d+$/.test(first ?? "") ? legacyRankDates[Number(first)] : first;
      state.index = nodeIndexByDate.get(date) ?? state.index;
      if (Object.hasOwn(domains, second)) state.domain = second;
    } else {
      stopPlayback();
    }
    if (state.page === "people" && first) {
      try {
        const name = decodeURIComponent(first);
        if (Object.hasOwn(people, name)) {
          state.name = name;
          state.peopleFilter = "";
        }
      } catch {
        // Invalid percent encoding leaves the current person selected.
      }
    }
    if (oldPage !== state.page) window.scrollTo(0, 0);
    render();
    if (state.page === "people" && first) document.querySelector("#profile").scrollIntoView();
  }

  function render() {
    for (const link of document.querySelectorAll("[data-page]")) {
      if (link.dataset.page === state.page) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    renderers[state.page]();
  }

  function selectRank(index, domain, focus) {
    state.index = index;
    state.domain = domain;
    history.replaceState(null, "", rankUrl(index, domain));
    renderRank();
    const button = focus && document.querySelector(focus);
    if (button && !button.disabled) button.focus({preventScroll: true});
  }

  function stopPlayback() {
    if (state.timer) clearInterval(state.timer);
    state.timer = null;
  }

  main.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.track) {
      showPeriods(button.dataset.track);
    } else if (button.hasAttribute("data-go-period")) {
      jumpToPerson(button);
    } else if (button.id === "jump-chart") {
      document.querySelector("#trend").focus();
    } else if (button.dataset.domain) {
      stopPlayback();
      selectRank(state.index, button.dataset.domain, '[data-domain="' + button.dataset.domain + '"]');
    } else if (button.id === "prev" || button.id === "next") {
      stopPlayback();
      selectRank(state.index + (button.id === "prev" ? -1 : 1), state.domain, "#" + button.id);
    } else if (button.id === "play") {
      if (state.timer) {
        stopPlayback();
        selectRank(state.index, state.domain, "#play");
        return;
      }
      const index = state.index === maxIndex ? 0 : state.index;
      state.timer = setInterval(() => {
        const next = state.index + 1;
        if (next === maxIndex) stopPlayback();
        selectRank(next, state.domain);
      }, 1500);
      selectRank(index, state.domain, "#play");
    } else if (button.id === "chart-add") {
      openPicker(null);
    } else if (button.dataset.compare !== undefined) {
      openPicker(Number(button.dataset.compare));
    } else if (button.dataset.removeName) {
      state.chart = state.chart.filter(name => name !== button.dataset.removeName);
      renderChart();
    } else if (button.id === "chart-clear") {
      state.chart = [];
      renderChart();
    }
  });

  main.addEventListener("change", (event) => {
    const element = event.target;
    if (element.id === "node") {
      stopPlayback();
      selectRank(Number(element.value), state.domain, "#node");
    }
  });

  main.addEventListener("input", (event) => {
    if (event.target.id === "rank-search") {
      state.filter = event.target.value.trim();
      rankTable();
    } else if (event.target.id === "people-search") {
      state.peopleFilter = event.target.value.trim();
      peopleGrid();
    }
  });

  window.addEventListener("hashchange", route);
  window.addEventListener("resize", () => drawTrend());
  route();
}

if (typeof document !== "undefined") init();
