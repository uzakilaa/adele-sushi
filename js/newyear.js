/*
 * Новогоднее оформление. Включается в config.js (newYear: true)
 * или для показа по ссылке с ?ny=1. Без этого файл ничего не делает.
 */
(function () {
  "use strict";
  var on = (window.CONFIG && window.CONFIG.newYear) || /[?&]ny=1(&|$)/.test(location.search);
  if (!on) return;

  var root = document.documentElement;
  root.classList.add("ny");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Новый год по времени Казахстана (UTC+5)
  var now = new Date();
  var year = now.getUTCMonth() === 11 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
  var NY = Date.UTC(year, 0, 1, 0, 0, 0) - 5 * 3600 * 1000;

  var TXT = {
    ru: {
      before: "С наступающим " + year + " годом!", after: "С Новым " + year + " годом!",
      until: "До Нового года", units: ["дн", "ч", "мин", "сек"],
      note: "Закажите сеты к праздничному столу заранее, приготовим к нужному времени.",
      btn: "Выбрать сет к празднику"
    },
    kk: {
      before: "Жаңа " + year + " жыл құтты болсын!", after: "Жаңа " + year + " жыл құтты болсын!",
      until: "Жаңа жылға дейін", units: ["күн", "сағ", "мин", "сек"],
      note: "Мерекелік дастарханға сеттерге алдын ала тапсырыс беріңіз, қажетті уақытқа дайындаймыз.",
      btn: "Мерекеге сет таңдау"
    }
  };
  function L() { return TXT[root.lang === "kk" ? "kk" : "ru"]; }

  var hero = document.querySelector(".hero__text");
  var kicker = document.querySelector(".hero__kicker");
  var sub = document.querySelector(".hero__sub");

  // ---------- поздравление ----------
  var hi = document.createElement("p");
  hi.className = "ny-hi";
  hi.innerHTML = '<span class="ny-hi__star" aria-hidden="true"></span><span class="ny-hi__t"></span>';

  // ---------- карточка с отсчётом ----------
  var cd = document.createElement("div");
  cd.className = "ny-cd";
  cd.innerHTML =
    '<p class="ny-cd__t"></p>' +
    '<div class="ny-cd__nums" aria-live="off">' +
      '<span><b data-u="0">0</b><i></i></span><span><b data-u="1">0</b><i></i></span>' +
      '<span><b data-u="2">0</b><i></i></span><span><b data-u="3">0</b><i></i></span>' +
    "</div>" +
    '<p class="ny-cd__note"></p>' +
    '<a class="ny-cd__btn" href="#cat-sets"></a>';

  if (hero && kicker) {
    hero.insertBefore(hi, kicker);
    if (sub && sub.parentNode === hero) hero.insertBefore(cd, sub.nextSibling);
  }

  function setText() {
    var t = L();
    var left = NY - Date.now();
    hi.querySelector(".ny-hi__t").textContent = left > 0 ? t.before : t.after;
    cd.querySelector(".ny-cd__t").textContent = t.until;
    var is = cd.querySelectorAll(".ny-cd__nums i");
    for (var i = 0; i < is.length; i++) is[i].textContent = t.units[i];
    cd.querySelector(".ny-cd__note").textContent = t.note;
    cd.querySelector(".ny-cd__btn").textContent = t.btn;
  }
  function pad(n) { return n < 10 ? "0" + n : String(n); }
  function tickCd() {
    var left = NY - Date.now();
    if (left <= 0) { cd.classList.add("ny-cd--done"); setText(); return; }
    var s = Math.floor(left / 1000);
    var v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    for (var i = 0; i < 4; i++) {
      var b = cd.querySelector('[data-u="' + i + '"]');
      var txt = i === 0 ? String(v[i]) : pad(v[i]);
      if (b.textContent !== txt) {
        b.textContent = txt;
        if (!reduce) { b.classList.remove("flip"); void b.offsetWidth; b.classList.add("flip"); }
      }
    }
  }
  setText(); tickCd();
  setInterval(tickCd, 1000);
  // app.js меняет lang у <html> при переключении языка
  new MutationObserver(setText).observe(root, { attributes: true, attributeFilter: ["lang"] });

  // ---------- ёлочные шары в первом экране ----------
  var heroBox = document.querySelector(".hero");
  if (heroBox) {
    var balls = document.createElement("div");
    balls.className = "ny-balls";
    balls.setAttribute("aria-hidden", "true");
    // left %, длина нитки, размер, цвет, задержка
    var B = [
      [6, 46, 30, "#d8402c", "#7d170e", 0],
      [24, 92, 40, "#f2b134", "#9a5a08", -1.1],
      [46, 30, 26, "#2e8b57", "#0f4a2b", -0.4],
      [66, 70, 36, "#3f8fe0", "#14457f", -1.7],
      [86, 40, 28, "#d8402c", "#7d170e", -0.8]
    ];
    B.forEach(function (b, i) {
      var el = document.createElement("span");
      el.className = "ny-ball" + (i === 2 || i === 4 ? " ny-ball--m" : "");
      el.style.cssText = "--x:" + b[0] + "%;--len:" + b[1] + "px;--s:" + b[2] + "px;--c:" + b[3] + ";--c2:" + b[4] + ";animation-delay:" + b[5] + "s";
      el.addEventListener("pointerdown", function () {
        el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit");
      });
      balls.appendChild(el);
    });
    heroBox.appendChild(balls);
  }

  // ---------- гирлянда под шапкой ----------
  var header = document.querySelector(".header");
  if (header) {
    var g = document.createElement("div");
    g.className = "ny-garland";
    g.setAttribute("aria-hidden", "true");
    header.appendChild(g);
  }

  // ---------- шапка Деда Мороза на логотипах ----------
  document.querySelectorAll(".brand, .footer__brandrow").forEach(function (el) {
    var hat = document.createElement("span");
    hat.className = "ny-hat";
    hat.setAttribute("aria-hidden", "true");
    el.appendChild(hat);
  });

  // ---------- снежинки при добавлении в корзину ----------
  function burst(x, y) {
    if (reduce || !document.body.animate) return;
    var marks = ["❄", "❅", "✦", "❄", "✧", "❆"];
    for (var i = 0; i < 14; i++) {
      var s = document.createElement("span");
      s.className = "ny-spark";
      s.textContent = marks[i % marks.length];
      s.style.left = x + "px"; s.style.top = y + "px";
      s.style.color = i % 3 === 0 ? "#f2b134" : (i % 3 === 1 ? "#7fb0e0" : "#ffffff");
      s.style.fontSize = (10 + Math.random() * 12) + "px";
      document.body.appendChild(s);
      var ang = Math.random() * Math.PI * 2, dist = 40 + Math.random() * 70;
      var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 30;
      s.animate([
        { transform: "translate(-50%,-50%) scale(.4) rotate(0deg)", opacity: 1 },
        { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(1) rotate(" + (Math.random() * 360) + "deg)", opacity: 1, offset: 0.6 },
        { transform: "translate(calc(-50% + " + dx * 1.1 + "px), calc(-50% + " + (dy + 40) + "px)) scale(.8) rotate(" + (Math.random() * 360) + "deg)", opacity: 0 }
      ], { duration: 900 + Math.random() * 400, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = (function (n) { return function () { n.remove(); }; })(s);
    }
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest('.add-btn[data-act="inc"], .qty [data-act="inc"], #dishAdd');
    if (!btn) return;
    var r = btn.getBoundingClientRect();
    burst(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
  }, true);

  // ---------- снег ----------
  if (reduce) return;
  var c = document.createElement("canvas");
  c.className = "ny-snow";
  c.setAttribute("aria-hidden", "true");
  document.body.appendChild(c);
  var ctx = c.getContext("2d");
  var W = 0, H = 0, dpr = 1, flakes = [];

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = W < 720 ? 32 : 60;
    while (flakes.length < n) flakes.push(make(true));
    flakes.length = n;
  }
  function make(anyY) {
    return {
      x: Math.random() * W,
      y: anyY ? Math.random() * H : -10,
      r: 1.8 + Math.random() * 3,
      vy: 0.35 + Math.random() * 0.8,
      vx: -0.25 + Math.random() * 0.5,
      ph: Math.random() * 6.28,
      a: 0.7 + Math.random() * 0.3
    };
  }
  var last = 0, running = true;
  function tick(t) {
    if (!running) return;
    var dt = last ? Math.min((t - last) / 16.7, 3) : 1;
    last = t;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.ph += 0.02 * dt;
      f.y += f.vy * dt;
      f.x += (f.vx + Math.sin(f.ph) * 0.35) * dt;
      if (f.y > H + 10 || f.x < -10 || f.x > W + 10) { flakes[i] = make(false); continue; }
      // белый снег с голубоватой тенью, чтобы был виден и на светлом фоне
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.283);
      ctx.fillStyle = "rgba(255,255,255," + f.a + ")";
      ctx.shadowColor = "rgba(80,120,170,.75)";
      ctx.shadowBlur = 5;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  size();
  window.addEventListener("resize", size);
  document.addEventListener("visibilitychange", function () {
    running = !document.hidden;
    if (running) { last = 0; requestAnimationFrame(tick); }
  });
  requestAnimationFrame(tick);
})();
