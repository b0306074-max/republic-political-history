let rosterRequest;
export function loadRoster() {
  rosterRequest ??= fetch("./central-roster.json").then(response => {
    if (!response.ok) throw new Error(response.statusText);
    return response.json();
  });
  return rosterRequest;
}


const layers = {
  standing: "中央政治局常委",
  politburo: "中央政治局其他委员",
  politburoAlternate: "政治局候补委员",
  committee: "中央委员会其他正式委员",
  alternate: "中央委员会候补委员",
};

export function rosterAt(data, term, date, featured) {
  const seen = new Set();
  const result = {};
  for (const layer of Object.keys(layers)) {
    result[layer] = data.appointments.filter((record) => record.term === term && record.layer === layer &&
      record.start <= date && (!record.end || date < record.end)).filter((record) => {
      if (record.person === featured && layer !== "standing") return false;
      if (seen.has(record.person)) return false;
      seen.add(record.person);
      return true;
    });
  }
  return result;
}

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);
const attr = (name, value) => ' ' + name + '="' + esc(value) + '"';
const link = (url, label) => '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>';
const silhouette = '<svg class="portrait" viewBox="0 0 100 80" aria-hidden="true"><rect width="100" height="80" fill="#e7ddcd"/><circle cx="50" cy="27" r="15" fill="#827467"/><path d="M18 80v-7a32 29 0 0 1 64 0v7Z" fill="#827467"/></svg>';
const dateLabel = (value) => esc(value);
const peopleLink = (id) => "#member/" + encodeURIComponent(id);
const clamp = (value, min, max) => value < min ? min : value > max ? max : value;

function randomPhoto(photos, prior) {
  const choices = photos.filter((image) => image.file !== prior);
  const pool = choices.length ? choices : photos;
  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}

