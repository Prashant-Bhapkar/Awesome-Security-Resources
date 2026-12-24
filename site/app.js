(function () {
  "use strict";

  var RES = window.RESOURCES || [];
  var PATHS = window.PATHS || [];
  var BY_ID = {};
  RES.forEach(function (r) { BY_ID[r.id] = r; });

  var REPO = "https://github.com/Prashant-Bhapkar/Awesome-Security-Resources";
  var GROUPS = [
    { name: "AI, LLM & Agent Security", short: "AI & Agents", icon: "🤖" },
    { name: "Offensive Security", short: "Offensive", icon: "🎯" },
    { name: "Cloud & Modern Security", short: "Cloud & Modern", icon: "☁️" },
    { name: "Defensive Security", short: "Defensive", icon: "🛡️" },
    { name: "Learning", short: "Learning", icon: "📚" },
  ];

  var main = document.getElementById("main");
  var cleanup = null;

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function domain(url) {
    try { return new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
  }
  function highlight(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      var re = new RegExp("(" + esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
      out = out.replace(re, "<mark>$1</mark>");
    });
    return out;
  }
  function ext(href) { return 'href="' + esc(href) + '" target="_blank" rel="noopener noreferrer"'; }
  var ICON = {
    ext: '<svg class="ext" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  };

  // ---------- progress (saved only in this browser) ----------
  function getDone(id) {
    try { return JSON.parse(localStorage.getItem("asr-progress-" + id)) || []; } catch (e) { return []; }
  }
  function setDone(id, ids) { localStorage.setItem("asr-progress-" + id, JSON.stringify(ids)); }
  function allSteps(p) {
    var s = [];
    (p.stages || []).forEach(function (st) { s = s.concat(st.steps); });
    return s;
  }
  function doneCount(p) {
    var steps = allSteps(p);
    return getDone(p.id).filter(function (id) { return steps.some(function (s) { return s.id === id; }); }).length;
  }

  // ---------- shared pieces ----------
  function pathCard(p) {
    if (p.comingSoon) {
      return '<div class="path-card soon c-' + p.accent + '"><div class="bar"></div><h3>' + esc(p.title) + "</h3><p>" +
        esc(p.tagline) + '</p><div class="card-foot"><span class="pill">Coming soon</span></div></div>';
    }
    var total = allSteps(p).length, d = doneCount(p);
    var foot = d
      ? '<div class="progress"><div style="width:' + Math.round((d / total) * 100) + '%"></div></div><small class="muted">' + d + " of " + total + " done</small>"
      : '<span class="muted small">' + total + " steps · " + esc(p.duration) + " · " + esc(p.level) + "</span>";
    return '<a class="path-card c-' + p.accent + '" href="#/paths/' + p.id + '"><div class="bar"></div><h3>' + esc(p.title) +
      "</h3><p>" + esc(p.tagline) + '</p><div class="card-foot">' + foot + "</div></a>";
  }

  function sectionsOf(group) {
    var out = [], seen = {};
    RES.forEach(function (r) {
      if (r.group !== group) return;
      if (!seen[r.section]) { seen[r.section] = { name: r.section, n: 0 }; out.push(seen[r.section]); }
      seen[r.section].n++;
    });
    return out;
  }

  // ---------- views ----------
  function renderHome() {
    var areaCount = 0;
    var groups = GROUPS.map(function (g) {
      var secs = sectionsOf(g.name);
      areaCount += secs.length;
      var total = secs.reduce(function (a, s) { return a + s.n; }, 0);
      return '<div class="group-card' + (g === GROUPS[0] ? " featured" : "") + '"><a class="group-title" href="#/browse?g=' + encodeURIComponent(g.name) + '">' +
        '<span>' + g.icon + " " + esc(g.name) + "</span><small>" + total + "</small></a><ul>" +
        secs.map(function (s) {
          return '<li><a href="#/browse?g=' + encodeURIComponent(g.name) + "&s=" + encodeURIComponent(s.name) + '">' + esc(s.name) +
            "<span>" + s.n + "</span></a></li>";
        }).join("") + "</ul></div>";
    }).join("");

    main.innerHTML =
      '<section class="hero">' +
        '<span class="eyebrow">New: AI &amp; LLM Security path</span>' +
        "<h1>Learn security, <span>step by step.</span></h1>" +
        "<p>Free, curated security tools, with guided paths that show you where to start.</p>" +
        '<form class="searchbar" role="search" id="home-search">' + ICON.search +
          '<input type="search" name="q" placeholder="Search tools, e.g. nmap, prompt injection" aria-label="Search resources">' +
        "</form>" +
        '<p class="hero-meta">' + RES.length + " resources · " + areaCount + " areas · free and open source</p>" +
      "</section>" +
      '<section class="section"><div class="section-head"><h2>Learning paths</h2><a href="#/paths">All paths →</a></div>' +
        '<div class="grid grid-paths">' + PATHS.map(pathCard).join("") + "</div></section>" +
      '<section class="section"><div class="section-head"><h2>Browse by area</h2><a href="#/browse">See all →</a></div>' +
        '<div class="grid grid-groups">' + groups + "</div></section>" +
      '<section class="cta"><p><b>Know a great tool that is missing?</b> This list is built by the community.</p>' +
        '<a class="btn btn-primary btn-sm" ' + ext(REPO + "/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22") + ">Contribute</a></section>";

    document.getElementById("home-search").addEventListener("submit", function (e) {
      e.preventDefault();
      var q = this.q.value.trim();
      location.hash = "#/browse" + (q ? "?q=" + encodeURIComponent(q) : "");
    });
  }

  function renderPaths() {
    main.innerHTML =
      '<section class="page-head"><h1>Learning paths</h1><p class="muted">Follow the steps in order. Your progress is saved in this browser.</p></section>' +
      '<div class="grid grid-paths">' + PATHS.map(pathCard).join("") + "</div>";
  }

  function resLink(id) {
    var r = BY_ID[id];
    if (!r) return "";
    return '<a class="res" ' + ext(r.url) + '><span class="txt"><b>' + esc(r.name) + '</b> <span class="host">' + esc(domain(r.url)) +
      "</span>" + (r.desc ? '<span class="desc">' + esc(r.desc) + "</span>" : "") + "</span>" + ICON.ext + "</a>";
  }

  function renderPath(id) {
    var p = PATHS.filter(function (x) { return x.id === id && !x.comingSoon; })[0];
    if (!p) return renderNotFound();
    var steps = allSteps(p), n = 0;

    var stages = p.stages.map(function (st, si) {
      return '<section class="stage"><h2><span class="tag">Stage ' + (si + 1) + "</span>" + esc(st.title) + '</h2><ol class="timeline">' +
        st.steps.map(function (s) {
          n++;
          return '<li class="step" data-step="' + s.id + '"><div class="step-num" data-n="' + n + '">' + n + "</div>" +
            '<div class="step-body"><div class="step-top"><div><h3>' + esc(s.title) + '</h3><p class="why">' + esc(s.why) + "</p></div>" +
            '<label class="check"><input type="checkbox" data-id="' + s.id + '"><span>Done</span></label></div>' +
            '<div class="task"><span class="pill pill-accent">' + esc(s.type) + " · " + esc(s.time) + "</span>" + esc(s.task) + "</div>" +
            '<div class="res-list">' + s.resources.map(resLink).join("") + "</div></div></li>";
        }).join("") + "</ol></section>";
    }).join("");

    main.innerHTML =
      '<div class="crumbs"><a href="#/paths">Learning paths</a> / ' + esc(p.title) + "</div>" +
      '<section class="path-hero"><div><h1>' + esc(p.title) + '</h1><p class="lead">' + esc(p.tagline) + "</p>" +
        '<p class="muted small">' + esc(p.level) + " · " + esc(p.duration) + " · " + steps.length + " steps · All free</p>" +
        '<p class="muted small"><b>You need:</b> ' + esc(p.prerequisites) + "</p></div>" +
        '<aside class="progress-card" aria-live="polite"><div class="progress-top"><b id="pnum"></b><button class="link-btn" id="preset" type="button">Reset</button></div>' +
        '<div class="progress"><div id="pbar"></div></div><p id="pnext"></p></aside>' +
      "</section>" + stages + '<div id="finish"></div>';

    function sync() {
      var done = getDone(p.id), count = 0, next = null;
      steps.forEach(function (s, i) {
        var on = done.indexOf(s.id) !== -1;
        if (on) count++; else if (!next) next = { s: s, n: i + 1 };
        var li = main.querySelector('[data-step="' + s.id + '"]');
        li.classList.toggle("done", on);
        li.querySelector("input").checked = on;
        var num = li.querySelector(".step-num");
        num.innerHTML = on ? ICON.check : num.dataset.n;
      });
      document.getElementById("pnum").textContent = count + " / " + steps.length + " done";
      document.getElementById("pbar").style.width = Math.round((count / steps.length) * 100) + "%";
      document.getElementById("pnext").innerHTML = next
        ? 'Next: <a href="#" data-jump="' + next.s.id + '">' + esc(next.s.title) + "</a>"
        : "All steps done 🎉";
      document.getElementById("finish").innerHTML = next ? "" :
        '<section class="cta"><p><b>🎉 Path complete!</b> Share what you learned or add a resource you found useful.</p>' +
        '<a class="btn btn-primary btn-sm" ' + ext(REPO + "/discussions") + ">Share</a></section>";
    }
    function onCheck(e) {
      var sid = e.target.dataset && e.target.dataset.id;
      if (!sid) return;
      var done = getDone(p.id).filter(function (x) { return x !== sid; });
      if (e.target.checked) done.push(sid);
      setDone(p.id, done);
      sync();
    }
    main.addEventListener("change", onCheck);
    cleanup = function () { main.removeEventListener("change", onCheck); };

    main.querySelector(".progress-card").addEventListener("click", function (e) {
      if (e.target.id === "preset" && confirm("Reset your progress on this path?")) { setDone(p.id, []); sync(); }
      var jump = e.target.dataset && e.target.dataset.jump;
      if (jump) {
        e.preventDefault();
        main.querySelector('[data-step="' + jump + '"]').scrollIntoView({ block: "center" });
      }
    });
    sync();
  }

  function renderBrowse(params) {
    var state = { q: params.get("q") || "", g: params.get("g") || "", s: params.get("s") || "" };

    main.innerHTML =
      '<section class="page-head"><h1>Browse</h1>' +
        '<div class="searchbar">' + ICON.search + '<input type="search" id="q" placeholder="Search by name, description or category" aria-label="Search resources"></div>' +
        '<div class="filters" id="groups" role="group" aria-label="Filter by area"></div>' +
        '<div class="subfilters" id="sections" role="group" aria-label="Filter by category"></div>' +
      '</section><p class="result-count" id="count" aria-live="polite"></p><div id="results"></div>';

    var qEl = document.getElementById("q");
    qEl.value = state.q;

    function updateUrl() {
      var sp = new URLSearchParams();
      ["q", "g", "s"].forEach(function (k) { if (state[k]) sp.set(k, state[k]); });
      history.replaceState(null, "", "#/browse" + (sp.toString() ? "?" + sp : ""));
    }
    function chips() {
      document.getElementById("groups").innerHTML = ['<button class="chip" type="button" data-g="" aria-pressed="' + !state.g + '">All</button>']
        .concat(GROUPS.map(function (g) {
          return '<button class="chip" type="button" data-g="' + esc(g.name) + '" aria-pressed="' + (state.g === g.name) + '">' + esc(g.short) + "</button>";
        })).join("");
      var secs = state.g ? sectionsOf(state.g) : [];
      document.getElementById("sections").innerHTML = secs.length > 1 ? secs.map(function (s) {
        return '<button class="chip" type="button" data-s="' + esc(s.name) + '" aria-pressed="' + (state.s === s.name) + '">' + esc(s.name) + "</button>";
      }).join("") : "";
    }
    function results() {
      var terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      var list = RES.filter(function (r) {
        if (state.g && r.group !== state.g) return false;
        if (state.s && r.section !== state.s) return false;
        var hay = (r.name + " " + r.desc + " " + r.section + " " + (r.sub || "")).toLowerCase();
        return terms.every(function (t) { return hay.indexOf(t) !== -1; });
      });
      document.getElementById("count").textContent = list.length + (list.length === 1 ? " resource" : " resources");
      var order = [], by = {};
      list.forEach(function (r) {
        if (!by[r.section]) { by[r.section] = []; order.push(r.section); }
        by[r.section].push(r);
      });
      document.getElementById("results").innerHTML = list.length ? order.map(function (sec) {
        return '<section class="res-group"><h2>' + esc(sec) + " <small>" + by[sec].length + '</small></h2><div class="grid grid-res">' +
          by[sec].map(function (r) {
            return '<a class="card" ' + ext(r.url) + '><div class="card-top"><b>' + highlight(r.name, terms) + "</b>" + ICON.ext + "</div>" +
              (r.desc ? "<p>" + highlight(r.desc, terms) + "</p>" : "") + '<span class="domain">' + esc(domain(r.url)) + "</span></a>";
          }).join("") + "</div></section>";
      }).join("") : '<div class="empty"><p>No resources match your search.</p><p><a ' + ext(REPO + "/issues/new/choose") + ">Suggest a resource →</a></p></div>";
    }

    main.querySelector(".page-head").addEventListener("click", function (e) {
      var b = e.target.closest("button.chip");
      if (!b) return;
      if (b.dataset.g !== undefined) { state.g = b.dataset.g; state.s = ""; }
      else { state.s = state.s === b.dataset.s ? "" : b.dataset.s; }
      chips(); results(); updateUrl();
    });
    qEl.addEventListener("input", function () { state.q = qEl.value.trim(); results(); updateUrl(); });
    chips(); results();
    if (state.q || !state.g) qEl.focus();
  }

  function renderNotFound() {
    main.innerHTML = '<div class="empty"><h1>Page not found</h1><p><a href="#/">Go home</a></p></div>';
  }

  // ---------- router ----------
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    var h = location.hash.replace(/^#/, "") || "/", qi = h.indexOf("?");
    var parts = (qi === -1 ? h : h.slice(0, qi)).split("/").filter(Boolean);
    var params = new URLSearchParams(qi === -1 ? "" : h.slice(qi + 1));
    var nav = parts[0] || "home";

    if (!parts.length) renderHome();
    else if (parts[0] === "paths" && parts[1]) renderPath(parts[1]);
    else if (parts[0] === "paths") renderPaths();
    else if (parts[0] === "browse") renderBrowse(params);
    else renderNotFound();

    document.querySelectorAll("[data-nav]").forEach(function (a) { a.classList.toggle("active", a.dataset.nav === nav); });
    var titles = { paths: "Learning paths", browse: "Browse" };
    document.title = (titles[nav] ? titles[nav] + " · " : "") + "Awesome Security Resources";
    window.scrollTo(0, 0);
  }

  document.getElementById("theme-toggle").addEventListener("click", function () {
    var t = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = t;
    localStorage.setItem("asr-theme", t);
  });
  window.addEventListener("hashchange", route);
  route();
})();
