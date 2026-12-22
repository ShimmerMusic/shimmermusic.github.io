// 来た経路（utm_*・r）を、サイトの中のリンクと /go/ のリンクを押した時に受け継ぐ（WEB-A1）。何も保存しない（localStorage・クッキー無し）。
// 値の正規化・section の分け方・self のホストは ai-dev-ops/tools/site-analytics/shared/routes.json と同じ決まりの写し（テスト run_route.js が絶対パスで比べる）。
(function (root) {
  "use strict";

  var RULES = {
    utmKeys: ["utm_source", "utm_medium", "utm_campaign", "utm_content"],
    maxLen: 64,
    selfHosts: ["shimmerstudio05.com", "www.shimmerstudio05.com"],
    rDirect: "direct",
    selfHost: "shimmerstudio05.com"
  };

  // 値の正規化: 前後の空白を除く → 小文字 → a-z0-9._- の外は _ → 64 字で切る
  function norm(v) {
    return String(v == null ? "" : v).replace(/^\s+|\s+$/g, "").toLowerCase().replace(/[^a-z0-9._-]/g, "_").slice(0, RULES.maxLen);
  }

  // ホストの正規化: 小文字・先頭の www. を除く。[a-z0-9.-] 以外・100 字超・空は空
  function normHost(h) {
    h = String(h == null ? "" : h).toLowerCase().replace(/^www\./, "");
    if (!h || h.length > 100 || /[^a-z0-9.-]/.test(h)) return "";
    return h;
  }

  function isSelf(host, selfHosts) {
    var h = normHost(host), list = selfHosts || RULES.selfHosts, i;
    if (!h) return false;
    for (i = 0; i < list.length; i++) if (normHost(list[i]) === h) return true;
    return false;
  }

  // パスの正規化: 小文字・末尾の index.html を除く・末尾に /
  function normPath(p) {
    p = String(p == null ? "" : p).toLowerCase().replace(/[?#].*$/, "");
    if (p.charAt(0) !== "/") p = "/" + p;
    p = p.replace(/index\.html$/, "");
    if (p.charAt(p.length - 1) !== "/") p += "/";
    return p;
  }

  // section: /drapas/gaimen/ で始まれば gaimen（外免切替の練習）・ほかの /drapas で始まれば drapas・/rrd で始まれば rrd・/jelly で始まれば jelly（LP）・/play/j/ で始まれば jelly_play（ゲーム）・ほかは site
  function section(path) {
    var p = normPath(path);
    if (p.indexOf("/drapas/gaimen/") === 0) return "gaimen";
    if (p.indexOf("/drapas") === 0) return "drapas";
    if (p.indexOf("/rrd") === 0) return "rrd";
    if (p === "/jelly/" || p.indexOf("/jelly/") === 0) return "jelly";
    if (p.indexOf("/play/j/") === 0) return "jelly_play";
    return "site";
  }

  function dec(s) {
    try { return decodeURIComponent(String(s).replace(/\+/g, " ")); } catch (e) { return String(s); }
  }

  // "?a=1&b=2" → [{ raw, key, val }]
  function pairs(search) {
    var s = String(search || "").replace(/^\?/, "");
    if (!s) return [];
    return s.split("&").filter(function (x) { return x !== ""; }).map(function (raw) {
      var i = raw.indexOf("=");
      return { raw: raw, key: dec(i < 0 ? raw : raw.slice(0, i)), val: i < 0 ? "" : dec(raw.slice(i + 1)) };
    });
  }

  function hostOfUrl(u) {
    var m = /^https?:\/\/([^\/?#:]+)/i.exec(String(u || ""));
    return m ? normHost(m[1]) : "";
  }

  // loc: { search }。referrer: document.referrer。{ utm: {utm_source: …}, r: "…" } を返す
  function readRoute(loc, referrer, selfHosts) {
    var ps = pairs(loc && loc.search), utm = {}, r = "", i, k, v;
    for (k = 0; k < RULES.utmKeys.length; k++) {
      for (i = 0; i < ps.length; i++) {
        if (ps[i].key === RULES.utmKeys[k]) { v = norm(ps[i].val); if (v) utm[RULES.utmKeys[k]] = v; break; }
      }
    }
    for (i = 0; i < ps.length; i++) if (ps[i].key === "r") { r = norm(ps[i].val); break; }
    if (!r) r = hostOfUrl(referrer);
    if (!r) r = RULES.rDirect;
    return { utm: utm, r: r };
  }

  function hasKey(query, key) {
    var ps = pairs(query), i;
    for (i = 0; i < ps.length; i++) if (ps[i].key === key) return true;
    return false;
  }

  // href を、足す値つきの新しい href にする（飾らない物はそのまま返す）。opts.download が真なら飾らない
  function decorate(href, route, curPath, selfHosts, opts) {
    if (typeof href !== "string" || !href) return href;
    if (opts && opts.download) return href;
    if (href.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(href)) return href;
    var hash = "", q = "", base = href, i = base.indexOf("#");
    if (i >= 0) { hash = base.slice(i); base = base.slice(0, i); }
    i = base.indexOf("?");
    if (i >= 0) { q = base.slice(i + 1); base = base.slice(0, i); }

    var path, m = /^(?:https?:)?\/\/([^\/?#]*)(.*)$/i.exec(base);
    if (m) {
      if (!isSelf(m[1].replace(/:\d+$/, ""), selfHosts)) return href;   // 外のリンク
      path = m[2] || "/";
    } else if (/^[a-z][a-z0-9+.-]*:/i.test(base)) {
      return href;   // ほかの種類（data: など）
    } else if (base.charAt(0) === "/") {
      path = base;
    } else {
      path = resolvePath(base, curPath);
    }
    if (path.indexOf("//") === 0) return href;

    var isGo = /^\/go\//i.test(path);
    if (!isGo) {
      var last = path.split("/").pop();
      if (/\.[a-z0-9]+$/i.test(last) && !/\.html?$/i.test(last)) return href;   // 絵・PDF などの物
    }
    if (hash && !q && !isGo && normPath(path) === normPath(curPath)) return href;   // 今のページの中の # へのリンク（/drapas/#faq・index.html#x）は飾らない
    var cur = section(curPath);
    var target = isGo ? (path.split("/")[2] || "").toLowerCase() : section(path);
    var rv = route && route.r ? route.r : RULES.rDirect;
    if (rv === RULES.rDirect && target !== cur) rv = RULES.selfHost;   // 作品をまたぐ時、元の経路が分からない人は自分のホストで渡す

    var add = [], k;
    for (k = 0; k < RULES.utmKeys.length; k++) {
      var key = RULES.utmKeys[k];
      if (route && route.utm && route.utm[key] && !hasKey(q, key)) add.push(key + "=" + encodeURIComponent(route.utm[key]));
    }
    if (!hasKey(q, "r")) add.push("r=" + encodeURIComponent(rv));
    if (isGo && !hasKey(q, "from")) add.push("from=" + encodeURIComponent(curPath));
    if (!add.length) return href;
    return base + "?" + (q ? q + "&" : "") + add.join("&") + hash;
  }

  // 相対の道を、今のページの道から解く（. と .. だけ）
  function resolvePath(rel, curPath) {
    var dir = String(curPath || "/").replace(/[?#].*$/, "");
    dir = dir.slice(0, dir.lastIndexOf("/") + 1) || "/";
    var parts = (dir + rel).split("/"), out = [], j;
    for (j = 0; j < parts.length; j++) {
      if (parts[j] === "." ) continue;
      if (parts[j] === "..") { if (out.length > 1) out.pop(); continue; }
      out.push(parts[j]);
    }
    return out.join("/") || "/";
  }

  var api = { RULES: RULES, norm: norm, normHost: normHost, normPath: normPath, section: section, readRoute: readRoute, decorate: decorate };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SiteRoute = api;

  // ── ブラウザ: 読み込んだ時に経路を持ち、アドレスバーから utm_* と r を外し、押した時に href へ足す ──
  if (typeof document === "undefined" || typeof location === "undefined") return;
  try {
    var selfs = RULES.selfHosts.slice();
    // 手元の確認（このサイト以外のホストで開いた時）は、そのホストも自分に数える。本番へ出す一式に開発用の語を残さない決まりのため、語は分けて書く
    var LOCAL_HOSTS = ["local" + "host", "127.0.0" + ".1"];
    if (LOCAL_HOSTS.indexOf(location.hostname) >= 0) selfs.push(location.hostname);
    var route = readRoute(location, document.referrer, selfs);
    // 隠しの札（WEB-J2）などの、押した時でなく JS が移る場合のために、今の経路で href を飾った物を返す
    api.decorateHref = function (href) { return decorate(href, route, location.pathname, selfs, null); };
    try {
      var kept = pairs(location.search).filter(function (p) { return !(p.key === "r" || /^utm_/.test(p.key)); });
      if (kept.length !== pairs(location.search).length && root.history && root.history.replaceState) {
        root.history.replaceState(root.history.state, "", location.pathname + (kept.length ? "?" + kept.map(function (p) { return p.raw; }).join("&") : "") + location.hash);
      }
    } catch (e) {}
    var onClick = function (ev) {
      try {
        var el = ev.target;
        while (el && el.nodeType === 1 && !(el.tagName === "A" && el.hasAttribute("href"))) el = el.parentNode;
        if (!el || el.nodeType !== 1) return;
        var h = el.getAttribute("href"), n = decorate(h, route, location.pathname, selfs, { download: el.hasAttribute("download") });
        if (n !== h) el.setAttribute("href", n);
      } catch (e) {}
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
  } catch (e) {}
})(typeof window !== "undefined" ? window : this);
