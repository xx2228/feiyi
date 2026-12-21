
/* ==========================================================================
   薪火非遗馆 · 全站交互脚本（原生 JS，无外部框架）
   模块：路由幕帘转场 / 视差 / 磁吸按钮 / 聚光灯卡片 / 无缝跑马灯 /
        横向钉住画廊 / 共享元素接续 / 灯箱 / 检索 / 手风琴 / 表单校验
   ========================================================================== */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 非遗数据（检索用） ---------- */
  var HERITAGE_DATA = [
    { name: "剪纸", cat: "传统美术", region: "河北蔚县等多地", kw: "刻纸 窗花 Ⅶ-16 工艺", url: "#/craft#papercut" },
    { name: "苏绣", cat: "传统美术", region: "江苏苏州", kw: "刺绣 姚建萍 四大名绣 Ⅶ-18 工艺", url: "#/craft#suzhou" },
    { name: "蜀绣", cat: "传统美术", region: "四川成都", kw: "川绣 郝淑萍 孟德芝 芙蓉鲤鱼 Ⅶ-21 工艺", url: "#/craft#shuxiu" },
    { name: "东阳木雕", cat: "传统美术", region: "浙江东阳", kw: "木雕 浮雕 雕花之乡 Ⅶ-43 工艺", url: "#/craft#woodcarving" },
    { name: "漆器髹饰技艺", cat: "传统技艺", region: "山西平遥 / 江苏扬州 / 福建福州", kw: "推光漆器 螺钿 脱胎 描金 Ⅷ-51 Ⅷ-52 Ⅷ-54", url: "#/craft#lacquer" },
    { name: "竹编", cat: "传统技艺", region: "浙江嵊州 / 四川青神等", kw: "篾丝 编织 瓷胎竹编 工艺", url: "#/craft#bamboo" },
    { name: "龙泉青瓷烧制技艺", cat: "传统技艺", region: "浙江龙泉", kw: "青瓷 粉青 梅子青 开片 Ⅷ-9 联合国", url: "#/craft#celadon" },
    { name: "中医针灸", cat: "传统医药", region: "全国", kw: "针灸 经络 穴位 银针 联合国 医药", url: "#/craft#medicine" },
    { name: "傩戏", cat: "传统戏剧", region: "河北武安 / 安徽池州 / 贵州德江等", kw: "傩堂戏 傩面具 驱傩 Ⅳ-89 活化石", url: "#/folk#nuo" },
    { name: "皮影戏", cat: "传统戏剧", region: "河北唐山 / 陕西渭南等多地", kw: "影子戏 灯影戏 影人 Ⅳ-91 联合国", url: "#/folk#shadow" },
    { name: "戏曲脸谱", cat: "传统戏剧", region: "京剧等戏曲造型艺术", kw: "脸谱 油彩 红忠黑直 京剧 Ⅳ-28", url: "#/folk#facemask" },
    { name: "木偶戏", cat: "传统戏剧", region: "福建泉州 / 漳州等", kw: "提线木偶 布袋木偶 杖头木偶 Ⅳ-92", url: "#/folk#puppet" },
    { name: "传统舞龙", cat: "传统舞蹈", region: "重庆铜梁 / 广东湛江等", kw: "龙舞 布龙 板凳龙 Ⅲ-4 节庆", url: "#/folk#dragon" },
    { name: "苗族古歌", cat: "民间文学", region: "贵州苗族聚居区", kw: "史诗 口传 歌师 苗绣 苗银", url: "#/folk#literature" },
    { name: "古琴艺术", cat: "传统音乐", region: "全国", kw: "七弦琴 高山流水 雅乐 联合国", url: "#/folk#music" },
    { name: "陕北秧歌", cat: "传统舞蹈", region: "陕西北部（延安、榆林）", kw: "秧歌 彩绸 社火", url: "#/folk#dance" },
    { name: "昆曲", cat: "传统戏剧", region: "江苏昆山", kw: "百戏之祖 水磨腔 牡丹亭 Ⅳ-1 联合国", url: "#/folk#opera" },
    { name: "苏州评弹", cat: "曲艺", region: "江苏苏州", kw: "评话 弹词 三弦 琵琶 吴侬软语", url: "#/folk#quyi" },
    { name: "太极拳", cat: "传统体育游艺与杂技", region: "河南陈家沟等", kw: "太极 武术 养生 阴阳 联合国", url: "#/folk#sports" },
    { name: "端午龙舟", cat: "民俗", region: "全国", kw: "端午节 龙舟竞渡 粽子 艾草 联合国", url: "#/folk#custom" }
  ];

  var ROUTE_VIEW = { home: "view-home", craft: "view-craft", folk: "view-folk", catalog: "view-catalog", encyclopedia: "view-encyclopedia", news: "view-news" };
  var navLinks = document.getElementById("navLinks");
  var lastAnchor = null;

  /* ---------- 解析 hash：#/craft#papercut ---------- */
  function parseHash(hash) {
    hash = hash || location.hash || "#/";
    var parts = hash.replace(/^#/, "").split("#");
    var route = parts[0] === "/" ? "home" : parts[0].replace(/^\//, "");
    var anchor = parts[1] || null;
    return { route: ROUTE_VIEW[route] ? route : "home", anchor: anchor };
  }

  /* ---------- 路由切换：幕帘转场 + 共享元素接续 ---------- */
  function activateView(route, anchor) {
    Object.keys(ROUTE_VIEW).forEach(function (r) {
      document.getElementById(ROUTE_VIEW[r]).classList.toggle("active", r === route);
    });
    // 导航高亮
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-route") === route);
    });
    window.scrollTo({ top: 0, behavior: "auto" });
    setTimeout(syncReveals, reduceMotion ? 0 : 120);
    if (anchor) {
      setTimeout(function () {
        var el = document.getElementById(anchor);
        if (el) el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }, reduceMotion ? 0 : 120);
    }
  }

  function routeFromHash() {
    var h = parseHash(location.hash);
    activateView(h.route, h.anchor);
  }

  /* 共享元素：切换前先存来源矩形，幕帘后等视图滚动/渐显稳定再向目标条目做 FLIP 接续 */
  var sharedClone = null;
  function spawnSharedElement(fromImg, fromRect, targetSelector) {
    if (reduceMotion || !fromImg || !fromRect) return;
    var target = targetSelector ? document.querySelector(targetSelector) : null;
    if (target) {
      var revealHost = target.closest(".reveal");
      if (revealHost) revealHost.classList.add("in"); // 目标条目先就位，避免按未布局节点算矩形
    }
    sharedClone = document.createElement("img");
    sharedClone.src = fromImg.src;
    sharedClone.alt = fromImg.alt;
    sharedClone.style.cssText = "position:fixed;z-index:1150;object-fit:cover;border-radius:14px;pointer-events:none;";
    sharedClone.style.left = fromRect.left + "px";
    sharedClone.style.top = fromRect.top + "px";
    sharedClone.style.width = fromRect.width + "px";
    sharedClone.style.height = fromRect.height + "px";
    document.body.appendChild(sharedClone);
    if (target) {
      // 等新视图激活后，先把目标条目即时滚动到位，再读准确矩形，避免读到折叠下方/偏移的位置
      setTimeout(function () {
        target.scrollIntoView({ block: "start", behavior: "auto" });
        var toRect = target.getBoundingClientRect();
        sharedClone.style.transition = "all .6s cubic-bezier(.22,1,.36,1)";
        sharedClone.style.left = toRect.left + "px";
        sharedClone.style.top = toRect.top + "px";
        sharedClone.style.width = toRect.width + "px";
        sharedClone.style.height = toRect.height + "px";
        setTimeout(function () { if (sharedClone) { sharedClone.style.opacity = "0"; } }, 520);
        setTimeout(function () { removeShared(); }, 720);
      }, 220);
    }
  }
  function removeShared() { if (sharedClone) { sharedClone.remove(); sharedClone = null; } }

  /* 幕帘转场：双面板先合幕遮罩，切换视图后再启幕散开 */
  var curtain = document.getElementById("curtain");
  var curtainBusy = false;
  function playCurtain(afterSwap) {
    if (reduceMotion || !curtain) { afterSwap && afterSwap(); return; }
    if (curtainBusy) { afterSwap && afterSwap(); return; }
    curtainBusy = true;
    curtain.classList.add("on");
    curtain.getBoundingClientRect(); // 强制回流，确保面板就位
    curtain.classList.add("play");
    setTimeout(function () {
      afterSwap && afterSwap();
      setTimeout(function () {
        curtain.classList.remove("play");
        setTimeout(function () { curtain.classList.remove("on"); curtainBusy = false; }, 680);
      }, 90);
    }, 460);
  }

  function navigate(hash, fromEl) {
    var h = parseHash(hash);
    lastAnchor = h.anchor;
    // 切换前先存来源图片与矩形（此时节点仍可见），避免视图切走后读到隐藏节点的 0 矩形
    var fromImg = null, fromRect = null;
    if (fromEl) {
      fromImg = fromEl.querySelector("img");
      if (fromImg) fromRect = fromImg.getBoundingClientRect();
    }
    if (hash && "#" + hash !== location.hash) { try { location.hash = hash; } catch (e) {} }
    playCurtain(function () {
      activateView(h.route, h.anchor);
      if (fromImg && h.anchor) {
        var sel = "#" + h.anchor + " .f-media img, #" + h.anchor + " .fn-img img, #" + h.anchor + " .card-img img, #" + h.anchor + " .enc-img img";
        spawnSharedElement(fromImg, fromRect, sel);
      }
    });
  }

  /* 导航拦截：所有站内链接走安静淡入路由 */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href^='#/']");
    var lbImg = e.target.closest("img[data-lightbox]");
    // 详情/画廊内图片 → 灯箱预览；卡片/专题入口（data-project）整卡跳转
    if (lbImg && !(a && a.hasAttribute("data-project"))) {
      e.preventDefault(); openLightbox(lbImg.src, lbImg.alt || ""); return;
    }
    if (a) { e.preventDefault(); navigate(a.getAttribute("href"), a); }
  });
  window.addEventListener("hashchange", function () {
    var h = parseHash(location.hash);
    activateView(h.route, h.anchor);
  });

  /* ---------- 移动端菜单 ---------- */
  var navToggle = document.getElementById("navToggle");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- 滚动：进度条 / 返回顶部 / 首屏视差 ---------- */
  var scrollProgress = document.getElementById("scrollProgress");
  var backTop = document.getElementById("backTop");
  var hero = document.getElementById("hero");
  var heroBg = hero && hero.querySelector(".hero-bg");

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress) scrollProgress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    if (backTop) backTop.classList.toggle("show", y > 480);
    if (heroBg && y < window.innerHeight * 1.2) {
      heroBg.style.transform = "translate3d(0," + (y * 0.22) + "px,0)";
      var veil = hero && hero.querySelector(".hero-veil");
      if (veil) veil.style.opacity = Math.min(1, 0.55 + y / (window.innerHeight * 0.9));
    }
    // 子页横幅：分层滚动视差（背景慢移，差速更明显）
    if (!reduceMotion) {
      document.querySelectorAll(".view.active .ph-bg").forEach(function (bg) {
        var img = bg.querySelector("img");
        if (!img) return;
        var r = bg.getBoundingClientRect();
        var off = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        img.style.transform = "translate3d(0," + (off * 44).toFixed(1) + "px,0)";
      });
      // 工艺/演艺条目：配图与文字分层差速，前景比背景快，形成纵深
      document.querySelectorAll(".view.active .feature").forEach(function (feat) {
        var media = feat.querySelector(".f-media");
        var text = feat.querySelector(".f-text");
        if (!media) return;
        var r = feat.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var off = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        media.style.transform = "translate3d(0," + (off * 14).toFixed(1) + "px,0)";
        if (text) text.style.transform = "translate3d(0," + (off * 6).toFixed(1) + "px,0)";
      });
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backTop) backTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); });

  /* ---------- 首屏鼠标视差（分层缓动） ---------- */
  if (hero && !reduceMotion && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    var inner = hero.querySelector(".hero-inner");
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      if (heroBg) heroBg.style.transform = "translate3d(" + (-px * 18) + "px," + (-py * 12) + "px,0)";
      if (inner) inner.style.transform = "translate3d(" + (px * 14) + "px," + (py * 8) + "px,0)";
    });
  }

  /* ---------- 自定义光标：圆点快随，外环延迟跟随 ---------- */
  var cursor = document.getElementById("cursor");
  var finePointer = window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  if (cursor && finePointer && !reduceMotion) {
    var cRing = cursor.querySelector(".cursor-ring");
    var cDot = cursor.querySelector(".cursor-dot");
    var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    var rx = cx, ry = cy, dx = cx, dy = cy;
    var hoverSel = "a,button,input,textarea,.magnetic,.cat-chip,.hg-card,.card,.enc-card,.news-item,.faq-q,.hot-tag,.audio-toggle,.qa-flip,.search-item,.inher-card,.region-card";
    window.addEventListener("mousemove", function (e) {
      cx = e.clientX; cy = e.clientY; cursor.classList.add("on");
    });
    document.addEventListener("mouseover", function (e) {
      cursor.classList.toggle("is-hover", !!e.target.closest(hoverSel));
    });
    (function cursorLoop() {
      rx += (cx - rx) * 0.14; ry += (cy - ry) * 0.14;
      dx += (cx - dx) * 0.42; dy += (cy - dy) * 0.42;
      cRing.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px) translate(-50%,-50%)";
      cDot.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) translate(-50%,-50%)";
      requestAnimationFrame(cursorLoop);
    })();
  }

  /* ---------- 通用滚动渐显（IO + 手动兜底，保证入视口必显） ---------- */
  function syncReveals() {
    document.querySelectorAll(".reveal:not(.in)").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92 && r.bottom > 0) el.classList.add("in");
    });
  }
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
    window.addEventListener("scroll", syncReveals, { passive: true });
    window.addEventListener("resize", syncReveals);
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 统计数字滚动 ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduceMotion) { el.textContent = String(target); return; }
    var dur = 1600, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var ease = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * ease));
      if (p < 1) requestAnimationFrame(step); else el.textContent = String(target);
    }
    requestAnimationFrame(step);
  }
  var nums = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); nio.unobserve(en.target); } });
    }, { threshold: 0.3, rootMargin: "0px 0px -8% 0px" });
    nums.forEach(function (n) { nio.observe(n); });
  } else { nums.forEach(countUp); }

  /* ---------- 磁吸按钮 ---------- */
  if (!reduceMotion && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    document.querySelectorAll(".magnetic").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transition = "transform .18s ease-out";
        btn.style.transform = "translate(" + (x * 0.32).toFixed(1) + "px," + (y * 0.32).toFixed(1) + "px)";
      });
      btn.addEventListener("mouseleave", function () {
        btn.style.transition = "transform .5s cubic-bezier(.22,1,.36,1)";
        btn.style.transform = "translate(0,0)";
      });
    });
  }

  /* ---------- 背景音乐 播放 / 暂停（默认不自动播放） ---------- */
  var bgAudio = document.getElementById("bgAudio");
  var audioToggle = document.getElementById("audioToggle");
  var audioCard = document.getElementById("audioCard");
  if (audioToggle && bgAudio) {
    function setPlaying(on) { audioCard.classList.toggle("playing", on); }
    audioToggle.addEventListener("click", function () {
      if (bgAudio.paused) { bgAudio.play().catch(function () {}); setPlaying(true); }
      else { bgAudio.pause(); setPlaying(false); }
    });
    bgAudio.addEventListener("pause", function () { setPlaying(false); });
    bgAudio.addEventListener("ended", function () { setPlaying(false); });
  }

  /* ---------- 聚光灯卡片：跟随光斑 ---------- */
  if (!reduceMotion) {
    document.querySelectorAll(".card,.hg-card,.cat-chip,.enc-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var mx = ((e.clientX - r.left) / r.width) * 100;
        var my = ((e.clientY - r.top) / r.height) * 100;
        card.style.setProperty("--mx", mx + "%");
        card.style.setProperty("--my", my + "%");
      });
    });
  }

  /* ---------- 无缝跑马灯：复制一组内容实现 -50% 循环 ---------- */
  document.querySelectorAll(".marquee-track").forEach(function (track) {
    var group = track.querySelector(".mq-group");
    if (group) track.appendChild(group.cloneNode(true));
  });

  /* ---------- 横向钉住画廊 ---------- */
  var hgallery = document.getElementById("hgallery");
  if (hgallery) {
    var outer = hgallery.parentElement;
    var hgTrack = document.getElementById("hgTrack");
    var hgProgress = document.getElementById("hgProgress");
    var dragging = false, startX = 0, startProgress = 0;

    function galleryProgress() {
      var rect = outer.getBoundingClientRect();
      var range = outer.offsetHeight - window.innerHeight;
      var p = range > 0 ? Math.min(Math.max(-rect.top / range, 0), 1) : 0;
      return p;
    }
    function applyGallery(p) {
      var max = Math.max(0, hgTrack.scrollWidth - window.innerWidth);
      hgTrack.style.transform = "translateY(-50%) translateX(" + (-p * max) + "px)";
      if (hgProgress) hgProgress.style.width = (p * 100) + "%";
    }
    window.addEventListener("scroll", function () {
      if (!dragging) applyGallery(galleryProgress());
    }, { passive: true });
    // 拖拽
    hgallery.addEventListener("pointerdown", function (e) {
      dragging = true; startX = e.clientX; startProgress = galleryProgress();
      hgallery.setPointerCapture(e.pointerId);
    });
    hgallery.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      var max = Math.max(1, hgTrack.scrollWidth - window.innerWidth);
      var p = Math.min(Math.max(startProgress - dx / max, 0), 1);
      applyGallery(p);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) {
      hgallery.addEventListener(ev, function () { dragging = false; });
    });
    applyGallery(galleryProgress());
  }

  /* ---------- 灯箱 ---------- */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbCaption = document.getElementById("lbCaption");
  var lbClose = document.getElementById("lbClose");

  function openLightbox(src, caption) {
    if (!lightbox) return;
    lbImg.src = src; lbImg.alt = caption || "非遗图片预览";
    lbCaption.textContent = caption || "";
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
    lbImg.src = "";
  }
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lightbox) lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLightbox(); });

  /* ---------- 百科手风琴 ---------- */
  document.querySelectorAll(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      var ans = item.querySelector(".faq-a");
      var isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(function (other) {
        if (other !== item) { other.classList.remove("open"); other.querySelector(".faq-a").style.maxHeight = null; }
      });
      if (isOpen) { item.classList.remove("open"); ans.style.maxHeight = null; }
      else { item.classList.add("open"); ans.style.maxHeight = ans.scrollHeight + "px"; }
    });
  });

  /* ---------- 快问快答翻面卡 ---------- */
  document.querySelectorAll(".qa-flip").forEach(function (card) {
    function toggle() { card.classList.toggle("flipped"); }
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  });

  /* ---------- 通用弹窗 ---------- */
  var modalMask = document.getElementById("modalMask");
  var modalTitle = document.getElementById("modalTitle");
  var modalText = document.getElementById("modalText");
  var modalIcon = document.getElementById("modalIcon");
  var modalOk = document.getElementById("modalOk");
  window.showModal = function (title, text, icon) {
    if (!modalMask) { alert(title + "\n" + text); return; }
    modalTitle.textContent = title || "提示";
    modalText.textContent = text || "";
    modalIcon.textContent = icon || "✓";
    modalMask.classList.add("open");
  };
  function hideModal() { modalMask.classList.remove("open"); }
  if (modalOk) modalOk.addEventListener("click", hideModal);
  if (modalMask) modalMask.addEventListener("click", function (e) { if (e.target === modalMask) hideModal(); });

  /* ---------- 站内检索 ---------- */
  var searchInput = document.getElementById("searchInput");
  var searchBtn = document.getElementById("searchBtn");
  var searchResults = document.getElementById("searchResults");
  function norm(s) { return (s || "").toLowerCase().trim(); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function hl(text, tokens) {
    var out = esc(text);
    tokens.forEach(function (t) {
      if (!t) return;
      var re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
      out = out.replace(re, "<mark>" + t + "</mark>");
    });
    return out;
  }
  function renderSearch(q) {
    q = norm(q);
    searchResults.innerHTML = "";
    if (!q) return;
    var tokens = q.split(/\s+/).filter(Boolean);
    var hits = HERITAGE_DATA.filter(function (it) {
      var hay = norm(it.name + it.cat + it.region + it.kw);
      return tokens.every(function (t) { return hay.indexOf(t) > -1; });
    });
    if (!hits.length) {
      var empty = document.createElement("div");
      empty.className = "search-empty";
      empty.textContent = "未找到与「" + q + "」相关的项目，试试：傩戏 / 蜀绣 / 皮影 / 龙泉青瓷 / 传统戏剧";
      searchResults.appendChild(empty);
      return;
    }
    var count = document.createElement("div");
    count.className = "search-count";
    count.textContent = "共找到 " + hits.length + " 个相关项目";
    searchResults.appendChild(count);
    hits.forEach(function (it) {
      var a = document.createElement("a");
      a.className = "search-item";
      a.href = it.url;
      var main = document.createElement("div"); main.className = "si-main";
      var n = document.createElement("div"); n.className = "si-name"; n.innerHTML = hl(it.name, tokens);
      var m = document.createElement("div"); m.className = "si-meta"; m.innerHTML = hl(it.region + " · " + it.kw, tokens);
      main.appendChild(n); main.appendChild(m);
      var cat = document.createElement("span"); cat.className = "si-cat"; cat.textContent = it.cat;
      var arrow = document.createElement("span"); arrow.className = "si-arrow"; arrow.textContent = "→";
      a.appendChild(main); a.appendChild(cat); a.appendChild(arrow);
      searchResults.appendChild(a);
    });
  }

  /* ---------- 名录门类筛选 ---------- */
  var filterBar = document.getElementById("catalogFilter");
  var catalogRows = document.querySelectorAll("#view-catalog tbody tr");
  var catalogCount = document.getElementById("catalogCount");
  function applyFilter(cat) {
    var n = 0;
    catalogRows.forEach(function (tr) {
      var show = cat === "全部" || tr.getAttribute("data-cat") === cat;
      tr.style.display = show ? "" : "none";
      if (show) n++;
    });
    if (catalogCount) catalogCount.innerHTML = "共收录 <b>" + n + "</b> 个代表性项目";
  }
  if (filterBar) {
    filterBar.querySelectorAll(".filter-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        filterBar.querySelector(".filter-chip.active").classList.remove("active");
        chip.classList.add("active");
        applyFilter(chip.getAttribute("data-cat"));
      });
    });
    applyFilter("全部");
  }
  if (searchInput && searchResults) {
    searchInput.addEventListener("input", function () { renderSearch(searchInput.value); });
    if (searchBtn) searchBtn.addEventListener("click", function () { renderSearch(searchInput.value); });
    searchInput.addEventListener("keydown", function (e) { if (e.key === "Enter") renderSearch(searchInput.value); });
    document.querySelectorAll(".hot-tag").forEach(function (t) {
      t.addEventListener("click", function () {
        searchInput.value = t.getAttribute("data-q");
        renderSearch(searchInput.value);
        searchInput.focus();
      });
    });
  }

  /* ---------- 留言表单校验 ---------- */
  var form = document.getElementById("messageForm");
  if (form) {
    var rowName = document.getElementById("rowName");
    var rowMsg = document.getElementById("rowMsg");
    var userName = document.getElementById("userName");
    var userMsg = document.getElementById("userMsg");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var okName = userName.value.trim().length >= 2;
      var okMsg = userMsg.value.trim().length >= 5;
      rowName.classList.toggle("invalid", !okName);
      rowMsg.classList.toggle("invalid", !okMsg);
      if (!okName || !okMsg) { showModal("提交失败", "请完整填写姓名与留言内容后再提交。", "!"); return; }
      showModal("留言成功", "感谢您的分享！本表单仅作前端演示，留言未上传服务器。", "✓");
      form.reset();
    });
    form.addEventListener("reset", function () {
      setTimeout(function () { rowName.classList.remove("invalid"); rowMsg.classList.remove("invalid"); }, 0);
    });
  }

  /* ---------- 骨架屏：内容就绪后淡出（含兜底超时） ---------- */
  var skeleton = document.getElementById("skeleton");
  function hideSkeleton() {
    if (!skeleton) return;
    skeleton.classList.add("done");
    setTimeout(function () { if (skeleton) skeleton.remove(); }, 700);
  }
  if (reduceMotion) { hideSkeleton(); }
  else {
    window.addEventListener("load", function () { setTimeout(hideSkeleton, 350); });
    setTimeout(hideSkeleton, 1600); // 兜底：资源异常时不长期遮挡
  }

  /* ---------- 初始路由 ---------- */
  routeFromHash();
})();