async function init() {
  const archive = document.querySelector("#archive");
  archive.addEventListener("load", (event) => {
    const image = event.target;
    if (image.matches(".hero-image img")) {
      image.closest(".hero-content").classList.toggle("is-vertical", image.naturalHeight > image.naturalWidth);
    }
  }, true);
  const legacy = document.querySelector("#main");
  const nav = document.querySelector("#archive-link");
  let dataPromise;
  let data;
  let state;
  let photo;
  let lastRoster;
  let focusKey;
  let renderId = 0;
  let onHome = false;
  const displayedPhotos = new Map();

  const load = loadRoster;

  function photosFor(id) {
    return data.photos[data.people[id].name] ?? [];
  }

  function portrait(image, name, eager = false) {
    if (!image) return silhouette;
    return '<img class="portrait" src="' + esc(image.file) + '" alt="' + esc(name) + '" width="400" height="320" ' +
      (image.focus ? 'data-photo-focus="' + esc(image.focus) + '" ' : "") +
      (eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"') + '>';
  }

  function credits(image) {
    if (!image) return "暂无可展示照片";
    return link(image.source, "照片出处") + " · " + esc(image.author) + " · " +
      (image.licenseUrl ? link(image.licenseUrl, image.license) : esc(image.license));
  }

  function copyOfCurrent() {
    if (!state) return null;
    const era = data.eras[state.era];
    return rosterAt(data, state.term, state.date, era.person);
  }

  function ranges(era, term) {
    const termInfo = data.terms[term];
    // A term uses an exclusive end. The era entries carry inclusive display bounds.
    return {
      min: era.start > termInfo.start ? era.start : termInfo.start,
      max: era.end < termInfo.last ? era.end : termInfo.last,
    };
  }

  function visibleNodes(era, term) {
    const range = ranges(era, term);
    const termNodes = data.terms[term].nodes;
    const selected = termNodes.filter((node) => node.date >= range.min && node.date <= range.max);
    if (!selected.some((node) => node.date === range.min)) {
      selected.unshift({date: range.min, label: "时期起点", sources: []});
    }
    return selected;
  }

  function parseState(parts) {
    const era = Object.hasOwn(data.eras, parts[1]) ? parts[1] : data.order[0];
    const period = data.eras[era];
    const term = period.terms.includes(parts[2]) ? parts[2] : period.terms[0];
    const range = ranges(period, term);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(parts[3] ?? "") && parts[3] >= range.min && parts[3] <= range.max
      ? parts[3] : visibleNodes(period, term)[0].date;
    return {era, term, date};
  }

  function select(next, focus) {
    focusKey = focus;
    const hash = "#archive/" + [next.era, next.term, next.date].join("/");
    if (location.hash !== hash) location.hash = hash;
  }

  function shift(direction, focus) {
    const order = state.era === "transition" ? data.order : data.order.filter((key) => key !== "transition");
    const index = clamp(order.indexOf(state.era) + direction, 0, order.length - 1);
    if (order[index] !== state.era) {
      const next = parseState(["archive", order[index]]);
      select(next, focus);
    }
  }

  function gallery(key, records, previousPositions) {
    return '<section class="gallery-section" data-gallery-section="' + key + '"><div class="gallery-head"><h3>' +
      layers[key] + ' <span class="muted">· ' + records.length + ' 人</span></h3>' +
      (records.length ? '<div class="gallery-tools"><span class="scroll-hint" hidden>横向浏览</span><button type="button" data-scroll="-1" aria-label="向左浏览' + layers[key] +
      '">←</button><output aria-label="浏览位置">1 / ' + records.length + '</output>' +
      '<button type="button" data-scroll="1" aria-label="向右浏览' + layers[key] + '">→</button></div>' : "") +
      '</div>' + (records.length ? '<div tabindex="0" class="gallery gallery-' + key + '" aria-label="' + layers[key] +
        '" data-gallery data-count="' + records.length + '">' +
      records.map((record) => {
        const person = data.people[record.person];
        const old = previousPositions.get(record.person);
        const badge = previousPositions.size && old !== key ? (old ? "原属" + layers[old] : "本次进入") : "";
        const photos = photosFor(record.person);
        const image = photos.find((entry) => entry.term === state.term) ?? photos.find((entry) => !entry.term);
        return '<div class="gallery-item"><a class="gallery-card' + (badge ? " changed" : "") + '" href="' + peopleLink(record.person) + '">' +
          portrait(image, person.name) + '<span>' + esc(person.name) + '</span>' +
          (badge ? '<small>' + esc(badge) + '</small>' : "") + '</a>' +
          (image ? '<a class="gallery-credit" href="' + peopleLink(record.person) + '/photo" aria-label="' +
            esc(person.name) + '的照片署名">照片署名</a>' : '') + '</div>';
      }).join("") + '</div>' : '<p class="muted">此时点无已录成员。</p>') + '</section>';
  }

  function renderArchive(priorEra) {
    const era = data.eras[state.era];
    const timing = ranges(era, state.term);
    const term = data.terms[state.term];
    const nodes = visibleNodes(era, state.term);
    const roster = copyOfCurrent();
    const previousPositions = new Map(Object.entries(lastRoster ?? {}).flatMap(([key, items]) =>
      items.map((item) => [item.person, key])));
    const eraIndex = data.order.indexOf(state.era);
    const motion = priorEra && priorEra !== state.era
      ? (data.order.indexOf(priorEra) < eraIndex ? " slide-next" : " slide-prev") : "";
    const past = nodes.filter((node) => node.date <= state.date).at(-1);
    const minMax = attr("min", timing.min) + attr("max", timing.max) + attr("value", state.date);
    const navButtons = (keys, type, active, label) => keys.map((key) =>
      '<button type="button" data-' + type + '="' + esc(key) + '" aria-pressed="' + (key === active) + '">' +
      esc(label(key)) + '</button>').join("");
    const options = nodes.map((node) => '<option value="' + node.date + '"' + (node.date === state.date ? " selected" : "") + '>' +
      node.date + ' · ' + esc(node.label) + '</option>').join("");
    archive.innerHTML = '<div class="era-index"><h2>历史时期</h2><nav class="era-nav" aria-label="历史时期">' +
      navButtons(data.order, "era", state.era, (key) => key === "transition" ? "华国锋过渡期" : data.eras[key].label) + '</nav></div>' +
      '<section class="hero-frame" tabindex="0" aria-label="中央主要领导人，使用左右方向键或横向滑动切换时期" data-hero>' +
      '<div class="hero-content' + motion + '"><figure class="hero-photo"><div class="hero-image">' +
      portrait(photo, data.people[era.person].name, true) + '</div><figcaption>' + credits(photo) + '</figcaption></figure>' +
      '<div class="hero-label"><h2>' + esc(data.people[era.person].name) + '</h2><div class="era-caption">' +
      esc(era.label) + '<time>' + esc(era.period) + '</time></div><div class="hero-actions"><button type="button" data-read-roster>查阅本期名录 ↓</button>' +
      '<a href="' + peopleLink(era.person) + '">人物详情</a></div><div class="era-controls"><span>切换时期</span>' +
      '<button type="button" class="hero-arrow" data-shift="-1" aria-label="上一时期"' + (eraIndex ? "" : " disabled") + '>←</button>' +
      '<button type="button" class="hero-arrow" data-shift="1" aria-label="下一时期"' +
      (eraIndex === data.order.length - 1 ? " disabled" : "") + '>→</button></div></div></div></section>' +
      '<section class="term-block"><h2 tabindex="-1">中央委员会届次</h2><nav class="term-nav" aria-label="中央委员会届次">' +
      navButtons(era.terms, "term", state.term, (key) => data.terms[key].label) +
      '</nav><div class="term-picker"><label class="field">全会／节点<select id="archive-node">' +
      (!nodes.some((node) => node.date === state.date) ? '<option selected value="' + state.date + '">自选日期</option>' : "") +
      options + '</select></label><label class="field">查看日期<input id="archive-date" type="date"' + minMax + '></label></div>' +
      '<p class="archive-status muted" role="status">' + dateLabel(state.date) + ' · ' + esc(past.label) +
      ' · 按已收录任职记录展示' + (past.sources.length ? ' · ' + past.sources.map((source) => link(source, "节点出处")).join(" ") : "") +
      '</p></section><div class="layers">' +
      ["standing", "politburo", "committee"].map((key) => gallery(key, roster[key], previousPositions)).join("") +
      '<details><summary>候补委员 · ' + (roster.alternate.length + roster.politburoAlternate.length) + ' 人</summary>' +
      ["politburoAlternate", "alternate"].map((key) => gallery(key, roster[key], previousPositions)).join("") +
      '</details></div><section class="archive-notes panel"><h3>名录来源</h3><ul>' +
      term.sources.map((source) => '<li>' + link(source.url, source.title) + '</li>').join("") +
      '</ul><p>' + esc(term.coverage) + '</p><p>时期名称用于浏览历史，人物的正式任职见各自记录。' +
      '资料只精确到月时，用月末作显示边界，人物页保留原始注记。届中变动按已录出处展示。</p></section>';
    for (const galleryElement of archive.querySelectorAll("[data-gallery]")) {
      galleryElement.addEventListener("scroll", () => galleryPosition(galleryElement), {passive: true});
      galleryPosition(galleryElement);
    }
    archive.querySelector("details").addEventListener("toggle", () => {
      for (const element of archive.querySelectorAll("details [data-gallery]")) galleryPosition(element);
    });
    if (focusKey) archive.querySelector(focusKey)?.focus({preventScroll: true});
    focusKey = null;
  }

  function galleryPosition(element) {
    const tools = element.previousElementSibling.querySelector(".gallery-tools");
    tools.querySelector(".scroll-hint").hidden = element.scrollWidth <= element.clientWidth + 2;
    const firstVisible = Array.from(element.children).findIndex((card) =>
      card.getBoundingClientRect().right > element.getBoundingClientRect().left + 8);
    tools.querySelector("output").textContent = (Math.max(0, firstVisible) + 1) + " / " + element.dataset.count;
    tools.querySelector('[data-scroll="-1"]').disabled = element.scrollLeft < 2;
    tools.querySelector('[data-scroll="1"]').disabled = element.scrollLeft + element.clientWidth >= element.scrollWidth - 2;
  }

  function renderMember(id) {
    const person = data.people[id];
    if (!person) {
      archive.innerHTML = '<p>此人物未收录。<a href="#archive">返回中央机构名录</a></p>';
      return;
    }
    const records = data.appointments.filter((record) => record.person === id)
      .sort((a, b) => a.start.localeCompare(b.start));
    const current = state ? "#archive/" + [state.era, state.term, state.date].join("/") : "#archive";
    archive.innerHTML = '<a href="' + current + '">← 返回中央机构名录</a><article class="panel archive-member"><h2>' +
      esc(person.name) + '</h2>' +
      (person.legacy ? '<p><a href="#people/' + encodeURIComponent(person.legacy) + '">打开原人物生涯档案</a></p>' : "") +
      '<div class="table-wrap"><table><thead><tr><th scope="col">届次</th><th scope="col">机构／身份</th><th scope="col">起止时间</th>' +
      '<th scope="col">记录及来源</th></tr></thead><tbody>' +
      records.map((record) => '<tr><td>' + esc(data.terms[record.term].label) + '</td><td>' + esc(record.title) +
      '</td><td>' + dateLabel(record.start) + ' 至 ' + (record.end ? dateLabel(record.end) : "待下一次核对") +
      (record.sourceNote ? '<span class="small">原注：' + esc(record.sourceNote) + '</span>' : "") + '</td><td>' +
      esc([record.reason, record.endReason].filter(Boolean).join(" · ")) + ' ' +
      record.sources.map((source, i) => link(source, "出处 " + (i + 1))).join(" ") +
      '</td></tr>').join("") + '</tbody></table></div>' +
      (photosFor(id).length ? '<h3 class="section-block" id="member-photos" tabindex="-1">档案照片与授权</h3><ul>' +
      photosFor(id).map((image) => '<li>' + esc(image.title) + ' · ' + credits(image) +
        (image.credit ? ' · ' + (/^https?:\/\/[^\s]+$/.test(image.credit) ? link(image.credit, "原始资料") : esc(image.credit)) : '') +
        (image.modification ? ' · ' + esc(image.modification) : '') + '</li>').join("") + '</ul>' : "") + '</article>';
  }

  async function route() {
    const serial = ++renderId;
    const parts = location.hash.slice(1).split("/");
    const show = !parts[0] || parts[0] === "archive" || parts[0] === "member";
    const wasHome = onHome;
    onHome = show && parts[0] !== "member";
    archive.hidden = !show;
    legacy.hidden = show;
    if (show) nav.setAttribute("aria-current", "page");
    else nav.removeAttribute("aria-current");
    if (!show) return;
    try {
      dataPromise ??= load();
      data = await dataPromise;
    } catch {
      if (renderId === serial) archive.innerHTML = '<p role="alert">中央机构名录加载失败。<a href="#people">打开原人物档案</a>，或刷新重试。</p>';
      return;
    }
    if (renderId !== serial) return;
    if (parts[0] === "member") {
      try { renderMember(decodeURIComponent(parts[1] ?? "")); } catch { renderMember(""); }
      const photoHeading = parts[2] === "photo" && archive.querySelector("#member-photos");
      if (photoHeading) {
        photoHeading.focus({preventScroll: true});
        photoHeading.scrollIntoView();
      } else window.scrollTo(0, 0);
      return;
    }
    const next = parseState(parts);
    const priorEra = state?.era;
    lastRoster = state && state.era === next.era && (state.term !== next.term || state.date !== next.date) ? copyOfCurrent() : null;
    state = next;
    if (priorEra !== state.era || !wasHome || !photo) {
      const person = data.eras[state.era].person;
      photo = randomPhoto(photosFor(person).filter((image) => !image.term), displayedPhotos.get(person));
      displayedPhotos.set(person, photo?.file);
    }
    renderArchive(priorEra);
    if (!wasHome) window.scrollTo(0, 0);
  }

  archive.addEventListener("error", (event) => {
    if (event.target.matches("img.portrait")) event.target.outerHTML = silhouette;
  }, true);
  archive.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || !data) return;
    if (button.hasAttribute("data-read-roster")) {
      const heading = archive.querySelector(".term-block h2");
      heading.focus({preventScroll: true});
      heading.scrollIntoView({block: "start"});
      return;
    }
    if (button.dataset.shift) return shift(Number(button.dataset.shift), "[data-hero]");
    if (button.dataset.era) return select(parseState(["archive", button.dataset.era]), '[data-era="' + button.dataset.era + '"]');
    if (button.dataset.term) return select(parseState(["archive", state.era, button.dataset.term]), '[data-term="' + button.dataset.term + '"]');
    if (button.dataset.scroll) {
      const gallery = button.closest("[data-gallery-section]").querySelector("[data-gallery]");
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      gallery.scrollBy({left: Number(button.dataset.scroll) * gallery.clientWidth * .82, behavior: reduced ? "instant" : "smooth"});
    }
  });
  archive.addEventListener("change", (event) => {
    if (["archive-node", "archive-date"].includes(event.target.id) && event.target.value && event.target.checkValidity()) {
      select({...state, date: event.target.value}, "#" + event.target.id);
    }
  });
  archive.addEventListener("keydown", (event) => {
    if (!event.target.closest("[data-hero]") || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    shift(event.key === "ArrowLeft" ? -1 : 1, "[data-hero]");
  });
  let gesture;
  archive.addEventListener("pointerdown", (event) => {
    if (!event.target.closest("[data-hero]") || event.target.closest("button, a") || event.pointerType === "mouse") return;
    gesture = {id: event.pointerId, x: event.clientX, y: event.clientY};
  });
  archive.addEventListener("pointercancel", () => { gesture = null; });
  archive.addEventListener("pointerup", (event) => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) shift(dx < 0 ? 1 : -1);
  });
  window.addEventListener("resize", () => {
    for (const gallery of archive.querySelectorAll("[data-gallery]")) galleryPosition(gallery);
  });
  window.addEventListener("hashchange", route);
  route();
}

if (typeof document !== "undefined") init();
