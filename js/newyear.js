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

  // до 1 января "с наступающим", потом "с Новым годом"
  var now = new Date();
  var year = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  var before = now.getMonth() === 11;
  var TXT = {
    ru: {
      hi: before ? "С наступающим " + year + " годом!" : "С Новым " + year + " годом!",
      note: "Закажите сеты к праздничному столу заранее, приготовим к нужному времени."
    },
    kk: {
      hi: "Жаңа " + year + " жыл құтты болсын!",
      note: "Мерекелік дастарханға сеттерге алдын ала тапсырыс беріңіз, қажетті уақытқа дайындаймыз."
    }
  };

  // ---------- поздравление в первом экране ----------
  var hero = document.querySelector(".hero__text");
  var kicker = document.querySelector(".hero__kicker");
  var hi = document.createElement("p");
  hi.className = "ny-hi";
  hi.innerHTML = '<span class="ny-hi__star" aria-hidden="true"></span><span class="ny-hi__t"></span>';
  var note = document.createElement("p");
  note.className = "ny-note";
  if (hero && kicker) {
    hero.insertBefore(hi, kicker);
    var sub = document.querySelector(".hero__sub");
    if (sub && sub.parentNode === hero) hero.insertBefore(note, sub.nextSibling);
  }
  function setText() {
    var t = TXT[root.lang === "kk" ? "kk" : "ru"];
    hi.querySelector(".ny-hi__t").textContent = t.hi;
    note.textContent = t.note;
  }
  setText();
  // app.js меняет lang у <html> при переключении языка
  new MutationObserver(setText).observe(root, { attributes: true, attributeFilter: ["lang"] });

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
    var n = W < 720 ? 28 : 55;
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
      // голубовато-белый снег с тенью, чтобы был виден и на светлом фоне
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
