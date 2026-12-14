// Jelly Fridge LP copy
window.JELLY_COPY = {
  title: { ja: "ゼリーのれいぞうこ（仮）", en: "Jelly Fridge (working title)" },
  line: { ja: "プルルンっと開発中", en: "Jiggling in development" },
  play: { ja: "あそぶ", en: "Play" },
  playNote: { ja: "合言葉が要ります", en: "Passphrase required" },
  forget: { ja: "この端末の鍵を消す", en: "Forget the key on this device" },
  back: { ja: "← Shimmer Studio", en: "← Shimmer Studio" },
  close: { ja: "閉じる", en: "Close" },
  enlarge: { ja: "大きく見る", en: "View larger" },
  analytics: { ja: "アクセスの記録", en: "Site analytics" },
  // 絵のファイル名 → ?v= に付ける中身のハッシュ（build が dist の copy.js にだけ書く。元は空＝付けない。同じ名前で絵を差し替えても古い絵が残らないように）
  imgv: {"dex_en.jpg":"fe62d844","dex_ja.jpg":"9e71aa21","home_en.jpg":"2c9a1a2d","home_ja.jpg":"a8ba4673","play_en.jpg":"9beffbc2","play_ja.jpg":"57927a5c"},
  // 絵（遊ぶ版の撮影。w・h は画像の大きさ）。主役 1 枚＋小さい 2 枚。ファイル名の _ja・_en は言葉ごと
  shots: [
    { id: "home", w: 760, h: 640, name: { ja: "ホーム", en: "Home" } },
    { id: "play", w: 800, h: 455, name: { ja: "あそんでいる画面", en: "In a round" } },
    { id: "dex", w: 800, h: 455, name: { ja: "図鑑", en: "Collection" } }
  ]
};
