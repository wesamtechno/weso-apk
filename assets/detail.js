(function () {
  "use strict";

  var API = "https://countapi.mileshilliard.com/api/v1";
  var NS = "wesoapk";
  var ID = window.WESO_APP;
  var BASE = window.WESO_BASE || "../../";

  var I = {
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v11"/><path d="m7.5 10 4.5 4.5L16.5 10"/><path d="M4.5 19.5h15"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    games: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11h2m-1-1v2"/><circle cx="15.5" cy="11" r="1"/><circle cx="18" cy="13.5" r="1"/><path d="M6 7h12a4 4 0 0 1 3.9 4.9l-.9 4.2A3 3 0 0 1 16 17.5l-1.2-1.3H9.2L8 17.5a3 3 0 0 1-5-1.4l-.9-4.2A4 4 0 0 1 6 7Z"/></svg>',
    kids: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="8" height="8" rx="2"/><rect x="12.5" y="12.5" width="8" height="8" rx="2"/><rect x="12.5" y="3.5" width="8" height="8" rx="2" opacity=".45"/></svg>',
    deen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20V11a7 7 0 0 1 14 0v9"/><path d="M5 20h14"/><path d="M12 7v3"/></svg>',
    tools: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h9M18 7h2M4 17h4M13 17h7"/><circle cx="15.5" cy="7" r="2.2"/><circle cx="10.5" cy="17" r="2.2"/></svg>'
  };

  function apiGet(k) {
    return fetch(API + "/get/" + encodeURIComponent(k), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) { return typeof d.value === "number" ? d.value : 0; })
      .catch(function () { return null; });
  }
  function apiHit(k) {
    return fetch(API + "/hit/" + encodeURIComponent(k), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) { return typeof d.value === "number" ? d.value : 0; })
      .catch(function () { return null; });
  }
  function loadStars() {
    return Promise.all([1, 2, 3, 4, 5].map(function (n) { return apiGet(NS + "-" + ID + "-s" + n); }))
      .then(function (v) {
        if (v.some(function (x) { return x === null; })) return null;
        var votes = 0, sum = 0;
        v.forEach(function (c, i) { votes += c; sum += c * (i + 1); });
        return { votes: votes, avg: votes ? sum / votes : 0 };
      });
  }
  function mine() {
    try { return parseInt(localStorage.getItem("weso-rate-" + ID) || "0", 10) || 0; } catch (e) { return 0; }
  }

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

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function starRow(value, cls) {
    var box = el("span", "stars " + (cls || ""));
    for (var i = 1; i <= 5; i++) {
      var s = el("span", i <= Math.round(value) ? "on" : "off");
      s.innerHTML = I.star;
      box.appendChild(s);
    }
    return box;
  }

  function fmtDate(iso) {
    var M = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    if (!iso) return "—";
    var p = String(iso).split("-");
    if (p.length === 2) return M[parseInt(p[1], 10) - 1] + " " + p[0];
    if (p.length === 3) return parseInt(p[2], 10) + " " + M[parseInt(p[1], 10) - 1] + " " + p[0];
    return iso;
  }

  function render(item, all) {
    document.title = item.name + " — ويسو";
    var main = document.getElementById("main");

    var back = el("a", "back");
    back.href = BASE || "./";
    back.innerHTML = I.back + "<span>المتجر</span>";
    main.appendChild(back);

    var head = el("div", "detail__head");
    var ic = el("div", "detail__icon");
    if (item.icon) {
      var img = document.createElement("img");
      img.src = (BASE || "") + item.icon; img.alt = "";
      img.addEventListener("error", function () { ic.innerHTML = I[item.category] || I.tools; });
      ic.appendChild(img);
    } else { ic.innerHTML = I[item.category] || I.tools; }
    head.appendChild(ic);

    var t = el("div", "detail__title");
    t.appendChild(el("h1", "detail__name", item.name));
    t.appendChild(el("p", "detail__dev", item.developer || "ويسو"));

    var facts = el("div", "detail__facts");
    var f1 = el("div", "fact");
    var b1 = el("b");
    b1.innerHTML = I.star + " <span data-avg>—</span>";
    f1.appendChild(b1);
    f1.appendChild(el("span", null, "تقييم"));
    facts.appendChild(f1);
    facts.appendChild(el("div", "fact fact--div"));
    var f2 = el("div", "fact");
    var b2 = el("b", null, "—"); b2.dataset.dl = "";
    f2.appendChild(b2);
    f2.appendChild(el("span", null, "تحميل"));
    facts.appendChild(f2);
    facts.appendChild(el("div", "fact fact--div"));
    var f3 = el("div", "fact");
    f3.appendChild(el("b", null, item.size || "—"));
    f3.appendChild(el("span", null, "الحجم"));
    facts.appendChild(f3);
    t.appendChild(facts);
    head.appendChild(t);
    main.appendChild(head);

    var cta = el("div", "cta");
    if (item.download) {
      var a = el("a", "btn-dl");
      a.href = (BASE || "") + item.download;
      a.innerHTML = I.download + "<span>تحميل</span>";
      a.addEventListener("click", function () {
        apiHit(NS + "-" + ID + "-dl").then(function (v) {
          var node = document.querySelector("[data-dl]");
          if (node && v) node.textContent = v;
        });
      });
      cta.appendChild(a);
    } else if (item.site) {
      var s = el("a", "btn-dl");
      s.href = item.site;
      s.innerHTML = "<span>افتح الموقع</span>";
      cta.appendChild(s);
    } else {
      var d = el("span", "btn-dl", "الملف هيتضاف قريب");
      d.style.opacity = ".6";
      cta.appendChild(d);
    }
    main.appendChild(cta);

    if ((item.shots || []).length) {
      var shots = el("div", "shots");
      item.shots.forEach(function (src, i) {
        var im = document.createElement("img");
        im.src = (BASE || "") + src;
        im.alt = item.name + " " + (i + 1);
        shots.appendChild(im);
      });
      main.appendChild(shots);
      shots.scrollLeft = 0;
    }

    if (item.description) {
      var d1 = el("div", "block");
      d1.appendChild(el("h2", "block__title", "عن التطبيق"));
      d1.appendChild(el("p", "desc", item.description));
      main.appendChild(d1);
    }

    var info = el("div", "block");
    info.appendChild(el("h2", "block__title", "معلومات التطبيق"));
    var dl = el("dl", "info");
    [["النسخة", item.version || "—"],
     ["الحجم", item.size || "—"],
     ["آخر تحديث", fmtDate(item.updated)],
     ["أقل إصدار", item.minAndroid || "—"],
     ["الباكدج", item.package || "—"]].forEach(function (row) {
      var w = document.createElement("div");
      w.appendChild(el("dt", null, row[0]));
      w.appendChild(el("dd", null, row[1]));
      dl.appendChild(w);
    });
    info.appendChild(dl);
    main.appendChild(info);

    var rate = el("div", "block");
    rate.appendChild(el("h2", "block__title", "التقييمات"));
    var box = el("div", "rate");
    var avg = el("div", "rate__avg", "—");
    box.appendChild(avg);
    var side = el("div", "rate__side");
    var st = el("div"); st.id = "avgStars"; box.appendChild(st);
    side.appendChild(el("span", "rate__count", "لسه محدش قيّم"));
    var mineNode = el("span", "rate__mine", "");
    side.appendChild(mineNode);
    box.appendChild(side);
    rate.appendChild(box);

    var rb = el("div", "ratebox");
    rb.appendChild(el("p", null, "قيّم التطبيق:"));
    var picker = el("div", "stars");
    for (var n = 1; n <= 5; n++) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.v = n;
      btn.innerHTML = I.star;
      btn.setAttribute("aria-label", n + " من 5");
      btn.addEventListener("click", (function (val) {
        return function () {
          if (mine()) return;
          localStorage.setItem("weso-rate-" + ID, String(val));
          apiHit(NS + "-" + ID + "-s" + val).then(paint);
          paint();
        };
      })(n));
      picker.appendChild(btn);
    }
    rb.appendChild(picker);
    rate.appendChild(rb);
    main.appendChild(rate);

    var related = all.filter(function (x) { return x.available && x.id !== item.id; }).slice(0, 6);
    if (related.length) {
      var rel = el("div", "block");
      rel.appendChild(el("h2", "block__title", "من نفس المتجر"));
      var rail = el("div", "rail");
      rail.style.padding = "0";
      related.forEach(function (x) {
        var a2 = el("a", "tile");
        a2.href = "../" + x.id + "/";
        var ic2 = el("div", "tile__icon");
        if (x.icon) {
          var im2 = document.createElement("img");
          im2.src = (BASE || "") + x.icon; im2.alt = ""; im2.loading = "lazy";
          im2.addEventListener("error", function () { ic2.innerHTML = I[x.category] || I.tools; });
          ic2.appendChild(im2);
        } else ic2.innerHTML = I[x.category] || I.tools;
        a2.appendChild(ic2);
        a2.appendChild(el("span", "tile__name", x.name));
        rail.appendChild(a2);
      });
      rel.appendChild(rail);
      main.appendChild(rel);
    }

    function paint() {
      var m = mine();
      var buttons = picker.querySelectorAll("button");
      for (var i = 0; i < buttons.length; i++) {
        buttons[i].classList.toggle("on", i < m);
      }
      if (m) mineNode.textContent = "قيّمتك: " + m + " من 5";
      loadStars().then(function (res) {
        if (!res) { rate.hidden = true; return; }
        if (res.votes) {
          avg.textContent = (Math.round(res.avg * 10) / 10).toFixed(1);
          st.innerHTML = "";
          st.appendChild(starRow(res.avg));
          side.firstChild.textContent = res.votes + (res.votes === 1 ? " تقييم" : " تقييم");
          var av = document.querySelector("[data-avg]");
          if (av) av.textContent = (Math.round(res.avg * 10) / 10).toFixed(1);
        } else {
          avg.textContent = "—";
          st.innerHTML = "";
          st.appendChild(starRow(0));
          side.firstChild.textContent = "لسه محدش قيّم";
        }
      });
    }
    paint();

    apiGet(NS + "-" + ID + "-dl").then(function (v) {
      var node = document.querySelector("[data-dl]");
      if (node && v !== null) node.textContent = String(v);
    });
  }

  initTheme();
  fetch((BASE || "") + "data.json", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      var item = (d.items || []).filter(function (x) { return x.id === ID; })[0];
      if (!item) {
        document.getElementById("main").innerHTML = '<div class="empty">التطبيق مش موجود</div>';
        return;
      }
      render(item, d.items || []);
    })
    .catch(function () {
      document.getElementById("main").innerHTML = '<div class="empty">البيانات مش راضية تحمّل</div>';
    });
})();
