/* ドラパスの LP の文と事実（DLP-1）。数字は driving_license_app のコードの値。
   記号: \n ＝必ず改行／｜＝文節の切れ目／{…}＝FACTS の値 */
window.DRAPAS_COPY = {
  icon: { src: "assets/icon.png" },
  flags: { guideReady: true, stampBook: true, realShots: true, newIcon: true },
  FACTS: {
    total: 949, stage1Pool: 188,
    quickCount: 10, quickPerDay: 3, weakPerDay: 1, mockPerDay: 1,
    weakDays: [1, 3, 7], weakGraduate: 4, weakSessionMax: 20, focusCount: 10,
    mock1: { q: 50, min: 30, pass: 90 },
    mock2: { q: 95, min: 50, pass: 90, hazard: 5, hazardPt: 2 },
    theory: [10, 16], practical: [12, 19],
    schedulePerDay: 2, boostPerDay: 3, reminderHour: 19,
    checkedOn: "2026 年 11 月", iosMin: "15.1", androidMin: "7.0"
  },
  demo: {
    qId: "1_01_0004", serial: "No.0004", dest: "s2", band: "第二段階 行き", cat: "交通規則",
    text: "トンネル内では、すべての場合において追い越しが禁止されている。",
    answer: false,
    explanation: "車両通行帯のあるトンネル内では追い越しができます。ただし、車両通行帯のないトンネル内では追い越しが禁止されています。「すべての場合」という絶対表現に注意が必要です。"
  },
  enNotice: "This app is available in Japanese only. This page is in Japanese.",
  shots: {
    study: { alt: "アプリの画面：学習のタブ" },
    weak: { alt: "アプリの画面：苦手克服のメニュー" },
    mock: { alt: "アプリの画面：模擬試験の開始" },
    progress: { alt: "アプリの画面：学習進捗" },
    schedule: { alt: "アプリの画面：予定のカレンダー" },
    checklist: { alt: "アプリの画面：チェックリスト" },
    stamps: { alt: "アプリの画面：スタンプ帳" }
  },
  ui: { enlarge: "大きく見る", close: "閉じる" },
  lp: {
    nav: { logo: "ドラパス", guide: "使い方", getW: "アプリを", getMain: "入れる", studio: "Shimmer Studio" },
    top: {
      lead: "普通免許の学科試験アプリ「ドラパス」",
      h: "この問題、\n解けますか？",
      okLabel: "○ はい",
      ngLabel: "× いいえ",
      verdictOk: "正解！",
      verdictNg: "不正解　正解は ×",
      expLabel: "解説",
      after: "こういう問題が、{total} 問。"
    },
    store: {
      short: { ios: "App Store", android: "Google Play" },
      long: { ios: "App Store で見る", android: "Google Play で見る" }
    },
    route: {
      band: "免許 行き",
      h: "教習所から、\n免許まで。",
      body: "学科の勉強と、｜教習の予定を、｜ひとつに。",
      stops: [
        { dest: "s1", band: "第一段階 行き", body: "予定を入れて、｜{quickCount} 問で確かめる。" },
        { dest: "pv", band: "仮免 行き", body: "{mock1.q} 問・{mock1.min} 分の｜模擬試験。" },
        { dest: "s2", band: "第二段階 行き", body: "間違えた問題を、｜出し直す。" },
        { dest: "fn", band: "本免 行き", body: "{mock2.q} 問・{mock2.min} 分の｜模擬試験。" }
      ]
    },
    study: {
      h: "学科の勉強は、\n3 つの入口から",
      cards: [
        { id: "quick", dest: "s1", href: "guide/study/index.html#how-quick",
          name: "クイックテスト", h: "すきま時間に、\n{quickCount} 問だけ。",
          body: "今の段階から {quickCount} 問。｜間違えた時は、｜解説が出ます。" },
        { id: "weak", dest: "s2", href: "guide/study/index.html#how-weak",
          name: "苦手克服", h: "間違えた問題を、\nもう一度。",
          body: "正解するたびに、｜次は {weakDays} 日後。｜{weakGraduate} 回つづけて正解で卒業。" },
        { id: "mock", dest: "pv", href: "guide/study/index.html#how-mock",
          name: "模擬試験", h: "本番と同じ\n問題数と時間で。",
          body: "仮免は {mock1.q} 問・{mock1.min} 分、｜本免は {mock2.q} 問・{mock2.min} 分。｜{mock1.pass} 点以上で合格。" }
      ],
      shotsH: "アプリの画面",
      shots: [ { shot: "study", cap: "学習" }, { shot: "schedule", cap: "予定" }, { shot: "stamps", cap: "スタンプ帳" } ],
      more: "使い方",
      weakNote: "さっきの問題は、ここに入ります。"
    },
    trust: {
      cards: [
        { dest: "ink", band: "照合の記録", h: "{total} 問を、\n国の教則と照合",
          body: "全問を、｜国の「交通の方法に関する教則」と｜突き合わせて｜見直しました。" },
        { dest: "fn", band: "無料の範囲", h: "まずは無料で、\n毎日。",
          body: "クイックテストは 1 日 {quickPerDay} 回、｜苦手克服と模擬試験は 1 日 {weakPerDay} 回、無料。｜動画を見ると、｜回数を増やせます。｜広告が出ます。｜買い切りのプレミアムプランで、｜回数の決まりと広告を外せます。" }
      ],
      priceLink: { text: "くわしく", href: "guide/plan/index.html" }
    },
    // 作品のお知らせの小さなブロックの見出し（WEB-N2。「今日の問から」の手前。中身は R/news/drapas.json）
    news: { h: "お知らせ" },
    get: {
      h: "今日の {quickCount} 問から、\nはじめましょう。",
      guideLink: { text: "くわしい使い方", href: "guide/index.html#cards" },
      support: {
        h: "サポート",
        mail: "メールを送る",
        x: { text: "最新情報は X で", href: "https://x.com/apuridorap59296" },
        privacy: "プライバシーポリシー"
      }
    },
    foot: { official: "正式名: Drive Able Passport", copyright: "© 2026 Shimmer Studio", analytics: "アクセスの記録", analyticsEn: "Site analytics",
      gaimen: { label: "外国の免許を切り替える方へ", links: [ { text: "English", lang: "en", href: "gaimen/en/" }, { text: "Tiếng Việt", lang: "vi", href: "gaimen/vi/" }, { text: "中文", lang: "zh-Hans", href: "gaimen/zh/" } ] } },
    aria: {
      storeNewTab: "ドラパス：{label}（新しいタブで開きます）",
      logo: "ドラパス（Drive Able Passport）ページの先頭へ",
      x: "最新情報は X で（新しいタブで開きます）",
      privacy: "プライバシーポリシー（新しいタブで開きます）",
      more: "{name}の使い方",
      price: "無料の範囲をくわしく",
      nav: "ページの中の移動",
      quizLangs: "問題の言語 / Quiz language",
      demoStatus: { ok: "正解です。答えは「いいえ」。", ng: "不正解です。正解は「いいえ」。" }
    },
    stamp: { ok: "正解", ng: "×" },
    // 問題の言語の切り替え（計画 32 P3）。その言語での呼び名
    quizLangs: [ { id: "ja", lang: "ja", name: "日本語" }, { id: "en", lang: "en", name: "English" }, { id: "vi", lang: "vi", name: "Tiếng Việt" }, { id: "zh", lang: "zh-Hans", name: "中文（简体）" } ]
  },
  guide: {
    kicker: "使い方",
    nav: {
      aria: "使い方のページ",
      barAria: "サイトの移動",
      logoAria: "ドラパス（Drive Able Passport）の紹介へ",
      pagerAria: "前と次のページ",
      prevTpl: "← 前へ：{label}",
      nextTpl: "次へ：{label} →",
      nextLp: "紹介のページへ →",
      nextKicker: "次へ",
      back: "紹介に戻る",
      toc: "このページの項目",
      stepsLabel: "押す順番",
      rulesLabel: "決まり",
      pages: [
        { page: "start",  dest: "s1",  label: "はじめに",         href: "guide/index.html",        blurb: "入れた直後の 3 つの手順" },
        { page: "study",  dest: "s2",  label: "学科の勉強",       href: "guide/study/index.html",  blurb: "クイックテスト・苦手克服・模擬試験の使い方" },
        { page: "school", dest: "pv",  label: "教習の管理",       href: "guide/school/index.html", blurb: "スケジュールとチェックリストの使い方" },
        { page: "plan",   dest: "fn",  label: "無料とプレミアム", href: "guide/plan/index.html",   blurb: "無料でできること、動画と買い切りのこと" },
        { page: "faq",    dest: "ink", label: "よくある質問",     href: "guide/faq/index.html",    blurb: "困った時は、まずここ" }
      ]
    },
    end: { h: "アプリを入れる" },
    pages: {
      start: {
        h: "入れたら、\nまずこの 3 つ",
        lead: "ドラパスは、｜普通免許の学科試験の勉強と、｜教習の予定の管理ができる｜アプリです。",
        steps: [
          { id: "how-stage", dest: "s1", h: "段階を選ぶ",
            body: "ホームの右上にある段階の名前を押して、｜今の段階（第一段階か第二段階）を｜選びます。｜出る問題が変わります。" },
          { dest: "s2", h: "クイックテストを 1 回",
            body: "下の「学習」→「クイックテスト」。｜{quickCount} 問で、今の力が分かります。",
            more: { label: "クイックテストの使い方", href: "guide/study/index.html#how-quick" } },
          { dest: "pv", h: "次の教習を 1 つ入れる",
            body: "下の「予定」→ 日を選ぶ →「予定を追加」。｜次の教習の日と時刻を入れておきます。",
            more: { label: "スケジュールの使い方", href: "guide/school/index.html#how-schedule" } }
        ],
        tail: "ここまでで、5 分ほど。｜通学の電車、教習の待ち時間など、｜開く時を 1 つ決めておくと続きます。",
        stampLine: "最初の 1 問に答えると、スタンプ帳に 1 つ目のスタンプが押されます。",
        tocH: "くわしい使い方",
        tocLead: "知りたい機能から読めます。"
      },
      study: {
        h: "学科の勉強",
        lead: "問題を解く入口は 3 つ。｜どれも、下の「学習」から始められます。",
        items: [
          { id: "how-quick", shot: "study", name: "クイックテスト", say: "すきま時間に、{quickCount} 問だけ。",
            steps: ["下の「学習」を押す", "「クイックテスト」を押す", "「○ はい」「× いいえ」か、4 つの中から選ぶ"],
            rules: ["今の段階の問題から、{quickCount} 問を出します。",
                    "間違えた時は、解説が出ます。",
                    "間違えた問題は、自動で「苦手克服」に入ります。",
                    "無料では 1 日 {quickPerDay} 回まで。",
                    "始めると、途中でやめても、その日の 1 回と数えます。"] },
          { id: "how-weak", shot: "weak", name: "苦手克服", say: "間違えた問題を、日をあけてもう一度。",
            steps: ["下の「学習」を押す", "「苦手克服」を押す", "「間違えた問題」を選ぶ"],
            stair: ["間違えた日", "1 日後", "3 日後", "7 日後", "卒業"],
            stairNote: "正解するたびに、右へ進みます。",
            rules: ["クイックテストと模擬試験で間違えた問題が、ここに入ります。入ったその日から出し直せます。",
                    "正解するたびに、次に出る日が先へ進みます（{weakDays} 日後）。{weakGraduate} 回つづけて正解すると卒業です。",
                    "途中で間違えると、最初からやり直しです（次は翌日）。卒業するまで、何度でも出てきます。",
                    "1 回に出るのは {weakSessionMax} 問まで。",
                    "正解率の低い 2 つの分野が、「注力すべき分野1」「注力すべき分野2」として出ます。選んだ方から {focusCount} 問を出します。",
                    "無料では、「間違えた問題」と「注力すべき分野」を合わせて 1 日 {weakPerDay} 回まで（その日に出す問題が無い時は、回数は減りません）。"] },
          { id: "how-mock", shot: "mock", name: "模擬試験", say: "本番と同じ問題数と時間で、力だめし。",
            steps: ["下の「学習」を押す", "「模擬試験」を押す", "内容を確かめて「試験を開始する」を押す"],
            big: [ { label: "第一段階（仮免）", value: "{mock1.q} 問・{mock1.min} 分" },
                   { label: "第二段階（本免）", value: "{mock2.q} 問・{mock2.min} 分" },
                   { label: "どちらも（100 点満点）", value: "{mock1.pass} 点以上で合格" } ],
            rules: ["問題数・制限時間・合格の点数を、本番の学科試験に合わせています。",
                    "第二段階は、危険予測の問題（1 問 {mock2.hazardPt} 点）が {mock2.hazard} 問入ります。",
                    "解説を読んでいる間は、時計が止まります。",
                    "間違えた問題は、「苦手克服」に入ります。",
                    "無料では 1 日 {mockPerDay} 回まで。途中でやめても、その日の 1 回を使ったことになります。時間のある時に始めてください。"] },
          { id: "how-progress", shot: "progress", name: "学習進捗", say: "どこまで進んだかを、数字で。",
            steps: ["下の「学習進捗」を押す"],
            rules: ["正解率・答えた問題の数・学習時間が見られます。",
                    "得意分野と、注力すべき分野が分かります。"] },
          { id: "how-reminder", name: "学習のリマインド", say: "開かなかった日の夜に、お知らせ。",
            steps: ["下の「設定」を押す", "「通知」をオンにする", "通知の許可を選ぶ"],
            rules: ["通知をオンにした方に、開かなかった日の夜 {reminderHour} 時に、1 日 1 回までお知らせします。",
                    "開かない日が続くと、間をあけてお知らせします。",
                    "「学習」の画面の上に「学習のリマインドを受け取りますか？」のカードが出ることがあります。「受け取る」を選んでもオンになります。",
                    "設定の「通知」で、いつでも止められます。"] }
        ]
      },
      school: {
        h: "教習の管理",
        lead: "次の教習がいつか、あと何時限かを、｜ここで見られます。",
        items: [
          { id: "how-schedule", shot: "schedule", name: "スケジュール", say: "次の教習は、いつ？",
            steps: ["下の「予定」を押す", "日を選んで「予定を追加」を押す", "予定の種類と時刻を選んで「保存」を押す"],
            rules: ["学科・技能の教習や、試験の予定を入れておけます。",
                    "予定の右の ✓ を押して完了にすると、技能はチェックリストの数が 1 つ進みます。",
                    "無料では、学科・技能・その他の予定を、それぞれ 1 日に {schedulePerDay} 件まで新しく作れます（作った日で数えます）。",
                    "試験や勉強の予定は、数の決まりがありません。"] },
          { id: "how-calendar", name: "端末カレンダー連携", say: "いつものカレンダーにも、教習の予定を。",
            steps: ["下の「設定」を押す", "「端末カレンダー連携」をオンにする", "カレンダーへの許可を選ぶ"],
            rules: ["オンにすると、ドラパスに入れた予定が、端末のカレンダーにも入ります。オフにすると、端末のカレンダーから消えます。",
                    "許可は、端末の設定からいつでも変えられます。"] },
          { id: "how-checklist", shot: "checklist", name: "チェックリスト", say: "あと何時限？ が、ひと目で。",
            steps: ["下の「チェック」を押す", "学科は、受けた時限の行を押してチェックする", "技能は、「タップで編集」のカードを押して、終わった数を入れる"],
            rules: ["アプリのチェックリストは、第一段階が学科 {theory.0}・技能 {practical.0} 時限、第二段階が学科 {theory.1}・技能 {practical.1} 時限です。",
                    "実際の時限の数は、教習所の案内で確かめてください。",
                    "段階ごとの進み具合が、割合で見えます。"] },
          { id: "how-result", name: "試験の結果", say: "本番の結果も、残しておけます。",
            steps: ["ホームの「試験の結果」を押す", "試験の種類と結果を選ぶ", "「記録する」を押す"],
            rules: ["本番の仮免・本免の結果を記録できます。",
                    "仮免に合格したら、そのまま第二段階の学習に切り替えられます。"] }
        ]
      },
      plan: {
        h: "無料とプレミアム",
        lead: "基本の機能は無料です。｜回数の決まりと、外し方をまとめました。",
        table: {
          id: "price", name: "無料とプレミアムのちがい",
          head: ["", "無料", "プレミアム"],
          rows: [
            ["クイックテスト", "1 日 {quickPerDay} 回", "決まりなし"],
            ["苦手克服", "1 日 {weakPerDay} 回", "決まりなし"],
            ["模擬試験", "1 日 {mockPerDay} 回", "決まりなし"],
            ["予定の作成", "種類ごとに 1 日 {schedulePerDay} 件", "決まりなし"],
            ["広告", "出ます", "出ません"],
            ["そのほかの機能", "使えます", "使えます"]
          ],
          notes: ["無料の時は、画面の中や下の広告と、テストを終えた時などの区切りの広告が出ます。",
                  "回数は、日本時間の午前 0 時に元に戻ります。",
                  "予定の種類は、学科・技能・その他の 3 つ。試験や勉強の予定は、数の決まりがありません。",
                  "プレミアムは、買い切りのプレミアムプランのことです。"]
        },
        items: [
          { id: "how-boost", name: "動画で回数を増やす", say: "今日もう少し続けたい時に。",
            steps: ["回数を使い切ると、案内が出る", "「リワード広告を見る」を選ぶ（短い動画が流れます）", "見終わると、回数が増える"],
            rules: ["自分で選んで動画を見ると、その日の回数を増やせます。",
                    "テストと予定で、それぞれ 1 日 {boostPerDay} 本まで。",
                    "増えた分は、その日のうちだけ（日本時間の午前 0 時に戻ります）。"] },
          { id: "how-premium", name: "プレミアムプラン", say: "月額ではなく、買い切りです。",
            steps: ["下の「設定」を押す", "「プレミアムプラン」を押す", "内容を確かめて「プレミアムプランを購入」を押す"],
            rules: ["テストの回数と、予定の作成の数の決まりが無くなり、広告が表示されなくなります。",
                    "値段は、アプリの「設定」→「プレミアムプラン」に表示されます。",
                    "機種を変えた時は、同じ Apple ID／Google アカウントなら、「設定」→「購入の復元」で戻せます。",
                    "iPhone と Android の間では、引き継げません。"] }
        ]
      },
      faq: {
        h: "よくある質問",
        lead: "困った時は、まずここを見てください。",
        faqH: "質問と答え",
        faqs: [
          { id: "q-money", q: "お金はかかりますか？",
            a: "基本の機能は無料で使えます。1 日に使える回数に決まりがあり、動画を見て増やすか、買い切りのプレミアムプランで決まりを外せます。",
            more: { label: "無料とプレミアム", href: "guide/plan/index.html" } },
          { id: "q-license", q: "二輪や大型の免許にも使えますか？",
            a: "ドラパスは、普通免許の学科試験に向けたアプリです。二輪や大型の免許の学科試験に向けては作っていません。" },
          { id: "q-stage", q: "第一段階と第二段階で、何が変わりますか？",
            a: "出る問題が変わります。第一段階は {stage1Pool} 問、第二段階は {total} 問から出ます。模擬試験の問題数と時間も変わります。" },
          { id: "q-category", q: "分野を選んで勉強できますか？",
            a: "すべての分野から選ぶ画面はありません。かわりに、苦手克服に、正解率の低い 2 つの分野が「注力すべき分野1」「注力すべき分野2」として出ます。どちらかを選んで解けます。" },
          { id: "q-explain", q: "解説はいつ出ますか？",
            a: "間違えた時に出ます。" },
          { id: "q-limit", q: "今日の回数を使い切りました。",
            a: "日本時間の午前 0 時に、回数が元に戻ります。その日のうちに続けたい時は、動画を見て増やすか、プレミアムプランをご利用ください（動画で増やした分も午前 0 時に戻ります）。",
            more: { label: "動画で回数を増やす", href: "guide/plan/index.html#how-boost" } },
          { id: "q-notify", q: "通知を止めたい。",
            a: "設定の「通知」で止められます。" },
          { id: "q-restore", q: "機種を変えました。プレミアムはどうなりますか？",
            a: "同じ Apple ID／Google アカウントなら、設定の「購入の復元」で戻せます。iPhone と Android の間では引き継げません。" },
          { id: "q-data", q: "機種を変えたら、学習の記録は引き継げますか？",
            a: "学習の記録（進み具合・苦手・予定・チェックリスト）は、端末の中に保存しています。アプリの中に、記録を別の機種へ移す仕組みはありません。" },
          { id: "q-device", q: "どの端末で使えますか？",
            a: "iPhone・iPad（iOS {iosMin} 以上）と Android（{androidMin} 以上）で使えます。日本語のアプリです。" }
        ],
        items: [
          { id: "how-report", name: "問題を報告", say: "おかしいと思ったら、その場で。",
            steps: ["問題に答える", "「問題を報告」を押す"],
            rules: ["出題する全問を、国の「交通の方法に関する教則」と 1 問ずつ突き合わせて見直しています。",
                    "それでも、問題や解説がおかしいと思ったら、「問題を報告」から送ってください。確かめて、必要なら直します。"] },
          { id: "how-law", name: "最近の法改正のまとめ", say: "最近の改正を、まとめて確認。",
            steps: ["下の「設定」を押す", "「その他」の「最近の法改正のまとめ」を押す"],
            rules: ["最近の主な改正を、施行日つきで読めます。",
                    "アプリの一覧は、改正のあらましです。正確な内容は、警察庁や都道府県警察の案内、最新の教本で確かめてください。"] },
          { id: "how-settings", name: "設定", say: "見た目と音を、好みに。",
            steps: ["下の「設定」を押す"],
            rules: ["ダークモードにできます。",
                    "効果音（SE）と BGM の音量を変えられます。",
                    "通知と、端末カレンダー連携を切り替えられます。"] },
          { id: "how-stamp", flag: "stampBook", shot: "stamps", name: "スタンプ帳", say: "節目で、スタンプが 1 つ。",
            steps: ["下の「学習進捗」を押す", "「スタンプ帳を見る」を押す"],
            rules: ["はじめての 1 問、模擬試験の合格、本番の合格など、節目は 7 つ。そのたびにスタンプが 1 つ押されます。",
                    "続けた日数で消えるスタンプはありません。",
                    "無料でも、7 つ全部を集められます。"] }
        ]
      }
    }
  }
};
