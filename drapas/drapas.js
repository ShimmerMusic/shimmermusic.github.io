/* ドラパスの LP・ガイドの共通の働き（DLP-1）。window.DRAPAS に出す。LP は描かない。ガイドは renderGuide が描く（DLP-2b）。 */
(function () {
  "use strict";
  var KEY = "shimmer-proto-p1-lang";   // トップと同じ保存の名前
  var D = { missing: [] };

  function copy() { return window.DRAPAS_COPY || { FACTS: {}, lp: {} }; }
  function lp() { return copy().lp || {}; }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // {名前}・{名前.中の名前} を FACTS の値に置き換える。配列は「・」でつなぐ。値が無い・空文字の時は残して missing に足す
  function fill(text) {
    var facts = copy().FACTS || {};
    return String(text == null ? "" : text).replace(/\{([A-Za-z_]\w*(?:\.(?:[A-Za-z_]\w*|\d+))*)\}/g, function (all, name) {
      var v = facts, parts = name.split("."), i;
      for (i = 0; i < parts.length; i++) {
        if (v == null || typeof v !== "object") { v = undefined; break; }
        v = v[parts[i]];
      }
      if (v == null || v === "" || (Array.isArray(v) && v.length === 0) || typeof v === "object" && !Array.isArray(v)) {
        if (D.missing.indexOf(name) < 0) D.missing.push(name);
        return all;
      }
      if (Array.isArray(v)) return v.join("・");
      return String(v);
    });
  }

  // fill → \n\n で段落・\n で <br>・｜で文節。部分ごとに esc
  function rich(text) {
    var paras = fill(text).split("\n\n");
    return paras.map(function (para) {
      return '<span class="para">' + para.split("\n").map(function (line) {
        return line.split("｜").map(function (ph) { return '<span class="ph">' + esc(ph) + '</span>'; }).join("<wbr>");
      }).join("<br>") + '</span>';
    }).join("");
  }

  function plain(text) { return fill(text).replace(/｜/g, "").replace(/\s*\n+\s*/g, " ").trim(); }

  function fitPhrases(root) {
    if (!root || !root.querySelectorAll) return;
    var list = root.querySelectorAll(".ph"), i, over = [];
    for (i = 0; i < list.length; i++) list[i].classList.remove("long");
    for (i = 0; i < list.length; i++) {
      var el = list[i], box = el.closest ? el.closest("p, li, div, h1, h2, h3") : el.parentElement;
      var bw = box ? box.clientWidth : 0;
      over.push(bw > 0 && el.offsetWidth > bw + 1);
    }
    for (i = 0; i < list.length; i++) if (over[i]) list[i].classList.add("long");
  }

  // ?lang= ＞ 保存 ＞ ブラウザの言語（最初が ja で始まれば ja）＞ en
  function lang() {
    var m = /[?&]lang=(en|ja)\b/.exec((window.location && window.location.search) || "");
    if (m) { try { window.localStorage.setItem(KEY, m[1]); } catch (e) {} return m[1]; }
    try { var v = window.localStorage.getItem(KEY); if (v === "en" || v === "ja") return v; } catch (e) {}
    try {
      var nav = window.navigator || {};
      var nl = (nav.languages && nav.languages.length ? nav.languages[0] : nav.language) || "";
      if (/^ja(-|$)/i.test(nl)) return "ja";
    } catch (e) {}
    return "en";
  }

  // ── 問題の言語（計画 32 の用語集）。画面の言語 lang() とは別の物 ──
  var QKEY = "drapas-quiz-lang", QUIZ = ["ja", "en", "vi", "zh"];
  var BOT = /jsdom|bot|crawl|spider|slurp|inspectiontool|lighthouse|bingpreview|facebookexternalhit/i;
  function setQuizLang(v) {
    if (QUIZ.indexOf(v) < 0) return;
    try { window.localStorage.setItem(QKEY, v); } catch (e) {}
  }
  // ?quiz= ＞ 保存 ＞ クローラは ja ＞ ブラウザの言語（en・vi・zh で始まる）＞ ja
  function quizLang() {
    var loc = window.location || {};
    var m = /[?&]quiz=(ja|en|vi|zh)(?=&|$)/.exec(loc.search || "");
    if (m) {
      setQuizLang(m[1]);
      // 後の選択に勝たせないため、URL から quiz だけを外す
      try {
        var kept = loc.search.slice(1).split("&").filter(function (p) { return p && !/^quiz=/.test(p); });
        window.history.replaceState(window.history.state, "", loc.pathname + (kept.length ? "?" + kept.join("&") : "") + (loc.hash || ""));
      } catch (e) {}
      return m[1];
    }
    try { var v = window.localStorage.getItem(QKEY); if (QUIZ.indexOf(v) >= 0) return v; } catch (e) {}
    try {
      var nav = window.navigator || {};
      if (BOT.test(nav.userAgent || "")) return "ja";
      var nl = (nav.languages && nav.languages.length ? nav.languages[0] : nav.language) || "";
      var hit = /^(en|vi|zh)(-|$)/i.exec(nl);
      if (hit) return hit[1].toLowerCase();
    } catch (e) {}
    return "ja";
  }

  // ── 練習の 4 ファイルは、要る時だけ後から読む ──
  var GK_TIMEOUT = 8000, gkWaiting = null;
  var gkDone = false;   // 見た目も含めて成功で済んだ印。時間切れの後に遅れて届いた script が在っても、これが無ければ読み直す
  function gkReady() { return !!(window.GAIMEN && window.GAIMEN_COPY && window.GAIMEN_Q); }
  function loadGaimen(done, fail) {
    if (gkDone) { done(); return; }
    if (gkWaiting) { gkWaiting.push([done, fail]); return; }
    var waiting = gkWaiting = [[done, fail]];
    var self = document.querySelector('script[src*="drapas.js"]');
    var ver = (/\?v=[^&#]*/.exec((self && self.getAttribute("src")) || "") || [""])[0];
    var nodes = [], left = 2, timer = null;   // 待つのは、見た目の 1 本と、script の列の 2 つ
    function finish(good) {
      if (gkWaiting !== waiting) return;
      gkWaiting = null;
      clearTimeout(timer);
      if (good) gkDone = true;
      if (!good) nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      waiting.forEach(function (w) { (good ? w[0] : w[1])(); });
    }
    function part() { if (--left === 0) finish(gkReady()); }
    function add(tag, attrs, onload) {
      var n = document.createElement(tag), k;
      for (k in attrs) n.setAttribute(k, attrs[k]);
      n.onload = function () { if (gkWaiting === waiting) onload(); };
      n.onerror = function () { finish(false); };
      nodes.push(n);
      document.head.appendChild(n);
    }
    var scripts = [["gaimen_copy.js", "GAIMEN_COPY"], ["gaimen_q.js", "GAIMEN_Q"], ["gaimen.js", "GAIMEN"]];
    function next(i) {
      if (i >= scripts.length) { part(); return; }
      if (window[scripts[i][1]]) { next(i + 1); return; }   // もう届いている物は足し直さない
      add("script", { src: root() + "gaimen/" + scripts[i][0] + ver }, function () { next(i + 1); });
    }
    timer = setTimeout(function () { finish(false); }, GK_TIMEOUT);
    add("link", { rel: "stylesheet", href: root() + "gaimen/gaimen.css" + ver }, part);
    next(0);
  }

  function withLang(href) {
    if (!href || href.charAt(0) === "#" || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(href) || /[?&]lang=/.test(href)) return href;
    var hash = "", i = href.indexOf("#");
    if (i >= 0) { hash = href.slice(i); href = href.slice(0, i); }
    return href + (href.indexOf("?") >= 0 ? "&" : "?") + "lang=" + lang() + hash;
  }

  function site() { return window.SITE || null; }
  function work() {
    var s = site(), list = (s && s.works) || [], i;
    for (i = 0; i < list.length; i++) if (list[i].id === "drapas") return list[i];
    return null;
  }
  function stores() {
    var w = work(), list = (w && w.links && w.links.stores) || [];
    return list.map(function (x) { return { id: x.id, href: x.href }; });
  }
  function email() { var s = site(); return (s && s.contact && s.contact.email) || ""; }
  function privacyHref() { var s = site(); return (s && s.legal && s.legal.privacy && s.legal.privacy.href) || ""; }
  function newTabWord() { var s = site(); return (s && s.ui && s.ui.newTab && s.ui.newTab.ja) || ""; }

  function root() { var b = document.body; return (b && b.getAttribute("data-root")) || ""; }
  // drapas/ からの相対の道を、今のページからの道にして withLang を通す。#・mailto:・https:・http:・// で始まる値は root を足さない
  function href(path) {
    path = String(path == null ? "" : path);
    if (path.charAt(0) === "#" || /^(mailto:|https?:|\/\/)/i.test(path)) return withLang(path);
    return withLang(root() + path);
  }
  function studioHref() { return withLang(root() + "../index.html"); }
  function lpHref() { return href("index.html"); }

  // アイコンの差し込み口: flags.newIcon が真の時だけ画像を出す（画像は assets/icon.png に置く）
  function logoInner() {
    var c = copy(), nav = lp().nav || {}, text = esc(nav.logo);
    if (c.flags && c.flags.newIcon) {
      return '<img class="logo-icon" src="' + esc(root() + ((c.icon && c.icon.src) || "assets/icon.png")) + '" alt="" width="28" height="28">' + text;
    }
    return text;
  }
  function headIcon() {
    var c = copy();
    if (!(c.flags && c.flags.newIcon) || document.querySelector('link[rel="icon"]')) return;
    var src = root() + ((c.icon && c.icon.src) || "assets/icon.png");
    var a = document.createElement("link"); a.setAttribute("rel", "icon"); a.setAttribute("type", "image/png"); a.setAttribute("href", src);
    var b = document.createElement("link"); b.setAttribute("rel", "apple-touch-icon"); b.setAttribute("href", src);
    document.head.appendChild(a); document.head.appendChild(b);
  }

  function storeLink(store, kind, cls) {
    var t = lp(), label = ((t.store || {})[kind] || {})[store.id] || "";
    var longLabel = ((t.store || {}).long || {})[store.id] || "";
    if (!label || !longLabel) return "";
    var aria = String((t.aria || {}).storeNewTab || "").split("{label}").join(longLabel);
    return '<a href="' + esc(store.href) + '" target="_blank" rel="noopener" class="' + esc(cls) +
      '" data-store="' + esc(store.id) + '" aria-label="' + esc(aria) + '">' + esc(label) + '</a>';
  }

  function enNotice() {
    if (lang() !== "en") return "";
    return '<div class="en-notice" lang="en">' + esc(copy().enNotice || "") + '</div>';
  }

  function foot() {
    var t = lp();
    var f = t.foot || {};
    return (f.official ? '<p>' + esc(f.official) + '</p>' : '') + '<p><a class="foot-link" href="' + esc(studioHref()) + '">' + esc(f.copyright) + '</a></p>' +
      (f.analytics && privacyHref() ? '<p><a class="foot-link" data-role="site-analytics" href="' + esc(privacyHref() + 'website/') + '">' + esc(lang() === "en" && f.analyticsEn ? f.analyticsEn : f.analytics) + '</a></p>' : '') +
      (f.gaimen ? '<p data-role="gaimen" role="group" aria-label="' + esc(f.gaimen.label) + '">' + f.gaimen.links.map(function (x) { return '<a class="foot-link" lang="' + esc(x.lang) + '" hreflang="' + esc(x.lang) + '" href="' + esc(root() + x.href) + '">' + esc(x.text) + '</a>'; }).join("／") + '</p>' : '');
  }

  // ── ガイド（DLP-2b）。copy.js の guide と body[data-page] から描く ──
  function guidePage() { var b = document.body; return (b && b.getAttribute("data-page")) || ""; }

  function gTicket(dest, bandHtml, bodyHtml, cls) {
    return '<div class="ticket-wrap"><div class="ticket' + (cls ? " " + cls : "") + '" data-dest="' + esc(dest) + '">' +
      '<div class="t-band">' + bandHtml + '</div><div class="t-body">' + bodyHtml + '</div></div></div>';
  }

  function gMore(more) {
    return more ? '<a class="more" href="' + esc(href(more.href)) + '">' + esc(more.label) + '</a>' : "";
  }

  function gList(tag, cls, list) {
    return '<' + tag + ' class="' + cls + '">' + (list || []).map(function (x) { return '<li>' + esc(fill(x)) + '</li>'; }).join("") + '</' + tag + '>';
  }

  // 項目 1 つ（券 1 枚）。dest はページの色
  function gItem(it, dest, G) {
    var nav = G.nav, b = '<p class="say h-card">' + esc(fill(it.say)) + '</p>';
    var shot = it.shot ? D.shot(it.shot) : "";
    var how = '<p class="g-label">' + esc(nav.stepsLabel) + '</p>' + gList("ol", "steps", it.steps);
    b += shot ? '<div class="g-how has-shot">' + shot + '<div class="g-how-text">' + how + '</div></div>' : '<div class="g-how">' + how + '</div>';
    if (it.stair) {
      b += '<div class="stair">' + "<ol>" + it.stair.map(function (x) { return "<li>" + esc(fill(x)) + "</li>"; }).join("") + "</ol>" +
        '<p class="cap">' + esc(fill(it.stairNote)) + '</p></div>';
    }
    if (it.big) {
      b += '<ul class="big">' + it.big.map(function (x) { return '<li><span class="cap">' + esc(fill(x.label)) + '</span><b>' + esc(fill(x.value)) + '</b></li>'; }).join("") + '</ul>';
    }
    b += '<p class="g-label">' + esc(nav.rulesLabel) + '</p>' + gList("ul", "rules", it.rules);
    return '<section class="g-item" id="' + esc(it.id) + '" data-sec="item"><div class="wrap">' +
      gTicket(dest, '<h2>' + esc(fill(it.name)) + '</h2>', b) + '</div></section>';
  }

  // アプリの画面の写真（押すと大きく開く）。旗が下りている・表に無い時は空文字
  function shot(name) {
    var c = copy(), s = (c.shots || {})[name];
    if (!((c.flags || {}).realShots) || !s) return "";
    var alt = s.alt, label = alt + "（" + ((c.ui || {}).enlarge || "") + "）";
    return '<button class="shot" type="button" data-shot="' + esc(name) + '" aria-label="' + esc(label) + '">' +
      '<img src="' + esc(root() + "assets/shots/" + name + ".jpg") + '" alt="' + esc(alt) + '" width="600" height="1300" loading="lazy" decoding="async"></button>';
  }

  // 写真を押すと、ページに 1 つだけの dialog で大きく見せる。button.shot が無ければ作らない
  function lightbox() {
    if (!document.querySelector("button.shot") || document.querySelector("dialog.lb")) return;
    var dlg = document.createElement("dialog");
    dlg.className = "lb";
    dlg.setAttribute("aria-label", "アプリの画面");
    dlg.innerHTML = '<img alt=""><button class="lb-close" type="button">' + esc(((copy().ui || {}).close) || "") + '</button>';
    document.body.appendChild(dlg);
    var img = dlg.querySelector("img"), from = null;
    function close() {
      if (typeof dlg.close === "function") { try { dlg.close(); } catch (e) { dlg.removeAttribute("open"); } } else dlg.removeAttribute("open");
      if (from && from.focus) from.focus();
    }
    document.addEventListener("click", function (e) {
      var t = e.target, btn = t && t.closest ? t.closest("button.shot") : null;
      if (!btn) return;
      var src = btn.querySelector("img");
      from = btn;
      img.src = src.getAttribute("src");
      img.alt = src.getAttribute("alt");
      if (typeof dlg.showModal === "function") { try { dlg.showModal(); } catch (e2) { dlg.setAttribute("open", ""); } } else dlg.setAttribute("open", "");
      var cb = dlg.querySelector(".lb-close");
      if (cb && cb.focus) cb.focus();
    });
    dlg.querySelector(".lb-close").addEventListener("click", close);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener("close", function () { if (from && from.focus) from.focus(); });
  }

  function gTable(t, dest) {
    var h = '<table class="price"><thead><tr>' + t.head.map(function (x) { return '<th scope="col">' + esc(fill(x)) + '</th>'; }).join("") + '</tr></thead><tbody>' +
      t.rows.map(function (r) {
        return '<tr><th scope="row">' + esc(fill(r[0])) + '</th><td>' + esc(fill(r[1])) + '</td><td>' + esc(fill(r[2])) + '</td></tr>';
      }).join("") + '</tbody></table>' + gList("ul", "rules", t.notes);
    return '<section class="g-item" id="' + esc(t.id) + '" data-sec="item"><div class="wrap">' +
      gTicket(dest, '<h2>' + esc(fill(t.name)) + '</h2>', h) + '</div></section>';
  }

  function gFaq(p, dest) {
    var list = (p.faqs || []).filter(function (q) { return !q.hold; }).map(function (q) {
      return '<details id="' + esc(q.id) + '"><summary>' + esc(fill(q.q)) + '</summary><p class="body">' + esc(fill(q.a)) + '</p>' +
        (q.more ? '<p>' + gMore(q.more) + '</p>' : "") + '</details>';
    }).join("");
    return '<section class="g-item" id="faq" data-sec="item"><div class="wrap">' +
      gTicket(dest, '<h2>' + esc(fill(p.faqH)) + '</h2>', '<div class="faq-list">' + list + '</div>') + '</div></section>';
  }

  function shown(it, flags) { return !it.flag || !!flags[it.flag]; }

  // ページの目次（ページ冒頭の toc と start の一覧で共用）
  function pageToc(p, page, flags) {
    var t = [];
    if (page === "plan" && p.table) t.push({ id: p.table.id, name: p.table.name });
    if (page === "faq") t.push({ id: "faq", name: p.faqH });
    (p.items || []).filter(function (it) { return shown(it, flags); }).forEach(function (it) { t.push({ id: it.id, name: it.name }); });
    return t;
  }

  function renderGuide(app) {
    var C = window.DRAPAS_COPY, G = C && C.guide, page = guidePage();
    if (!app || !G || !G.pages || !G.nav || !G.pages[page]) return;
    var p = G.pages[page], flags = C.flags || {}, nav = G.nav, pages = nav.pages || [], me = -1, i;
    for (i = 0; i < pages.length; i++) if (pages[i].page === page) me = i;
    if (me < 0) return;
    var dest = pages[me].dest, studio = (lp().nav || {}).studio;

    var h = enNotice();
    h += '<header class="bar" data-sec="bar"><div class="wrap"><a class="logo" href="' + esc(lpHref()) + '" aria-label="' + esc(nav.logoAria) + '">' + logoInner() + '</a>' +
      '<nav aria-label="' + esc(nav.barAria) + '"><a class="to-lp" href="' + esc(lpHref()) + '">' + esc(nav.back) + '</a>' +
      '<a class="to-studio" href="' + esc(studioHref()) + '">' + esc(studio) + '</a></nav></div></header>';
    h += '<nav class="gnav" aria-label="' + esc(nav.aria) + '"><div class="wrap"><ul>' + pages.map(function (x) {
      return '<li>' + (x.page === page ? '<span aria-current="page">' + esc(x.label) + '</span>' : '<a href="' + esc(href(x.href)) + '">' + esc(x.label) + '</a>') + '</li>';
    }).join("") + '</ul></div></nav>';

    var pg = '<nav class="pager" aria-label="' + esc(nav.pagerAria) + '">';
    if (me < pages.length - 1) {
      var nx = pages[me + 1];
      pg += '<a class="next-card next" data-dest="' + esc(nx.dest) + '" href="' + esc(href(nx.href)) + '"><span class="nc-k">' + esc(nav.nextKicker) + '</span><span class="nc-t">' + esc(fill(nx.label)) + '</span><span class="nc-b">' + esc(fill(nx.blurb)) + '</span><span class="nc-a" aria-hidden="true">→</span></a>';
    }
    if (me > 0) pg += '<a class="pager-link prev" href="' + esc(href(pages[me - 1].href)) + '">' + esc(nav.prevTpl.split("{label}").join(pages[me - 1].label)) + '</a>';
    if (me >= pages.length - 1) pg += '<a class="pager-link next" href="' + esc(lpHref()) + '">' + esc(nav.nextLp) + '</a>';
    pg += '</nav>';
    var toc = [], main = "", items = (p.items || []).filter(function (it) { return shown(it, flags); });
    if (page === "start") {
      main += '<section data-sec="start"><div class="wrap"><ol class="start-steps">' + p.steps.map(function (s, n) {
        return '<li' + (s.id ? ' id="' + esc(s.id) + '"' : "") + '>' +
          gTicket(s.dest, '<b>' + (n + 1) + '</b>', '<h2 class="h-card">' + rich(s.h) + '</h2><p class="body">' + rich(s.body) + '</p>' + gMore(s.more)) + '</li>';
      }).join("") + '</ol><p class="tail body">' + rich(p.tail) + '</p>' +
        (flags.stampBook ? '<p class="stamp-line body">' + rich(p.stampLine) + '</p>' : "") + '</div></section>';
      main += '<section class="g-next" data-sec="next"><div class="wrap">' + pg + '</div></section>';
      main += '<section data-sec="cards" id="cards"><div class="wrap"><h2 class="h-sec">' + rich(p.tocH) + '</h2><p class="toc-lead body">' + esc(fill(p.tocLead)) + '</p><ul class="guide-cards">' +
        pages.filter(function (x) { return x.page !== "start"; }).map(function (x) {
          var pp = G.pages[x.page], base = href(x.href);
          return '<li>' + gTicket(x.dest, '<a class="gcard-page" href="' + esc(base) + '">' + esc(fill(x.label)) + '</a>',
            '<ul class="gcard-items">' + pageToc(pp, x.page, flags).map(function (t) {
              return '<li><a href="' + esc(base + "#" + t.id) + '">' + esc(fill(t.name)) + '</a></li>';
            }).join("") + '</ul>', "mini gcard") + '</li>';
        }).join("") + '</ul></div></section>';
    } else {
      toc = pageToc(p, page, flags);
      if (page === "plan" && p.table) main += gTable(p.table, dest);
      if (page === "faq") main += gFaq(p, dest);
      items.forEach(function (it) { main += gItem(it, dest, G); });
    }

    var head = '<section class="g-head" data-sec="head"><div class="wrap"><p class="g-kicker cap">' + esc(G.kicker) + '</p><h1 class="h-sec">' + rich(p.h) + '</h1><p class="body">' + rich(p.lead) + '</p>';
    if (toc.length >= 3) {
      head += '<nav aria-label="' + esc(nav.toc) + '"><ul class="toc">' + toc.map(function (t) {
        return '<li><a href="#' + esc(t.id) + '">' + esc(fill(t.name)) + '</a></li>';
      }).join("") + '</ul></nav>';
    }
    head += '</div></section>';

    var end = '<section class="g-end" data-sec="end"><div class="wrap">';
    if (page !== "start") end += pg;
    var st = stores();
    if (st.length) {
      end += '<h2 class="h-card">' + esc(G.end.h) + '</h2><p class="store-btns">' + st.map(function (s) { return storeLink(s, "long", "btn ink"); }).join("") + '</p>';
    }
    end += '</div></section>';

    app.innerHTML = h + '<main>' + head + main + end + '</main>' + '<footer class="foot" data-sec="foot"><div class="wrap">' + foot() + '</div></footer>';
    headIcon();

    lightbox();
    fitPhrases(app);
    var timer = null;
    window.addEventListener("resize", function () {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { fitPhrases(app); }, 120);
    });
    function toHash(open) {
      try {
        var raw = (window.location && window.location.hash) || "";
        if (raw.length < 2) return;
        var id = decodeURIComponent(raw.slice(1)), el = document.getElementById(id);
        if (!el) return;
        if (open && el.tagName === "DETAILS") el.setAttribute("open", "");
        if (el.scrollIntoView) { try { el.scrollIntoView({ behavior: "instant", block: "start" }); } catch (e) { el.scrollIntoView(); } }
      } catch (e) {}
    }
    toHash(true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitPhrases(app); toHash(false); });
  }

  function reveal(r) {
    if (!r || !r.querySelectorAll) return;
    var list = r.querySelectorAll(".reveal"), i;
    function all() { for (i = 0; i < list.length; i++) list[i].classList.add("in"); }
    if (typeof window.IntersectionObserver !== "function") { all(); return; }
    try {
      var io = new window.IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { threshold: 0.05 });
      for (i = 0; i < list.length; i++) io.observe(list[i]);
    } catch (e) { all(); }
  }

  D.esc = esc; D.fill = fill; D.rich = rich; D.plain = plain; D.fitPhrases = fitPhrases;
  D.quizLang = quizLang; D.setQuizLang = setQuizLang; D.loadGaimen = loadGaimen;
  D.lang = lang; D.withLang = withLang; D.site = site; D.work = work; D.stores = stores;
  D.email = email; D.privacyHref = privacyHref; D.newTabWord = newTabWord;
  D.root = root; D.href = href; D.studioHref = studioHref; D.lpHref = lpHref; D.storeLink = storeLink;
  D.enNotice = enNotice; D.foot = foot; D.reveal = reveal;
  D.shot = shot; D.lightbox = lightbox;
  D.logoInner = logoInner; D.headIcon = headIcon;
  D.guidePage = guidePage; D.renderGuide = renderGuide;
  window.DRAPAS = D;
})();
