// お知らせの共有の部品（WEB-N2）。トップ・/news/・ドラパスの LP・Ring Ring Doll の LP が読む。
// 作品ごとの news.json（[{date, ja, en}]）を開いた時に読み、読めなかった作品は控え（data.js の news）で補う。
// 外のサーバーは読まない（同じ場所の news.json だけ）。読み込みのコードはこのファイルの 1 か所だけ。
// 純関数（validate・sort・merge）と読み込み（load）に分けてある。DOM には触らない。単体テスト: tools/proto_tests/news_js.test.js
(function (root) {
  "use strict";
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  var BUCKET_MS = 600000; // news.json の URL に付ける ?t= は 10 分ごとに変わる

  function okRow(r) {
    return !!r && typeof r === "object" && !Array.isArray(r) &&
      typeof r.date === "string" && DATE_RE.test(r.date) &&
      typeof r.ja === "string" && r.ja.trim() !== "" &&
      typeof r.en === "string" && r.en.trim() !== "";
  }
  // 行の一覧から、形の正しい行だけを（コピーして）返す。配列でなければ空
  function validate(rows) {
    var out = [];
    if (!Array.isArray(rows)) return out;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!okRow(r)) continue;
      var c = { date: r.date, ja: r.ja, en: r.en };
      if (typeof r.work === "string") c.work = r.work;
      out.push(c);
    }
    return out;
  }
  // 日付の新しい順。同じ日付は order（作品の並び）→ 元の並び
  function sort(rows, order) {
    order = order || [];
    function idx(w) { var i = order.indexOf(w); return i < 0 ? order.length : i; }
    return rows.map(function (r, n) { return { r: r, n: n }; }).sort(function (a, b) {
      if (a.r.date !== b.r.date) return a.r.date < b.r.date ? 1 : -1;
      return (idx(a.r.work) - idx(b.r.work)) || (a.n - b.n);
    }).map(function (x) { return x.r; });
  }
  // feeds: { 作品の id: 行の配列 | null }。読めた作品はその中身、読めなかった（null・無い・配列でない）作品は fallback の同じ作品の行
  // fallback: [{date, work, ja, en}]。order: 作品の id の並び。返す物は [{date, work, ja, en}] を新しい順にした全件
  function merge(feeds, fallback, order) {
    feeds = feeds || {};
    var fb = validate(fallback);
    var ids = (order || []).slice();
    Object.keys(feeds).forEach(function (k) { if (ids.indexOf(k) < 0) ids.push(k); });
    fb.forEach(function (r) { if (r.work && ids.indexOf(r.work) < 0) ids.push(r.work); });
    var rows = [];
    ids.forEach(function (id) {
      var f = feeds[id];
      if (Array.isArray(f)) {
        validate(f).forEach(function (r) { rows.push({ date: r.date, work: id, ja: r.ja, en: r.en }); });
      } else {
        fb.forEach(function (r) { if (r.work === id) rows.push(r); });
      }
    });
    fb.forEach(function (r) { if (!r.work) rows.push(r); });
    return sort(rows, ids);
  }
  // 1 作品ぶんだけ取り出す（LP 用）
  function forWork(rows, work) {
    return validate(rows).filter(function (r) { return r.work === work; });
  }

  // list: [{work, url}]（url は同じ場所からの相対）。作品ごとに別々に読み、失敗はその作品だけ null にする（全体は止めない）
  // opts: { timeoutMs（既定 3000）, fetchFn（試験用）, now（試験用） }
  function load(list, opts) {
    opts = opts || {};
    var timeoutMs = opts.timeoutMs || 3000;
    var get = opts.fetchFn || (typeof root.fetch === "function" ? function (u, o) { return root.fetch(u, o); } : null);
    var out = {};
    list = Array.isArray(list) ? list : [];
    function one(item) {
      return new Promise(function (resolve) {
        var done = false, ctl = null, timer = 0;
        function finish(v) { if (done) return; done = true; clearTimeout(timer); resolve(v); }
        try {
          if (typeof AbortController === "function") ctl = new AbortController();
          var t = Math.floor((opts.now ? opts.now() : Date.now()) / BUCKET_MS);
          var url = item.url + (String(item.url).indexOf("?") >= 0 ? "&" : "?") + "t=" + t;
          timer = setTimeout(function () { finish(null); try { if (ctl) ctl.abort(); } catch (e) {} }, timeoutMs);
          get(url, { cache: "no-cache", signal: ctl ? ctl.signal : undefined })
            .then(function (res) { if (!res || !res.ok) throw new Error("status"); return res.json(); })
            .then(function (data) {
              if (!Array.isArray(data)) { finish(null); return; }
              var rows = validate(data);
              finish(data.length > 0 && rows.length === 0 ? null : rows);
            })
            .catch(function () { finish(null); });
        } catch (e) { finish(null); }
      }).then(function (rows) { out[item.work] = rows; });
    }
    if (!get) { list.forEach(function (item) { out[item.work] = null; }); return Promise.resolve(out); }
    return Promise.all(list.map(one)).then(function () { return out; });
  }

  var NEWS = { validate: validate, sort: sort, merge: merge, forWork: forWork, load: load };
  if (typeof module === "object" && module && module.exports) module.exports = NEWS;
  else root.NEWS = NEWS;
})(typeof window !== "undefined" ? window : globalThis);
