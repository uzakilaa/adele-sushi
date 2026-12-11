/*
 * Новогоднее оформление. В config.js: newYear: "auto" = само включается с 1 декабря
 * по 15 января (время Казахстана), true = всегда, false = никогда.
 * Посмотреть вне сезона: ссылка с ?ny=1.
 */
(function () {
  "use strict";
  // дата по Казахстану (UTC+5); для проверки можно подставить ?nydate=2027-01-16
  var test = (location.search.match(/[?&]nydate=(\d{4})-(\d{2})-(\d{2})/) || []);
  var kz = test.length ? new Date(Date.UTC(+test[1], +test[2] - 1, +test[3], 12)) : new Date(Date.now() + 5 * 3600 * 1000);
  var month = kz.getUTCMonth(), day = kz.getUTCDate();
  var season = month === 11 || (month === 0 && day <= 15);
  var cfg = window.CONFIG && window.CONFIG.newYear;
  var on = cfg === true || (cfg === "auto" && season) || /[?&]ny=1(&|$)/.test(location.search);
  if (!on) return;

  var root = document.documentElement;
  root.classList.add("ny");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Новый год по времени Казахстана (UTC+5)
  var year = month === 11 ? kz.getUTCFullYear() + 1 : kz.getUTCFullYear();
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

  // ---------- детали: ёлочка, сосульки, снег на логотипе, снеговик ----------
  function deco(cls, parent) {
    var el = document.createElement("span");
    el.className = cls; el.setAttribute("aria-hidden", "true");
    parent.appendChild(el); return el;
  }
  deco("ny-tree", cd);
  var hl = document.querySelector(".hero__logo");
  var wrap = null;
  if (hl) {
    wrap = document.createElement("span");
    wrap.className = "ny-logo";
    hl.parentNode.insertBefore(wrap, hl);
    wrap.appendChild(hl);
  }

  // ---------- живой сугроб и ледяные сосульки (рисуются под точную ширину) ----------
  // одинаковая "случайность" при каждой перерисовке, чтобы форма не прыгала
  function rng(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  var uid = 0;

  // сугроб: неровная шапка, свисает по углам, объём за счёт градиента, мерцающие искры
  function pileSVG(w, r, seed, depth) {
    var R = rng(seed), id = "p" + (++uid);
    var base = 22, h = 22 + depth;                // base = линия верхнего края элемента
    var pts = [], n = Math.max(6, Math.round(w / 38));
    for (var i = 0; i <= n; i++) {
      var x = i / n * w;
      var mid = 1 - Math.abs(i / n - 0.5) * 2;    // посередине сугроб выше
      pts.push([x, base - 4 - mid * 11 - R() * 6]);
    }
    // верхний контур плавной кривой
    var d = "M" + (-2) + " " + (base + r * 0.55) + " C -3 " + (base - 2) + " 2 " + pts[0][1] + " " + pts[0][0] + " " + pts[0][1];
    for (var k = 1; k < pts.length; k++) {
      var p0 = pts[k - 1], p1 = pts[k], cx = (p0[0] + p1[0]) / 2;
      d += " Q " + p0[0] + " " + (p0[1] - 2 - R() * 3) + " " + cx + " " + ((p0[1] + p1[1]) / 2) + " T " + p1[0] + " " + p1[1];
    }
    // правый край свисает по скруглению угла, низ слегка неровный (наплывы)
    d += " C " + (w + 2) + " " + (base - 2) + " " + (w + 3) + " " + base + " " + (w + 2) + " " + (base + r * 0.55);
    d += " Q " + (w - r * 0.3) + " " + (base + 2) + " " + (w - r) + " " + (base + 1.5);
    var m = Math.max(3, Math.round(w / 60));
    for (var j = m - 1; j >= 1; j--) {
      var xx = r + (w - 2 * r) * j / m;
      d += " Q " + (xx + 9) + " " + (base + 4 + R() * 6) + " " + xx + " " + (base + 1.5);
    }
    d += " Q " + (r * 0.3) + " " + (base + 2) + " -2 " + (base + r * 0.55) + " Z";
    var sparks = "";
    for (var s = 0; s < Math.round(w / 45); s++) {
      var sx = 8 + R() * (w - 16), sy = base - 2 - R() * 6, du = (1.6 + R() * 2.4).toFixed(2), be = (R() * 3).toFixed(2);
      sparks += '<circle cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="1.1" fill="#fff">' +
        '<animate attributeName="opacity" values="0;1;0" dur="' + du + 's" begin="' + be + 's" repeatCount="indefinite"/>' +
        '<animate attributeName="r" values=".4;1.6;.4" dur="' + du + 's" begin="' + be + 's" repeatCount="indefinite"/></circle>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + (h + r * 0.6) + '" viewBox="0 0 ' + w + " " + (h + r * 0.6) + '" overflow="visible">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f6faff"/><stop offset="1" stop-color="#d6e6f6"/></linearGradient>' +
      '<filter id="' + id + 's" x="-5%" y="-30%" width="110%" height="180%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.3" flood-color="#4f7fb3" flood-opacity=".35"/></filter></defs>' +
      '<path d="' + d + '" fill="url(#' + id + ')" filter="url(#' + id + 's)"/>' +
      sparks + "</svg>";
  }

  // сосульки: разной длины и толщины, полупрозрачный лёд с бликом, иногда падает капля
  function icicleSVG(w, seed) {
    var R = rng(seed), id = "i" + (++uid);
    var out = "", drops = "", x = 6 + R() * 8, maxL = 0;
    while (x < w - 6) {
      var bw = 4 + R() * 6, L = 6 + R() * R() * 30;
      if (R() < 0.18) L = 4 + R() * 4;            // местами совсем короткие наплывы
      maxL = Math.max(maxL, L);
      var x0 = x - bw / 2, x1 = x + bw / 2, tip = x + (R() - 0.5) * 1.5;
      out += '<path d="M' + x0.toFixed(1) + ' 0 C ' + (x0 + bw * 0.15).toFixed(1) + " " + (L * 0.45).toFixed(1) + " " + (tip - 0.8).toFixed(1) + " " + (L * 0.8).toFixed(1) + " " + tip.toFixed(1) + " " + L.toFixed(1) +
        " C " + (tip + 0.8).toFixed(1) + " " + (L * 0.8).toFixed(1) + " " + (x1 - bw * 0.15).toFixed(1) + " " + (L * 0.45).toFixed(1) + " " + x1.toFixed(1) + ' 0 Z" fill="url(#' + id + ')" stroke="#9cc0e2" stroke-width=".5" stroke-opacity=".7"/>' +
        '<path d="M' + (x0 + bw * 0.3).toFixed(1) + " 1 Q " + (x0 + bw * 0.35).toFixed(1) + " " + (L * 0.45).toFixed(1) + " " + (tip - 0.3).toFixed(1) + " " + (L * 0.8).toFixed(1) + '" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".85"/>';
      if (L > 16 && R() < 0.5) {
        var du = (3 + R() * 4).toFixed(2), be = (R() * 5).toFixed(2);
        drops += '<ellipse cx="' + tip.toFixed(1) + '" cy="' + L.toFixed(1) + '" rx="1.3" ry="1.7" fill="#cfe4f8" stroke="#8fb6de" stroke-width=".4" opacity="0">' +
          '<animate attributeName="cy" values="' + L.toFixed(1) + ";" + L.toFixed(1) + ";" + (L + 40).toFixed(1) + '" keyTimes="0;.7;1" dur="' + du + 's" begin="' + be + 's" repeatCount="indefinite"/>' +
          '<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.5;.9;1" dur="' + du + 's" begin="' + be + 's" repeatCount="indefinite"/></ellipse>';
      }
      x += bw + 3 + R() * 12;
    }
    // снежная полоска у основания сосулек
    var lip = "M0 0";
    for (var q = 0; q <= w; q += 14) lip += " Q " + (q + 7) + " " + (2.5 + R() * 2.5) + " " + Math.min(q + 14, w) + " 0";
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + Math.ceil(maxL + 44) + '" overflow="visible">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".45" stop-color="#e3f0fc" stop-opacity=".8"/>' +
      '<stop offset="1" stop-color="#a9cdee" stop-opacity=".45"/></linearGradient></defs>' +
      out + drops + '<path d="' + lip + ' Z" fill="#fff"/></svg>';
  }

  var frosted = [];
  function frost(el, opt) {
    var top = document.createElement("span"); top.className = "ny-pile"; top.setAttribute("aria-hidden", "true");
    var bot = document.createElement("span"); bot.className = "ny-ice"; bot.setAttribute("aria-hidden", "true");
    el.appendChild(top); el.appendChild(bot);
    frosted.push({ el: el, top: top, bot: bot, r: opt.r, depth: opt.depth, seed: opt.seed, inset: opt.inset });
  }
  function drawFrost() {
    frosted.forEach(function (f) {
      var w = Math.round(f.el.getBoundingClientRect().width);
      if (!w || w === f.w) return;
      f.w = w;
      f.top.innerHTML = pileSVG(w, f.r, f.seed, f.depth);
      f.bot.innerHTML = icicleSVG(Math.max(40, w - f.inset * 2), f.seed + 7);
      f.bot.style.left = f.inset + "px";
    });
  }
  frost(cd, { r: 18, depth: 6, seed: 11, inset: 16 });
  if (wrap) frost(wrap, { r: 28, depth: 8, seed: 23, inset: 22 });
  drawFrost();
  var ft;
  window.addEventListener("resize", function () { clearTimeout(ft); ft = setTimeout(drawFrost, 150); });
  var fc = document.querySelector(".footer > .container");
  if (fc) deco("ny-snowman", fc);
  // ёлочка во вкладке браузера
  if (document.title.indexOf("🎄") !== 0) document.title = "🎄 " + document.title;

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

  // Заготовки снежинок рисуем один раз, потом только копируем (быстро и на слабых телефонах)
  var SPR = 64; // размер заготовки, px
  function sprite(draw) {
    var s = document.createElement("canvas");
    s.width = s.height = SPR;
    var g = s.getContext("2d");
    g.translate(SPR / 2, SPR / 2);
    draw(g);
    return s;
  }
  // кристалл с 6 лучами и веточками; голубая обводка, чтобы был виден на светлом фоне
  function crystal(variant) {
    return sprite(function (g) {
      var R = SPR * 0.42;
      function arms(color, width) {
        g.strokeStyle = color; g.lineWidth = width; g.lineCap = "round";
        for (var k = 0; k < 6; k++) {
          g.save(); g.rotate(k * Math.PI / 3);
          g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R);
          var b1 = variant ? 0.45 : 0.55, b2 = variant ? 0.72 : 0.8, l1 = variant ? 0.3 : 0.24, l2 = variant ? 0.18 : 0.15;
          g.moveTo(0, -R * b1); g.lineTo(-R * l1, -R * (b1 + l1 * 0.9));
          g.moveTo(0, -R * b1); g.lineTo(R * l1, -R * (b1 + l1 * 0.9));
          g.moveTo(0, -R * b2); g.lineTo(-R * l2, -R * (b2 + l2 * 0.9));
          g.moveTo(0, -R * b2); g.lineTo(R * l2, -R * (b2 + l2 * 0.9));
          g.stroke(); g.restore();
        }
      }
      arms("rgba(60,100,155,.7)", SPR * 0.1); // тень-обводка
      arms("#ffffff", SPR * 0.05);              // сам кристалл
      g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, SPR * 0.05, 0, 6.283); g.fill();
    });
  }
  // мягкий пушистый снег без резкого края
  var puff = sprite(function (g) {
    var gr = g.createRadialGradient(0, 0, 0, 0, 0, SPR / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.32, "rgba(255,255,255,.98)");
    gr.addColorStop(0.55, "rgba(170,198,230,.75)");
    gr.addColorStop(0.8, "rgba(120,160,205,.25)");
    gr.addColorStop(1, "rgba(120,160,205,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, SPR / 2, 0, 6.283); g.fill();
  });
  var CR = [crystal(0), crystal(1)];

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = W < 720 ? 32 : 58;
    while (flakes.length < n) flakes.push(make(true));
    flakes.length = n;
  }
  // z: 0 далеко (мелкий, бледный, медленный) ... 1 близко (крупный, быстрый)
  function make(anyY) {
    var z = Math.random();
    var isCrystal = z > 0.82;
    var size = isCrystal ? 8 + z * 9 : 4 + z * 6;
    return {
      x: Math.random() * W,
      y: anyY ? Math.random() * H : -size,
      z: z, s: size, cr: isCrystal ? CR[Math.random() < 0.5 ? 0 : 1] : null,
      vy: 0.25 + z * 1.1 + Math.random() * 0.2,
      sway: 0.2 + Math.random() * 0.5,
      ph: Math.random() * 6.28,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.02,
      a: 0.5 + z * 0.4
    };
  }
  var last = 0, running = true, wind = 0, time = 0;
  function tick(t) {
    if (!running) return;
    var dt = last ? Math.min((t - last) / 16.7, 3) : 1;
    last = t; time += dt;
    // ветер: медленные порывы то влево, то вправо
    wind = Math.sin(time * 0.004) * 0.6 + Math.sin(time * 0.0113) * 0.35;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.ph += 0.018 * dt;
      f.y += f.vy * dt;
      f.x += (Math.sin(f.ph) * f.sway + wind * (0.4 + f.z)) * dt;
      f.rot += f.vr * dt;
      if (f.y > H + f.s) { flakes[i] = make(false); continue; }
      if (f.x < -f.s) f.x = W + f.s; else if (f.x > W + f.s) f.x = -f.s;
      ctx.globalAlpha = f.a;
      if (f.cr) {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
        ctx.drawImage(f.cr, -f.s / 2, -f.s / 2, f.s, f.s);
        ctx.restore();
      } else {
        ctx.drawImage(puff, f.x - f.s / 2, f.y - f.s / 2, f.s, f.s);
      }
    }
    ctx.globalAlpha = 1;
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
