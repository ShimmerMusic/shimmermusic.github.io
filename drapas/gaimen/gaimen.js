/* 外免切替の練習ページ（計画 31 §4.1・§4.4）。window.GAIMEN に出す。文は gaimen_copy.js、問題は gaimen_q.js。
   言語は body[data-lang] だけで決める（?lang=・保存・ブラウザの言語は見ない。drapas.js は読まない）。 */
(function () {
  "use strict";
  var DECK_KEY = "drapas-gaimen-v1";
  var SIG_KEY = "drapas-gaimen-sig";
  var SIG_BASE = "https://shimmerstudio05.com/go/gaimen/";
  var SEND_HOSTS = ["shimmerstudio05.com", "www.shimmerstudio05.com"];
  var ROUND = 5, TOTAL = 30;
  // 言語の切り替えの札（その言語での呼び名。文ではないのでここに置く）
  var LANGS = [{ id: "en", html: "en", name: "English" }, { id: "vi", html: "vi", name: "Tiếng Việt" }, { id: "zh", html: "zh-Hans", name: "中文（简体）" }];

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function fill(text, vars) {
    return String(text == null ? "" : text).replace(/\{(\w+)\}/g, function (all, k) { return vars && vars[k] != null ? String(vars[k]) : all; });
  }
  function items() { return (window.GAIMEN_Q && window.GAIMEN_Q.items) || []; }
  function allIds() { return items().map(function (x) { return x.qId; }); }
  function byId(id) { var list = items(), i; for (i = 0; i < list.length; i++) if (list[i].qId === id) return list[i]; return null; }

  // ── 山（30 問の並び） ──
  function shuffle(list, rand) {
    var a = list.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(rand() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // avoid（直前の回の 5 個）が在る時、新しい山の最初の 5 問はそれと重ならない
  function newDeck(ids, rand, avoid) {
    if (!avoid || !avoid.length) return shuffle(ids, rand);
    var others = shuffle(ids.filter(function (id) { return avoid.indexOf(id) < 0; }), rand);
    var head = others.slice(0, ROUND);
    return head.concat(shuffle(others.slice(ROUND).concat(avoid), rand));
  }

  // ── 保存。使えない時は、ページを開いている間だけ覚える（LP で言語を替えても続くように、控えはページで 1 つ） ──
  var mem = {};
  function makeStore(storage) {
    return {
      getItem: function (k) {
        if (Object.prototype.hasOwnProperty.call(mem, k)) return mem[k];
        try { return storage.getItem(k); } catch (e) { return null; }
      },
      setItem: function (k, v) {
        try { storage.setItem(k, v); delete mem[k]; } catch (e) { mem[k] = String(v); }
      }
    };
  }
  function isInt(v, min, max) { return typeof v === "number" && Math.floor(v) === v && v >= min && v <= max; }
  function validState(s) {
    if (!s || typeof s !== "object" || s.v !== 1 || s.set !== window.GAIMEN_Q.version) return false;
    if (!Array.isArray(s.deck) || s.deck.length !== TOTAL) return false;
    if (s.deck.slice().sort().join(",") !== allIds().sort().join(",")) return false;
    return isInt(s.pos, 0, TOTAL) && isInt(s.score, 0, ROUND);
  }
  function loadState(storage, rand) {
    var s = null;
    try { s = JSON.parse(storage.getItem(DECK_KEY)); } catch (e) { s = null; }
    if (validState(s)) return s;
    return { v: 1, set: window.GAIMEN_Q.version, deck: newDeck(allIds(), rand), pos: 0, score: 0 };
  }
  function saveState(storage, state) {
    try { storage.setItem(DECK_KEY, JSON.stringify(state)); } catch (e) {}
  }
  // 次に出す問題の回（pos が 0〜29 の時）。k は回の番号、n は回の中の何問目か
  function currentRound(state) {
    var k = Math.min(Math.floor(state.pos / ROUND), TOTAL / ROUND - 1);
    return { k: k, ids: state.deck.slice(k * ROUND, k * ROUND + ROUND), n: state.pos - k * ROUND + 1 };
  }
  // 問題を出す前の支度: 出し切っていたら混ぜ直す・回の頭では点を 0 に戻す
  function prepare(state, rand) {
    if (state.pos >= TOTAL) { state.deck = newDeck(allIds(), rand, state.deck.slice(TOTAL - ROUND)); state.pos = 0; }
    if (state.pos % ROUND === 0) state.score = 0;
    return state;
  }
  // 1 問答える。pos と score を進める
  function onAnswer(state, picked) {
    var q = byId(state.deck[state.pos]);
    var correct = q.answer === picked;
    state.pos += 1;
    if (correct) state.score += 1;
    return { q: q, correct: correct, roundEnd: state.pos % ROUND === 0 };
  }

  // ── 合図 ──
  function signalUrl(name) {
    var url = SIG_BASE + name;
    var SR = window.SiteRoute;
    if (SR && typeof SR.decorateHref === "function") return SR.decorateHref(url);
    return url + "?from=" + encodeURIComponent((window.location && window.location.pathname) || "");
  }
  function makeSignals(env) {
    function marks() {
      var m = null;
      try { m = JSON.parse(env.store.getItem(SIG_KEY)); } catch (e) { m = null; }
      return m && typeof m === "object" ? m : {};
    }
    function has(name) { return marks()[name + ":" + env.lang] === 1; }
    // 印を置いてから送る（送れたかどうかに関わらず、端末で 1 回）
    function once(mark, name) {
      if (has(mark)) return false;
      var m = marks();
      m[mark + ":" + env.lang] = 1;
      env.store.setItem(SIG_KEY, JSON.stringify(m));
      if (SEND_HOSTS.indexOf(env.host) < 0) return true;
      try {
        // LP の中の練習は、名前に入口を付ける（端末で 1 回の印は練習ページと同じ鍵）
        var p = env.send(signalUrl(env.origin === "lp" ? "lp-" + env.lang + "-" + name : name), { method: "GET", redirect: "manual", keepalive: true, cache: "no-store" });
        if (p && typeof p.then === "function") p.then(function () {}, function () {});
      } catch (e) {}
      return true;
    }
    return { has: has, once: once, fire: function (name) { once(name, name); }, want: function () { once("want", has("start") ? "want" : "want0"); } };
  }

  // ── 画面 ──
  function external(href, label, cls, newTab, attrs) {
    return '<a href="' + esc(href) + '" target="_blank" rel="noopener"' + (cls ? ' class="' + cls + '"' : "") + (attrs || "") + '>' + esc(label) +
      '<span class="vh"> (' + esc(newTab) + ')</span></a>';
  }
  function siteWork() {
    var list = (window.SITE && window.SITE.works) || [], i;
    for (i = 0; i < list.length; i++) if (list[i].id === "drapas") return list[i];
    return null;
  }

  function textFor(lang) {
    var src = window.GAIMEN_COPY[lang];
    var T = { id: lang }, k;
    for (k in src) if (Object.prototype.hasOwnProperty.call(src, k)) T[k] = src[k];
    return T;
  }
  function textVars(T) {
    var C = window.DRAPAS_COPY || {};
    return { langName: T.langName, total: C.FACTS && C.FACTS.total };
  }
  function headHtml(T) {
    return '<p class="lead body">' + esc(T.lead) + '</p><h1 class="h-hero">' + esc(T.h1) + '</h1><p class="gk-sub body">' + esc(T.sub) + '</p>';
  }
  var QUIZ_HTML = '<div class="gk-quiz"></div><p class="vh gk-status" role="status"></p>';
  function wantHtml(T, vars) {
    return '<h3 class="h-card">' + esc(fill(T.wantH, vars)) + '</h3><p class="body">' + esc(fill(T.wantBody, vars)) + '</p>' +
      '<div class="gk-want-box"><button type="button" class="gk-btn gk-want">' + esc(fill(T.wantBtn, vars)) + '</button></div>' +
      '<p class="gk-thanks body" role="status"></p>';
  }
  // LP の一番上の枠に入れる 3 つの塊（計画 32 §4.2）
  function coreHtml(lang) {
    var T = textFor(lang), vars = textVars(T);
    return {
      text: headHtml(T),
      quiz: QUIZ_HTML,
      more: '<p class="body">' + esc(fill(T.appBody, vars)) + '</p>' + wantHtml(T, vars) +
        '<a class="gk-full" href="gaimen/' + esc(lang) + '/">' + esc(T.factsH) + '</a>'
    };
  }

  function page(T, sources, lang) {
    var C = window.DRAPAS_COPY || {}, site = window.SITE || {};
    var vars = textVars(T);
    var privacy = (site.legal && site.legal.privacy && site.legal.privacy.href) || "";
    var copyright = (C.lp && C.lp.foot && C.lp.foot.copyright) || "";
    var from = "?from=" + encodeURIComponent("/drapas/gaimen/" + lang + "/");
    var work = siteWork(), stores = (work && work.links && work.links.stores) || [];
    var labels = { ios: T.storeIos, android: T.storeAndroid };

    var h = '<header class="gk-bar" data-sec="bar"><div class="wrap gk-col"><span class="logo gk-logo">Drive Able Passport</span>' +
      '<nav class="gk-langs" aria-label="' + esc(T.langNav) + '"><ul><li><a href="../../index.html?quiz=ja" lang="ja" hreflang="ja">日本語</a></li>' + LANGS.map(function (l) {
        return '<li><a href="../' + l.id + '/" lang="' + l.html + '" hreflang="' + l.html + '"' + (l.id === lang ? ' aria-current="page"' : "") + '>' + esc(l.name) + '</a></li>';
      }).join("") + '</ul></nav></div></header>';

    h += '<main><section class="stripes gk-top" data-sec="top"><div class="wrap gk-col">' +
      headHtml(T) + QUIZ_HTML + '</div></section>';

    h += '<section class="gk-facts" data-sec="facts"><div class="wrap gk-col"><h2 class="h-sec">' + esc(T.factsH) + '</h2>' +
      '<ul class="gk-list">' + (T.facts || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>' +
      '<p class="cap">' + external(sources.npaYouryou, T.source, "", T.newTab) + '</p><p class="gk-disclaimer body">' + esc(T.disclaimer) + '</p></div></section>';

    h += '<section class="stripes gk-app" data-sec="app"><div class="wrap gk-col"><div class="gk-card"><h2 class="h-sec">' + esc(T.appH) + '</h2>' +
      '<p class="body">' + esc(fill(T.appBody, vars)) + '</p><p class="gk-stores">' + stores.map(function (s) {
        return external(s.href + from, labels[s.id] || "", "btn ink", T.newTab, ' data-store="' + esc(s.id) + '"');
      }).join("") + '</p>' +
      wantHtml(T, vars) + '</div></div></section></main>';

    h += '<footer class="foot" data-sec="foot"><div class="wrap gk-col"><p>Drive Able Passport</p>' +
      '<p><a class="foot-link" href="' + esc((document.body.getAttribute("data-root") || "") + "../index.html?lang=en") + '">' + esc(copyright) + '</a></p>' +
      (privacy ? '<p><a class="foot-link" data-role="site-analytics" href="' + esc(privacy + "website/") + '">' + esc(T.analytics) + '</a></p>' : "") +
      '</div></footer>';
    return h;
  }

  function questionHtml(T, q, n, needsJs) {
    return '<div class="ticket-wrap"><div class="ticket" data-dest="s2"><div class="t-band"><b class="gk-progress">' + esc(fill(T.progress, { n: n })) + '</b></div>' +
      '<div class="t-body"><p class="q" id="gk-q" tabindex="-1">' + esc(q[T.id].text) + '</p>' +
      '<div class="answers" role="group" aria-labelledby="gk-q">' +
      '<button class="ans" type="button" data-ans="true">' + esc(T.ok) + '</button>' +
      '<button class="ans" type="button" data-ans="false">' + esc(T.ng) + '</button></div>' +
      (needsJs ? '<p class="gk-needs body">' + esc(T.needsJs) + '</p>' : "") + '</div>' +
      '<div class="t-foot"><i class="bar" aria-hidden="true"></i><span class="serial">No.' + esc(q.qId.slice(-4)) + '</span></div></div></div>';
  }

  function render(app, opts) {
    var given = !!opts;
    opts = opts || {};
    var prerender = opts.prerender === true || (!given && /jsdom/i.test((window.navigator && window.navigator.userAgent) || ""));
    var lang = document.body.getAttribute("data-lang");
    var T = textFor(lang);

    app.innerHTML = page(T, window.GAIMEN_COPY.sources, lang);

    if (prerender) {
      app.querySelector(".gk-quiz").innerHTML = questionHtml(T, items()[0], 1, true);
      return;
    }

    var given2 = { lang: lang, origin: "page" }, key;
    for (key in opts) if (Object.prototype.hasOwnProperty.call(opts, key)) given2[key] = opts[key];
    mount(app, given2);
  }

  // root の中の .gk-quiz・.gk-status・.gk-want-box・.gk-thanks を使って、練習を動かす
  function mount(app, opts) {
    var lang = opts.lang, origin = opts.origin === "lp" ? "lp" : "page";
    var T = textFor(lang);
    var quiz = app.querySelector(".gk-quiz");
    var status = app.querySelector(".gk-status");
    var dead = false; // destroy の後は何も書かない
    var rand = opts.rand || Math.random;
    var storage = opts.storage;
    if (!("storage" in opts)) { try { storage = window.localStorage; } catch (e) { storage = null; } }
    var store = makeStore(storage);
    var send = opts.fetch;
    if (!("fetch" in opts)) send = typeof window.fetch === "function" ? function (u, o) { return window.fetch(u, o); } : null;
    var sig = makeSignals({ store: store, lang: lang, origin: origin, send: send, host: opts.host != null ? opts.host : window.location.hostname });
    var state = loadState(store, rand);
    var frozen = false; // 保存の側がより新しい問題の版になった時は、もう書かない

    // 保存の今の値を読み直す。別の画面がより先に進めていたら、そちらを正にして true
    function takeNewer() {
      var s = null;
      try { s = JSON.parse(store.getItem(DECK_KEY)); } catch (e) { s = null; }
      if (s && typeof s.set === "number" && s.set > state.set) { frozen = true; return false; }
      if (!validState(s) || s.pos <= state.pos) return false;
      state = s;
      return true;
    }
    function keep() { if (!frozen && !dead) saveState(store, state); }

    function showQuestion(moved) {
      if (moved) takeNewer(); // 最初の描画は読んだ直後（使えない保存は今までどおり作り直す）
      prepare(state, rand);
      keep();
      var q = byId(state.deck[state.pos]);
      quiz.innerHTML = questionHtml(T, q, currentRound(state).n, false);
      status.textContent = "";
      var buttons = quiz.querySelectorAll("button.ans"), answered = false, i;
      function pick(btn) {
        if (answered || dead) return;
        // 古い画面で答えた時は数えず、保存の続きを出し直す
        if (takeNewer()) { showQuestion(true); return; }
        answered = true;
        var res = onAnswer(state, btn.getAttribute("data-ans") === "true");
        keep();
        var j;
        for (j = 0; j < buttons.length; j++) {
          buttons[j].disabled = true;
          if (buttons[j].getAttribute("data-ans") === String(res.q.answer)) buttons[j].classList.add("is-right");
          else if (buttons[j] === btn) buttons[j].classList.add("is-wrong");
        }
        showResult(res);
        sig.fire("start");
        if (res.roundEnd) sig.fire("done");
      }
      for (i = 0; i < buttons.length; i++) buttons[i].addEventListener("click", pick.bind(null, buttons[i]));
      if (moved) {
        var head = quiz.querySelector("#gk-q");
        if (typeof quiz.scrollIntoView === "function") quiz.scrollIntoView({ block: "start" });
        head.focus({ preventScroll: true });
      }
    }

    function showResult(res) {
      var verdict = res.correct ? T.verdictOk : fill(T.verdictNg, { mark: res.q.answer ? "○" : "×" });
      var h = '<div class="result" tabindex="-1"><p class="verdict h-card ' + (res.correct ? "ok" : "ng") + '">' + esc(verdict) + '</p>' +
        '<p class="exp-label">' + esc(T.expLabel) + '</p><p class="exp body">' + esc(res.q[lang].exp) + '</p>' +
        '<p class="exp-label">' + esc(T.jaLabel) + '</p><div class="gk-ja"><p class="body" lang="ja">' + esc(res.q.ja.text) + '</p><p class="body" lang="ja">' + esc(res.q.ja.exp) + '</p></div>';
      var score = "";
      if (res.roundEnd) {
        score = fill(T.resultH, { score: state.score });
        h += '<div class="gk-round"><p class="gk-score h-card">' + esc(score) + '</p><p class="gk-left body">' +
          esc(state.pos >= TOTAL ? T.allDone : fill(T.left, { left: TOTAL - state.pos })) + '</p>' +
          '<button type="button" class="gk-btn gk-again">' + esc(T.again) + '</button></div>';
      } else {
        h += '<button type="button" class="gk-btn gk-next">' + esc(T.next) + '</button>';
      }
      quiz.insertAdjacentHTML("beforeend", h + "</div>");
      status.textContent = score ? verdict + " " + score : verdict;
      var next = quiz.querySelector(".gk-next"), again = quiz.querySelector(".gk-again");
      if (next) next.addEventListener("click", function () { if (!dead) showQuestion(true); });
      if (again) again.addEventListener("click", function () { if (dead) return; sig.fire("again"); showQuestion(true); });
      quiz.querySelector(".result").focus({ preventScroll: true });
    }

    // 「欲しい」: 一度押した端末では、開き直してもお礼の文のまま
    var box = app.querySelector(".gk-want-box");
    function thanks() {
      box.innerHTML = "";
      app.querySelector(".gk-thanks").textContent = T.wantThanks;
    }
    // 押してボタンが消える時は、焦点をお礼の文に移す（開き直しの時は移さない）
    function pressed() {
      if (dead) return;
      sig.want();
      thanks();
      var el = app.querySelector(".gk-thanks");
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }
    if (sig.has("want")) thanks();
    else box.querySelector("button").addEventListener("click", pressed);

    // 「戻る」でページがそのまま戻った時は、保存を読み直して描き直す
    function onShow(e) {
      if (!e.persisted) return;
      takeNewer();
      if (!frozen) state = loadState(store, rand);
      showQuestion(false);
    }
    window.addEventListener("pageshow", onShow);

    showQuestion(false);
    // LP に練習が出た合図。始めた端末（練習ページを含む）には送らない
    if (origin === "lp" && !sig.has("start")) sig.fire("view");

    return { destroy: function () { dead = true; window.removeEventListener("pageshow", onShow); } };
  }

  window.GAIMEN = { render: render, mount: mount, coreHtml: coreHtml, _t: { newDeck: newDeck, loadState: loadState, saveState: saveState, currentRound: currentRound, onAnswer: onAnswer, signalUrl: signalUrl } };
})();
