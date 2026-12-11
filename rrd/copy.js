// Ring Ring Doll LP copy
// 文はゲームの中で出る言葉そのまま（出典はノートの表）。日本語の記号（ノート §1.1）: "\n" ＝改行／"\n\n" ＝段落／"｜" ＝折れてもよい所（画面には出ない）。
// ノートに無い欄（img・id・card・frame・unknown・still・sprite）は、絵の置き方のためだけの値。
window.RRD_COPY = {
  title: { en: "Ring Ring Doll", ja: "Ring Ring Doll" },
  hero: {
    call: { en: "Hello? It's Ohina.\nI'm right behind you…", ja: "もしもし、わたし、Ohina。\nいま、あなたの｜後ろにいるの…" },
    soon: { en: "Coming soon to CrazyGames", ja: "CrazyGames で公開準備中" },
    meta: { en: "A browser game · English & Japanese", ja: "ブラウザで遊べるゲーム・｜日本語と英語" }
  },
  nav: { back: { en: "Shimmer Studio", ja: "Shimmer Studio" } },
  story: {
    h: { en: "Story", ja: "ものがたり" },
    items: [
      { img: "assets/op/op1.jpg", text: { en: "A forgotten doll fades away.", ja: "わすれられた人形は、｜きえてしまう。" } },
      { img: "assets/op/op2.jpg", text: { en: "So I want to be remembered.\nBut a doll must never be seen moving.", ja: "だから、｜おぼえてもらいたい。\nでも人形は、｜動くところを｜見られてはいけない。" } },
      { img: "assets/op/op3.jpg", text: { en: "So I call again today.\nHello, this is Ohina. Will you be my friend?", ja: "だから今日も｜電話をかける。\nもしもし、わたしOhina。\nおともだちに｜なって？" } }
    ]
  },
  how: {
    h: { en: "How to Play", ja: "あそびかた" },
    steps: [
      { fx: { en: "RIIIING!!", ja: "リリリリン!!" },
        t: { en: "Hold to call", ja: "押しつづけて、電話" },
        b: { en: "Hold Space (or the Call button) to call. Closer fills faster.", ja: "Space（または｜電話ボタン）を｜押し続けて｜呼び出そう。\n近いほど｜速くたまる" } },
      { fx: { en: "W-who...?", ja: "だ、だれ…？" },
        t: { en: "Freeze before they turn", ja: "振り向かれる前に、止まる" },
        b: { en: "Let go and stand still, and you're just a doll. No one notices", ja: "電話を離して｜止まっていれば｜ただの人形。\n見つからない" } },
      { fx: { en: "Nice to meet you!", ja: "はじめまして！" },
        t: { en: "Bump them from behind", ja: "後ろから、あいさつ" },
        b: { en: "When the gauge is full, bump them from behind or the side!", ja: "ゲージが｜いっぱいに｜なったら、\n後ろか横から｜ぶつかって｜あいさつ！" } }
    ],
    video: { en: "Gameplay: Ohina phones a townsperson, freezes, then greets them from behind.", ja: "遊んでいる所: Ohina が町の人に電話をかけ、止まり、後ろからあいさつする。" },
    play: { en: "Play the clip", ja: "動画を再生" },
    pause: { en: "Pause the clip", ja: "動画を止める" }
  },
  book: {
    h: { en: "The Town Phone Book", ja: "町の電話帳" },
    b: { en: "60 townsfolk, each with their own quirks.\nThe more they remember you, the fancier their page gets.", ja: "町の人は 60 人。｜くせは人それぞれ。\nおぼえてもらうほど、｜ページが豪華になる。" },
    unknown: { en: "???", ja: "???" },
    // 並べる順は計画 §5.7 の表（左のページの上の段の左から）。card ＝札の地、frame ＝枠の絵、unknown ＝まだ出会っていない人（形だけ）
    people: [
      { id: "n04", card: "black", frame: null, name: { en: "Takuya Suzuki", ja: "鈴木 たくや" }, job: { en: "Bank clerk", ja: "銀行員" } },
      { id: "n12", card: "black", frame: null, name: { en: "Akari Matsumoto", ja: "松本 あかり" }, job: { en: "Bookseller", ja: "書店員" } },
      { id: "n08", card: "black", frame: null, unknown: true },
      { id: "n20", card: "white", frame: null, name: { en: "Hina Hashimoto", ja: "橋本 ひな" }, job: { en: "Middle schooler", ja: "中学生" } },
      { id: "n27", card: "white", frame: null, name: { en: "Jin Hasegawa", ja: "長谷川 じん" }, job: { en: "PE teacher", ja: "体育の先生" } },
      { id: "n32", card: "yellow", frame: null, name: { en: "Misaki Aoki", ja: "青木 みさき" }, job: { en: "Hairdresser", ja: "美容師" } },
      { id: "n36", card: "yellow", frame: null, name: { en: "Sho Ota", ja: "太田 しょう" }, job: { en: "Realtor", ja: "不動産屋" } },
      { id: "n41", card: "yellow", frame: "plain", name: { en: "Gen Nakano", ja: "中野 げん" }, job: { en: "Postal worker", ja: "郵便局員" } },
      { id: "n48", card: "yellow", frame: "plain", name: { en: "Suekichi Nakayama", ja: "中山 すえきち" }, job: { en: "Bonsai grower", ja: "盆栽家" } },
      { id: "n55", card: "yellow", frame: "gold", name: { en: "Yoshie Maruyama", ja: "丸山 よしえ" }, job: { en: "Rice shop owner", ja: "米屋のおかみ" } },
      { id: "n60", card: "yellow", frame: "gold", name: { en: "Shun Arai", ja: "新井 しゅん" }, job: { en: "Train-loving kid", ja: "電車が好きな小学生" } },
      { id: "n15", card: "black", frame: null, unknown: true }
    ]
  },
  dolls: {
    h: { en: "The Doll Case", ja: "人形のケース" },
    b: { en: "Six kinds of dolls, 24 looks.\nEach doll moves its own way and plays its own take on the theme.", ja: "人形は 6 種、｜姿は 24。\n人形ごとに、｜動きも曲も変わる。" },
    // still ＝後ろの大きな影の立ち絵、sprite ＝中央の歩く時の絵
    items: [
      { id: "red", still: "assets/stills/ohina_red.webp", sprite: "assets/chars/ohina_front.png", name: { en: "Red kimono", ja: "赤い着物" } },
      { id: "french", still: "assets/stills/ohina_french.webp", sprite: "assets/chars/ohina_french_front.png", name: { en: "French Doll", ja: "フランス人形" } },
      { id: "nuigurumi", still: "assets/stills/ohina_nuigurumi.webp", sprite: "assets/chars/ohina_nuigurumi_front.png", name: { en: "Plush Bear", ja: "ぬいぐるみ" } },
      { id: "matryoshka", still: "assets/stills/ohina_matryoshka.webp", sprite: "assets/chars/ohina_matryoshka_front.png", name: { en: "Matryoshka", ja: "マトリョーシカ" } },
      { id: "haniwa", still: "assets/stills/ohina_haniwa.webp", sprite: "assets/chars/ohina_haniwa_front.png", name: { en: "Haniwa", ja: "埴輪" } },
      { id: "tin", still: "assets/stills/ohina_tin.webp", sprite: "assets/chars/ohina_tin_front.png", name: { en: "Tin Soldier", ja: "ブリキの兵隊" } }
    ]
  },
  wonders: {
    h: { en: "Wonders", ja: "ふしぎ" },
    b: { en: "Some only show up in the rain. Some only when it's clear.\nStand still nearby, and you might meet one.", ja: "雨の日にだけ、｜晴れの日にだけ、｜出会うふしぎがいる。\nそばで｜じっとしていると、｜会えるかもしれない。" },
    items: [
      { img: "assets/wonders/amefuri.png", name: { en: "Rain Boy", ja: "雨降小僧" } },
      { img: "assets/wonders/azuki.png", name: { en: "The Bean-Washing Sound", ja: "小豆を洗う音" } },
      { img: "assets/wonders/bakedanuki.png", name: { en: "Shapeshifting Tanuki", ja: "化け狸" } },
      { img: "assets/wonders/chochinobake.png", name: { en: "Lantern Spook", ja: "提灯お化け" } },
      { img: "assets/wonders/hitotsume.png", name: { en: "One-Eyed Boy", ja: "一つ目小僧" } }
    ]
  },
  // みどころ 3 つの区画の見出し（読み上げ用。画面には出さない。WEB-P8・ノート §8c 第 17 版）
  feat: { h: { en: "Features", ja: "特徴" } },
  // 小さな絵・動画を大きく開くボタンの読み上げと、閉じるボタン（WEB-P8）
  ui: {
    enlarge: { en: "View larger", ja: "大きく見る" },
    close: { en: "Close", ja: "閉じる" }
  },
  // 作品のお知らせの小さなブロックの見出し（WEB-N2。おわりの区画の中。お知らせの中身は R/news/rrd.json）
  news: { h: { en: "News", ja: "お知らせ" } },
  end: {
    say: { en: "Please, don't forget me. Promise?", ja: "どうか、｜忘れないでくださいね" },
    tone: { en: "A little creepy, very silly. One day takes about 7 minutes.", ja: "ちょっと不気味で、｜だいぶおかしい。\n一日は約 7 分。" },
    mail: { h: { en: "Feedback", ja: "ご感想・お問い合わせ" } }
    // フッタは「© 2026 Shimmer Studio」だけ（index.html に書く）。end.credit はノート第 18 版でやめた（WEB-P8e）
  }
};
