{
  const release = "https://aeonmobile.jp/news/release_261207_01/",
    table = "https://aeonmobile.jp/common/js/planprice_data_2.js";
  for (const a of plans.filter((p) => p.c === ion)) {
    const [g, f] = a.versions.at(-1)[1][0],
      senior = a.n.includes("やさしい");
    if (g === 0.2) continue;
    if (senior) {
      a.note =
        "契約者本人が60歳以上。高速時の下り上限は" +
        (g === 20
          ? "1Mbps。"
          : "2025年9月下旬から500kbps→1Mbpsに改善。切替日は要確認。");
      a.refs.push("https://aeonmobile.jp/news/release_250808_01/");
    }
    const added = senior
      ? g === 20
      : g > 20 && (g % 10 !== 0 || (g > 100 && g % 50 !== 0));
    if (added) {
      a.start = a.open = a.versions[0][0] = "2026-12-21";
      a.note +=
        " 新規は2026/12/21から。既存の変更は同日以降申込、2027年1月利用分から。";
      a.refs.push(release);
    } else if (senior || g >= 30) {
      if (!a.refs.includes(22)) a.refs.push(22);
      a.start = a.versions.at(-1)[0] = "2024-04-01";
      if (g >= 30 && g <= 50) {
        a.revision = true;
        if (a.versions.length === 1)
          a.versions.unshift([null, [[g, f + (g - 20) * 55]]]);
      } else {
        a.open = a.start;
        a.revision = false;
        a.note += " 新規・MNP受付は2024/4/1から。";
      }
    }
    if (!senior && !a.n.startsWith("データ")) {
      const row = atlasUpdates.rates.at(-1)?.[1].find((x) => x[0] === g);
      a.refs.push(table);
      if (!row)
        a.alert = "公式料金表の容量区分が未確認です。参考額で試算します。";
      if (row) {
        const observed = row[a.n.startsWith("シェア") ? 2 : 1];
        if (observed !== f)
          a.alert =
            "公式料金表の取得値 " +
            observed.toLocaleString("ja-JP") +
            "円と収録版が異なります。適用日・条件を原典で確認してください。";
      }
    }
  }
  const base = "https://www.uqwimax.jp/mobile/plan/";
  for (const [n, g, h, p, q, end, path] of [
    ["くりこしプラン S", 3, 4, 1628, 1738, "2021-09-01", "kurikoshi/"],
    ["くりこしプラン M", 15, 17, 2728, 2948, "2021-09-01", "kurikoshi/"],
    ["くりこしプラン L", 25, 27, 3828, 4048, "2021-09-01", "kurikoshi/"],
    ["スマホプラン S", 3, 4, 2178, 2288, "2021-01-31", "smart/"],
    ["スマホプラン M", 9, 11, 3278, 3498, "2020-05-31", "smart/"],
    ["スマホプラン L", 14, 16, 4378, 4598, "2020-05-31", "smart/"],
    ["スマホプラン R", 10, 12, 3278, 3498, "2021-01-31", "smart/"],
    [
      "おしゃべりプラン・ぴったりプラン S",
      2,
      3,
      3278,
      3388,
      "2019-09-30",
      "talk/index.html",
    ],
    [
      "おしゃべりプラン・ぴったりプラン M",
      6,
      8,
      4378,
      4598,
      "2019-09-30",
      "talk/index.html",
    ],
    [
      "おしゃべりプラン・ぴったりプラン L",
      14,
      16,
      6578,
      6798,
      "2019-09-30",
      "talk/index.html",
    ],
    ["データ高速プラン", 3, 4, 1078, 1188, "2021-03-31", ""],
    ["データ高速＋音声通話プラン", 3, 4, 1848, 1958, "2021-03-31", ""],
    ["データ無制限プラン", 0, 0, 2178, 2288, "2021-03-31", ""],
    ["データ無制限＋音声通話プラン", 0, 0, 2948, 3058, "2021-03-31", ""],
  ])
    add(
      uq,
      n,
      null,
      end,
      [77, base + path, base + "renewal2025/js/app.js"],
      [],
      {
        versions: [
          [null, [[g, p]]],
          ["2025-11-01", [[h, q]]],
        ],
        keep: true,
        note:
          "既契約向けの改定。旧料金は2025年10月利用分の比較値で、当初の料金は未確認。" +
          (g === 0 ? "送受信最大500kbps。" : ""),
        earliest: "2025-10-01",
      },
    );
  const pixel =
    "https://www.softbank.jp/mobile/set/common/pdf/products/google-pixel-summer-2025/model-price-google-pixel.pdf";
  for (const [name, prices] of [
    ["", [129600, 144000]],
    [" Pro", [174960, 195120]],
    [" Pro XL", [192960, 213120]],
    [" Pro Fold", [267840, 288000]],
  ]) {
    phones
      .find((x) => x.n === "Google Pixel 10" + name)
      .offers.push([
        sb,
        "2025-08-21",
        name ? ["256GB", "512GB"] : ["128GB", "256GB"],
        prices,
        pixel,
        "USIMセット・48回。新トクするサポート＋は回収・査定完了が必要。特典利用料などは別途。",
      ]);
  }
  for (const x of new Map(
    atlasUpdates.devices.map((x) => [JSON.stringify([x.c, x.n]), x]),
  ).values()) {
    x.m =
      {
        シャープ株式会社: "SHARP",
        "ZTE Corporation": "ZTE",
        "Sony Corporation": "Sony",
        "ブレインAI ジャパン株式会社": "ブレインAI",
      }[x.m] || x.m;

    if (
      phones.some(
        (p) =>
          (p.n === x.n || p.n === x.n.replace(/ (128|256|512)GB$/, "")) &&
          p.offers.some((o) => o[0] === x.c),
      )
    )
      continue;
    phones.push({
      ...x,
      offers: [
        [
          x.c,
          x.d,
          [],
          [],
          x.u,
          "公式製品一覧から自動取得。発売表記と仕様は要照合。",
        ],
      ],
    });
  }
  for (const p of phones)
    if (p.m === "Apple")
      p.offers = p.offers.filter(
        (o) =>
          !(
            [10, 75.1].includes(o[4]) &&
            o[0] === doc &&
            atlasUpdates.prices.filter(
              (r) =>
                r[0] === p.n &&
                r[7] === doc &&
                o[2].some((cap, i) => cap === r[2] && o[3][i] === r[3]),
            ).length === o[2].length
          ),
      );
  const mineoPrices = mineoDec2026.map(([n, m, cap, price, a, b, x, y]) => {
    if (a + 23 * b !== price || x + 35 * y !== price) throw Error(n);
    return [
      n,
      m,
      cap,
      price,
      `一括・24回（初月${a}円、以降${b}円）・36回（初月${x}円、以降${y}円）。端末提供条件書の記載時点。販売終了品を含む。`,
      "2026-12-09",
      "https://support.mineo.jp/contract/pdf/device_condition.pdf",
      "mineo",
    ];
  });
  for (const [n, m, cap, price, note, d, u, c] of [
    ...atlasUpdates.prices,
    ...mineoPrices,
  ]) {
    let p = phones.find((x) => x.n === n && (x.c === c || (!x.c && x.m === m)));
    if (!p) {
      p = { n, m, c, d: "", s: Array(17).fill(""), u, offers: [] };
      phones.push(p);
    }
    const conditions =
      c === "au" && d === "2026-12-30"
        ? " 新規には他社・povo2.0・UQからの乗りかえを含む。13〜25か月目の回収・査定条件を満たすと最終回分免除。特典利用料最大22,000円、破損時等は別途最大22,000円または特典対象外。"
        : "";
    p.offers.push([c, d, [cap], [price], u, note + conditions]);
  }
}
{
  const early = [
    "https://www.iijmio.jp/info/iij/1616574199.html",
    "https://www.iij.ad.jp/news/pressrelease/2022/pdf/iijmio_giga_fee.pdf",
    "https://www.iij.ad.jp/news/pressrelease/2023/0220.html",
  ];
  const later = [
    "https://www.iijmio.jp/info/iij/1738145015.html",
    "https://www.iijmio.jp/info/iij/1769999760.html",
    19,
  ];
  const types = [
    "音声SIM",
    "SMS SIM",
    "データSIM（タイプD）",
    "データeSIM（タイプI）",
  ];
  const rows = [
    [2, [850, 820, 740, 440]],
    [4, [990, 970, 900, 660], [950, 930, 860, 650]],
    [8, [1500, 1470, 1400, 1100], [1400, 1370, 1300, 1050]],
    [15, [1800, 1780, 1730, 1430], [1600, 1580, 1530, 1320]],
    [20, [2000, 1980, 1950, 1650]],
    [30, [2700, 2680, 2640, 2340], [2400, 2380, 2340, 2240]],
    [40, [3300, 3280, 3240, 2940]],
    [50, [3900, 3880, 3840, 3540]],
  ];
  for (const [g, old, current = old] of rows)
    for (const [i, type] of types.entries()) {
      const cap = g >= 20 ? g + 5 : g === 4 ? 5 : g === 8 ? 10 : g;
      const start = g >= 30 ? "2024-03-01" : "2021-04-01";
      const versions = [[g >= 30 ? start : "2022-04-01", [[g, old[i]]]]];
      if (g === 4 || g === 8) versions.push(["2023-04-01", [[cap, old[i]]]]);
      if (cap !== g || current !== old)
        versions.push([
          g === 15 ? "2026-03-01" : "2025-03-01",
          [[cap, current[i]]],
        ]);
      const refs = [
        ...(g >= 30
          ? ["https://www.iijmio.jp/info/iij/1707454676.html"]
          : early),
        ...later,
      ];
      let note = type + "。利用開始月は日割り。SIM発行料など別途。";
      if (!i) {
        note +=
          " 2022年3〜4月に通話定額を申し込んだ対象者は開始月から13か月間月410円引き（試算外）。";
        if (g === 4 || g === 8)
          note +=
            " 2025/2/4〜3/31に対象音声SIMを新規申込の場合、翌月から最大6か月間、月" +
            (g === 4 ? 450 : 500) +
            "円引き。併用条件は原典参照。";
      }
      const name = "ギガプラン " + (i ? type + " " : "") + cap + "GB";
      const data = {
        start,
        versions,
        refs,
        note,
        keep: true,
        changingName: true,
      };
      if (g < 30) data.open = start;
      const observation = atlasUpdates.iij
        ?.at(-1)?.[1]
        .find((x) => x[0] === cap);
      if (!observation || observation[i + 1] !== current[i])
        data.alert =
          "公式表に変更あり。" +
          (observation
            ? "取得値 " + observation[i + 1] + "円。"
            : "容量区分の掲載を確認できません。") +
          " 適用条件は要確認です。参考額で試算します。";
      if (i)
        add("IIJmio", name, start, "", refs, [], {
          ...data,
          call: "音声通話なし",
        });
      else
        Object.assign(
          plans.find((a) => a.c === "IIJmio" && a.n === name),
          data,
        );
    }
}

