/* Workshop big-screen monitor: live counters, path split, step progress, fastest finishers. */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls)  { e.className = cls; }
    if (text !== undefined) { e.textContent = text; }
    return e;
  }

  function showErr(msg) {
    var e = $("err");
    e.textContent = msg || "";
    e.classList.toggle("hidden", !msg);
  }

  function fmtDuration(seconds) {
    if (!seconds && seconds !== 0) { return "—"; }
    var m = Math.floor(seconds / 60);
    var s = seconds % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  /* ── counters ─────────────────────────────────────────────────── */
  function renderCounters(d) {
    $("c-quiz").textContent  = d.quiz_done  || 0;
    $("c-start").textContent = d.started    || 0;
    $("c-done").textContent  = d.finished   || 0;
    $("c-path-a").textContent = d.path_a    || 0;
    $("c-path-b").textContent = d.path_b    || 0;
    $("c-stalled").textContent = d.stalled  || 0;
  }

  /* ── step progress bar ────────────────────────────────────────── */
  function renderSteps(steps) {
    var wrap = $("steps-wrap");
    wrap.textContent = "";
    if (!steps || !Object.keys(steps).length) {
      wrap.appendChild(el("p", "muted", "No step progress yet."));
      return;
    }
    // Sort steps numerically: s1, s2 … s20
    var keys = Object.keys(steps).sort(function (a, b) {
      return parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10);
    });
    var maxVal = Math.max.apply(null, keys.map(function (k) { return steps[k]; }));
    var tbl = el("table", "lb");
    var thead = document.createElement("thead");
    var hr = document.createElement("tr");
    [["Step", ""], ["Reached", "num"], ["", "bar-col"]].forEach(function (h) {
      var th = el("th", h[1], h[0]); thead.appendChild(th);
    });
    thead.appendChild(hr); tbl.appendChild(thead);
    var tb = document.createElement("tbody");
    keys.forEach(function (k) {
      var count = steps[k];
      var pct   = maxVal ? Math.round(100 * count / maxVal) : 0;
      var tr = document.createElement("tr");
      tr.appendChild(el("td", "", k));
      tr.appendChild(el("td", "num", count));
      var barTd = document.createElement("td");
      barTd.className = "bar-col";
      var track = el("div", "step-track");
      var fill  = el("div", "step-fill");
      fill.style.width = pct + "%";
      track.appendChild(fill);
      barTd.appendChild(track);
      tr.appendChild(barTd);
      tb.appendChild(tr);
    });
    tbl.appendChild(tb);
    wrap.appendChild(tbl);
  }

  /* ── fastest finishers leaderboard ───────────────────────────── */
  function renderLeaders(leaders) {
    var wrap = $("leaders-wrap");
    wrap.textContent = "";
    if (!leaders || !leaders.length) {
      wrap.appendChild(el("p", "muted", "Waiting for the first finisher…"));
      return;
    }
    var tbl = el("table", "lb");
    var thead = document.createElement("thead");
    var hr = document.createElement("tr");
    [["#", ""], ["Name", ""], ["Path", ""], ["Time", "num"]].forEach(function (h) {
      hr.appendChild(el("th", h[1], h[0]));
    });
    thead.appendChild(hr); tbl.appendChild(thead);
    var tb = document.createElement("tbody");
    leaders.forEach(function (r, i) {
      var tr = document.createElement("tr");
      tr.appendChild(el("td", "", String(i + 1)));
      tr.appendChild(el("td", "", r.name));
      tr.appendChild(el("td", "", "Path " + (r.path || "?")));
      tr.appendChild(el("td", "num", fmtDuration(r.seconds)));
      tb.appendChild(tr);
    });
    tbl.appendChild(tb);
    wrap.appendChild(tbl);
  }

  /* ── active participants ──────────────────────────────────────── */
  function renderActive(active) {
    var wrap = $("active-wrap");
    wrap.textContent = "";
    if (!active || !active.length) {
      wrap.appendChild(el("p", "muted", "No participants in progress yet."));
      return;
    }
    var tbl = el("table", "lb");
    var thead = document.createElement("thead");
    var hr = document.createElement("tr");
    [["Name", ""], ["Path", ""], ["Steps done", "num"]].forEach(function (h) {
      hr.appendChild(el("th", h[1], h[0]));
    });
    thead.appendChild(hr); tbl.appendChild(thead);
    var tb = document.createElement("tbody");
    active.forEach(function (r) {
      var tr = document.createElement("tr");
      tr.appendChild(el("td", "", r.name));
      tr.appendChild(el("td", "", "Path " + (r.path || "?")));
      tr.appendChild(el("td", "num", r.steps_done || 0));
      tb.appendChild(tr);
    });
    tbl.appendChild(tb);
    wrap.appendChild(tbl);
  }

  /* ── main poll ────────────────────────────────────────────────── */
  function refresh() {
    window.QuizApi.workshopStats().then(function (d) {
      showErr("");
      renderCounters(d);
      renderSteps(d.steps);
      renderLeaders(d.leaders);
      renderActive(d.active);
    }).catch(function (e) { showErr(e.message); });
  }

  if (!window.QuizApi.isConfigured()) {
    showErr("Not configured yet — see README, step 4.");
  } else {
    refresh();
    setInterval(refresh, 5000);
  }
})();
