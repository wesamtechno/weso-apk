(function () {
  "use strict";

  var API = "https://countapi.mileshilliard.com/api/v1";
  var NS = "wesoapk";

  var ICONS = {
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5 8.6 8.6 0 1 0 20.5 14.6Z"/></svg>',
    games: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11h2m-1-1v2"/><circle cx="15.5" cy="11" r="1"/><circle cx="18" cy="13.5" r="1"/><path d="M6 7h12a4 4 0 0 1 3.9 4.9l-.9 4.2A3 3 0 0 1 16 17.5l-1.2-1.3H9.2L8 17.5a3 3 0 0 1-5-1.4l-.9-4.2A4 4 0 0 1 6 7Z"/></svg>',
    kids: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="8" height="8" rx="2"/><rect x="12.5" y="12.5" width="8" height="8" rx="2"/><rect x="12.5" y="3.5" width="8" height="8" rx="2" opacity=".45"/></svg>',
    deen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20V11a7 7 0 0 1 14 0v9"/><path d="M5 20h14"/><path d="M12 7v3"/></svg>',
    tools: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h9M18 7h2M4 17h4M13 17h7"/><circle cx="15.5" cy="7" r="2.2"/><circle cx="10.5" cy="17" r="2.2"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v11"/><path d="m7.5 10 4.5 4.5L16.5 10"/><path d="M4.5 19.5h15"/></svg>'
  };

  var state = { data: null, cat: "all", q: "", stats: {} };

  function apiGet(key) {
    return fetch(API + "/get/" + encodeURIComponent(key), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) { return typeof d.value === "number" ? d.value : 0; })
      .catch(function () { return null; });
  }

  function stars(id) {
    var jobs = [1, 2, 3, 4, 5].map(function (n) { return apiGet(NS + "-" + id + "-s" + n); });
    return Promise.all(jobs).then(function (vals) {
      if (vals.some(function (v) { return v === null; })) return null;
      var votes = 0, sum = 0;
      vals.forEach(function (v, i) { votes += v; sum += v * (i + 1); });
      return { votes: votes, avg: votes ? sum / votes : 0 };
    });
  }

  function downloads(id) { return apiGet(NS + "-" + id + "-dl"); }

  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem("weso-theme", t); } catch (e) {}
  }
  function initTheme() {
    var s = null;
    try { s = localStorage.getItem("weso-theme"); } catch (e) {}
    var f = null;
    try { f = new URLSearchParams(location.search).get("theme"); } catch (e) {}
    if (f === "dark" || f === "light") return applyTheme(f);
    if (!s) s = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    applyTheme(s);
  }

  function norm(t) {
    return (t || "").toString().toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/\s+/g, " ").trim();
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function iconFor(item, cls) {
    var box = el("div", cls);
    if (item.icon) {
      var img = document.createElement("img");
      img.src = item.icon; img.alt = ""; img.loading = "lazy";
      img.addEventListener("error", function () { box.innerHTML = ICONS[item.category] || ICONS.tools; });
      box.appendChild(img);
    } else {
      box.innerHTML = ICONS[item.category] || ICONS.tools;
    }
    return box;
  }

  function statOf(id) { return state.stats[id] || { dl: 0, votes: 0, avg: 0 }; }

  function tile(item) {
    var a = el("a", "tile");
    a.href = "app/" + item.id + "/";
    a.appendChild(iconFor(item, "tile__icon"));
    a.appendChild(el("span", "tile__name", item.name));
    var st = statOf(item.id);
    var meta = el("span", "tile__meta");
    if (st.votes) {
      var s = el("span", "s");
      s.innerHTML = ICONS.star + (Math.round(st.avg * 10) / 10).toFixed(1);
      meta.appendChild(s);
    }
    if (item.size) meta.appendChild(el("span", null, (st.votes ? "· " : "") + item.size));
    if (meta.childNodes.length) a.appendChild(meta);
    return a;
  }

  function rail(items) {
    var box = el("div", "rail");
    items.forEach(function (i) { box.appendChild(tile(i)); });
    return box;
  }

  function gridBox(items) {
    var box = el("div", "grid");
    items.forEach(function (i) { box.appendChild(tile(i)); });
    return box;
  }

  function section(title, items, kind) {
    if (!items.length) return null;
    var sec = el("section", "section");
    var head = el("div", "section__head");
    head.appendChild(el("h2", "section__title", title));
    sec.appendChild(head);
    sec.appendChild(kind === "grid" ? gridBox(items) : rail(items));
    return sec;
  }

  var CACHE_MS = 10 * 60 * 1000;

  function readCache() {
    try {
      var raw = localStorage.getItem("weso-stats");
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.ts || Date.now() - o.ts > CACHE_MS || !o.data) return null;
      return o.data;
    } catch (e) { return null; }
  }
  function writeCache(d) {
    try { localStorage.setItem("weso-stats", JSON.stringify({ ts: Date.now(), data: d })); } catch (e) {}
  }

  function statFor(id) {
    function once() {
      return Promise.all([downloads(id), stars(id)]).then(function (r) {
        if (r[0] === null || r[1] === null) return null;
        return { id: id, dl: r[0], votes: r[1].votes, avg: r[1].avg };
      });
    }
    return once().then(function (v) { return v || once(); }).then(function (v) {
      return v || { id: id, dl: 0, votes: 0, avg: 0 };
    });
  }

  function loadStats(items) {
    var cached = readCache();
    if (cached) return Promise.resolve(cached);
    var out = {};
    var queue = items.slice();
    function worker() {
      var it = queue.shift();
      if (!it) return Promise.resolve();
      return statFor(it.id).then(function (r) { out[it.id] = r; return worker(); });
    }
    return Promise.all([worker(), worker(), worker()]).then(function () {
      writeCache(out);
      return out;
    });
  }

  function render() {
    var all = state.data.items || [];
    var items = all.filter(function (i) { return i.available; });
    var main = document.getElementById("main");
    main.innerHTML = "";

    var q = norm(state.q);
    var filtered = items.filter(function (i) {
      if (state.cat !== "all" && i.category !== state.cat) return false;
      if (!q) return true;
      return norm([i.name, i.nameEn, i.description].join(" ")).indexOf(q) !== -1;
    });

    if (q || state.cat !== "all") {
      var sec0 = el("section", "section");
      var h0 = el("div", "section__head");
      h0.appendChild(el("h2", "section__title", q ? "نتائج البحث" : "التصنيف"));
      sec0.appendChild(h0);
      main.appendChild(sec0);
      if (!filtered.length) {
        main.appendChild(el("div", "empty", "مفيش حاجة بالاسم ده"));
        return;
      }
      sec0.appendChild(gridBox(filtered));
      document.querySelectorAll(".rail, .chips").forEach(function (r) { r.scrollLeft = 0; });
      return;
    }

    var newest = items.slice().sort(function (a, b) {
      var A = a.updated || "", B = b.updated || "";
      if (A !== B) return A < B ? 1 : -1;
      return statOf(b.id).avg - statOf(a.id).avg;
    }).slice(0, 6);
    main.appendChild(section("جديد", newest) || el("div"));

    var top = items.slice().sort(function (a, b) {
      var A = statOf(a.id), B = statOf(b.id);
      if (B.dl !== A.dl) return B.dl - A.dl;
      if (B.avg !== A.avg) return B.avg - A.avg;
      return String(a.name).localeCompare(String(b.name), "ar");
    }).slice(0, 6);
    main.appendChild(section("الأكثر تحميلاً", top) || el("div"));

    var sortedAll = items.slice().sort(function (a, b) {
      return String(a.name).localeCompare(String(b.name), "ar");
    });
    main.appendChild(section("كل التطبيقات", sortedAll, "grid") || el("div"));

    var soon = all.filter(function (i) { return !i.available; });
    if (soon.length) {
      var s2 = el("section", "section");
      var h2 = el("div", "section__head");
      h2.appendChild(el("h2", "section__title", "قريب"));
      s2.appendChild(h2);
      var list = el("div", "soon-list");
      soon.forEach(function (i) {
        var row = el("div", "soon-row");
        var ic = el("div", "soon-row__ico");
        ic.innerHTML = ICONS[i.category] || ICONS.tools;
        row.appendChild(ic);
        var t = el("div", "soon-row__t");
        t.appendChild(el("b", null, i.name));
        t.appendChild(el("span", null, i.description || ""));
        row.appendChild(t);
        row.appendChild(el("span", "badge-soon", "قريب"));
        list.appendChild(row);
      });
      s2.appendChild(list);
      main.appendChild(s2);
    }

    document.querySelectorAll(".rail, .chips").forEach(function (r) { r.scrollLeft = 0; });
  }

  function renderChips() {
    var cats = [{ id: "all", name: "الكل" }].concat(state.data.categories || []);
    var box = document.getElementById("chips");
    box.innerHTML = "";
    cats.forEach(function (c) {
      var b = el("button", "chip", c.name);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", state.cat === c.id ? "true" : "false");
      b.addEventListener("click", function () {
        state.cat = c.id;
        renderChips();
        render();
      });
      box.appendChild(b);
    });
  }

  initTheme();
  document.getElementById("searchIcon").innerHTML = ICONS.search;
  var tb = document.getElementById("themeBtn");
  tb.innerHTML = '<span class="iconbtn__sun">' + ICONS.sun + '</span><span class="iconbtn__moon">' + ICONS.moon + '</span>';
  tb.addEventListener("click", function () {
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });
  document.getElementById("q").addEventListener("input", function (e) {
    state.q = e.target.value;
    render();
  });

  fetch("data.json", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      state.data = d;
      renderChips();
      document.getElementById("main").innerHTML = '<div class="empty">لحظة…</div>';
      var avail = (d.items || []).filter(function (i) { return i.available; });
      loadStats(avail).then(function (m) { state.stats = m; render(); })
        .catch(function () { state.stats = {}; render(); });
    })
    .catch(function () {
      document.getElementById("main").innerHTML = '<div class="empty">البيانات مش راضية تحمّل — جرّب تحديث الصفحة.</div>';
    });
})();