for (const a of plans) {
  const watched =
    a.c === "IIJmio"
      ? sources[19]
      : a.refs.find((x) => String(x).endsWith("planprice_data_2.js"));
  if (
    watched &&
    (!atlasUpdates.sources[watched]?.[0] ||
      atlasUpdates.sources[watched][1] ||
      atlasUpdates.issues[watched])
  )
    a.alert =
      "公式料金表を更新できていません。参考額で試算します。";
}
{
  const lib = "LIBMO",
    refs = [
      "https://www.libmo.jp/news-archive/2026/10/15/17393",
      "https://www.libmo.jp/plan/",
    ],
    start = "2026-10-20";
  for (const p of plans.filter((p) => p.c === lib)) {
    p.end = "2026-10-19";
    p.keep = true;
    p.refs.push(refs[0]);
    p.note =
      "2021年当時の参考料金。旧プランは新規受付終了、既契約の継続可。最新の適用額を要確認。";
  }
  for (const [g, f, off] of [
    [5, 990, 220],
    [10, 1540, 330],
    [20, 1980, 440],
    [40, 2970, 550],
    [60, 3960, 660],
  ])
    for (const dataOnly of [false, true]) {
      const fee = dataOnly ? f - 110 : f,
        latest = atlasUpdates.libmo
          ?.at(-1)?.[1]
          [+dataOnly].find((r) => r[0] === g)?.[1];
      add(
        lib,
        "超なっとくプラン " + (dataOnly ? "データ" : "音声") + " " + g + "GB",
        start,
        "",
        refs,
        [[g, fee]],
        {
          disc: dataOnly ? [] : [["対象の光回線・CATVとのセット割", off]],
          note: dataOnly
            ? "データ専用SIMの定価。"
            : "音声SIMの定価。対象のTOKAIグループ回線が必要。WEB得キャンペーンの最大6か月の割引は試算外。",
          call: dataOnly ? "音声通話なし" : "",
          alert:
            latest !== fee ||
            atlasUpdates.issues[refs[1]] ||
            atlasUpdates.sources[refs[1]]?.[1]
              ? "定価表の照合が必要です。参考額で試算します。"
              : "",
        },
      );
    }
  add(lib, "超なっとくプラン ライト", start, "", refs, [[0, 660]], {
    call: "音声通話なし",
    note: "データ専用。最大300kbps。",
  });
  for (const [label, p] of [
    ["5分かけ放題", 1100],
    ["10分かけ放題", 1320],
    ["かけ放題マックス", 1980],
  ])
    add(lib, "超ゴーゴープラン " + label, start, "", refs, [[0.5, p]], {
      call: label,
      speed: "最大300kbps",
      disc: [["対象の光回線とのセット割", 220]],
    });
  const povo = plans.find((a) => a.c === "povo");
  povo.note =
    "基本料金0円。通話・トッピング別。データ追加の例は1GB（7日）390円、3GB（30日）990円、5GB（30日）1,380円、30GB（30日）2,780円、60GB（365日）13,200円。期間制で月額・年額の試算外。現在の掲載例で、過去の販売期間は原典を参照。";
  const oc = "OCN モバイル ONE";
  const one = plans.find((p) => p.c === oc);
  one.note = "音声対応SIM。ドコモの改定額と旧価格から算出。";
  for (const [g, f, sms, data] of [
    [3, 990, 990, 858],
    [6, 1320, 1320, 1188],
    [10, 1760, 1760, 1628],
  ])
    for (const [kind, cost] of [
      ["音声", f],
      ["SMS", sms],
      ["データ", data],
    ])
      add(
        oc,
        "新コース " + kind + " " + g + "GB",
        "2021-04-01",
        "2023-06-26",
        one.refs,
        [],
        {
          versions: [
            ["2021-04-01", [[g, cost]]],
            ["2026-12-01", [[g, cost + (g === 10 ? 220 : 110)]]],
          ],
          revision: true,
          note: "2026年12月の金額は旧価格にドコモ公表の容量別改定額を加算。SIM区分別の請求額は原典要確認。",
          call:
            kind === "音声"
              ? "国内通話11円／30秒（一部対象外）"
              : "音声通話なし",
        },
      );
  const p = phones.find((p) => p.n === "iPhone 17e");
  p.offers.push([
    doc,
    "2026-03-04",
    ["256GB", "512GB"],
    [119900, 161920],
    "https://www.docomo.ne.jp/binary/pdf/info/notice/page/260304_00.pdf",
    "オンラインショップ・割引適用前。MNP等の条件は公式資料参照。",
  ]);
}

