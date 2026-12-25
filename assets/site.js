/* Sonu Upendra Bhat – site behaviour.
   You don't need to edit this file to add write-ups. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Hero: typed prompt, then the headline ---------- */
  var hero = document.querySelector(".hero");
  if (hero) {
    var steps = hero.querySelectorAll("[data-step]");
    var prompt = hero.querySelector(".prompt-text");
    var showAll = function () { steps.forEach(function (el) { el.classList.add("on"); }); };

    if (reduce || !prompt) {
      if (prompt) prompt.textContent = prompt.dataset.text;
      showAll();
    } else {
      hero.classList.add("play");
      var text = prompt.dataset.text, i = 0;
      prompt.textContent = "";
      steps[0] && steps[0].classList.add("on");
      var type = function () {
        prompt.textContent = text.slice(0, ++i);
        if (i < text.length) { setTimeout(type, 55 + Math.random() * 60); }
        else {
          var n = 1;
          var next = function () {
            if (n >= steps.length) return;
            steps[n++].classList.add("on");
            setTimeout(next, 260);
          };
          setTimeout(next, 280);
        }
      };
      setTimeout(type, 450);
    }

    /* Background: a slow network of nodes, a few of them "verified" in mint */
    var canvas = hero.querySelector("canvas");
    if (canvas && !reduce && canvas.getContext) {
      var ctx = canvas.getContext("2d"), nodes = [], w = 0, h = 0, running = true, mouse = null;
      var resize = function () {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth; h = canvas.clientHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var count = Math.round(Math.min(60, (w * h) / 16000));
        nodes = [];
        for (var k = 0; k < count; k++) {
          nodes.push({
            x: Math.random() * w, y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
            mint: Math.random() < 0.12
          });
        }
      };
      var draw = function () {
        if (!running) return;
        ctx.clearRect(0, 0, w, h);
        var link = 130;
        for (var a = 0; a < nodes.length; a++) {
          var p = nodes[a];
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          for (var b = a + 1; b < nodes.length; b++) {
            var q = nodes[b], dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy);
            if (d < link) {
              ctx.strokeStyle = "rgba(190,183,223," + (0.16 * (1 - d / link)) + ")";
              ctx.lineWidth = 1;
              ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
            }
          }
          if (mouse) {
            var mx = p.x - mouse.x, my = p.y - mouse.y, md = Math.sqrt(mx * mx + my * my);
            if (md < 170) {
              ctx.strokeStyle = "rgba(212,242,210," + (0.35 * (1 - md / 170)) + ")";
              ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
            }
          }
          ctx.fillStyle = p.mint ? "rgba(212,242,210,0.85)" : "rgba(190,183,223,0.55)";
          ctx.beginPath(); ctx.arc(p.x, p.y, p.mint ? 2.4 : 1.7, 0, Math.PI * 2); ctx.fill();
        }
        requestAnimationFrame(draw);
      };
      resize();
      window.addEventListener("resize", resize);
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
      });
      hero.addEventListener("pointerleave", function () { mouse = null; });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          var vis = entries[0].isIntersecting;
          if (vis && !running) { running = true; requestAnimationFrame(draw); }
          running = vis;
        }).observe(hero);
      }
      requestAnimationFrame(draw);
    }
  }

  /* ---------- Project records: reveal, then "verify" the result ---------- */
  var glyphs = "01<>/#%&*=+[]";
  var scramble = function (el) {
    var final = el.dataset.final || el.textContent;
    el.dataset.final = final;
    if (reduce) { el.textContent = final; return; }
    var frames = 26, f = 0;
    el.classList.add("scrambling");
    var tick = function () {
      f++;
      var settled = Math.floor((f / frames) * final.length), out = "";
      for (var i = 0; i < final.length; i++) {
        var c = final[i];
        out += (i < settled || c === " ") ? c : glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      el.textContent = out;
      if (f === Math.floor(frames * 0.35)) el.classList.remove("scrambling");
      if (f < frames) requestAnimationFrame(tick); else el.textContent = final;
    };
    requestAnimationFrame(tick);
  };

  var records = document.querySelectorAll("[data-reveal]");
  if (records.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      records.forEach(function (r) { r.classList.add("in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var r = en.target;
          r.classList.add("in");
          var res = r.querySelector("dd.result");
          if (res) setTimeout(function () { scramble(res); }, 350);
          io.unobserve(r);
        });
      }, { threshold: 0.25 });
      records.forEach(function (r) { io.observe(r); });
    }
  }

  /* ---------- Experience timeline: trace grows as you scroll ---------- */
  var tl = document.querySelector(".timeline");
  if (tl && !reduce) {
    var trace = tl.querySelector(".trace");
    var update = function () {
      var r = tl.getBoundingClientRect(), vh = window.innerHeight;
      var p = (vh * 0.75 - r.top) / r.height;
      trace.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ---------- Reading progress on write-up pages ---------- */
  var bar = document.querySelector(".progress");
  var article = document.querySelector(".article");
  if (bar && article) {
    var prog = function () {
      var r = article.getBoundingClientRect(), vh = window.innerHeight;
      var p = (vh - r.top) / (r.height + vh * 0.2);
      bar.style.transform = "scaleX(" + Math.max(0, Math.min(1, p)).toFixed(3) + ")";
    };
    prog();
    window.addEventListener("scroll", prog, { passive: true });
  }

  /* ---------- Copy buttons on terminal blocks ---------- */
  document.querySelectorAll(".terminal").forEach(function (t) {
    var btn = t.querySelector(".copy-btn"), pre = t.querySelector("pre");
    if (!btn || !pre) return;
    btn.addEventListener("click", function () {
      var lines = pre.querySelectorAll(".cmd");
      var text = lines.length ? Array.prototype.map.call(lines, function (l) { return l.textContent; }).join("\n") : pre.textContent;
      var done = function () { btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy"; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { btn.textContent = "Select and copy"; });
      else btn.textContent = "Select and copy";
    });
  });

  /* ---------- Notes page: search and tag filter (built from data-tags) ---------- */
  var list = document.querySelector(".note-list");
  var filterBox = document.querySelector(".tag-filter");
  var search = document.querySelector(".search");
  if (list) {
    var notes = Array.prototype.slice.call(list.querySelectorAll(":scope > li"));
    var empty = document.querySelector(".no-results");
    if (!notes.length) {
      var tools = document.querySelector(".note-tools");
      var none = document.querySelector(".notes-empty");
      if (tools) tools.hidden = true;
      if (none) none.hidden = false;
      return;
    }
    var noneMsg = document.querySelector(".notes-empty");
    if (noneMsg) noneMsg.hidden = true;
    var active = null;
    var tagSet = {};
    notes.forEach(function (n) {
      (n.dataset.tags || "").split(/\s+/).filter(Boolean).forEach(function (t) { tagSet[t] = true; });
    });
    var apply = function () {
      var q = search ? search.value.trim().toLowerCase() : "";
      var shown = 0;
      notes.forEach(function (n) {
        var tags = (n.dataset.tags || "").split(/\s+/);
        var ok = (!active || tags.indexOf(active) > -1) && (!q || n.textContent.toLowerCase().indexOf(q) > -1);
        n.hidden = !ok; if (ok) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    };
    if (filterBox) {
      var mk = function (label, value) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "tag-btn"; b.textContent = label;
        b.setAttribute("aria-pressed", value === null ? "true" : "false");
        b.addEventListener("click", function () {
          active = value;
          filterBox.querySelectorAll(".tag-btn").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          apply();
        });
        filterBox.appendChild(b);
      };
      mk("All", null);
      Object.keys(tagSet).sort().forEach(function (t) { mk(t, t); });
    }
    if (search) search.addEventListener("input", apply);
    apply();
  }
})();
