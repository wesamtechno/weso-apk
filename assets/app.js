(function () {
  "use strict";

  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  var ICONS = {
    games: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 11h2m-1-1v2"/><circle cx="15.5" cy="11" r="1"/><circle cx="18" cy="13.5" r="1"/><path d="M6 7h12a4 4 0 0 1 3.9 4.9l-.9 4.2A3 3 0 0 1 16 17.5l-1.2-1.3H9.2L8 17.5a3 3 0 0 1-5-1.4l-.9-4.2A4 4 0 0 1 6 7Z"/></svg>',
    kids: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="8" height="8" rx="2"/><rect x="12.5" y="12.5" width="8" height="8" rx="2"/><rect x="12.5" y="3.5" width="8" height="8" rx="2" opacity=".45"/></svg>',
    tools: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h9M18 7h2M4 17h4M13 17h7"/><circle cx="15.5" cy="7" r="2.2"/><circle cx="10.5" cy="17" r="2.2"/></svg>',
    deen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20V11a7 7 0 0 1 14 0v9"/><path d="M5 20h14"/><path d="M12 7v3"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
    all: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h6v6H4zM14 6h6v6h-6zM4 16h6v4H4zM14 16h6v4h-6z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5 8.6 8.6 0 1 0 20.5 14.6Z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5v11"/><path d="m7.5 10 4.5 4.5L16.5 10"/><path d="M4.5 19.5h15"/></svg>'
  };

  var state = { data: null, cat: "all", q: "", sort: "new" };

  /* ---------- ratings & downloads (shared counters, no key) ---------- */
  var API = "https://countapi.mileshilliard.com/api/v1";
  var NS = "wesoapk";

  function apiGet(key) {
    return fetch(API + "/get/" + encodeURIComponent(key), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) { return typeof d.value === "number" ? d.value : 0; })
      .catch(function () { return null; });
  }

  function apiHit(key) {
    return fetch(API + "/hit/" + encodeURIComponent(key), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) { return typeof d.value === "number" ? d.value : 0; })
      .catch(function () { return null; });
  }

  function starKey(id, n) { return NS + "-" + id + "-s" + n; }
  function dlKey(id) { return NS + "-" + id + "-dl"; }

  function myRating(id) {
    try { return parseInt(localStorage.getItem("weso-rate-" + id) || "0", 10) || 0; } catch (e) { return 0; }
  }

  function setMyRating(id, n) {
    try { localStorage.setItem("weso-rate-" + id, String(n)); } catch (e) {}
  }

  function loadStars(id) {
    var jobs = [1, 2, 3, 4, 5].map(function (n) { return apiGet(starKey(id, n)); });
    return Promise.all(jobs).then(function (vals) {
      if (vals.some(function (v) { return v === null; })) return null;
      var votes = 0, sum = 0;
      vals.forEach(function (v, i) { votes += v; sum += v * (i + 1); });
      return { votes: votes, avg: votes ? sum / votes : 0 };
    });
  }

  var el = {
    grid: document.getElementById("grid"),
    soon: document.getElementById("soon"),
    chips: document.getElementById("chips"),
    q: document.getElementById("q"),
    sort: document.getElementById("sort"),
    count: document.getElementById("count"),
    stats: document.getElementById("stats"),
    empty: document.getElementById("empty"),
    themeBtn: document.getElementById("themeBtn"),
    soonSection: document.getElementById("soonSection"),
    availableSection: document.getElementById("availableSection")
  };

  /* ---------- theme ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    el.themeBtn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#080b14" : "#f4f5fb");
    try { localStorage.setItem("weso-theme", theme); } catch (e) {}
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem("weso-theme"); } catch (e) {}
    var forced = null;
    try { forced = new URLSearchParams(window.location.search).get("theme"); } catch (e) {}
    if (forced === "dark" || forced === "light") { applyTheme(forced); return; }
    if (!saved) saved = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    applyTheme(saved);
  }

  /* ---------- helpers ---------- */
  function normalize(text) {
    return (text || "").toString().toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/\s+/g, " ").trim();
  }

  function formatDate(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    if (p.length === 2) {
      var m2 = parseInt(p[1], 10);
      return (m2 >= 1 && m2 <= 12) ? MONTHS[m2 - 1] + " " + p[0] : iso;
    }
    if (p.length !== 3) return iso;
    var m = parseInt(p[1], 10);
    return (m >= 1 && m <= 12) ? parseInt(p[2], 10) + " " + MONTHS[m - 1] + " " + p[0] : iso;
  }

  function timeValue(item) {
    if (!item.updated) return 0;
    var iso = item.updated.length === 7 ? item.updated + "-01" : item.updated;
    var t = Date.parse(iso + "T00:00:00Z");
    return isNaN(t) ? 0 : t;
  }

  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function categoryName(id) {
    var c = (state.data.categories || []).filter(function (x) { return x.id === id; })[0];
    return c ? c.name : id;
  }

  function matches(item, q) {
    if (!q) return true;
    var hay = normalize([item.name, item.nameEn, item.description, categoryName(item.category)].join(" "));
    return hay.indexOf(q) !== -1;
  }

  function inCat(item) {
    return state.cat === "all" || item.category === state.cat;
  }

  /* ---------- render ---------- */
  function renderStats(items) {
    var available = items.filter(function (i) { return i.available; }).length;
    var soon = items.length - available;
    el.stats.innerHTML = "";
    [["متاح للتحميل", available], ["قريب", soon]].forEach(function (row) {
      var li = document.createElement("li");
      li.appendChild(document.createTextNode(row[0] + " "));
      var b = document.createElement("b");
      b.textContent = row[1];
      li.appendChild(b);
      el.stats.appendChild(li);
    });
  }

  function renderChips() {
    var items = state.data.items || [];
    var cats = [{ id: "all", name: "الكل" }].concat(state.data.categories || []);
    el.chips.innerHTML = "";
    cats.forEach(function (cat) {
      var n = cat.id === "all" ? items.length : items.filter(function (i) { return i.category === cat.id; }).length;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", state.cat === cat.id ? "true" : "false");
      var ic = make("span", "chip__ico");
      ic.innerHTML = ICONS[cat.id] || ICONS.all;
      btn.appendChild(ic);
      btn.appendChild(make("span", null, cat.name));
      btn.appendChild(make("span", "chip__n", String(n)));
      btn.addEventListener("click", function () {
        state.cat = cat.id;
        renderChips();
        renderAll();
      });
      el.chips.appendChild(btn);
    });
  }

  function buildShots(item) {
    if (!item.shots || !item.shots.length) return null;
    var strip = make("div", "shots");
    item.shots.forEach(function (src, idx) {
      var fig = make("figure", "shot");
      var img = document.createElement("img");
      img.src = src;
      img.alt = item.name + " — صورة " + (idx + 1);
      img.loading = "lazy";
      img.decoding = "async";
      fig.appendChild(img);
      strip.appendChild(fig);
    });
    return strip;
  }

  function buildCard(item) {
    var card = make("article", "card");
    card.dataset.id = item.id;

    var head = make("div", "card__head");
    var icon = make("div", "card__icon");
    if (item.icon) {
      var img = document.createElement("img");
      img.src = item.icon;
      img.alt = "";
      img.loading = "lazy";
      img.width = 52; img.height = 52;
      img.addEventListener("error", function () { icon.innerHTML = ICONS[item.category] || ICONS.all; });
      icon.appendChild(img);
    } else {
      icon.innerHTML = ICONS[item.category] || ICONS.all;
    }
    head.appendChild(icon);

    var titles = make("div", "card__titles");
    titles.appendChild(make("h3", "card__name", item.name));
    if (item.nameEn) titles.appendChild(make("p", "card__latin", item.nameEn));
    head.appendChild(titles);

    var plat = make("span", "pill", item.platform || "");
    head.appendChild(plat);
    card.appendChild(head);

    var shots = buildShots(item);
    if (shots) card.appendChild(shots);

    if (item.description) card.appendChild(make("p", "card__desc", item.description));

    var meta = make("ul", "card__meta");
    if (item.version) meta.appendChild(make("li", null, "نسخة " + item.version));
    if (item.size) meta.appendChild(make("li", null, item.size));
    if (item.minAndroid) meta.appendChild(make("li", null, item.minAndroid));
    if (item.updated) meta.appendChild(make("li", null, formatDate(item.updated)));
    card.appendChild(meta);

    var rating = make("div", "rating");
    var stars = make("div", "stars");
    for (var n = 1; n <= 5; n++) {
      var sb = document.createElement("button");
      sb.type = "button";
      sb.className = "star";
      sb.dataset.value = String(n);
      sb.setAttribute("aria-label", "قيّم " + item.name + " " + n + " من 5");
      sb.innerHTML = ICONS.star;
      sb.addEventListener("click", (function (val) {
        return function () { rate(item, val); };
      })(n));
      stars.appendChild(sb);
    }
    rating.appendChild(stars);
    rating.appendChild(make("span", "rating__text", "…"));
    card.appendChild(rating);

    var actions = make("div", "card__actions");
    if (item.download) {
      var dl = make("a", "btn btn--primary");
      dl.href = item.download;
      dl.setAttribute("rel", "noopener");
      var ic = make("span", "btn__ico");
      ic.innerHTML = ICONS.download;
      dl.appendChild(ic);
      dl.appendChild(document.createTextNode(item.platform === "ويندوز" ? "حمّل للويندوز" : "حمّل الـAPK"));
      dl.addEventListener("click", function () {
        apiHit(dlKey(item.id)).then(function (v) {
          var el2 = document.querySelector('.dlcount[data-id="' + item.id + '"]');
          if (el2 && v !== null) el2.textContent = "عدد التحميلات: " + v;
        });
      });
      actions.appendChild(dl);
      var cnt = make("span", "dlcount", "");
      cnt.dataset.id = item.id;
      actions.appendChild(cnt);
    }
    if (item.site) {
      var st = make("a", "btn btn--ghost", item.download ? "الصفحة" : "افتح الموقع");
      st.href = item.site;
      st.setAttribute("rel", "noopener");
      st.target = "_blank";
      actions.appendChild(st);
    }
    if (!item.download && !item.site) {
      actions.appendChild(make("span", "btn btn--soon", "الملف هيتضاف قريب"));
    }
    card.appendChild(actions);

    return card;
  }

  function buildSoonRow(item) {
    var row = make("article", "soonrow");
    var ic = make("span", "soonrow__ico");
    ic.innerHTML = ICONS[item.category] || ICONS.all;
    row.appendChild(ic);
    var body = make("div", "soonrow__body");
    body.appendChild(make("h3", "soonrow__name", item.name));
    if (item.description) body.appendChild(make("p", "soonrow__desc", item.description));
    row.appendChild(body);
    row.appendChild(make("span", "badge badge--soon", "قريب"));
    return row;
  }

  function sortItems(items) {
    return items.sort(function (a, b) {
      if (state.sort === "name") return (a.name || "").localeCompare(b.name || "", "ar");
      if (state.sort === "old") return timeValue(a) - timeValue(b);
      return timeValue(b) - timeValue(a);
    });
  }

  function rate(item, value) {
    var already = myRating(item.id);
    if (already) { paintStars(item.id, already); return; }
    setMyRating(item.id, value);
    paintStars(item.id, value);
    apiHit(starKey(item.id, value)).then(function () { hydrateOne(item.id); });
  }

  function paintStars(id, value) {
    var card = document.querySelector('.card[data-id="' + id + '"]');
    if (!card) return;
    var stars = card.querySelectorAll(".star");
    for (var i = 0; i < stars.length; i++) {
      stars[i].classList.toggle("is-on", i < value);
    }
  }

  function hydrateOne(id) {
    var card = document.querySelector('.card[data-id="' + id + '"]');
    if (!card) return Promise.resolve();
    var label = card.querySelector(".rating__text");
    var mine = myRating(id);
    if (mine) paintStars(id, mine);
    return loadStars(id).then(function (res) {
      if (!label) return;
      if (!res) { label.textContent = "التقييم مش متاح دلوقتي"; return; }
      if (!res.votes) {
        label.textContent = mine ? "قيّمتك: " + mine + " — وانت أول واحد" : "لسه محدش قيّم";
        return;
      }
      var avg = (Math.round(res.avg * 10) / 10).toFixed(1);
      label.textContent = avg + " من 5 · " + res.votes + (res.votes === 1 ? " تقييم" : " تقييم") + (mine ? " (قيّمتك " + mine + ")" : "");
    });
  }

  function hydrateCards() {
    var cards = document.querySelectorAll(".card[data-id]");
    for (var i = 0; i < cards.length; i++) {
      var id = cards[i].dataset.id;
      hydrateOne(id);
      apiGet(dlKey(id)).then(function (key) {
        return function (v) {
          var el2 = document.querySelector('.dlcount[data-id="' + key + '"]');
          if (el2 && v !== null && v > 0) el2.textContent = "عدد التحميلات: " + v;
        };
      }(id));
    }
  }

  function renderAll() {
    var items = state.data.items || [];
    var q = normalize(state.q);

    var available = sortItems(items.filter(function (i) { return i.available && inCat(i) && matches(i, q); }));
    var soon = items.filter(function (i) { return !i.available && inCat(i) && matches(i, q); });

    el.grid.innerHTML = "";
    available.forEach(function (i) { el.grid.appendChild(buildCard(i)); });
    el.empty.hidden = available.length !== 0;
    el.count.textContent = available.length
      ? "بيظهر " + available.length + " " + (available.length === 1 ? "برنامج" : "برامج") + " جاهزة للتحميل"
      : "";

    el.soon.innerHTML = "";
    soon.forEach(function (i) { el.soon.appendChild(buildSoonRow(i)); });
    el.soonSection.hidden = soon.length === 0;

    hydrateCards();
  }

  /* ---------- boot ---------- */
  document.querySelector(".search__icon").innerHTML = ICONS.search;
  el.themeBtn.innerHTML = '<span class="iconbtn__sun">' + ICONS.sun + '</span><span class="iconbtn__moon">' + ICONS.moon + '</span>';
  initTheme();

  el.themeBtn.addEventListener("click", function () {
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  el.q.addEventListener("input", function () { state.q = el.q.value; renderAll(); });
  el.sort.addEventListener("change", function () { state.sort = el.sort.value; renderAll(); });

  fetch("data.json", { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      state.data = data;
      renderStats(data.items || []);
      renderChips();
      renderAll();
    })
    .catch(function (err) {
      el.count.textContent = "البيانات مش راضية تحمّل — جرّب تحديث الصفحة.";
      console.error("data.json:", err);
    });
})();