{
  const launch = {
    "6a": [
      "https://blog.google/intl/ja-jp/products/devices-services/2022_05_google-pixel-6a/",
      { 最小構成: 53900 },
    ],
    "7a": [
      "https://blog.google/intl/ja-jp/products/devices-services/2023_05_google-pixel-7a/",
      { 最小構成: 62700 },
    ],
    10: [
      "https://blog.google/intl/ja-jp/products/devices-services/google-pixel-10-pro-xl/",
      { "128GB": 128900, "256GB": 143900 },
    ],
    "10 Pro": [
      "https://blog.google/intl/ja-jp/products/devices-services/google-pixel-10-pro-xl/",
      { "256GB": 174900, "512GB": 194900 },
    ],
    "10 Pro XL": [
      "https://blog.google/intl/ja-jp/products/devices-services/google-pixel-10-pro-xl/",
      { "256GB": 192900, "512GB": 212900 },
    ],
    "10 Pro Fold": [
      "https://blog.google/intl/ja-jp/products/devices-services/google-pixel-10-pro-xl/",
      { "256GB": 267500, "512GB": 287500 },
    ],
    "10a": [
      "https://blog.google/intl/ja-jp/products/devices-services/google-pixel-10a/",
      { "128GB": 79900, "256GB": 94900 },
    ],
    11: [
      "https://blog.google/intl/ja-jp/products/devices-services/google-pixel-11-pro-xl/",
      { "256GB": 136800, "512GB": 156800 },
    ],
    "11 Pro": [
      "https://blog.google/intl/ja-jp/products/devices-services/google-pixel-11-pro-xl/",
      { "256GB": 174800, "512GB": 194800, "1TB": 234800 },
    ],
    "11 Pro XL": [
      "https://blog.google/intl/ja-jp/products/devices-services/google-pixel-11-pro-xl/",
      { "256GB": 207800, "512GB": 227800, "1TB": 267800 },
    ],
    7: [
      "https://blog.google/intl/ja-jp/products/devices-services/2022_10_pixel7/",
      { "128GB": 82500, "256GB": 97900 },
    ],
    "7 Pro": [
      "https://blog.google/intl/ja-jp/products/devices-services/2022_10_pixel7/",
      { "128GB": 124300, "256GB": 139700 },
    ],
    8: [
      "https://blog.google/intl/ja-jp/products/devices-services/pixel-8-pro-jp/",
      { "128GB": 112900, "256GB": 122900 },
    ],
    "8 Pro": [
      "https://blog.google/intl/ja-jp/products/devices-services/pixel-8-pro-jp/",
      { "128GB": 159900, "256GB": 169900, "512GB": 189900 },
    ],
    9: [
      "https://blog.google/intl/ja-jp/products/devices-services/google-pixel-9-google-ai/",
      { "128GB": 128900, "256GB": 143900 },
    ],
    "9 Pro": [
      "https://blog.google/intl/ja-jp/products/devices-services/google-pixel-9-google-ai/",
      { "128GB": 159900, "256GB": 174900, "512GB": 194900 },
    ],
    "9 Pro XL": [
      "https://blog.google/intl/ja-jp/products/devices-services/google-pixel-9-google-ai/",
      { "128GB": 177900, "256GB": 192900, "512GB": 212900 },
    ],
    "8a": [
      "https://blog.google/intl/ja-jp/products/devices-services/pixel-8a-launch/",
      { 最小構成: 72600 },
    ],
    "9 Pro Fold": [
      "https://blog.google/intl/ja-jp/products/devices-services/pixel-9-pro-fold/",
      { "256GB": 257500 },
    ],
    "11 Pro Fold": [
      "https://blog.google/intl/ja-jp/products/devices-services/pixel-11-pro-fold/",
      { "256GB": 279900, "512GB": 299900 },
    ],
    "9a": [
      "https://blog.google/intl/ja-jp/feed/google-pixel-9a-available-now/",
      { 最小構成: 79900 },
    ],
    Fold: [
      "https://blog.google/intl/ja-jp/products/devices-services/2023_07_pixelfoldlaunch/",
      { 最小構成: 253000 },
    ],
  };
  for (const [model, [url, amounts]] of Object.entries(launch)) {
    let n = "Google Pixel " + model;
    let p = phones.find((x) => x.n === n);
    if (p && model.startsWith("11")) p.s[0] = "Google Tensor G6";
    if (!p) {
      const d = model === "7 Pro" ? "2022-10-13" : "2026-08-20";
      const spec = Array(17).fill("");
      if (model.startsWith("11")) spec[0] = "Google Tensor G6";
      spec[3] = Object.keys(amounts).join(" / ");
      p = { n, m: "Google", d, u: url, offers: [], s: spec };
      phones.push(p);
    }
    if (model === "7 Pro" || model.startsWith("11")) {
      for (const carrier of [
        sb,
        au,
        ...(model.startsWith("11") ? [doc] : []),
        ...(["11", "11 Pro"].includes(model) ? [rk] : []),
      ]) {
        if (!p.offers.some((o) => o[0] === carrier))
          p.offers.push([
            carrier,
            p.d,
            [],
            [],
            url,
            "メーカー発表で取扱いを確認。日付は国内発売日。販売元の個別発売日・在庫は要確認。",
          ]);
      }
    }
    p.base = Math.min(...Object.values(amounts));
    p.launch = amounts;
    p.launchUrl = url;
    p.refs = [...new Set([...(p.refs || []), url])];
  }
}
