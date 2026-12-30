const evidence = atlasUpdates.evidence;
const deskOffers = atlasUpdates.retail;
for (const [name, c, d, cap, amount, u, note] of deskOffers) {
  const exact = phones.filter((p) => p.n === name && p.c === c);
  const candidates = exact.length
    ? exact
    : phones.filter((p) => p.n === name && p.offers.some((o) => o[0] === c));
  if (!candidates.length && c === uq && name === "iPhone 16")
    candidates.push(
      ...phones.filter((p) => p.n === name && p.model === "A3286"),
    );
  const p = candidates.length === 1 ? candidates[0] : null;
  if (!p || !Number.isSafeInteger(amount) || amount < 1000 || amount > 1000000)
    continue;
  if (p.model && /^[A-Z]{2,4}\d{2}$/.test(cap) && cap !== p.model) continue;
  if (
    /^\d+[GT]B$/.test(cap) &&
    /\d+[GT]B$/.test(name) &&
    !name.endsWith(" " + cap)
  )
    continue;
  const stale = Date.now() - Date.parse(d + "T00:00:00+09:00") > 7 * 86400000;
  p.offers.push([
    c,
    d,
    [cap],
    [amount],
    u,
    (stale ? "観測から7日以上経過。最新額を要確認。 " : "") +
      "自動抽出・要照合。" +
      note +
      " 価格の初回観測日。販売中・在庫ありを保証しません。",
  ]);
}
const returnTerms = {
  docomo: [
    "いつでもカエドキプログラム",
    "retD",
    "残価設定型24回。23か月目の利用で24回目の残価を免除。未返却なら残価を再分割。原則申込翌月末までの返却と査定が必要。2026/3/4以前の加入にはプログラム利用料なし。プラスは別条件。",
  ],
  SoftBank: [
    "新トクするサポート＋",
    "retS",
    "特典Aは13〜24か月目、Bは25か月目以降に申込。翌月末までに回収・査定完了。早期利用料・保証加入・特典利用料の条件は機種や購入日別。画面異常などは利用不可の場合あり。",
  ],
  au: [
    "スマホトクするプログラム＋",
    "retK",
    "13〜25か月目に対象端末を回収すると最終回分を免除。特典利用料は最大22,000円。破損時等は別途最大22,000円または特典対象外。買替割引は別条件。",
  ],
  "UQ mobile": [
    "スマホトクするプログラム（旧制度）",
    "retU",
    "2026/12/9で新規受付終了。13〜25か月目の回収が条件。査定により最大22,000円の負担または適用不可。購入日別の残価を確認。後継制度とは別。",
  ],
  "Y!mobile": [
    "新トクするサポート（A）",
    "retY",
    "2025/1/16開始。対象機種を48回で購入。原則25か月目から申込、翌月末までの回収・査定完了が必要。同じ端末の下取りと同時申込不可。",
  ],
  楽天モバイル: [
    "買い替え超トクプログラム",
    "retR",
    "対象製品を48回払いで購入。25か月目以降の機種変更では事務手数料3,300円。返却期限・故障費用・残額精算の条件を確認。",
  ],
};
const familyExclusions = {
  c22: "2020年度ワイモバ学割（家族含む）や新どこでももらえる特典とは併用不可。親子割が優先。",
  c23: "2020年度ワイモバ学割（家族含む）とは併用不可。親子割が優先。",
  c24: "1GB以下の基本料割引が優先される月は親子割なし。繰越不可で当月も期間に算入。",
  c25: "1GB以下の基本料割引が優先される月は親子割なし。繰越不可で当月も期間に算入。",
};
const promos = [
  [
    ym,
    "ワイモバ親子割（2026年度・使用者）",
    "2026-11-18",
    "",
    "https://www.ymobile.jp/corporate/open/agreement/pdf/oyakowari2027.pdf",
    "申込時に登録使用者が5～18歳。シンプル3 M/L。条件成立月を含め最大13か月、月1,100円引き。Sは対象外。プラン変更以外の契約月は日割り。重複適用や他特典との併用は要確認。",
  ],
  [
    ym,
    "ワイモバ親子割（2026年度・家族）",
    "2026-11-18",
    "",
    "https://www.ymobile.jp/corporate/open/agreement/pdf/oyakowari_kazoku2027.pdf",
    "シンプル3 M/Lの対象手続きに加え、受付期間内に親子割適用中・翌月適用予定回線と同じ家族割引グループへの加入が必要。最大13か月、月1,100円引き。対象グループは主回線1と副回線9まで。",
  ],
  [
    lm,
    "LINEMO週穫祭 ベストプランV 基本料2カ月0円",
    "2026-12-14",
    "2026-12-24",
    "https://www.linemo.jp/campaign/syukakusai/202612/1214/",
    "新たに契約する場合は申込翌月末までに開通し、開通翌月から2か月間。既存回線のプラン変更とは条件が異なり、21時頃以降は翌日受付になる場合あり。",
  ],
  [
    ym,
    "60歳以上 通話ずーっと割引",
    "2021-02-18",
    "",
    "https://www.ymobile.jp/cp/zuttowaribiki/",
    "申込時の登録使用者が60歳以上の個人契約。シンプル・2・3の対象通話定額に別途申込で月1,100円引き。年齢確認書類が必要。他回線との重複やケータイ・スマホへの契約変更による国内通話割引との併用不可。",
  ],
  [
    "IIJmio",
    "ギガ増量！先行記念キャンペーン",
    "2023-02-20",
    "2023-03-31",
    "https://www.iij.ad.jp/news/pressrelease/2023/0220.html",
    "最終日20:59まで。ギガプランの初期費用3,300円が1,650円。音声SIMのMNPと端末同時申込で1 mioIDあたり1台、OPPO A55sの一括通常23,500円が500円。",
  ],
  [
    lm,
    "誰でもLINEMO紹介キャンペーン（変更前）",
    "",
    "2024-07-29",
    "https://www.linemo.jp/campaign/invitation_202407/notice_202407/",
    "スマホプランとミニプランが対象だった期間の末日。翌日から名称と対象プラン変更。付与額や手続き条件は未確認。",
  ],
  [
    lm,
    "LINEMOベストプラン紹介キャンペーン（変更後）",
    "2024-07-30",
    "",
    "https://www.linemo.jp/campaign/invitation_202407/notice_202407/",
    "対象をベストプランV・ベストプランに変更。名称変更時の発表。付与額・開通条件・現在の受付可否は未確認。",
  ],
  ...[
    ["c22", "2021-11-17", "2022-05-31", "シンプル", "5/21 20時"],
    ["c23", "2022-11-16", "2023-05-31", "シンプル", "5/22 20時"],
    ["c24", "2023-11-15", "2024-05-31", "シンプル2", "5/20 20時"],
    ["c25", "2024-11-13", "2025-06-02", "シンプル2", "5/24 20時"],
    ["c27", "2025-11-13", "2026-06-01", "シンプル3", "5/22 20時"],
  ].map(([id, start, end, plan, cutoff]) => [
    ym,
    "ワイモバ親子割（使用者）",
    start,
    end,
    id,
    plan +
      " M/L。使用者5～18歳。条件成立月を含む最大13か月、月1,100円引き。Sは対象外。My Y!mobileは終了年の" +
      cutoff +
      "が期限。プラン変更・家族向け特典は別途確認。" +
      (familyExclusions[id] || ""),
  ]),
  [
    doc,
    "ドコモ青春割",
    "2022-12-01",
    "2023-04-02",
    "cD",
    "申込時満22歳以下。最大3か月間。5Gギガホ プレミアは3GB以下で月2,189円引き、超過で3,839円引き。ギガホ プレミアは同2,090円／3,740円。手続き種別を確認。",
  ],
  [
    rk,
    "初めての申込・端末持ち込み",
    "2022-07-01",
    "2023-10-31",
    "cR",
    "3,000ポイント。初回申込・利用開始・Rakuten Linkから対象通話10秒以上等が条件。データタイプや紹介経由など除外あり。月額値引きではありません。",
  ],
  [
    au,
    "スマホスタート応援割（2024）特典①",
    "2024-12-03",
    "2025-08-31",
    "cA",
    "22歳以下。スマホスタートプランベーシック 5G／4G等の条件を満たすと翌月から6か月間、月1,650円引き。特典②は2025/5/7受付終了。",
  ],
  [
    sb,
    "ソフトバンクデビュー割",
    "2024-11-13",
    "",
    "cSb",
    "開始時の条件。5～22歳、スマホデビュープラン＋ ベーシック。同一家族の契約プランにより月1,078円を半年または1年割引。1年おトク割＋、デビュー特典（割引）との組み合わせ例あり。",
  ],
  [
    uq,
    "UQ サンキュー応援割",
    "2025-11-21",
    "2026-06-24",
    "cU",
    "申込時5～39歳。コミコミプランバリューに新たに加入。条件成立の翌月から1年間、月550円引き。1回線1回限り。日割りや割引上限あり。",
  ],
  [
    uq,
    "UQ親子応援割（2025年度）",
    "2025-11-21",
    "2026-05-31",
    "cU",
    "条件成立の翌月から1年間、月1,650円引き。トクトクプラン2に新たに加入する5〜18歳と対象家族。適用中は5GB以下の割引と重複せず親子応援割が優先。申込窓口ごとの期限を確認。",
  ],
  [
    "IIJmio",
    "通話定額オプション割引",
    "2022-03-01",
    "2022-04-30",
    "https://www.iij.ad.jp/news/pressrelease/2022/pdf/iijmio_giga_fee.pdf",
    "ギガプランの対象通話定額申込で利用開始月から13か月間、月410円引き。",
  ],
  [
    "IIJmio",
    "トクトクキャンペーン＋",
    "2025-02-04",
    "2025-03-31",
    "https://www.iijmio.jp/info/iij/1738145015.html",
    "対象音声SIMの新規申込。5GBは月450円、10GBは月500円を翌月から最大6か月割引。通話定額は別条件。",
  ],
];
const combo = {
  [ym]: [
    "disY",
    "おうち割 光セット（A）は家族割引サービス・おうち割 でんきセット（E）と併用不可。",
  ],
  [uq]: [
    "disU",
    "家族セット割と自宅セット割は同時適用不可。両方の条件を満たす場合は自宅セット割が優先。",
  ],
};
const docPolicies = {
  f51g: [3],
  f52e: [2, 4],
  sc55f: [7, 7],
  sc56f: [7, 7],
  sh53e: [3],
  sh53g: [4, 6],
  so51f: [4, 6],
  so51g: [4, 6],
  so52g: [4, 6],
};
for (const p of phones) {
  const code = p.n
    .match(/ ([A-Z]{1,2}-[0-9]{2}[A-Z])$/)?.[1]
    .replace("-", "")
    .toLowerCase();
  if (p.c === doc && docPolicies[code]) {
    const [n, y] = docPolicies[code];
    p.support = [
      "OS更新は最大" +
        n +
        "回。" +
        (y ? "セキュリティ更新は最長" + y + "年。" : "") +
        "購入時期により残り回数は異なります。終了日と最終OSは未確認。",
      "https://www.docomo.ne.jp/product/" + code + "/",
    ];
  }
  let model = p.n.replace(/ (128|256|512)GB$/, "");
  let us = atlasUpdates.pixelUS?.[model];
  if (
    us &&
    /^Google Pixel (?:6a|7a?|7 Pro|Fold|8a?|8 Pro|9a?|9 Pro(?: XL| Fold)?|1[01]a?|1[01] Pro(?: XL| Fold)?)$/.test(
      model,
    ) &&
    model !== "Google Pixel 11a"
  ) {
    const y = /^Google Pixel (?:6|7|Fold)/.test(model) ? 5 : 7;
    p.support = [
      "米国発売" +
        us[0] +
        "年" +
        us[1] +
        "月からOS・セキュリティ更新" +
        y +
        "年間。終了目安は" +
        (us[0] + y) +
        "年" +
        us[1] +
        "月。最終配信日・最終OSは未確定。",
      evidence.osG,
      evidence.osDates,
    ];
  } else if (/^Galaxy S24(?: Ultra)? SC-5[12]E$/.test(model))
    p.support = [
      "au向け発表に記載された国内版シリーズの方針はOS更新7世代、セキュリティ更新7年間。終了日・最終OSは未確認。",
      evidence.osS24,
    ];
  else if (p.c === sb) {
    if (
      /^(AQUOS sense11|Xperia 10 VII|Xperia 10 VIII|Xperia 1 VIII)$/.test(model)
    )
      p.support = [
        "OS更新最大4回。セキュリティ更新は最長6年。提供終了日・最終OSは未確認。",
        p.u,
      ];
    if (/DIGNO.*BX3/.test(model))
      p.support = [
        "最大2回、Android 16までの更新予定。配信完了・サポート終了の確定情報ではありません。",
        p.u,
      ];
    if (["arrows We2", "DuraForce EX"].includes(model))
      p.support = ["OS更新最大2回。最終バージョンと終了日は未確認。", p.u];
  }
  const sony =
    atlasUpdates.sonySecurity?.[
      model.replace(/ (SO-\d{2}[A-Z]|SOG\d{2})$/, "")
    ];
  const fc = atlasUpdates.fcntSecurity?.[model.split(" ").at(-1)];
  if (sony && p.m === "Sony")
    p.support = [
      "ソニー法人向け資料のセキュリティ更新終了月は" +
        sony[0] +
        "。出荷時は" +
        sony[1] +
        "。機種シリーズの参考値です。個別の販売元・型番への適用、最終配信日と最終OSは未確認。" +
        (p.support?.[0].split("。")[0] || ""),
      "https://www.sony.jp/xperia/product/aer/",
      ...(p.support?.slice(1) || []),
    ];
  if (fc && p.m === "FCNT")
    p.support = [
      "セキュリティ更新終了月は" +
        fc[0] +
        "。出荷時は" +
        fc[1] +
        "、資料掲載時は" +
        fc[2] +
        "。最終OSは未確認。",
      "https://www.fcnt.com/business/product/arrows/aer/aer-security/",
    ];
  if (model === "Galaxy A55 5G SC-53E")
    p.support = [
      "国内ドコモ版はOS更新最大4回、セキュリティ更新最長5年。最終OSと終了日は未確認。",
      "https://www.samsung.com/jp/business/smartphones/galaxy-a/galaxy-a55-5g-awesome-navy-128gb-sm-a556dzkbdcm/",
    ];
  if (p.support)
    p.refs = [...new Set([...(p.refs || []), ...p.support.slice(1)])];
}
// 掲載時の総額と返却条件を分ける。残価は手続き区分ごとに異なる。
const online18 =
  "https://www.docomo.ne.jp/binary/pdf/info/notice/page/260911_00.pdf?ver=1789620612";
const onlineDuo =
  "https://www.docomo.ne.jp/binary/pdf/info/notice/page/261014_00.pdf?ver=1791966612";
const launchDocs = [
  [
    "iPhone SE(第3世代)",
    "A2782",
    "2022-03-11",
    "https://www.docomo.ne.jp/info/notice/page/220311_00.html",
    [65230, 75097, 94248],
    [],
  ],
  [
    "iPhone 18 Pro",
    "A3713",
    "2026-09-18",
    online18,
    [263230, 309870, 395230, 518980],
    [118800, 139920, 178200, 233640],
  ],
  [
    "iPhone 18 Pro Max",
    "A3716",
    "2026-09-11",
    online18,
    [291500, 334290, 419650, 543400],
    [132000, 150480, 190080, 245520],
  ],
  [
    "iPhone Duo",
    "A3719",
    "2026-10-14",
    onlineDuo,
    [436370, 477950, 563310, 677160],
    [196680, 215160, 254760, 304920],
  ],
];
for (const [name, id, datePublished, u, prices, residual] of launchDocs) {
  const matches = phones.filter(
    (p) => p.m === "Apple" && p.n === name && p.model === id,
  );
  if (matches.length !== 1) continue;
  const caps = residual.length
    ? ["256GB", "512GB", "1TB", "2TB"]
    : ["64GB", "128GB", "256GB"];
  let note = "ドコモオンラインショップ。資料公表・訂正反映時の割引前価格。";
  if (id === "A3713")
    note += "256GBは9月17日訂正、18日反映。16・17日手続き完了分も請求補正。";
  if (residual.length)
    note +=
      (id === "A3719"
        ? "全手続き"
        : "機種変更（5G→5G）・契約変更（Xi→5G）の例") +
      "の24回目残価は" +
      caps
        .map((cap, i) => cap + " " + residual[i].toLocaleString("ja-JP") + "円")
        .join("、") +
      "。他の手続きは残価が異なる場合があり、新規・MNPの可否は別途照合。23か月目の返却・査定基準等を満たす場合に残価免除。個人は別途プログラム利用料22,000円の例。買替えおトク割の条件を確認。";
  matches[0].offers.push([doc, datePublished, caps, prices, u, note]);
}
promos.push([
  doc,
  "ドコモで買替えおトク割（iPhone Duo発表時点）",
  "",
  "",
  onlineDuo,
  "対象商品購入日を含め31日以内に、同一名義でカエドキ加入中の旧機種の返却利用を申し込むと、旧機種のプログラム利用料免除。オンライン・ahamoは本登録日起算。返却・査定が必要。新端末の残価をその場で値引く制度ではありません。",
]);
const indexedPrograms = Object.values(atlasUpdates.programs || {}).flat();
const rulesBase = "https://www.ymobile.jp/corporate/open/agreement/pdf/";
for (const [id, group, terms] of [
  [
    "kodomo",
    "子ども",
    "申込時の登録使用者が5～18歳。年齢確認書類と対象の新規・MNP・番号移行・プラン変更が必要。",
  ],
  [
    "kazoku",
    "家族",
    "受付窓口・契約種別・家族グループの条件を要確認。家族全員が自動で対象になるわけではありません。",
  ],
])
  promos.push([
    ym,
    "PayPayカード割増額特典（" + group + "）",
    "2026-11-18",
    "",
    rulesBase + "paypay_card_bonus_" + id + ".pdf",
    terms +
      "シンプル3の対象回線で締日時点に通常PayPayカード払い（ゴールド除外）。最大13か月、月220円引き。シンプル3特別割引と同親子割版は併用不可で、増額特典を優先。",
  ]);
// 掲載額の観測日を発効日として扱わない。
function publishedTiers(p, day) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    !Number.isFinite(Date.parse(day)) ||
    new Date(day).toISOString().slice(0, 10) !== day
  )
    return;
  return p.versions?.filter(([start]) => !start || start <= day).at(-1)?.[1];
}
for (const a of plans) {
  const history = (atlasUpdates.feeLog || []).filter((r) => r[0] === a.c);
  const latest = history.at(-1);
  if (!latest || !history.some((r) => Object.hasOwn(r[2], a.n))) continue;
  const [, day, table, url] = latest;
  a.refs = [...new Set([...a.refs, url])];
  a.observation = { day, fee: table[a.n], url };
  if (
    atlasUpdates.issues[url] ||
    atlasUpdates.sources[url]?.[1] ||
    !table[a.n] ||
    publishedTiers(a, day)?.length !== 1 ||
    publishedTiers(a, day)[0][1] !== table[a.n]
  )
    a.alert =
      "公式の月額と収録版の一致を確認できません。適用日・対象契約の照合まで参考額で試算します。";
}
for (const p of phones.filter((p) => p.c === doc)) {
  const series = atlasUpdates.docTotals || [];
  let last = null;
  for (const [day, values, u] of series) {
    const value = values[p.n];
    if (!value || value === last) continue;
    last = value;
    const item = p.offers
      .filter((o) => o[0] === doc && o[3].length && o[4] !== u)
      .at(-1);
    const clash = item && item[1] === day && !item[3].includes(value);
    const promo =
      clash &&
      (atlasUpdates.deviceTerms || []).some(
        ([url, d, price, text]) =>
          url === item[4] &&
          d === day &&
          item[3][0] === price &&
          text.includes(
            "最大割引後の例は" + value.toLocaleString("ja-JP") + "円",
          ),
      );
    if (promo) continue;
    if (clash) item[5] = "【同日・一覧と金額相違】" + item[5];
    if (item && item[1] === day && item[3].includes(value)) continue;
    p.offers.push([
      doc,
      day,
      ["一覧掲載構成"],
      [value],
      u,
      (clash ? "【同日・個別ページと金額相違】" : "") +
        "公式端末一覧の支払総額／現金販売価格。契約種別と割引の有無は未確認。適用価格は公式見積もりで照合。",
    ]);
  }
}

for (const p of phones)
  for (const row of p.offers) {
    const terms = (atlasUpdates.deviceTerms || [])
      .filter(
        ([u, d, price]) => u === row[4] && price === row[3][0] && d >= row[1],
      )
      .at(-1);
    if (terms?.[3]) row[5] += " " + terms[1] + " の条件例。" + terms[3];
  }

function sourceFailed(id) {
  const u = sources[id] || id;
  return !!(
    atlasUpdates.issues[u] ||
    atlasUpdates.sources[u]?.[1] ||
    (atlasUpdates.checks[u] && atlasUpdates.checks[u][2] !== "取得")
  );
}
for (const a of plans)
  if (a.refs.some(sourceFailed))
    a.alert =
      "一部の公式資料を再確認できないため、参考額で試算します。過去の履歴は原典で照合してください。";
function priceWarning(p) {
  const rows = p.offers.filter((o) => o[3].length);
  if (!rows.length)
    return "指定条件での販売元別価格は未確認です。メーカー発売時価格や他の型番の金額では案内できません。";
  if (atlasUpdates.retailError || rows.some((r) => sourceFailed(r[4])))
    return "取得・照合に失敗した資料があります。旧価格は履歴参照専用です。現行額は公式見積もりで確認してください。";
  const warnings = [];
  if (rows.some((r) => r[5]?.includes("金額相違")))
    warnings.push(
      "価格資料が一致しません。契約・容量・値引き前後を公式見積もりで確認してください。",
    );
  if (rows.some((r) => !atlasUpdates.checks[sources[r[4]] || r[4]]))
    warnings.push("自動点検の対象外の価格資料を含みます。");
  if (rows.some((r) => r[7] === "発売前の掲載額"))
    warnings.push("発売前の掲載額は発売後の売価と異なる場合があります。");
  if (rows.some((r) => ["条件付き特価", "最低掲載額"].includes(r[7])))
    warnings.push("条件付き特価・最低掲載額を通常価格として扱えません。");
  if (warnings.length)
    return warnings.join("") + " 掲載時の履歴に限り参照できます。";
  return "販売元別の金額は掲載時の記録です。契約時の適用額や本日の販売価格は未確定です。";
}
// 保存版の観測額は現在の売価、発売価格、契約日の適用額に転記しない。
for (const p of phones) {
  if (p.m !== "SHARP") continue;
  const candidates = (atlasUpdates.sharpPolicy || []).filter(
    ([c, n, code]) =>
      p.c === (c === "Rakuten" ? rk : c) &&
      (p.n === n + " " + code || (p.n === n && (!p.model || p.model === code))),
  );
  if (candidates.length !== 1) continue;
  const [c, n, code, month, os, future] = candidates[0];
  if (sourceFailed(atlasUpdates.sharpURL)) continue;
  p.sharpInitial = [os, code];
  p.support = [
    "シャープ掲載の" +
      c +
      "・" +
      code +
      " はセキュリティパッチのサポート終了予定が" +
      month +
      "。発売時は" +
      os +
      (future ? "。更新予定は" + future : "") +
      "。最終配信日・終了時OSは未確認です。",
    atlasUpdates.sharpURL,
  ];
  p.refs = [...new Set([...(p.refs || []), atlasUpdates.sharpURL])];
}
const priorReturns = [
  [
    au,
    "スマホトクするプログラム（旧）",
    "retOldA",
    "スマホ・タブレットの新規受付は2026年2月25日終了。購入後13〜25か月目の回収で最終回分を免除。査定により最大22,000円の負担または対象外。",
  ],
  [
    au,
    "かえトクプログラム",
    "retKae",
    "2021年9月16日受付終了。原則13〜25か月目にau等で対象機種へ買い替え、購入端末を回収。買い替えなしの取扱いは規約を確認。",
  ],
  [
    sb,
    "新トクするサポート（スタンダード／バリュー／プレミアム）",
    "retSNotice",
    "2025年10月16日新規受付終了。既存加入者は要件を満たせば引き続き利用可。",
  ],
  [
    sb,
    "新トクするサポート（旧制度の回収条件）",
    "retOldS",
    "48回払い。通常は25か月目から申請し、翌月末までに回収・査定完了。13か月目から利用できる区分や早期利用料は加入プランを確認。",
  ],
];
const pairRules = [
  [
    uq,
    "自宅セット割",
    "家族セット割",
    "disU",
    "",
    "",
    "不可",
    "同時申込は可能。両方の条件を満たす場合は自宅セット割を優先。",
  ],
  [
    uq,
    "UQ親子応援割（2025年度）",
    "月間利用量5GB以下",
    "cU",
    "2025-11-21",
    "2026-05-31",
    "不可",
    "トクトクプラン2。親子応援割を優先。",
  ],
  ...["家族割引サービス", "おうち割 でんきセット（E）", "超！おトク割"].map(
    (x) => [
      ym,
      "おうち割 光セット（A）",
      x,
      "disY",
      "",
      "",
      "不可",
      "同一回線での割引重複なし。",
    ],
  ),
  ...["おうち割 光セット（A）", "家族割引サービス"].flatMap((x) =>
    ["PayPayカード払い", "PayPayカード ゴールド払い"].map((y) => [
      ym,
      x,
      y,
      "simple3June",
      "2026-06-02",
      "",
      "条件付き可",
      "6月2日以降にシンプル3適用の料金表に併用例あり。家族割引は2回線目以降。支払設定・対象月の確認が必要。",
    ]),
  ),
  ...promos
    .filter((p) => familyExclusions[p[4]])
    .flatMap(([, title, a, b, id]) =>
      (["c24", "c25"].includes(id)
        ? ["1GB以下の基本料割引"]
        : id === "c22"
          ? ["2020年度ワイモバ学割", "新どこでももらえる特典"]
          : ["2020年度ワイモバ学割"]
      ).map((x) => [
        ym,
        title + " " + a.slice(0, 4) + "年受付開始",
        x,
        id,
        a,
        b,
        "不可",
        familyExclusions[id],
      ]),
    ),
];
function discountName(name) {
  if (name === "家族割プラス（対象3人以上）") return "家族割プラス";
  if (name === "au PAY カード払い") return "au PAY カードお支払い割";
  if (name === "auスマートバリュー")
    return "auスマートバリュー /auスマートバリューmine";
  return (
    [
      "自宅セット割",
      "月間利用量5GB以下",
      "家族割引サービス",
      "PayPayカード ゴールド払い",
    ].find((n) => name === n || name.startsWith(n + "（")) || name
  );
}
const pendingDiscounts = {
  日本通信SIM: [
    "doc10_120",
    "無料通話分と通話オプションの取扱いは、別の割引との併用根拠にはなりません。",
  ],
  だれでもモバイル: [
    "v11_3",
    "ポイント利用規約第3条では他の割引・クーポンと併用できない場合があります。対象の割引名と制限を窓口で確認してください。",
  ],
  スターモバイル: [
    "doc10_89",
    "FS030Wの分割購入に伴う割引は、他の月額割引との併用が未確認です。",
  ],
  ペンギンモバイル: [
    "doc10_95",
    "4名紹介キャンペーンの予告だけでは、他の割引との併用や実施期間を確定できません。",
  ],
  "OCN モバイル ONE": [
    "doc10_101",
    "OCN光モバイル割のセット契約条件だけでは、他の割引との併用可否を確定できません。",
  ],
};
const ocn13 = {
  brand: "OCN モバイル ONE",
  migration: "OCN モバイル ONE → ドコモ ポイ活 MAX移行特典",
  pairs: [
    "5G WELCOME割",
    "端末購入割引",
    "その他の機種割引クーポン",
    "オンラインショップ機種購入&dカード入会&ケータイ料金支払い設定特典",
  ],
  transfer:
    "https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/",
  offer: "OCN 光 モバイルセット 7カ月割引キャンペーン",
  mobile: "OCN光モバイル割",
  fiber: "新2年自動更新型割引",
  conflict: "同時期の他のOCN 光新規申込必須キャンペーン（同社主催）",
  plans: [
    "音声3GB・モバイル割新規申込",
    "500MB・モバイル割新規申込",
    "OCN光モバイル割を契約済み",
  ],
  url: "https://web.archive.org/web/20230304030406id_/https://service.ocn.ne.jp/hikari/hikari-mobile/",
  note: "日本時間3月4日12時04分の保存記録。申込期間は2022年12月21日～2023年3月31日。専用Web・電話・チャットでOCN 光のファミリーまたはマンションを新規申込し、申込3か月後の月末までに開通。モバイルONEは既存契約も可。光の開通月までにモバイル割を新規申込。既存の光契約・他回線のモバイル割・他の光新規特典・解約等は対象外。更新月外の新2年割引または光の解約は当時3,600円の違約金。",
};
function archivedPair13(c, a, b, day, plan) {
  const o = ocn13;
  if (c !== o.brand) return;
  const matches = (primary, others) =>
    (a === primary && others.includes(b)) ||
    (b === primary && others.includes(a));
  if (
    !matches(o.migration, o.pairs) &&
    !matches(o.offer, [o.mobile, o.fiber, o.conflict])
  )
    return;
  if (
    typeof day !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    !Number.isFinite(Date.parse(day)) ||
    new Date(day).toISOString().slice(0, 10) !== day
  )
    return { state: "要確認", reason: "申込日が不正です。" };
  if ([a, b].includes(o.migration)) {
    const i = o.pairs.indexOf(a === o.migration ? b : a);
    if (i < 0) return;
    const result = (state, reason) => ({
      state,
      reason:
        reason +
        " 日本時間6月12日3時50分の保存記録。2025年6月5日開始、保存時点では終了未定。ドコモオンラインショップで対象機種を同時購入しMNP、審査完了が必要。進呈時の会員資格と機種別条件を確認してください。",
      url: o.transfer,
      category: "保存版の移行条件",
      checked: "2025-06-12",
      archive: true,
    });
    if (day < "2025-06-05") return result("対象期間外", "開始日より前です。");
    if (day !== "2025-06-12")
      return result(
        "要確認",
        "機種・特典の変更があるため保存日（日本時間）以外は判定保留です。",
      );
    if (i === 3)
      return result("併用不可", "両特典を満たす場合は移行特典が優先です。");
    if (i === 2)
      return result(
        "対象外",
        "対象2種類以外の値引きが適用されると移行特典の対象外です。",
      );
    return result(
      "条件付き",
      "保存資料で併用が認められた割引です。機種により対象が異なります。特典検索で機種と容量を照合してください。",
    );
  }
  if (![a, b].includes(o.offer)) return;
  const other = a === o.offer ? b : a;
  if (![o.mobile, o.fiber, o.conflict].includes(other)) return;
  const result = (state, reason) => ({
    state,
    reason: reason + " " + o.note,
    url: o.url,
    category: "保存版の申込条件",
    checked: "2023-03-04",
    archive: true,
  });
  if (day < "2022-12-21" || day > "2023-03-31")
    return result("要確認", "判定基準日は当時の受付期間外です。");
  if (day > "2023-03-04")
    return result("要確認", "保存日より後の変更を確認できません。");
  if (other === o.conflict || plan === o.plans[2])
    return result("対象外", "この組み合わせでは7カ月割引の対象外です。");
  if (!o.plans.includes(plan))
    return result("要確認", "コースと申込状況を選択してください。");
  if (plan === o.plans[1])
    return result(
      "条件付き",
      "500MB利用月は月220円引きの対象外です。モバイル割の申込により光のキャンペーン自体は対象になり得ます。光の基本料が0円になる例は新2年割引の同時申込時に限ります。",
    );
  return result(
    "条件付き",
    "適用確定ではありません。音声3GBの公式例では月990円から220円引き。光の基本料0円は新2年自動更新型割引の同時申込時のみ。未申込なら当時の例で月1,210円。開通月の基本料無料と翌月から6か月の特典を分けて確認してください。",
  );
}

function compatible(brand, left, right, day, plan = "") {
  const a = discountName(left),
    b = discountName(right);
  const unknown = {
    state: "要確認",
    reason: "この組み合わせの併用根拠は未登録です。",
  };
  if (!a || !b || a === b)
    return { ...unknown, reason: "異なる割引を2つ選択してください。" };
  const matching = pairRules.filter(
    ([c, x, y]) =>
      c === brand && ((a === x && b === y) || (a === y && b === x)),
  );
  const isDay = (d) =>
    typeof d === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(d) &&
    Number.isFinite(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d;
  if (!isDay(day))
    return { ...unknown, reason: "正しい対象日を指定してください。" };
  const historical = check16(brand,a,b,day,plan) || archivedPair13(brand, a, b, day, plan) || check14(brand,a,b,day);
  if (historical) return historical;
  const inRange = matching.filter(
    (r) => (!r[4] || day >= r[4]) && (!r[5] || day <= r[5]),
  );
  if (inRange.length > 1)
    return {
      ...unknown,
      reason:
        "該当する併用資料が複数あります。対象期間・条件を照合してください。",
    };
  if (matching.length && !inRange.length)
    return { ...unknown, reason: "指定日は資料の対象期間外です。" };
  const rule = inRange[0];
  if (!rule) {
    const [key, note] = pendingDiscounts[brand] || [];
    const [url, ok] = atlasUpdates.signedTerms?.[key] || [];
    if (
      !ok ||
      !url ||
      sourceFailed(url) ||
      !atlasUpdates.sources[url] ||
      atlasUpdates.redirected?.includes(url)
    )
      return unknown;
    return {
      ...unknown,
      reason: unknown.reason + " 関連資料の注意点です。" + note,
      url,
    };
  }
  const [, , , key, start, end, state, reason, category, scopes, more] = rule;
  const [url, valid, checked] = atlasUpdates.signedTerms?.[key] || [];
  if (!url) return unknown;
  const hold = (reason) => ({ state: "要確認", reason, url });
  if (
    !valid ||
    sourceFailed(url) ||
    !atlasUpdates.sources[url] ||
    atlasUpdates.redirected?.includes(url)
  )
    return hold("原典を取得できないか、確認後に変更されています。");
  if (!isDay(checked)) return hold("最終照合日を確認できません。");
  if (!day || day > checked)
    return hold("対象日を指定してください。最終照合日は" + checked + "です。");
  if (key.startsWith("archive:") && plan !== "25ギガプラン")
    return hold(
      "公式の併用例は25ギガプランです。対象プランを指定してください。",
    );
  if (key === "simple3June" && !plan.includes("シンプル3")) return unknown;
  if (!start && day !== checked)
    return hold("この資料は過去の適用開始日を特定できません。");
  if (key.startsWith("doc10_")) {
    if (
      scopes?.length &&
      !scopes.some(
        (x) =>
          x.normalize("NFKC").replace(/\s/g, "") ===
          plan.normalize("NFKC").replace(/\s/g, ""),
      )
    )
      return hold(
        "対象プランを選択してください。対象は " + scopes.join("／") + " です。",
      );
    const refs = [];
    for (const k of more || []) {
      const [u, ok, d] = atlasUpdates.signedTerms[k] || [];
      if (
        !ok ||
        !u ||
        sourceFailed(u) ||
        !atlasUpdates.sources[u] ||
        atlasUpdates.redirected?.includes(u) ||
        d !== checked
      )
        return hold("関連資料の再照合が必要です。");
      refs.push(u);
    }
    let message = reason;
    if (key === "doc10_89")
      message =
        (plan.includes("までの登録")
          ? "登録区分は30回払い・16,500円です。"
          : "登録区分は36回払い・19,800円です。") + message;
    if (key === "doc10_122" && plan.includes("MNP"))
      message = "開通当日は対象外です。" + message;
    return { state, reason: message, url, category, refs, checked };
  }
  return { state, reason, url };
}
promos.push([
  "povo",
  "データ使い放題（24時間）10回分プレゼント",
  "2026-06-19",
  "",
  "https://newsroom.kddi.com/news/detail/kddi_nr-1062_4575.html",
  "発表時点で終了日未定。専用コードを入力して新規登録し期間中にSIM有効化。MNPを含む。データ専用は初回トッピング購入が必要。現在の受付は要照合。",
]);
for (const [url, history] of Object.entries(atlasUpdates.directPhones || {})) {
  if (!history.length) continue;
  const [, name, , policy] = history.at(-1);
  let p = phones.find((p) => p.m === "Nothing" && p.n === name);
  if (!p) {
    p = {
      m: "Nothing",
      n: name,
      c: "Nothing",
      u: url,
      d: "",
      s: Array(17).fill(""),
      offers: [],
      refs: [url],
    };
    phones.push(p);
  }
  for (const [date, n, amount, , availability] of history)
    if (n === name && availability)
      p.offers.push([
        "Nothing",
        date,
        ["メーカー掲載額（構成未確定）"],
        [amount],
        url,
        (availability === "OutOfStock" ? "掲載時在庫なし。" : "") +
          "公式ストアの新品掲載例。最低価格の場合があります。容量・在庫・販売期間は要照合。",
      ]);
  if (policy.length === 2 && !sourceFailed(url)) {
    p.support = [
      "メーカー公表のAndroid更新期間は" +
        policy[0] +
        "年、セキュリティ更新は" +
        policy[1] +
        "年。終了日と最終OSは未確認。",
      url,
    ];
    p.refs = [...new Set([...(p.refs || []), url])];
  }
}
// 過去の適用日はPDF取得日から推測しない。
for (const [c, a, b, url, day] of atlasUpdates.exclusions || []) {
  if (
    sourceFailed(url) ||
    !atlasUpdates.sources[url] ||
    atlasUpdates.redirected?.includes(url)
  )
    continue;
  const fix = (t) =>
    t
      .replaceAll("(", "（")
      .replaceAll(")", "）")
      .replace("おうち割光", "おうち割 光")
      .replace("おうち割でんき", "おうち割 でんき");
  const x = fix(a),
    y = fix(b);
  if (
    pairRules.some(
      (r) => r[0] === c && [r[1], r[2]].includes(x) && [r[1], r[2]].includes(y),
    )
  )
    continue;
  atlasUpdates.signedTerms[url] = [url, true, day];
  pairRules.push([
    c,
    x,
    y,
    url,
    "",
    "",
    "不可",
    "公式提供条件書に併用不可の明記あり。対象プラン・優先する特典は原典を確認。",
  ]);
}

function applyRevisions(plan, log, current, until) {
  const rows = log
    .filter(
      ([brand, name, , , , date]) =>
        brand === plan.c &&
        name.normalize("NFKC") === plan.n.normalize("NFKC") &&
        date <= until,
    )
    .sort((a, b) => a[5].localeCompare(b[5]));
  for (const row of rows) {
    const [, , cap, old, amount, date, url] = row;
    const [last, tiers] = plan.versions.at(-1);
    if (last && last > date) continue;
    if (!last || !tiers.some((r) => r[0] === cap)) {
      plan.alert =
        "改定資料と容量区分または開始日が一致しません。参考額で試算します。";
      break;
    }
    if (
      last === date &&
      tiers.length === 1 &&
      tiers[0][1] === amount &&
      rows.filter((r) => r[5] === date).length === 1
    )
      continue;
    const ok = current.some((x) => JSON.stringify(x) === JSON.stringify(row));
    if (
      !ok ||
      sourceFailed(url) ||
      plan.alert ||
      plan.end ||
      tiers.length !== 1 ||
      tiers[0][1] !== old ||
      last === date ||
      !plan.refs.some((r) => (sources[r] || r) === url) ||
      rows.filter((r) => r[5] === date && r[2] === cap).length !== 1
    ) {
      plan.alert =
        "料金改定資料の適用範囲を再確認してください。参考額で試算します。";
      break;
    }
    plan.versions.push([date, [[cap, amount]]]);
    plan.autoDay = date;
    plan.note =
      (plan.note || "") +
      " 改定前後の税込額・適用開始日と対象契約を公式料金表から取得。";
  }
}
for (const a of plans)
  applyRevisions(
    a,
    atlasUpdates.revisions || [],
    atlasUpdates.liveRevisions || [],
    asOf,
  );
// 公式マスタの観測額。機種名だけの一致で他社版に紐付けない。
const salesUnmapped = [];
function saleTarget(name, carrier) {
  const same = phones.filter(
    (p) => p.n.normalize("NFKC") === name.normalize("NFKC"),
  );
  const bySeller = same.filter((p) => p.offers.some((o) => o[0] === carrier));
  if (bySeller.length === 1) return bySeller[0];
}
function storeObservation(p, row, refs) {
  if (!p) return;
  p.refs = [...new Set([...(p.refs || []), ...refs])];
  const prev = p.offers
    .filter(
      (o) =>
        o[0] === row[0] &&
        o[4] === row[4] &&
        o[2][0] === row[2][0] &&
        o[7] === row[7] &&
        o[8] === row[8] &&
        o[9] === row[9],
    )
    .at(-1);
  if (
    !prev ||
    prev[1] !== row[1] ||
    prev[3][0] !== row[3][0] ||
    prev[5] !== row[5]
  )
    p.offers.push(row);
}
for (const [saved, urls, records] of atlasUpdates.saleBatches?.sb || []) {
  for (const [n, release, cap, id, amount, from, part] of records) {
    const releaseDate =
      /^iPhone 18/.test(n) && release < "2026-01-01" ? "" : release;
    let p = saleTarget(n, sb);
    if (!p) {
      const maker = [
        [/^あんしんファミリースマホ$/, "ZTE"],
        [/^iPhone/, "Apple"],
        [/^Google Pixel/, "Google"],
        [/^Xperia/, "Sony"],
        [/^(AQUOS|LEITZ PHONE|シンプルスマホ)/, "SHARP"],
        [/^Samsung Galaxy/, "Samsung"],
        [/^OPPO/, "OPPO"],
        [/^(Redmi|Xiaomi|REDMI)/, "Xiaomi"],
        [/^moto/, "motorola"],
        [/^arrows/, "FCNT"],
        [/^(DuraForce|DIGNO)/, "京セラ"],
      ].find(([re]) => re.test(n));
      if (!maker || phones.some((r) => r.c === sb && r.n === n)) {
        salesUnmapped.push([sb, n, id]);
        continue;
      }
      p = {
        m: maker[1],
        n,
        c: sb,
        d: releaseDate,
        s: Array(17).fill(""),
        u: urls[0],
        offers: [],
      };
      phones.push(p);
    }
    storeObservation(
      p,
      [
        sb,
        saved,
        [cap],
        [amount],
        urls[1],
        "SoftBank公式の機種台帳と一括価格欄を商品ID " +
          id +
          " で照合。" +
          (part ? "24回×" + part.toLocaleString("ja-JP") + "円と一致。" : "") +
          (from ? "価格表の開始欄 " + from + "。" : "") +
          (releaseDate
            ? "販売元発売日 " + releaseDate
            : "台帳の日付に疑義があり発売日は保留") +
          "。在庫・割引・現在の販売可否は要確認。",
        null,
        "販売元の一括額",
        id,
      ],
      urls,
    );
  }
}
for (const [saved, urls, records] of atlasUpdates.saleBatches?.ym || []) {
  for (const [
    name,
    method,
    price,
    cond,
    discount,
    orderId,
    reduction,
  ] of records) {
    if (!orderId || reduction === undefined) continue;
    const cap = name.match(/(\d+GB)$/)?.[1];
    const base = cap ? name.slice(0, -cap.length).trim() : name;
    let p = saleTarget(base, ym);
    if (
      !p &&
      /^iPhone (?:\d+e?|SE\(第3世代\))$/.test(base) &&
      /^iphone/.test(orderId)
    ) {
      p = {
        m: "Apple",
        n: base,
        c: ym,
        d: "",
        s: Array(17).fill(""),
        u: urls[0],
        offers: [],
      };
      phones.push(p);
    }
    if (!p) {
      salesUnmapped.push([ym, name, method]);
      continue;
    }
    const regular = method === "機種変更" && !discount && !cond;
    storeObservation(
      p,
      [
        ym,
        saved,
        [cap || "容量区分なし"],
        [price],
        urls[0],
        "公式オンラインストアの" +
          method +
          "欄。" +
          (cond ? cond + "。" : "") +
          "受付ID " +
          orderId +
          "。" +
          (discount
            ? "値引き欄の合計 " + reduction.toLocaleString("ja-JP") + "円。"
            : "") +
          "取扱い・在庫と適用条件は別途確認。",
        null,
        regular ? "機種変更欄" : "条件付き特価",
        method,
        orderId,
      ],
      urls,
    );
  }
}
function applyNotice(a, entry, cutoff) {
  const [brand, name, dt, delta, url] = entry;
  if (brand !== a.c || name !== a.n || dt > cutoff) return;
  const before = a.versions.filter(([date]) => date && date < dt).at(-1);
  const exact = a.versions.find(([date]) => date === dt);
  if (
    !before ||
    !a.refs.some((r) => (sources[r] || r) === url) ||
    sourceFailed(url) ||
    !Number.isSafeInteger(delta) ||
    delta <= 0 ||
    before[1].some(([g, v]) => !Number.isSafeInteger(v)) ||
    a.keep === false
  ) {
    a.alert = "改定前の料金、対象プラン、または資料の照合が必要です。";
    return;
  }
  const after = before[1].map(([g, v]) => [g, v + delta]);
  if (exact) {
    if (JSON.stringify(after) !== JSON.stringify(exact[1])) {
      a.alert = "税込改定幅と収録版が不一致です。";
      return;
    }
  } else {
    if (a.versions.at(-1) !== before || a.alert) {
      a.alert = "改定対象の料金版を特定できません。";
      return;
    }
    a.versions.push([dt, after]);
  }
  a.autoDay = dt;
  a.notice = { url, dt, delta };
}
for (const entry of atlasUpdates.feeNotices || [])
  for (const plan of plans) applyNotice(plan, entry, asOf);
for (const [a, b, result, note] of atlasUpdates.gridPairs || [])
  pairRules.push([au, a, b, "comboA7", "", "", result, note]);
for (const row of [
  [
    "mineo",
    "複数回線割引",
    "家族割引",
    "comboM7",
    "",
    "",
    "不可",
    "同一回線の場合、家族割引を優先。",
  ],
  [
    rk,
    "最強こども割",
    "最強青春割",
    "comboR7",
    "",
    "",
    "不可",
    "同じ回線に両方の割引を適用できません。",
  ],
  [
    doc,
    "ドコモ光セット割",
    "home 5Gセット割",
    "comboD7",
    "",
    "",
    "不可",
    "同時に条件を満たす場合はドコモ光セット割が優先。対象プランとペア回線を確認。",
  ],
  [
    au,
    "スマホトクするプログラム＋",
    "下取り",
    "retK",
    "",
    "",
    "不可",
    "KDDIの下取り特典と併用不可。",
  ],
  ...["通話オプション割引キャンペーン2", "留守電パック割引キャンペーン"].map(
    (n) => [
      lm,
      "LINEMO紹介キャンペーン",
      n,
      "comboL2",
      "",
      "",
      "条件付き可",
      "提供条件書の併用可の欄に記載あり。対象回線・各キャンペーンの期間は別途照合。",
    ],
  ),
  [
    lm,
    "LINEMO紹介キャンペーン",
    "紹介経由の契約事務手数料無料（2026年8月開催）",
    "comboL7",
    "2026-08-10",
    "2026-08-23",
    "条件付き可",
    "申込翌月末までに開通などの条件あり。",
  ],
])
  if (atlasUpdates.signedTerms[row[3]]) pairRules.push(row);
for (const [url, history] of Object.entries(atlasUpdates.productLog || {})) {
  for (const [stamp, company, maker, name, amount] of history) {
    const vendor = plans.some((a) => a.c === company);
    if (!vendor && company !== maker) continue;
    let phone = phones.find((p) => p.c === company && p.n === name);
    if (!phone && vendor) phone = saleTarget(name, company);
    if (!phone) {
      phone = {
        m: maker,
        n: name,
        c: company,
        u: url,
        d: "",
        s: Array(17).fill(""),
        refs: [url],
        offers: [],
      };
      phones.push(phone);
    }
    if (phone.m !== maker) continue;
    if (!vendor && !amount) {
      phone.refs = [...new Set([...(phone.refs || []), url])];
      continue;
    }
    storeObservation(
      phone,
      [
        company,
        stamp,
        amount ? ["掲載構成"] : [],
        amount ? [amount] : [],
        url,
        "公式製品ページから取得。記録日は掲載確認日。発売日・契約条件・在庫は未確定。",
        null,
        "製品ページ",
      ],
      [url],
    );
  }
}
function tariffHold(a, holds) {
  for (const id of a.refs) {
    const url = sources[id] || id;
    if (!holds[url]) continue;
    a.alert =
      "料金資料の再確認が必要です（" +
      holds[url] +
      "）。参考額で試算します。";
  }
}
for (const plan of plans) tariffHold(plan, atlasUpdates.tariffHolds || {});

for (const [brand, x, y, key] of atlasUpdates.programPairs || []) {
  if (
    !pairRules.some(
      (r) =>
        r[0] === brand && [r[1], r[2]].includes(x) && [r[1], r[2]].includes(y),
    )
  )
    pairRules.push([
      brand,
      x,
      y,
      key,
      "",
      "",
      "不可",
      "公式一覧の内容欄に併用不可の記載があります。対象SIM・申込窓口・購入条件も確認してください。",
    ]);
}
for (const batch of [...(atlasUpdates.motoPrices || []), atlasUpdates.moto66]) {
  if (!batch) continue;
  const [day, url, rows] = batch;
  for (const [name, price, sale, link] of rows) {
    let p = phones.find(
      (o) => o.m === "motorola" && o.n === name && o.c === "motorola",
    );
    if (!p) {
      p = {
        m: "motorola",
        n: name,
        c: "motorola",
        u: link,
        d: "",
        s: Array(17).fill(""),
        refs: [url],
        offers: [],
      };
      phones.push(p);
    }
    const launch = batch === atlasUpdates.moto66;
    storeObservation(
      p,
      [
        "MOTO STORE",
        day,
        [launch ? "発売発表時" : sale ? "期間限定" : "直販掲載額"],
        [price],
        url,
        launch
          ? "2025年7月10日発売予定と発表した時点の税込予定価格。"
          : (sale ? "期間限定セールの表示あり。" : "") +
            "直販の税込表示。カラー別在庫と販売条件は要確認。",
        null,
        launch ? "発表価格" : sale ? "条件付き特価" : "直販掲載額",
      ],
      [url, link],
    );
  }
}

for (const [url, log] of Object.entries(atlasUpdates.ymCatalog || {})) {
  for (const [day, rows] of log)
    for (const [name, maker, edited, cap, total, id] of rows) {
      let p = saleTarget(name, ym);
      if (!p && !phones.some((o) => o.n === name && o.c === ym)) {
        p = {
          m: maker,
          n: name,
          c: ym,
          d: "",
          s: Array(17).fill(""),
          u: url,
          offers: [],
        };
        phones.push(p);
      }
      if (!p || p.m !== maker) continue;
      storeObservation(
        p,
        [
          ym,
          day,
          [cap],
          [total],
          url,
          "公式製品一覧の機種代金。受付ID " +
            id +
            "。資料更新日 " +
            edited +
            "。契約種別2種類以上で支払総額と割引の和を確認。現在の在庫・割引は要確認。",
          null,
          "機種代金欄",
          id,
        ],
        [url],
      );
    }
}

const archiveMisses = [];
for (const [
  name,
  c,
  day,
  cap,
  amount,
  url,
  note,
  proof,
  kind,
] of atlasUpdates.officialHistory || []) {
  const rows = phones.filter(
    (p) =>
      p.n === name &&
      (p.offers.some((o) => o[0] === c) ||
        (c === uq &&
          p.model === "A2782" &&
          ["64GB", "128GB", "256GB"].includes(cap))),
  );
  if (rows.length !== 1) {
    archiveMisses.push([name, c, day, amount]);
    continue;
  }
  const p = rows[0];
  const detail = proof
    ? "当時の公式ページの保存記録（日本時間）。現行の販売額・改定日ではありません。"
    : "公式資料の日付。現行の販売額ではありません。";
  const before = p.d && p.d > day;
  const label = before ? "発売前の掲載額" : kind;
  p.offers.push([
    c,
    day,
    [label + "　" + cap],
    [amount],
    url,
    (before ? "発売前の掲載です。発売後の販売実績は未確認。 " : "") +
      note +
      (proof?.orderId ? " 受付ID " + proof.orderId + "。" : "") +
      " " +
      detail,
    proof,
    label,
  ]);
}

// 販売元と機種名が一致した仕様だけを補完。異なる容量の組は別々に保持。
const hardwareRows = [...(atlasUpdates.commonSheets || [])];
for (const [url, history] of Object.entries(atlasUpdates.specLog || {})) {
  const [day, brand, name, fields] = history.at(-1);
  hardwareRows.push([
    brand,
    name,
    url,
    fields,
    day,
    sourceFailed(url) ? "保留" : "公式仕様",
  ]);
}
for (const [brand, name, url, fields, pr] of atlasUpdates.savedSheets || []) {
  hardwareRows.push([
    brand,
    name,
    url,
    fields,
    pr.timestamp.slice(0, 8).replace(/(....)(..)(..)/, "$1-$2-$3"),
    "保存版（UTC）",
    pr,
  ]);
}
for (const p of phones) {
  p.s = Array.from({ length: 17 }, (_, i) => p.s?.[i] || "");
  if (p.c === "SoftBank" && p.s[14] && !p.s[16]) {
    p.s[16] = p.s[14];
    p.s[14] = "";
  }
  p.hardware = hardwareRows.filter(
    (r) => (r[0] ?? null) === (p.c ?? null) && r[1] === p.n,
  );
  p.origins = {};
  const ok = p.hardware.filter((r) => r[5] !== "保留");
  for (let i = 0; i < 17; i++) {
    if (p.s[i] || i === 14 || i === 15) continue;
    const set = [...new Set(ok.map((r) => r[3][i]).filter(Boolean))];
    if (
      set.length === 1 &&
      (!(i === 2 || i === 3) ||
        ok.filter((r) => r[3][2] || r[3][3]).every((r) => r[3][i]))
    ) {
      p.s[i] = set[0];
      p.origins[i] = ok.find((r) => r[3][i])?.[2];
    }
  }
}
for (const p of phones) {
  const match = phones.filter(
    (q) =>
      q !== p &&
      q.m === p.m &&
      q.n.normalize("NFKC") === p.n.normalize("NFKC") &&
      !q.c &&
      q.m === "Apple" &&
      q.s[0] &&
      (q.u || q.refs?.[0]),
  );
  if (match.length !== 1 || (p.model && p.model !== match[0].model)) continue;
  const q = match[0];
  for (const i of [0, 1, 4, 5, 6, 7, 9, 10, 12, 13]) {
    if (!p.s[i] && q.s[i]) {
      p.s[i] = q.s[i];
      p.origins[i] = sources[q.u] || q.u || q.refs[0];
    }
  }
  if (Object.keys(p.origins).length)
    p.hardware.push([
      p.c,
      p.n,
      sources[q.u] || q.u || q.refs[0],
      {},
      "",
      "Apple同名機種の共通仕様。販売構成は別途確認",
    ]);
}

pairRules.push(...(atlasUpdates.faqRules || []));

for (const p of phones) {
  if (!["IIJmio", "Y!mobile"].includes(p.c)) continue;
  const rows = hardwareRows.filter(
    ([c, n, u, f, d, status]) =>
      ((c === "motorola" && p.c === "IIJmio") ||
        (c === "Xiaomi" && p.m === "Xiaomi")) &&
      p.n === n &&
      status === "公式仕様" &&
      f[0],
  );
  if (rows.length !== 1) continue;
  const [, , u, f, d] = rows[0];
  const common = {};
  for (const i of [0, 1, 4, 5, 6]) {
    if (p.s[i] || !f[i]) continue;
    common[i] = p.s[i] = f[i];
    p.origins[i] = u;
  }
  if (Object.keys(common).length)
    p.hardware.push([
      p.c,
      p.n,
      u,
      common,
      d,
      "国内メーカー共通仕様。購入時の型番を要確認",
    ]);
}
// IIJの発売発表。メーカー直販の発売価格と分ける。
{
  const url = "https://www.iijmio.jp/info/iij/1752626431.html",
    p = phones.find((p) => p.c === "ASUS" && p.n === "Zenfone 12 Ultra");
  const terms =
    "2025年8月31日まで。ギガプランの音声SIMまたは音声eSIMへのMNPと端末同時申込。1契約者（mioID）につき1台まで。";
  if (p) {
    for (const [cap, price, monthly, sale, reduced] of [
      ["12GB/256GB", 149800, 6249, 129800, 5409],
      ["16GB/512GB", 169800, 7085, 149800, 6243],
    ]) {
      for (const special of [false, true]) {
        storeObservation(
          p,
          [
            "IIJmio",
            "2025-07-24",
            ["RAM/ROM " + cap],
            [special ? sale : price],
            url,
            (special ? terms : "販売開始時の通常価格。") +
              " 税込一括。24回払いは月額" +
              (special ? reduced : monthly) +
              "円。回線同時契約が必要です。",
            null,
            special ? "条件付き特価" : "発表価格",
          ],
          [url],
        );
      }
    }
    promos.push([
      "IIJmio",
      "サマーキャンペーン スマホ大特価セール（Zenfone 12 Ultra 追加分）",
      "2025-07-24",
      "2025-08-31",
      url,
      terms,
    ]);
  }
}
// 旧URLからの転送先と申込画面を区別。発売日を価格の適用日と解釈しない。
for (const p of phones.filter((p) => p.n === "Google Pixel 9a")) {
  const y = p.offers.filter((o) => o[0] === ym);
  if (!y.length || y.some((o) => o[3].length)) continue;
  const page = "https://www.ymobile.jp/lineup/smartphone/pixel9a/";
  const order = "https://order.ymobile.jp/store/CHDO0001/entry/pixel9a/device";
  p.refs = [
    ...new Set([
      ...(p.refs || []),
      page,
      order,
      "https://www.ymobile.jp/lineup/common/json/v2/android.json",
      "https://ymobile-store.yahoo.co.jp/lineup/pixel9a/",
    ]),
  ];
  for (const o of y) {
    if (o[4] === "https://www.ymobile.jp/lineup/pixel9a/") {
      o[4] = page;
      o[5] =
        "2025年9月12日は発売日です。2026年12月30日の確認時点で公式ページは店舗別価格の案内、オンライン申込は受付終了、公式オンラインストア ヤフー店は在庫なし。公式商品データの新品128GBは価格欄が空です。中古のPixel 9や査定時負担金とは区別してください。128GBの一括価格・割引額は未確認です。";
    }
  }
}

// 仕様表の照合単位は販売元・機種・型番。海外発表の値は国内版の確定欄に転記しない。
const verificationRows = [];
for (const p of phones) {
  p.extraSpecs = [];
  const record = (u, d, kind, f, note, policy = "") => {
    const priceOnly = kind==="手動照合" && note.startsWith("Y!mobileの搭載OS欄と注記") &&
      atlasUpdates.checks[u]?.[2]==="通常価格の照合不可" && !atlasUpdates.issues[u] && !atlasUpdates.sources[u]?.[1];
    const hold = kind === "保留" || (!priceOnly && sourceFailed(u));
    const globalOnly = note.includes("海外仕様");
    const status = hold ? "保留" : kind;
    const row = [p.c, p.n, u, f, d, hold ? "保留" : note + "・" + kind];
    verificationRows.push([
      p.m,
      p.n,
      p.c,
      p.model,
      u,
      d,
      status,
      note,
      f,
      policy,
    ]);
    p.extraSpecs.push({ u, d, status, note, f, policy, globalOnly });
    p.hardware.push(row);
    if (hold) return;
    if (!globalOnly) {
      for (const i of [
        1,
        4,
        5,
        6,
        7,
        11,
        13,
        14,
        16,
        ...(note.startsWith("J:COM国内販売開始時") ? [9] : []),
        ...(note.startsWith("au発売時仕様") ? [3, 8, 9, 10] : []),
      ]) {
        if (!f[i] || p.s[i]) continue;
        p.s[i] = f[i];
        p.origins[i] = u;
      }
    }
    if (policy && !globalOnly) {
      const old = p.support || [];
      p.support = [
        (old[0] ? old[0] + " " : "") + policy,
        ...new Set([...old.slice(1), u]),
      ];
    }
  };
  for (const [u, d, status, rows] of atlasUpdates.lifecycle || []) {
    for (const [m, n, c, code, f, note, policy] of rows) {
      if (
        m === p.m &&
        n === p.n &&
        c === (p.c || "未確認") &&
        code === (p.model || "未確認")
      )
        record(u, d, status, f, note, policy);
    }
  }
  if (p.c === doc) {
    const matches = (atlasUpdates.docSpec || []).filter(([u, d, code]) =>
      p.n.endsWith(" " + code),
    );
    if (matches.length === 1) {
      const [u, d, code, year, fields, os] = matches[0];
      record(
        u,
        d,
        "ドコモ技術資料",
        fields,
        year +
          "年モデル " +
          code +
          (os ? "。同資料の記載は" + os + "。初期・最終OSは別途確認。" : ""),
      );
    }
  }
  const keyOS = (v) =>
    v.normalize("NFKC").replace(/[ ®™]/g, "").replace(/TM/g, "").toLowerCase();
  const startRows = (atlasUpdates.launchOS || []).filter(
    ([day, c, n, os, u, index, src]) =>
      c === p.c &&
      keyOS(n) === keyOS(p.n) &&
      !sourceFailed(src) &&
      (!index || !sourceFailed(index)),
  );
  if (startRows.length) {
    const [d, c, n, os, u, index] = startRows[0];
    const agree =
      startRows.every((r) => r[3] === os) &&
      (!p.s[16] || keyOS(p.s[16]) === keyOS(os)) &&
      (!p.s[14] || keyOS(p.s[14].split("（")[0]) === keyOS(os));
    if (!agree) record(u, d, "保留", {}, "発売日注記と仕様欄のOSに相違あり");
    else if (!p.s[14]) {
      record(u, d, "発売時の明記", { 14: os }, "販売元の仕様欄・発売時の注記");
      if (index)
        p.hardware.push([c, n, index, {}, d, "UQ mobile 機種別OSと注釈番号"]);
    }
  }
  if (p.sharpInitial) {
    const [os, code] = p.sharpInitial,
      u = atlasUpdates.sharpURL,
      d = atlasUpdates.sources[u]?.[0];
    if (d && /^Android ?[0-9]+$/.test(os)) {
      if (p.s[14] && keyOS(p.s[14].split("（")[0]) !== keyOS(os))
        record(u, d, "保留", {}, "初期OSに相違あり・" + code);
      else
        record(
          u,
          d,
          "発売時の明記",
          { 14: os },
          "シャープの販売元別サポート一覧・" + code,
        );
    }
  }
  const sony =
    p.m === "Sony"
      ? atlasUpdates.sonySecurity?.[
          p.n.replace(/ (SO-\d{2}[A-Z]|SOG\d{2})$/, "")
        ]
      : null;
  const fc =
    p.m === "FCNT" ? atlasUpdates.fcntSecurity?.[p.n.split(" ").at(-1)] : null;
  if (sony || fc) {
    const u = sony
      ? "https://www.sony.jp/xperia/product/aer/"
      : "https://www.fcnt.com/business/product/arrows/aer/aer-security/";
    const [end, os] = sony || fc;
    const verified = atlasUpdates.sources[u]?.[0];
    if (verified && /^Android ?\d+$/.test(os))
      record(
        u,
        verified,
        "出荷時の公表値",
        { 14: os + (sony ? "（法人資料）" : "") },
        "メーカー法人向け資料。セキュリティ更新期限 " + end,
      );
  }
}
for (const rule of [
  ...(atlasUpdates.pairs9 || []),
  ...(atlasUpdates.moreGrids || []),
]) {
  pairRules.push(rule);
  const [brand, title, other, key, start, end, state, note] = rule;
  const [url, valid] = atlasUpdates.signedTerms?.[key] || [];
  if (start && valid && url && !sourceFailed(url))
    promos.push([
      brand,
      title,
      start,
      end,
      url,
      other + "との併用は" + state + "。" + note,
    ]);
}
for (const p of phones) {
  p.rollouts = [];
  if (p.c !== doc) continue;
  for (const [url, n, rows, d] of atlasUpdates.rollouts || []) {
    if (p.n !== n || sourceFailed(url)) continue;
    p.rollouts = rows.map(([day, os]) => [day, os, url, d]);
  }
}

for (const r of atlasUpdates.rules10 || []) pairRules.push(r);
if (atlasUpdates.signedTerms.doc10_108)
  priorReturns.push([
    sb,
    "新トクするサポート（旧制度の査定・負担金）",
    "doc10_108",
    "特典申込の翌月末までに回収と査定が必要。スマホが査定基準を満たさず特典利用を希望する場合、あんしん保証パックサービス非加入時の負担金は22,000円。加入時は査定時点の指定額。利用不可となる条件や残額も原典で照合。",
  ]);

// SoftBank年次資料。掲載年を契約日・発売日に変換しない。
const annualRecords = [];
for (const [n, cap, amount, year, k, splits] of atlasUpdates.priceSheets10 ||
  []) {
  const [u, valid, d] = atlasUpdates.signedTerms[k] || [];
  if (
    !u ||
    !valid ||
    sourceFailed(u) ||
    !atlasUpdates.sources[u] ||
    atlasUpdates.redirected?.includes(u)
  )
    continue;
  const targets = phones.filter((p) => p.n === n && p.m === "Apple" && !p.c);
  const p = saleTarget(n, sb) || (targets.length === 1 ? targets[0] : null);
  if (!p) continue;
  const detail = splits.length
    ? splits
        .map(([m, a]) => a.toLocaleString("ja-JP") + "円×" + m + "回")
        .join(" ＋ ")
    : "支払区分により各回の金額が異なります";
  const note =
    year +
    "年の機種代金表。" +
    (year === 2025 ? "契約種別ごとの" : "端末とUSIMのセット時の") +
    "税込総額。" +
    detail +
    "。適用開始日・現在の販売額は未確認。返却による免除、割引は含みません。";
  storeObservation(
    p,
    [
      sb,
      String(year) + "年資料",
      [cap],
      [amount],
      u,
      note,
      null,
      "年度別機種代金",
    ],
    [u],
  );
  annualRecords.push([n, cap, year, amount, detail, u, d]);
}

// A current rate table is evidence of a posted amount only.
function signed10(k) {
  const [u, ok, d] = atlasUpdates.signedTerms[k] || [];
  return ok &&
    d &&
    atlasUpdates.sources[u]?.[0] === d &&
    !sourceFailed(u) &&
    !atlasUpdates.redirected?.includes(u)
    ? u
    : null;
}
const find10 = (c, n) => plans.find((p) => p.c === c && p.n === n);
const jp10 = "日本通信SIM";
for (const [n, keys, earlier, note] of [
  [
    "合理的 みんなのプラン",
    ["jp2023A", "doc10_136", "doc10_17"],
    [
      ["2021-06-03", [[6, 1390]]],
      ["2023-04-28", [[10, 1390]]],
    ],
    "2023年4月28日に6GBから10GB、2024年9月30日に20GBへ既存回線も自動増量。5分かけ放題オプションへの無料変更は2023年4月28日から。",
  ],
  [
    "合理的 50GBプラン",
    ["jp2023B", "doc10_138", "doc10_17"],
    [["2023-11-27", [[30, 2178]]]],
    "旧・合理的30GBプラン。2024年9月30日から既存回線も50GBへ自動増量、名称変更。",
  ],
]) {
  const p = find10(jp10, n);
  if (p && keys.every(signed10) && p.versions[0][0] === "2024-09-30") {
    p.versions.unshift(...earlier);
    p.start = earlier[0][0];
    p.refs = [...new Set([...p.refs, ...keys.map(signed10)])];
    p.note = note;
    if (n.includes("50GB")) p.changingName = true;
  }
}
if (signed10("doc10_140") && !find10(jp10, "合理的シンプル290")) {
  plans.push({
    c: jp10,
    n: "合理的シンプル290",
    start: "2022-01-27",
    end: "",
    refs: [signed10("doc10_140")],
    versions: [["2022-01-27", [[1, 290]]]],
    call: "11円／30秒（国内対象通話）",
    note: "基本1GB。追加220円／GBの従量制です。基本料のみ表示。上限設定や利用量、通話料、オプションは含みません。",
    noYear: true,
  });
}
for (const name of ["Aプラン SU 50GB", "Aプラン ST 50GB"]) {
  const plan = find10("J:COM MOBILE", name);
  const original = signed10("extra12_425");
  if (!plan) continue;
  if (!original) {
    plan.alert = "50GBの提供開始資料を再確認できないため参考額で試算します。";
    continue;
  }
  plan.start = "2025-10-01";
  plan.versions[0][0] = plan.start;
  delete plan.snapshotDay;
  plan.note =
    "月額3,828円。データ盛の適用時60GB。eSIMは対象サービスとのID一致などの条件を原典で確認してください。";
  plan.refs.push(original);
}
for (const [c, n, tiers, u, d] of atlasUpdates.currentFees || []) {
  const p = find10(c, n);
  if (!p || !tiers.length) continue;
  p.refs = [...new Set([...p.refs, u])];
  if (!sourceFailed(u)) {
    p.table10 = { tiers, u, d };
  }
  if (
    sourceFailed(u) ||
    JSON.stringify(publishedTiers(p, d)) !== JSON.stringify(tiers)
  )
    p.alert =
      "公式掲載額と登録料金が一致しないため参考額で試算します。対象契約と改定日を照合してください。";
}
const pg10 = "ペンギンモバイル";
if (signed10("penguin10") && signed10("doc10_122")) {
  const picture = signed10("penguin10");
  const day = atlasUpdates.signedTerms.penguin10[2];
  const old = find10(pg10, "音声通話付SIM");
  const packages10 = [
    [5, 990, 1155, 1760],
    [24, 1628, 1793, 2178],
    [30, 2728, 2893, 3278],
    [40, 3696, 3861, 4246],
    [120, 4796, 4961, 5346],
  ];
  for (const [cap, ...prices] of packages10) {
    for (const [idx, kind] of [
      "データ専用",
      "データ＋SMS",
      "音声通話付SIM",
    ].entries()) {
      const n = kind + " " + cap + "GB";
      if (find10(pg10, n)) continue;
      const voice = idx === 2;
      plans.push({
        c: pg10,
        n,
        start: null,
        end: "",
        refs: [picture, signed10("doc10_122")],
        versions: [[null, [[cap, prices[idx]]]]],
        snapshotDay: day,
        noYear: true,
        observation: { day, fee: prices[idx], url: picture },
        call: voice ? "国内対象通話22円／30秒" : "音声通話なし",
        note:
          "運営元の掲載額。20歳未満契約不可。開通作業料3,300円、SIM発行433円。" +
          (voice
            ? "かけ放題は5分770円、15分1,375円、フル2,035円。MNPの場合は開通翌日午前10時頃から。"
            : "かけ放題は利用不可。"),
      });
    }
  }
  if (old)
    old.note =
      "販売店の旧資料。容量別の掲載額は運営元の各プランを参照。旧契約の最低利用期間・解約条件は契約書で照合してください。";
}

function holdMissingTables(list, failed) {
  for (const plan of list)
    if (failed.includes(plan.c))
      plan.alert =
        "公式料金表の照合に失敗したため、参考額で試算します。料金履歴も確認してください。";
}
holdMissingTables(plans, atlasUpdates.failedTables || []);

// 保存日は契約の適用開始日に転用しない。
const wayback12 = [
  [
    "SoftBank",
    "20230617075625",
    "https://www.softbank.jp/mobile/campaigns/list/",
    "https://web.archive.org/web/20230617075625id_/https://www.softbank.jp/mobile/campaigns/list/",
    "dd2f690e941a45d2975e557059a55b3cc5bf3b4e3d1069a74721995732f1080d",
    "キャンペーン一覧。動的な明細の復元は未確認。",
  ],
  [
    "SoftBank",
    "20241202170442",
    "https://www.softbank.jp/mobile/campaigns/list/",
    "https://web.archive.org/web/20241202170442id_/https://www.softbank.jp/mobile/campaigns/list/",
    "4db1296d3e6c63afb5700734901ec5a38241b93fbf7d7660410013800c9b9573",
    "キャンペーン一覧。動的な明細の復元は未確認。",
  ],
  [
    "Y!mobile",
    "20250614125732",
    "https://www.ymobile.jp/common_c/docs/lineup_data.csv",
    "https://web.archive.org/web/20250614125732id_/https://www.ymobile.jp/common_c/docs/lineup_data.csv",
    "4648e1ee385a0d66cc2c3e378cf5d8e32d9be19718303b119ee19b66d5e6eaba",
    "旧商品CSV。Pixel 9a発売前。",
  ],
  [
    "Y!mobile",
    "20250909162229",
    "https://www.ymobile.jp/lineup/common/json/v2/android.json",
    "https://web.archive.org/web/20250909162229id_/https://www.ymobile.jp/lineup/common/json/v2/android.json",
    "8175f1961f0c7703050e076b880d9436c2131548c7dbb184a58d651438946b4c",
    "Pixel 9a発売前の商品一覧。対象価格なし。",
  ],
  [
    "Y!mobile",
    "20251209130601",
    "https://order.ymobile.jp/store/CHDO0001/entry/pixel9a/device",
    "https://web.archive.org/web/20251209130601id_/https://order.ymobile.jp/store/CHDO0001/entry/pixel9a/device",
    "19fccc99023a1bb9838906c9bfcac273f6e995e745dc466ae52853f199e7aea7",
    "Pixel 9a購入画面。価格データの保存なし。",
  ],
  [
    "Y!mobile",
    "20260226154901",
    "https://www.ymobile.jp/lineup/smartphone/pixel9a/",
    "https://web.archive.org/web/20260226154901id_/https://www.ymobile.jp/lineup/smartphone/pixel9a/",
    "d4e92247814d7d206e8b06f0d0baadd9b845833911f935ab4b5c57800a175e70",
    "Pixel 9a製品ページ。購入総額の確認不可。",
  ],
  [
    "Y!mobile",
    "20260506131615",
    "https://www.ymobile.jp/lineup/smartphone/pixel9a/",
    "https://web.archive.org/web/20260506131615id_/https://www.ymobile.jp/lineup/smartphone/pixel9a/",
    "92a0321cbe29815d3ac44c5ad51ed2bbbb37ef37e408a71cbeba1af5e14ff468",
    "Pixel 9a製品ページ。購入総額の確認不可。",
  ],
  [
    "au",
    "20240415020508",
    "https://www.au.com/mobile/product/smartphone/basio_active2/spec/",
    "https://web.archive.org/web/20240415020508id_/https://www.au.com/mobile/product/smartphone/basio_active2/spec/",
    "a01b35bbbe16d701e338184c17bfb1a98ab55bcc44f4f46023176d61392592ee",
    "BASIO active2 発売時OSの注記6",
  ],
  [
    "au",
    "20240723020046",
    "https://www.au.com/mobile/product/smartphone/galaxy_a55_5g/spec/",
    "https://web.archive.org/web/20240723020046id_/https://www.au.com/mobile/product/smartphone/galaxy_a55_5g/spec/",
    "37a1b4fdc813b7eb0bdb3949fa192cd25f946cb4ae7ffc1d5d193b1053011eef",
    "Galaxy A55 5G 発売時OSの注記6",
  ],
  [
    "au",
    "20241203114614",
    "https://www.au.com/mobile/product/smartphone/redmi_note_13_pro_5g/spec/",
    "https://web.archive.org/web/20241203114614id_/https://www.au.com/mobile/product/smartphone/redmi_note_13_pro_5g/spec/",
    "cc8587e932f4585c7a523ff23937ff8768e7c0b0e3f51d3adb793a1a71df02e6",
    "Redmi Note 13 Pro 5G 発売時OSの注記6",
  ],
  [
    "au",
    "20250211055544",
    "https://www.au.com/mobile/product/smartphone/xiaomi_14t/spec/",
    "https://web.archive.org/web/20250211055544id_/https://www.au.com/mobile/product/smartphone/xiaomi_14t/spec/",
    "bae84f68b205877c5bf8cfa62b3722be9c62b9eff87c22b0c0e12fb2c0d6cac4",
    "Xiaomi 14T 発売時OSの注記6",
  ],
  [
    "au",
    "20250912123253",
    "https://www.au.com/mobile/product/smartphone/galaxy_z_fold7/spec/",
    "https://web.archive.org/web/20250912123253id_/https://www.au.com/mobile/product/smartphone/galaxy_z_fold7/spec/",
    "7954a7fae94e2187996dc3fe142e10e9ddab844e58d9773a1e20054dafb5e625",
    "Samsung Galaxy Z Fold7 発売時OSの注記6",
  ],
  [
    "au",
    "20250912124644",
    "https://www.au.com/mobile/product/smartphone/galaxy_z_flip7/spec/",
    "https://web.archive.org/web/20250912124644id_/https://www.au.com/mobile/product/smartphone/galaxy_z_flip7/spec/",
    "e502fb50ecbdd4f42285180cd8c94b42b22d9bb153812a32a8b090534aad432f",
    "Samsung Galaxy Z Flip7 発売時OSの注記6",
  ],
  [
    "だれでもモバイル",
    "20230703052241",
    "https://daredemomobile.com/",
    "https://web.archive.org/web/20230703052241id_/https://daredemomobile.com/",
    "acbc70cb5ecabfab51bd0a23038d9a64456997afc6b41d124079076b742936ed",
    "24時間かけ放題付きの最低掲載額は税込3,300円から。条件と容量は別途確認。",
  ],
  [
    "スターモバイル",
    "20230327203351",
    "https://www.starservice.jp/news/",
    "https://web.archive.org/web/20230327203351id_/https://www.starservice.jp/news/",
    "ba0d4626ed3cc54df16431d6152a28d252c70533a79899524d9d665504f9de5b",
    "過去のお知らせ。利用者の割引併用を示す記載は確認できず。",
  ],
  [
    "スターモバイル",
    "20250119034157",
    "https://www.starservice.jp/news/",
    "https://web.archive.org/web/20250119034157id_/https://www.starservice.jp/news/",
    "4a573010eb83c342423a04a6f7a2951c52569d95fd2bf5e98d532493ac726b2a",
    "過去のお知らせ。利用者の割引併用を示す記載は確認できず。",
  ],
  [
    "ペンギンモバイル",
    "20230928172205",
    "https://jlba.club/penguin-mobile/",
    "https://web.archive.org/web/20230928172205id_/https://jlba.club/penguin-mobile/",
    "da31d5ae3a21cf1425489cba7b863d438cf6912618ed327092ca8b5ede91e032",
    "過去の告知一覧。独立した値引きの併用は未確認。",
  ],
  [
    "ペンギンモバイル",
    "20241211122436",
    "https://jlba.club/penguin-mobile/",
    "https://web.archive.org/web/20241211122436id_/https://jlba.club/penguin-mobile/",
    "a62cb0d5ae0053031592ccb04771aad8e1914822438b8a92b1df890c46b9a763",
    "過去の告知一覧。独立した値引きの併用は未確認。",
  ],
  [
    "日本通信SIM",
    "20230613231445",
    "https://www.nihontsushin.com/",
    "https://web.archive.org/web/20230613231445id_/https://www.nihontsushin.com/",
    "f885700a137153408e1a9a1a1e5e3b2c963e6433d51194772de9c8c8fd38c87f",
    "月額290円・1,390円・2,178円の掲載を確認。",
  ],
  [
    "日本通信SIM",
    "20241201164952",
    "https://www.nihontsushin.com/",
    "https://web.archive.org/web/20241201164952id_/https://www.nihontsushin.com/",
    "c71e99fbfeabdaa5c264328b042bd4e22f54dbf1aa1f9b0b7e7116469e909728",
    "月額290円・1,390円・2,178円の掲載を確認。",
  ],
];
const secondaryPrice12 = [
  "2025-09-12",
  88416,
  28272,
  60144,
  "https://smhn.info/202509-google-pixel-9a-ymobile",
  "https://orefolder.jp/2025/09/ymobile-pixel-9a-2/",
];
const index12 = [];
const prior12 = [];
for (const [u, log] of Object.entries(atlasUpdates.indexHistory12 || {})) {
  const ok = atlasUpdates.indexStatus12?.[u]?.[3] && !sourceFailed(u);
  const latest = ok ? log.at(-1)?.[2] || [] : [];
  const seen = new Set(latest.map((r) => JSON.stringify(r)));
  index12.push(...latest.filter((r) => !r[2].includes("コミッション")));
  for (const [day, , rows] of [...log].reverse())
    for (const row of rows) {
      const id = JSON.stringify(row);
      if (!seen.has(id)) {
        seen.add(id);
        prior12.push([...row, day]);
      }
    }
}
for (const [key, name, values] of [
  [218, "格安ステッププラン", [590, 790, 1190, 1490, 1790]],
  [219, "格安弐拾プラン", [2178]],
  [220, "格安かけ放題プラン", [2728]],
  [222, "データステッププラン", [490, 620, 1020, 1320, 1620]],
  [222, "SMSデータステッププラン", [520, 750, 1150, 1450, 1750]],
  [155, "NEOプランLite", [2090]],
]) {
  const ref = signed10("extra12_" + key);
  if (!ref) continue;
  const caps =
    values.length === 5
      ? [1, 3, 5, 7, 10]
      : [key === 219 ? 20 : key === 220 ? 3 : 35];
  values.forEach((fee, i) => {
    const c = key === 155 ? "NUROモバイル" : "HISモバイル",
      n = name + " " + caps[i] + "GB";
    if (find10(c, n)) return;
    plans.push({
      c,
      n,
      start: null,
      end: "",
      legacy12: true,
      refs: [ref],
      versions: [[null, [[caps[i], fee]]]],
      note:
        (key === 155
          ? "新規受付終了。旧プランページの掲載額です。"
          : "提供終了。旧プランの基本料金です。") +
        (key === 219
          ? "70分の無料通話付き。"
          : key === 220
            ? "国内通話の対象外番号に注意。"
            : key === 222
              ? "データ通信向け。"
              : ""),
      alert:
        "旧料金資料の掲載額です。適用期間を確定できないため参考額で試算します。",
    });
  });
}
// ARCHIVE13

const wayback13 = [["NUROモバイル","20220519000233","https://mobile.nuro.jp/campaign/","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/","f3b6a125c93005ef3548a8026b96c0306ca7b4d88a2d13b9faf3e165eaf2f05e","特典・キャンペーン|NUROモバイル。保存時点の記録。"],["HISモバイル","20220522203119","https://his-mobile.com/campaign/","https://web.archive.org/web/20220522203119id_/https://his-mobile.com/campaign/","8a5785e98af48582def7322fd7cec5b64ed0ac7c827574aea23f9b5e0a16cc4a","キャンペーン | 格安SIM(スマホ)ならHISモバイル。保存時点の記録。"],["BIGLOBEモバイル","20220528112431","https://join.biglobe.ne.jp/mobile/campaign/","https://web.archive.org/web/20220528112431id_/https://join.biglobe.ne.jp/mobile/campaign/","1e66ba085f8b8d657393005384ddfa5f750820a7adf8e6dc2a5256b532e27595","キャンペーン一覧|格安SIM/スマホのBIGLOBEモバイル。保存時点の記録。"],["日本通信SIM","20220603005148","https://www.nihontsushin.com/","https://web.archive.org/web/20220603005148id_/https://www.nihontsushin.com/","eacdc7e8d5a62d207fb7e990aba91991328d645feb25e288cef681308ca0ef0b","日本通信SIM 合理的なスマホ料金誕生【公式】。保存時点の記録。"],["OCN モバイル ONE","20220703121923","https://service.ocn.ne.jp/mobile/campaign/","https://web.archive.org/web/20220703121923id_/https://service.ocn.ne.jp/mobile/campaign/","5b48adde368238d44b4c7bda916142598210f865b9fa03800b6f6549c94eea25","キャンペーン一覧 | OCN モバイル ONE | OCN。保存時点の記録。"],["OCN モバイル ONE","20220706092711","https://service.ocn.ne.jp/mobile/campaign/","https://web.archive.org/web/20220706092711id_/https://service.ocn.ne.jp/mobile/campaign/","5b48adde368238d44b4c7bda916142598210f865b9fa03800b6f6549c94eea25","キャンペーン一覧 | OCN モバイル ONE | OCN。保存時点の記録。"],["OCN モバイル ONE","20220804092534","https://service.ocn.ne.jp/mobile/campaign/abema202208cp/index.html","https://web.archive.org/web/20220804092534id_/https://service.ocn.ne.jp/mobile/campaign/abema202208cp/index.html","71f8b48d70b42e08c864dae9f255ea608f19e377cf30696afe05f82854a182b9","OCNで「ABEMAプレミアム」を新規お申し込みで実質5カ月無料キャンペーン | OCN モバイル ONE | OCN。保存時点の記録。"],["OCN モバイル ONE","20220814001816","https://service.ocn.ne.jp/mobile/campaign/","https://web.archive.org/web/20220814001816id_/https://service.ocn.ne.jp/mobile/campaign/","49a455984dd6947fa97bba29beee81e910b409631ca32d170689c53585dd4d09","キャンペーン一覧 | OCN モバイル ONE | OCN。保存時点の記録。"],["OCN モバイル ONE","20220817042755","https://service.ocn.ne.jp/campaign/2208-droppincp/index.html","https://web.archive.org/web/20220817042755id_/https://service.ocn.ne.jp/campaign/2208-droppincp/index.html","b392946f852fc00a61fc0087260030a10c8b9cf40f2d3a0147e0a12ba17f518f","OCNユーザー限定!自由なワークスタイルをおトクに体験しよう!キャンペーン | OCN。保存時点の記録。"],["OCN モバイル ONE","20220901015935","https://service.ocn.ne.jp/mobile/campaign/2209-500mnp/index.html","https://web.archive.org/web/20220901015935id_/https://service.ocn.ne.jp/mobile/campaign/2209-500mnp/index.html","749a00403aa983d8c09a4d1f4c033954106181f6dab0dd2dab2898dc1db3ebf7","実質最大3カ月0円!初期費用&月額料金相当キャッシュバックキャンペーン | OCN 個人のお客さま。保存時点の記録。"],["OCN モバイル ONE","20220913020241","https://service.ocn.ne.jp/mobile/campaign/2209-twittercp/","https://web.archive.org/web/20220913020241id_/https://service.ocn.ne.jp/mobile/campaign/2209-twittercp/","eaa304afc8380be300ab4f861651d8a80645da0b5832a842318fd528cf9bbb6f","OCN モバイル おかげさまで10年目!Twitterキャンペーン | OCN モバイル ONE | OCN。保存時点の記録。"],["OCN モバイル ONE","20220916172856","https://service.ocn.ne.jp/mobile/campaign/","https://web.archive.org/web/20220916172856id_/https://service.ocn.ne.jp/mobile/campaign/","2bd4b840ef1b45d7d8ac2c1fb6051a3990d6150c43ec39cb6b67434b94573027","キャンペーン一覧 | OCN モバイル ONE | OCN。保存時点の記録。"],["OCN モバイル ONE","20221006075254","https://service.ocn.ne.jp/mobile/campaign/","https://web.archive.org/web/20221006075254id_/https://service.ocn.ne.jp/mobile/campaign/","ed18ca79e15440b9dd5776c18183730faccfab79d5a454d253989ffb265d2845","キャンペーン一覧 | OCN モバイル ONE | OCN。保存時点の記録。"],["だれでもモバイル","20221111064110","https://daredemomobile.com/","https://web.archive.org/web/20221111064110id_/https://daredemomobile.com/","015d3af3991bddbe1746e5be11936360e1d3ee697ab7d13865b8e05b4babff3d","審査なしのSIMだからご本人名義でスマホが持てる | だれでもモバイル。保存時点の記録。"],["OCN モバイル ONE","20221205170616","https://service.ocn.ne.jp/hikari/hikari-mobile/","https://web.archive.org/web/20221205170616id_/https://service.ocn.ne.jp/hikari/hikari-mobile/","04b66b63309ff72d101eccb212c1d353def2f8b686707dcfd37259e0bace0c2f","OCN 光 + OCN モバイル ONE|OCN。保存時点の記録。"],["OCN モバイル ONE","20221207152355","https://service.ocn.ne.jp/campaign/2212-mailcp/","https://web.archive.org/web/20221207152355id_/https://service.ocn.ne.jp/campaign/2212-mailcp/","7c7bd49a42a42666b6d0a0441d9d54ea29b084fa89c8ca9a9d96f53927b7fa0d","「メールウィルスチェックサービス」「迷惑メールブロックサービス」最大3カ月無料キャンペーン | OCN。保存時点の記録。"],["OCN モバイル ONE","20221210023520","https://service.ocn.ne.jp/mobile/campaign/2209-500mnp/","https://web.archive.org/web/20221210023520id_/https://service.ocn.ne.jp/mobile/campaign/2209-500mnp/","a03c04e168b6e06c7dbe12d041e0d6341d583e2fa75b876d9d7d19dc7fdfb971","【本キャンペーンは終了しました】実質最大3カ月0円!初期費用&月額料金相当キャッシュバックキャンペーン | OCN モバイル ONE | OCN。保存時点の記録。"],["OCN モバイル ONE","20221210030720","https://service.ocn.ne.jp/mobile/campaign/2208-gbprecp_point/","https://web.archive.org/web/20221210030720id_/https://service.ocn.ne.jp/mobile/campaign/2208-gbprecp_point/","1d9b3beea09d952a8194fb0ccc24be86417077a7d34ea873ec3d94b1b5cced37","【本キャンペーンは終了しました】訪問ポイント獲得で最大10GBプレゼント!キャンペーン | OCN モバイル ONE | OCN。保存時点の記録。"],["OCN モバイル ONE","20221222020531","https://service.ocn.ne.jp/mobile/campaign/2212-mnp/","https://web.archive.org/web/20221222020531id_/https://service.ocn.ne.jp/mobile/campaign/2212-mnp/","7359c65a21d5f49aa94713755ee5d31058caaf525a6c11a61c88e3745eb7b01c","公式サイト等で「音声対応SIMのみ」お申し込みの方限定!「初期費用+1カ月分の月額料金相当」キャッシュバックキャンペーン。保存時点の記録。"],["OCN モバイル ONE","20221227032732","https://service.ocn.ne.jp/mobile/campaign/abema202212cp/","https://web.archive.org/web/20221227032732id_/https://service.ocn.ne.jp/mobile/campaign/abema202212cp/","47b86e9c562ebaf58fa5f133c204c207b1eff2f284f4b47cf55910eb39725f63","OCNで「ABEMAプレミアム」を新規お申し込みで実質6カ月無料キャンペーン | OCN モバイル ONE | OCN。保存時点の記録。"],["povo","20230127012446","https://povo.jp/campaign/","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","b71eeb99177aae6bebc8f29b3411e2804316e5ec640cc44fea40b320c800ba5d","キャンペーン一覧|基本料ゼロから始めるau回線のスマホプラン【公式】povo2.0。保存時点の記録。"],["日本通信SIM","20230128084922","https://www.nihontsushin.com/","https://web.archive.org/web/20230128084922id_/https://www.nihontsushin.com/","d2f80a25c9cff8a0b375e3cf08852f013390a265109b73f13bd2021e938e07ed","日本通信SIM 合理的なスマホ料金誕生【公式】。保存時点の記録。"],["OCN モバイル ONE","20230128104618","https://service.ocn.ne.jp/campaign/2210-fliercp/","https://web.archive.org/web/20230128104618id_/https://service.ocn.ne.jp/campaign/2210-fliercp/","2aaf0592ff0cdf570a269557e3105612516cc21e36056b6a61ed6ba03e2c021b","【本キャンペーンは終了しました】「flier」に関するアンケートに回答するとdポイント10ポイントプレゼント!キャンペーン | OCN。保存時点の記録。"],["OCN モバイル ONE","20230131040836","https://service.ocn.ne.jp/mobile/campaign/","https://web.archive.org/web/20230131040836id_/https://service.ocn.ne.jp/mobile/campaign/","a2370de66396e5875f89aaae4114e5fc9df90cf0fe7f7677c3fc616ed0e537eb","キャンペーン一覧 | OCN モバイル ONE | OCN。保存時点の記録。"],["だれでもモバイル","20230202021747","https://daredemomobile.com/","https://web.archive.org/web/20230202021747id_/https://daredemomobile.com/","ea4e6d28a4f322184dd838480d1bfbbfc6ba4c09d67345898b959e56c41f2adb","だれでもモバイル | 審査不要 | クレカ不要 | スマホ携帯ブラックリスト、携帯料金滞納で強制解約されても契約できる格安SIM。保存時点の記録。"],["BIGLOBEモバイル","20230203130751","https://join.biglobe.ne.jp/mobile/campaign/","https://web.archive.org/web/20230203130751id_/https://join.biglobe.ne.jp/mobile/campaign/","6c20d26accba6477c19bea56e96f99fe26a6541cc7afcc1cd8787b623c2db4de","キャンペーン一覧|格安SIM/スマホのBIGLOBEモバイル。保存時点の記録。"],["NUROモバイル","20230223214415","https://mobile.nuro.jp/campaign/","https://web.archive.org/web/20230223214415id_/https://mobile.nuro.jp/campaign/","a16d3c3d438f199844f07400836baf317895600fe4736df58f3f2d76d56699c2","特典・キャンペーン|格安SIM・スマホのNUROモバイル。保存時点の記録。"],["OCN モバイル ONE","20230304030406","https://service.ocn.ne.jp/hikari/hikari-mobile/","https://web.archive.org/web/20230304030406id_/https://service.ocn.ne.jp/hikari/hikari-mobile/","12e00489fee6595a7a9e4380d49da64458b7f4d17ebe20c4a4584bd81af1b689","OCN 光 + OCN モバイル ONE|OCN。保存時点の記録。"],["ペンギンモバイル","20230928172205","https://jlba.club/penguin-mobile/","https://web.archive.org/web/20230928172205id_/https://jlba.club/penguin-mobile/","da31d5ae3a21cf1425489cba7b863d438cf6912618ed327092ca8b5ede91e032","ペンギンモバイル|一般社団法人全国事業協会 - 社団法人として最大限の還元を。保存時点の記録。"],["povo","20240824145704","https://povo.jp/campaign/","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","b1ac3a275da3cbbe2553659aca1e91ade072f4844fdbe1c61c980ccaffa438d8","キャンペーン一覧|基本料ゼロから始めるau回線のスマホプラン【公式】povo2.0。保存時点の記録。"],["OCN モバイル ONE","20240828142101","https://service.ocn.ne.jp/mobile/campaign/","https://web.archive.org/web/20240828142101id_/https://service.ocn.ne.jp/mobile/campaign/","f8108709c48806b1ff059b3fa7654fe67d5f305c97084f7ea995478f994b1e43","キャンペーン一覧 | OCN モバイル ONE | OCN。保存時点の記録。"],["BIGLOBEモバイル","20240830110957","https://join.biglobe.ne.jp/mobile/campaign/","https://web.archive.org/web/20240830110957id_/https://join.biglobe.ne.jp/mobile/campaign/","7b55e6917f03c016cebf0c87023db5e2dd6151d78e3481a6aad834f00cba0a11","キャンペーン一覧|格安SIM/スマホのBIGLOBEモバイル。保存時点の記録。"],["日本通信SIM","20240902060207","https://www.nihontsushin.com/","https://web.archive.org/web/20240902060207id_/https://www.nihontsushin.com/","ae63f8b0bdf2e9e13498011b9d6498894c1185272eb0060549bec2c73f7f4c08","日本通信SIM 合理的なスマホ料金誕生【公式】。保存時点の記録。"],["HISモバイル","20240909203907","https://his-mobile.com/campaign/","https://web.archive.org/web/20240909203907id_/https://his-mobile.com/campaign/","d37e01c475fd9cfcab2b214ae4b2c8faf3230516384e75ac53eae1e2d35c4a2d","キャンペーン | 格安SIM(スマホ)ならHISモバイル。保存時点の記録。"],["ペンギンモバイル","20240912131820","https://jlba.club/penguin-mobile/","https://web.archive.org/web/20240912131820id_/https://jlba.club/penguin-mobile/","6fddadec876cf7883f1680d5ee9439bc52d4f051c9279daa1859d30562bdf028","ペンギンモバイル|一般社団法人全国事業協会 - 社団法人として最大限の還元を。保存時点の記録。"],["NUROモバイル","20240927043436","https://mobile.nuro.jp/campaign/","https://web.archive.org/web/20240927043436id_/https://mobile.nuro.jp/campaign/","3eee53fcd40f55c7d99402b932da0a59f61de5767043a8bd9f9108345afcb3f5","特典・キャンペーン|格安SIM・スマホのNUROモバイル。保存時点の記録。"],["OCN モバイル ONE","20250611185043","https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","f6a037e2620d8e3bba3b6bb46e160f8e68c540db31365a18a111ffcf4f4469d2","ドコモオンラインショップでOCN モバイル ONEからドコモ ポイ活 MAXへ移行しておトクにスマホを購入しよう! | OCN モバイル ONE | OCN。保存時点の記録。"],["スターモバイル","20250613045056","https://www.starservice.jp/campaign/user/","https://web.archive.org/web/20250613045056id_/https://www.starservice.jp/campaign/user/","15839f476383d2d4bcb47923327b8082ab254b8f51df9b29922eff141bfa5977","新コースのご案内 – スターサービス株式会社。保存時点の記録。"],["NUROモバイル","20251116105826","https://mobile.nuro.jp/campaign/","https://web.archive.org/web/20251116105826id_/https://mobile.nuro.jp/campaign/","c0dc24dad7087e9c1c82909d343df537ea278ff01405e0d862198cad23f7493a","特典・キャンペーン|格安SIM・スマホのNUROモバイル。保存時点の記録。"],["スターモバイル","20251208073717","https://www.starservice.jp/","https://web.archive.org/web/20251208073717id_/https://www.starservice.jp/","561c37cef5d50ff7e781e455692bdbd4fb18651c45203c6f12ab232d4d16bb27","スターサービス株式会社。保存時点の記録。"],["スターモバイル","20260907001828","https://www.starservice.jp/","https://web.archive.org/web/20260907001828id_/https://www.starservice.jp/","0a8ae002740e3c1a6d36b05b6a6c453fb5d657fef46dbe0d4e84f69282b220c5","スターサービス株式会社。保存時点の記録。"],["だれでもモバイル","20261010072108","https://daredemomobile.com/","https://web.archive.org/web/20261010072108id_/https://daredemomobile.com/","9c1f5fd707fa26b0120352a6ffd6be46cf0d2b37ffeac5db837a64a9b0b00c93","【公式】だれでもモバイル | 携帯ブラックでも契約可能!誰でもスマホがクレカなし審査なしで契約出来る | レンタルスマホ | だれモバ。保存時点の記録。"],["NUROモバイル","20261018082927","https://mobile.nuro.jp/campaign/","https://web.archive.org/web/20261018082927id_/https://mobile.nuro.jp/campaign/","6827c83e084daf4fcab954eb92d668c575aca1074c3208462c68e02df143d990","特典・キャンペーン|格安SIM・スマホのNUROモバイル。保存時点の記録。"]];
const snapshot13 = [["だれでもモバイル","かけ放題付きSIM 3GB","2023-02-02","かけ放題付きSIM 3GB","月額5,500円（税込）。口座振替・別途オプション。","https://web.archive.org/web/20230202021747id_/https://daredemomobile.com/"],["だれでもモバイル","かけ放題付きSIM 5GB","2023-02-02","かけ放題付きSIM 5GB","月額6,160円（税込）。口座振替・別途オプション。","https://web.archive.org/web/20230202021747id_/https://daredemomobile.com/"],["だれでもモバイル","かけ放題付きSIM 10GB","2023-02-02","かけ放題付きSIM 10GB","月額7,810円（税込）。口座振替・別途オプション。","https://web.archive.org/web/20230202021747id_/https://daredemomobile.com/"],["だれでもモバイル","かけ放題付きSIM 20GB","2023-02-02","かけ放題付きSIM 20GB","月額11,110円（税込）。口座振替・別途オプション。","https://web.archive.org/web/20230202021747id_/https://daredemomobile.com/"],["日本通信SIM","合理的 みんなのプラン","2022-06-03","日本通信SIM 6GB（当時の容量）","月額1,390円。月70分無料。追加1GBは275円。","https://web.archive.org/web/20220603005148id_/https://www.nihontsushin.com/"],["日本通信SIM","合理的20GBプラン","2022-06-03","日本通信SIM 20GB（当時の容量）","月額2,178円。月70分無料。追加1GBは275円。","https://web.archive.org/web/20220603005148id_/https://www.nihontsushin.com/"],["日本通信SIM","合理的 みんなのプラン","2024-09-02","日本通信SIM 10GB（当時の容量）","月額1,390円。月70分または1回5分の国内通話無料。追加1GBは220円。","https://web.archive.org/web/20240902060207id_/https://www.nihontsushin.com/"],["日本通信SIM","合理的 50GBプラン","2024-09-02","日本通信SIM 30GB（当時の容量）","月額2,178円。月70分または1回5分の国内通話無料。追加1GBは220円。","https://web.archive.org/web/20240902060207id_/https://www.nihontsushin.com/"],["日本通信SIM","合理的シンプル290","2022-06-03","1GB シンプルプラン","月額290円。70分無料通話を追加した月額990円、かけ放題を選んだ場合は月額1,890円。併用の記載なし。","https://web.archive.org/web/20220603005148id_/https://www.nihontsushin.com/"]];
const history13 = [["LINEMO","施策","ありがとうだモン♪キャンペーン開始","発表日","2022-12-22","https://www.linemo.jp/campaign/arigatoudamon-campaign/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","冬がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼントキャンペーンのお知らせ(抽選で当選等の条件あり)","発表日","2022-12-09","https://www.linemo.jp/info/press/2022/22120901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","13,000円相当のPayPayポイントがもらえる「LINEMOブラックフライデー」を開始","発表日","2022-11-25","https://www.linemo.jp/campaign/blackfriday/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","料金・サービス","「料金プラン見直し診断メール配信」サービス開始のご案内","発表日","2022-11-16","https://www.linemo.jp/info/press/2022/22111601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","PayPayカード支払いによるポイント付与対象の一部変更について","発表日","2022-09-30","https://www.softbank.jp/mobile/info/personal/news/service/20220930a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","「ミニプラン基本料半年間実質無料キャンペーン」を期間限定で増額!今なら、さらに2カ月間追加し、PayPayポイント990円相当を最大8カ月間もらえる!","発表日","2022-09-30","https://www.linemo.jp/campaign/miniplanfree_202205/","詳細ページから抽出したキャンペーン期間候補 2022-05-20 ～ 2023-08-16。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","料金・サービス","「留守電パック」を提供開始","発表日","2022-09-29","https://www.linemo.jp/info/press/2022/22092901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","毎月の通話・通信料のお支払いに「ソフトバンクポイント」が対応","発表日","2022-09-14","https://www.linemo.jp/info/press/2022/22091401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","最大14,000円相当のPayPayポイントがもらえる「秋のPayPayポイント還元祭」を開始","発表日","2022-09-14","https://www.linemo.jp/campaign/paypay_rfestival_202209/index.html","詳細ページから抽出したキャンペーン期間候補 2022-09-14 ～ 2022-10-03。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","PayPayポイント最大11,000円相当がもらえる「LINEスタンプ プレミアム for LINEMOリリース記念キャンペーン」を開始","発表日","2022-08-09","https://www.linemo.jp/campaign/linestamp_202208/","詳細ページから抽出したキャンペーン期間候補 2022-08-09 ～ 2022-08-28。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","夏がおトク!キャリア決済で最大5,000円相当PayPayポイントプレゼント","発表日","2022-08-05","https://www.linemo.jp/info/press/2022/22080501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","「『Pokémon GO』パートナーリサーチ」の参加券がもらえるキャンペーンを開始","発表日","2022-08-02","https://www.linemo.jp/info/press/2022/22080201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","「LINEスタンプ プレミアム for LINEMO」の提供開始および「LINEスタンプ プレミアム ポイントバックキャンペーン」の終了","発表日","2022-07-14","https://www.linemo.jp/info/press/2022/22071401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","料金・サービス","980円/24時間の定額料で最大3GBのデータ通信ができる「海外あんしん定額」を提供開始","発表日","2022-07-13","https://www.softbank.jp/corp/news/press/sbkk/2022/20220712_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","2回線目以降もお得!LINEMO回線を追加でPayPayポイント3,000円相当がもらえるキャンペーンを実施中","発表日","2022-06-02","https://www.linemo.jp/campaign/add_order/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","迷惑SMS対策機能(無料)の提供について","発表日","2022-06-02","https://stn.mb.softbank.jp/H1W1f","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","PayPayポイント990円相当を最大6カ月間もらえる「ミニプラン基本料半年間実質無料キャンペーン」を開始","発表日","2022-05-20","https://www.linemo.jp/campaign/miniplanfree_202205/","詳細ページから抽出したキャンペーン期間候補 2022-05-20 ～ 2023-08-16。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","料金・サービス","安心・安全に加え、ネットトラブルの解決に役立つサービスをまとめた「セキュリティパックプラス(L)」をLINEMOで提供開始","発表日","2022-05-12","https://www.linemo.jp/info/press/2022/22051201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","製品発表","“LINEMO”、iPhone向け保証サービス「持込端末保証 with AppleCare Services」を提供開始","発表日","2022-03-03","https://www.linemo.jp/info/press/2022/22030301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","最大12,000円相当のPayPayボーナスがもらえる「PayPayボーナス還元祭」を開始","発表日","2022-02-18","https://www.linemo.jp/campaign/paypay_rfestival/","詳細ページから抽出したキャンペーン期間候補 2022-02-18 ～ 2022-04-04。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","料金・サービス","携帯電話料金の払込票のお支払いに「PayPay請求書払い」が対応","発表日","2022-01-19","https://www.linemo.jp/info/press/2022/22011901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2022.json"],["LINEMO","施策","おトクにのりかえ!「LINEMO→ソフトバンクのりかえ特典」提供開始のご案内","発表日","2023-12-08","https://www.softbank.jp/mobile/info/personal/news/cm_campaign/20231208a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","冬がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!キャンペーンのご案内","発表日","2023-12-07","https://www.linemo.jp/info/press/2023/23120701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","6GBが3カ月実質0円でつかえる新キャンペーンなど、おトクなキャンペーンを本日より開始しました","発表日","2023-12-05","https://www.linemo.jp/info/press/2023/23120501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","今ならさらにおトク!「契約者向け!追加申込キャンペーン」が期間限定で増額中!","発表日","2023-11-22","https://www.linemo.jp/campaign/add_order/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","「おトクすぎて、あぁ、も~~キャンペーン(特典1・特典2)」終了のお知らせ","発表日","2023-11-20","https://www.linemo.jp/campaign/aamoou_202308/notice_202311/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","11月30日まで!合計最大2万円相当もらえる「LINEMOブラックフライデー」を本日より開始しました!","発表日","2023-11-15","https://www.linemo.jp/info/press/2023/23111501.html","詳細ページから抽出したキャンペーン期間候補 2023-11-15 ～ 2023-11-30。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","「マンガダイブ 『キングダム』1億の光」とのコラボキャンペーンを実施","発表日","2023-11-07","https://www.linemo.jp/info/press/2023/23110701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","本日からギガ増量!「3カ月間データ増量キャンペーン」開始!","発表日","2023-11-01","https://www.linemo.jp/campaign/datazoryo_202311/","詳細ページから抽出したキャンペーン期間候補 2023-11-01 ～ 2023-11-14。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","「『Pokémon GO』パートナーリサーチ」の参加券がもらえるキャンペーンを実施","発表日","2023-10-20","https://www.linemo.jp/info/press/2023/23102001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","過去に契約したことがある方も対象! 「LINEMOおかえりだモンキャンペーン」を本日から開始しました!","発表日","2023-10-19","https://www.linemo.jp/campaign/okaeridamon/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","「契約者向け!追加申込キャンペーン」が期間限定で増額!今ならさらにおトク!","発表日","2023-10-19","https://www.linemo.jp/campaign/add_order/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","10月31日までの期間限定!最大2万円相当もらえる「スマホプランフィーバータイム」を本日より開始しました!","発表日","2023-10-19","https://www.linemo.jp/info/press/2023/23101901.html","詳細ページから抽出したキャンペーン期間候補 2023-10-19 ～ 2023-10-31。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","料金・サービス","eSIM クイック転送の提供開始のご案内","発表日","2023-09-19","https://www.linemo.jp/info/press/2023/23091901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","「契約者向け!追加申込キャンペーン」が今なら期間限定でさらにおトクに!","発表日","2023-09-15","https://www.linemo.jp/campaign/add_order/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","10月2日までの期間限定!スマホプラン史上最大の特典総額「LINEMO秋の大感謝祭」を本日より開始しました!","発表日","2023-09-15","https://www.linemo.jp/info/press/2023/23091501.html","詳細ページから抽出したキャンペーン期間候補 2023-09-15 ～ 2023-10-02。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","ギガ増量!本日から「3カ月間データ増量キャンペーン」開始!","発表日","2023-09-11","https://www.linemo.jp/campaign/datazoryo_202309/","詳細ページから抽出したキャンペーン期間候補 2023-09-11 ～ 2023-09-30。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","「おトクすぎて、あぁ、も~~キャンペーン」の特典が、より受け取りやすくなりました!","発表日","2023-09-07","https://www.linemo.jp/campaign/aamoou_202308/notice_202309/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","「スマホプランに乗り換えで7,000円相当もらえるキャンペーン」の終了日を8/31(木)に変更いたします","発表日","2023-08-24","https://linemo.jp/campaign/aamoou_202308/notice/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","「契約者向け!追加申込キャンペーン」が今なら期間限定でさらにおトクに!","発表日","2023-08-23","https://www.linemo.jp/campaign/add_order/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","LINEMO史上最大の特典総額! 「おトクすぎて、あぁ、も~~キャンペーン」を本日から開始しました!","発表日","2023-08-17","https://www.linemo.jp/info/press/2023/23081701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","夏がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!(抽選で当選などの条件あり)","発表日","2023-08-03","https://www.linemo.jp/info/press/2023/23080301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","「Pokémon GO Fest 2023」開催記念 トレーナー応援キャンペーンを実施","発表日","2023-07-14","https://www.linemo.jp/info/press/2023/23071401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","料金・サービス","海外データ通信定額サービスの導入にともなう従量料金によるデータ通信サービス廃止のご案内","発表日","2023-07-10","https://www.softbank.jp/mobile/info/personal/news/service/20230710a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","ご契約者様限定!お得なキャンペーンのお知らせ","発表日","2023-07-07","https://www.linemo.jp/info/press/2023/23070701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","割引","「通話オプション割引キャンペーン2」実施のお知らせ","発表日","2023-05-29","https://www.linemo.jp/info/press/2023/23052901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","「ミニプラン基本料半年間実質無料キャンペーン」がさらにおトク!今なら合計最大8カ月間実質無料に!","発表日","2023-05-26","https://www.linemo.jp/campaign/miniplanfree_202205/","詳細ページから抽出したキャンペーン期間候補 2022-05-20 ～ 2023-08-16。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","春がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼントキャンペーンのお知らせ(抽選で当選等の条件あり)","発表日","2023-04-25","https://www.linemo.jp/info/press/2023/23042501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","「ミニプラン基本料半年間実質無料キャンペーン」が今なら期間限定でさらにおトクに!","発表日","2023-04-21","https://www.linemo.jp/campaign/miniplanfree_202205/","詳細ページから抽出したキャンペーン期間候補 2022-05-20 ～ 2023-08-16。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","「3カ月間データ増量キャンペーン」開始!","発表日","2023-03-17","https://www.linemo.jp/campaign/datazoryo_202303/","詳細ページから抽出したキャンペーン期間候補 2023-07-07 ～ 2023-07-31。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2023.json"],["LINEMO","施策","LINEMOの年末年始はオトクなキャンペーンがたくさん!一部キャンペーンは期間限定で特典増額中!","発表日","2024-12-20","https://www.linemo.jp/info/press/2024/24122001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","韓国でのデータ通信がおトクになる「韓国ギガ半額キャンペーン」を実施","発表日","2024-12-05","https://www.softbank.jp/mobile/info/personal/news/cm_campaign/20241205b/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","冬がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!","発表日","2024-12-05","https://www.linemo.jp/info/press/2024/24120501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","12月3日(火)まで!PayPayポイントがもらえる二つのおトクなキャンペーンの特典増額!","発表日","2024-11-21","https://www.linemo.jp/info/press/2024/24112101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","LINEMOベストプランVに他社からの乗り換えで20,000円相当のPayPayポイントをプレゼント","発表日","2024-11-15","https://www.linemo.jp/info/press/2024/24111501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","料金・サービス","請求書発行手数料改定のご案内","発表日","2024-10-31","https://www.linemo.jp/info/press/2024/24103101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","料金・サービス","LINEMOベストプランVが11月1日(金)から月額2,700円(税込み2,970円)で30GBまで利用可能に!","発表日","2024-10-25","https://linemo.jp/s/lrDbf","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","11月5日(火)まで!PayPayポイントがもらえる二つのおトクなキャンペーンの特典増額!","発表日","2024-10-23","https://www.linemo.jp/info/press/2024/24102301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","料金・サービス","「ネットトラブル相談室」提供終了のご案内","発表日","2024-09-26","https://www.softbank.jp/mobile/info/personal/news/service/20240926b/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","福岡ソフトバンクホークス優勝おめでとうだモンキャンペーンを本日から開始します!","発表日","2024-09-23","https://www.linemo.jp/campaign/x_hawks2024/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","10月1日(火)から開始予定!「LINEMOベストプランV」が最大6カ月間、毎月30GBまで実質無料!","発表日","2024-09-20","https://www.linemo.jp/campaign/bestplan-v_202409/notice_202409/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","9月30日(月)まで!PayPayポイントがもらえる二つのおトクなキャンペーン増額中!","発表日","2024-09-20","https://www.linemo.jp/info/press/2024/24092001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","月額基本料が最大6カ月分PayPayポイントで全額戻ってくるキャンペーンを本日より開始します。","発表日","2024-09-17","https://www.linemo.jp/info/press/2024/24091701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「ebookjapan×LINEMOキャンペーン」を本日より開始します。","発表日","2024-08-28","https://www.linemo.jp/info/press/2024/24082802.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「LINE バブル2×LINEMOキャンペーン」を本日より開始します。","発表日","2024-08-28","https://www.linemo.jp/info/press/2024/24082801.html","詳細ページから抽出した申込期間候補 2024-08-28 ～ 2024-09-30。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","9月2日(月)まで!PayPayポイントがもらえる二つのおトクなキャンペーン増額中!","発表日","2024-08-15","https://www.linemo.jp/info/press/2024/24081501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","夏がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!","発表日","2024-08-08","https://www.linemo.jp/info/press/2024/24080801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","料金・サービス","「LINEMOベストプラン」「LINEMOベストプランV」を7月30日に提供開始","発表日","2024-07-25","https://www.linemo.jp/info/press/2024/24072501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","7月29日(月)までの期間限定!キャンペーンの特典金額を増額します。","発表日","2024-07-12","https://www.linemo.jp/info/press/2024/24071201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「誰でもLINEMO紹介キャンペーン」を本日より開始します。","発表日","2024-07-08","https://www.linemo.jp/info/press/2024/24070801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「LINEMOベストプラン発表記念キャンペーン」キャンペーン内容変更に関するお知らせ","発表日","2024-06-28","https://www.linemo.jp/campaign/best_2406/notice_202406/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「LINEMOベストプラン発表記念キャンペーン」を本日より開始します。","発表日","2024-06-14","https://www.linemo.jp/campaign/best_2406/","詳細ページから抽出した申込期間候補 2024-06-14 ～ 2024-07-29。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","スマホプランのご契約がおトクになるキャンペーンなどを本日より開始します。","発表日","2024-06-14","https://www.linemo.jp/info/press/2024/24061402.html","詳細ページから抽出したキャンペーン期間候補 2024-06-14 ～ 2024-06-30。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「『Pokémon GO』パートナーリサーチ」の参加券がもらえるキャンペーン2024","発表日","2024-06-14","https://www.linemo.jp/info/press/2024/24061401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「LINEMOベストプラン・LINEMOベストプランV」発表!!および、発表を記念したキャンペーン開催決定のお知らせ","発表日","2024-06-06","https://www.linemo.jp/lp/best_2406/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「データ追加購入が半年間おトクキャンペーン」終了のお知らせ","発表日","2024-06-06","https://www.linemo.jp/campaign/hantoshi6gb_202404/notice_202406/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","5月31日までの期間限定!「契約者向け!追加申込キャンペーン」を期間限定で増額中!","発表日","2024-05-22","https://www.linemo.jp/campaign/add_order/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","5月31日まで!「LINEMOおかえりだモンキャンペーン」を期間限定で増額中!","発表日","2024-05-22","https://www.linemo.jp/campaign/okaeridamon/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「初夏のPayPayポイントプレゼントキャンペーン」を本日より開始します。","発表日","2024-05-16","https://www.linemo.jp/info/press/2024/24051601.html","詳細ページから抽出したキャンペーン期間候補 2024-05-16 ～ 2024-05-31。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「ミニプラン対象!PayPayポイントプレゼントキャンペーン」を本日より開始します。","発表日","2024-05-02","https://www.linemo.jp/campaign/miniplan_202405/","詳細ページから抽出した申込期間候補 2024-05-02 ～ 2024-07-29。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","春がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!","発表日","2024-04-25","https://www.linemo.jp/info/press/2024/24042501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","5月7日(火)まで!「新規歓迎!フィーバータイム」キャンペーンを期間限定で開始します","発表日","2024-04-24","https://www.linemo.jp/campaign/fever_time202404/","詳細ページから抽出した申込期間候補 2024-04-24 ～ 2024-05-07。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","データ容量上限を90GBに増量する「海外ギガ大増量キャンペーン」を4月26日(金)より開始します","発表日","2024-04-23","https://www.softbank.jp/mobile/info/personal/news/service/20240423a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","料金・サービス","4月16日以降、通信や通話がご利用できないお客さまへ","発表日","2024-04-18","https://www.softbank.jp/mobile/info/personal/news/service/20240418b/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「新生活応援キャンペーン2024」を本日から実施します。","発表日","2024-04-15","https://www.linemo.jp/info/press/2024/24041501.html","詳細ページから抽出したキャンペーン期間候補 2024-04-15 ～ 2024-05-07。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","ミニプランなら最大半年間、毎月6GB使っても月額基本料は990円のまま!「データ追加購入が半年間オトクキャンペーン」を本日開始しました。","発表日","2024-04-08","https://www.linemo.jp/info/press/2024/24040801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「スマホプラン対象!PayPayポイントプレゼントキャンペーン」内容変更のお知らせ","発表日","2024-03-15","https://www.linemo.jp/campaign/sumahoplan_202312/notice_202403/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「ミニプラン基本料最大3カ月間実質無料キャンペーン」終了のお知らせ","発表日","2024-03-15","https://www.linemo.jp/campaign/miniplan_202312/notice_202403/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","PayPayポイント合計最大33,333円分GETのチャンス!LINEMO3周年記念キャンペーンなどを本日より開始します。","発表日","2024-03-15","https://www.linemo.jp/info/press/2024/24031501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","本日から期間限定!「LINE ポコポコ」とのコラボキャンペーンと、3カ月間データ増量キャンペーンを開始しました!","発表日","2024-03-01","https://www.linemo.jp/info/press/2024/24030101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","3月5日までの期間限定!契約者向け!追加申込キャンペーンを期間限定で増額中!","発表日","2024-02-21","https://www.linemo.jp/campaign/add_order/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","2月29日までの期間限定!「LINEMOおかえりだモンキャンペーン」増額中!","発表日","2024-02-16","https://www.linemo.jp/campaign/okaeridamon/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「LINEMO|とべばんコラボキャンペーン」実施中!","発表日","2024-02-14","https://www.linemo.jp/info/press/2024/24021402.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","2月29日までの期間限定!おトクな「LINEMOフィーバータイム」キャンペーンを開始します。","発表日","2024-02-14","https://www.linemo.jp/info/press/2024/24021401.html","詳細ページから抽出したキャンペーン期間候補 2024-02-14 ～ 2024-02-29。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","初めての方も、2回目以降の方もおトク! 期間限定のおトクなキャンペーンを開始します。","発表日","2024-01-19","https://www.linemo.jp/info/press/2024/24011902.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","「Pokémon GO Tour:シンオウ地方」開催記念 トレーナー応援キャンペーンを実施","発表日","2024-01-19","https://www.linemo.jp/info/press/2024/24011901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2024.json"],["LINEMO","施策","LINEMO週穫祭|「2025→2026 LINEMOお年玉キャンペーン」を実施!","発表日","2025-12-26","https://www.linemo.jp/info/press/2025/25122601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭12月第4弾)最大20,000円相当のPayPayポイントをプレゼント!「年末年始PayPay増額キャンペーン」および「3カ月間データ増量キャンペーン」を開始!1月12日(月)まで!","発表日","2025-12-22","https://www.linemo.jp/info/press/2025/25122201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","「『Pokémon GO』パートナーリサーチ」の参加券がもらえるキャンペーン2025(冬)","発表日","2025-12-19","https://www.linemo.jp/info/press/2025/25121901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","料金・サービス","本日より「LINEスタンプ プレミアム for LINEMO」の対象プランに「LINEMOベストプランV」を追加","発表日","2025-12-17","https://www.linemo.jp/info/press/2025/25121701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭12月第3弾)LINEMOが500円で使えるキャンペーンを開始! 12月21日(日)まで!","発表日","2025-12-15","https://www.linemo.jp/info/press/2025/25121501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭12月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始します!12月14日(日)まで!","発表日","2025-12-08","https://www.linemo.jp/info/press/2025/25120801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","LINEMO週穫祭|12月は「LINEMO週穫祭 超豪華クリスマスプレゼントキャンペーン」を開催!","発表日","2025-12-01","https://www.linemo.jp/info/press/2025/25120101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","冬がおトク!キャリア決済で最大10,000円相当のPayPayポイントプレゼント!","発表日","2025-11-27","https://www.linemo.jp/info/press/2025/25112701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","料金・サービス","「LINEスタンプ プレミアム for LINEMO」の対象プランに「LINEMOベストプランV」追加!","発表日","2025-11-24","https://www.linemo.jp/info/press/2025/25112402.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭11月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始します!11月30日(日)まで!","発表日","2025-11-24","https://www.linemo.jp/info/press/2025/25112401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭11月第3弾)契約事務手数料が実質無料!他社から乗り換えや新しい電話番号での契約が対象!11月23日(日)まで!","発表日","2025-11-17","https://www.linemo.jp/info/press/2025/25111701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭11月第2弾)「のりかえ対象!PayPay 増額キャンペーン」を開始します!11月16日(日)まで!","発表日","2025-11-10","https://www.linemo.jp/info/press/2025/25111001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","LINEMO週穫祭|11月は「LINEMO BLACK FRIDAY 2025抽選キャンペーン」を開催!","発表日","2025-11-03","https://www.linemo.jp/info/press/2025/25110303.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","LINEMOをもっと紹介しやすくなりました。11月3日(月)から特典付与上限が無制限に","発表日","2025-11-03","https://www.linemo.jp/info/press/2025/25110302.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","過去ご契約者さまに朗報—「LINEMOおかえりだモンキャンペーン」、11月3日(月)から一部増額","発表日","2025-11-03","https://www.linemo.jp/info/press/2025/25110301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭10月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始します!11月2日(日)まで!","発表日","2025-10-27","https://www.linemo.jp/info/press/2025/25102701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭10月第3弾)「LINEMOベストプランV」がおトクに使えるキャンペーンを開始!10月26日(日)まで!","発表日","2025-10-20","https://www.linemo.jp/info/press/2025/25102001.html","詳細ページから抽出した申込期間候補 2025-10-20 ～ 2025-10-26。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭10月第2弾)「のりかえ対象!PayPay 増額キャンペーン」を開始します!10月19日(日)まで!","発表日","2025-10-13","https://www.linemo.jp/info/press/2025/25101301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","LINEMO週穫祭|10月は「LINEMO週穫祭 6社コラボ!ハロウィンBOXキャンペーン」を開催!","発表日","2025-10-06","https://www.linemo.jp/info/press/2025/25100601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭9月第4弾)PayPay増額キャンペーンを開始します!10月5日(日)まで!","発表日","2025-09-22","https://www.linemo.jp/info/press/2025/25092201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭9月第3弾)「LINEMOベストプランV」がおトクに使えるキャンペーンを開始!9月21日(日)まで!","発表日","2025-09-15","https://www.linemo.jp/info/press/2025/25091503.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","本日から特典金額を2倍に!「2回線まとめて申し込みでPayPayポイントプレゼントキャンペーン」「契約者向け!追加申込キャンペーン」の特典内容を改定しました。","発表日","2025-09-15","https://www.linemo.jp/info/press/2025/25091502.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭9月第2弾)のりかえ対象!PayPay 増額キャンペーンを開始します!9月14日(日)まで!","発表日","2025-09-08","https://www.linemo.jp/info/press/2025/25090801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","料金・サービス","スマートフォンとeSIMに関する実態調査","発表日","2025-09-02","https://www.linemo.jp/info/press/2025/25090202.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","LINEMO週穫祭|9月の月替わりキャンペーンは「総額1,000万円!大抽選キャンペーン(2025年9月開催)」を実施!","発表日","2025-09-01","https://www.linemo.jp/info/press/2025/25090101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭8月第4弾)8月最後はPayPay増額キャンペーン!8月31日(日)まで!","発表日","2025-08-25","https://www.linemo.jp/info/press/2025/25082501.html","詳細ページから抽出した申込期間候補 2025-08-25 ～ 2025-08-31。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭8月第3弾)「LINEMOベストプランV」がおトクに使えるキャンペーンを開始!8月24日(日)まで!","発表日","2025-08-18","https://www.linemo.jp/info/press/2025/25081801.html","詳細ページから抽出した申込期間候補 2025-08-18 ～ 2025-08-24。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭8月第2弾)「LINEMOベストプラン」がおトクに使えるキャンペーンを開始!8月17日(日)まで!","発表日","2025-08-11","https://www.linemo.jp/info/press/2025/25081101.html","詳細ページから抽出した申込期間候補 2025-08-11 ～ 2025-08-17。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","LINEMO週穫祭|8月は「LINEMO週穫祭 家計を応援!月額900円×10年分当たるキャンペーン」を開催!","発表日","2025-08-04","https://www.linemo.jp/info/press/2025/25080401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","「LINEMO|ROIROMコラボキャンペーン」を2025年7月31日(木)からLINEMOで開催します。","発表日","2025-07-31","https://www.linemo.jp/info/press/2025/25073102.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","夏がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!","発表日","2025-07-31","https://www.linemo.jp/info/press/2025/25073101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(週穫祭7月第4弾)8月3日(日)まで!のりかえ対象!PayPay 増額キャンペーンを開始します。","発表日","2025-07-21","https://www.linemo.jp/info/press/2025/25072101.html","詳細ページから抽出した申込期間候補 2025-07-21 ～ 2025-08-03。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","料金・サービス","各種手数料などの改定について","発表日","2025-07-18","https://stn.mb.softbank.jp/P3P0U","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭7月第3弾)「LINEMOベストプラン」がおトクに使えるキャンペーンを開始!7月20日(日)まで!","発表日","2025-07-14","https://www.linemo.jp/info/press/2025/25071401.html","詳細ページから抽出した申込期間候補 2025-07-14 ～ 2025-07-20。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭7月第2弾)「LINEMOベストプランV」がおトクに使えるキャンペーンを開始!7月13日(日)まで!","発表日","2025-07-07","https://www.linemo.jp/info/press/2025/25070701.html","詳細ページから抽出した申込期間候補 2025-07-07 ～ 2025-07-13。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","LINEMO週穫祭|7月は総額100万円相当の豪華景品が当たる、「LINEMO週穫祭 真夏の推し活大豊作キャンペーン」を開催!","発表日","2025-07-01","https://www.linemo.jp/info/press/2025/25070101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(週穫祭6月第4弾)6月30日(月)まで!のりかえ対象!PayPay 増額キャンペーンを開始します。","発表日","2025-06-23","https://www.linemo.jp/info/press/2025/25062301.html","詳細ページから抽出した申込期間候補 2025-06-23 ～ 2025-06-30。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭6月第3弾)「LINEMOベストプラン」がおトクに使えるキャンペーンを開始!6月22日(日)まで!","発表日","2025-06-16","https://www.linemo.jp/info/press/2025/25061601.html","詳細ページから抽出した申込期間候補 2025-06-16 ～ 2025-06-22。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","「『Pokémon GO』パートナーリサーチ」の参加券がもらえるキャンペーン2025","発表日","2025-06-13","https://www.linemo.jp/info/press/2025/25061301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(LINEMO週穫祭6月第2弾)6月15日(日)まで!留守電パックとセキュリティパックプレミアム(L)が無料で使えるキャンペーンを開始します。","発表日","2025-06-09","https://www.linemo.jp/info/press/2025/25060901.html","詳細ページから抽出した申込期間候補 2025-06-09 ～ 2025-06-15。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","LINEMO週穫祭|6月は誰でも参加できる抽選キャンペーンを実施!毎週変わるオトクな契約特典も!","発表日","2025-06-02","https://www.linemo.jp/info/press/2025/25060201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","「Perplexity Pro」を6ヵ月間無料で提供","発表日","2025-05-28","https://www.softbank.jp/mobile/info/personal/news/service/20250528a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(週穫祭5月第3弾)6月1日(日)まで!のりかえ対象!PayPay 増額キャンペーンを開始します。","発表日","2025-05-26","https://www.linemo.jp/info/press/2025/25052601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","(週穫祭5月第2弾)5月25日(日)まで!新しい電話番号の契約でPayPayポイント増額キャンペーンを開始します。","発表日","2025-05-19","https://www.linemo.jp/info/press/2025/25051901.html","詳細ページから抽出した申込期間候補 2025-05-12 ～ 2025-06-01。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","お待たせしました!本日から期間限定で一部キャンペーンの特典増額!","発表日","2025-04-24","https://www.linemo.jp/info/press/2025/25042402.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","春がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!","発表日","2025-04-24","https://www.linemo.jp/info/press/2025/25042401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","LINEMOの申し込みページの多言語対応を記念して、「Visa eギフト プレゼントキャンペーン」を開始!","発表日","2025-03-26","https://www.linemo.jp/info/press/2025/25032601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","LINEMO4周年!本日から期間限定で、一部キャンペーンの特典増額中!","発表日","2025-03-13","https://www.linemo.jp/info/press/2025/25031301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","本日から期間限定で特典増額中!ご契約なら今がチャンス!","発表日","2025-02-20","https://www.linemo.jp/info/press/2025/25022002.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","新機能「2回線まとめて申し込み」の提供および「2回線まとめて申し込みでPayPayポイントプレゼントキャンペーン」を開始","発表日","2025-02-20","https://www.linemo.jp/info/press/2025/25022001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","料金・サービス","「海外あんしん定額」に96時間(4日間)プランを追加","発表日","2025-02-18","https://www.softbank.jp/mobile/info/personal/news/service/20250218a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","本日から「LINEMOベストプラン紹介キャンペーン」がリニューアル!紹介者も被紹介者もPayPayポイントをより多くもらえる!","発表日","2025-02-06","https://www.linemo.jp/info/press/2025/25020601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","料金・サービス","衛星電話宛通話料の一部改定および新規発信先の追加について","発表日","2025-01-27","https://www.softbank.jp/mobile/info/personal/news/service/20250127a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","料金・サービス","個人情報の流出チェックをはじめ、安心・安全なサービスをまとめた「セキュリティパックプレミアム」を提供開始","発表日","2025-01-24","https://linemo.jp/s/EzgnD","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","本日から期間限定で特典増額中!ご契約なら今がチャンス!","発表日","2025-01-24","https://www.linemo.jp/info/press/2025/25012401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","料金・サービス","「LINEMOベストプランV」の料金改定について","発表日","2025-01-22","https://www.linemo.jp/info/press/2025/25012201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2025.json"],["LINEMO","施策","\\年末年始の契約がオトク/最大20,000円相当PayPayポイントプレゼント!さらに今なら契約事務手数料が無料!","発表日","2026-12-25","https://www.linemo.jp/info/press/2026/26122503.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","\\本日開始/海外旅行やPayPayポイントが抽選で当たる!年末年始の2大キャンペーンのお知らせ","発表日","2026-12-25","https://www.linemo.jp/info/press/2026/26122502.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","年末年始Apple Gift Cardキャンペーン","発表日","2026-12-23","https://www.linemo.jp/info/press/2026/26122301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","料金・サービス","iPhone と Android 間のeSIM転送の提供開始のご案内","発表日","2026-12-16","https://www.linemo.jp/info/press/2026/26121601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭12月第2弾)「LINEMOベストプランV」が2カ月間基本料0円で使えるキャンペーンを開始!12月24日(木)まで!","発表日","2026-12-14","https://www.linemo.jp/info/press/2026/26121401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭)LINEMO紹介キャンペーンの被紹介者特典として、PayPayポイントに加えて契約事務手数料0円特典が追加!12月24日(木)まで!","発表日","2026-12-07","https://www.linemo.jp/info/press/2026/26120702.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","料金・サービス","(LINEMO5周年大週穫祭12月第1弾)毎月最大3GB分のデータ追加購入料が、3カ月間0円!12月13日(日)まで!","発表日","2026-12-07","https://www.linemo.jp/info/press/2026/26120701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","Netflixセット満喫キャンペーン(2026冬)","発表日","2026-12-01","https://www.linemo.jp/info/press/2026/26120102.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭11月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!さらに今なら契約事務手数料が0円!12月6日(日)まで!","発表日","2026-11-23","https://www.linemo.jp/info/press/2026/26112302.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","料金・サービス","携帯電話料金のPayPayを毎月自動で利用できる機能の提供開始","発表日","2026-11-18","https://www.linemo.jp/info/press/2026/26111802.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭11月第3弾)「LINEMOベストプランV」が2カ月間基本料0円で使えるキャンペーンを開始!11月22日(日)まで!","発表日","2026-11-16","https://www.linemo.jp/info/press/2026/26111601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭)LINEMO紹介キャンペーンの被紹介者特典として、PayPayポイントに加えて契約事務手数料0円特典が追加!11月22日(日)まで!","発表日","2026-11-09","https://www.linemo.jp/info/press/2026/26110902.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭11月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!","発表日","2026-11-09","https://www.linemo.jp/info/press/2026/26110901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭11月第1弾)契約事務手数料が0円になる「契約事務手数料無料キャンペーン(2026年11月1週目開催)」を開始!","発表日","2026-11-04","https://www.linemo.jp/info/press/2026/26110401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","LINEMOをお申し込みのお客さまにSIMフリースマートフォンをおトクな価格で販売開始!","発表日","2026-10-27","https://www.linemo.jp/info/press/2026/26102701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭10月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!さらに今なら契約事務手数料が0円!11月3日(火)まで!","発表日","2026-10-24","https://www.linemo.jp/info/press/2026/26102401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭10月第3弾)2カ月間データ容量最大40GBが基本料0円でご利用できるキャンペーンを開始!10月23日(金)まで!","発表日","2026-10-17","https://www.linemo.jp/info/press/2026/26101701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭10月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!","発表日","2026-10-10","https://www.linemo.jp/info/press/2026/26101001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭)LINEMO紹介キャンペーンの被紹介者特典として、PayPayポイントに加えて契約事務手数料0円特典が追加!10月18日(日)まで!","発表日","2026-10-05","https://www.linemo.jp/info/press/2026/26100502.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭10月第1弾)持込端末保証が最大3カ月間無料で利用できるキャンペーンを開始!10月9日(金)まで!","発表日","2026-10-05","https://www.linemo.jp/info/press/2026/26100501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭9月第3弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!さらに今なら契約事務手数料が0円!10月4日(日)まで!","発表日","2026-09-19","https://www.linemo.jp/info/press/2026/26091901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","料金・サービス","SoftBank・Y!mobile・LINEMOでの「Apple TV」および「Apple Arcade」サービス提供終了のご案内","発表日","2026-09-16","https://www.linemo.jp/info/press/2026/26091601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭9月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!","発表日","2026-09-14","https://www.linemo.jp/info/press/2026/26091401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭9月第1弾)「セキュリティパックプレミアム(L)3カ月無料キャンペーン(2026年9月開催)」を開始!9月13日(日)まで!","発表日","2026-09-07","https://www.linemo.jp/info/press/2026/26090702.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭)LINEMO紹介キャンペーンの被紹介者特典がPayPayポイントに加えて契約事務手数料が0円に!9月18日(金)まで!","発表日","2026-09-07","https://www.linemo.jp/info/press/2026/26090701.html","詳細ページから抽出した申込期間候補 2026-09-07 ～ 2026-09-18。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","LINEMOを最大3カ月間無料でお試しできるお得なキャンペーンを開始!10月31日(土)まで!","発表日","2026-09-01","https://www.linemo.jp/info/press/2026/26090101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","Google Play ギフトコードキャンペーン","発表日","2026-08-25","https://www.linemo.jp/info/press/2026/26082501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭8月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!さらに今なら契約事務手数料が0円!9月6日(日)まで!","発表日","2026-08-24","https://www.linemo.jp/info/press/2026/26082401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭8月第3弾)3カ月間データ10GB増量キャンペーンを開始します!8月23日(日)まで!","発表日","2026-08-17","https://www.linemo.jp/info/press/2026/26081702.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭)LINEMO紹介キャンペーンの被紹介者特典がPayPayポイントに加えて契約事務手数料が0円に!8月23日(日)まで!","発表日","2026-08-10","https://www.linemo.jp/info/press/2026/26081002.html","詳細ページから抽出した申込期間候補 2026-08-10 ～ 2026-08-23。別施策や延長前の記載を含む可能性があります。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭8月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始! 8月16日(日)まで!","発表日","2026-08-10","https://www.linemo.jp/info/press/2026/26081001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","料金・サービス","9月1日(火)からLINEMOベストプラン・LINEMOベストプランVで、料金そのまま「SoftBank Starlink Direct」と海外データ通信(毎月最大7日間分)が利用可能に!","発表日","2026-08-07","https://linemo.jp/s/vlsX9","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭8月第1弾)契約事務手数料が0円になる「契約事務手数料無料キャンペーン(2026年8月1週目開催)」を開始!","発表日","2026-08-03","https://www.linemo.jp/info/press/2026/26080301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","夏がおトク!キャリア決済で最大10,000円相当のPayPayポイントプレゼント!","発表日","2026-07-30","https://www.linemo.jp/info/press/2026/26073001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭7月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!さらに今なら契約事務手数料が0円!8月2日(日)まで!","発表日","2026-07-27","https://www.linemo.jp/info/press/2026/26072701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭7月第3弾)「LINEMOベストプランV」が2カ月間月額0円で使えるキャンペーンを開始!7月26日(日)まで!","発表日","2026-07-20","https://www.linemo.jp/info/press/2026/26072001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","割引","「留守電パック割引キャンペーン」開始のお知らせ","発表日","2026-07-15","https://www.linemo.jp/info/press/2026/26071501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭7月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始! 7月19日(日)まで!","発表日","2026-07-13","https://www.linemo.jp/info/press/2026/26071301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭7月第1弾)2カ月間データ10GB増量キャンペーンを開始します!7月12日(日)まで!","発表日","2026-07-06","https://www.linemo.jp/info/press/2026/26070601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週獲祭)5周年の感謝を込めて!LINEMOご利用中の方も!これからご契約される方も!総額500万円相当以上のPayPayポイントが当たる抽選キャンペーンを開催!","発表日","2026-07-01","https://www.linemo.jp/info/press/2026/26070101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭6月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!さらに今なら契約事務手数料が0円!7月5日(日)まで!","発表日","2026-06-22","https://www.linemo.jp/info/press/2026/26062201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","「『Pokémon GO』パートナーリサーチ」の参加券がもらえるキャンペーン2026(夏)","発表日","2026-06-19","https://www.linemo.jp/info/press/2026/26061901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭6月第3弾)「LINEMOベストプランV」が2カ月間月額0円で使えるキャンペーンを開始!6月21日(日)まで!","発表日","2026-06-15","https://www.linemo.jp/info/press/2026/26061501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭6月第2弾)2カ月間データ10GB増量キャンペーンを開始します!6月14日(日)まで!","発表日","2026-06-08","https://www.linemo.jp/info/press/2026/26060801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","料金・サービス","『「契約解除料」に関するお知らせ』","発表日","2026-06-01","https://www.linemo.jp/info/press/2026/26060102.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO5周年大週穫祭6月第1弾)「留守電パック+セキュリティパックプレミアム(L)3カ月無料キャンペーン(2026年6月開催)」を開始!6月7日(日)まで!","発表日","2026-06-01","https://www.linemo.jp/info/press/2026/26060104.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭5月第3弾)最大20,000円相当 プレゼント!PayPay 増額キャンペーンを開始します!5月31日(日)まで!","発表日","2026-05-25","https://www.linemo.jp/info/press/2026/26052502.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭5月第2弾)「LINEMOベストプランV」が2カ月間月額0円で使えるキャンペーンを開始!5月24日(日)まで!","発表日","2026-05-18","https://www.linemo.jp/info/press/2026/26051801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","「LINEMO週穫祭 春奈とやす子のハルナツGO!GO!キャンペーン」を開催!","発表日","2026-05-11","https://www.linemo.jp/info/press/2026/26051101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭4月第4弾)「PayPay増額キャンペーン」を開始します! さらに今なら契約事務手数料が無料!5月10日(日)まで!","発表日","2026-04-27","https://www.linemo.jp/info/press/2026/26042701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","春がおトク!キャリア決済で最大10,000円相当のPayPayポイントプレゼント!","発表日","2026-04-23","https://www.linemo.jp/info/press/2026/26042301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭4月第3弾)「LINEMOベストプランV」が1カ月間月額0円で使えるキャンペーンを開始!4月26日(日)まで!","発表日","2026-04-20","https://www.linemo.jp/info/press/2026/26042001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭4月第2弾)データ10GB増量キャンペーンを開始します!4月19日(日)まで!!","発表日","2026-04-13","https://www.linemo.jp/info/press/2026/26041301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","料金・サービス","「SoftBank Starlink Direct」を“ソフトバンク”“ワイモバイル”“LINEMO”で4月10日に提供開始 ~“ソフトバンク”“ワイモバイル”で対象プランをご利用のお客さまは追加料金なしで利用可能~","発表日","2026-04-10","https://www.softbank.jp/corp/news/press/sbkk/2026/20260410_03/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","銀魂オリジナルグッズが990名さまに当たる|LINEMO契約者は当選確率10倍アップ|「LINEMO週穫祭 銀魂総動員コラボキャンペーン第3弾」","発表日","2026-04-06","https://www.linemo.jp/info/press/2026/26040601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭3月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始します!さらに今なら契約事務手数料が無料!4月5日(日)まで!","発表日","2026-03-23","https://www.linemo.jp/info/press/2026/26032301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭3月第3弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始します!3月22日(日)まで!","発表日","2026-03-16","https://www.linemo.jp/info/press/2026/26031601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭3月第2弾)PayPay増額キャンペーンを開始します! さらに今なら契約事務手数料が無料!3月15日(日)まで!","発表日","2026-03-09","https://www.linemo.jp/info/press/2026/26030901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","銀魂オリジナルグッズが990名さまに当たる|LINEMO契約者は当選確率10倍アップ|「LINEMO週穫祭 銀魂総動員コラボキャンペーン第2弾」","発表日","2026-03-02","https://www.linemo.jp/info/press/2026/26030201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭2月第4弾)最大20,000円相当のPayPayポイントをプレゼントする「PayPay増額キャンペーン」および「3カ月間データ増量キャンペーン」を開始!3月1日(日)まで!","発表日","2026-02-23","https://www.linemo.jp/info/press/2026/26022301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭2月第3弾)「LINEMOベストプランV」が3カ月間月額0円で使えるキャンペーンを開始!2月22日(日)まで!","発表日","2026-02-16","https://www.linemo.jp/info/press/2026/26021601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭2月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始します!2月15日(日)まで!","発表日","2026-02-09","https://www.linemo.jp/info/press/2026/26020901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭2月第1弾)「留守電パック」「セキュリティパックプレミアム(L)」が無料で使えるキャンペーンを開始!2月8日(日)まで!","発表日","2026-02-02","https://www.linemo.jp/info/press/2026/26020201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭1月第3弾)PayPay増額キャンペーンを開始します! さらに今なら契約事務手数料が無料!2月1日(日)まで!","発表日","2026-01-26","https://www.linemo.jp/info/press/2026/26012601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","(LINEMO週穫祭1月第2弾)「LINEMOベストプランV」が2カ月間月額0円で使えるキャンペーンを開始!1月25日(日)まで!","発表日","2026-01-19","https://www.linemo.jp/info/press/2026/26011901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["LINEMO","施策","LINEMO週穫祭|1月は「LINEMO週穫祭 2026年は午年!“うま”くいくキャンペーン」を開催!","発表日","2026-01-13","https://www.linemo.jp/info/press/2026/26011301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.linemo.jp/info/common/json/press_2026.json"],["Y!mobile","料金・サービス","「プラン変更先取りプログラム」提供開始のお知らせ","発表日","2022-12-14","https://www.ymobile.jp/info/press/2022/22121401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","施策","冬がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼントキャンペーンのお知らせ(抽選で当選等の条件あり)","発表日","2022-12-09","https://www.ymobile.jp/info/press/2022/22120901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","製品発表","ディスプレー内指紋認証に対応し価格を抑えた5G対応スマホ「Libero 5G III」を12月15日に発売","発表日","2022-12-07","https://www.softbank.jp/corp/news/press/sbkk/2022/20221207_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","施策","ソフトバンクユーザーはだんぜんおトク!「PayPayカード ゴールド」が提供開始!","発表日","2022-11-24","https://www.softbank.jp/mobile/info/personal/news/service/20221124b/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","施策","PayPayポイントがザクザク貯まる!さらにおトクなクレジットカード「PayPayカード ゴールド」が登場!","発表日","2022-11-15","https://www.softbank.jp/corp/news/press/sbkk/2022/20221114_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","割引","学生とその家族がお得になる「ワイモバ親子割」を提供開始","発表日","2022-11-14","https://www.softbank.jp/corp/news/press/sbkk/2022/20221114_03/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","料金・サービス","着信音と通話が聞き取りやすく、快適に長く使える「AQUOS ケータイ4」を11月1日に発売","発表日","2022-10-25","https://www.softbank.jp/corp/news/press/sbkk/2022/20221025_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","料金・サービス","清潔さと高い耐久性、こだわりの通話機能を搭載した「DIGNO® ケータイ4」を11月1日に発売","発表日","2022-10-25","https://www.softbank.jp/corp/news/press/sbkk/2022/20221025_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","料金・サービス","着信音と通話が聞き取りやすく、快適に長く使える「AQUOS ケータイ4」を発売","発表日","2022-10-20","https://www.softbank.jp/corp/news/press/sbkk/2022/20221020_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","施策","ソフトバンク通信料等のPayPayカード特典付与対象の一部変更について","発表日","2022-09-30","https://www.softbank.jp/mobile/info/personal/news/service/20220930a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","料金・サービス","清潔さと高い耐久性、こだわりの通話機能を搭載した「DIGNO® ケータイ 4」を発売","発表日","2022-09-15","https://www.softbank.jp/corp/news/press/sbkk/2022/20220915_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","施策","毎月の通話・通信料のお支払いに「ソフトバンクポイント」が対応","発表日","2022-09-14","https://www.ymobile.jp/info/press/2022/22091401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","料金・サービス","一部機種でのLINEアプリサービス提供終了のご案内","発表日","2022-09-02","https://www.ymobile.jp/info/press/2022/22090201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","施策","夏がおトク!キャリア決済で最大5,000円相当PayPayポイントプレゼント","発表日","2022-08-05","https://www.ymobile.jp/info/press/2022/22080501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","施策","「『Pokémon GO』パートナーリサーチ」の 参加券がもらえるキャンペーンを開始","発表日","2022-08-02","https://www.ymobile.jp/info/press/2022/22080201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","料金・サービス","980円/24時間の定額料で最大3GBのデータ通信ができる「海外あんしん定額」を提供開始","発表日","2022-07-12","https://www.softbank.jp/corp/news/press/sbkk/2022/20220712_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","製品発表","高級感のあるスリムなボディーに大容量バッテリーを搭載した5G対応スマホ「OPPO Reno7 A」を6月23日に発売","発表日","2022-06-16","https://www.softbank.jp/corp/news/press/sbkk/2022/20220616_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","製品発表","快適な使い心地のカジュアルな5Gスマホ「AQUOS wish2」を6月23日に発売","発表日","2022-06-16","https://www.softbank.jp/corp/news/press/sbkk/2022/20220616_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","料金・サービス","故障安心パックライトの新規受付終了について","発表日","2022-06-14","https://www.ymobile.jp/info/press/2022/22061401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","製品発表","劣化しにくく長持ちする大容量バッテリーを搭載したコンパクトな5Gスマホ「Xperia Ace III」を6月10日に発売","発表日","2022-06-02","https://www.softbank.jp/corp/news/press/sbkk/2022/20220602_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","施策","迷惑SMS対策機能(無料)の提供について","発表日","2022-06-02","https://stn.mb.softbank.jp/H1W1f","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","施策","「2022鷹の祭典来店キャンペーンin九州」2022年の鷹の祭典開催に伴い、九州・沖縄エリアでの来店キャンペーンを開催!","発表日","2022-05-18","https://www.softbank.jp/mobile/info/personal/news/cm_campaign/20220518a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","製品発表","劣化しにくく長持ちする大容量バッテリーを搭載したコンパクトな5Gスマホ「Xperia Ace III」を発売","発表日","2022-05-11","https://www.softbank.jp/corp/news/press/sbkk/2022/20220511_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","施策","春がおトク!キャリア決済でPayPayポイントプレゼント","発表日","2022-04-28","https://www.ymobile.jp/info/press/2022/22042801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","料金・サービス","ワイモバイルの「セキュリティパックプラス」で「ネットトラブル相談室」と「ネットトラブル補償」を4月13日から提供開始","発表日","2022-04-13","https://www.ymobile.jp/info/press/2022/22041301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","施策","18~20歳の新たな門出に!「新生活お祝い特典」","発表日","2022-04-01","https://www.softbank.jp/mobile/info/personal/news/cm_campaign/20220401a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","製品発表","世界で初めて抗菌・抗ウイルスボディーを採用し、安心と操作のしやすさにこだわったスマホ「かんたんスマホ2+」を3月24日に発売","発表日","2022-03-17","https://www.softbank.jp/corp/news/press/sbkk/2022/20220317_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","製品発表","使いやすさと清潔さを追求したスマホ「Android One S9」を3月24日に発売","発表日","2022-03-17","https://www.softbank.jp/corp/news/press/sbkk/2022/20220317_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","製品発表","5Gに対応した新しい「iPhone SE」を3月18日に発売","発表日","2022-03-09","https://www.softbank.jp/corp/news/press/sbkk/2022/20220309_03/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","施策","「PayPayボーナス」から「PayPayポイント」への名称変更のご案内","発表日","2022-03-02","https://www.ymobile.jp/info/press/2022/22030201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","料金・サービス","安心・安全に加え、ネットトラブルの解決に役立つサービスをまとめた「セキュリティパックプラス」を2月28日から提供開始","発表日","2022-02-28","https://www.softbank.jp/corp/news/press/sbkk/2022/20220228_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","料金・サービス","「OPPO Reno5 A (eSIM)」を2022年2月24日に発売","発表日","2022-02-17","https://www.ymobile.jp/info/press/2022/22021701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","料金・サービス","スマートフォン基本パック-Sの新規受付終了について","発表日","2022-01-27","https://www.ymobile.jp/info/press/2022/22012701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","製品発表","SIM単体契約でご使用のiPhone向け保証サービス「持込端末保証 with AppleCare Services」を提供開始","発表日","2022-01-24","https://www.softbank.jp/corp/news/press/sbkk/2022/20220124_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","製品発表","安心して長く使えるカジュアルな5Gスマホ「AQUOS wish」を1月28日に発売","発表日","2022-01-20","https://www.softbank.jp/corp/news/press/sbkk/2022/20220120_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","料金・サービス","携帯電話料金の払込票のお支払いに「PayPay請求書払い」が対応","発表日","2022-01-19","https://www.ymobile.jp/info/press/2022/22011901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","製品発表","安心して長く使えるカジュアルな5Gスマホ「AQUOS wish」を発売","発表日","2022-01-13","https://www.softbank.jp/corp/news/press/sbkk/2022/20220113_01","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2022/"],["Y!mobile","料金・サービス","ケータイ基本パックの新規受付終了とサービス終了について","発表日","2023-12-12","https://www.ymobile.jp/info/press/2023/23121201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","施策","冬がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!キャンペーンのご案内","発表日","2023-12-07","https://www.ymobile.jp/info/press/2023/23120701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","割引","5~18歳の方とその家族がお得になる「ワイモバ親子割」を提供開始","発表日","2023-11-09","https://www.softbank.jp/corp/news/press/sbkk/2023/20231109_01/","詳細ページから抽出した受付期間候補 2023-11-15 ～ 2024-05-31。別施策や延長前の記載を含む可能性があります。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","製品発表","「iPhone 13」を11月15日に発売","発表日","2023-11-09","https://www.ymobile.jp/info/press/2023/23110901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","施策","「マンガダイブ 『キングダム』1億の光」とのコラボキャンペーンを実施","発表日","2023-11-07","https://www.ymobile.jp/info/press/2023/23110701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","施策","「『Pokémon GO』パートナーリサーチ」の参加券がもらえるキャンペーンを実施","発表日","2023-10-20","https://www.ymobile.jp/info/press/2023/23102001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","料金・サービス","新料金プラン 「シンプル2 S/M/L」を10月3日に提供開始","発表日","2023-09-27","https://www.ymobile.jp/info/press/2023/23092701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","料金・サービス","eSIM クイック転送の提供開始のご案内","発表日","2023-09-19","https://www.ymobile.jp/info/press/2023/23091901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","料金・サービス","新料金プラン「シンプル2 S/M/L」を提供開始","発表日","2023-08-23","https://www.softbank.jp/corp/news/press/sbkk/2023/20230823_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","施策","夏がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!(抽選で当選などの条件あり)","発表日","2023-08-03","https://www.ymobile.jp/info/press/2023/23080301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","施策","「Pokémon GO Fest 2023」開催記念 トレーナー応援キャンペーンを実施","発表日","2023-07-14","https://www.ymobile.jp/info/press/2023/23071401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","料金・サービス","海外データ通信定額サービスの導入にともなう 従量料金によるデータ通信サービス廃止のご案内","発表日","2023-07-10","https://www.softbank.jp/mobile/info/personal/news/service/20230710a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","製品発表","シンプルで使いやすく、環境にも配慮した5Gスマホ「AQUOS wish3」を7月6日に発売","発表日","2023-06-29","https://www.softbank.jp/corp/news/press/sbkk/2023/20230629_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","製品発表","スタイリッシュで上質なボディーに快適な操作性を長期間維持できる機能を搭載した5Gスマホ「OPPO Reno9 A」を6月22日に発売","発表日","2023-06-13","https://www.softbank.jp/corp/news/press/sbkk/2023/20230613_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","製品発表","充実した機能を搭載しながらも価格を抑えた5G対応スマホ「moto g53y 5G」を6月29日に発売","発表日","2023-06-07","https://www.softbank.jp/corp/news/press/sbkk/2023/20230607_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","施策","「シンプルSデータ増量キャンペーン」を実施","発表日","2023-05-31","https://www.ymobile.jp/info/press/2023/23053101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","製品発表","シンプルで使いやすく、環境にも配慮した5Gスマホ「AQUOS wish3」を発売","発表日","2023-05-09","https://www.softbank.jp/corp/news/press/sbkk/2023/20230509_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","料金・サービス","“ソフトバンク” と“ワイモバイル”の事務手数料を改定","発表日","2023-04-26","https://www.ymobile.jp/s/91eBl","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","施策","春がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼントキャンペーンのお知らせ(抽選で当選等の条件あり)","発表日","2023-04-25","https://www.ymobile.jp/info/press/2023/23042501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","施策","「データ増量無料キャンペーン3」受付開始日のお知らせ","発表日","2023-04-24","https://www.ymobile.jp/info/press/2023/23042401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","割引","「ワイモバ親子割」受付終了のお知らせ","発表日","2023-04-18","https://www.ymobile.jp/info/press/2023/23041801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","製品発表","ショップでの各種サポートを毎月定額で利用できる「店頭スマホサポート定額」を提供開始","発表日","2023-04-12","https://www.ymobile.jp/info/press/2023/23041201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","料金・サービス","PHSサービスの提供終了について","発表日","2023-04-01","https://www.ymobile.jp/info/press/2023/23040101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","施策","「事務手数0円特典(LINEモバイル→ワイモバイル)」提供開始のご案内","発表日","2023-03-08","https://www.ymobile.jp/info/press/2023/23030801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","製品発表","フレイル対策サポートアプリを搭載した5G対応の「かんたんスマホ3」を3月9日に発売","発表日","2023-03-02","https://www.softbank.jp/corp/news/press/sbkk/2023/20230302_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","施策","「データ増量無料キャンペーン3」を実施","発表日","2023-02-09","https://www.ymobile.jp/info/press/2023/23020901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","料金・サービス","「故障安心パックサービス」および「AppleCare+ for iPhone」の加入対象の変更、ならびに「AppleCare+ for iPhone」の月額料等の改定について","発表日","2023-01-16","https://www.ymobile.jp/info/press/2023/23011601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","製品発表","最新のOSを搭載し、清潔さと快適な使い心地を追求したスマホ「Android One S10」を1月19日に発売","発表日","2023-01-12","https://www.softbank.jp/corp/news/press/sbkk/2023/20230112_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2023/"],["Y!mobile","施策","5~18歳の方を対象に“ワイモバイル”の「だれとでも定額+」が1年間無料になるキャンペーンを実施","発表日","2024-12-12","https://www.ymobile.jp/info/press/2024/24121201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","施策","「シンプル2 M」のデータ容量を月額料金はそのままで20GBから30GBに増量","発表日","2024-12-12","https://www.softbank.jp/corp/news/press/sbkk/2024/20241212_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","施策","韓国でのデータ通信がおトクになる「韓国ギガ半額キャンペーン」を実施","発表日","2024-12-05","https://www.softbank.jp/mobile/info/personal/news/cm_campaign/20241205b/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","施策","冬がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!","発表日","2024-12-05","https://www.ymobile.jp/info/press/2024/24120501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","製品発表","「OPPO A3 5G」を12月12日に発売","発表日","2024-11-29","https://www.softbank.jp/corp/news/press/sbkk/2024/20241129_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","施策","「シンプル2 M/L」を対象に「データ増量オプション」を、より使いやすく改定!","発表日","2024-11-29","https://www.ymobile.jp/info/press/2024/24112901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","割引","5~18歳の方とその家族がお得になる「ワイモバ親子割」を提供開始","発表日","2024-11-11","https://www.softbank.jp/corp/news/press/sbkk/2024/20241111_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","施策","「ワイモバイルユーザー対象特典+5%」開始のご案内とEnjoyパックの新規受付終了について","発表日","2024-11-01","https://www.ymobile.jp/info/press/2024/24110101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","製品発表","「らくらくスマートフォン a」を11月7日に発売","発表日","2024-10-31","https://www.softbank.jp/corp/news/press/sbkk/2024/20241031_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","料金・サービス","各種請求書発行手数料改定のご案内","発表日","2024-10-31","https://www.ymobile.jp/info/press/2024/24103101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","施策","「シンプル2 M/L」を対象に「データ増量オプション」のデータ量が2倍に!","発表日","2024-10-25","https://www.softbank.jp/corp/news/press/sbkk/2024/20241025_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","製品発表","「iPhone 14」を10月24日に発売","発表日","2024-10-21","https://www.ymobile.jp/info/press/2024/24102101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","料金・サービス","「ネットトラブル相談室」提供終了のご案内","発表日","2024-09-26","https://www.softbank.jp/mobile/info/personal/news/service/20240926b/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","施策","夏がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!","発表日","2024-08-08","https://www.ymobile.jp/info/press/2024/24080801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","製品発表","「 Google Pixel 8a 」「 Google Pixel 8 」を7月18日に発売","発表日","2024-07-18","https://www.softbank.jp/corp/news/press/sbkk/2024/20240718_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","製品発表","「AQUOS wish4」を7月4日に発売","発表日","2024-06-27","https://www.softbank.jp/corp/news/press/sbkk/2024/20240627_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","製品発表","「OPPO Reno11 A」を6月27日に発売","発表日","2024-06-20","https://www.softbank.jp/corp/news/press/sbkk/2024/20240620_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","施策","「『Pokémon GO』パートナーリサーチ」の参加券がもらえるキャンペーン2024","発表日","2024-06-14","https://www.ymobile.jp/info/press/2024/24061401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","製品発表","「AQUOS wish4」を発売","発表日","2024-05-08","https://www.softbank.jp/corp/news/press/sbkk/2024/20240508_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","施策","春がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!","発表日","2024-04-25","https://www.ymobile.jp/info/press/2024/24042501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","施策","データ容量上限を90GBに増量する「海外ギガ大増量キャンペーン」を実施","発表日","2024-04-23","https://www.softbank.jp/mobile/info/personal/news/service/20240423a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","料金・サービス","4月16日以降、通信や通話がご利用できないお客さまへ","発表日","2024-04-18","https://www.softbank.jp/mobile/info/personal/news/service/20240418b/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","料金・サービス","「プラン変更先取りプログラム」対象プラン追加のお知らせ","発表日","2024-03-13","https://www.ymobile.jp/info/press/2024/24031301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","製品発表","「 Google Pixel 7a 」を 2月22日に発売","発表日","2024-02-19","https://www.softbank.jp/corp/news/press/sbkk/2024/20240219_01","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","製品発表","「OPPO A79 5G」を2月15日に発売","発表日","2024-02-08","https://www.softbank.jp/corp/news/press/sbkk/2024/20240208_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","施策","「Pokémon GO Tour:シンオウ地方」開催記念トレーナー応援キャンペーンを実施","発表日","2024-01-19","https://www.ymobile.jp/info/press/2024/24011901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2024/"],["Y!mobile","料金・サービス","オンラインストア年末年始期間中の商品発送およびeSIM審査について","発表日","2025-12-26","https://www.ymobile.jp/info/press/2025/25122601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","「『Pokémon GO』パートナーリサーチ」の参加券がもらえるキャンペーン2025(冬)","発表日","2025-12-19","https://www.ymobile.jp/info/press/2025/25121901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","ドコモ3Gサービス終了に伴うワイモバイルへのおトクなのりかえキャンペーン実施のお知らせ","発表日","2025-12-16","https://www.ymobile.jp/info/press/2025/25121601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","製品発表","「OPPO A5 5G」を12月4日に発売","発表日","2025-11-28","https://ymobile.jp/s/2JO6F","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","冬がおトク!キャリア決済で最大10,000円相当のPayPayポイントプレゼント!","発表日","2025-11-27","https://www.ymobile.jp/info/press/2025/25112701.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","割引","オンラインストアでの「ワイモバ親子割」受付開始時間について","発表日","2025-11-12","https://www.ymobile.jp/info/press/2025/25111201.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","割引","5~18歳の方とその家族がお得になる「ワイモバ親子割」を11/13(木)より提供開始","発表日","2025-11-10","https://www.softbank.jp/corp/news/press/sbkk/2025/20251110_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","「PayPay使ってギガ増量キャンペーン」開始のお知らせ","発表日","2025-10-23","https://www.ymobile.jp/info/press/2025/25102301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","ソフトバンクホークス 優勝キャンペーン","発表日","2025-09-27","https://www.softbank.jp/mobile/special/hawks-championship2025/?utm_source=owned&utm_medium=social&utm_campaign=_mobile_ap_hawkschampion2025_20250828_034","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","新料金プラン発表記念で「ふてニャンコラボLINEスタンプ・LINE絵文字」を無料配布","発表日","2025-09-16","https://www.ymobile.jp/info/press/2025/25091601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","製品発表","「iPhone 16」を9月12日に“ワイモバイル”で発売","発表日","2025-09-10","https://www.ymobile.jp/info/press/2025/25091001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","料金・サービス","新料金プラン「シンプル3」を提供開始","発表日","2025-09-04","https://ymobile.jp/s/hzv3S","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","製品発表","「Google Pixel 9a」を9月12日に“ワイモバイル”で発売","発表日","2025-09-04","https://www.ymobile.jp/info/press/2025/25090401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","割引","「あんしんデータボックス」月額料が半額になるキャンペーン「200GBまでバックアップ割」を開始","発表日","2025-08-18","https://www.ymobile.jp/info/press/2025/25081801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","「ワイモバイル決済特典」の終了のお知らせ","発表日","2025-08-01","https://www.ymobile.jp/info/press/2025/25080101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","夏がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!","発表日","2025-07-31","https://www.ymobile.jp/info/press/2025/25073101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","料金・サービス","各種手数料などの改定について","発表日","2025-07-18","https://stn.mb.softbank.jp/P3P0U","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","製品発表","「OPPO Reno13 A」を6月26日に発売","発表日","2025-06-19","https://www.softbank.jp/corp/news/press/sbkk/2025/20250619_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","製品発表","「AQUOS wish5」を6月26日に発売","発表日","2025-06-19","https://www.softbank.jp/corp/news/press/sbkk/2025/20250619_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","「『Pokémon GO』パートナーリサーチ」の参加券がもらえるキャンペーン2025","発表日","2025-06-13","https://www.ymobile.jp/info/press/2025/25061301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","製品発表","「AQUOS wish5」を発売","発表日","2025-05-29","https://www.softbank.jp/corp/news/press/sbkk/2025/20250529_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","「Perplexity Pro」を6ヵ月間無料で提供","発表日","2025-05-28","https://www.softbank.jp/mobile/info/personal/news/service/20250528a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","春がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!","発表日","2025-04-24","https://www.ymobile.jp/info/press/2025/25042401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","料金・サービス","「シンプル2 M/L」のデータ容量の改定について","発表日","2025-04-18","https://www.ymobile.jp/info/press/2025/25041803.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","割引","「ワイモバ親子割」受付終了のお知らせ","発表日","2025-04-18","https://www.ymobile.jp/info/press/2025/25041802.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","「通話キャンペーン」終了のお知らせ","発表日","2025-04-18","https://www.ymobile.jp/info/press/2025/25041801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","「ワイモバイルユーザー対象特典+5% 」の変更について","発表日","2025-02-28","https://www.ymobile.jp/info/press/2025/25022801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","製品発表","「かんたんスマホ4」を3月6日に発売","発表日","2025-02-27","https://www.softbank.jp/corp/news/press/sbkk/2025/20250227_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","製品発表","「iPhone 16e」を2月28日に発売","発表日","2025-02-20","https://www.softbank.jp/corp/news/press/sbkk/2025/20250220_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","料金・サービス","「海外あんしん定額」に96時間(4日間)プランを追加","発表日","2025-02-18","https://www.softbank.jp/mobile/info/personal/news/service/20250218a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","製品発表","「Samsung Galaxy A25 5G」を2月27日に発売","発表日","2025-02-14","https://www.softbank.jp/corp/news/press/sbkk/2025/20250214_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","料金・サービス","衛星電話宛通話料の一部改定および新規発信先の追加について","発表日","2025-01-27","https://www.softbank.jp/mobile/info/personal/news/service/20250127a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","料金・サービス","個人情報の流出チェックをはじめ、安心・安全なサービスをまとめた「セキュリティパックプレミアム」を提供開始","発表日","2025-01-24","https://www.softbank.jp/corp/news/press/sbkk/2025/20250124_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","製品発表","「iPhone 15」を1月16日に“ワイモバイル”で発売","発表日","2025-01-14","https://www.ymobile.jp/info/press/2025/25011401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2025/"],["Y!mobile","施策","年末年始Apple Gift Cardキャンペーン","発表日","2026-12-23","https://www.ymobile.jp/info/press/2026/26122302.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","施策","「PayPay使ってギガ増量キャンペーン」を期間限定強化!今ならPayPay1回のお買い物で翌月最大5GBもらえる!*","発表日","2026-12-23","https://www.ymobile.jp/info/press/2026/26122301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","料金・サービス","iPhone と Android 間のeSIM転送の提供開始のご案内","発表日","2026-12-16","https://www.ymobile.jp/info/press/2026/26121601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","製品発表","「OPPO Find X10」「OPPO Find X10 Pro Max」を「Y!mobile Free Style」から12月17日に発売","発表日","2026-12-10","https://www.ymobile.jp/info/press/2026/26121001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","施策","Netflixセット満喫キャンペーン(2026冬)","発表日","2026-12-01","https://www.ymobile.jp/info/press/2026/26120101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","料金・サービス","携帯電話料金のお支払いにPayPayを毎月自動で利用できる機能の提供開始","発表日","2026-11-18","https://www.ymobile.jp/info/press/2026/26111801.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","割引","オンラインストアでの「ワイモバ親子割」受付開始時間について","発表日","2026-11-16","https://www.ymobile.jp/info/press/2026/26111601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","割引","5~18歳の方とその家族がお得になる「ワイモバ親子割」を提供開始","発表日","2026-11-16","https://www.softbank.jp/corp/news/press/sbkk/2026/20261116_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","施策","ソフトバンクホークス 日本一キャンペーン","発表日","2026-10-29","https://www.softbank.jp/mobile/special/hawks-nipponchampions2026/?utm_source=owned&utm_medium=social&utm_campaign=_mobile_hsp_hawkschampion2026_20260928_034","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","施策","超トク!Android 機種変更キャンペーンで最大10,000円相当のPayPayポイントプレゼント!","発表日","2026-10-16","https://www.ymobile.jp/info/press/2026/26101602.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","料金・サービス","「シンプル」「シンプル2」「シンプル3」へ海外の高速データ通信毎月2GBを11月18日より提供開始","発表日","2026-10-16","https://www.ymobile.jp/info/press/2026/26101601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","施策","ソフトバンクホークス 優勝キャンペーン","発表日","2026-09-18","https://www.softbank.jp/mobile/special/hawks-championship2026/?utm_source=owned&utm_medium=social&utm_campaign=_mobile_hsp_hawkschampion2026_20260814_034","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","料金・サービス","SoftBank・Y!mobile・LINEMOでの「Apple TV」および「Apple Arcade」サービス提供終了のご案内","発表日","2026-09-16","https://www.ymobile.jp/info/press/2026/26091601.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","料金・サービス","【2026年10月2日更新】ワイモバイルのeSIMでiPhone Duo、iPhone 18 Pro、iPhone 18 Pro Maxがご利用いただけます。","発表日","2026-09-14","https://www.ymobile.jp/info/press/2026/26091401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","製品発表","「AQUOS wish6」を9月17日に発売","発表日","2026-09-09","https://www.softbank.jp/corp/news/press/sbkk/2026/20260909_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","施策","Google Play ギフトコードキャンペーン","発表日","2026-08-25","https://www.ymobile.jp/info/press/2026/26082501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","施策","日頃のご愛顧に感謝を込めて「ワイモバ 超!感謝祭」を強化! 大好評の「ワイモバ紹介キャンペーン」の特典を倍増!","発表日","2026-08-03","https://www.ymobile.jp/info/press/2026/26080301.html","詳細ページから抽出した実施期間候補 2026-08-07 ～ 2026-09-30。別施策や延長前の記載を含む可能性があります。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","施策","夏がおトク!キャリア決済で最大10,000円相当のPayPayポイントプレゼント!","発表日","2026-07-30","https://www.ymobile.jp/info/press/2026/26073001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","割引","「シンプル3 M/L」が加入翌月から1年間、毎月1,000円引きになる「超!おトク割」を7月17日に開始","発表日","2026-07-15","https://www.ymobile.jp/cp/cho-otokuwari/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","料金・サービス","子回線専用プラン(シェアプラン)でeSIMが利用可能に","発表日","2026-07-15","https://www.ymobile.jp/info/press/2026/26071501.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","製品発表","SIMフリースマホなどが購入できる「Y!mobile Free Style」をワイモバイルオンラインストアで提供開始","発表日","2026-07-09","https://www.ymobile.jp/info/press/2026/26070901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","施策","「『Pokémon GO』パートナーリサーチ」の参加券がもらえるキャンペーン2026(夏)","発表日","2026-06-19","https://www.ymobile.jp/info/press/2026/26061901.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","製品発表","「OPPO Reno15 A」を6月25日に発売","発表日","2026-06-18","https://www.softbank.jp/corp/news/press/sbkk/2026/20260618_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","料金・サービス","「契約解除料」新設について","発表日","2026-06-01","https://www.ymobile.jp/info/press/2026/26060101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","製品発表","「かんたんスマホ5」を6月4日に発売","発表日","2026-05-28","https://www.softbank.jp/corp/news/press/sbkk/2026/20260528_01/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","施策","春がおトク!キャリア決済で最大10,000円相当のPayPayポイントプレゼント!","発表日","2026-04-23","https://www.ymobile.jp/info/press/2026/26042301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","料金・サービス","「SoftBank Starlink Direct」を“ソフトバンク”“ワイモバイル”“LINEMO”で4月10日に提供開始~“ソフトバンク”“ワイモバイル”で対象プランをご利用のお客さまは追加料金なしで利用可能~","発表日","2026-04-10","https://www.softbank.jp/corp/news/press/sbkk/2026/20260410_03/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","施策","“ソフトバンク”で新料金プラン「ペイトク2」を提供開始~衛星通信・より高速な5G通信・海外データ通信が追加料金なしで利用でき、経済圏特典の拡充でPayPayポイント付与率が従来プランの2倍に~","発表日","2026-04-10","https://www.softbank.jp/corp/news/press/sbkk/2026/20260410_04/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","割引","「ワイモバ親子割」受付終了のお知らせ","発表日","2026-04-10","https://www.ymobile.jp/info/press/2026/26041001.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","製品発表","「Google Pixel 10a」を4月14日に発売","発表日","2026-04-07","https://www.softbank.jp/corp/news/press/sbkk/2026/20260407_01","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","料金・サービス","「故障安心パックプレミアム」を4月7日(火)に提供開始","発表日","2026-03-24","https://www.ymobile.jp/info/press/2026/26032401.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","施策","「YouTube PremiumTM Lite」をおトクに利用できる特典を提供開始","発表日","2026-03-10","https://stn.mb.softbank.jp/X1J2L","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","製品発表","ワイモバイルから「iPhone 17e」を3月11日に発売","発表日","2026-03-03","https://www.softbank.jp/corp/news/press/sbkk/2026/20260303_02/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","料金・サービス","【オンラインストア限定】5〜18歳の使用者対象 事務手数料が0円!","発表日","2026-02-21","https://www.ymobile.jp/info/press/2026/26022101.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","施策","SNSで話題沸騰の“しなこ”さんと“ワイモバイル”がコラボ!限定LINEスタンプを無料配布","発表日","2026-02-03","https://www.ymobile.jp/info/press/2026/26020301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["Y!mobile","料金・サービス","ウェブでのSIM再発行手数料などの改定に関するお知らせ","発表日","2026-01-07","https://www.softbank.jp/mobile/info/personal/news/service/20260107a/","告知見出しから分類。掲載元で当時の条件を確認。","https://www.ymobile.jp/info/press/2026/"],["ahamo","料金・サービス","「ahamo大盛り」の提供を開始 -月額4,950円(税込)でデータ容量100GBまでご利用可能に-","発表日","2022-03-23","https://www.docomo.ne.jp/info/news_release/2022/03/23_00.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2021"],["docomo","製品発表","NTTドコモ、5Gに対応した新型「iPhone SE」と「iPad Air」を3月18日に提供開始 -パワフルな「iPhone SE」と「iPad Air」、「iPhone 13」のラインアップに追加されたグリーン仕上げの新色を、3月11日から事前予約開始-","発表日","2022-03-18","https://www.docomo.ne.jp/info/news_release/2022/03/18_00.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2021"],["docomo","製品発表","「ドコモ スマートフォン あんしんスマホKY-51B」を発売","発表日","2022-02-14","https://www.docomo.ne.jp/info/news_release/2022/02/14_01.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2021"],["docomo","製品発表","「ドコモ スマートフォン らくらくスマートフォン F-52B」を発売","発表日","2022-02-14","https://www.docomo.ne.jp/info/news_release/2022/02/14_02.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2021"],["docomo","製品発表","「iPhone 14」「iPhone 14 Plus」の新色イエローを発売","発表日","2023-03-08","https://www.docomo.ne.jp/info/news_release/2023/03/08_00.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2022"],["docomo","施策","キッズケータイ向けの新たな料金プランを提供開始-「+メッセージ」で写真・動画が送り放題、SMSの送受信無料-","発表日","2023-02-20","https://www.docomo.ne.jp/info/news_release/2023/02/20_00.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2022"],["docomo","製品発表","環境に配慮したサステナブルモデル「arrows N F-51C」を2月10日に発売","発表日","2023-02-06","https://www.docomo.ne.jp/info/news_release/2023/02/06_00.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2022"],["docomo","製品発表","ドコモ、「Xperia 10 V Fun Edition SO-52D」を1月26日に発売 -学生向けにドコモだけの特別なXperiaが登場-","発表日","2024-01-19","https://www.docomo.ne.jp/info/news_release/2024/01/19_00.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2023"],["docomo","料金・サービス","コールセンターでの事務手数料を改定 -各種手続きに関わる手数料を一律3,850円とし、店頭事務手数料と同額へ改定-","発表日","2023-10-26","https://www.docomo.ne.jp/info/news_release/2023/10/26_01.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2023"],["docomo","料金・サービス","店頭での事務手数料を改定 -各種手続きに関わる手数料を一律3,850円に改定-","発表日","2023-05-09","https://www.docomo.ne.jp/info/news_release/2023/05/09_02.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2023"],["docomo","製品発表","ドコモ、「iPhone 16e」を発売","発表日","2025-02-20","https://www.docomo.ne.jp/info/news_release/2025/02/20_00.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2024"],["docomo","製品発表","ドコモ、「Galaxy A25 5G SC-53F」を2月27日に発売","発表日","2025-02-14","https://www.docomo.ne.jp/info/news_release/2025/02/14_00.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2024"],["docomo","製品発表","ドコモ、「Galaxy S25 SC-51F」「Galaxy S25 Ultra SC-52F」を発売","発表日","2025-01-23","https://www.docomo.ne.jp/info/news_release/2025/01/23_00.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2024"],["docomo","製品発表","ドコモ、iPhone 17eとiPad Airを発売","発表日","2026-03-03","https://www.docomo.ne.jp/info/news_release/2026/03/03_00.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2025"],["docomo","製品発表","ドコモ、「Samsung Galaxy S26 SC-51G」「Samsung Galaxy S26+ SC-52G」「Samsung Galaxy S26 Ultra SC-53G」を発売","発表日","2026-02-26","https://www.docomo.ne.jp/info/news_release/2026/02/26_00.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2025"],["ahamo","施策","「爆アゲ セレクション」に、新たに「Apple One」を追加 -「ドコモ MAX」「ドコモ ポイ活 MAX」「ドコモ ポイ活 20」「ahamo」「eximo」「ギガホ」をご契約ならおトクに使える!毎月dポイントを最大10%還元-","発表日","2026-02-16","https://www.docomo.ne.jp/info/news_release/2026/02/16_00.html","詳細ページから抽出したキャンペーン期間候補 2026-02-26 ～ 2026-03-31。別施策や延長前の記載を含む可能性があります。","https://www.docomo.ne.jp/info/news_release/year.html?year=2025"],["docomo","製品発表","衛星とスマートフォンの直接通信サービスを2026年度初頭から提供開始","発表日","2026-02-09","https://www.docomo.ne.jp/info/news_release/2026/02/09_01.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2025"],["docomo","料金・サービス","各種手続きに関わる事務手数料を改定","発表日","2025-08-05","https://www.docomo.ne.jp/info/news_release/2025/08/05_02.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.docomo.ne.jp/info/news_release/year.html?year=2025"],["BIGLOBEモバイル","製品発表","BIGLOBEが新スマートフォン「AQUOS sense11」「Xperia 10 VIII」「REDMI 17」の3機種を2026年12月1日より提供開始","発表日","2026-12-01","https://www.biglobe.co.jp/pressroom/release/2026/12/261201-a","告知見出しから分類。掲載元で当時の条件を確認。","https://www.biglobe.co.jp/pressroom"],["BIGLOBEモバイル","料金・サービス","BIGLOBEが新たにスマートフォン3機種を提供開始 ~通話品質が進化したシャープ製スマートフォンなどをラインアップに追加~","発表日","2025-12-22","https://www.biglobe.co.jp/pressroom/release/2025/12/251222-a","告知見出しから分類。掲載元で当時の条件を確認。","https://www.biglobe.co.jp/pressroom"],["BIGLOBEモバイル","製品発表","BIGLOBEが新たにスマートフォン3機種を提供開始 ~独自のAI機能を備えたOPPO製スマートフォンなどをラインアップに追加~","発表日","2025-07-22","https://www.biglobe.co.jp/pressroom/release/2025/07/250722-a","告知見出しから分類。掲載元で当時の条件を確認。","https://www.biglobe.co.jp/pressroom/page/3"],["BIGLOBEモバイル","製品発表","BIGLOBEが新たにスマートフォン3機種を提供開始 ~個性あふれるデザインが特徴的なシャープ製スマートフォンなどをラインアップに追加~","発表日","2024-11-21","https://www.biglobe.co.jp/pressroom/release/2024/11/241121-a","告知見出しから分類。掲載元で当時の条件を確認。","https://www.biglobe.co.jp/pressroom/page/6"],["BIGLOBEモバイル","料金・サービス","BIGLOBEモバイルがeSIMの提供を開始 申し込みから利用開始までが最短即日で完結","発表日","2024-09-11","https://www.biglobe.co.jp/pressroom/release/2024/09/240911-a","告知見出しから分類。掲載元で当時の条件を確認。","https://www.biglobe.co.jp/pressroom/page/7"],["BIGLOBEモバイル","製品発表","BIGLOBEが新たにスマートフォン2機種を提供開始 ~2億画素カメラを搭載したXiaomi製スマートフォンなどをラインアップに追加~","発表日","2024-06-03","https://www.biglobe.co.jp/pressroom/release/2024/06/240603-a","告知見出しから分類。掲載元で当時の条件を確認。","https://www.biglobe.co.jp/pressroom/page/8"],["BIGLOBEモバイル","製品発表","BIGLOBEが新たにスマートフォン2機種を提供開始 ~なめらかな映像を楽しめるシャープ製スマートフォンなどをラインアップに追加~","発表日","2024-02-01","https://www.biglobe.co.jp/pressroom/release/2024/02/240201-a","告知見出しから分類。掲載元で当時の条件を確認。","https://www.biglobe.co.jp/pressroom/page/8"],["BIGLOBEモバイル","製品発表","BIGLOBEが新たにスマートフォン2機種を提供開始 ~ガラスのデザインが美しいOPPO製スマートフォンなどをラインアップに追加~","発表日","2023-10-02","https://www.biglobe.co.jp/pressroom/release/2023/10/231002-a","告知見出しから分類。掲載元で当時の条件を確認。","https://www.biglobe.co.jp/pressroom/page/9"],["BIGLOBEモバイル","製品発表","BIGLOBEモバイル、「iPhone SE (第3世代)」の発売について","発表日","2023-07-03","https://www.biglobe.co.jp/pressroom/info/2023/07/230703-1","告知見出しから分類。掲載元で当時の条件を確認。","https://www.biglobe.co.jp/pressroom/page/10"],["BIGLOBEモバイル","製品発表","BIGLOBEが新たにスマートフォン2機種を提供開始 ~カメラとデザインが進化したシャープの定番スマートフォンなどをラインアップに追加~","発表日","2023-07-03","https://www.biglobe.co.jp/pressroom/release/2023/07/230703-a","告知見出しから分類。掲載元で当時の条件を確認。","https://www.biglobe.co.jp/pressroom/page/10"],["BIGLOBEモバイル","製品発表","BIGLOBEが新たにスマートフォン3機種の提供開始 ~約1億800万画素のカメラを搭載したXiaomi製スマートフォンなどをラインアップに追加~","発表日","2022-09-01","https://www.biglobe.co.jp/pressroom/release/2022/09/220901-a","告知見出しから分類。掲載元で当時の条件を確認。","https://www.biglobe.co.jp/pressroom/page/13"],["BIGLOBEモバイル","割引","【重要】BIGLOBEモバイル 料金体系および割引内容の変更について","発表日","2026-06-25","https://support.biglobe.ne.jp/news/news763.html","告知見出しから分類。掲載元で当時の条件を確認。","https://support.biglobe.ne.jp/news/"],["BIGLOBEモバイル","料金・サービス","【お知らせ】BIGLOBEモバイル タイプD「3G専用端末向けデータ通信」サービス提供終了について","発表日","2022-04-27","https://support.biglobe.ne.jp/news/news691.html","告知見出しから分類。掲載元で当時の条件を確認。","https://support.biglobe.ne.jp/news/index2022.html"],["BIGLOBEモバイル","料金・サービス","【お知らせ】BIGLOBEモバイル タイプA 海外の一部対象国におけるGSM(2G)・UMTS(3G)ネットワーク提供終了について","発表日","2023-12-20","https://support.biglobe.ne.jp/news/news739.html","告知見出しから分類。掲載元で当時の条件を確認。","https://support.biglobe.ne.jp/news/index2023.html"],["BIGLOBEモバイル","料金・サービス","【お知らせ】BIGLOBEモバイル eSIMの提供開始","発表日","2024-09-11","https://support.biglobe.ne.jp/news/news750.html","告知見出しから分類。掲載元で当時の条件を確認。","https://support.biglobe.ne.jp/news/index2024.html"],["BIGLOBEモバイル","料金・サービス","【重要】BIGLOBEモバイル タイプA 国際ローミング通話料の一部過大請求について","発表日","2024-07-24","https://support.biglobe.ne.jp/news/news749.html","告知見出しから分類。掲載元で当時の条件を確認。","https://support.biglobe.ne.jp/news/index2024.html"],["BIGLOBEモバイル","料金・サービス","【重要】BIGLOBEモバイル タイプA 国際ローミングの一部地域で音声通話が発信できない事象について","発表日","2025-10-28","https://support.biglobe.ne.jp/news/news-roaming.html","告知見出しから分類。掲載元で当時の条件を確認。","https://support.biglobe.ne.jp/news/index2025.html"],["J:COM MOBILE","製品発表","「J:COM MOBILE」で11月26日AQUOS sense11提供開始 ―約157gの軽量ボディに、大容量バッテリーと約5,030万画素の2眼カメラを搭載―","発表日","2026-11-17","https://newsreleases.jcom.co.jp/news/20261117_23109.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","製品発表","「J:COM MOBILE」で「らくらくスマートフォン Lite」を4月16日(木)より発売開始 シニア向けに配慮した操作性と安心機能を備えた新モデルをラインアップ","発表日","2026-04-16","https://newsreleases.jcom.co.jp/news/20260416_20518.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","料金・サービス","「J:COM MOBILE」で11月13日AQUOS sense10提供開始 -AI機能で通話も撮影もクリアに-","発表日","2025-10-31","https://newsreleases.jcom.co.jp/news/20251031_18424.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","料金・サービス","「J:COM MOBILE」大容量「50GB」プランを新たに追加 10月1日(水)から月額3,480円(税抜)で提供開始 ~「データ盛」適用で60GB、選べるプランの幅が広がる~","発表日","2025-10-01","https://newsreleases.jcom.co.jp/info/20251001_18110.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","製品発表","「Samsung Galaxy A25 5G」をJ:COM MOBILE BUSINESSで3月18日(火)提供開始","発表日","2025-03-18","https://newsreleases.jcom.co.jp/news/20250318_15054.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","製品発表","国内新発売の「Samsung Galaxy A25 5G」を「J:COM MOBILE」で2月27日(木)提供開始 -約6.7インチの大画面で初めてのスマホでも簡単・快適-","発表日","2025-02-14","https://newsreleases.jcom.co.jp/news/20250214_14423.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","製品発表","J:COM MOBILEで Google Pixel 8a を2月6日提供開始 – Google がつくった AI スマホ、J:COM MOBILEに初ラインナップ-","発表日","2025-01-27","https://newsreleases.jcom.co.jp/news/20250127_14003.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","製品発表","J:COM MOBILEでAQUOS sense9を11月7日発売開始-大容量5,000mAhバッテリーと省電力のPro IGZO OLED搭載で充電長持ち-","発表日","2024-10-29","https://newsreleases.jcom.co.jp/news/20241029_13044.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","製品発表","J:COM MOBILEでBASIO active2を9月4日発売開始 デジタルデバイド解消を目指し、シリーズ初「おサイフケータイ®」機能を搭載","発表日","2024-09-04","https://newsreleases.jcom.co.jp/news/20240904_12447.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","製品発表","「J:COM MOBILE」で「迷惑電話・メッセージブロック」提供開始 トビラシステムズの迷惑情報データベースを活用 〜スマホを狙う詐欺を対策、シニア世代のユーザーも安心〜","発表日","2024-07-16","https://newsreleases.jcom.co.jp/news/20240716_11741.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","製品発表","J:COM MOBILEでAQUOS sense8を11月以降に発売生活を彩る上質さ。使えば使うほどその価値を知る。","発表日","2023-10-03","https://newsreleases.jcom.co.jp/news/20231003_8725.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","料金・サービス","J:COM MOBILEでeSIMの提供を開始 お申込みから利用開始まですべてオンラインで完結","発表日","2023-02-21","https://newsreleases.jcom.co.jp/news/20230221_6628.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","製品発表","J:COM MOBILEでBASIO activeを2月8日より発売","発表日","2023-02-08","https://newsreleases.jcom.co.jp/news/20230208_6264.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","製品発表","J:COM MOBILEから「Galaxy A23 5G」を10月下旬に発売","発表日","2022-09-08","https://newsreleases.jcom.co.jp/news/20220908_3024.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","製品発表","J:COM MOBILEでAQUOS wishを7月14日より発売","発表日","2022-07-13","https://newsreleases.jcom.co.jp/news/20220713_2978.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","製品発表","J:COM MOBILEでAQUOS sense6sを6月16日より発売","発表日","2022-06-01","https://newsreleases.jcom.co.jp/news/20220601_2956.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=1&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","割引","「J:COMモバイル セット割」7月1日(火)から提供開始 他サービスとセットで、スマホ10GB 6カ月間 月額基本料金0円 ~60歳以上かけ放題(60分/回)最大3カ月間無料キャンペーンも~","発表日","2025-06-30","https://newsreleases.jcom.co.jp/info/20250630_16942.html","詳細ページから抽出した受付期間候補 2025-07-01 ～ 2025-10-31。別施策や延長前の記載を含む可能性があります。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=3&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","割引","ー12月1日(日)提供開始ー 当社史上、最多サービスでパワーアップ「J:COM 最強ヤング割」 6カ月間、スマホ月額550円、ネット月額900円、テレビ月額1,100円から","発表日","2024-11-28","https://newsreleases.jcom.co.jp/news/20241128_13446.html","詳細ページから抽出した受付期間候補 2024-12-01 ～ 2025-05-31。別施策や延長前の記載を含む可能性があります。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=4&listNum=20&date=&word=J%3ACOM%20MOBILE"],["J:COM MOBILE","割引","ー12月1日(金)提供開始ー 26歳以下なら「J:COM 最強ヤング割」6カ月間、スマホ10GB月額550円※1、ネット月額900円","発表日","2023-11-29","https://newsreleases.jcom.co.jp/news/20231129_9298.html","告知見出しから分類。掲載元で当時の条件を確認。","https://newsreleases.jcom.co.jp/wp-admin/admin-ajax.php?action=get_select_post&category=&tag=&paged=4&listNum=20&date=&word=J%3ACOM%20MOBILE"],["日本通信SIM","料金・サービス","日本通信、10GBで5分かけ放題コミコミが1,390円の驚異 8000万人に最適なみんなのプランを発表","発表日","2023-04-21","https://www.j-com.co.jp/news/2301.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.j-com.co.jp/news/index2023.html"],["日本通信SIM","料金・サービス","日本通信、20ギガで月額1,200円の「ネットだけプラン」が新登場 ― 使わなかった月は自動的に安くなる ―","発表日","2025-04-10","https://www.j-com.co.jp/news/info_20250410.html","告知見出しから分類。掲載元で当時の条件を確認。","https://www.j-com.co.jp/news/index2025.html"],["NUROモバイル","施策","10分かけ放題オプション同時申込特典","終了日","2022-04-30","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","NEOプラン・NEOプランLiteお申し込み特典","終了日","2022-04-05","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","顧客満足度No.1受賞記念特典","終了日","2022-04-05","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","【NEOプラン限定】5分かけ放題オプション同時申込特典","終了日","2022-03-31","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","NEOプランお申し込み(新規・お乗り換え)特典","終了日","2022-03-27","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","顧客満足度No.1受賞記念特典","終了日","2022-03-14","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","NEOプランお乗り換え特典","終了日","2022-02-28","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","NEOプランXperiaご購入特典","終了日","2022-02-28","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","顧客満足度No.1受賞記念特典","終了日","2022-02-28","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","Xperiaご購入特典","終了日","2022-02-28","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/"],["HISモバイル","施策","複数回線同時申込で最大8,250円キャッシュバック","掲載期間","2022-06-30","https://web.archive.org/web/20220522203119id_/https://his-mobile.com/campaign/","2022-02-17","https://web.archive.org/web/20220522203119id_/https://his-mobile.com/campaign/"],["BIGLOBEモバイル","施策","エンタメフリー・オプション初回申込特典","開始日","2022-04-01","https://web.archive.org/web/20220528112431id_/https://join.biglobe.ne.jp/mobile/campaign/"," YouTube など対象の動画や音楽が楽しみ放題!最大6カ月無料 対象者 音声通話SIMご利用で本オプションを初めてお申し込みの方 。保存当時は終了日未定。","https://web.archive.org/web/20220528112431id_/https://join.biglobe.ne.jp/mobile/campaign/"],["OCN モバイル ONE","施策","人気のスマホ SALE","掲載期間","2022-08-19","https://web.archive.org/web/20220814001816id_/https://service.ocn.ne.jp/mobile/campaign/","2022-07-22","https://web.archive.org/web/20220814001816id_/https://service.ocn.ne.jp/mobile/campaign/"],["OCN モバイル ONE","施策","OCNで「ABEMAプレミアム」を新規お申し込みで 実質5カ月無料","掲載期間","2022-08-31","https://web.archive.org/web/20220814001816id_/https://service.ocn.ne.jp/mobile/campaign/","2022-08-01","https://web.archive.org/web/20220814001816id_/https://service.ocn.ne.jp/mobile/campaign/"],["OCN モバイル ONE","施策","訪問ポイント獲得で最大10GBプレゼント!","掲載期間","2022-09-30","https://web.archive.org/web/20220814001816id_/https://service.ocn.ne.jp/mobile/campaign/","2022-08-01","https://web.archive.org/web/20220814001816id_/https://service.ocn.ne.jp/mobile/campaign/"],["OCN モバイル ONE","施策","OCNユーザー限定!自由なワークスタイルをおトクに体験しよう 「droppin」利用料200円引きクーポンプレゼント!","掲載期間","2022-08-31","https://web.archive.org/web/20220814001816id_/https://service.ocn.ne.jp/mobile/campaign/","2022-08-01","https://web.archive.org/web/20220814001816id_/https://service.ocn.ne.jp/mobile/campaign/"],["OCN モバイル ONE","施策","人気のスマホ SALE","掲載期間","2022-09-20","https://web.archive.org/web/20220916172856id_/https://service.ocn.ne.jp/mobile/campaign/","2022-09-01","https://web.archive.org/web/20220916172856id_/https://service.ocn.ne.jp/mobile/campaign/"],["OCN モバイル ONE","施策","OCN モバイル おかげさまで10年目!Twitterキャンペーン","掲載期間","2022-09-20","https://web.archive.org/web/20220916172856id_/https://service.ocn.ne.jp/mobile/campaign/","2022-09-13","https://web.archive.org/web/20220916172856id_/https://service.ocn.ne.jp/mobile/campaign/"],["OCN モバイル ONE","施策","実質最大3カ月0円!初期費用&月額料金相当キャッシュバック","掲載期間","2022-11-30","https://web.archive.org/web/20220916172856id_/https://service.ocn.ne.jp/mobile/campaign/","2022-09-01","https://web.archive.org/web/20220916172856id_/https://service.ocn.ne.jp/mobile/campaign/"],["OCN モバイル ONE","施策","マルシェルでのお買い物で最大1GB/月プレゼント!","掲載期間","2022-11-30","https://web.archive.org/web/20220916172856id_/https://service.ocn.ne.jp/mobile/campaign/","2022-09-01","https://web.archive.org/web/20220916172856id_/https://service.ocn.ne.jp/mobile/campaign/"],["OCN モバイル ONE","施策","人気のスマホ SALE","掲載期間","2022-10-12","https://web.archive.org/web/20221006075254id_/https://service.ocn.ne.jp/mobile/campaign/","2022-09-20","https://web.archive.org/web/20221006075254id_/https://service.ocn.ne.jp/mobile/campaign/"],["OCN モバイル ONE","施策","アンケートに回答するとdポイント10ポイントプレゼント!","掲載期間","2022-11-04","https://web.archive.org/web/20221006075254id_/https://service.ocn.ne.jp/mobile/campaign/","2022-10-05","https://web.archive.org/web/20221006075254id_/https://service.ocn.ne.jp/mobile/campaign/"],["povo","施策","7日間データ使い放題キャンペーン","掲載期間","2023-02-20","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2023-01-20","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","2023冬の大感謝祭!","掲載期間","2023-02-20","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2023-01-20","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","自分時間だいじにキャンペーン~auかんたん決済でギガをもらおう~","掲載期間","2023-01-31","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2023-01-16","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","OPPO公式オンラインショップ限定 povo2.0キャンペーン!","掲載期間","2023-05-31","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-12-01","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","Data to Ponta 〜あまったデータをPontaポイントへ〜","掲載期間","2023-01-10","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-11-22","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","ギガが当たる!povoみくじ~年末最後の運だめし~","掲載期間","2022-12-31","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-12-23","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","通話トッピング買ったらギガ当たるキャンペーン","掲載期間","2022-12-15","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-12-01","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","1GB30日フリートライアルキャンペーン","掲載期間","2022-11-13","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-10-24","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","7日間データ使い放題キャンペーン","掲載期間","2022-10-16","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-09-13","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","DAZNトッピングで角田裕毅選手を応援WEEK!","掲載期間","2022-10-11","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-10-03","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","FIND povo","掲載期間","2022-09-30","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-06-22","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","ギガおとな買いキャンペーン","掲載期間","2022-06-30","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-05-20","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","povo2.0 フェス~2022 Spring~","掲載期間","2022-05-31","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-01-25","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","au PAY カード新規入会キャンペーン","掲載期間","2022-03-31","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-03-01","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","povo2.0 お試しキャンペーン","掲載期間","2022-03-31","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-01-21","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","DAZNトッピング キャッシュバックキャンペーン","掲載期間","2022-03-28","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-03-22","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","povoロト","掲載期間","2022-02-28","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-02-15","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","povo2.0 お年玉キャンペーン 2022","掲載期間","2022-01-11","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2022-01-01","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["povo","施策","povo2.0 大感謝祭!","掲載期間","2021-12-31","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/","2021-12-16","https://web.archive.org/web/20230127012446id_/https://povo.jp/campaign/"],["OCN モバイル ONE","施策","人気のスマホ SALE","掲載期間","2023-02-06","https://web.archive.org/web/20230131040836id_/https://service.ocn.ne.jp/mobile/campaign/","2023-01-13","https://web.archive.org/web/20230131040836id_/https://service.ocn.ne.jp/mobile/campaign/"],["OCN モバイル ONE","施策","OCNで「ABEMAプレミアム」を新規お申し込みで 実質6カ月無料キャンペーン","掲載期間","2023-01-31","https://web.archive.org/web/20230131040836id_/https://service.ocn.ne.jp/mobile/campaign/","2022-12-27","https://web.archive.org/web/20230131040836id_/https://service.ocn.ne.jp/mobile/campaign/"],["OCN モバイル ONE","施策","最大5,495円キャッシュバックキャンペーン","掲載期間","2023-02-28","https://web.archive.org/web/20230131040836id_/https://service.ocn.ne.jp/mobile/campaign/","2022-12-15","https://web.archive.org/web/20230131040836id_/https://service.ocn.ne.jp/mobile/campaign/"],["OCN モバイル ONE","施策","「メールウイルスチェックサービス」「迷惑メールブロックサービス」最大3カ月無料キャンペーン","掲載期間","2023-04-30","https://web.archive.org/web/20230131040836id_/https://service.ocn.ne.jp/mobile/campaign/","2022-12-07","https://web.archive.org/web/20230131040836id_/https://service.ocn.ne.jp/mobile/campaign/"],["NUROモバイル","施策","NEOプランお申し込み特典","終了日","2023-01-31","https://web.archive.org/web/20230223214415id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20230223214415id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","NEOプランお申し込み特典","終了日","2022-12-20","https://web.archive.org/web/20230223214415id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20230223214415id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","バリュープラスお乗り換え特典","終了日","2022-12-20","https://web.archive.org/web/20230223214415id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20230223214415id_/https://mobile.nuro.jp/campaign/"],["OCN モバイル ONE","割引","OCN 光 モバイルセット 7カ月割引キャンペーン(専用窓口、光新規、開通月までにOCN光モバイル割を新規申込)","掲載期間","2023-03-31","https://web.archive.org/web/20230304030406id_/https://service.ocn.ne.jp/hikari/hikari-mobile/","2022-12-21","https://web.archive.org/web/20230304030406id_/https://service.ocn.ne.jp/hikari/hikari-mobile/"],["povo","施策","新規加入でデータボーナス100GB(3日間)&抽選でDMMポイント500ptをプレゼント!","掲載期間","2024-09-06","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-08-09","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス100GB(3日間)&抽選でローソンお買物券600円分(300円 2枚)が当たる!","掲載期間","2024-08-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-08-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","ペイディを利用して対象トッピングを購入すると購入金額の20%キャッシュバック!","掲載期間","2024-10-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-07-15","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データボーナス100GB(3日間)プレゼント!","掲載期間","2024-08-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-07-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス5GB(3日間)&抽選で山小屋Wi-Fiチケットが必ずあたる!","掲載期間","2024-07-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-07-12","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","対象のトッピング購入でAmazonプライム3ヶ月分がついてくる!","掲載期間","2024-07-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-07-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス100GB(3日間)&抽選でローソンお買物券500円をプレゼント!","掲載期間","2024-07-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-06-28","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ使い放題1つ買うと、1つもらえる!キャンペーン","掲載期間","2024-06-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-06-28","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","クレカで#ギガ活 powered by Nudge 特典増量キャンペーン","掲載期間","2024-06-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-06-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","留守番電話サービス スタートキャンペーン","掲載期間","2024-06-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-05-20","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","車のご利用にもピッタリなモバイルルーター(+F FS050W / +F FS040W)ご購入キャンペーン","掲載期間","2024-06-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-04-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","Googleストアでおトクに購入できるコードプレゼントキャンペーン!","掲載期間","2024-06-06","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-05-23","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ増量キャンペーン","掲載期間","2024-05-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-05-24","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス100GB(3日間)&抽選でローソンお買物券600円分(300円 2枚)をプレゼント!","掲載期間","2024-05-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-05-10","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス5GB(3日間)&抽選でCoke ON® ドリンクチケットプレゼント!","掲載期間","2024-05-06","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-04-05","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","29歳以下の方が対象のトッピング購入でCoke ON®ドリンクチケットプレゼント!","掲載期間","2024-05-06","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-04-05","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ増量キャンペーン","掲載期間","2024-04-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-04-23","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス100GB(3日間)&抽選でローソン マチカフェ アイスカフェラテ(M)デジタルクーポンプレゼント!","掲載期間","2024-04-15","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-04-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データボーナス1TB(3日間)プレゼント!","掲載期間","2024-04-15","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-02-22","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ増量キャンペーン","掲載期間","2024-03-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-03-22","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","ライバースタートアッププログラム第3弾 supported by povo","掲載期間","2024-03-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-03-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","povoデザイン ナッジクレジットカード発行料実質無料キャンペーン","掲載期間","2024-03-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-03-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","対象のトッピング購入でAmazonプライム3ヶ月分がついてくる!","掲載期間","2024-03-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-02-09","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","車載用Wi-Fiルーター(AN-S092/AN-S092P)ご購入キャンペーン","掲載期間","2024-03-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-12-27","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス100GB(3日間)&抽選でからあげクン デジタルクーポンプレゼント!","掲載期間","2024-03-14","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-03-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ使い放題トッピング1つ買うと、1つもらえる!キャンペーン","掲載期間","2024-03-03","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-03-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス100GB(3日間)&抽選でローソン プレミアムロールケーキデジタルクーポンプレゼント!","掲載期間","2024-02-29","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-02-22","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","トッピングを買うと当たる!povoジャンボ","掲載期間","2024-02-29","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-02-22","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ増量キャンペーン","掲載期間","2024-02-29","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-02-22","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス100GB(3日間)&抽選でデジタルKFC CARD 1,000円をプレゼント!","掲載期間","2024-02-29","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-02-19","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","ライバースタートアッププログラム第2弾 supported by povo","掲載期間","2024-02-29","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-02-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ使い放題トッピング1つ買うと、1つもらえる!キャンペーン","掲載期間","2024-02-18","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-02-16","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス100GB(3日間)&抽選でAmazonギフトカード 1,000円分プレゼント!","掲載期間","2024-02-16","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-02-09","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ使い放題トッピング1つ買うと、1つもらえる!キャンペーン","掲載期間","2024-02-04","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-02-02","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス100GB(3日間)&抽選でスシローお食事券プレゼント!","掲載期間","2024-01-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-01-24","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","「+α(プラスアルファ)トッピング」データにスシローお食事券がついてくる!","掲載期間","2024-01-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-01-24","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ増量キャンペーン","掲載期間","2024-01-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-01-24","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス100GB(3日間)&抽選でローソン マチカフェ カフェラテM デジタルクーポンプレゼント!","掲載期間","2024-01-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-01-19","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","「+α(プラスアルファ)トッピング」データにローソン マチカフェ カフェラテM(ホット)がついてくる!","掲載期間","2024-01-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-01-19","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入で100GB(3日間)プレゼント!","掲載期間","2024-01-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-01-11","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","ライバースタートアッププログラム supported by povo","掲載期間","2024-01-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-11-21","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","Google Play Points がギガに変わる!","掲載期間","2024-01-21","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-08-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入で3日間データ使い放題プレゼント!","掲載期間","2024-01-19","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-12-21","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","「+α(プラスアルファ)トッピング」データに Coke ON®ドリンクチケットがついてくる!","掲載期間","2024-01-15","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-12-15","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ使い放題トッピング1つ買うと、1つもらえる!キャンペーン","掲載期間","2024-01-14","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2024-01-12","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ増量キャンペーン","掲載期間","2023-12-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-12-21","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","トッピングを買うと当たる!2023 povoジャンボ","掲載期間","2023-12-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-12-21","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","povo2.0 お試しトッピング実質無料キャンペーン!","掲載期間","2023-12-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-12-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス100GB(3日間)&抽選でCoke ON® ドリンクチケットプレゼント!","掲載期間","2023-12-25","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-12-15","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","「+α(プラスアルファ)トッピング」データにからあげクン がついてくる!","掲載期間","2023-12-25","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-12-08","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","世界に飛び出そう!海外データ 1つ買うと、1つもらえる!キャンペーン","掲載期間","2023-12-25","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-12-08","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入でデータボーナス100GB(3日間)&抽選でからあげクン デジタルクーポンプレゼント!","掲載期間","2023-12-15","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-12-08","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","プリペイドコード特典付きの「【特典対象】データ使い放題(24時間)3回分」を販売!","掲載期間","2023-12-14","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-12-08","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","おともだち紹介で、通常特典に加え、抽選でギガが必ず当たる!","掲載期間","2023-12-04","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-11-22","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","povo×Pococha コラボキャンペーン","掲載期間","2023-12-04","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-11-14","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ使い放題トッピング1つ買うと、1つもらえる!キャンペーン","掲載期間","2023-12-03","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-12-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","「+α(プラスアルファ)トッピング」データにデータにローソン マチカフェ コーヒーがついてくる!","掲載期間","2023-11-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-11-24","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","他社からお乗り換えで au PAY 残高還元キャンペーン!","掲載期間","2023-11-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-11-22","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","povo2.0を始めてみようキャンペーン!","掲載期間","2023-11-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-11-16","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データトッピング購入で3,100名様にサーティワン アイスクリーム レギュラーシングルギフト券が当たる!","掲載期間","2023-11-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-11-16","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規ご加入でエントリーセット実質無料キャンペーン!","掲載期間","2023-11-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-11-10","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","「+α(プラスアルファ)トッピング」データにピッコマWEBで使えるポイントがついてくる!","掲載期間","2023-11-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-11-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","「+α(プラスアルファ)トッピング」データにミスタードーナツ ギフトチケット300円分がついてくる!","掲載期間","2023-11-16","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-11-10","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","プロモコード特典付きの「【特典対象】データ使い放題(24時間)3回分」を販売!","掲載期間","2023-11-16","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-11-10","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ使い放題トッピング1つ買うと、1つもらえる!キャンペーン","掲載期間","2023-10-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-10-27","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","新規加入で222GB(3日間)プレゼント!","掲載期間","2023-10-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-10-25","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","ハロウィン・データ増量祭!","掲載期間","2023-10-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-10-24","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","【+α(プラスアルファ)トッピング】データにタクシーチケットがついてくる!","掲載期間","2023-10-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-10-20","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データボーナス222GB(3日間)プレゼントキャンペーン","掲載期間","2023-10-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-09-29","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","他社からお乗り換えで au PAY 残高還元キャンペーン!","掲載期間","2023-10-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-09-14","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","スマホギガトレード100GBプレゼントキャンペーン!","掲載期間","2023-10-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-09-14","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","JALのマイルがpovoのギガと交換可能に!!","掲載期間","2023-10-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-08-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","【Pairs 男性向け・女性向け】データ追加1GB(30日間)+特典","掲載期間","2023-10-27","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-10-13","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","プロ野球をpovo2.0のDAZNトッピングで楽しもう!キャンペーン","掲載期間","2023-10-23","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-10-18","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","プロモコード特典付きの「【特典対象】データ使い放題(24時間)3回分」を販売!","掲載期間","2023-10-19","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-10-13","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","povo #ギガ活かるた","掲載期間","2023-10-19","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-10-06","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","2023秋のデータ増量祭!","掲載期間","2023-09-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-09-22","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","eSIMでの新規加入で、データ使い放題ボーナス(7日間)プレゼントキャンペーン!","掲載期間","2023-09-28","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-09-14","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","【Pairs 男性向け・女性向け】データ追加1GB(30日間)+特典","掲載期間","2023-09-28","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-09-15","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","「+α(プラスアルファ)トッピング」データに からあげクン がついてくる!","掲載期間","2023-09-25","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-09-22","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","プロモコード特典付きの「【特典対象】データ使い放題(24時間)3回分」を販売!","掲載期間","2024-09-14","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-09-08","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","「+α(プラスアルファ)トッピング」データにアイスクリームがついてくる!","掲載期間","2023-09-07","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-08-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ使い放題トッピング1つ買うと、1つもらえる!キャンペーン","掲載期間","2023-09-03","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-09-01","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","2023残暑お見舞いデータ増量祭!","掲載期間","2023-08-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-08-23","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","夏の7日間データ使い放題キャンペーン","掲載期間","2023-08-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-06-23","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","真夏のおともだち紹介キャンペーン","掲載期間","2023-08-20","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-07-28","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","povo2.0を新しく始めてPontaポイントもらおうキャンペーン!","掲載期間","2023-08-14","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-07-14","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ使い放題、1つ買うと、1つもらえる!キャンペーン","掲載期間","2023-08-13","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-08-10","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ増量祭!","掲載期間","2023-08-07","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-07-25","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ1GB(7日間)トッピング 1つ買うと、1つもらえる!キャンペーン","掲載期間","2023-08-06","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-08-04","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ1GB(7日間)トッピング 1つ買うと、1つもらえる!キャンペーン","掲載期間","2023-07-17","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-07-14","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","プロモコード特典付きの「【特典対象】データ使い放題(24時間)」を販売!","掲載期間","2023-07-13","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-07-07","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","夏のおともだち紹介キャンペーン","掲載期間","2023-07-13","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-06-23","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","2023夏の大感謝祭!","掲載期間","2023-07-10","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-06-23","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","1GB(7日間)トッピング1つ買うと、1つもらえる!キャンペーン","掲載期間","2023-07-02","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-06-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","1GB(30日間)を買うとギガが当たる!povoジャンボ","掲載期間","2023-06-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-06-23","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","Google Play Points がギガに変わる!","掲載期間","2023-06-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-03-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","データ使い放題トッピング1つ買うと、1つもらえる!キャンペーン","掲載期間","2023-06-25","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-06-23","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","梅雨のデータ利用応援キャンペーン","掲載期間","2023-06-22","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-06-05","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","ギガが当たる!povoジャンボ","掲載期間","2023-05-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-05-19","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","えらべるPay 1,000円分プレゼントキャンペーン","掲載期間","2023-05-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-05-19","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","2023春の大感謝祭!","掲載期間","2023-05-09","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-04-12","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","おともだち紹介で「うまい棒 111本」プレゼントキャンペーン!","掲載期間","2023-04-30","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-04-10","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","DAZN トッピングを買ってギガゲット!キャンペーン","掲載期間","2023-04-02","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-02-15","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","今なら60GBまたは150GB購入で、データ容量5GBとAmazonプライム3ヶ月分をお届け!","掲載期間","2023-03-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-03-02","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","povo2.0 x auスマートパスプレミアム入会キャンペーン","掲載期間","2023-03-31","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-02-06","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["povo","施策","povo謎 ~試験篇~","掲載期間","2023-03-15","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/","2023-02-22","https://web.archive.org/web/20240824145704id_/https://povo.jp/campaign/"],["BIGLOBEモバイル","施策","エンタメフリー・オプション初回申込特典","開始日","2023-10-02","https://web.archive.org/web/20240830110957id_/https://join.biglobe.ne.jp/mobile/campaign/"," YouTube など対象の動画や音楽が楽しみ放題!最大2カ月無料 対象者 音声通話SIMご利用で本オプションを初めてお申し込みの方 。保存当時は終了日未定。","https://web.archive.org/web/20240830110957id_/https://join.biglobe.ne.jp/mobile/campaign/"],["NUROモバイル","施策","バリュープラスお申し込み特典","終了日","2024-06-30","https://web.archive.org/web/20240927043436id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20240927043436id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","かけ放題ジャストお申し込み特典","終了日","2024-06-30","https://web.archive.org/web/20240927043436id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20240927043436id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","NUROモバイルお申し込み特典","終了日","2026-09-30","https://web.archive.org/web/20261018082927id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20261018082927id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","So-net 光&NUROモバイル セット割","終了日","2026-09-13","https://web.archive.org/web/20261018082927id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20261018082927id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","NUROモバイルお申し込み特典","終了日","2026-07-15","https://web.archive.org/web/20261018082927id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20261018082927id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","Amazonギフトカード プレゼントキャンペーン","終了日","2025-09-30","https://web.archive.org/web/20261018082927id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20261018082927id_/https://mobile.nuro.jp/campaign/"],["NUROモバイル","施策","NURO 光・NUROモバイルセット割引特典","終了日","2025-08-31","https://web.archive.org/web/20261018082927id_/https://mobile.nuro.jp/campaign/","終了日。契約条件と金額は保存表で照合。","https://web.archive.org/web/20261018082927id_/https://mobile.nuro.jp/campaign/"],["だれでもモバイル","料金・サービス","かけ放題付きSIM 3GB","保存日（UTC）","2023-02-02","https://web.archive.org/web/20230202021747id_/https://daredemomobile.com/","月額5,500円（税込）。口座振替・別途オプション。","https://web.archive.org/web/20230202021747id_/https://daredemomobile.com/"],["だれでもモバイル","料金・サービス","かけ放題付きSIM 5GB","保存日（UTC）","2023-02-02","https://web.archive.org/web/20230202021747id_/https://daredemomobile.com/","月額6,160円（税込）。口座振替・別途オプション。","https://web.archive.org/web/20230202021747id_/https://daredemomobile.com/"],["だれでもモバイル","料金・サービス","かけ放題付きSIM 10GB","保存日（UTC）","2023-02-02","https://web.archive.org/web/20230202021747id_/https://daredemomobile.com/","月額7,810円（税込）。口座振替・別途オプション。","https://web.archive.org/web/20230202021747id_/https://daredemomobile.com/"],["だれでもモバイル","料金・サービス","かけ放題付きSIM 20GB","保存日（UTC）","2023-02-02","https://web.archive.org/web/20230202021747id_/https://daredemomobile.com/","月額11,110円（税込）。口座振替・別途オプション。","https://web.archive.org/web/20230202021747id_/https://daredemomobile.com/"],["日本通信SIM","料金・サービス","日本通信SIM 6GB（当時の容量）","保存日（UTC）","2022-06-03","https://web.archive.org/web/20220603005148id_/https://www.nihontsushin.com/","月額1,390円。月70分無料。追加1GBは275円。","https://web.archive.org/web/20220603005148id_/https://www.nihontsushin.com/"],["日本通信SIM","料金・サービス","日本通信SIM 20GB（当時の容量）","保存日（UTC）","2022-06-03","https://web.archive.org/web/20220603005148id_/https://www.nihontsushin.com/","月額2,178円。月70分無料。追加1GBは275円。","https://web.archive.org/web/20220603005148id_/https://www.nihontsushin.com/"],["日本通信SIM","料金・サービス","日本通信SIM 10GB（当時の容量）","保存日（UTC）","2024-09-02","https://web.archive.org/web/20240902060207id_/https://www.nihontsushin.com/","月額1,390円。月70分または1回5分の国内通話無料。追加1GBは220円。","https://web.archive.org/web/20240902060207id_/https://www.nihontsushin.com/"],["日本通信SIM","料金・サービス","日本通信SIM 30GB（当時の容量）","保存日（UTC）","2024-09-02","https://web.archive.org/web/20240902060207id_/https://www.nihontsushin.com/","月額2,178円。月70分または1回5分の国内通話無料。追加1GBは220円。","https://web.archive.org/web/20240902060207id_/https://www.nihontsushin.com/"],["日本通信SIM","料金・サービス","1GB シンプルプラン","保存日（UTC）","2022-06-03","https://web.archive.org/web/20220603005148id_/https://www.nihontsushin.com/","月額290円。70分無料通話を追加した月額990円、かけ放題を選んだ場合は月額1,890円。併用の記載なし。","https://web.archive.org/web/20220603005148id_/https://www.nihontsushin.com/"],["スターモバイル","割引","D1・D2からのコース変更手数料免除","保存日（UTC）","2025-06-13","https://web.archive.org/web/20250613045056id_/https://www.starservice.jp/campaign/user/","開通反映済みで電話番号を維持して変更する場合、通常1,100円を一度限り免除。DM・DSへの直接変更不可。","https://web.archive.org/web/20250613045056id_/https://www.starservice.jp/campaign/user/"],["ペンギンモバイル","割引","2名招待で基本料永年無料","告知日","2025-01-31","https://jlba.club/penguin-mobile/archives/29075","SIMは2025年2月17日13時まで。世界WiFiは2月14日17時まで。","https://jlba.club/penguin-mobile/archives/29075"],["ペンギンモバイル","割引","2名招待で基本料6年間無料","告知日","2025-01-31","https://jlba.club/penguin-mobile/archives/29075","2025年2月20日13時から受付再開。永年無料と受付期間が異なります。","https://jlba.club/penguin-mobile/archives/29075"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16e(128GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引き 5G WELCOME割 5,500円。限定dポイント 34,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 15 Plus(128GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引き 5G WELCOME割 33,000円。限定dポイント 8,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 15(128GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引き 5G WELCOME割 41,602円。限定dポイント 2,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 14 Pro Max(128GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引き 5G WELCOME割 22,000円。限定dポイント 20,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ AQUOS wish4 SH-52E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引き 5G WELCOME割 16,500円。限定dポイント 4,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy Z Flip6 SC-54E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引き 5G WELCOME割 18,700円。限定dポイント 2,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Google Pixel 8a","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引き 5G WELCOME割 36,773円。限定dポイント 2,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Google Pixel 9a 128GB","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引き 5G WELCOME割 11,000円。限定dポイント 25,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ arrows ケータイ ベーシック F-41C","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引き 端末購入割引 16,500円。限定dポイント 1,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ DuraForce EX KY-51D","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引き 5G WELCOME割 11,000円。限定dポイント 17,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ DIGNO(R)ケータイ KY-42C","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引き 端末購入割引 8,800円。限定dポイント 9,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16e(256GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16e(512GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16 Pro(128GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16 Pro(256GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16 Pro(512GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16 Pro(1TB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16 Pro Max(256GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16 Pro Max(512GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16 Pro Max(1TB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16 Plus(128GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 28,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16 Plus(256GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 25,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16 Plus(512GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 20,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16(256GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 16(512GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 15 Pro(256GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 15 Pro(512GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 15 Pro(1TB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 15 Pro Max(512GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 15 Pro Max(1TB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 15 Plus(256GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 37,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 14 Pro Max(256GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 14 Pro Max(512GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 14 Pro Max(1TB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 14(128GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 14(256GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 14(512GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 14 Plus(128GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 37,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 14 Plus(256GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 36,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 14 Plus(512GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 36,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 13 mini(128GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone 13 mini(512GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone SE(第3世代)(64GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 21,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ iPhone SE(第3世代)(128GB)","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 37,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ AQUOS R9 SH-51E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 35,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ AQUOS R9 pro SH-54E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 30,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ AQUOS sense9 SH-53E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 30,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ AQUOS sense8 SH-54D","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 20,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ arrows We2 F-52E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 19,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ arrows We2 Plus F-51E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 28,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ arrows N F-51C","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy A55 5G SC-53E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 32,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy S25 256GB SC-51F","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 23,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy S25 512GB SC-51F","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 25,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy S25 Ultra 256GB SC-52F","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 33,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy S25 Ultra 512GB SC-52F","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 39,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy S25 Ultra 1TB SC-52F","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy S24 Ultra 256GB SC-52E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 28,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy S24 Ultra 512GB SC-52E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy S24 Ultra 1TB SC-52E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy A25 5G SC-53F","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 19,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy S24 SC-51E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 25,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy Z Fold6 256GB SC-55E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy Z Fold6 512GB SC-55E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy Z Fold5 256GB SC-55D","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy Z Fold5 512GB SC-55D","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy Z Flip5 SC-54D","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Galaxy S23 Ultra 512GB SC-52D","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Google Pixel 9a 256GB","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 39,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Google Pixel 9 128GB","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 27,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Google Pixel 9 Pro 128GB","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Google Pixel 9 Pro 512GB","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Google Pixel 9 Pro Fold 256GB","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Google Pixel 8 Pro 512GB","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ motorola razr 50d M-51E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 30,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Xperia 1 VII SO-51F","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 31,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Xperia 1 VI SO-51E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 40,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ Xperia 10 VI SO-52E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 28,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ らくらくスマートフォン F-53E","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 23,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ らくらくスマートフォン F-52B","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 37,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ らくらくホン F-01M","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 20,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ DIGNO(R)ケータイ カメラレス KY-43C","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 17,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ DIGNO(R)ケータイ ベーシック KY-41B","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 16,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"],["OCN モバイル ONE","施策","ドコモ ポイ活 MAX移行特典 ／ キッズケータイ KY-41C","保存日（UTC）","2025-06-11","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/","機種値引きの記載なし。限定dポイント 19,000pt。ドコモオンラインショップでMNPと同時購入、所定の審査完了が必要。2025年6月5日開始、機種により異なる。進呈時に会員資格が必要。","https://web.archive.org/web/20250611185043id_/https://service.ocn.ne.jp/mobile/campaign/ocnmobileone-poikatsumax/"]];
index12.push(...history13);
// ADD13
const plans13=[
  {
    "c": "スターモバイル",
    "n": "D1コース",
    "start": null,
    "end": "",
    "refs": [
      "https://www.starservice.jp/service/mvno/d/"
    ],
    "versions": [
      [
        null,
        [
          [
            120,
            5346
          ]
        ]
      ]
    ],
    "note": "公式資料の掲載額は月5,346円（税込）。1日4GB制限。10分かけ放題935円、24時間かけ放題1,870円。 月のGBは目安。",
    "call": "22円／30秒",
    "speed": "",
    "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。",
    "historic13": true
  },
  {
    "c": "スターモバイル",
    "n": "D2コース",
    "start": null,
    "end": "",
    "refs": [
      "https://www.starservice.jp/service/mvno/d/"
    ],
    "versions": [
      [
        null,
        [
          [
            45,
            5346
          ]
        ]
      ]
    ],
    "note": "公式資料の掲載額は月5,346円（税込）。1日1.5GB制限。 月のGBは目安。",
    "call": "24時間かけ放題付き",
    "speed": "",
    "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。",
    "historic13": true
  },
  {
    "c": "スターモバイル",
    "n": "DXコース",
    "start": null,
    "end": "",
    "refs": [
      "https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108"
    ],
    "versions": [
      [
        null,
        [
          [
            120,
            5720
          ]
        ]
      ]
    ],
    "note": "公式資料の掲載額は月5,720円（税込）。1日4GB。D1から移行可能。 月のGBは目安。 夜間カウントフリーなし。",
    "call": "かけ放題は別契約",
    "speed": "",
    "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。",
    "historic13": true
  },
  {
    "c": "スターモバイル",
    "n": "DLコース",
    "start": null,
    "end": "",
    "refs": [
      "https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108"
    ],
    "versions": [
      [
        null,
        [
          [
            60,
            5720
          ]
        ]
      ]
    ],
    "note": "公式資料の掲載額は月5,720円（税込）。1日2GB。 月のGBは目安。 夜間カウントフリーなし。",
    "call": "24時間かけ放題付き",
    "speed": "",
    "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。",
    "historic13": true
  },
  {
    "c": "スターモバイル",
    "n": "DMコース",
    "start": null,
    "end": "",
    "refs": [
      "https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108"
    ],
    "versions": [
      [
        null,
        [
          [
            30,
            3520
          ]
        ]
      ]
    ],
    "note": "公式資料の掲載額は月3,520円（税込）。1日1GB。DX・DL・DSからのみ変更可。正規代理店契約不可。 月のGBは目安。 夜間カウントフリーなし。",
    "call": "5分かけ放題付き、超過22円／30秒",
    "speed": "",
    "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。",
    "historic13": true
  },
  {
    "c": "スターモバイル",
    "n": "DSコース",
    "start": null,
    "end": "",
    "refs": [
      "https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108"
    ],
    "versions": [
      [
        null,
        [
          [
            3,
            1078
          ]
        ]
      ]
    ],
    "note": "公式資料の掲載額は月1,078円（税込）。月3GB。DX・DL・DMからのみ変更可。正規代理店契約不可。 夜間カウントフリーなし。",
    "call": "かけ放題は別契約",
    "speed": "",
    "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。",
    "historic13": true
  },
  {
    "c": "だれでもモバイル",
    "n": "電話10分かけ放題プラン 1GB",
    "start": null,
    "end": "",
    "refs": [
      "https://daredemomobile.com/common/disclosure_statement_202211.html"
    ],
    "versions": [
      [
        null,
        [
          [
            1,
            1990
          ]
        ]
      ]
    ],
    "note": "公式資料の掲載額は月1,990円（税込）。2022年11月以降向け説明書（2026年10月28日版）の掲載額。受付開始日および当時の価格は未確定。",
    "call": "対象国内通話10分まで込み",
    "speed": "最大200kbps",
    "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。",
    "historic13": true
  },
  {
    "c": "だれでもモバイル",
    "n": "電話10分かけ放題プラン 3GB",
    "start": null,
    "end": "",
    "refs": [
      "https://daredemomobile.com/common/disclosure_statement_202211.html"
    ],
    "versions": [
      [
        null,
        [
          [
            3,
            3700
          ]
        ]
      ]
    ],
    "note": "公式資料の掲載額は月3,700円（税込）。2022年11月以降向け説明書（2026年10月28日版）の掲載額。受付開始日および当時の価格は未確定。",
    "call": "対象国内通話10分まで込み",
    "speed": "最大200kbps",
    "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。",
    "historic13": true
  },
  {
    "c": "だれでもモバイル",
    "n": "電話10分かけ放題プラン 5GB",
    "start": null,
    "end": "",
    "refs": [
      "https://daredemomobile.com/common/disclosure_statement_202211.html"
    ],
    "versions": [
      [
        null,
        [
          [
            5,
            4500
          ]
        ]
      ]
    ],
    "note": "公式資料の掲載額は月4,500円（税込）。2022年11月以降向け説明書（2026年10月28日版）の掲載額。受付開始日および当時の価格は未確定。",
    "call": "対象国内通話10分まで込み",
    "speed": "最大200kbps",
    "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。",
    "historic13": true
  },
  {
    "c": "だれでもモバイル",
    "n": "電話10分かけ放題プラン 10GB",
    "start": null,
    "end": "",
    "refs": [
      "https://daredemomobile.com/common/disclosure_statement_202211.html"
    ],
    "versions": [
      [
        null,
        [
          [
            10,
            6100
          ]
        ]
      ]
    ],
    "note": "公式資料の掲載額は月6,100円（税込）。2022年11月以降向け説明書（2026年10月28日版）の掲載額。受付開始日および当時の価格は未確定。",
    "call": "対象国内通話10分まで込み",
    "speed": "最大200kbps",
    "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。",
    "historic13": true
  },
  {
    "c": "だれでもモバイル",
    "n": "電話10分かけ放題プラン 20GB",
    "start": null,
    "end": "",
    "refs": [
      "https://daredemomobile.com/common/disclosure_statement_202211.html"
    ],
    "versions": [
      [
        null,
        [
          [
            20,
            8700
          ]
        ]
      ]
    ],
    "note": "公式資料の掲載額は月8,700円（税込）。2022年11月以降向け説明書（2026年10月28日版）の掲載額。受付開始日および当時の価格は未確定。",
    "call": "対象国内通話10分まで込み",
    "speed": "最大200kbps",
    "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。",
    "historic13": true
  },
  {
    "c": "HISモバイル",
    "n": "自由自在スーパープラン 20GB",
    "start": "2023-07-06",
    "end": "",
    "refs": [
      "https://his-mobile.com/news20230706.html"
    ],
    "versions": [
      [
        "2023-07-06",
        [
          [
            20,
            2190
          ]
        ]
      ]
    ],
    "note": "公式資料の掲載額は月2,190円（税込）。初日15時開始。5G対応。追加200円／GB、上限100GB。",
    "call": "国内5分まで込み、対象通話超過9円／30秒",
    "speed": "",
    "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。",
    "historic13": true
  },
  {
    "c": "HISモバイル",
    "n": "自由自在スーパープラン 50GB",
    "start": "2023-07-06",
    "end": "",
    "refs": [
      "https://his-mobile.com/news20230706.html"
    ],
    "versions": [
      [
        "2023-07-06",
        [
          [
            50,
            5990
          ]
        ]
      ]
    ],
    "note": "公式資料の掲載額は月5,990円（税込）。初日15時開始。5G対応。追加200円／GB、上限100GB。",
    "call": "国内5分まで込み、対象通話超過9円／30秒",
    "speed": "",
    "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。",
    "historic13": true
  }
];
plans.push(...plans13);
index12.push(...[
  [
    "スターモバイル",
    "料金・サービス",
    "D1・D2 ナイトカウントフリー",
    "告知日",
    "2022-09-27",
    "https://www.starservice.jp/news/2022/09/646/",
    "2022年11月から午前0～8時はデータ消費対象外。月額変更なし。切替日はMNP等で異なる。",
    "https://www.starservice.jp/news/2022/09/646/"
  ],
  [
    "スターモバイル",
    "料金・サービス",
    "重要事項説明書改定",
    "改定日",
    "2023-10-01",
    "https://www.starservice.jp/news/2023/09/723/",
    "規定の追加・修正を告知。料金の変更有無は未確認。",
    "https://www.starservice.jp/news/2023/09/723/"
  ],
  [
    "スターモバイル",
    "料金・サービス",
    "DX・DL・DM・DSの5G利用開始と全コースのJAPANローミング",
    "改定日",
    "2026-04-01",
    "https://www.starservice.jp/news/2026/03/1178/",
    "利用規約の改定。国際通信や本人確認の変更もあり。",
    "https://www.starservice.jp/news/2026/03/1178/"
  ],
  [
    "だれでもモバイル",
    "料金・サービス",
    "重要事項説明書（2022年11月以前の契約）",
    "契約区分",
    "2022-11",
    "https://daredemomobile.com/common/disclosure_statement.html",
    "3・5・10・20GB。事務手数料5,500円と選択プランの保証金など。「以前」と「以降」が重なる11月の適用版は要照会。",
    "https://daredemomobile.com/common/disclosure_statement.html"
  ],
  [
    "だれでもモバイル",
    "料金・サービス",
    "重要事項説明書（2022年11月以降の契約）",
    "契約区分",
    "2022-11",
    "https://daredemomobile.com/common/disclosure_statement_202211.html",
    "電話10分かけ放題と通常のかけ放題は別料金表。「以前」と「以降」が重なる11月の適用版は要照会。",
    "https://daredemomobile.com/common/disclosure_statement_202211.html"
  ],
  [
    "HISモバイル",
    "料金・サービス",
    "自由自在スーパープラン 20GB・50GB",
    "提供開始",
    "2023-07-06",
    "https://his-mobile.com/news20230706.html",
    "15時提供開始。税込2,190円・5,990円。国内通話5分付き。",
    "https://his-mobile.com/news20230706.html"
  ],
  [
    "mineo",
    "割引",
    "マイそく スタンダード・プレミアムのデュアルタイプ 基本料最大330円引き（利用開始翌月から6か月）",
    "掲載期間",
    "2022-08-31",
    "https://support.mineo.jp/news/1268/",
    "2022-06-03",
    "https://support.mineo.jp/news/1268/"
  ],
  [
    "mineo",
    "割引",
    "10分かけ放題 月最大440円引き（利用開始月から6か月）",
    "掲載期間",
    "2022-08-31",
    "https://support.mineo.jp/news/1268/",
    "2022-06-03",
    "https://support.mineo.jp/news/1268/"
  ],
  [
    "mineo",
    "料金・サービス",
    "マイそく ライト発表",
    "告知日",
    "2022-05-31",
    "https://support.mineo.jp/news/1268/",
    "月額660円、平日昼間以外最大300kbps。8月下旬提供予定と発表。",
    "https://support.mineo.jp/news/1268/"
  ],
  [
    "IIJmio",
    "料金・サービス",
    "ギガプラン値下げ（eSIM除外）",
    "改定日",
    "2022-04-01",
    "https://www.iijmio.jp/info/iij/1648520754.html",
    "既存契約にも適用。データ増量や通話定額の特典は別条件。",
    "https://www.iijmio.jp/info/iij/1648520754.html"
  ]
]);
// JP13
const morePlans13=[
  {
    "c": "日本通信SIM",
    "n": "合理的20GBプラン",
    "refs": [
      "https://www.nihontsushin.com/info/info_20gbplanUpgrade_202311.html",
      "https://web.archive.org/web/20220603005148id_/https://www.nihontsushin.com/"
    ],
    "versions": [
      [
        null,
        [
          [
            20,
            2178
          ]
        ]
      ]
    ],
    "start": null,
    "end": "",
    "note": "月2,178円。2023年11月27日に30GBへ自動移行。継続の月額は同額。",
    "alert": "適用日・利用量を確認してください。参考額で試算します。",
    "historic13": true,
    "legacy13": true,
    "keep": false
  },
  {
    "c": "日本通信SIM",
    "n": "合理的かけほプラン",
    "refs": [
      "https://www.nihontsushin.com/info/info_202511_terminateKakeho.html",
      "https://web.archive.org/web/20220603005148id_/https://www.nihontsushin.com/"
    ],
    "versions": [
      [
        null,
        [
          [
            3,
            2728
          ]
        ]
      ]
    ],
    "start": null,
    "end": "2025-12-04",
    "note": "保存した2022年6月の通話重視コースは3GBで月2,728円。既存契約継続可。継続後の金額は要照合。",
    "alert": "適用日・利用量を確認してください。参考額で試算します。",
    "historic13": true,
    "keep": true
  },
  {
    "c": "日本通信SIM",
    "n": "ネットだけプラン",
    "refs": [
      "https://www.nihontsushin.com/plan/plandataonly.html"
    ],
    "versions": [
      [
        null,
        [
          [
            1,
            119
          ],
          [
            20,
            1200
          ],
          [
            40,
            2400
          ],
          [
            60,
            3600
          ]
        ]
      ]
    ],
    "start": null,
    "end": "",
    "note": "データ専用。1GB以下の月は119円。20GB 1,200円、40GB 2,400円、60GB 3,600円。上限設定・実使用量を要照合。",
    "alert": "適用日・利用量を確認してください。参考額で試算します。",
    "historic13": true,
    "call": "音声通話・SMS非対応"
  }
];
plans.push(...morePlans13);
index12.push(...[
  [
    "日本通信SIM",
    "料金・サービス",
    "日本通信SIM利用規定 改定のお知らせ",
    "掲載日",
    "2026-06-10",
    "https://www.nihontsushin.com/info/info_agree202610.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "【重要】本人確認書類の画像アップロード方式の提供終了のお知らせ(2026.4.13更新)",
    "掲載日",
    "2026-04-13",
    "https://www.nihontsushin.com/info/info_20260319_idImageUploadEnd.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "NTTドコモ 3Gサービスの終了に伴う音声通話のご利用について",
    "掲載日",
    "2026-04-03",
    "https://www.nihontsushin.com/support/support_unavail3gcall.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "2026年度の電話リレーサービス料について",
    "掲載日",
    "2026-03-31",
    "https://www.nihontsushin.com/info/infoPhoneRelayService.html",
    "2026年度の電話リレーサービス料は月1.1円。020番号は除外。",
    "https://www.nihontsushin.com/info/info_old.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "日本通信SIM利用規定 改定のお知らせ",
    "掲載日",
    "2026-03-24",
    "https://www.nihontsushin.com/info/info_agree202603_sim.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "国際SMSの請求、および利用設定に関するお知らせ (2026.3.25更新)",
    "掲載日",
    "2026-03-04",
    "https://www.nihontsushin.com/info/info_IntlSMSLimit202603.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "ブロードバンドユニバーサルサービス料に関するお知らせ",
    "掲載日",
    "2026-01-20",
    "https://www.nihontsushin.com/info/info_bbuniversal_2026.html",
    "2026年3月分の2円は事業者が負担。契約者の料金に加算しない。",
    "https://www.nihontsushin.com/info/info_old.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "利用規定改定のお知らせ",
    "掲載日",
    "2022-12-21",
    "https://www.nihontsushin.com/info/info_agree20221221.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2022.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "合理的シンプル290プランの低速制限の適用期間の延長のお知らせ",
    "掲載日",
    "2022-12-08",
    "https://www.nihontsushin.com/info/info_simplelimitspeed_202203.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2022.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "合理的シンプル290プランの低速制限の適用期間の延長のお知らせ",
    "掲載日",
    "2022-06-15",
    "https://www.nihontsushin.com/info/info_simplelimitspeed_202203.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2022.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "利用規定改定のお知らせ",
    "掲載日",
    "2022-04-06",
    "https://www.nihontsushin.com/info/info_agree20220406.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2022.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "「シンプル290プラン」への変更ができるようになりました",
    "掲載日",
    "2022-04-01",
    "https://www.nihontsushin.com/support/plan_change.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2022.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "合理的シンプル290プランの低速制限の適用期間の延長のお知らせ",
    "掲載日",
    "2022-03-25",
    "https://www.nihontsushin.com/info/info_simplelimitspeed_202203.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2022.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "電話リレーサービス料についてのお知らせ",
    "掲載日",
    "2022-03-25",
    "https://www.nihontsushin.com/info/infoPhoneRelayService.html",
    "2026年度の電話リレーサービス料は月1.1円。020番号は除外。",
    "https://www.nihontsushin.com/info/info_old2022.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "利用規定改定のお知らせ",
    "掲載日",
    "2022-03-02",
    "https://www.nihontsushin.com/info/info_agree20220302.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2022.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "日本通信SIM法人約款改定のお知らせ",
    "掲載日",
    "2022-03-02",
    "https://www.nihontsushin.com/info/info_agree20220302_corp.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2022.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "日本通信SIM利用規定 改定のお知らせ",
    "掲載日",
    "2023-11-20",
    "https://www.nihontsushin.com/info/info_agree202311.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2023.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "合理的20GBプランから合理的30GBプランへのアップグレードのお知らせ",
    "掲載日",
    "2023-11-16",
    "https://www.nihontsushin.com/info/info_20gbplanUpgrade_202311.html",
    "11月27日に20GBから30GBへ自動移行、月額2,178円は据え置き。",
    "https://www.nihontsushin.com/info/info_old2023.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "「Wスマートプラン」および「歩いてギガが貯まるオプション」の新規申込終了のお知らせ",
    "掲載日",
    "2023-08-02",
    "https://www.nihontsushin.com/info/info_eoawsmart_202308.html",
    "新規申込は2023年8月9日終了。サービス提供終了とは別。",
    "https://www.nihontsushin.com/info/info_old2023.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "4月28日の「合理的みんなのプラン」の内容改定において、一部のお客様に対し上限変更の適用が正しく適用されなかった事に関するお詫び",
    "掲載日",
    "2023-05-01",
    "https://www.nihontsushin.com/info/info_apologyNoapply_202305.html",
    "課金日・上限設定等によって一部契約で変更が遅延。5月1日時点で変更完了。",
    "https://www.nihontsushin.com/info/info_old2023.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "利用規定改定のお知らせ",
    "掲載日",
    "2023-04-25",
    "https://www.nihontsushin.com/info/info_agree202304.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2023.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "サービス内容改定に伴うマイページの一部機能の抑止および月額基本料の課金について",
    "掲載日",
    "2023-04-24",
    "https://www.nihontsushin.com/info/info_maintemypage202304.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2023.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "電話リレーサービス料改定のお知らせ",
    "掲載日",
    "2023-03-31",
    "https://www.nihontsushin.com/info/infoPhoneRelayService.html",
    "2026年度の電話リレーサービス料は月1.1円。020番号は除外。",
    "https://www.nihontsushin.com/info/info_old2023.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "健康保険証等の本人確認書類の取扱い終了についてのお知らせ",
    "掲載日",
    "2023-03-29",
    "https://www.nihontsushin.com/info/info_destroyid_202303.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2023.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "合理的シンプル290プランの低速制限の適用継続のお知らせ",
    "掲載日",
    "2023-03-01",
    "https://www.nihontsushin.com/info/info_simplelimitspeed_202303.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2023.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "利用規定改定のお知らせ",
    "掲載日",
    "2023-01-05",
    "https://www.nihontsushin.com/info/info_agree20230105.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2023.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "利用規定改定のお知らせ",
    "掲載日",
    "2024-10-04",
    "https://www.nihontsushin.com/info/info_agree202410.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2024.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "利用規定改定のお知らせ",
    "掲載日",
    "2024-09-25",
    "https://www.nihontsushin.com/info/info_agree202409.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2024.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "「合理的30GBプランから合理的50GBプランへの変更」および「合理的みんなのプランの増量」に関するご案内",
    "掲載日",
    "2024-09-25",
    "https://www.nihontsushin.com/info/info_planUpgrade_202409.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2024.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "電話リレーサービス料改定のお知らせ",
    "掲載日",
    "2024-03-21",
    "https://www.nihontsushin.com/info/infoPhoneRelayService.html",
    "2026年度の電話リレーサービス料は月1.1円。020番号は除外。",
    "https://www.nihontsushin.com/info/info_old2024.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "利用規定改定のお知らせ",
    "掲載日",
    "2024-02-16",
    "https://www.nihontsushin.com/info/info_agree20240226.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2024.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "ユニバーサルサービス料の改定のお知らせ",
    "掲載日",
    "2025-12-08",
    "https://www.nihontsushin.com/info/info_universal_202512.html",
    "2026年1月利用分から1番号あたり3円から2円へ変更。",
    "https://www.nihontsushin.com/info/info_old2025.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "【重要】「Wスマートプラン」および「歩いてギガが貯まるオプション」の提供終了のお知らせ",
    "掲載日",
    "2025-11-27",
    "https://www.nihontsushin.com/info/info_202511_eolWsmart.html",
    "2026年3月に提供終了。終了日は対象サービスと課金日で異なります。",
    "https://www.nihontsushin.com/info/info_old2025.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "「合理的かけほプラン」の新規申込終了のお知らせ",
    "掲載日",
    "2025-11-27",
    "https://www.nihontsushin.com/info/info_202511_terminateKakeho.html",
    "2025年12月4日で新規申込を終了。既存契約は引き続き利用可能。",
    "https://www.nihontsushin.com/info/info_old2025.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "利用規定改定のお知らせ",
    "掲載日",
    "2025-07-15",
    "https://www.nihontsushin.com/info/info_agree202507.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2025.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "ユニバーサルサービス料の改定のお知らせ",
    "掲載日",
    "2025-04-30",
    "https://www.nihontsushin.com/info/info_universal_202504.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2025.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "ネットだけプランがeSIMに加え、SIMカードを申し込みいただけるようになりました",
    "掲載日",
    "2025-04-24",
    "https://www.nihontsushin.com/plan/plandataonly.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2025.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "eSIM再発行の手数料が1年に3回まで無償となりました",
    "掲載日",
    "2025-04-10",
    "https://www.nihontsushin.com/support/mypageReissueSIM.html#reIssueEsim",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2025.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "利用規定改定のお知らせ",
    "掲載日",
    "2025-04-10",
    "https://www.nihontsushin.com/info/info_agree202504.html",
    "掲載時点と現在の本文が異なる場合があります。",
    "https://www.nihontsushin.com/info/info_old2025.html"
  ],
  [
    "日本通信SIM",
    "料金・サービス",
    "2025年度の電話リレーサービス料について",
    "掲載日",
    "2025-03-26",
    "https://www.nihontsushin.com/info/infoPhoneRelayService.html",
    "2026年度の電話リレーサービス料は月1.1円。020番号は除外。",
    "https://www.nihontsushin.com/info/info_old2025.html"
  ],
  [
    "スターモバイル",
    "料金・サービス",
    "DX・DL・DM・DS 提供開始（年のみ）",
    "提供開始年",
    "2024",
    "https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108",
    "開始月日と提供当初の金額は未確認。",
    "https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108"
  ]
]);
// V14 evidence
const dates14=[["mineo", "マイピタ 3GB", [[3, 1298]], "2025-11-26", [["2021-02-01", [[1, 1298]]]], false, "マイピタのデュアルタイプ。2025年11月の容量改定前は旧容量で表示。", ["https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_20.html"]], ["mineo", "マイピタ 7GB", [[7, 1518]], "2025-11-26", [["2021-02-01", [[5, 1518]]]], false, "マイピタのデュアルタイプ。2025年11月の容量改定前は旧容量で表示。", ["https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_20.html"]], ["mineo", "マイピタ 15GB", [[15, 1958]], "2025-11-26", [["2021-02-01", [[10, 1958]]]], false, "マイピタのデュアルタイプ。2025年11月の容量改定前は旧容量で表示。", ["https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_20.html"]], ["mineo", "マイピタ 30GB", [[30, 2178]], "2025-11-26", [["2021-02-01", [[20, 2178]]]], false, "マイピタのデュアルタイプ。2025年11月の容量改定前は旧容量で表示。", ["https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_20.html"]], ["mineo", "マイピタ 50GB", [[50, 2948]], "2025-03-13", [], true, "", ["https://optage.co.jp/press/2025/press_6.html"]], ["NUROモバイル", "バリュープラス VS", [[3, 792]], "2021-04-01", [], true, "", ["https://prtimes.com/main/html/rd/p/000001294.000000196.html", "https://prtimes.com/i/196/1294/resize/d196-1294-194261-1.jpg"]], ["NUROモバイル", "バリュープラス VM", [[5, 990]], "2021-04-01", [], true, "", ["https://prtimes.com/main/html/rd/p/000001294.000000196.html", "https://prtimes.com/i/196/1294/resize/d196-1294-194261-1.jpg"]], ["NUROモバイル", "バリュープラス VL", [[10, 1485]], "", [], false, "2021年12月契約データ容量から増量。適用日は要確認。", ["https://prtimes.com/main/html/rd/p/000001294.000000196.html", "https://prtimes.com/i/196/1294/resize/d196-1294-194261-1.jpg", "https://www.so-net.ne.jp/info/2021/op20211110_0049.html"]], ["NUROモバイル", "バリュープラス VLL", [[15, 1790]], "2023-11-01", [], true, "", ["https://prtimes.com/main/html/rd/p/000001417.000000196.html"]], ["BIGLOBEモバイル", "音声通話SIM プランS", [[1, 1078]], "", [], false, "2021年2月19日は受付開始。特典終了後の適用に注意。", ["https://www.biglobe.co.jp/pressroom/release/2021/02/210219-a"]], ["BIGLOBEモバイル", "音声通話SIM プランR", [[3, 1320]], "", [], false, "2021年2月19日は受付開始。特典終了後の適用に注意。", ["https://www.biglobe.co.jp/pressroom/release/2021/02/210219-a"]], ["BIGLOBEモバイル", "音声通話SIM プランM", [[6, 1870]], "", [], false, "2021年2月19日は受付開始。特典終了後の適用に注意。", ["https://www.biglobe.co.jp/pressroom/release/2021/02/210219-a"]], ["だれでもモバイル", "かけ放題付きSIM 1GB", [[1, 3300]], "", [], false, "重要事項説明書の対象契約期間だけでは料金の開始日は確定できません。", ["https://daredemomobile.com/common/disclosure_statement_202211.html", "https://daredemomobile.com/common/disclosure_statement.html"]], ["だれでもモバイル", "かけ放題付きSIM 3GB", [[3, 5500]], "", [], false, "重要事項説明書の対象契約期間だけでは料金の開始日は確定できません。", ["https://daredemomobile.com/common/disclosure_statement_202211.html", "https://daredemomobile.com/common/disclosure_statement.html"]], ["だれでもモバイル", "かけ放題付きSIM 5GB", [[5, 6160]], "", [], false, "重要事項説明書の対象契約期間だけでは料金の開始日は確定できません。", ["https://daredemomobile.com/common/disclosure_statement_202211.html", "https://daredemomobile.com/common/disclosure_statement.html"]], ["だれでもモバイル", "かけ放題付きSIM 7GB", [[7, 7040]], "", [], false, "重要事項説明書の対象契約期間だけでは料金の開始日は確定できません。", ["https://daredemomobile.com/common/disclosure_statement_202211.html", "https://daredemomobile.com/common/disclosure_statement.html"]], ["だれでもモバイル", "かけ放題付きSIM 10GB", [[10, 7810]], "", [], false, "重要事項説明書の対象契約期間だけでは料金の開始日は確定できません。", ["https://daredemomobile.com/common/disclosure_statement_202211.html", "https://daredemomobile.com/common/disclosure_statement.html"]], ["だれでもモバイル", "かけ放題付きSIM 20GB", [[20, 11110]], "", [], false, "重要事項説明書の対象契約期間だけでは料金の開始日は確定できません。", ["https://daredemomobile.com/common/disclosure_statement_202211.html", "https://daredemomobile.com/common/disclosure_statement.html"]], ["スターモバイル", "スターモバイルD", [[50, 5346]], "", [], false, "解約料の基準日と月額料金の開始日は別。", ["https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108", "https://www.starservice.jp/pdf/termsDxlms.pdf", "https://www.starservice.jp/pdf/termsImportant.pdf"]], ["ペンギンモバイル", "音声通話付SIM", [[null, null]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["LINEMO", "スマホプラン", [[20, 2728]], "2021-03-17", [], true, "", ["https://www.softbank.jp/corp/news/press/sbkk/2021/20210218_04/"]], ["楽天モバイル", "Rakuten UN-LIMIT VI（1回線目）", [[1, 0], [3, 1078], [20, 2178], [0, 3278]], "2021-04-01", [], true, "", ["https://corp.mobile.rakuten.co.jp/english/news/press/2021/0309_02/"]], ["楽天モバイル", "Rakuten UN-LIMIT VI（2〜5回線目）", [[3, 1078], [20, 2178], [0, 3278]], "2021-04-01", [], true, "", ["https://corp.mobile.rakuten.co.jp/english/news/press/2021/0309_02/"]], ["J:COM MOBILE", "Aプラン SU 1GB", [[1, 1078]], "", [], false, "2023年2月21日はeSIMの提供開始。SUの料金適用開始日は要確認。", ["https://newsreleases.jcom.co.jp/files/2023/02/2023022101.pdf", "https://newsreleases.jcom.co.jp/news/20230221_6628.html"]], ["J:COM MOBILE", "Aプラン スマホセット / 長期タイプS 1GB", [[1, 1078]], "2020-09-17", [], false, "スマホセットの旧0.5GB・3GBからの増量。長期タイプSの契約時期は別途確認。", ["https://newsreleases.jcom.co.jp/files/file/81605_print.pdf", "https://newsreleases.jcom.co.jp/files/file/20091501_print.pdf"]], ["J:COM MOBILE", "Aプラン SU 5GB", [[5, 1628]], "", [], false, "2023年2月21日はeSIMの提供開始。SUの料金適用開始日は要確認。", ["https://newsreleases.jcom.co.jp/files/2023/02/2023022101.pdf", "https://newsreleases.jcom.co.jp/news/20230221_6628.html"]], ["J:COM MOBILE", "Aプラン スマホセット / 長期タイプS 5GB", [[5, 3278]], "2020-09-17", [], false, "スマホセットの旧0.5GB・3GBからの増量。長期タイプSの契約時期は別途確認。", ["https://newsreleases.jcom.co.jp/files/file/81605_print.pdf", "https://newsreleases.jcom.co.jp/files/file/20091501_print.pdf"]], ["J:COM MOBILE", "Aプラン SU 10GB", [[10, 2178]], "", [], false, "2023年2月21日はeSIMの提供開始。SUの料金適用開始日は要確認。", ["https://newsreleases.jcom.co.jp/files/2023/02/2023022101.pdf", "https://newsreleases.jcom.co.jp/news/20230221_6628.html"]], ["J:COM MOBILE", "Aプラン スマホセット / 長期タイプS 10GB", [[10, 4378]], "", [], false, "2020年2月の表に既存プランとして掲載。", ["https://newsreleases.jcom.co.jp/files/file/81605_print.pdf", "https://newsreleases.jcom.co.jp/files/file/20091501_print.pdf"]], ["J:COM MOBILE", "Aプラン SU 20GB", [[20, 2728]], "", [], false, "2023年2月21日はeSIMの提供開始。SUの料金適用開始日は要確認。", ["https://newsreleases.jcom.co.jp/files/2023/02/2023022101.pdf", "https://newsreleases.jcom.co.jp/news/20230221_6628.html"]], ["J:COM MOBILE", "Aプラン スマホセット / 長期タイプS 20GB", [[20, 5478]], "2020-02-13", [], false, "スマホセット20GBの提供開始。長期タイプSの契約時期は別途確認。", ["https://newsreleases.jcom.co.jp/files/file/81605_print.pdf", "https://newsreleases.jcom.co.jp/files/file/20091501_print.pdf"]], ["イオンモバイル", "さいてきプラン 0.5GB", [[0.5, 803]], "2021-10-01", [["2021-04-01", [[0.5, 1023]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "さいてきプラン 1GB", [[1, 858]], "2021-10-01", [["2021-04-01", [[1, 1078]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "シェア音声プラン 1GB", [[1, 1188]], "2022-05-12", [], true, "", ["https://aeonmobile.jp/news/release220511/"]], ["イオンモバイル", "データプラン 1GB", [[1, 528]], "2021-04-01", [], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/"]], ["イオンモバイル", "さいてきプラン 2GB", [[2, 968]], "2021-10-01", [["2021-04-01", [[2, 1188]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "シェア音声プラン 2GB", [[2, 1298]], "2022-05-12", [], true, "", ["https://aeonmobile.jp/news/release220511/"]], ["イオンモバイル", "データプラン 2GB", [[2, 748]], "2021-04-01", [], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/"]], ["イオンモバイル", "さいてきプラン 3GB", [[3, 1078]], "2021-10-01", [["2021-04-01", [[3, 1298]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "シェア音声プラン 3GB", [[3, 1408]], "2022-05-12", [], true, "", ["https://aeonmobile.jp/news/release220511/"]], ["イオンモバイル", "データプラン 3GB", [[3, 858]], "2021-04-01", [], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/"]], ["イオンモバイル", "さいてきプラン 4GB", [[4, 1188]], "2021-10-01", [["2021-04-01", [[4, 1408]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "シェア音声プラン 4GB", [[4, 1518]], "2021-10-01", [["2021-04-01", [[4, 1738]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "データプラン 4GB", [[4, 968]], "2021-04-01", [], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/"]], ["イオンモバイル", "さいてきプラン 5GB", [[5, 1298]], "2021-10-01", [["2021-04-01", [[5, 1518]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "シェア音声プラン 5GB", [[5, 1628]], "2021-10-01", [["2021-04-01", [[5, 1848]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "データプラン 5GB", [[5, 1078]], "2021-04-01", [], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/"]], ["イオンモバイル", "さいてきプラン 6GB", [[6, 1408]], "2021-10-01", [["2021-04-01", [[6, 1628]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "シェア音声プラン 6GB", [[6, 1738]], "2021-10-01", [["2021-04-01", [[6, 1958]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "データプラン 6GB", [[6, 1188]], "2021-04-01", [], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/"]], ["イオンモバイル", "さいてきプラン 7GB", [[7, 1518]], "2021-10-01", [["2021-04-01", [[7, 1738]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "シェア音声プラン 7GB", [[7, 1848]], "2021-10-01", [["2021-04-01", [[7, 2068]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "データプラン 7GB", [[7, 1298]], "2021-04-01", [], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/"]], ["イオンモバイル", "さいてきプラン 8GB", [[8, 1628]], "2021-10-01", [["2021-04-01", [[8, 1848]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "シェア音声プラン 8GB", [[8, 1958]], "2021-10-01", [["2021-04-01", [[8, 2178]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "データプラン 8GB", [[8, 1408]], "2021-04-01", [], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/"]], ["イオンモバイル", "さいてきプラン 9GB", [[9, 1738]], "2021-10-01", [["2021-04-01", [[9, 1958]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "シェア音声プラン 9GB", [[9, 2068]], "2021-10-01", [["2021-04-01", [[9, 2288]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "データプラン 9GB", [[9, 1518]], "2021-04-01", [], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/"]], ["イオンモバイル", "さいてきプラン 10GB", [[10, 1848]], "2021-10-01", [["2021-04-01", [[10, 2068]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "シェア音声プラン 10GB", [[10, 2178]], "2021-10-01", [["2021-04-01", [[10, 2398]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/"]], ["イオンモバイル", "データプラン 10GB", [[10, 1628]], "2021-04-01", [], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/"]], ["イオンモバイル", "さいてきプラン MORIMORI 20GB", [[20, 1958]], "2022-04-01", [["2021-04-01", [[20, 2398]]], ["2021-10-01", [[20, 2178]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/", "https://aeonmobile.jp/news/newsrelease220317/"]], ["イオンモバイル", "シェア音声プラン 20GB", [[20, 2288]], "2022-04-01", [["2021-04-01", [[20, 2728]]], ["2021-10-01", [[20, 2508]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/", "https://aeonmobile.jp/news/newsrelease220317/"]], ["イオンモバイル", "データプラン 20GB", [[20, 1738]], "2022-04-01", [["2021-04-01", [[20, 1958]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/news/newsrelease220317/"]], ["イオンモバイル", "さいてきプラン MORIMORI 30GB", [[30, 3058]], "2022-04-01", [["2021-04-01", [[30, 4378]]], ["2021-10-01", [[30, 4158]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/", "https://aeonmobile.jp/news/newsrelease220317/", "https://aeonmobile.jp/news/release240315_1/"]], ["イオンモバイル", "シェア音声プラン 30GB", [[30, 3388]], "2022-04-01", [["2021-04-01", [[30, 4708]]], ["2021-10-01", [[30, 4488]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/", "https://aeonmobile.jp/news/newsrelease220317/", "https://aeonmobile.jp/news/release240315_1/"]], ["イオンモバイル", "データプラン 30GB", [[30, 2838]], "2022-04-01", [["2021-04-01", [[30, 3938]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/news/newsrelease220317/", "https://aeonmobile.jp/news/release240315_1/"]], ["イオンモバイル", "さいてきプラン MORIMORI 40GB", [[40, 4158]], "2022-04-01", [["2021-04-01", [[40, 5478]]], ["2021-10-01", [[40, 5258]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/", "https://aeonmobile.jp/news/newsrelease220317/", "https://aeonmobile.jp/news/release240315_1/"]], ["イオンモバイル", "シェア音声プラン 40GB", [[40, 4488]], "2022-04-01", [["2021-04-01", [[40, 5808]]], ["2021-10-01", [[40, 5588]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/", "https://aeonmobile.jp/news/newsrelease220317/", "https://aeonmobile.jp/news/release240315_1/"]], ["イオンモバイル", "データプラン 40GB", [[40, 3938]], "2022-04-01", [["2021-04-01", [[40, 5038]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/news/newsrelease220317/", "https://aeonmobile.jp/news/release240315_1/"]], ["イオンモバイル", "さいてきプラン MORIMORI 50GB", [[50, 5258]], "2022-04-01", [["2021-04-01", [[50, 6578]]], ["2021-10-01", [[50, 6358]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/", "https://aeonmobile.jp/news/newsrelease220317/", "https://aeonmobile.jp/news/release240315_1/"]], ["イオンモバイル", "シェア音声プラン 50GB", [[50, 5588]], "2022-04-01", [["2021-04-01", [[50, 6908]]], ["2021-10-01", [[50, 6688]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/amlp/news_20210812_release/", "https://aeonmobile.jp/news/newsrelease220317/", "https://aeonmobile.jp/news/release240315_1/"]], ["イオンモバイル", "データプラン 50GB", [[50, 5038]], "2022-04-01", [["2021-04-01", [[50, 6138]]]], false, "さいてきプランの料金表で照合。改定前の名称や付帯条件は当時の資料を参照。", ["https://aeonmobile.jp/amlp/saiteki/", "https://aeonmobile.jp/news/newsrelease220317/", "https://aeonmobile.jp/news/release240315_1/"]], ["UQ mobile", "くりこしプラン S", [[3, 1628]], "2021-02-01", [], true, "", ["https://news.kddi.com/kddi/corporate/newsrelease/2021/01/13/4910.html"]], ["UQ mobile", "くりこしプラン M", [[15, 2728]], "2021-05-01", [["2021-02-01", [[10, 2728]]]], true, "2021年4月利用分までは基本容量に加え、データチャージ5GB分の割引あり。", ["https://news.kddi.com/kddi/corporate/newsrelease/2021/01/13/4910.html"]], ["UQ mobile", "くりこしプラン L", [[25, 3828]], "2021-05-01", [["2021-02-01", [[20, 3828]]]], true, "2021年4月利用分までは基本容量に加え、データチャージ5GB分の割引あり。", ["https://news.kddi.com/kddi/corporate/newsrelease/2021/01/13/4910.html"]], ["UQ mobile", "スマホプラン S", [[3, 2178]], "2019-10-01", [], true, "", ["https://www.uqwimax.jp/annai/news_release/201909122.html"]], ["UQ mobile", "スマホプラン M", [[9, 3278]], "2019-10-01", [], true, "", ["https://www.uqwimax.jp/annai/news_release/201909122.html"]], ["UQ mobile", "スマホプラン L", [[14, 4378]], "2019-10-01", [], true, "", ["https://www.uqwimax.jp/annai/news_release/201909122.html"]], ["UQ mobile", "スマホプラン R", [[10, 3278]], "2020-06-01", [], true, "", ["https://www.uqwimax.jp/annai/news_release/202005252.html"]], ["UQ mobile", "おしゃべりプラン・ぴったりプラン S", [[2, 3278]], "2019-10-01", [], false, "税抜基本料に消費税10%を適用した税込額の起点。提供開始はそれ以前。", ["https://www.uqwimax.jp/annai/news_release/201808091.html"]], ["UQ mobile", "おしゃべりプラン・ぴったりプラン M", [[6, 4378]], "2019-10-01", [], false, "税抜基本料に消費税10%を適用した税込額の起点。提供開始はそれ以前。", ["https://www.uqwimax.jp/annai/news_release/201808091.html"]], ["UQ mobile", "おしゃべりプラン・ぴったりプラン L", [[14, 6578]], "2019-10-01", [], false, "税抜基本料に消費税10%を適用した税込額の起点。提供開始はそれ以前。", ["https://www.uqwimax.jp/annai/news_release/201808091.html"]], ["UQ mobile", "データ高速プラン", [[3, 1078]], "2019-10-01", [], false, "税抜基本料に消費税10%を適用した税込額の起点。提供開始はそれ以前。", ["https://www.uqwimax.jp/annai/news_release/kddi-ve/201412112.html", "https://www.uqwimax.jp/annai/news_release/kddi-ve/201504151.html"]], ["UQ mobile", "データ高速＋音声通話プラン", [[3, 1848]], "2019-10-01", [], false, "税抜基本料に消費税10%を適用した税込額の起点。提供開始はそれ以前。", ["https://www.uqwimax.jp/annai/news_release/kddi-ve/201412112.html", "https://www.uqwimax.jp/annai/news_release/kddi-ve/201504151.html"]], ["UQ mobile", "データ無制限プラン", [[0, 2178]], "2019-10-01", [], false, "税抜基本料に消費税10%を適用した税込額の起点。提供開始はそれ以前。", ["https://www.uqwimax.jp/annai/news_release/kddi-ve/201412112.html", "https://www.uqwimax.jp/annai/news_release/kddi-ve/201504151.html"]], ["UQ mobile", "データ無制限＋音声通話プラン", [[0, 2948]], "2019-10-01", [], false, "税抜基本料に消費税10%を適用した税込額の起点。提供開始はそれ以前。", ["https://www.uqwimax.jp/annai/news_release/kddi-ve/201412112.html", "https://www.uqwimax.jp/annai/news_release/kddi-ve/201504151.html"]], ["ペンギンモバイル", "データ専用 5GB", [[5, 990]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "データ＋SMS 5GB", [[5, 1155]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "音声通話付SIM 5GB", [[5, 1760]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "データ専用 24GB", [[24, 1628]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "データ＋SMS 24GB", [[24, 1793]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "音声通話付SIM 24GB", [[24, 2178]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "データ専用 30GB", [[30, 2728]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "データ＋SMS 30GB", [[30, 2893]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "音声通話付SIM 30GB", [[30, 3278]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "データ専用 40GB", [[40, 3696]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "データ＋SMS 40GB", [[40, 3861]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "音声通話付SIM 40GB", [[40, 4246]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "データ専用 120GB", [[120, 4796]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "データ＋SMS 120GB", [[120, 4961]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["ペンギンモバイル", "音声通話付SIM 120GB", [[120, 5346]], "", [], false, "規約の改訂日と料金の適用開始日は別。", ["https://jlba.club/penguin-mobile/agreement/data"]], ["HISモバイル", "格安ステッププラン 1GB", [[1, 590]], "2021-06-28", [], true, "", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "格安ステッププラン 3GB", [[3, 790]], "2021-06-28", [], true, "", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "格安ステッププラン 5GB", [[5, 1190]], "2021-06-28", [], true, "", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "格安ステッププラン 7GB", [[7, 1490]], "2021-06-28", [], true, "", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "格安ステッププラン 10GB", [[10, 1790]], "2021-06-28", [], true, "", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "格安弐拾プラン 20GB", [[20, 2178]], "", [], false, "2021年2月10日15時に当初16GBで開始。20GBへの増量適用日は要確認。", ["https://www.his.co.jp/news/9748.html", "https://www.his.co.jp/assets/n_gr_20210204.pdf#page=1"]], ["HISモバイル", "格安かけ放題プラン 3GB", [[3, 2728]], "2020-08-27", [], true, "", ["https://his-mobile.com/event20200827.html"]], ["HISモバイル", "データステッププラン 1GB", [[1, 490]], "", [], false, "2021年6月28日の音声プラン発表に併記。データ専用の料金適用開始日は要確認。", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "データステッププラン 3GB", [[3, 620]], "", [], false, "2021年6月28日の音声プラン発表に併記。データ専用の料金適用開始日は要確認。", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "データステッププラン 5GB", [[5, 1020]], "", [], false, "2021年6月28日の音声プラン発表に併記。データ専用の料金適用開始日は要確認。", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "データステッププラン 7GB", [[7, 1320]], "", [], false, "2021年6月28日の音声プラン発表に併記。データ専用の料金適用開始日は要確認。", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "データステッププラン 10GB", [[10, 1620]], "", [], false, "2021年6月28日の音声プラン発表に併記。データ専用の料金適用開始日は要確認。", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "SMSデータステッププラン 1GB", [[1, 520]], "", [], false, "2021年6月28日の音声プラン発表に併記。データ専用の料金適用開始日は要確認。", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "SMSデータステッププラン 3GB", [[3, 750]], "", [], false, "2021年6月28日の音声プラン発表に併記。データ専用の料金適用開始日は要確認。", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "SMSデータステッププラン 5GB", [[5, 1150]], "", [], false, "2021年6月28日の音声プラン発表に併記。データ専用の料金適用開始日は要確認。", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "SMSデータステッププラン 7GB", [[7, 1450]], "", [], false, "2021年6月28日の音声プラン発表に併記。データ専用の料金適用開始日は要確認。", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["HISモバイル", "SMSデータステッププラン 10GB", [[10, 1750]], "", [], false, "2021年6月28日の音声プラン発表に併記。データ専用の料金適用開始日は要確認。", ["https://his-mobile.com/news20210628.html", "https://his-mobile.com/news20210727.html"]], ["NUROモバイル", "NEOプランLite 35GB", [[35, 2090]], "", [], false, "当初20GB。2023年5月31日でDの新規・変更受付終了。35GBへの改定日は要確認。", ["https://www.so-net.ne.jp/info/2023/op20230518_0014.html", "https://prtimes.com/main/html/rd/p/000001391.000000196.html"]], ["スターモバイル", "D1コース", [[120, 5346]], "", [], false, "解約料の基準日と月額料金の開始日は別。", ["https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108", "https://www.starservice.jp/pdf/termsDxlms.pdf", "https://www.starservice.jp/pdf/termsImportant.pdf"]], ["スターモバイル", "D2コース", [[45, 5346]], "", [], false, "解約料の基準日と月額料金の開始日は別。", ["https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108", "https://www.starservice.jp/pdf/termsDxlms.pdf", "https://www.starservice.jp/pdf/termsImportant.pdf"]], ["スターモバイル", "DXコース", [[120, 5720]], "", [], false, "解約料の基準日と月額料金の開始日は別。", ["https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108", "https://www.starservice.jp/pdf/termsDxlms.pdf", "https://www.starservice.jp/pdf/termsImportant.pdf"]], ["スターモバイル", "DLコース", [[60, 5720]], "", [], false, "解約料の基準日と月額料金の開始日は別。", ["https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108", "https://www.starservice.jp/pdf/termsDxlms.pdf", "https://www.starservice.jp/pdf/termsImportant.pdf"]], ["スターモバイル", "DMコース", [[30, 3520]], "", [], false, "解約料の基準日と月額料金の開始日は別。", ["https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108", "https://www.starservice.jp/pdf/termsDxlms.pdf", "https://www.starservice.jp/pdf/termsImportant.pdf"]], ["スターモバイル", "DSコース", [[3, 1078]], "", [], false, "解約料の基準日と月額料金の開始日は別。", ["https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108", "https://www.starservice.jp/pdf/termsDxlms.pdf", "https://www.starservice.jp/pdf/termsImportant.pdf"]], ["だれでもモバイル", "電話10分かけ放題プラン 1GB", [[1, 1990]], "", [], false, "重要事項説明書の対象契約期間だけでは料金の開始日は確定できません。", ["https://daredemomobile.com/common/disclosure_statement_202211.html", "https://daredemomobile.com/common/disclosure_statement.html"]], ["だれでもモバイル", "電話10分かけ放題プラン 3GB", [[3, 3700]], "", [], false, "重要事項説明書の対象契約期間だけでは料金の開始日は確定できません。", ["https://daredemomobile.com/common/disclosure_statement_202211.html", "https://daredemomobile.com/common/disclosure_statement.html"]], ["だれでもモバイル", "電話10分かけ放題プラン 5GB", [[5, 4500]], "", [], false, "重要事項説明書の対象契約期間だけでは料金の開始日は確定できません。", ["https://daredemomobile.com/common/disclosure_statement_202211.html", "https://daredemomobile.com/common/disclosure_statement.html"]], ["だれでもモバイル", "電話10分かけ放題プラン 10GB", [[10, 6100]], "", [], false, "重要事項説明書の対象契約期間だけでは料金の開始日は確定できません。", ["https://daredemomobile.com/common/disclosure_statement_202211.html", "https://daredemomobile.com/common/disclosure_statement.html"]], ["だれでもモバイル", "電話10分かけ放題プラン 20GB", [[20, 8700]], "", [], false, "重要事項説明書の対象契約期間だけでは料金の開始日は確定できません。", ["https://daredemomobile.com/common/disclosure_statement_202211.html", "https://daredemomobile.com/common/disclosure_statement.html"]], ["日本通信SIM", "合理的20GBプラン", [[20, 2178]], "2021-02-18", [], false, "16GBの対抗プランから20GBへ増量。", ["https://www.j-com.co.jp/news/2006.html", "https://www.j-com.co.jp/news/2007.html"]], ["日本通信SIM", "合理的かけほプラン", [[3, 2728]], "2020-07-15", [], true, "", ["https://www.j-com.co.jp/ir/pdf/press_200714.pdf"]], ["日本通信SIM", "ネットだけプラン", [[1, 119], [20, 1200], [40, 2400], [60, 3600]], "2025-04-10", [], false, "eSIMの提供開始日。物理SIMの開始日は別途確認。40GB・60GBは上限設定に注意。", ["https://www.j-com.co.jp/news/info_20250410.html"]]];

for(const [c,n,price14,day14,before14,launch14,memo14,refs14] of dates14){
 const p=plans.find(r=>r.c===c&&r.n===n);
 if(!p||p.versions[0][0]||JSON.stringify(p.versions[0][1])!==JSON.stringify(price14))continue;
 if(day14){
 p.versions[0][0]=day14;
 p.versions.unshift(...before14);
 if(!p.start){p.start=p.versions[0][0];p.revision=!launch14}
 if(c==='mineo')p.changingName=true;
 }
 if(c==='NUROモバイル'&&n==='バリュープラス VL'){
   p.earliest='2021-04-01';p.note+=' 提供当初は8GBで月1,485円。';
   p.history14=['2021-04-01','2021-12',8,1485];
 }
 if(c==='HISモバイル'&&n.includes('弐拾'))p.earliest='2021-02-10';
 if(c==='BIGLOBEモバイル')p.open='2021-02-19';
 if(c==='スターモバイル'&&/^D[XLMS]コース$/.test(n)){
   p.earliest="2024-01-01";
   p.note+=" 公式案内では2024年提供開始。月日は未確認。";
 }
 if(c==='J:COM MOBILE'||n==='ネットだけプラン')p.review14=true;
 p.refs=[...new Set([...(p.refs||[]),...refs14])];
 p.note=[p.note,memo14].filter(Boolean).join(' ');
}
const wayback14=[["スターモバイル", "20220518194802", "https://www.starservice.jp/", "https://web.archive.org/web/20220518194802id_/https://www.starservice.jp/", "fb7e74539adf129c2fa78fe420d099594f087be2edf0c02666feddf6529ab01d", "スターサービス株式会社。保存時点の記録。動的表示・受付期間は要確認。"], ["日本通信SIM", "20220523095836", "https://www.nihontsushin.com/", "https://web.archive.org/web/20220523095836id_/https://www.nihontsushin.com/", "20b8c9ff82b338b6e9ed944ad4431871525b28815b414184189e863de0a12434", "日本通信SIM 合理的なスマホ料金誕生【公式】。保存時点の記録。動的表示・受付期間は要確認。"], ["povo", "20220524030125", "https://povo.jp/campaign/", "https://web.archive.org/web/20220524030125id_/https://povo.jp/campaign/", "585b35ad03cfa76c38b5349bfa45c4e913b52d3ca591613790fbbad724bb2711", "キャンペーン一覧|基本料ゼロから始めるau回線のスマホプラン【公式】povo2.0。保存時点の記録。動的表示・受付期間は要確認。"], ["mineo", "20220528021442", "https://mineo.jp/campaign/", "https://web.archive.org/web/20220528021442id_/https://mineo.jp/campaign/", "3c09f8b64458b45089f9319102a1d75ab7d7d0b9b8a39f6ffbe18d36fac5c12a", "【2022年5月】キャンペーン|格安スマホ・SIM【mineo(マイネオ)】。保存時点の記録。動的表示・受付期間は要確認。"], ["日本通信SIM", "20221207155938", "https://www.nihontsushin.com/", "https://web.archive.org/web/20221207155938id_/https://www.nihontsushin.com/", "69b7bc48957eec3dd7449d5101d6f40861fbb66069cd7ba95e88ed6f8c5202be", "日本通信SIM 合理的なスマホ料金誕生【公式】。保存時点の記録。動的表示・受付期間は要確認。"], ["スターモバイル", "20221208054059", "https://www.starservice.jp/", "https://web.archive.org/web/20221208054059id_/https://www.starservice.jp/", "00e90b8de286a0dc19ab944665446db0168a6878e9ba5a23f453f0dc054eff2f", "スターサービス株式会社。保存時点の記録。動的表示・受付期間は要確認。"], ["だれでもモバイル", "20221209032728", "https://daredemomobile.com/", "https://web.archive.org/web/20221209032728id_/https://daredemomobile.com/", "c73fc36aad101428bf0b608b8f82ae999a1d80a64b562c4eb0dfbc55459e253c", "審査なしのSIMだからご本人名義でスマホが持てる | だれでもモバイル。保存時点の記録。動的表示・受付期間は要確認。"], ["povo", "20230122174149", "https://povo.jp/campaign/", "https://web.archive.org/web/20230122174149id_/https://povo.jp/campaign/", "6a1d9ddff05b17738553921da243e9e50ec10f225d8b45027d16f1222312daca", "キャンペーン一覧|基本料ゼロから始めるau回線のスマホプラン【公式】povo2.0。保存時点の記録。動的表示・受付期間は要確認。"], ["mineo", "20230205171255", "https://mineo.jp/campaign/", "https://web.archive.org/web/20230205171255id_/https://mineo.jp/campaign/", "896af0fb6df305d0c66b84c53232bd6bb0d6957e6d2ecb813c8b08fd2e001198", "【2023年2月】キャンペーン|格安スマホ・SIM【mineo(マイネオ)】。保存時点の記録。動的表示・受付期間は要確認。"], ["LIBMO", "20230321114437", "https://www.libmo.jp/campaign/", "https://web.archive.org/web/20230321114437id_/https://www.libmo.jp/campaign/", "7595b1456663cb7fa1f621e5ef40a360d24f6514a4dd45bfffbd5727256b3aba", "キャンペーン情報 – LIBMO(リブモ)|TOKAIの格安SIM/格安スマホ。保存時点の記録。動的表示・受付期間は要確認。"], ["mineo", "20230328200105", "https://mineo.jp/campaign/", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/", "25a344aac6c695e022ebb8fe71182ceb83f7758ac2c06d72851bf1912e07d351", "【2023年3月】キャンペーン|格安スマホ・SIM【mineo(マイネオ)】。保存時点の記録。動的表示・受付期間は要確認。"], ["Y!mobile", "20230330110036", "https://www.ymobile.jp/store/", "https://web.archive.org/web/20230330110036id_/https://www.ymobile.jp/store/", "edaf138c9bc4f3e80b810ccd1a7f86818adaaa8a393e3fe0e40d2efbf38d5b46", "オンラインストア|Y!mobile - 格安SIM・スマホはワイモバイルで。保存時点の記録。動的表示・受付期間は要確認。"], ["SoftBank", "20230331024527", "https://www.softbank.jp/mobile/campaigns/", "https://web.archive.org/web/20230331024527id_/https://www.softbank.jp/mobile/campaigns/", "bda290b0f6201ce49e6c5177e3010978998536a451b2b56465212621918fed81", "キャンペーン | スマートフォン・携帯電話 | ソフトバンク。保存時点の記録。動的表示・受付期間は要確認。"], ["日本通信SIM", "20230401205917", "https://www.nihontsushin.com/plan/goriteki.html", "https://web.archive.org/web/20230401205917id_/https://www.nihontsushin.com/plan/goriteki.html", "c1ddd35fd8a51e3fcdf23cb4e1064d1bf0b52d40c077d6a3a672b3a683fab637", "合理的かけほプラン・通話かけ放題、アプリ不要|日本通信SIM。保存時点の記録。動的表示・受付期間は要確認。"], ["LINEMO", "20230409032939", "https://www.linemo.jp/campaign/", "https://web.archive.org/web/20230409032939id_/https://www.linemo.jp/campaign/", "05bfca11bf9bfa7a840eb6d3caeb344675927cb1e37afbd9a536fec56fb8f445", "キャンペーン|【公式】LINEMO - ラインモ|格安SIM/格安スマホ。保存時点の記録。動的表示・受付期間は要確認。"], ["docomo", "20230409040608", "https://www.docomo.ne.jp/campaign_event/", "https://web.archive.org/web/20230409040608id_/https://www.docomo.ne.jp/campaign_event/", "85dc662022eb9d4d8bf3bad5d89f260cb362bb7fad9722335cc3d71ab8fa8b2c", "キャンペーン・特典 | NTTドコモ。保存時点の記録。動的表示・受付期間は要確認。"], ["au", "20230514094845", "https://www.au.com/mobile/campaign/", "https://web.archive.org/web/20230514094845id_/https://www.au.com/mobile/campaign/", "eb0ee1f33fe00ac3af5a70ca5cd8c2c2d7105173e0540b937f22f5c3f135cd77", "キャンペーン・割引特典 | スマートフォン・携帯電話 | au。保存時点の記録。動的表示・受付期間は要確認。"], ["日本通信SIM", "20230927223844", "https://www.nihontsushin.com/plan/goriteki.html", "https://web.archive.org/web/20230927223844id_/https://www.nihontsushin.com/plan/goriteki.html", "a556d832598d1fd704477751e75f7a350afaa12b355a51564ac067f5941747c5", "合理的かけほプラン・通話かけ放題、アプリ不要|日本通信SIM。保存時点の記録。動的表示・受付期間は要確認。"], ["ペンギンモバイル", "20230928175636", "https://jlba.club/penguin-mobile/price", "https://web.archive.org/web/20230928175636id_/https://jlba.club/penguin-mobile/price", "3c207b188d36147a51798ba48dbca4c047e5589a39e1889f7e4aafbbc72fd95f", "料金表 - ペンギンモバイル|一般社団法人全国事業協会。保存時点の記録。動的表示・受付期間は要確認。"], ["ペンギンモバイル", "20231207070736", "https://jlba.club/penguin-mobile/", "https://web.archive.org/web/20231207070736id_/https://jlba.club/penguin-mobile/", "491e03b0782f10eec4d8b5d736c30eaee761169ab12082230bcbc2eeee7c0a94", "ペンギンモバイル|一般社団法人全国事業協会 - 社団法人として最大限の還元を。保存時点の記録。動的表示・受付期間は要確認。"], ["だれでもモバイル", "20240110191231", "https://daredemomobile.com/", "https://web.archive.org/web/20240110191231id_/https://daredemomobile.com/", "282181914217240466638ac837adf3e941e716560a6da60cd02fdf5233a2f6cf", "【公式】だれでもモバイル | 誰でもスマホが審査なしで持てる | レンタルスマホ | レンタル携帯より安い!審査不要 | クレカ不要 | だれモバ | ブラックリスト 。保存時点の記録。動的表示・受付期間は要確認。"], ["povo", "20240209020623", "https://povo.jp/campaign/", "https://web.archive.org/web/20240209020623id_/https://povo.jp/campaign/", "5d785bf13d9764c5747a5c15965137f3518c196ff299f41bd83e4a7f193fbf41", "キャンペーン一覧|基本料ゼロから始めるau回線のスマホプラン【公式】povo2.0。保存時点の記録。動的表示・受付期間は要確認。"], ["日本通信SIM", "20240221152504", "https://www.nihontsushin.com/", "https://web.archive.org/web/20240221152504id_/https://www.nihontsushin.com/", "ab4c7e372e4e1c94fca6d7d568f93a4a9e9e4f6dd172920e6cb8d97d43e17c92", "日本通信SIM 合理的なスマホ料金誕生【公式】。保存時点の記録。動的表示・受付期間は要確認。"], ["スターモバイル", "20240301234932", "https://www.starservice.jp/service/mvno/d/", "https://web.archive.org/web/20240301234932id_/https://www.starservice.jp/service/mvno/d/", "2854cdc25930662c330686f88e6d74dda2d19538dae227c7d1a2f81882f3894d", "D1/D2コース – スターサービス株式会社。保存時点の記録。動的表示・受付期間は要確認。"], ["スターモバイル", "20240302003424", "https://www.starservice.jp/", "https://web.archive.org/web/20240302003424id_/https://www.starservice.jp/", "2f6ecaf6b5944efa9c535c9e459c36600c8be05c331f1c95db51665767a4f7b9", "スターサービス株式会社。保存時点の記録。動的表示・受付期間は要確認。"], ["mineo", "20240324163156", "https://mineo.jp/campaign/", "https://web.archive.org/web/20240324163156id_/https://mineo.jp/campaign/", "c0bba5112c6a27efe9d12e947d5a6e8672c81d7bcca9f133bca9ebf906d51e9c", "【2024年3月】キャンペーン|格安スマホ・SIM【mineo(マイネオ)】。保存時点の記録。動的表示・受付期間は要確認。"], ["docomo", "20240604230557", "https://www.docomo.ne.jp/campaign_event/", "https://web.archive.org/web/20240604230557id_/https://www.docomo.ne.jp/campaign_event/", "69b069794ed9c8430f1d9ff6bcab073ea07446ecf1d49db30b45712f15087a2a", "キャンペーン・特典 | NTTドコモ。保存時点の記録。動的表示・受付期間は要確認。"], ["Y!mobile", "20240618075040", "https://www.ymobile.jp/cp/", "https://web.archive.org/web/20240618075040id_/https://www.ymobile.jp/cp/", "c491f4461fba3efbd846fc2426101236b1614440cbbfcfe45c93187b59150e31", "【Y!mobile10周年!】20,000円相当もらえるCP開始! |キャンペーン情報|Y!mobile - 格安SIM・スマホはワイモバイルで。保存時点の記録。動的表示・受付期間は要確認。"], ["au", "20240623084129", "https://www.au.com/mobile/campaign/", "https://web.archive.org/web/20240623084129id_/https://www.au.com/mobile/campaign/", "9df89990a668475ffb22728c8c7b6cad3037197b35551c114f3aca23c4095494", "キャンペーン・割引特典 | スマートフォン・携帯電話 | au。保存時点の記録。動的表示・受付期間は要確認。"], ["povo", "20240712091654", "https://povo.jp/campaign/", "https://web.archive.org/web/20240712091654id_/https://povo.jp/campaign/", "2565c2b5c386de7867a776346027e53e0c5930aeae755947b0bdb1dd3309a986", "キャンペーン一覧|基本料ゼロから始めるau回線のスマホプラン【公式】povo2.0。保存時点の記録。動的表示・受付期間は要確認。"], ["スターモバイル", "20240718231836", "https://www.starservice.jp/service/mvno/d/", "https://web.archive.org/web/20240718231836id_/https://www.starservice.jp/service/mvno/d/", "2de8e2ff467ca59d05253c79b355a0167f2ae976b2d05f1ba761bf01f5aa59ff", "D1/D2コース – スターサービス株式会社。保存時点の記録。動的表示・受付期間は要確認。"], ["mineo", "20240724100845", "https://mineo.jp/campaign/", "https://web.archive.org/web/20240724100845id_/https://mineo.jp/campaign/", "d0620df5f560aa5508c5d60ecf26e44bbc1816b51ed6df52671006c17d201212", "【2024年7月】キャンペーン|格安スマホ・SIM【mineo(マイネオ)】。保存時点の記録。動的表示・受付期間は要確認。"], ["ペンギンモバイル", "20240815045143", "https://jlba.club/penguin-mobile/price", "https://web.archive.org/web/20240815045143id_/https://jlba.club/penguin-mobile/price", "6d60ada20db8feea9bd81bdd2e3cbb0a3354670c92247d4152163af389af89ea", "料金表 - ペンギンモバイル|一般社団法人全国事業協会。保存時点の記録。動的表示・受付期間は要確認。"], ["だれでもモバイル", "20240915193747", "https://daredemomobile.com/plan/kakeho.php", "https://web.archive.org/web/20240915193747id_/https://daredemomobile.com/plan/kakeho.php", "e5b5b7863def182c15cfb585a8e173224d557657ec88f48d64520c21f8be48b0", "ブラックリストでもスマホが契約できる無制限かけ放題付き格安SIM料金プラン | だれでもモバイル。保存時点の記録。動的表示・受付期間は要確認。"], ["Y!mobile", "20241126201524", "https://www.ymobile.jp/store/lineup/", "https://web.archive.org/web/20241126201524id_/https://www.ymobile.jp/store/lineup/", "f4375ca4d788e2cb2f6d6bbad1c65c867c7134e9c30da0793541ae35371985e8", "製品を探す|オンラインストア|Y!mobile - 格安SIM・スマホはワイモバイルで。保存時点の記録。動的表示・受付期間は要確認。"], ["mineo", "20250911112428", "https://mineo.jp/campaign/", "https://web.archive.org/web/20250911112428id_/https://mineo.jp/campaign/", "6edabc6636a025de67e9de791e012872f56af115fbee734a693e0ebc50f76f49", "【2025年9月】格安スマホ格安SIMのmineoで実施中のキャンペーン|格安スマホ・格安SIM【mineo(マイネオ)】。保存時点の記録。動的表示・受付期間は要確認。"], ["povo", "20250915192717", "https://povo.jp/campaign/", "https://web.archive.org/web/20250915192717id_/https://povo.jp/campaign/", "ef95e0775c3b3e00f01982f2b63433cf3c5b3a2171c1bb35d2c18a4228a33f6e", "キャンペーン一覧 | 基本料ゼロから始めるau回線のスマホプラン【公式】povo2.0。保存時点の記録。動的表示・受付期間は要確認。"], ["Y!mobile", "20250916033431", "https://www.ymobile.jp/lineup/pixel9a/", "https://web.archive.org/web/20250916033431id_/https://www.ymobile.jp/lineup/pixel9a/", "e62393127415a1fc86a9d5c7b736b773ce51e6ff858abfe29da7bd45594999aa", "Google Pixel 9a|スマートフォン|製品|Y!mobile - 格安SIM・スマホはワイモバイルで。保存時点の記録。動的表示・受付期間は要確認。"], ["ペンギンモバイル", "20250916041939", "https://jlba.club/penguin-mobile/price", "https://web.archive.org/web/20250916041939id_/https://jlba.club/penguin-mobile/price", "888fbff40ddc3a7bcc42875d33357c7fa9db7a1ed7fa14e4eb3c3317dca86895", "料金表 - ペンギンモバイル|一般社団法人全国事業協会。保存時点の記録。動的表示・受付期間は要確認。"], ["LINEMO", "20250920124316", "https://www.linemo.jp/campaign/", "https://web.archive.org/web/20250920124316id_/https://www.linemo.jp/campaign/", "daad3cd31c986098e2770e5cc33c6f2117fb9bc2e11317b19ed097ca72ad08bd", "格安SIM/格安スマホ【LINEMO】公式サイト|キャンペーン。保存時点の記録。動的表示・受付期間は要確認。"], ["だれでもモバイル", "20251007175823", "https://daredemomobile.com/plan/kakeho.php", "https://web.archive.org/web/20251007175823id_/https://daredemomobile.com/plan/kakeho.php", "33a49fa3f596c4b23078797ce086579ffa50872cd5e4fb586039d4050d07703e", "ブラックリストでもスマホが契約できる無制限かけ放題付き格安SIM料金プラン | だれでもモバイル。保存時点の記録。動的表示・受付期間は要確認。"], ["mineo", "20251008155723", "https://mineo.jp/campaign/", "https://web.archive.org/web/20251008155723id_/https://mineo.jp/campaign/", "d7d6df1f1dac59013b8f3647b629c8caf1cda1cb2f7ff57cd103a3e1e4873119", "【2025年10月】格安スマホ格安SIMのmineoで実施中のキャンペーン|格安スマホ・格安SIM【mineo(マイネオ)】。保存時点の記録。動的表示・受付期間は要確認。"], ["LIBMO", "20251009024131", "https://www.libmo.jp/campaign/", "https://web.archive.org/web/20251009024131id_/https://www.libmo.jp/campaign/", "155f5eb37e23fe5a2e70829602f0e448814e711c511c0440974a41a5bd216cb5", "キャンペーン情報|ドコモ回線の格安SIM/格安スマホ LIBMO(リブモ)。保存時点の記録。動的表示・受付期間は要確認。"], ["Y!mobile", "20251010161440", "https://www.ymobile.jp/store/", "https://web.archive.org/web/20251010161440id_/https://www.ymobile.jp/store/", "4eb711d62cc1cf2374180dcd6b42446be0877d524672299b1e97ae3a29e8bc62", "オンラインストア|Y!mobile - 格安SIM・スマホはワイモバイルで。保存時点の記録。動的表示・受付期間は要確認。"], ["au", "20251013152125", "https://www.au.com/mobile/campaign/", "https://web.archive.org/web/20251013152125id_/https://www.au.com/mobile/campaign/", "1d9cce79e6d36b0ba9dc556fada407d09a061795fc2679c3edb5e747bb4dac6e", "キャンペーン・割引特典 | スマートフォン・携帯電話 | au。保存時点の記録。動的表示・受付期間は要確認。"], ["SoftBank", "20251013221542", "https://www.softbank.jp/mobile/campaigns/", "https://web.archive.org/web/20251013221542id_/https://www.softbank.jp/mobile/campaigns/", "772c18dff3f407deed4d05bfebad18f72252954acbb08ea60cde608981c0a579", "キャンペーン | スマートフォン・携帯電話 | ソフトバンク。保存時点の記録。動的表示・受付期間は要確認。"], ["ペンギンモバイル", "20251017010808", "https://jlba.club/penguin-mobile/", "https://web.archive.org/web/20251017010808id_/https://jlba.club/penguin-mobile/", "856c7a3cd915c066762006a279a774d2c23bfb13fe39c8ca6bb3399791df1bfc", "ペンギンモバイル|一般社団法人全国事業協会 - 社団法人として最大限の還元を。保存時点の記録。動的表示・受付期間は要確認。"], ["povo", "20251017123923", "https://povo.jp/campaign/", "https://web.archive.org/web/20251017123923id_/https://povo.jp/campaign/", "849420c23d34c3482b84b4370002b3fc68297c18e80d5d14152245e395bd56f1", "キャンペーン一覧 | 基本料ゼロから始めるau回線のスマホプラン【公式】povo2.0。保存時点の記録。動的表示・受付期間は要確認。"], ["スターモバイル", "20251023100948", "https://www.starservice.jp/service/mvno/d/", "https://web.archive.org/web/20251023100948id_/https://www.starservice.jp/service/mvno/d/", "3699d43071dadae13d56b1b6a41274c1c95e0091b2aa3102ca007a79f6378bdc", "D1/D2コース – スターサービス株式会社。保存時点の記録。動的表示・受付期間は要確認。"], ["docomo", "20251107130949", "https://www.docomo.ne.jp/campaign_event/", "https://web.archive.org/web/20251107130949id_/https://www.docomo.ne.jp/campaign_event/", "3f57ac75da192243fd9e2b9ab178219c84e3f46f34011e320423c4d2adc4b6a8", "キャンペーン・特典 | NTTドコモ。保存時点の記録。動的表示・受付期間は要確認。"], ["Y!mobile", "20251109100059", "https://www.ymobile.jp/cp/", "https://web.archive.org/web/20251109100059id_/https://www.ymobile.jp/cp/", "7c436d1704ae014ab88b1bb4cb2316108080229075f67b9fabcdc62965a501cf", "キャンペーン情報|Y!mobile - 格安SIM・スマホはワイモバイルで。保存時点の記録。動的表示・受付期間は要確認。"], ["スターモバイル", "20260208142433", "https://www.starservice.jp/", "https://web.archive.org/web/20260208142433id_/https://www.starservice.jp/", "eafc29e580029a3198afc091269f9ffbd0d244da175ee90b3c018812ff08ca46", "スターサービス株式会社。保存時点の記録。動的表示・受付期間は要確認。"], ["mineo", "20260301003715", "https://mineo.jp/campaign/", "https://web.archive.org/web/20260301003715id_/https://mineo.jp/campaign/", "d79f368d40cd0f388956bd1fc9a246685353448a8239ea37051a46a4989206db", "【2026年3月】格安スマホ格安SIMのmineoで実施中のキャンペーン|格安スマホ・格安SIM【mineo(マイネオ)】。保存時点の記録。動的表示・受付期間は要確認。"]];
index12.push(...[["mineo", "施策", "月額料金割引キャンペーン デュアルタイプ(音声通話+データ通信)・マイピタを新規契約すると3カ月の間、月額基本料金を最大1,188円割引!", "掲載期間", "2022-05-31", "https://web.archive.org/web/20220528021442id_/https://mineo.jp/campaign/", "2022-02-01", "https://web.archive.org/web/20220528021442id_/https://mineo.jp/campaign/"], ["mineo", "施策", "U-NEXTポイントプレゼントキャンペーン 期間中にmineoオプションU-NEXTをお申し込みいただき、翌月もご利用いただくとU-NEXTギフトコード ※1 をプレゼント!", "掲載期間", "2022-05-31", "https://web.archive.org/web/20220528021442id_/https://mineo.jp/campaign/", "2022-03-01", "https://web.archive.org/web/20220528021442id_/https://mineo.jp/campaign/"], ["mineo", "施策", "ウイルスバスター モバイル 月額版(回線オプション)最大2カ月無料キャンペーン 期間中にウイルスバスター モバイル 月額版(回線オプション)をお申し込みいただくと、月額料金297円が最大2カ月無料に!", "掲載期間", "2022-06-30", "https://web.archive.org/web/20220528021442id_/https://mineo.jp/campaign/", "2022-04-01", "https://web.archive.org/web/20220528021442id_/https://mineo.jp/campaign/"], ["mineo", "施策", "パスワードマネージャー 月額版最大2カ月無料キャンペーン 期間中にパスワードマネージャー 月額版をお申し込みいただくと、月額料金165円が最大2カ月無料に!", "掲載期間", "2022-06-30", "https://web.archive.org/web/20220528021442id_/https://mineo.jp/campaign/", "2022-04-01", "https://web.archive.org/web/20220528021442id_/https://mineo.jp/campaign/"], ["mineo", "施策", "月額料金割引キャンペーン 旧料金プランまたはシングルプラン契約中のお客さまがデュアルタイプ(音声通話+データ通信)・マイピタに契約変更すると3カ月の間、月額基本料金を最大1,188円割引!", "掲載期間", "2022-05-31", "https://web.archive.org/web/20220528021442id_/https://mineo.jp/campaign/", "2022-02-01", "https://web.archive.org/web/20220528021442id_/https://mineo.jp/campaign/"], ["mineo", "施策", "マイピタ割引キャンペーン デュアルタイプ(音声通話+データ通信)で新規契約すると最大4カ月間月額110円からご利用いただけます!", "掲載期間", "2023-05-31", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/", "2023-02-01", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/"], ["mineo", "施策", "端末価格割引キャンペーン 他社からの乗り換え(MNP)での新規お申し込みと同時に、対象端末を一括払いで購入いただくと、端末価格が最大15,400円引き!", "掲載期間", "2023-03-31", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/", "2023-02-01", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/"], ["mineo", "施策", "カケホ割! 便利でおトクな通話かけ放題!期間中にお申し込みいただくと、10分かけ放題は最大4カ月間0円で、時間無制限かけ放題は初月無料、翌月から最大3カ月間550円でご利用いただけます。", "掲載期間", "2023-05-31", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/", "2023-02-01", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/"], ["mineo", "施策", "日経電子版 最大2カ月無料キャンペーン 期間中にmineoオプション日経電子版をお申し込みいただいたくと、通常初月無料が最大2カ月無料に!", "掲載期間", "2023-05-07", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/", "2023-02-22", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/"], ["mineo", "施策", "Hulu 12カ月間毎月220円引きキャンペーン 期間中にmineoオプション「Hulu」に登録完了いただくと、初月無料+ご利用開始月から最大11カ月の間220円引きいたします。", "掲載期間", "2023-03-31", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/", "2023-02-01", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/"], ["mineo", "施策", "iPhone端末保証最大3カ月無料キャンペーン 期間中にiPhone 端末を購入と同時にmineo端末安心保証 for iPhoneにご加入いただくと月額料金が最大3カ月無料!", "掲載期間", "2023-03-31", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/", "2023-02-01", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/"], ["mineo", "施策", "マイピタ割引キャンペーン シングルタイプ、マイそく契約中または旧料金プランご利用のお客さまが、デュアルタイプ・マイピタに契約変更すると最大4カ月間月額110円からご利用いただけます!", "掲載期間", "2023-05-31", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/", "2023-02-01", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/"], ["mineo", "施策", "端末価格割引キャンペーン 端末追加購入の際に、対象端末を一括払いで購入いただくと、端末価格が最大9,900円引き! (デュアルタイプをご契約の場合に対象となります。)", "掲載期間", "2023-03-31", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/", "2023-02-01", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/"], ["mineo", "施策", "Hulu 12カ月間毎月220円引きキャンペーン 期間中にmineoオプション「Hulu」に登録完了いただくと、ご利用開始月から最大12カ月の間220円引きいたします。", "掲載期間", "2023-03-31", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/", "2023-02-01", "https://web.archive.org/web/20230328200105id_/https://mineo.jp/campaign/"], ["mineo", "施策", "マイピタまるっと990円キャンペーン 新規ご契約の方 ご利用中の方 マイピタ デュアルタイプ(音声通話+データ通信)のどのコース(基本データ容量)を申し込んでも月額料金が最大6カ月間990円!", "掲載期間", "2024-06-03", "https://web.archive.org/web/20240324163156id_/https://mineo.jp/campaign/", "2024-02-01", "https://web.archive.org/web/20240324163156id_/https://mineo.jp/campaign/"], ["mineo", "施策", "端末価格割引キャンペーン 新規ご契約の方 ご利用中の方 他社からのお乗り換え(MNP)でデュアルタイプ(音声通話+データ通信)のお申し込みと同時に対象端末を一括購入すると端末価格が最大26,400円割引!また、mineoご利用中の方が端末追加時に対象端末を一括購入すると端末価格が最大16,500円割引!", "掲載期間", "2024-03-31", "https://web.archive.org/web/20240324163156id_/https://mineo.jp/campaign/", "2024-02-01", "https://web.archive.org/web/20240324163156id_/https://mineo.jp/campaign/"], ["mineo", "施策", "パスケット110円割引キャンペーン 新規ご契約の方 ご利用中の方 期間中にパスケットをお申し込みいただくと、最大6カ月間無料!", "掲載期間", "2024-06-03", "https://web.archive.org/web/20240324163156id_/https://mineo.jp/campaign/", "2024-02-01", "https://web.archive.org/web/20240324163156id_/https://mineo.jp/campaign/"], ["mineo", "施策", "U-NEXT 最大3カ月分プレゼントキャンペーン 新規ご契約の方 ご利用中の方 期間中にmineoオプション「U-NEXT」に契約完了していただくと、ご利用開始から3カ月間、毎月2,079円をキャッシュバックいたします。 ※", "掲載期間", "2024-03-31", "https://web.archive.org/web/20240324163156id_/https://mineo.jp/campaign/", "2023-12-04", "https://web.archive.org/web/20240324163156id_/https://mineo.jp/campaign/"], ["mineo", "施策", "安心バックアップ最大6カ月無料キャンぺーン 新規ご契約の方 ご利用中の方 期間中に安心バックアップをお申し込みいただくと、通常2カ月無料が最大6カ月無料!", "掲載期間", "2024-05-31", "https://web.archive.org/web/20240324163156id_/https://mineo.jp/campaign/", "2023-12-01", "https://web.archive.org/web/20240324163156id_/https://mineo.jp/campaign/"], ["povo", "施策", "新規加入でデータボーナス100GB(3日間)&抽選でU-NEXTギフトコード 550ポイントをプレゼント!", "掲載期間", "2024-07-22", "https://web.archive.org/web/20240712091654id_/https://povo.jp/campaign/", "2024-07-10", "https://web.archive.org/web/20240712091654id_/https://povo.jp/campaign/"], ["だれでもモバイル", "施策", "かけ放題付きSIMの初月利用料0円・事務手数料5,500円を0円と表示", "保存日（UTC）", "2024-09-15", "https://web.archive.org/web/20240915193747id_/https://daredemomobile.com/plan/kakeho.php", "両項目を同じ表に掲載。独立した特典同士の併用は要確認。", "https://web.archive.org/web/20240915193747id_/https://daredemomobile.com/plan/kakeho.php"], ["だれでもモバイル", "施策", "かけ放題付きSIMの初月利用料0円・事務手数料実質無料（月138円を24カ月相殺、新規のみ）", "保存日（UTC）", "2025-10-07", "https://web.archive.org/web/20251007175823id_/https://daredemomobile.com/plan/kakeho.php", "両項目を同じ表に掲載。独立した特典同士の併用は要確認。", "https://web.archive.org/web/20251007175823id_/https://daredemomobile.com/plan/kakeho.php"], ["mineo", "施策", "2026 春のマイネオ割 新規ご契約の方 ご利用中の方 マイピタ デュアルタイプ(音声通話+データ通信)+パケット放題 Plusを新規お申し込みいただくと月額料金が最大6カ月間660円~! ※1※2", "掲載期間", "2026-06-03", "https://web.archive.org/web/20260301003715id_/https://mineo.jp/campaign/", "2026-02-03", "https://web.archive.org/web/20260301003715id_/https://mineo.jp/campaign/"], ["mineo", "施策", "パケット放題 Plus割引キャンペーン 新規ご契約の方 ご利用中の方 期間中にパケット放題 Plusをお申し込みいただくと、月額料金が最大9カ月間110円! ※1", "掲載期間", "2026-06-03", "https://web.archive.org/web/20260301003715id_/https://mineo.jp/campaign/", "2026-02-03", "https://web.archive.org/web/20260301003715id_/https://mineo.jp/campaign/"]]);
const checks14 = {
  "だれでもモバイル": [
    ["事務手数料実質無料キャンペーン", "初月利用料0円", "かけ放題付きSIMで両方を同じ初期費用欄に掲載。手数料は月138円を24カ月相殺する方式。再契約は対象外。個別の重複適用は明記なし。", "https://web.archive.org/web/20251007175823id_/https://daredemomobile.com/plan/kakeho.php"],
    ["初月利用料0円", "ポイント利用", "ポイント利用規約第3条は組み合わせによる制限を認めています。初月無料との併用は個別確認が必要です。", "https://daredemomobile.com/app/pointstatement.php"]
  ],
  "スターモバイル": [
    ["月額利用料550円割引", "コース変更手数料免除", "FS030W分割購入時の月額値引きと、番号を維持するD1・D2からの変更時に一度限りの免除は別条件。コース変更後の値引き継続は要確認。", "https://www.starservice.jp/pdf/termsImportant.pdf","https://web.archive.org/web/20250613045056id_/https://www.starservice.jp/campaign/user/"]
  ],
  "ペンギンモバイル": [
    ["2名招待で基本料永年無料（SIM）","2名招待で基本料6年間無料（SIM）","同じSIMの新規申込について、永年無料は2025年2月17日13時まで、6年間無料は2月20日13時から。その間は受付停止。世界WiFiや別契約は判定対象外。","https://jlba.club/penguin-mobile/archives/29075"],
    ["4名紹介の基本料金12カ月無料", "プレゼントキャンペーン", "2022年の紹介特典予告と月別のプレゼント告知は別資料。紹介の成立日とプレゼント対象月、重複の制限を確認してください。", "https://jlba.club/penguin-mobile/archives/20106","https://web.archive.org/web/20230928172205id_/https://jlba.club/penguin-mobile/"]
  ],
  "日本通信SIM": [
    ["プランに含まれる無料通話分","通話料の割引","無料通話分はプラン内の通話特典です。別の値引きとして二重に控除できる根拠はありません。","https://nihontsushin.com/contract_notice/TermOfUseNotesPanel_NT-GMVC.pdf"]
  ]
};
function check14(c,a,b,day) {
 const entry=checks14[c]?.find(([x,y])=>(a===x&&b===y)||(b===x&&a===y));
 if(!entry)return;
 const [,,reason,url,...refs]=entry;
 if(url.endsWith("/29075")&&day>="2025-01-31"&&day<="2025-02-28")
   return {state:"併用不可",reason:"受付期間に重なりがありません。"+reason,url};
 return {state:"要確認",reason:"関連資料の記載です。"+reason+" 指定日への適用は未確定です。",url,refs};
}
for(const p of plans){
 if(p.c==="ペンギンモバイル"&&p.snapshotDay&&p.n.startsWith("音声通話付SIM ")){
   p.full14=true;
   p.refs.push("https://jlba.club/penguin-mobile/archives/23979");
   p.note+=" フルカケホは2023年6月1日に2,200円から2,035円へ自動改定。5分・15分の料金は資料取得時点。";
 }
}
for(const [label,fee,voice] of [["さいてきプラン",2178,true],["シェア音声プラン",2508,true],["データプラン",1738,false]]){
 for(const g of [12,14]){
  const amount=fee+(g===14?110:0);
  const versions=[["2021-04-01",[[g,amount]]]];
  if(voice)versions.push(["2021-10-01",[[g,amount-220]]]);
  plans.push({c:"イオンモバイル",n:label+" "+g+"GB",start:"2021-04-01",end:"2022-03-31",keep:false,until:"2022-03-31",versions,
  note:"2022年3月31日に提供終了。既存契約は翌日から20GBへ自動移行。移行後は同種の20GBで確認してください。",
  refs:["https://aeonmobile.jp/amlp/saiteki/","https://aeonmobile.jp/amlp/news_20210812_release/","https://aeonmobile.jp/news/newsrelease220317/"]});
 }
}
plans.push(...[{"c": "NUROモバイル", "n": "かけ放題ジャスト 5分かけ放題プラン", "start": "2023-11-01", "end": "", "versions": [["2023-11-01", [[1, 930]]]], "refs": ["https://prtimes.com/main/html/rd/p/000001417.000000196.html", "https://mobile.nuro.jp/plan/kakeho/"], "note": "月1GB付き。ナビダイヤル等の対象外通話あり。", "call": "国内通話は1回5分まで。時間超過時11円／30秒（手動プレフィックス付与時）。", "neo14": false, "speed": ""}, {"c": "NUROモバイル", "n": "かけ放題ジャスト 10分かけ放題プラン", "start": "2023-11-01", "end": "", "versions": [["2023-11-01", [[1, 1320]]]], "refs": ["https://prtimes.com/main/html/rd/p/000001417.000000196.html", "https://mobile.nuro.jp/plan/kakeho/"], "note": "月1GB付き。ナビダイヤル等の対象外通話あり。", "call": "国内通話は1回10分まで。時間超過時11円／30秒（手動プレフィックス付与時）。", "neo14": false, "speed": ""}, {"c": "NUROモバイル", "n": "かけ放題プラン", "start": "2022-10-13", "end": "", "versions": [["2022-10-13", [[1, 1870]]]], "refs": ["https://prtimes.com/main/html/rd/p/000001375.000000196.html", "https://mobile.nuro.jp/plan/kakeho/"], "note": "月1GB付き。ナビダイヤル等の対象外通話あり。", "call": "対象の国内通話は時間制限なし。", "neo14": false, "speed": ""}, {"c": "NUROモバイル", "n": "NEOプラン", "start": "2021-11-01", "end": "", "versions": [["2021-11-01", [[20, 2699]]], ["2025-03-01", [[35, 2699]]]], "refs": ["https://prtimes.com/main/html/rd/p/000001325.000000196.html", "https://prtimes.com/main/html/rd/p/000001467.000000196.html", "https://mobile.nuro.jp/plan/neoplan/"], "note": "2025年2月28日利用開始分は2月から増量。試算では同日契約を利用開始と仮定します。 2023年3月8日より前はドコモ回線。", "call": "国内通話11円／30秒（一部対象外）", "neo14": true, "speed": "最大1Mbps"}, {"c": "NUROモバイル", "n": "NEOプランW", "start": "2023-03-08", "end": "", "versions": [["2023-03-08", [[40, 3980]]], ["2025-03-01", [[55, 3980]]]], "refs": ["https://prtimes.com/main/html/rd/p/000001391.000000196.html", "https://prtimes.com/main/html/rd/p/000001467.000000196.html", "https://mobile.nuro.jp/plan/neoplan/"], "note": "2025年2月28日利用開始分は2月から増量。試算では同日契約を利用開始と仮定します。", "call": "国内通話11円／30秒（一部対象外）", "neo14": true, "speed": "最大1Mbps"}]);
index12.push(...[["NUROモバイル", "施策", "かけ放題プラン リリース記念特典", "発表日", "2022-10-13", "https://prtimes.com/main/html/rd/p/000001375.000000196.html", "MNPで1GBのかけ放題プランに申し込むと登録事務手数料3,300円引き。", "https://prtimes.com/main/html/rd/p/000001375.000000196.html"], ["NUROモバイル", "施策", "NEOプランW発売記念・PS5抽選5名。音声VS・VM・VLまたはNEO・Wを新規かMNPで申込、4月末までに利用開始し5月上旬の抽選開始まで継続。締切23時59分。", "掲載期間", "2023-03-31", "https://prtimes.com/main/html/rd/p/000001391.000000196.html", "2023-03-08", "https://prtimes.com/main/html/rd/p/000001391.000000196.html"], ["NUROモバイル", "施策", "かけ放題ジャスト 5分・10分 お申し込み特典", "発表日", "2023-11-01", "https://prtimes.com/main/html/rd/p/000001417.000000196.html", "新規・MNPで利用開始月を除く6カ月、基本料を割引。特典期間中または受領まで申込時の基本料を下回るプランに変更せず継続。", "https://prtimes.com/main/html/rd/p/000001417.000000196.html"], ["NUROモバイル", "施策", "バリュープラス 音声VS・VM・VL・VLL お申し込み特典", "発表日", "2023-11-01", "https://prtimes.com/main/html/rd/p/000001417.000000196.html", "新規・MNPで利用開始月を除く6カ月、基本料を割引。特典期間中または受領まで申込時の基本料を下回るプランに変更せず継続。", "https://prtimes.com/main/html/rd/p/000001417.000000196.html"], ["NUROモバイル", "施策", "NEOプラン 20GB お申し込み特典", "発表日", "2023-11-01", "https://prtimes.com/main/html/rd/p/000001417.000000196.html", "新規・MNPで利用開始月を除く8カ月目に11,000円還元。特典期間中または受領まで申込時の基本料を下回るプランに変更せず継続。", "https://prtimes.com/main/html/rd/p/000001417.000000196.html"], ["NUROモバイル", "施策", "NEOプランW 40GB お申し込み特典", "発表日", "2023-11-01", "https://prtimes.com/main/html/rd/p/000001417.000000196.html", "新規・MNPで利用開始月を除く8カ月目に15,000円還元。特典期間中または受領まで申込時の基本料を下回るプランに変更せず継続。", "https://prtimes.com/main/html/rd/p/000001417.000000196.html"], ["NUROモバイル", "施策", "NEOプラン35GB お乗り換え特典", "発表日", "2025-02-28", "https://prtimes.com/main/html/rd/p/000001467.000000196.html", "3月1日からMNPで3カ月間月額480円。特典中は申込時の月額基本料を下回るプランに変更せず継続。", "https://prtimes.com/main/html/rd/p/000001467.000000196.html"], ["NUROモバイル", "施策", "NEOプラン35GB 月額基本料金1年間分プレゼント抽選1名。新規・MNP、4月15日までに利用開始し受領まで料金を下げず継続。締切23時59分。発表額23,032円と通常額11カ月分は不一致、要確認。", "掲載期間", "2025-03-31", "https://prtimes.com/main/html/rd/p/000001467.000000196.html", "2025-03-01", "https://prtimes.com/main/html/rd/p/000001467.000000196.html"]]);
// V15 sources
const wayback15=[
 [
  "スターモバイル",
  "20250915163440",
  "https://www.starservice.jp/",
  "https://web.archive.org/web/20250915163440id_/https://www.starservice.jp/",
  "8c93c4029c33654cea75693272e549de094b30e09ec2427ea5aedfc270ef1004",
  "会社トップ。割引規約なし"
 ],
 [
  "日本通信SIM",
  "20250911215342",
  "https://www.nihontsushin.com/",
  "https://web.archive.org/web/20250911215342id_/https://www.nihontsushin.com/",
  "2939faa3b8e078b6da853c5e2e9bff673ce2d57b791a0f462d199e2bf90f8d8b",
  "通話料値下げを一時的な割引と区別"
 ],
 [
  "povo",
  "20260309000226",
  "https://povo.jp/campaign/",
  "https://web.archive.org/web/20260309000226id_/https://povo.jp/campaign/",
  "9cb76cee62fc321dd20e3e51b13f088e52fb40a8f57c0476636ca4aab7b8951c",
  "キャンペーン一覧。動的明細は復元できず"
 ],
 [
  "だれでもモバイル",
  "20260307190141",
  "https://daredemomobile.com/",
  "https://web.archive.org/web/20260307190141id_/https://daredemomobile.com/",
  "38d4b3ce4ebf311c8e3d62c09a66aaa0ede4717c88ebc18af52c9077e89a56ef",
  "トップページ。重複適用の明記なし"
 ],
 [
  "日本通信SIM",
  "20260309061714",
  "https://www.nihontsushin.com/",
  "https://web.archive.org/web/20260309061714id_/https://www.nihontsushin.com/",
  "64be2a65cfe64d69d33041e29447c9d4212f158ec195b761a4d7f121b8982acd",
  "通話料の値下げはキャンペーンではない旨を掲載"
 ],
 [
  "ペンギンモバイル",
  "20240913041149",
  "https://jlba.club/penguin-mobile/images/price/price_list.png",
  "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png",
  "aad0c99d5c84c46a4a282cd610bed74f53aff5e31ac194a0987420df51b39373",
  "公式料金表画像。SIM3種×5容量と通話オプションを照合"
 ],
 [
  "だれでもモバイル",
  "20241208145906",
  "https://daredemomobile.com/plan/10minkakeho.php",
  "https://web.archive.org/web/20241208145906id_/https://daredemomobile.com/plan/10minkakeho.php",
  "22157af445407c2e26363573fc435b8f3931d439f37b33515f2e952c9ed45ff5",
  "電話10分かけ放題の5容量と初期費用欄を確認"
 ]
];
const fees15=[
 [
  "だれでもモバイル",
  "かけ放題付きSIM 1GB",
  [
   [
    1,
    3300
   ]
  ],
  "",
  "2024-09-15",
  "当時の月額と初期費用欄を照合。新規と再契約の扱いに注意。初月無料・手数料の併用は要確認。",
  [
   "https://web.archive.org/web/20240915193747id_/https://daredemomobile.com/plan/kakeho.php"
  ]
 ],
 [
  "だれでもモバイル",
  "かけ放題付きSIM 3GB",
  [
   [
    3,
    5500
   ]
  ],
  "",
  "2024-09-15",
  "当時の月額と初期費用欄を照合。新規と再契約の扱いに注意。初月無料・手数料の併用は要確認。",
  [
   "https://web.archive.org/web/20240915193747id_/https://daredemomobile.com/plan/kakeho.php"
  ]
 ],
 [
  "だれでもモバイル",
  "かけ放題付きSIM 5GB",
  [
   [
    5,
    6160
   ]
  ],
  "",
  "2024-09-15",
  "当時の月額と初期費用欄を照合。新規と再契約の扱いに注意。初月無料・手数料の併用は要確認。",
  [
   "https://web.archive.org/web/20240915193747id_/https://daredemomobile.com/plan/kakeho.php"
  ]
 ],
 [
  "だれでもモバイル",
  "かけ放題付きSIM 7GB",
  [
   [
    7,
    7040
   ]
  ],
  "",
  "2024-09-15",
  "当時の月額と初期費用欄を照合。新規と再契約の扱いに注意。初月無料・手数料の併用は要確認。",
  [
   "https://web.archive.org/web/20240915193747id_/https://daredemomobile.com/plan/kakeho.php"
  ]
 ],
 [
  "だれでもモバイル",
  "かけ放題付きSIM 10GB",
  [
   [
    10,
    7810
   ]
  ],
  "",
  "2024-09-15",
  "当時の月額と初期費用欄を照合。新規と再契約の扱いに注意。初月無料・手数料の併用は要確認。",
  [
   "https://web.archive.org/web/20240915193747id_/https://daredemomobile.com/plan/kakeho.php"
  ]
 ],
 [
  "だれでもモバイル",
  "かけ放題付きSIM 20GB",
  [
   [
    20,
    11110
   ]
  ],
  "",
  "2024-09-15",
  "当時の月額と初期費用欄を照合。新規と再契約の扱いに注意。初月無料・手数料の併用は要確認。",
  [
   "https://web.archive.org/web/20240915193747id_/https://daredemomobile.com/plan/kakeho.php"
  ]
 ],
 [
  "J:COM MOBILE",
  "Aプラン SU 1GB",
  [
   [
    1,
    1078
   ]
  ],
  "2023-02-21",
  "",
  "eSIMのAプランSU。提供開始は10時。発表資料の税抜料金表と約款の税込額を照合。個別の課金開始はプロファイルの利用可能日等で確認。",
  [
   "https://newsreleases.jcom.co.jp/files/2023/02/2023022101.pdf",
   "https://www.jcom.co.jp/service/mobile/device/sim/esim/",
   "https://group-companies.jcom.co.jp/sites/default/files/group-companies/common/yakkan/92350/yakkan_jcom_mobile_ap_92350.pdf",
   "https://group-companies.jcom.co.jp/sites/default/files/group-companies/common/yakkan/92349/juusetsu_mobile_92349.pdf"
  ]
 ],
 [
  "J:COM MOBILE",
  "Aプラン SU 5GB",
  [
   [
    5,
    1628
   ]
  ],
  "2023-02-21",
  "",
  "eSIMのAプランSU。提供開始は10時。発表資料の税抜料金表と約款の税込額を照合。個別の課金開始はプロファイルの利用可能日等で確認。",
  [
   "https://newsreleases.jcom.co.jp/files/2023/02/2023022101.pdf",
   "https://www.jcom.co.jp/service/mobile/device/sim/esim/",
   "https://group-companies.jcom.co.jp/sites/default/files/group-companies/common/yakkan/92350/yakkan_jcom_mobile_ap_92350.pdf",
   "https://group-companies.jcom.co.jp/sites/default/files/group-companies/common/yakkan/92349/juusetsu_mobile_92349.pdf"
  ]
 ],
 [
  "J:COM MOBILE",
  "Aプラン SU 10GB",
  [
   [
    10,
    2178
   ]
  ],
  "2023-02-21",
  "",
  "eSIMのAプランSU。提供開始は10時。発表資料の税抜料金表と約款の税込額を照合。個別の課金開始はプロファイルの利用可能日等で確認。",
  [
   "https://newsreleases.jcom.co.jp/files/2023/02/2023022101.pdf",
   "https://www.jcom.co.jp/service/mobile/device/sim/esim/",
   "https://group-companies.jcom.co.jp/sites/default/files/group-companies/common/yakkan/92350/yakkan_jcom_mobile_ap_92350.pdf",
   "https://group-companies.jcom.co.jp/sites/default/files/group-companies/common/yakkan/92349/juusetsu_mobile_92349.pdf"
  ]
 ],
 [
  "J:COM MOBILE",
  "Aプラン SU 20GB",
  [
   [
    20,
    2728
   ]
  ],
  "2023-02-21",
  "",
  "eSIMのAプランSU。提供開始は10時。発表資料の税抜料金表と約款の税込額を照合。個別の課金開始はプロファイルの利用可能日等で確認。",
  [
   "https://newsreleases.jcom.co.jp/files/2023/02/2023022101.pdf",
   "https://www.jcom.co.jp/service/mobile/device/sim/esim/",
   "https://group-companies.jcom.co.jp/sites/default/files/group-companies/common/yakkan/92350/yakkan_jcom_mobile_ap_92350.pdf",
   "https://group-companies.jcom.co.jp/sites/default/files/group-companies/common/yakkan/92349/juusetsu_mobile_92349.pdf"
  ]
 ],
 [
  "ペンギンモバイル",
  "データ専用 5GB",
  [
   [
    5,
    990
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "データ＋SMS 5GB",
  [
   [
    5,
    1155
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "音声通話付SIM 5GB",
  [
   [
    5,
    1760
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "データ専用 24GB",
  [
   [
    24,
    1628
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "データ＋SMS 24GB",
  [
   [
    24,
    1793
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "音声通話付SIM 24GB",
  [
   [
    24,
    2178
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "データ専用 30GB",
  [
   [
    30,
    2728
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "データ＋SMS 30GB",
  [
   [
    30,
    2893
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "音声通話付SIM 30GB",
  [
   [
    30,
    3278
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "データ専用 40GB",
  [
   [
    40,
    3696
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "データ＋SMS 40GB",
  [
   [
    40,
    3861
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "音声通話付SIM 40GB",
  [
   [
    40,
    4246
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "データ専用 120GB",
  [
   [
    120,
    4796
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "データ＋SMS 120GB",
  [
   [
    120,
    4961
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "ペンギンモバイル",
  "音声通話付SIM 120GB",
  [
   [
    120,
    5346
   ]
  ],
  "",
  "2024-09-13",
  "2024年9月の保存料金表で同額を確認。適用開始日は未確認。",
  [
   "https://web.archive.org/web/20240913041149id_/https://jlba.club/penguin-mobile/images/price/price_list.png"
  ]
 ],
 [
  "HISモバイル",
  "データステッププラン 1GB",
  [
   [
    1,
    490
   ]
  ],
  "",
  "2021-06-28",
  "6月28日13時開始の発表資料にデータ専用・SMS付きの料金表も掲載。各タイプ単独の適用開始時刻は明記なし。既存会員の変更受付は7月30日から。",
  [
   "https://www.his.co.jp/assets/n_gr_20210628.pdf",
   "https://his-mobile.com/news20210727.html"
  ]
 ],
 [
  "HISモバイル",
  "データステッププラン 3GB",
  [
   [
    3,
    620
   ]
  ],
  "",
  "2021-06-28",
  "6月28日13時開始の発表資料にデータ専用・SMS付きの料金表も掲載。各タイプ単独の適用開始時刻は明記なし。既存会員の変更受付は7月30日から。",
  [
   "https://www.his.co.jp/assets/n_gr_20210628.pdf",
   "https://his-mobile.com/news20210727.html"
  ]
 ],
 [
  "HISモバイル",
  "データステッププラン 5GB",
  [
   [
    5,
    1020
   ]
  ],
  "",
  "2021-06-28",
  "6月28日13時開始の発表資料にデータ専用・SMS付きの料金表も掲載。各タイプ単独の適用開始時刻は明記なし。既存会員の変更受付は7月30日から。",
  [
   "https://www.his.co.jp/assets/n_gr_20210628.pdf",
   "https://his-mobile.com/news20210727.html"
  ]
 ],
 [
  "HISモバイル",
  "データステッププラン 7GB",
  [
   [
    7,
    1320
   ]
  ],
  "",
  "2021-06-28",
  "6月28日13時開始の発表資料にデータ専用・SMS付きの料金表も掲載。各タイプ単独の適用開始時刻は明記なし。既存会員の変更受付は7月30日から。",
  [
   "https://www.his.co.jp/assets/n_gr_20210628.pdf",
   "https://his-mobile.com/news20210727.html"
  ]
 ],
 [
  "HISモバイル",
  "データステッププラン 10GB",
  [
   [
    10,
    1620
   ]
  ],
  "",
  "2021-06-28",
  "6月28日13時開始の発表資料にデータ専用・SMS付きの料金表も掲載。各タイプ単独の適用開始時刻は明記なし。既存会員の変更受付は7月30日から。",
  [
   "https://www.his.co.jp/assets/n_gr_20210628.pdf",
   "https://his-mobile.com/news20210727.html"
  ]
 ],
 [
  "HISモバイル",
  "SMSデータステッププラン 1GB",
  [
   [
    1,
    520
   ]
  ],
  "",
  "2021-06-28",
  "6月28日13時開始の発表資料にデータ専用・SMS付きの料金表も掲載。各タイプ単独の適用開始時刻は明記なし。既存会員の変更受付は7月30日から。",
  [
   "https://www.his.co.jp/assets/n_gr_20210628.pdf",
   "https://his-mobile.com/news20210727.html"
  ]
 ],
 [
  "HISモバイル",
  "SMSデータステッププラン 3GB",
  [
   [
    3,
    750
   ]
  ],
  "",
  "2021-06-28",
  "6月28日13時開始の発表資料にデータ専用・SMS付きの料金表も掲載。各タイプ単独の適用開始時刻は明記なし。既存会員の変更受付は7月30日から。",
  [
   "https://www.his.co.jp/assets/n_gr_20210628.pdf",
   "https://his-mobile.com/news20210727.html"
  ]
 ],
 [
  "HISモバイル",
  "SMSデータステッププラン 5GB",
  [
   [
    5,
    1150
   ]
  ],
  "",
  "2021-06-28",
  "6月28日13時開始の発表資料にデータ専用・SMS付きの料金表も掲載。各タイプ単独の適用開始時刻は明記なし。既存会員の変更受付は7月30日から。",
  [
   "https://www.his.co.jp/assets/n_gr_20210628.pdf",
   "https://his-mobile.com/news20210727.html"
  ]
 ],
 [
  "HISモバイル",
  "SMSデータステッププラン 7GB",
  [
   [
    7,
    1450
   ]
  ],
  "",
  "2021-06-28",
  "6月28日13時開始の発表資料にデータ専用・SMS付きの料金表も掲載。各タイプ単独の適用開始時刻は明記なし。既存会員の変更受付は7月30日から。",
  [
   "https://www.his.co.jp/assets/n_gr_20210628.pdf",
   "https://his-mobile.com/news20210727.html"
  ]
 ],
 [
  "HISモバイル",
  "SMSデータステッププラン 10GB",
  [
   [
    10,
    1750
   ]
  ],
  "",
  "2021-06-28",
  "6月28日13時開始の発表資料にデータ専用・SMS付きの料金表も掲載。各タイプ単独の適用開始時刻は明記なし。既存会員の変更受付は7月30日から。",
  [
   "https://www.his.co.jp/assets/n_gr_20210628.pdf",
   "https://his-mobile.com/news20210727.html"
  ]
 ],
 [
  "スターモバイル",
  "D1コース",
  [
   [
    120,
    5346
   ]
  ],
  "",
  "2024-03-01",
  "両コースとも月5,346円の掲載を確認。D1は1日4GB、D2は1日1.5GB。",
  [
   "https://web.archive.org/web/20240301234932id_/https://www.starservice.jp/service/mvno/d/"
  ]
 ],
 [
  "スターモバイル",
  "D2コース",
  [
   [
    45,
    5346
   ]
  ],
  "",
  "2024-03-01",
  "両コースとも月5,346円の掲載を確認。D1は1日4GB、D2は1日1.5GB。",
  [
   "https://web.archive.org/web/20240301234932id_/https://www.starservice.jp/service/mvno/d/"
  ]
 ],
 [
  "だれでもモバイル",
  "電話10分かけ放題プラン 1GB",
  [
   [
    1,
    1990
   ]
  ],
  "",
  "2024-12-08",
  "当時の月額と初期費用欄を照合。新規と再契約の扱いに注意。初月無料・手数料の併用は要確認。",
  [
   "https://web.archive.org/web/20241208145906id_/https://daredemomobile.com/plan/10minkakeho.php"
  ]
 ],
 [
  "だれでもモバイル",
  "電話10分かけ放題プラン 3GB",
  [
   [
    3,
    3700
   ]
  ],
  "",
  "2024-12-08",
  "当時の月額と初期費用欄を照合。新規と再契約の扱いに注意。初月無料・手数料の併用は要確認。",
  [
   "https://web.archive.org/web/20241208145906id_/https://daredemomobile.com/plan/10minkakeho.php"
  ]
 ],
 [
  "だれでもモバイル",
  "電話10分かけ放題プラン 5GB",
  [
   [
    5,
    4500
   ]
  ],
  "",
  "2024-12-08",
  "当時の月額と初期費用欄を照合。新規と再契約の扱いに注意。初月無料・手数料の併用は要確認。",
  [
   "https://web.archive.org/web/20241208145906id_/https://daredemomobile.com/plan/10minkakeho.php"
  ]
 ],
 [
  "だれでもモバイル",
  "電話10分かけ放題プラン 10GB",
  [
   [
    10,
    6100
   ]
  ],
  "",
  "2024-12-08",
  "当時の月額と初期費用欄を照合。新規と再契約の扱いに注意。初月無料・手数料の併用は要確認。",
  [
   "https://web.archive.org/web/20241208145906id_/https://daredemomobile.com/plan/10minkakeho.php"
  ]
 ],
 [
  "だれでもモバイル",
  "電話10分かけ放題プラン 20GB",
  [
   [
    20,
    8700
   ]
  ],
  "",
  "2024-12-08",
  "当時の月額と初期費用欄を照合。新規と再契約の扱いに注意。初月無料・手数料の併用は要確認。",
  [
   "https://web.archive.org/web/20241208145906id_/https://daredemomobile.com/plan/10minkakeho.php"
  ]
 ]
];
const press15=[
 [
  "UQ mobile",
  "割引",
  "「自宅セット割」「家族セット割」の対象条件を拡大",
  "発表日",
  "2025-07-01",
  "https://www.uqwimax.jp/information/202507011.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.uqwimax.jp/information/2025.html"
 ],
 [
  "UQ mobile",
  "施策",
  "UQ mobile、10周年記念キャンペーンを2月28日まで開催 ~抽選で1,000名さまに総額100万円分があたる~",
  "掲載期間",
  "2025-02-28",
  "https://www.uqwimax.jp/information/202501171.html",
  "2025-01-17",
  "https://www.uqwimax.jp/information/2025.html"
 ],
 [
  "UQ mobile",
  "施策",
  "UQ mobile、抽選で3,300名さまに330ポイントがあたるキャンペーンを実施 ~「コミコミプラン+」をご契約中のお客さまは当選確率が3倍~",
  "掲載期間",
  "2025-01-14",
  "https://www.uqwimax.jp/information/202412162.html",
  "2024-12-16",
  "https://www.uqwimax.jp/information/2024.html"
 ],
 [
  "UQ mobile",
  "施策",
  "au Style/auショップ/UQスポット来店でおトクなキャンペーンを実施 ~1,000万Pontaポイント山分けと、先着8万名さまにネスカフェ ゴールドブレンド スティックコーヒーをプレゼント~",
  "掲載期間",
  "2024-12-01",
  "https://www.uqwimax.jp/information/202410171.html",
  "2024-10-18",
  "https://www.uqwimax.jp/information/2024.html"
 ],
 [
  "UQ mobile",
  "施策",
  "UQ mobile、契約数が1,000万回線を突破 ~抽選で1,000名さまにau PAY ギフトカード1,000円分があたるキャンペーンを実施~",
  "掲載期間",
  "2024-08-31",
  "https://www.uqwimax.jp/information/202407181.html",
  "2024-07-19",
  "https://www.uqwimax.jp/information/2024.html"
 ],
 [
  "UQ mobile",
  "施策",
  "SIMのみ契約で最大20,000円相当還元などの「大還元祭!」を実施",
  "発表日",
  "2024-07-12",
  "https://www.uqwimax.jp/information/202407121.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.uqwimax.jp/information/2024.html"
 ],
 [
  "UQ mobile",
  "施策",
  "UQ mobile、月額3,828円で30GB使えるキャンペーンを実施 ~「コミコミプラン」のデータ増量が10GBに~",
  "発表日",
  "2024-06-25",
  "https://www.uqwimax.jp/information/202406253.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.uqwimax.jp/information/2024.html"
 ],
 [
  "UQ mobile",
  "施策",
  "UQ mobile、スマホをおトクに購入できる「スマホトクするプログラム」を6月3日から提供開始",
  "発表日",
  "2024-05-28",
  "https://www.uqwimax.jp/information/202405281.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.uqwimax.jp/information/2024.html"
 ],
 [
  "UQ mobile",
  "施策",
  "UQ mobile、Amazonプライムが3カ月間ついてくるキャンペーン開催",
  "発表日",
  "2023-05-22",
  "https://www.uqwimax.jp/information/202305221.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.uqwimax.jp/information/2023.html"
 ],
 [
  "UQ mobile",
  "施策",
  "auとUQ mobile、Netflixを1カ月間無料提供",
  "発表日",
  "2023-05-09",
  "https://www.uqwimax.jp/information/202305091.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.uqwimax.jp/information/2023.html"
 ],
 [
  "UQ mobile",
  "施策",
  "UQ mobile、auかんたん決済利用で最大1,000ポイント還元",
  "掲載期間",
  "2023-05-21",
  "https://www.uqwimax.jp/information/202304201.html",
  "2023-04-21",
  "https://www.uqwimax.jp/information/2023.html"
 ],
 [
  "UQ mobile",
  "施策",
  "auかんたん決済、UQ mobileとpovoでの利用で300万ポイント山分けキャンペーン開催",
  "掲載期間",
  "2023-02-28",
  "https://www.uqwimax.jp/information/202301301.html",
  "2023-02-01",
  "https://www.uqwimax.jp/information/2023.html"
 ],
 [
  "UQ mobile",
  "施策",
  "UQ mobile、はじめての「auかんたん決済」利用で 合計最大8,000ポイントがあたるキャンペーン開催 ~はじめての利用で最大1,000ポイントの還元と、7,000ポイントがあたる抽選を同時開催~",
  "掲載期間",
  "2022-12-26",
  "https://www.uqwimax.jp/information/202211211.html",
  "2022-11-25",
  "https://www.uqwimax.jp/information/2022.html"
 ],
 [
  "UQ mobile",
  "施策",
  "UQ mobile、月間データ容量を最大5GB追加する「増量オプションII」の無料キャンペーンを実施",
  "発表日",
  "2022-11-16",
  "https://www.uqwimax.jp/information/202211162.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.uqwimax.jp/information/2022.html"
 ],
 [
  "UQ mobile",
  "施策",
  "UQ mobile、音声定額通話オプション「通話放題」「通話放題ライト」を提供開始~月額440円の「電話きほんパック」も無料で利用可能~",
  "発表日",
  "2022-11-16",
  "https://www.uqwimax.jp/information/202211161.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.uqwimax.jp/information/2022.html"
 ],
 [
  "UQ mobile",
  "施策",
  "UQ mobile、「auかんたん決済」3,000円以上のお支払いで450Pontaポイントがもらえるキャンペーン開催~3,000円で最大15%還元。Amazon.co.jp、メルカリなどオンライン支払いを便利に~",
  "掲載期間",
  "2022-07-31",
  "https://www.uqwimax.jp/information/202206281.html",
  "2022-07-01",
  "https://www.uqwimax.jp/information/2022.html"
 ],
 [
  "UQ mobile",
  "施策",
  "UQ mobile、DAZNを3カ月間無料で提供",
  "発表日",
  "2022-02-21",
  "https://www.uqwimax.jp/information/202202211.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.uqwimax.jp/information/2022.html"
 ],
 [
  "docomo",
  "施策",
  "「dバリューパス」に新たな特典を追加 -「 Uber 」や「 Uber Eats 」、「LUUP」でご利用になれる特典が追加!さらに、「デイリーチャンス」の拡充、サービス画面のリニューアルも実施-",
  "発表日",
  "2026-10-30",
  "https://www.docomo.ne.jp/info/news_release/2026/10/30_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2026"
 ],
 [
  "ahamo",
  "割引",
  "「ahamo」をリニューアル、「ドコモ mini2」「ドコモ MAX 60歳以上割」の提供を開始、および一部料金プランの月額料金を改定",
  "発表日",
  "2026-09-25",
  "https://www.docomo.ne.jp/info/news_release/2026/09/25_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2026"
 ],
 [
  "docomo",
  "割引",
  "15歳以下のスマホデビューを応援する料金プラン「ドコモ スマホデビュープラン U15」と、そのご家族までおトクになる割引「ドコモ 親子割」の提供を開始",
  "発表日",
  "2026-08-06",
  "https://www.docomo.ne.jp/info/news_release/2026/08/06_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2026"
 ],
 [
  "docomo",
  "施策",
  "「爆アゲ セレクション」に、新たに「Apple One」を追加 -「ドコモ MAX」「ドコモ ポイ活 MAX」「ドコモ ポイ活 20」「ahamo」「eximo」「ギガホ」をご契約ならおトクに使える!毎月dポイントを最大10%還元-",
  "発表日",
  "2026-02-16",
  "https://www.docomo.ne.jp/info/news_release/2026/02/16_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2025"
 ],
 [
  "docomo",
  "施策",
  "日々の生活をより便利でお得にする「dバリューパス」の提供を開始 -「スゴ得コンテンツ」をリニューアルし、提供するクーポンや特典を拡充-",
  "発表日",
  "2025-12-22",
  "https://www.docomo.ne.jp/info/news_release/2025/12/22_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2025"
 ],
 [
  "docomo",
  "施策",
  "「ドコモ MAX」「ドコモ ポイ活 MAX」の「選べる特典」に「Lemino」「dアニメストア」を追加 -業界トップクラスのスポーツ、アニメ、音楽映像が、追加料金なしで楽しめる!さらに限定ライブ先行販売などの「特別な体験価値」も提供!-",
  "発表日",
  "2025-11-04",
  "https://www.docomo.ne.jp/info/news_release/2025/11/04_02.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2025"
 ],
 [
  "docomo",
  "割引",
  "22歳以下なら「ドコモ MAX」がおトクにご利用になれる「ドコモU22割」の提供を開始 -「ドコモ MAX」の月額料金が最大7か月間、「ドコモU22割」を含む各種割引の適用で0円から利用可能!-",
  "発表日",
  "2025-10-28",
  "https://www.docomo.ne.jp/info/news_release/2025/10/28_00.html",
  "11月27日からU22割を開始。同日以降のU29割新規申込は23～29歳。既適用者は継続。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2025"
 ],
 [
  "docomo",
  "施策",
  "「爆アゲ セレクション」の還元率を改定 -「ドコモ MAX」「ドコモ ポイ活 MAX」をご契約なら引き続き毎月最大25%のdポイントを還元-",
  "発表日",
  "2025-10-09",
  "https://www.docomo.ne.jp/info/news_release/2025/10/09_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2025"
 ],
 [
  "docomo",
  "割引",
  "29歳以下のお客さまが対象!「ドコモU29割」の提供を開始 -「ドコモ MAX」の月額料金が最大3か月間、「ドコモU29割」を含む各種割引の適用で0円から利用可能-",
  "発表日",
  "2025-08-29",
  "https://www.docomo.ne.jp/info/news_release/2025/08/29_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2025"
 ],
 [
  "docomo",
  "料金・サービス",
  "NBAの試合が「ドコモ MAX」「ドコモ ポイ活 MAX」ご利用のお客さまなら追加料金なしで視聴可能! -世界最高峰のバスケットボールの熱戦がドコモで見られる!-",
  "発表日",
  "2025-08-05",
  "https://www.docomo.ne.jp/info/news_release/2025/08/05_01.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2025"
 ],
 [
  "docomo",
  "施策",
  "「爆アゲ セレクション」に、新たに「Google One」を追加 -「ドコモ MAX」「ドコモ ポイ活」「ahamo」「eximo」「ギガホ」をご契約ならおトクに使える!毎月dポイントを20%還元-",
  "発表日",
  "2025-07-23",
  "https://www.docomo.ne.jp/info/news_release/2025/07/23_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2025"
 ],
 [
  "docomo",
  "割引",
  "「ドコモU18割」の新規受付を終了",
  "発表日",
  "2025-04-25",
  "https://www.docomo.ne.jp/info/news_release/2025/04/25_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2025"
 ],
 [
  "docomo",
  "料金・サービス",
  "お客さまのさまざまなニーズにお応えする新料金プラン「ドコモ MAX」「ドコモ ポイ活 MAX」「ドコモ ポイ活 20」「ドコモ mini」を提供開始 ‐ドコモならではのバリューを提供するプランに一新-",
  "発表日",
  "2025-04-24",
  "https://www.docomo.ne.jp/info/news_release/2025/04/24_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2025"
 ],
 [
  "docomo",
  "料金・サービス",
  "ドコモの新料金プラン「ドコモ MAX」、「ドコモ ポイ活 MAX」で「DAZN for docomo」が追加料金0円で見放題に! -ドコモとDAZN Japanが協業し、お客さまに楽しい、驚きの体験を届ける!-",
  "発表日",
  "2025-04-24",
  "https://www.docomo.ne.jp/info/news_release/2025/04/24_01.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2025"
 ],
 [
  "docomo",
  "料金・サービス",
  "「home 5G プラン」の月額料金改定について",
  "発表日",
  "2025-03-31",
  "https://www.docomo.ne.jp/info/news_release/2025/03/31_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2024"
 ],
 [
  "docomo",
  "施策",
  "「dカード GOLD U」の提供を開始 -クレジットカードデビューに最適!29歳以下のための特典満載のゴールドカード-",
  "発表日",
  "2025-02-27",
  "https://www.docomo.ne.jp/info/news_release/2025/02/27_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2024"
 ],
 [
  "docomo",
  "割引",
  "ドコモU18割 新規受付期間（受付終了告知と照合）",
  "掲載期間",
  "2025-06-02",
  "https://www.docomo.ne.jp/info/news_release/2024/12/19_00.html",
  "2024-12-20",
  "https://www.docomo.ne.jp/info/news_release/2025/04/25_00.html"
 ],
 [
  "docomo",
  "施策",
  "「爆アゲ セレクション」対象サービス「Netflix」の月額料金改定について",
  "発表日",
  "2024-12-17",
  "https://www.docomo.ne.jp/info/news_release/2024/12/17_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2024"
 ],
 [
  "docomo",
  "施策",
  "「爆アゲ セレクション」に、新たに「デジタル版『週刊少年ジャンプ』定期購読」を追加 -「eximo」「ahamo」「ギガホ」をご契約ならおトクに使える!毎月dポイントを20%還元-",
  "発表日",
  "2024-11-28",
  "https://www.docomo.ne.jp/info/news_release/2024/11/28_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2024"
 ],
 [
  "docomo",
  "料金・サービス",
  "ドコモポイ活プラン「eximo ポイ活」の提供を開始 -dカードのご利用でdポイントがもっとたまる!もっとつかえる!ギガ無制限の新料金プランが登場-",
  "発表日",
  "2024-07-31",
  "https://www.docomo.ne.jp/info/news_release/2024/07/31_01.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2024"
 ],
 [
  "docomo",
  "施策",
  "ドコモとAmazonがdポイントおよびAmazonプライムに関する協業を開始 -dポイントがAmazonでのお買物でたまる!つかえる! ドコモを通じてAmazonプライムにご登録いただくとdポイントが毎月120ポイント還元-",
  "発表日",
  "2024-04-10",
  "https://www.docomo.ne.jp/info/news_release/2024/04/10_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2024"
 ],
 [
  "docomo",
  "料金・サービス",
  "「ドコモポイ活プラン」の提供を開始 -「ahamo ポイ活」または「eximo ポイ活」のご契約で、dポイントがもっとたまる!もっとつかえる!-",
  "発表日",
  "2024-03-21",
  "https://www.docomo.ne.jp/info/news_release/2024/03/21_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2023"
 ],
 [
  "docomo",
  "施策",
  "「爆アゲ セレクション」対象サービス 「Apple Arcade」のご利用料金改定について",
  "発表日",
  "2023-12-01",
  "https://www.docomo.ne.jp/info/news_release/2023/12/01_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2023"
 ],
 [
  "docomo",
  "料金・サービス",
  "「データプラス」のペア回線に「ahamo」を追加",
  "発表日",
  "2023-10-12",
  "https://www.docomo.ne.jp/info/news_release/2023/10/12_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2023"
 ],
 [
  "docomo",
  "施策",
  "「爆アゲ セレクション」対象サービスの「YouTube Premium」のご利用料金改定について",
  "発表日",
  "2023-09-28",
  "https://www.docomo.ne.jp/info/news_release/2023/09/28_01.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2023"
 ],
 [
  "docomo",
  "施策",
  "「爆アゲ セレクション」に、「Apple Arcade」が新たに追加 -「eximo」「ahamo」「ギガホ」をご契約ならおトクに使える!毎月dポイントを10%還元-",
  "発表日",
  "2023-08-31",
  "https://www.docomo.ne.jp/info/news_release/2023/08/31_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2023"
 ],
 [
  "docomo",
  "施策",
  "「いつでもカエドキプログラム+」の提供を開始 -1年ごとにおトクに最新機種へかえられる特典が新登場-",
  "発表日",
  "2023-08-22",
  "https://www.docomo.ne.jp/info/news_release/2023/08/22_01.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2023"
 ],
 [
  "docomo",
  "料金・サービス",
  "新料金プラン「irumo」の提供開始 -データ利用量が少なく低廉な料金をお求めのお客さまに最適なプランが登場-",
  "発表日",
  "2023-06-20",
  "https://www.docomo.ne.jp/info/news_release/2023/06/20_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2023"
 ],
 [
  "docomo",
  "料金・サービス",
  "新料金プラン「eximo」の提供開始 -小容量から無制限のデータ利用まで多様なニーズに応える料金プラン-",
  "発表日",
  "2023-06-20",
  "https://www.docomo.ne.jp/info/news_release/2023/06/20_01.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2023"
 ],
 [
  "ahamo",
  "料金・サービス",
  "「ahamo光」の提供を開始 -ahamo契約者向けに、光回線をリーズナブルに提供-",
  "発表日",
  "2023-06-20",
  "https://www.docomo.ne.jp/info/news_release/2023/06/20_02.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2023"
 ],
 [
  "docomo",
  "施策",
  "「ギガホ」「ahamo」をご契約ならおトクに使える!「爆アゲ セレクション」に、「Spotify Premium」が新たに追加。毎月dポイントを25%還元へ -「YouTube Premium(TM)」は2023年4月27日から取扱い開始-",
  "発表日",
  "2023-04-25",
  "https://www.docomo.ne.jp/info/news_release/2023/04/25_01.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2023"
 ],
 [
  "docomo",
  "割引",
  "「ドコモ青春割」の新規受付を終了",
  "発表日",
  "2023-03-09",
  "https://www.docomo.ne.jp/info/news_release/2023/03/09_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2022"
 ],
 [
  "docomo",
  "施策",
  "人気のサービスのご利用で毎月最大20%のdポイントを還元する特典「爆アゲ セレクション」の提供を開始 -「ギガホ」「ahamo」のご契約で、人気の映像配信サービスなどをおトクにご利用可能-",
  "発表日",
  "2023-03-06",
  "https://www.docomo.ne.jp/info/news_release/2023/03/06_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2022"
 ],
 [
  "docomo",
  "施策",
  "キッズケータイ向けの新たな料金プランを提供開始-「+メッセージ」で写真・動画が送り放題、SMSの送受信無料-",
  "発表日",
  "2023-02-20",
  "https://www.docomo.ne.jp/info/news_release/2023/02/20_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2022"
 ],
 [
  "docomo",
  "料金・サービス",
  "「DAZN for docomo」のご利用料金改定について",
  "発表日",
  "2023-01-12",
  "https://www.docomo.ne.jp/info/news_release/2023/01/12_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2022"
 ],
 [
  "docomo",
  "料金・サービス",
  "「dアニメストア」のご利用料金改定について",
  "発表日",
  "2022-12-22",
  "https://www.docomo.ne.jp/info/news_release/2022/12/22_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2022"
 ],
 [
  "docomo",
  "施策",
  "「U15はじめてスマホプラン」を改定 -月間利用可能データ量10GBプランを追加し、「U15ポイント特典」を提供開始-",
  "発表日",
  "2022-11-28",
  "https://www.docomo.ne.jp/info/news_release/2022/11/28_01.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2022"
 ],
 [
  "docomo",
  "割引",
  "ドコモ青春割 新規受付期間（受付終了告知と照合）",
  "掲載期間",
  "2023-04-02",
  "https://www.docomo.ne.jp/info/news_release/2022/11/28_02.html",
  "2022-12-01",
  "https://www.docomo.ne.jp/info/news_release/2023/03/09_00.html"
 ],
 [
  "docomo",
  "料金・サービス",
  "ahamoにおけるワンナンバーサービスの提供開始",
  "発表日",
  "2022-06-29",
  "https://www.docomo.ne.jp/info/news_release/2022/06/29_01.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2022"
 ],
 [
  "ahamo",
  "施策",
  "「ahamo大盛り」の提供を開始 -6月9日(木曜)から申込可能、先行エントリーキャンペーンの受付は6月8日(水曜)まで-",
  "発表日",
  "2022-06-06",
  "https://www.docomo.ne.jp/info/news_release/2022/06/06_01.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2022"
 ],
 [
  "docomo",
  "料金・サービス",
  "「DAZN for docomo」のご利用料金改定について",
  "発表日",
  "2022-04-14",
  "https://www.docomo.ne.jp/info/news_release/2022/04/14_01.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2022"
 ],
 [
  "ahamo",
  "料金・サービス",
  "「ahamo大盛り」の提供を開始 -月額4,950円(税込)でデータ容量100GBまでご利用可能に-",
  "発表日",
  "2022-03-23",
  "https://www.docomo.ne.jp/info/news_release/2022/03/23_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2021"
 ],
 [
  "docomo",
  "料金・サービス",
  "「DAZN for docomo」のご利用料金改定について",
  "発表日",
  "2022-02-21",
  "https://www.docomo.ne.jp/info/news_release/2022/02/21_00.html",
  "発表時点の情報。申込・開通・利用の対象期間は原典を参照。",
  "https://www.docomo.ne.jp/info/news_release/year.html?year=2021"
 ],
 [
  "だれでもモバイル",
  "施策",
  "10分かけ放題の事務手数料実質無料・初月利用料0円の掲載",
  "保存日（UTC）",
  "2024-12-08",
  "https://web.archive.org/web/20241208145906id_/https://daredemomobile.com/plan/10minkakeho.php",
  "同時適用の確約なし。期間は要確認。",
  "https://web.archive.org/web/20241208145906id_/https://daredemomobile.com/plan/10minkakeho.php"
 ]
];
index12.push(...press15);
for(const [c,n,tiers,day,seen,note,links] of fees15){
 const p=plans.find(v=>v.c===c&&v.n===n);
 if(!p||p.versions[0][0]||JSON.stringify(p.versions[0][1])!==JSON.stringify(tiers))continue;
 if(day){
  p.start=day;
  p.versions[0][0]=day;
  p.note=p.note.replace("2023年2月21日はeSIMの提供開始。SUの料金適用開始日は要確認。","");
 }
 p.refs=[...new Set([...p.refs,...links])];
 p.evidence15=(day?"提供開始 "+day:"掲載確認 "+seen+"（保存版はUTC。料金開始日は要確認）")+"　"+note;
}
const limits15={
 "日本通信SIM":["無料通話分と別の割引の併用は未確認です。70分無料通話の値下げは通常料金の改定で、保存資料では一時的なキャンペーンと区別しています。",wayback15[1][3]],
 "ペンギンモバイル":["基本料と通話オプションは別料金です。紹介特典の無料範囲にオプション料金も含まれるかは未確認です。",wayback15[5][3]],
 "だれでもモバイル":["電話10分かけ放題の初月0円と事務手数料実質無料は同じ表に記載。再契約は対象外です。新規での重複適用は要確認です。","https://daredemomobile.com/plan/10minkakeho.php"],
 "スターモバイル":["FS030Wの分割は2022年6月30日以前の登録で30回、2022年7月1日以降は36回。いずれも月550円引き。途中解約の残債は一括払い。別の特典との併用は要確認です。","https://www.starservice.jp/pdf/termsImportant.pdf"]
};

// V16
const offers16=[
  [
    "最強ヤング割（2022年12月受付開始・モバイル）",
    "2022-12-01",
    "2023-05-31",
    "https://newsreleases.jcom.co.jp/files/2022/11/22112401_print.pdf",
    "Aプラン ST。就学児から26歳まで。新規またはD・A（STを除く）からの移行。対象容量は5・10・20GB。6カ月間。同居家族を含め最大5回線。対象のセット契約でデータ盛と併用可。"
  ],
  [
    "最強ヤング割（2023年12月受付開始・モバイル）",
    "2023-12-01",
    "2024-05-31",
    "https://newsreleases.jcom.co.jp/news/20231129_9298.html",
    "Aプラン ST/SU（音声＋データ）。就学児から26歳まで。新規またはD・A（STを除く）からの移行。初日は10時開始。対象容量は5・10・20GB。6カ月間。同居家族を含め最大5回線。対象のセット契約でデータ盛と併用可。"
  ],
  [
    "最強ヤング割（2024年12月受付開始・モバイル）",
    "2024-12-01",
    "2025-05-31",
    "https://newsreleases.jcom.co.jp/files/2024/11/24112801.pdf",
    "Aプラン ST/SU（音声＋データ）。15歳以下は新規発番または他社MNP。16〜22歳（SUは18〜22歳）は他社MNP。初日は正午開始。対象容量は5・10・20GB。6カ月間。同居家族を含め最大5回線。公式にデータ盛との併用例あり。個別の併用条件は要確認。"
  ],
  [
    "J:COMモバイル セット割（2025年7月発表時）",
    "2025-07-01",
    "2025-10-31",
    "https://newsreleases.jcom.co.jp/info/20250630_16942.html",
    "指定サービスとセットで12月末までに開通。開通翌月から月1,628円引き×6カ月。一部割引と併用不可。延長の有無は別途確認。"
  ],
  [
    "シニア60割 かけ放題（60分/回）",
    "2025-07-01",
    "2025-12-31",
    "https://newsreleases.jcom.co.jp/info/20250630_16942.html",
    "60歳以上対象。通話オプション最大3カ月無料。期間後は通常料金で自動継続。対象外通話あり。"
  ]
];
const contracts16 = ["電話10分かけ放題・新規", "電話10分かけ放題・再契約"];
for (const [n,start,end,u] of offers16)
  index12.push(["J:COM MOBILE","施策",n,"掲載期間",end,u,start,u]);
function check16(c,a,b,day,plan) {
  const pair = new Set([a,b]);
  if (c === "J:COM MOBILE" && pair.has("データ盛")) {
    const row = offers16.slice(0,3).find(v=>pair.has(v[0]));
    if (!row) return;
    const inside = day >= row[1] && day <= row[2];
    if (!inside) return {state:"要確認",reason:"指定日は資料の受付期間（"+row[1]+" 〜 "+row[2]+"）外です。",url:row[3]};
    return {state:row===offers16[2]?"要確認":"条件付きで併用可",
      reason:row[1]+" 〜 "+row[2]+"。"+row[4],url:row[3]};
  }
  if (c === "だれでもモバイル" && contracts16.includes(plan) &&
    ((plan===contracts16[1] && day==="2026-12-30" && (pair.has("事務手数料実質無料キャンペーン") || pair.has("初月利用料0円"))) || (pair.has("事務手数料実質無料キャンペーン") && pair.has("初月利用料0円")))) {
    const excluded = plan===contracts16[1] && day==="2026-12-30";
    return {state:excluded?"対象外":"要確認",
      reason:"2026年12月30日照合の電話10分かけ放題では、再契約はキャンペーン対象外。新規は両特典が掲載されていますが、重複適用の明記はありません。別の日付は要確認。",
      url:"https://daredemomobile.com/plan/10minkakeho.php"};
  }
}

// V17
index12.push(...[["Y!mobile", "施策", "冬がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼントキャンペーンのお知らせ(抽選で当選等の条件あり)", "掲載期間", "2023-01-16", "https://www.ymobile.jp/info/press/2022/22120901.html", "2022-12-09", "https://www.ymobile.jp/info/press/2022/"], ["Y!mobile", "施策", "夏がおトク!キャリア決済で最大5,000円相当PayPayポイントプレゼント", "掲載期間", "2022-09-05", "https://www.ymobile.jp/info/press/2022/22080501.html", "2022-08-05", "https://www.ymobile.jp/info/press/2022/"], ["Y!mobile", "施策", "春がおトク!キャリア決済でPayPayポイントプレゼント", "掲載期間", "2022-05-30", "https://www.ymobile.jp/info/press/2022/22042801.html", "2022-04-28", "https://www.ymobile.jp/info/press/2022/"], ["Y!mobile", "施策", "冬がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!キャンペーンのご案内", "掲載期間", "2024-01-15", "https://www.ymobile.jp/info/press/2023/23120701.html", "2023-12-07", "https://www.ymobile.jp/info/press/2023/"], ["Y!mobile", "施策", "夏がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!(抽選で当選などの条件あり)", "掲載期間", "2023-09-04", "https://www.ymobile.jp/info/press/2023/23080301.html", "2023-08-03", "https://www.ymobile.jp/info/press/2023/"], ["Y!mobile", "施策", "春がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼントキャンペーンのお知らせ(抽選で当選等の条件あり)", "掲載期間", "2023-05-29", "https://www.ymobile.jp/info/press/2023/23042501.html", "2023-04-25", "https://www.ymobile.jp/info/press/2023/"], ["Y!mobile", "施策", "冬がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!", "掲載期間", "2025-01-13", "https://www.ymobile.jp/info/press/2024/24120501.html", "2024-12-05", "https://www.ymobile.jp/info/press/2024/"], ["Y!mobile", "施策", "夏がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!", "掲載期間", "2024-09-09", "https://www.ymobile.jp/info/press/2024/24080801.html", "2024-08-08", "https://www.ymobile.jp/info/press/2024/"], ["Y!mobile", "施策", "春がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!", "掲載期間", "2024-05-27", "https://www.ymobile.jp/info/press/2024/24042501.html", "2024-04-25", "https://www.ymobile.jp/info/press/2024/"], ["Y!mobile", "施策", "冬がおトク!キャリア決済で最大10,000円相当のPayPayポイントプレゼント!", "掲載期間", "2026-01-13", "https://www.ymobile.jp/info/press/2025/25112701.html", "2025-11-27", "https://www.ymobile.jp/info/press/2025/"], ["Y!mobile", "施策", "夏がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!", "掲載期間", "2025-09-09", "https://www.ymobile.jp/info/press/2025/25073101.html", "2025-07-31", "https://www.ymobile.jp/info/press/2025/"], ["Y!mobile", "施策", "春がおトク!キャリア決済で合計最大10,000円相当のPayPayポイントプレゼント!", "掲載期間", "2025-05-31", "https://www.ymobile.jp/info/press/2025/25042401.html", "2025-04-24", "https://www.ymobile.jp/info/press/2025/"], ["Y!mobile", "施策", "年末年始Apple Gift Cardキャンペーン", "掲載期間", "2027-01-05", "https://www.ymobile.jp/info/press/2026/26122302.html", "2026-12-23", "https://www.ymobile.jp/info/press/2026/"], ["Y!mobile", "施策", "超トク!Android 機種変更キャンペーンで最大10,000円相当のPayPayポイントプレゼント!", "掲載期間", "2027-01-04", "https://www.ymobile.jp/info/press/2026/26101602.html", "2026-10-16", "https://www.ymobile.jp/info/press/2026/"], ["Y!mobile", "施策", "Google Play ギフトコードキャンペーン", "掲載期間", "2026-09-14", "https://www.ymobile.jp/info/press/2026/26082501.html", "2026-08-25", "https://www.ymobile.jp/info/press/2026/"], ["Y!mobile", "施策", "夏がおトク!キャリア決済で最大10,000円相当のPayPayポイントプレゼント!", "掲載期間", "2026-09-08", "https://www.ymobile.jp/info/press/2026/26073001.html", "2026-07-30", "https://www.ymobile.jp/info/press/2026/"], ["Y!mobile", "施策", "春がおトク!キャリア決済で最大10,000円相当のPayPayポイントプレゼント!", "掲載期間", "2026-05-31", "https://www.ymobile.jp/info/press/2026/26042301.html", "2026-04-23", "https://www.ymobile.jp/info/press/2026/"], ["mineo", "施策", "月額料金割引キャンペーン", "掲載期間", "2022-05-31", "https://web.archive.org/web/20220426032132id_/https://mineo.jp/campaign/", "2022-02-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "iPhone 12 端末保証 最大2カ月無料キャンペーン", "掲載期間", "2022-04-30", "https://web.archive.org/web/20220426032132id_/https://mineo.jp/campaign/", "2022-03-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "安心バックアップ最大5カ月無料キャンペーン", "掲載期間", "2022-04-30", "https://web.archive.org/web/20220426032132id_/https://mineo.jp/campaign/", "2022-03-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "U-NEXTポイントプレゼントキャンペーン", "掲載期間", "2022-05-31", "https://web.archive.org/web/20220426032132id_/https://mineo.jp/campaign/", "2022-03-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "ウイルスバスター モバイル 月額版(回線オプション)最大2カ月無料キャンペーン", "掲載期間", "2022-06-30", "https://web.archive.org/web/20220426032132id_/https://mineo.jp/campaign/", "2022-04-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "パスワードマネージャー 月額版最大2カ月無料キャンペーン", "掲載期間", "2022-06-30", "https://web.archive.org/web/20220426032132id_/https://mineo.jp/campaign/", "2022-04-01", "https://mineo.jp/campaign/"], ["イオンモバイル", "施策", "春の乗換えキャンペーン", "掲載期間", "2022-05-31", "https://web.archive.org/web/20220523075338id_/https://aeonmobile.jp/campaign/", "2022-04-12", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "『Xiaomi Redmi Note 11』がおトク!", "掲載期間", "2022-05-31", "https://web.archive.org/web/20220523075338id_/https://aeonmobile.jp/campaign/", "2022-04-12", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "harutokuキャンペーン<春得>", "掲載期間", "2023-04-10", "https://web.archive.org/web/20230328024245id_/https://aeonmobile.jp/campaign/", "2023-02-10", "https://aeonmobile.jp/campaign/"], ["mineo", "施策", "マイピタ割引キャンペーン", "掲載期間", "2023-05-31", "https://web.archive.org/web/20230405091143id_/https://mineo.jp/campaign/", "2023-02-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "カケホ割!", "掲載期間", "2023-05-31", "https://web.archive.org/web/20230405091143id_/https://mineo.jp/campaign/", "2023-02-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "moto g52j 5G購入で電子マネーギフトプレゼントキャンペーン", "掲載期間", "2023-05-31", "https://web.archive.org/web/20230405091143id_/https://mineo.jp/campaign/", "2023-04-03", "https://mineo.jp/campaign/"], ["mineo", "施策", "日経電子版 最大2カ月無料キャンペーン", "掲載期間", "2023-05-07", "https://web.archive.org/web/20230405091143id_/https://mineo.jp/campaign/", "2023-02-22", "https://mineo.jp/campaign/"], ["mineo", "施策", "マイピタまるっと990円キャンペーン", "掲載期間", "2024-06-03", "https://web.archive.org/web/20240426073628id_/https://mineo.jp/campaign/", "2024-02-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "パスケット110円割引キャンペーン", "掲載期間", "2024-06-03", "https://web.archive.org/web/20240426073628id_/https://mineo.jp/campaign/", "2024-02-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "Hulu 最大12カ月間毎月220円割引キャンペーン", "掲載期間", "2024-06-30", "https://web.archive.org/web/20240426073628id_/https://mineo.jp/campaign/", "2024-04-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "安心バックアップ最大6カ月無料キャンぺーン", "掲載期間", "2024-05-31", "https://web.archive.org/web/20240426073628id_/https://mineo.jp/campaign/", "2023-12-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "かけ放題初月無料（当時の公式掲載）", "掲載期間", "2024-09-30", "https://web.archive.org/web/20240426073628id_/https://mineo.jp/campaign/", "2022-03-01", "https://mineo.jp/campaign/"], ["イオンモバイル", "施策", "リニューアルキャンペーン", "掲載期間", "2024-05-31", "https://web.archive.org/web/20240520085659id_/https://aeonmobile.jp/campaign/", "2024-04-01", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "AQUOS wish2がおトク!", "掲載期間", "2024-05-31", "https://web.archive.org/web/20240520085659id_/https://aeonmobile.jp/campaign/", "2024-03-20", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "ハッピーシェアキャンペーン（店頭）", "掲載期間", "2025-05-06", "https://web.archive.org/web/20250426040939id_/https://aeonmobile.jp/campaign/", "2025-04-26", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "ハッピーシェアキャンペーン（WEB 9:00開始・8:59終了）", "掲載期間", "2025-05-07", "https://web.archive.org/web/20250426040939id_/https://aeonmobile.jp/campaign/", "2025-04-26", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "家族でのりかえスマイルキャンペーン（店頭）", "掲載期間", "2025-06-01", "https://web.archive.org/web/20250426040939id_/https://aeonmobile.jp/campaign/", "2025-04-01", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "家族でのりかえスマイルキャンペーン（WEB 9:00開始・8:59終了）", "掲載期間", "2025-06-02", "https://web.archive.org/web/20250426040939id_/https://aeonmobile.jp/campaign/", "2025-04-01", "https://aeonmobile.jp/campaign/"], ["mineo", "施策", "マイピタ1~20GB 最大6カ月間990円キャンペーン（当時の公式掲載）", "掲載期間", "2025-06-03", "https://web.archive.org/web/20250516010445id_/https://mineo.jp/campaign/", "2025-02-04", "https://mineo.jp/campaign/"], ["mineo", "施策", "マイピタ 50GB 最大6カ月間1,760円キャンペーン（当時の公式掲載）", "掲載期間", "2025-06-03", "https://web.archive.org/web/20250516010445id_/https://mineo.jp/campaign/", "2025-03-13", "https://mineo.jp/campaign/"], ["mineo", "施策", "マイそく プレミアム 最大6カ月間 990円キャンペーン（当時の公式掲載）", "掲載期間", "2025-06-03", "https://web.archive.org/web/20250516010445id_/https://mineo.jp/campaign/", "2025-03-13", "https://mineo.jp/campaign/"], ["mineo", "施策", "10分通話パック 最大6カ月間無料キャンペーン（当時の公式掲載）", "掲載期間", "2025-06-03", "https://web.archive.org/web/20250516010445id_/https://mineo.jp/campaign/", "2025-02-04", "https://mineo.jp/campaign/"], ["mineo", "施策", "Xiaomi購入で電子マネーギフトプレゼントキャンペーン（当時の公式掲載）", "掲載期間", "2025-06-30", "https://web.archive.org/web/20250516010445id_/https://mineo.jp/campaign/", "2025-05-09", "https://mineo.jp/campaign/"], ["mineo", "施策", "moto g64 5G購入で電子マネーギフトプレゼントキャンペーン（当時の公式掲載）", "掲載期間", "2025-06-30", "https://web.archive.org/web/20250516010445id_/https://mineo.jp/campaign/", "2025-05-09", "https://mineo.jp/campaign/"], ["mineo", "施策", "OPPO Reno11 A/OPPO A3 5G購入で電子マネーギフトプレゼントキャンペーン（当時の公式掲載）", "掲載期間", "2025-06-30", "https://web.archive.org/web/20250516010445id_/https://mineo.jp/campaign/", "2025-04-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "安心フィルタリング 最大5カ月分無料キャンペーン（当時の公式掲載）", "掲載期間", "2025-06-30", "https://web.archive.org/web/20250516010445id_/https://mineo.jp/campaign/", "2025-04-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "U-NEXT 最大3カ月分プレゼントキャンペーン", "掲載期間", "2025-06-03", "https://web.archive.org/web/20250516010445id_/https://mineo.jp/campaign/", "2025-02-04", "https://mineo.jp/campaign/"], ["mineo", "施策", "2026 春のマイネオ割", "掲載期間", "2026-06-03", "https://web.archive.org/web/20260415150002id_/https://mineo.jp/campaign/", "2026-02-03", "https://mineo.jp/campaign/"], ["mineo", "施策", "10分かけ放題割引キャンペーン（当時の公式掲載）", "掲載期間", "2026-06-03", "https://web.archive.org/web/20260415150002id_/https://mineo.jp/campaign/", "2026-02-03", "https://mineo.jp/campaign/"], ["mineo", "施策", "パケット放題 3Mbps割引キャンペーン", "掲載期間", "2026-06-03", "https://web.archive.org/web/20260415150002id_/https://mineo.jp/campaign/", "2026-02-03", "https://mineo.jp/campaign/"], ["イオンモバイル", "施策", "家族でシェアしてフレッシュスタート（店頭）", "掲載期間", "2026-05-31", "https://web.archive.org/web/20260421161041id_/https://aeonmobile.jp/campaign/", "2026-04-01", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "家族でシェアしてフレッシュスタート（WEB 9:00開始・8:59終了）", "掲載期間", "2026-06-01", "https://web.archive.org/web/20260421161041id_/https://aeonmobile.jp/campaign/", "2026-04-01", "https://aeonmobile.jp/campaign/"], ["au", "施策", "Galaxy Watch4購入キャンペーン", "掲載期間", "2022-06-30", "https://web.archive.org/web/20220520101907id_/https://www.au.com/mobile/campaign/", "2022-04-21", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Chromebook U30おトク割", "掲載期間", "2022-05-31", "https://web.archive.org/web/20220520101907id_/https://www.au.com/mobile/campaign/", "2022-03-18", "https://www.au.com/mobile/campaign/"], ["au", "施策", "5G機種変更おトク割 GWお買い得フェア!!", "掲載期間", "2023-05-15", "https://web.archive.org/web/20230514094845id_/https://www.au.com/mobile/campaign/", "2023-04-28", "https://www.au.com/mobile/campaign/"], ["au", "施策", "iPadおトクに購入キャンペーン", "掲載期間", "2023-06-30", "https://web.archive.org/web/20230514094845id_/https://www.au.com/mobile/campaign/", "2023-04-28", "https://www.au.com/mobile/campaign/"], ["au", "施策", "5Gプランもっとワクワクキャンペーン", "掲載期間", "2023-05-31", "https://web.archive.org/web/20230514094845id_/https://www.au.com/mobile/campaign/", "2022-06-10", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Galaxy S24/Galaxy S24 Ultra発売記念 購入キャンペーン", "掲載期間", "2024-05-07", "https://web.archive.org/web/20240503083052id_/https://www.au.com/mobile/campaign/", "2024-04-11", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Galaxy S24機種変更おトク割", "掲載期間", "2024-05-31", "https://web.archive.org/web/20240503083052id_/https://www.au.com/mobile/campaign/", "2024-04-11", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Google Pixel Watch 2 春の応援キャンペーン", "掲載期間", "2024-05-13", "https://web.archive.org/web/20240503083052id_/https://www.au.com/mobile/campaign/", "2024-04-01", "https://www.au.com/mobile/campaign/"], ["au", "施策", "auマネ活プラン じぶん支払 スタート応援キャンペーン", "掲載期間", "2024-05-31", "https://web.archive.org/web/20240503083052id_/https://www.au.com/mobile/campaign/", "2024-03-01", "https://www.au.com/mobile/campaign/"], ["au", "施策", "au海外放題ご利用でau PAY 1日分還元キャンペーン", "掲載期間", "2024-05-31", "https://web.archive.org/web/20240503083052id_/https://www.au.com/mobile/campaign/", "2024-03-15", "https://www.au.com/mobile/campaign/"], ["LINEMO", "施策", "スマホプラン対象!PayPayポイントプレゼントキャンペーン", "保存日（UTC）", "2024-04-05", "https://web.archive.org/web/20240405220031id_/https://www.linemo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.linemo.jp/campaign/"], ["Y!mobile", "施策", "【終了】【ワイモバイルLINEキャンペーン】「PayPayポイント 最大300,000円相当※」がその場で当たる!", "保存日（UTC）", "2024-04-24", "https://web.archive.org/web/20240424090314id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】My SoftBankアプリ設定でPayPayポイントが当たるキャンペーン 第3弾", "保存日（UTC）", "2024-04-24", "https://web.archive.org/web/20240424090314id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】【ワイモバイルLINEキャンペーン】「PayPayポイント 最大100,000円相当※」がその場で当たる!", "保存日（UTC）", "2024-04-24", "https://web.archive.org/web/20240424090314id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】My SoftBankアプリ設定でPayPayポイントが当たるキャンペーン第2弾", "保存日（UTC）", "2024-04-24", "https://web.archive.org/web/20240424090314id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】【X(旧Twitter)キャンペーン】#ワイモバ津田とごいごいすー祭", "保存日（UTC）", "2024-04-24", "https://web.archive.org/web/20240424090314id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】【ワイモバイルLINEキャンペーン】「PayPayポイント 最大10,000円相当」がその場で当たる!", "保存日（UTC）", "2024-04-24", "https://web.archive.org/web/20240424090314id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】シンプルSデータ増量キャンペーン", "保存日（UTC）", "2024-04-24", "https://web.archive.org/web/20240424090314id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】My SoftBankアプリ設定でPayPayポイントが当たるキャンペーン", "保存日（UTC）", "2024-04-24", "https://web.archive.org/web/20240424090314id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】OPPO Reno9 A PayPayガチャキャンペーン", "保存日（UTC）", "2024-04-24", "https://web.archive.org/web/20240424090314id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】店頭スマホサポート定額【フルプラン】初月無料キャンペーン", "保存日（UTC）", "2024-04-24", "https://web.archive.org/web/20240424090314id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】スマホショルダーバッグ プレゼント キャンペーン", "保存日（UTC）", "2024-04-24", "https://web.archive.org/web/20240424090314id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】データ増量無料キャンペーン2", "保存日（UTC）", "2024-04-24", "https://web.archive.org/web/20240424090314id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["au", "施策", "ASUS Chromebook 購入者向けデジタルギフトコードキャンペーン", "保存日（UTC）", "2024-05-03", "https://web.archive.org/web/20240503083052id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "BASIO active2機種変更おトク割", "保存日（UTC）", "2024-05-03", "https://web.archive.org/web/20240503083052id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "5Gプランもっと×2 ワクワクキャンペーン", "保存日（UTC）", "2024-05-03", "https://web.archive.org/web/20240503083052id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "au Online Shopスペシャルセール", "保存日（UTC）", "2024-05-03", "https://web.archive.org/web/20240503083052id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "au Certified 機種変更おトク割", "保存日（UTC）", "2024-05-03", "https://web.archive.org/web/20240503083052id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "スマホスタート応援割", "保存日（UTC）", "2024-05-03", "https://web.archive.org/web/20240503083052id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Google Pixel Watch 3 春の応援キャンペーン 最大7,700円OFF", "保存日（UTC）", "2025-05-11", "https://web.archive.org/web/20250511225750id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Google Pixel 9a 機種変更おトク割 機種変更 機種代金最大16,500円割引", "保存日（UTC）", "2025-05-11", "https://web.archive.org/web/20250511225750id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "「SKYWORTH Smart TV」スマートテレビ発売キャンペーン", "保存日（UTC）", "2025-05-11", "https://web.archive.org/web/20250511225750id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Galaxy S24 Ultra 機種変更おトク割", "保存日（UTC）", "2025-05-11", "https://web.archive.org/web/20250511225750id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["Y!mobile", "施策", "【オンラインストア】大特価スマホが続々!", "保存日（UTC）", "2025-05-24", "https://web.archive.org/web/20250524000136id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "超おトク!新トクするサポート(A)サービス開始", "保存日（UTC）", "2025-05-24", "https://web.archive.org/web/20250524000136id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【ワイモバイル10周年大感謝祭】紹介キャンペーンW", "保存日（UTC）", "2025-05-24", "https://web.archive.org/web/20250524000136id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "SIMカード/eSIMご契約でPayPayポイントプレゼント!", "保存日（UTC）", "2025-05-24", "https://web.archive.org/web/20250524000136id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【公式オンラインストア】おトクなラインアップ", "保存日（UTC）", "2025-05-24", "https://web.archive.org/web/20250524000136id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "契約者限定!追加お申し込みがおトク!", "保存日（UTC）", "2025-05-24", "https://web.archive.org/web/20250524000136id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["NUROモバイル", "施策", "未成年の方限定特典", "保存日（UTC）", "2026-04-12", "https://web.archive.org/web/20260412202242id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["楽天モバイル", "施策", "最強こども割 12歳までとーってもおトク", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "最強青春割 22歳までずーっとおトク", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "スマホ+Rakuten Turbo Rakuten Turbo 初めて申し込みで毎月1,000ポイント還元", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "スマホ+楽天ひかり 楽天ひかり初めて申し込みで毎月1,000ポイント還元", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "親子で楽天モバイルをご利用でポイント大量GETのチャンス!", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "電話番号そのまま他社から乗り換えは10,000ポイント・新規お申し込みは7,000ポイントプレゼント 要エントリー", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "iPhone 17e(256GB)がおトク!他社から電話番号そのまま乗り換え+楽天カード48回払いで1円/月!", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "iPhone 17などが対象!各種条件達成で最大36,000円相当おトク! 要エントリー", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "iPhone 16e(128GB)がおトク!他社から電話番号そのまま乗り換え+楽天カード48回払いで1円/月~!", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "お子さまに楽天モバイルを紹介すると、紹介した方(親)に7,000ポイント、紹介された方(お子さま)に13,000ポイント進呈!", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイル初めてのお申し込み+他社から電話番号そのまま乗り換え+楽天市場でのお買い物で最大14,000ポイント", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "iPhone 16(128GB)がおトク!他社から電話番号そのまま乗り換え+楽天カード48回払いで500円/月~!", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "ショップの来店予約&お見積もり&アンケート回答でもれなく1,000ポイントプレゼント! ショップ限定", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイルショップの来店予約&お見積もり&アンケート回答でもれなく1,000ポイント!", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "ハズレなし!対象のショップでお見積もりいただくと抽選で最大2,000円相当の景品プレゼント ショップ限定", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイルご契約で対象店舗でのお買い物が20倍! ※期間限定ポイント。上限・条件あり。 要エントリー", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】対象店舗でのお買い物で楽天ポイント20倍キャンペーン", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天ひかり初めてお申し込み&楽天モバイルご利用で永年毎月1,000ポイント還元", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイルご契約者様限定。楽天でんき+ガスにお申し込み&ご利用で最大11,000ポイント進呈。 ※その他条件あり。 要エントリー", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【楽天モバイル×楽天銀行】同時申し込みで1,000ポイント", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイル月額料金への初めてのポイント利用で、ポイント利用分に対してポイント還元率が3倍 要エントリー", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【留守番電話】月額330円が初回1カ月無料", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【割込通話】月額220円が初回1カ月無料", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【最強保護】オールインワンのスマホセキュリティサービス 初回利用3カ月無料!", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【あんしんコントロール】お子さまのスマホもお出かけも見守る、あんしんオプションサービス 初回3カ月無料!", "保存日（UTC）", "2026-05-11", "https://web.archive.org/web/20260511015818id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["LIBMO", "施策", "スマホ大特価セール", "保存日（UTC）", "2022-04-06", "https://web.archive.org/web/20220406173843id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["LIBMO", "施策", "端末割引プログラム(Wi-Fiルーター向け)", "保存日（UTC）", "2022-04-06", "https://web.archive.org/web/20220406173843id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["LIBMO", "施策", "最大12,000円相当還元プログラム", "保存日（UTC）", "2022-04-06", "https://web.archive.org/web/20220406173843id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["楽天モバイル", "施策", "【楽天モバイル公式 楽天市場店】他社から乗り換え(MNP)限定!iPhone SE(第3世代)発売記念キャンペーン", "保存日（UTC）", "2022-04-26", "https://web.archive.org/web/20220426032327id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天回線と対象iPhoneのセットで最大35,000ポイント還元!最新のiPhoneをおトクに手に入れて新生活のご準備を!", "保存日（UTC）", "2022-04-26", "https://web.archive.org/web/20220426032327id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "Apple Watch発売記念!電話番号シェアサービス3ヶ月無料キャンペーン!", "保存日（UTC）", "2022-04-26", "https://web.archive.org/web/20220426032327id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "モバイルWi-Fi実質0円キャンペーン", "保存日（UTC）", "2022-04-26", "https://web.archive.org/web/20220426032327id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "YouTube Premium 3ヶ月無料キャンペーン", "保存日（UTC）", "2022-04-26", "https://web.archive.org/web/20220426032327id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイル×楽天ポイントカードキャンペーン", "保存日（UTC）", "2022-04-26", "https://web.archive.org/web/20220426032327id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイル×ラクマキャンペーン", "保存日（UTC）", "2022-04-26", "https://web.archive.org/web/20220426032327id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイル×楽天ビックキャンペーン", "保存日（UTC）", "2022-04-26", "https://web.archive.org/web/20220426032327id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["NUROモバイル", "施策", "端末補償オプション同時申込特典", "保存日（UTC）", "2022-05-19", "https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["NUROモバイル", "施策", "NURO 光・NUROモバイルセット割引特典 新しいウィンドウで開く", "保存日（UTC）", "2022-05-19", "https://web.archive.org/web/20220519000233id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["LINEMO", "施策", "ミニプラン基本料最大半年間実質無料キャンペーン", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520054026id_/https://www.linemo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.linemo.jp/campaign/"], ["LINEMO", "施策", "LINEスタンプ プレミアム キャンペーン", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520054026id_/https://www.linemo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.linemo.jp/campaign/"], ["LINEMO", "施策", "LINE MUSIC6カ月無料 キャンペーン", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520054026id_/https://www.linemo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.linemo.jp/campaign/"], ["LINEMO", "施策", "春がおトク!キャリア決済でPayPayボーナスプレゼント", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520054026id_/https://www.linemo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.linemo.jp/campaign/"], ["LINEMO", "施策", "通話オプション割引 キャンペーン", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520054026id_/https://www.linemo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.linemo.jp/campaign/"], ["LINEMO", "施策", "PayPayポイントあげちゃう キャンペーン", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520054026id_/https://www.linemo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.linemo.jp/campaign/"], ["LINEMO", "施策", "フィーバータイム キャンペーン", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520054026id_/https://www.linemo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.linemo.jp/campaign/"], ["au", "施策", "Xperia 1 IV オンライン限定キャンペーン", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520101907id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "au Online Shop SIM乗りかえ特典", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520101907id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "30歳以下の方におトクな応援割(U30)", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520101907id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "31歳以上の方も 応援割(楽しみ放題)", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520101907id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "U22データ増量キャンペーン", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520101907id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "au Online Shop U22新規ご契約特典", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520101907id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "5G機種変更おトク割", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520101907id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Galaxy機種変更おトク割", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520101907id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "スマートスピーカーおトク割", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520101907id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "新カケホ割60", "保存日（UTC）", "2022-05-20", "https://web.archive.org/web/20220520101907id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["IIJmio", "施策", "セブンイレブン限定 IIJmioクーポンカード/デジタルキャンペーン", "保存日（UTC）", "2022-05-22", "https://web.archive.org/web/20220522150147id_/https://www.iijmio.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.iijmio.jp/campaign/"], ["IIJmio", "施策", "新品/中古 端末補償オプション今なら最大2ヵ月無料!", "保存日（UTC）", "2022-05-22", "https://web.archive.org/web/20220522150147id_/https://www.iijmio.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.iijmio.jp/campaign/"], ["Y!mobile", "施策", "【終了】はじめて特典(PayPayでネットショッピングがおトク!)", "保存日（UTC）", "2022-05-23", "https://web.archive.org/web/20220523020357id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】【ワイモバイルLINEキャンペーン】「PayPayギフトカード 1,000円相当」が当たります!", "保存日（UTC）", "2022-05-23", "https://web.archive.org/web/20220523020357id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "お金にまつわる川柳キャンペーン", "保存日（UTC）", "2022-05-23", "https://web.archive.org/web/20220523020357id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "YouTube Premium Y!mobileユーザーなら3ヵ月無料キャンペーン", "保存日（UTC）", "2022-05-23", "https://web.archive.org/web/20220523020357id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "60歳以上 通話ずーっと無料キャンペーン", "保存日（UTC）", "2022-05-23", "https://web.archive.org/web/20220523020357id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "データ増量無料キャンペーン", "保存日（UTC）", "2022-05-23", "https://web.archive.org/web/20220523020357id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["イオンモバイル", "施策", "エントリーパッケージご契約特典", "保存日（UTC）", "2022-05-23", "https://web.archive.org/web/20220523075338id_/https://aeonmobile.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "展示品処分セール", "保存日（UTC）", "2022-05-23", "https://web.archive.org/web/20220523075338id_/https://aeonmobile.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://aeonmobile.jp/campaign/"], ["BIGLOBEモバイル", "施策", "エンタメフリー・オプション 音声SIM最大6カ月無料(初回申込)", "保存日（UTC）", "2022-05-28", "https://web.archive.org/web/20220528112431id_/https://join.biglobe.ne.jp/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://join.biglobe.ne.jp/mobile/campaign/"], ["BIGLOBEモバイル", "施策", "セキュリティセット・プレミアム初回申込特典", "保存日（UTC）", "2022-05-28", "https://web.archive.org/web/20220528112431id_/https://join.biglobe.ne.jp/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://join.biglobe.ne.jp/mobile/campaign/"], ["BIGLOBEモバイル", "施策", "家族みんなで乗り換えよう!2回線目以降、毎月ずーっと200円割引でおトクに使えます。", "保存日（UTC）", "2022-05-28", "https://web.archive.org/web/20220528112431id_/https://join.biglobe.ne.jp/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://join.biglobe.ne.jp/mobile/campaign/"], ["LIBMO", "施策", "5千円相当還元プログラム", "保存日（UTC）", "2023-03-21", "https://web.archive.org/web/20230321114437id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["イオンモバイル", "施策", "【店舗限定】エントリーパッケージご契約特典", "保存日（UTC）", "2023-03-28", "https://web.archive.org/web/20230328024245id_/https://aeonmobile.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://aeonmobile.jp/campaign/"], ["Y!mobile", "施策", "【終了】LINEとMy Y!mobile連携でPayPayポイントもらおうキャンペーン", "保存日（UTC）", "2023-04-05", "https://web.archive.org/web/20230405053806id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】【ワイモバイルLINEキャンペーン】「PayPayポイント1,000円相当」が当たります!", "保存日（UTC）", "2023-04-05", "https://web.archive.org/web/20230405053806id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】【ワイモバイルLINEキャンペーン】「PayPayポイント 500円相当」が当たります!", "保存日（UTC）", "2023-04-05", "https://web.archive.org/web/20230405053806id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "【終了】ワイモバ親子割", "保存日（UTC）", "2023-04-05", "https://web.archive.org/web/20230405053806id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["NUROモバイル", "施策", "NEOプランWお申し込み特典", "保存日（UTC）", "2023-05-08", "https://web.archive.org/web/20230508024434id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["NUROモバイル", "施策", "かけ放題プランリリース記念特典", "保存日（UTC）", "2023-05-08", "https://web.archive.org/web/20230508024434id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["NUROモバイル", "施策", "Xperia 10 IVご購入特典", "保存日（UTC）", "2023-05-08", "https://web.archive.org/web/20230508024434id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["楽天モバイル", "施策", "お友達紹介キャンペーン", "保存日（UTC）", "2023-05-26", "https://web.archive.org/web/20230526144148id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "最強青春プログラム 22歳までずーっとおトク", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "最強こどもプログラム 12歳までとーってもおトク", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "スマホ+Rakuten Turbo 20,000ポイント還元", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "他社から乗り換えでポイントプレゼントキャンペーン", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイル紹介キャンペーン", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "スマホトク得乗り換えキャンペーン", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "Rakuten WiFi Pocket 1円キャンペーン", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【Rakuten最強プランはじめてお申し込み特典】新規ご契約・プラン変更(移行)で2,000ポイントプレゼントキャンペーン", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "iPhoneトク得乗り換えキャンペーン", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "データ通信専用 Rakuten最強プラン(データタイプ)お申し込みキャンペーン", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "YouTube Premium 3カ月無料キャンペーン", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天ひかり月額基本料6カ月0円キャンペーン", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【Rakuten Turbo】プラン料金6カ月0円 & 20,000ポイント還元キャンペーン", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "Google Play ストア・楽天モバイルキャリア決済ご利用キャンペーン", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【15分(標準)通話かけ放題】料金1カ月無料特典", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【楽天モバイル公式 楽天市場店】スマートフォンアクセサリ全品送料無料!", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "ただいまキャンペーン", "保存日（UTC）", "2024-05-25", "https://web.archive.org/web/20240525051554id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["NUROモバイル", "施策", "5分/10分かけ放題プランお申し込み特典", "保存日（UTC）", "2024-04-12", "https://web.archive.org/web/20240412153622id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["BIGLOBEモバイル", "施策", "エンタメフリー・オプション 音声SIM最大2カ月無料(初回申込)", "保存日（UTC）", "2024-05-18", "https://web.archive.org/web/20240518130851id_/https://join.biglobe.ne.jp/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://join.biglobe.ne.jp/mobile/campaign/"], ["LIBMO", "施策", "最大1万円相当還元キャンペーン", "保存日（UTC）", "2024-09-26", "https://web.archive.org/web/20240926123330id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["NUROモバイル", "施策", "NEOプラン・NEOプランW 全員に15GB増量キャンペーン!", "保存日（UTC）", "2025-01-10", "https://web.archive.org/web/20250110133411id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["楽天モバイル", "施策", "最強シニアプログラム 65歳以上から ずーっと安心&おトク", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "最強おうちプログラム 楽天ひかり、Rakuten Turbo 初めて申し込みで毎月1,000ポイント還元", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "電話番号そのまま他社から乗り換え&初めてお申し込みで10,000ポイントプレゼント 要エントリー", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【要エントリー】スマホそのまま乗り換え!他社から電話番号そのまま乗り換え&初めてお申し込みで10,000ポイントプレゼント!", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "最新機種のiPhone 16eが対象!各種条件達成で最大40,000円相当おトク!", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "iPhone 16やiPhone 16 Proなどが対象!各種条件達成で最大36,000円相当おトク! 要エントリー", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイル紹介キャンペーン!紹介1人につき7,000ポイント、紹介される方も最大13,000ポイントプレゼント!", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "iPhone 15やiPhone 15 Proなどが対象!各種条件達成で最大40,000円相当おトク!", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイル初めてお申し込み&電話番号そのまま乗り換え&各種条件達成で最大36,000円相当おトク 要エントリー", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【要エントリー】楽天モバイルへ初めてお申し込みで7,000ポイントプレゼント!", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "ショップで初めてお申し込み+他社から電話番号そのまま乗り換え+楽天市場でお買い物で最大11,000ポイントプレゼント ショップ限定", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "ショップでもう1回線を2台目スマホやタブレットで契約すれば3,000ポイントプレゼント ショップ限定", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【ショップ限定】楽天モバイルもう1回線お申し込みキャンペーン", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "ハズレなし!GW限定の大チャンス!来店予約&店頭でお見積もり&アンケートに回答で抽選で最大2,000ポイント進呈 ショップ限定", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイル申し込み+他社から電話番号そのまま乗り換え+対象製品購入で20,000ポイント!", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイル(ドコモ・au回線)ご契約者に、プラン変更で最大10,000ポイントプレゼント 要エントリー", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【要エントリー】プラン変更(移行)限定!最大10,000ポイントプレゼントキャンペーン", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイル5周年記念!たった3問正解で55,555名様に最大5,555ポイント当たる", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天銀行会員様へ 楽天モバイル初めてのお申し込みで最大13,000ポイント! 要エントリー", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【楽天モバイル×楽天銀行】[object Object]同時申し込みで1,000ポイント", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイルキャリア決済を当月合計2,000円以上ご利用で楽天市場でのお買い物がポイント+2倍に! 要エントリー", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "フィルムやケースなど1点からのご注文も送料無料", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "OS標準アプリでの1回15分の国内通話かけ放題&国内SMSが使い放題になるサービスが、1カ月無料", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【留守番電話】月額330円が実質初月無料", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "【割込通話】月額220円が実質初月無料", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "AQUOS、OPPOなどのハイスペックSIMフリースマホが3万円台!ポイント還元でお買い得", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["楽天モバイル", "施策", "楽天モバイルでApple Watchを購入するとワークアウト保険が2年間無料", "保存日（UTC）", "2025-05-04", "https://web.archive.org/web/20250504152533id_/https://network.mobile.rakuten.co.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://network.mobile.rakuten.co.jp/campaign/"], ["LIBMO", "施策", "1ランクUPキャンペーン", "保存日（UTC）", "2025-06-13", "https://web.archive.org/web/20250613014318id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["LIBMO", "施策", "最大2.3万円相当還元キャンペーン", "保存日（UTC）", "2025-06-13", "https://web.archive.org/web/20250613014318id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["LIBMO", "施策", "かけ放題割引キャンペーン(Web限定)", "保存日（UTC）", "2025-06-13", "https://web.archive.org/web/20250613014318id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["BIGLOBEモバイル", "施策", "セキュリティセット・プレミアム基本ライセンス 最大2カ月無料特典", "保存日（UTC）", "2026-03-12", "https://web.archive.org/web/20260312042356id_/https://join.biglobe.ne.jp/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://join.biglobe.ne.jp/mobile/campaign/"], ["LINEMO", "施策", "通話オプション割引キャンペーン2", "保存日（UTC）", "2026-04-28", "https://web.archive.org/web/20260428030659id_/https://www.linemo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.linemo.jp/campaign/"], ["Y!mobile", "施策", "GWキャンペーン 事務手数料0円", "保存日（UTC）", "2026-05-06", "https://web.archive.org/web/20260506132011id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "オンラインストア事務手数料無料キャンペーン", "保存日（UTC）", "2026-05-06", "https://web.archive.org/web/20260506132011id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "ワイモバ親子割", "保存日（UTC）", "2026-05-06", "https://web.archive.org/web/20260506132011id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "ワイモバ紹介キャンペーン", "保存日（UTC）", "2026-05-06", "https://web.archive.org/web/20260506132011id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["Y!mobile", "施策", "契約者限定!追加お申し込みがおトク! ご利用中のかた もう1回線お申し込みが超かんたんでおトク!", "保存日（UTC）", "2026-05-06", "https://web.archive.org/web/20260506132011id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["au", "施策", "au Online Shop SIM乗りかえデビューキャンペーン", "保存日（UTC）", "2026-05-09", "https://web.archive.org/web/20260509085610id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"]]);
const menu17=[["docomo", ["U15はじめてスマホプラン 5GB", "U15はじめてスマホプラン 10GB"], false, [["かけ放題オプション（1000円）", 1100]], "5分無料分を含むプラン専用。", "https://www.docomo.ne.jp/charge/onsei_option/"], ["docomo", ["5Gギガホ プレミア"], false, [["5分通話無料", 880], ["かけ放題", 1980]], "2023年7月以降のオプション申込額。6月以前の申込は5分770円、かけ放題1,870円。", "https://www.docomo.ne.jp/charge/onsei_option/"], ["au", ["auバリューリンクプラン", "使い放題MAX＋ 5G/4G", "auマネ活バリューリンクプラン"], false, [["通話定額ライト2（5分）", 880], ["通話定額2", 1980]], "対象の電話きほんパックは別途申込で無料。", "https://www.au.com/mobile/charge/smartphone/plan/calling-option2/"], ["SoftBank", ["ペイトク無制限", "ペイトク30", "ペイトク50", "ペイトク2", "テイガク無制限", "ミニフィット2"], false, [["準定額オプション＋（5分）", 880], ["定額オプション＋", 1980]], "基本プラン（音声）向け。対象外番号あり。", "https://www.softbank.jp/mobile/price_plan/tell/kihon-plan/"], ["UQ mobile", ["トクトクプラン2", "ミニミニプラン", "トクトクプラン", "くりこしプラン S +5G", "くりこしプラン M +5G", "くりこしプラン L +5G"], false, [["通話パック60", 660], ["通話放題ライト（10分）", 880], ["通話放題", 1980]], "パックは国内通話の月間合計最大60分相当。ライトは1回10分。", "https://www.uqwimax.jp/mobile/plan/option/calling-option-5g/"], ["UQ mobile", ["コミコミプランバリュー", "コミコミプラン", "コミコミプラン＋"], false, [["通話放題", 1100]], "基本料に含まれる10分通話からの変更額。", "https://www.uqwimax.jp/mobile/plan/option/calling-option-5g/"], ["UQ mobile", ["コミコミプランバリュー", "トクトクプラン2", "コミコミプラン", "コミコミプラン＋", "ミニミニプラン", "トクトクプラン", "くりこしプラン S +5G", "くりこしプラン M +5G", "くりこしプラン L +5G"], true, [["増量オプションⅡ", 550]], "無料期間を除く通常月額。ミニミニ・くりこしS＋5Gは＋2GB、ほかの対象プランは＋5GB。", "https://www.uqwimax.jp/mobile/plan/option/zouryo/"], ["Y!mobile", ["シンプル3 M", "シンプル3 S", "シンプル2 S", "シンプル2 M"], false, [["だれとでも定額＋（10分）", 880], ["スーパーだれとでも定額＋", 1980]], "留守番電話プラスなどの付帯サービスは別途申込。", "https://www.ymobile.jp/plan/tuwaoptionplus/"], ["Y!mobile", ["シンプル3 L", "シンプル2 L"], false, [["スーパーだれとでも定額＋（L向け）", 1100]], "シンプル2 Lの10分定額は申込で追加料金なし。シンプル3 Lは10分込み。", "https://www.ymobile.jp/plan/tuwaoptionplus/"], ["Y!mobile", ["シンプル S", "シンプル M", "シンプル L"], false, [["だれとでも定額（10分）", 770], ["スーパーだれとでも定額（S）", 1870]], "旧シンプルS/M/L向け。", "https://www.ymobile.jp/jusetsu/jusetsu06/"], ["Y!mobile", ["シンプル3 M", "シンプル3 S", "シンプル3 L", "シンプル2 S", "シンプル2 M", "シンプル2 L", "シンプル S", "シンプル M", "シンプル L"], true, [["データ増量オプション", 550]], "Sは＋2GB、M/Lは＋5GB。無料特典は未反映。", "https://www.ymobile.jp/plan/option/datazoryo/"], ["povo", ["povo2.0"], false, [["5分以内通話かけ放題", 550], ["通話かけ放題", 1650]], "通話＋データ専用。継続購入の通話トッピング。", "https://povo.jp/spec/detail/"], ["povo", ["povo2.0"], true, [["留守番電話サービス", 330]], "通話＋データ専用。", "https://povo.jp/spec/detail/"], ["日本通信SIM", ["合理的シンプル290"], false, [["通話5分かけ放題", 390], ["月70分無料通話", 390], ["通話かけ放題", 1600]], "5分と月70分は選択制。", "https://nihontsushin.com/support/support_option_callflat.html"], ["日本通信SIM", ["合理的 みんなのプラン"], false, [["通話5分かけ放題", 0], ["月70分無料通話", 0], ["通話かけ放題", 1600]], "5分と月70分は選択制。初期設定は月70分。", "https://nihontsushin.com/support/support_option_callflat.html"], ["日本通信SIM", ["合理的 50GBプラン"], false, [["通話5分かけ放題", 0], ["月70分無料通話", 0], ["通話かけ放題", 1200]], "5分と月70分は選択制。初期設定は月70分。", "https://nihontsushin.com/support/support_option_callflat.html"], ["IIJmio", ["ギガプラン 2GB", "ギガプラン 5GB", "ギガプラン 10GB", "ギガプラン 15GB", "ギガプラン 25GB", "ギガプラン 35GB", "ギガプラン 45GB", "ギガプラン 55GB"], false, [["通話定額5分＋", 500], ["通話定額10分＋", 700], ["かけ放題＋", 1400]], "音声回線用。長時間の通話は自動切断の場合あり。", "https://help.iijmio.jp/answer/602dc50207f19b0012186f09/"], ["IIJmio", ["ギガプラン 2GB", "ギガプラン 5GB", "ギガプラン 10GB", "ギガプラン 15GB", "ギガプラン 25GB", "ギガプラン 35GB", "ギガプラン 45GB", "ギガプラン 55GB"], true, [["留守番電話", 330]], "音声通話SIM用。転送でんわは月額無料。", "https://help.iijmio.jp/answer/60370db868b6360011ac5a4a/"], ["mineo", ["マイピタ 3GB", "マイピタ 7GB", "マイピタ 15GB", "マイピタ 30GB", "マイピタ 50GB"], false, [["10分かけ放題", 550], ["時間無制限かけ放題", 1210]], "デュアルタイプ向け。標準電話アプリで発信。", "https://mineo.jp/service/voice/kakehoudai/"], ["HISモバイル", ["自由自在2.0 1GB", "自由自在2.0 3GB", "自由自在2.0 7GB", "自由自在2.0 10GB"], false, [["6分かけ放題", 500], ["完全かけ放題", 1480]], "自由自在2.0の小容量向け。20・30GBは6分込み。", "https://his-mobile.com/column/2025_04_05"], ["NUROモバイル", ["バリュープラス VS", "バリュープラス VM", "バリュープラス VL", "バリュープラス VLL", "NEOプラン", "NEOプランW"], false, [["5分かけ放題", 490], ["10分かけ放題", 880], ["かけ放題", 1430]], "音声通話付きSIM用。かけ放題ジャストは別プラン。", "https://mobile.nuro.jp/plan/"], ["BIGLOBEモバイル", ["音声通話SIM プランS", "音声通話SIM プランR", "音声通話SIM プランM"], false, [["3分かけ放題", 660], ["10分かけ放題", 913], ["通話パック60", 660], ["通話パック90", 913]], "BIGLOBEでんわ経由。パックは月1,188円分または1,782円分。", "https://join.biglobe.ne.jp/mobile/option/bigtel.html"], ["BIGLOBEモバイル", ["音声通話SIM プランS", "音声通話SIM プランR", "音声通話SIM プランM"], true, [["スマート留守電", 319]], "転送通話料など別途。", "https://join.biglobe.ne.jp/mobile/option/smart-rusuden.html"], ["LIBMO", ["超なっとくプラン 音声 5GB", "超なっとくプラン 音声 10GB", "超なっとくプラン 音声 20GB", "超なっとくプラン 音声 40GB", "超なっとくプラン 音声 60GB"], false, [["5分かけ放題", 550], ["10分かけ放題", 770], ["かけ放題マックス", 1430]], "キャンペーンの一時値引き前の月額。", "https://www.libmo.jp/campaign/call_discount/"], ["J:COM MOBILE", ["Aプラン ST 1GB", "Aプラン SU 1GB", "Aプラン スマホセット / 長期タイプS 1GB", "Aプラン ST 5GB", "Aプラン SU 5GB", "Aプラン スマホセット / 長期タイプS 5GB", "Aプラン ST 10GB", "Aプラン SU 10GB", "Aプラン スマホセット / 長期タイプS 10GB", "Aプラン ST 20GB", "Aプラン SU 20GB", "Aプラン スマホセット / 長期タイプS 20GB", "Aプラン ST 50GB", "Aプラン SU 50GB"], false, [["かけ放題（5分／回）", 550], ["かけ放題（60分／回）", 1650]], "1通話ごとの上限。超過後30秒22円。旧プランの新規追加可否は要確認。", "https://www.jcom.co.jp/service/mobile/option/kakehodai/"], ["スターモバイル", ["スターモバイルD"], false, [["24時間かけ放題アプリ", 1870]], "Dコース向け。D1・D2等とは区別。", "https://www.starservice.jp/payment/user/d-op24/monthly/"], ["だれでもモバイル", ["かけ放題付きSIM 1GB", "かけ放題付きSIM 3GB", "かけ放題付きSIM 5GB", "かけ放題付きSIM 7GB", "かけ放題付きSIM 10GB", "かけ放題付きSIM 20GB", "電話10分かけ放題プラン 1GB", "電話10分かけ放題プラン 3GB", "電話10分かけ放題プラン 5GB", "電話10分かけ放題プラン 10GB", "電話10分かけ放題プラン 20GB"], true, [["留守番電話", 550]], "申込から最大4日程度。対象回線を確認。", "https://daredemomobile.com/option/voicemail.php"], ["イオンモバイル", ["やさしいプラン mini.", "さいてきプラン 0.5GB", "さいてきプラン 1GB", "シェア音声プラン 1GB", "やさしい音声プラン 1GB", "やさしいシェア音声プラン 1GB", "さいてきプラン 2GB", "シェア音声プラン 2GB", "やさしい音声プラン 2GB", "やさしいシェア音声プラン 2GB", "さいてきプラン 3GB", "シェア音声プラン 3GB", "やさしい音声プラン 3GB", "やさしいシェア音声プラン 3GB", "さいてきプラン 4GB", "シェア音声プラン 4GB", "やさしい音声プラン 4GB", "やさしいシェア音声プラン 4GB", "さいてきプラン 5GB", "シェア音声プラン 5GB", "やさしい音声プラン 5GB", "やさしいシェア音声プラン 5GB", "さいてきプラン 6GB", "シェア音声プラン 6GB", "やさしい音声プラン 6GB", "やさしいシェア音声プラン 6GB", "さいてきプラン 7GB", "シェア音声プラン 7GB", "やさしい音声プラン 7GB", "やさしいシェア音声プラン 7GB", "さいてきプラン 8GB", "シェア音声プラン 8GB", "やさしい音声プラン 8GB", "やさしいシェア音声プラン 8GB", "さいてきプラン 9GB", "シェア音声プラン 9GB", "やさしい音声プラン 9GB", "やさしいシェア音声プラン 9GB", "さいてきプラン 10GB", "シェア音声プラン 10GB", "やさしい音声プラン 10GB", "やさしいシェア音声プラン 10GB", "さいてきプラン MORIMORI 20GB", "シェア音声プラン 20GB", "やさしい音声プラン 20GB", "やさしいシェア音声プラン 20GB", "さいてきプラン MORIMORI 25GB", "シェア音声プラン 25GB", "さいてきプラン MORIMORI 30GB", "シェア音声プラン 30GB", "さいてきプラン MORIMORI 35GB", "シェア音声プラン 35GB", "さいてきプラン MORIMORI 40GB", "シェア音声プラン 40GB", "さいてきプラン MORIMORI 45GB", "シェア音声プラン 45GB", "さいてきプラン MORIMORI 50GB", "シェア音声プラン 50GB", "さいてきプラン MORIMORI 55GB", "シェア音声プラン 55GB", "さいてきプラン MORIMORI 60GB", "シェア音声プラン 60GB", "さいてきプラン MORIMORI 65GB", "シェア音声プラン 65GB", "さいてきプラン MORIMORI 70GB", "シェア音声プラン 70GB", "さいてきプラン MORIMORI 75GB", "シェア音声プラン 75GB", "さいてきプラン MORIMORI 80GB", "シェア音声プラン 80GB", "さいてきプラン MORIMORI 85GB", "シェア音声プラン 85GB", "さいてきプラン MORIMORI 90GB", "シェア音声プラン 90GB", "さいてきプラン MORIMORI 95GB", "シェア音声プラン 95GB", "さいてきプラン MORIMORI 100GB", "シェア音声プラン 100GB", "さいてきプラン MORIMORI 105GB", "シェア音声プラン 105GB", "さいてきプラン MORIMORI 110GB", "シェア音声プラン 110GB", "さいてきプラン MORIMORI 115GB", "シェア音声プラン 115GB", "さいてきプラン MORIMORI 120GB", "シェア音声プラン 120GB", "さいてきプラン MORIMORI 125GB", "シェア音声プラン 125GB", "さいてきプラン MORIMORI 130GB", "シェア音声プラン 130GB", "さいてきプラン MORIMORI 135GB", "シェア音声プラン 135GB", "さいてきプラン MORIMORI 140GB", "シェア音声プラン 140GB", "さいてきプラン MORIMORI 145GB", "シェア音声プラン 145GB", "さいてきプラン MORIMORI 150GB", "シェア音声プラン 150GB", "さいてきプラン MORIMORI 155GB", "シェア音声プラン 155GB", "さいてきプラン MORIMORI 160GB", "シェア音声プラン 160GB", "さいてきプラン MORIMORI 165GB", "シェア音声プラン 165GB", "さいてきプラン MORIMORI 170GB", "シェア音声プラン 170GB", "さいてきプラン MORIMORI 175GB", "シェア音声プラン 175GB", "さいてきプラン MORIMORI 180GB", "シェア音声プラン 180GB", "さいてきプラン MORIMORI 185GB", "シェア音声プラン 185GB", "さいてきプラン MORIMORI 190GB", "シェア音声プラン 190GB", "さいてきプラン MORIMORI 195GB", "シェア音声プラン 195GB", "さいてきプラン MORIMORI 200GB", "シェア音声プラン 200GB", "さいてきプラン 12GB", "さいてきプラン 14GB", "シェア音声プラン 12GB", "シェア音声プラン 14GB"], true, [["留守番電話", 330], ["割り込み電話着信", 220]], "音声回線用。回線タイプ別の対応条件を確認。", "https://aeonmobile.jp/option/voice/"], ["楽天モバイル", ["Rakuten最強プラン"], true, [["留守番電話", 330], ["割込通話", 220]], "2024年12月から有料。無料期間の契約には加算不要。", "https://network.mobile.rakuten.co.jp/information/news/service/3040/"], ["LINEMO", ["LINEMOベストプラン", "LINEMOベストプランV", "ミニプラン", "スマホプラン"], true, [["留守電パック", 220]], "転送時の発信料は別途確認。", "https://www.linemo.jp/service/pdf/answering_pack.pdf"], ["OCN モバイル ONE", ["新コース 1GB", "新コース 音声 3GB", "新コース 音声 6GB", "新コース 音声 10GB"], false, [["OCNでんわ トップ3かけ放題", 935]], "OCNでんわ対象通話。既存音声契約用。", "https://support.ocn.ne.jp/ocndenwa/faq/detail/pid2300000gcj/"], ["OCN モバイル ONE", ["新コース 1GB", "新コース 音声 3GB", "新コース 音声 6GB", "新コース 音声 10GB"], false, [["OCNでんわ 10分かけ放題", 935]], "OCNでんわ対象通話。既存音声契約用。", "https://support.ocn.ne.jp/ocndenwa/faq/detail/pid2300000eo9/"], ["OCN モバイル ONE", ["新コース 1GB", "新コース 音声 3GB", "新コース 音声 6GB", "新コース 音声 10GB"], false, [["OCNでんわ 完全かけ放題", 1430]], "OCNでんわ対象通話。既存音声契約用。", "https://support.ocn.ne.jp/ocndenwa/faq/detail/pid2300000gck/"], ["mineo", ["マイピタ 3GB", "マイピタ 7GB"], true, [["パケット放題 3Mbps", 385]], "デュアルタイプ。1Mbpsは月額無料。速度制限条件とオプション変更要否を確認。", "https://mineo.jp/service/data/packet-free/"], ["mineo", ["マイピタ 15GB", "マイピタ 30GB", "マイピタ 50GB"], true, [["パケット放題 3Mbps", 0]], "対象容量で月額無料。申込要否・速度制限条件は原典参照。", "https://mineo.jp/service/data/packet-free/"], ["ahamo", ["ahamo"], true, [["大盛り（＋80GB）", 1980]], "2022年6月9日から2026年11月30日まで。2026年12月の改定で自動廃止。", "https://www.docomo.ne.jp/info/news_release/2022/06/06_01.html"], ["ペンギンモバイル", ["音声通話付SIM 5GB", "音声通話付SIM 24GB", "音声通話付SIM 30GB", "音声通話付SIM 40GB", "音声通話付SIM 120GB"], false, [["フルカケホ", 2035]], "2023年6月以降の通常額。過去額は照会日別に表示。", "https://jlba.club/penguin-mobile/archives/23979"]];
for (const [c,names,extra,items,text,url] of menu17) {
  for (const p of plans) {
    if (p.c !== c || !names.includes(p.n)) continue;
    (p.guides17 ||= []).push([text,url]);
    if (extra) (p.extras17 ||= []).push(...items);
    else if (!p.full14) (p.calls17 ||= []).push(...items);
  }
}
const menu18=[["ahamo", ["ahamo"], true, [["留守番電話", 330], ["キャッチホン", 220]], "2026年2月25日から留守番電話・キャッチホンを提供。ドコモの音声オプション定額料割引は引き継ぎません。変更月の扱いは要確認。", "https://ahamo.com/news/ima1bh000000eifd.html"], ["docomo", ["ドコモ MAX", "eximo", "irumo 0.5GB", "irumo 3GB", "irumo 6GB", "irumo 9GB", "ドコモ mini 4GB", "ドコモ mini 10GB", "ドコモ ポイ活 MAX", "ドコモ ポイ活 20", "5Gギガホ プレミア"], true, [["留守番電話", 330]], "留守番電話は別途申込。再生時の通話料は別。", "https://www.docomo.ne.jp/service/answer_phone/index.html"], ["docomo", ["ドコモ MAX", "eximo", "irumo 0.5GB", "irumo 3GB", "irumo 6GB", "irumo 9GB", "ドコモ mini 4GB", "ドコモ mini 10GB", "ドコモ ポイ活 MAX", "ドコモ ポイ活 20", "5Gギガホ プレミア"], true, [["キャッチホン", 220]], "キャッチホンは別途申込。", "https://www.docomo.ne.jp/service/catch_phone/"], ["docomo", ["ドコモ MAX", "eximo", "irumo 0.5GB", "irumo 3GB", "irumo 6GB", "irumo 9GB", "ドコモ mini 4GB", "ドコモ mini 10GB", "ドコモ ポイ活 MAX", "ドコモ ポイ活 20", "5Gギガホ プレミア"], true, [], "定額料割引は2023年7月以降に対象通話オプションを新規申込、同月に付加サービスも契約する場合。通常月の試算です。定額料が発生しない月・2024年6月以降の翌月適用予約・解約時は原典を確認。", "https://www.docomo.ne.jp/charge/onsei_option/"], ["日本通信SIM", ["合理的 みんなのプラン", "合理的 50GBプラン", "合理的シンプル290", "合理的20GBプラン", "合理的かけほプラン"], true, [["留守番電話", 330], ["キャッチホン", 220]], "音声SIM用。いずれも申込が必要。", "https://www.nihontsushin.com/support/support_option_voice.html"], ["UQ mobile", ["くりこしプラン S", "くりこしプラン M", "くりこしプラン L", "スマホプラン S", "スマホプラン M", "スマホプラン L", "スマホプラン R"], false, [["通話パック（最大60分／月）", 550], ["かけ放題（10分／回）", 770], ["かけ放題（24時間）", 1870]], "4G LTEの旧プラン専用。通話パックは月2,640円分の国内通話が対象。対象外番号あり。", "https://www.uqwimax.jp/mobile/plan/option/calling-option-4glte/"], ["OCN モバイル ONE", ["新コース 1GB", "新コース 音声 3GB", "新コース 音声 6GB", "新コース 音声 10GB"], true, [["留守番電話", 330]], "音声対応SIM用。OCNでんわ専用機能とは別契約。", "https://support.ocn.ne.jp/ocndenwa/faq/detail/pid2300000epp/"], ["ペンギンモバイル", ["音声通話付SIM", "音声通話付SIM 5GB", "音声通話付SIM 24GB", "音声通話付SIM 30GB", "音声通話付SIM 40GB", "音声通話付SIM 120GB"], true, [["留守番電話", 330]], "マイページから申込。", "https://jlba.club/penguin-mobile/app"], ["J:COM MOBILE", ["Aプラン ST 1GB", "Aプラン SU 1GB", "Aプラン ST 5GB", "Aプラン SU 5GB", "Aプラン ST 10GB", "Aプラン SU 10GB", "Aプラン ST 20GB", "Aプラン SU 20GB", "Aプラン ST 50GB", "Aプラン SU 50GB"], true, [["割込通話", 220], ["お留守番サービスEX", 330], ["迷惑電話撃退", 110], ["三者通話", 220]], "申込が必要。割込通話より迷惑電話撃退等が優先。保留中の通話料などは別。", "https://www.jcom.co.jp/service/mobile/option/"], ["だれでもモバイル", ["かけ放題付きSIM 1GB", "かけ放題付きSIM 3GB", "かけ放題付きSIM 5GB", "かけ放題付きSIM 7GB", "かけ放題付きSIM 10GB", "かけ放題付きSIM 20GB", "電話10分かけ放題プラン 1GB", "電話10分かけ放題プラン 3GB", "電話10分かけ放題プラン 5GB", "電話10分かけ放題プラン 10GB", "電話10分かけ放題プラン 20GB"], true, [["割り込み電話着信", 440]], "申込後、利用開始には時間を要する場合があります。", "https://daredemomobile.com/option/voicecatch.php"], ["mineo", ["マイピタ 3GB", "マイピタ 7GB", "マイピタ 15GB", "マイピタ 30GB", "マイピタ 50GB"], false, [["10分通話パック（月合計最大10分）", 110]], "国内通話440円分まで。かけ放題と併用不可。対象外番号あり。", "https://mineo.jp/service/voice/voicepack/"], ["IIJmio", ["ギガプラン 2GB", "ギガプラン 5GB", "ギガプラン 10GB", "ギガプラン 15GB", "ギガプラン 25GB", "ギガプラン 35GB", "ギガプラン 45GB", "ギガプラン 55GB", "ギガプラン SMS SIM 2GB", "ギガプラン データSIM（タイプD） 2GB", "ギガプラン データeSIM（タイプI） 2GB", "ギガプラン SMS SIM 5GB", "ギガプラン データSIM（タイプD） 5GB", "ギガプラン データeSIM（タイプI） 5GB", "ギガプラン SMS SIM 10GB", "ギガプラン データSIM（タイプD） 10GB", "ギガプラン データeSIM（タイプI） 10GB", "ギガプラン SMS SIM 15GB", "ギガプラン データSIM（タイプD） 15GB", "ギガプラン データeSIM（タイプI） 15GB", "ギガプラン SMS SIM 25GB", "ギガプラン データSIM（タイプD） 25GB", "ギガプラン データeSIM（タイプI） 25GB", "ギガプラン SMS SIM 35GB", "ギガプラン データSIM（タイプD） 35GB", "ギガプラン データeSIM（タイプI） 35GB", "ギガプラン SMS SIM 45GB", "ギガプラン データSIM（タイプD） 45GB", "ギガプラン データeSIM（タイプI） 45GB", "ギガプラン SMS SIM 55GB", "ギガプラン データSIM（タイプD） 55GB", "ギガプラン データeSIM（タイプI） 55GB"], true, [], "追加データ量は1GBあたり220円。当月末まで有効。都度購入のため月額に含めません。", "https://help.iijmio.jp/answer/6b16672bb9f51905e0e3ea5f/"]];
for (const [c,names,extra,items,text,url] of menu18) {
  for (const p of plans) {
    if (p.c !== c || !names.includes(p.n)) continue;
    (p.guides17 ||= []).push([text,url]);
    if (extra) (p.extras17 ||= []).push(...items);
    else if (!p.full14) (p.calls17 ||= []).push(...items);
  }
}
function services17(p,day) {
  const items=p.extras17||[];
  if (p.c==="LINEMO" && day<"2022-10-04") return items.filter(([n])=>n!=="留守電パック");
  if (p.c==="ahamo") return items.filter(([name])=>name.startsWith("大盛り") ?
    day>="2022-06-09" && day<="2026-11-30" : day>="2026-02-25");
  if (p.c==="楽天モバイル" && day<"2024-12-01") return [];
  return items;
}
let confirmed18=false;
function eligible18(p) {
  return p.c==="docomo" && p.extras17 && !earlyVoice17 && asat()>="2023-07-01" &&
    [880,1980].includes(options14(p)?.[option]?.[1]);
}
function priced18(p) {
  const rows=services17(p,asat());
  if (p.c==="UQ mobile") {
    const voice=options14(p)?.[option]?.[0] || "";
    const free=p.n.startsWith("コミコミプラン") || ["通話放題","通話放題ライト（10分）","通話パック60"].includes(voice);
    if(free)return rows.map(([n,v])=>n==="電話きほんパック（V）"?[n+"（対象プラン・通話オプション加入）",0]:[n,v]);
  }
  if(!confirmed18 || !eligible18(p)) return rows;
  return rows.map(([n,v])=>["留守番電話","キャッチホン"].includes(n)?
    [n+"（定額料割引 −"+v+"円）",0]:[n,v]);
}

index12.push(...[["mineo", "施策", "敬老の日にスマホ新生活キャンペーン", "掲載期間", "2022-10-31", "https://web.archive.org/web/20220928233316id_/https://mineo.jp/campaign/", "2022-09-12", "https://mineo.jp/campaign/"], ["イオンモバイル", "施策", "イオンモバイルWINTER CAMPAIGN", "掲載期間", "2023-01-09", "https://web.archive.org/web/20221203183213id_/https://aeonmobile.jp/campaign/", "2022-12-01", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "【Apple専門店NEWCOM】限定キャンペーン", "掲載期間", "2022-12-25", "https://web.archive.org/web/20221203183213id_/https://aeonmobile.jp/campaign/", "2022-12-03", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "イオンブラックフライデー", "掲載期間", "2023-11-26", "https://web.archive.org/web/20231112192200id_/https://aeonmobile.jp/campaign/", "2023-11-02", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "ブラックパンダの壁紙プレゼント!", "掲載期間", "2023-11-26", "https://web.archive.org/web/20231112192200id_/https://aeonmobile.jp/campaign/", "2023-11-02", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "どうする?乗換えキャンペーン", "掲載期間", "2023-11-30", "https://web.archive.org/web/20231112192200id_/https://aeonmobile.jp/campaign/", "2023-10-02", "https://aeonmobile.jp/campaign/"], ["mineo", "施策", "マイピタ最大12カ月間 528円割引キャンペーン", "掲載期間", "2023-11-30", "https://web.archive.org/web/20231127151306id_/https://mineo.jp/campaign/", "2023-10-04", "https://mineo.jp/campaign/"], ["mineo", "施策", "AQUOS sense8購入で電子マネーギフトプレゼントキャンペーン", "掲載期間", "2023-12-28", "https://web.archive.org/web/20231127151306id_/https://mineo.jp/campaign/", "2023-11-17", "https://mineo.jp/campaign/"], ["mineo", "施策", "Redmi 12 5G購入で電子マネーギフトプレゼントキャンペーン", "掲載期間", "2023-11-30", "https://web.archive.org/web/20231127151306id_/https://mineo.jp/campaign/", "2023-10-27", "https://mineo.jp/campaign/"], ["mineo", "施策", "moto g52j 5G II購入で電子マネーギフトプレゼントキャンペーン", "掲載期間", "2023-12-28", "https://web.archive.org/web/20231127151306id_/https://mineo.jp/campaign/", "2023-10-05", "https://mineo.jp/campaign/"], ["mineo", "施策", "AndroidTM端末保証最大2カ月無料キャンぺーン", "掲載期間", "2024-01-31", "https://web.archive.org/web/20231127151306id_/https://mineo.jp/campaign/", "2023-11-17", "https://mineo.jp/campaign/"], ["mineo", "施策", "夜間フリー割引キャンペーン", "掲載期間", "2023-11-30", "https://web.archive.org/web/20231127151306id_/https://mineo.jp/campaign/", "2023-09-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "かけ放題初月無料", "掲載期間", "2024-03-31", "https://web.archive.org/web/20231127151306id_/https://mineo.jp/campaign/", "2022-03-01", "https://mineo.jp/campaign/"], ["イオンモバイル", "施策", "11月キャンペーン（店頭）", "掲載期間", "2026-11-30", "https://web.archive.org/web/20261109033602id_/https://aeonmobile.jp/campaign/", "2026-11-04", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "イオンブラックフライデー（店頭）", "掲載期間", "2026-11-30", "https://web.archive.org/web/20261109033602id_/https://aeonmobile.jp/campaign/", "2026-11-01", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "イオンモバイルDAYS（店頭）", "掲載期間", "2026-11-10", "https://web.archive.org/web/20261109033602id_/https://aeonmobile.jp/campaign/", "2026-11-01", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "ブラックパンダの壁紙プレゼント!", "掲載期間", "2026-11-30", "https://web.archive.org/web/20261109033602id_/https://aeonmobile.jp/campaign/", "2026-10-27", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "イオン株式会社の株主さま限定キャンペーン", "掲載期間", "2026-11-10", "https://web.archive.org/web/20261109033602id_/https://aeonmobile.jp/campaign/", "2026-10-21", "https://aeonmobile.jp/campaign/"], ["au", "施策", "新iPhone機種変更おトク割", "掲載期間", "2022-11-30", "https://web.archive.org/web/20221007211355id_/https://www.au.com/mobile/campaign/", "2022-09-16", "https://www.au.com/mobile/campaign/"], ["au", "施策", "はじめよう!Apple Watchキャンペーン 2022", "掲載期間", "2022-12-31", "https://web.archive.org/web/20221007211355id_/https://www.au.com/mobile/campaign/", "2022-09-16", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Galaxy S22/S22 Ultra 購入キャンペーン", "掲載期間", "2022-10-31", "https://web.archive.org/web/20221007211355id_/https://www.au.com/mobile/campaign/", "2022-09-08", "https://www.au.com/mobile/campaign/"], ["au", "施策", "5Gプランもっとワクワクキャンペーン", "掲載期間", "2022-11-30", "https://web.archive.org/web/20221007211355id_/https://www.au.com/mobile/campaign/", "2022-06-10", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Xperiaウインターキャンペーン", "掲載期間", "2024-01-31", "https://web.archive.org/web/20231123025626id_/https://www.au.com/mobile/campaign/", "2023-11-01", "https://www.au.com/mobile/campaign/"], ["au", "施策", "【au Online Shop限定モデル】au Xperia 5 V デビューキャンペーン", "掲載期間", "2024-01-31", "https://web.archive.org/web/20231123025626id_/https://www.au.com/mobile/campaign/", "2023-10-13", "https://www.au.com/mobile/campaign/"], ["au", "施策", "iPhone下取り増額キャンペーン", "掲載期間", "2024-12-25", "https://web.archive.org/web/20241203114607id_/https://www.au.com/mobile/campaign/", "2024-07-18", "https://www.au.com/mobile/campaign/"], ["mineo", "施策", "スマホって意外とかんたん! 契約事務手数料無料!ぎゅ~っと凝縮! 格安スマホパッケージ", "保存日（UTC）", "2022-09-28", "https://web.archive.org/web/20220928233316id_/https://mineo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mineo.jp/campaign/"], ["mineo", "施策", "かけ放題キャンペーン", "保存日（UTC）", "2022-09-28", "https://web.archive.org/web/20220928233316id_/https://mineo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mineo.jp/campaign/"], ["mineo", "施策", "最大1年間割引キャンペーン実施中! かけ放題サービス 国内通話かけ放題サービス 誰とでも何度でもかけ放題!", "保存日（UTC）", "2022-09-28", "https://web.archive.org/web/20220928233316id_/https://mineo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mineo.jp/campaign/"], ["au", "施策", "Google Pixel 7 Pro&Google Pixel 7 キャンペーン~Google One~", "保存日（UTC）", "2022-10-07", "https://web.archive.org/web/20221007211355id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Google Pixel 7 Pro & 7ご購入特典", "保存日（UTC）", "2022-10-07", "https://web.archive.org/web/20221007211355id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Google Pixel Watch をおトクにスタートしよう!", "保存日（UTC）", "2022-10-07", "https://web.archive.org/web/20221007211355id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Xperia 1 IV をお得に買おうキャンペーン", "保存日（UTC）", "2022-10-07", "https://web.archive.org/web/20221007211355id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Xperia 5 IV 予約キャンペーン", "保存日（UTC）", "2022-10-07", "https://web.archive.org/web/20221007211355id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Xperia 5 IV オンライン限定キャンペーン", "保存日（UTC）", "2022-10-07", "https://web.archive.org/web/20221007211355id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Galaxy Watch5 をおトクにスタートしよう!", "保存日（UTC）", "2022-10-07", "https://web.archive.org/web/20221007211355id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Galaxy Z Fold4/Z Flip4 予約&購入キャンペーン", "保存日（UTC）", "2022-10-07", "https://web.archive.org/web/20221007211355id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["NUROモバイル", "施策", "Xperia 10 IVご購入キャンペーン", "保存日（UTC）", "2022-10-30", "https://web.archive.org/web/20221030075136id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["イオンモバイル", "施策", "イオンスマホ→イオンモバイル乗り換えキャンペーン", "保存日（UTC）", "2022-12-03", "https://web.archive.org/web/20221203183213id_/https://aeonmobile.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://aeonmobile.jp/campaign/"], ["LIBMO", "施策", "スマホ大特価セール(2.2万円相当還元プログラム)", "保存日（UTC）", "2023-09-23", "https://web.archive.org/web/20230923120342id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["LIBMO", "施策", "生活応援キャンペーン第2弾", "保存日（UTC）", "2023-09-23", "https://web.archive.org/web/20230923120342id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["LIBMO", "施策", "端末割引プログラム(Wi-Fiルータ専用)", "保存日（UTC）", "2023-09-23", "https://web.archive.org/web/20230923120342id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["Y!mobile", "施策", "【認定中古品】おトクな端末を見つけたらチャンス!", "保存日（UTC）", "2023-09-24", "https://web.archive.org/web/20230924132029id_/https://www.ymobile.jp/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.ymobile.jp/cp/"], ["NUROモバイル", "施策", "かけ放題プランお乗り換え特典", "保存日（UTC）", "2023-10-04", "https://web.archive.org/web/20231004183223id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["NUROモバイル", "施策", "端末補償同時申込特典", "保存日（UTC）", "2023-10-04", "https://web.archive.org/web/20231004183223id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["au", "施策", "Galaxy Z Flip5購入キャンペーン", "保存日（UTC）", "2023-11-23", "https://web.archive.org/web/20231123025626id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "【au Online Shop限定モデル】 AQUOS sense8 デビューキャンペーン", "保存日（UTC）", "2023-11-23", "https://web.archive.org/web/20231123025626id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "セットでおトク!キャンペーン", "保存日（UTC）", "2023-11-23", "https://web.archive.org/web/20231123025626id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "「Xiaomi TV A Pro」スマートテレビ発売キャンペーン", "保存日（UTC）", "2023-11-23", "https://web.archive.org/web/20231123025626id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "iPhone機種変更おトク割(4G)", "保存日（UTC）", "2023-11-23", "https://web.archive.org/web/20231123025626id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "auケータイ→スマホスタート特典", "保存日（UTC）", "2023-11-23", "https://web.archive.org/web/20231123025626id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "【Google Pixel 7a Coral限定】 赤のエンタメパックキャンペーン", "保存日（UTC）", "2023-11-23", "https://web.archive.org/web/20231123025626id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["NUROモバイル", "施策", "5分かけ放題プランお申し込み特典", "保存日（UTC）", "2024-09-27", "https://web.archive.org/web/20240927043436id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["イオンモバイル", "施策", "AQUOS wish3[楽天版]キャンペーン", "保存日（UTC）", "2024-10-09", "https://web.archive.org/web/20241009215018id_/https://aeonmobile.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://aeonmobile.jp/campaign/"], ["au", "施策", "Galaxy Pontaポイントプレゼントキャンペーン", "保存日（UTC）", "2024-12-03", "https://web.archive.org/web/20241203114607id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "スマホMNPおトク割(au)", "保存日（UTC）", "2024-12-03", "https://web.archive.org/web/20241203114607id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "au Online Shop×auカブコム証券 スペシャルキャンペーン", "保存日（UTC）", "2024-12-03", "https://web.archive.org/web/20241203114607id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "AQUOS sense9 デビューキャンペーン", "保存日（UTC）", "2024-12-03", "https://web.archive.org/web/20241203114607id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Galaxy S24 Ultra機種変更おトク割", "保存日（UTC）", "2024-12-03", "https://web.archive.org/web/20241203114607id_/https://www.au.com/mobile/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.au.com/mobile/campaign/"], ["LIBMO", "施策", "サンキュー60GBキャンペーン", "保存日（UTC）", "2025-10-09", "https://web.archive.org/web/20251009024131id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["LIBMO", "施策", "サンキュー60GBキャンペーン(新規申込向け)", "保存日（UTC）", "2025-10-09", "https://web.archive.org/web/20251009024131id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["LIBMO", "施策", "かけ放題割引キャンペーン", "保存日（UTC）", "2025-10-09", "https://web.archive.org/web/20251009024131id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["NUROモバイル", "施策", "So-net 光とセットでスマホ代が3年間割引! VMプラン(5GB)なら499円/月 光回線とスマホをまとめておトクに!", "保存日（UTC）", "2026-10-18", "https://web.archive.org/web/20261018082927id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["NUROモバイル", "施策", "鬼滅の刃コラボキャンペーン", "保存日（UTC）", "2026-10-18", "https://web.archive.org/web/20261018082927id_/https://mobile.nuro.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://mobile.nuro.jp/campaign/"], ["LIBMO", "施策", "WEB得キャンペーン", "保存日（UTC）", "2026-11-03", "https://web.archive.org/web/20261103085255id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["LIBMO", "施策", "2,500ポイント還元キャンペーン", "保存日（UTC）", "2026-11-03", "https://web.archive.org/web/20261103085255id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["LIBMO", "施策", "TOKAI SAFEキャンペーン", "保存日（UTC）", "2026-11-03", "https://web.archive.org/web/20261103085255id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["LIBMO", "施策", "最大2.3万円相当還元キャンペーン(スマホ大特価セール)", "保存日（UTC）", "2026-11-03", "https://web.archive.org/web/20261103085255id_/https://www.libmo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.libmo.jp/campaign/"], ["mineo", "施策", "10分・時間無制限かけ放題 初月無料（当初発表）", "掲載期間", "2024-03-31", "https://optage.co.jp/press/2022/press_3.html", "2022-03-01", "https://optage.co.jp/press/2022/press_3.html"], ["mineo", "施策", "かけ放題割引キャンペーン（当初発表）", "掲載期間", "2023-03-31", "https://optage.co.jp/press/2022/press_3.html", "2022-03-01", "https://optage.co.jp/press/2022/press_3.html"], ["mineo", "施策", "マイピタ最大12カ月間528円割引（発表資料）", "掲載期間", "2023-11-30", "https://optage.co.jp/press/2023/press_27.html", "2023-10-04", "https://optage.co.jp/press/2023/press_27.html"], ["IIJmio", "施策", "「IIJmioギガプラン半額キャンペーン」実施のお知らせ", "告知日", "2026-12-22", "https://www.iijmio.jp/info/iij/1793256547.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "スマホ大特価セール(期間限定のりかえ価格)実施のお知らせ", "掲載期間", "2027-01-04", "https://www.iijmio.jp/info/iij/1795480853.html", "2026-12-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "回線セット特価(期間限定)実施のお知らせ（告知 2026-12-01）", "掲載期間", "2027-01-04", "https://www.iijmio.jp/info/iij/1795480751.html", "2026-12-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル もう1つプレゼントキャンペーン」実施のお知らせ", "掲載期間", "2027-03-31", "https://www.iijmio.jp/info/iij/1795575243.html", "2026-12-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "回線セット特価での端末販売のお知らせ（告知 2026-12-01）", "告知日", "2026-12-01", "https://www.iijmio.jp/info/iij/1795480666.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "スマホ大特価セール(期間限定のりかえ価格)実施のお知らせ", "掲載期間", "2026-11-30", "https://www.iijmio.jp/info/iij/1793240285.html", "2026-11-05", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "すみっコぐらしアンバサダー記念キャンペーン第3弾実施のお知らせ", "掲載期間", "2026-12-24", "https://www.iijmio.jp/info/iij/1794275580.html", "2026-11-17", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「通話定額オプション割引特典」の名称変更について", "告知日", "2026-11-05", "https://www.iijmio.jp/info/iij/1793260397.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "回線セット特価(期間限定)実施のお知らせ（告知 2026-11-05）", "掲載期間", "2026-11-30", "https://www.iijmio.jp/info/iij/1793240595.html", "2026-11-05", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "回線セット特価での端末販売のお知らせ（告知 2026-11-05）", "告知日", "2026-11-05", "https://www.iijmio.jp/info/iij/1793240644.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「25ギガプランお試し割」実施のお知らせ", "告知日", "2026-11-05", "https://www.iijmio.jp/info/iij/1780366741.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ハッピースマイルキャンペーン+」実施のお知らせ", "告知日", "2026-10-22", "https://www.iijmio.jp/info/iij/1780388508.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "IIJmio 25ギガプランがおトクにご利用いただける「ハッピープライスキャンペーン+」実施のお知らせ", "告知日", "2026-10-22", "https://www.iijmio.jp/info/iij/1780386103.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "スマホ大特価セール(期間限定のりかえ価格)実施のお知らせ", "掲載期間", "2026-11-04", "https://www.iijmio.jp/info/iij/1780297417.html", "2026-06-09", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「IIJmioクーポンカード/デジタル20%増量キャンペーン」実施のお知らせ", "掲載期間", "2026-11-30", "https://www.iijmio.jp/info/iij/1789614016.html", "2026-10-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "回線セット特価での端末販売のお知らせ（告知 2026-10-01）", "告知日", "2026-10-01", "https://www.iijmio.jp/info/iij/1780297531.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「25ギガプラン ステップアップキャンペーン」実施のお知らせ", "告知日", "2026-09-01", "https://www.iijmio.jp/info/iij/1787645692.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「音声限定!SIM交換手数料割引キャンペーン」実施のお知らせ", "掲載期間", "2026-11-04", "https://www.iijmio.jp/info/iij/1787640923.html", "2026-09-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "回線セット特価(期間限定)実施のお知らせ（告知 2026-09-01）", "掲載期間", "2026-11-04", "https://www.iijmio.jp/info/iij/1780297503.html", "2026-06-09", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "IIJmio「ハッピープライスキャンペーン+」におけるデータ増量特典追加のお知らせ", "掲載期間", "2026-11-04", "https://www.iijmio.jp/info/iij/1787203578.html", "2026-08-25", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「eSIMスタート応援キャンペーン」実施のお知らせ", "掲載期間", "2026-11-04", "https://www.iijmio.jp/info/iij/1787204754.html", "2026-09-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「SIMプロファイル発行手数料割引キャンペーン」実施のお知らせ", "掲載期間", "2026-11-04", "https://www.iijmio.jp/info/iij/1787206061.html", "2026-09-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「eSIM初期費用割引キャンペーン」実施のお知らせ", "掲載期間", "2026-11-04", "https://www.iijmio.jp/info/iij/1771208601.html", "2026-03-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "Huluワンコインスタートキャンペーン実施のお知らせ", "告知日", "2026-07-24", "https://www.iijmio.jp/info/iij/1783991437.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「IIJmio 海外eSIM夏休み応援キャンペーン」実施のお知らせ", "告知日", "2026-07-07", "https://www.iijmio.jp/info/iij/1782451811.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル もう1つプレゼントキャンペーン」実施のお知らせ", "掲載期間", "2026-09-30", "https://www.iijmio.jp/info/iij/1777622851.html", "2026-06-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ハッピープライスキャンペーン」実施のお知らせ", "掲載期間", "2026-06-08", "https://www.iijmio.jp/info/iij/1769492723.html", "2026-02-03", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ハッピースマイルキャンペーン」実施のお知らせ", "告知日", "2026-05-27", "https://www.iijmio.jp/info/iij/1763441989.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "スマホ大特価セール実施のお知らせ", "掲載期間", "2026-06-08", "https://www.iijmio.jp/info/iij/1769499666.html", "2026-02-03", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "回線セット特価(期間限定)実施のお知らせ（告知 2026-04-01）", "掲載期間", "2026-06-08", "https://www.iijmio.jp/info/iij/1769498323.html", "2026-02-03", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「IIJmioクーポンカード/デジタル20%増量キャンペーン」実施のお知らせ", "掲載期間", "2026-05-31", "https://www.iijmio.jp/info/iij/1774311413.html", "2026-04-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "回線セット特価での端末販売のお知らせ（告知 2026-04-01）", "告知日", "2026-04-01", "https://www.iijmio.jp/info/iij/1769496359.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「15ギガプラン ステップアップキャンペーン」実施のお知らせ", "告知日", "2026-02-20", "https://www.iijmio.jp/info/iij/1770872620.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "回線セット特価実施のお知らせ（告知 2026-01-22）", "掲載期間", "2026-02-02", "https://www.iijmio.jp/info/iij/1763447957.html", "2025-11-21", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "スマホ大特価セール実施のお知らせ", "掲載期間", "2026-02-02", "https://www.iijmio.jp/info/iij/1763432854.html", "2025-11-21", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "回線セット特価での端末販売のお知らせ（告知 2025-12-02）", "告知日", "2025-12-02", "https://www.iijmio.jp/info/iij/1740039820.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル もう1つプレゼントキャンペーン」実施のお知らせ", "掲載期間", "2026-03-31", "https://www.iijmio.jp/info/iij/1763532759.html", "2025-12-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「eSIM初期費用割引キャンペーン」実施のお知らせ", "掲載期間", "2026-01-21", "https://www.iijmio.jp/info/iij/1763365356.html", "2025-11-21", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「15ギガプランお試し割」実施のお知らせ", "告知日", "2025-11-21", "https://www.iijmio.jp/info/iij/1763456410.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ハッピーオータムキャンペーン【スマホ大特価セール】」実施のお知らせ", "掲載期間", "2025-11-20", "https://www.iijmio.jp/info/iij/1755476172.html", "2025-09-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ハッピーオータムキャンペーン【回線セット特価】」実施のお知らせ（告知 2025-11-05）", "掲載期間", "2025-11-20", "https://www.iijmio.jp/info/iij/1755476288.html", "2025-09-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「IIJmioクーポンカード/デジタル20%増量キャンペーン」実施のお知らせ", "掲載期間", "2025-11-30", "https://www.iijmio.jp/info/iij/1758850530.html", "2025-10-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ハッピーオータムキャンペーン【音声eSIM限定!初期費用割引特典】」実施のお知らせ", "掲載期間", "2025-11-20", "https://www.iijmio.jp/info/iij/1757393947.html", "2025-09-17", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「音声限定!SIM交換手数料割引キャンペーン」実施のお知らせ", "掲載期間", "2025-11-20", "https://www.iijmio.jp/info/iij/1757393868.html", "2025-09-17", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ハッピーオータムキャンペーン【音声SIM特典】」実施のお知らせ", "掲載期間", "2025-11-20", "https://www.iijmio.jp/info/iij/1756094795.html", "2025-09-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ハッピーオータムキャンペーン【データeSIMデビュー割】」実施のお知らせ", "掲載期間", "2025-09-30", "https://www.iijmio.jp/info/iij/1756094597.html", "2025-09-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「サマーキャンペーン【スマホ大特価セール】」実施のお知らせ", "掲載期間", "2025-08-31", "https://www.iijmio.jp/info/iij/1747356720.html", "2025-06-03", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「サマーキャンペーン【回線セット特価】」実施のお知らせ（告知 2025-07-22）", "掲載期間", "2025-08-31", "https://www.iijmio.jp/info/iij/1747359047.html", "2025-06-03", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「サマーキャンペーン【SIM特典】」実施のお知らせ", "掲載期間", "2025-08-31", "https://www.iijmio.jp/info/iij/1748409634.html", "2025-06-03", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル もう1つプレゼントキャンペーン」実施のお知らせ", "掲載期間", "2025-09-30", "https://www.iijmio.jp/info/iij/1746067814.html", "2025-06-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「トクトクキャンペーン+【回線セット特価】」実施のお知らせ（告知 2025-05-14）", "掲載期間", "2025-06-02", "https://www.iijmio.jp/info/iij/1737596210.html", "2025-02-04", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「トクトクキャンペーン+【スマホ大特価セール】」実施のお知らせ", "掲載期間", "2025-06-02", "https://www.iijmio.jp/info/iij/1737596126.html", "2025-02-04", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「IIJmioクーポンカード/デジタル20%増量キャンペーン」実施のお知らせ", "掲載期間", "2025-05-31", "https://www.iijmio.jp/info/iij/1742524896.html", "2025-04-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「トクトクキャンペーン+【SIM特典】」実施のお知らせ", "掲載期間", "2025-06-02", "https://www.iijmio.jp/info/iij/1738129995.html", "2025-02-04", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル もう1つプレゼントキャンペーン」実施のお知らせ", "掲載期間", "2025-03-31", "https://www.iijmio.jp/info/iij/1739146799.html", "2025-03-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「トクトクキャンペーン+【春のプラン変更特典】」実施のお知らせ", "掲載期間", "2025-03-30", "https://www.iijmio.jp/info/iij/1738135080.html", "2025-02-04", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "回線セット特価での端末販売のお知らせ（告知 2025-02-04）", "告知日", "2025-02-04", "https://www.iijmio.jp/info/iij/1716341639.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「IIJmioクーポンカード/デジタル20%増量キャンペーン」実施のお知らせ", "掲載期間", "2025-02-28", "https://www.iijmio.jp/info/iij/1737596188.html", "2025-02-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「トクトクキャンペーン【スマホ大特価セール】」実施のお知らせ", "掲載期間", "2025-02-03", "https://www.iijmio.jp/info/iij/1724397322.html", "2024-09-03", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「トクトクキャンペーン【回線セット特価】」実施のお知らせ（告知 2025-01-15）", "掲載期間", "2025-02-03", "https://www.iijmio.jp/info/iij/1724397278.html", "2024-09-03", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「10日間限定タイムセール nubia Ivy」実施のお知らせ", "掲載期間", "2024-12-26", "https://www.iijmio.jp/info/iij/1733363668.html", "2024-12-17", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「IIJmioサプライサービスセール」実施のお知らせ", "掲載期間", "2025-02-03", "https://www.iijmio.jp/info/iij/1732600089.html", "2024-12-03", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「2週間限定タイムセール AQUOS sense8」実施のお知らせ", "掲載期間", "2024-12-16", "https://www.iijmio.jp/info/iij/1731981263.html", "2024-12-03", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル 20%増量キャンペーン」実施のお知らせ", "掲載期間", "2025-01-09", "https://www.iijmio.jp/info/iij/1730856453.html", "2024-11-12", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「2週間限定タイムセール Reno7 A」実施のお知らせ", "掲載期間", "2024-11-28", "https://www.iijmio.jp/info/iij/1730768835.html", "2024-11-15", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「2週間限定タイムセール AQUOS sense8」実施のお知らせ", "掲載期間", "2024-11-14", "https://www.iijmio.jp/info/iij/1729574796.html", "2024-11-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "【更新】IIJmioご愛顧感謝特典「家族割引(複数回線割引)」 10月1日提供開始のお知らせ", "告知日", "2024-10-01", "https://www.iijmio.jp/info/iij/1725002877.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「トクトクキャンペーン【SIM特典】」実施のお知らせ", "告知日", "2024-09-03", "https://www.iijmio.jp/info/iij/1724397351.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「サマーキャンペーン【回線セット特価】」実施のお知らせ（告知 2024-08-22）", "掲載期間", "2024-09-02", "https://www.iijmio.jp/info/iij/1716342602.html", "2024-06-04", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「サマーキャンペーン【スマホ大特価セール】」実施のお知らせ", "掲載期間", "2024-09-02", "https://www.iijmio.jp/info/iij/1716342563.html", "2024-06-04", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル もう1つプレゼントキャンペーン」実施のお知らせ", "掲載期間", "2024-09-30", "https://www.iijmio.jp/info/iij/1720073522.html", "2024-08-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「IIJmioクーポンカード/デジタル20%増量キャンペーン」実施のお知らせ", "掲載期間", "2024-07-31", "https://www.iijmio.jp/info/iij/1717548993.html", "2024-07-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「サマーキャンペーン【SIM特典】」実施のお知らせ", "掲載期間", "2024-09-02", "https://www.iijmio.jp/info/iij/1716450856.html", "2024-06-04", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「シェアNo.1記念キャンペーン(※)【スマホ大特価セール】」実施のお知らせ", "掲載期間", "2024-06-03", "https://www.iijmio.jp/info/iij/1704867931.html", "2024-01-18", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル もう1つプレゼントキャンペーン」実施のお知らせ", "掲載期間", "2024-05-31", "https://www.iijmio.jp/info/iij/1712216898.html", "2024-05-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ご愛顧感謝 機種変更キャンペーン」実施のお知らせ", "掲載期間", "2024-04-30", "https://www.iijmio.jp/info/iij/1704866131.html", "2024-01-18", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "大容量プランキャンペーン延長のお知らせ", "告知日", "2024-04-01", "https://www.iijmio.jp/info/iij/1711350095.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「IIJmioクーポンカード20%増量キャンペーン」実施のお知らせ", "掲載期間", "2024-04-30", "https://www.iijmio.jp/info/iij/1710720778.html", "2024-04-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ギガプランとおうちのネット回線まとめておトクなキャンペーン実施のお知らせ", "告知日", "2024-03-15", "https://www.iijmio.jp/info/iij/1709705932.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "抽選で豪華景品が合計1,000名様に当たる「春の機種変更応援キャンペーン」実施のお知らせ", "掲載期間", "2024-04-30", "https://www.iijmio.jp/info/iij/1710117185.html", "2024-03-15", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "回線セット特価での端末販売のお知らせ（告知 2024-03-12）", "告知日", "2024-03-12", "https://www.iijmio.jp/info/iij/1698126859.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「家族割引キャンペーン」実施のお知らせ", "掲載期間", "2024-06-03", "https://www.iijmio.jp/info/iij/1708306846.html", "2024-03-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "期間限定 回線セット特価端末販売のお知らせ（告知 2024-03-01）", "掲載期間", "2024-06-03", "https://www.iijmio.jp/info/iij/1708306867.html", "2024-03-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル もう1つプレゼントキャンペーン」実施のお知らせ", "掲載期間", "2024-03-31", "https://www.iijmio.jp/info/iij/1707264868.html", "2024-03-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「モバイルルータ大特価キャンペーン」実施のお知らせ", "掲載期間", "2024-03-31", "https://www.iijmio.jp/info/iij/1704866626.html", "2024-01-18", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「シェアNo.1記念キャンペーン(※)【SIM特典】」実施のお知らせ", "掲載期間", "2024-06-03", "https://www.iijmio.jp/info/iij/1704867853.html", "2024-01-18", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ファミリーマート」限定 「IIJmioクーポンカード/デジタル」20%増量キャンペーン実施のお知らせ", "掲載期間", "2024-02-26", "https://www.iijmio.jp/info/iij/1703208889.html", "2024-02-06", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「IIJmioクーポンカード20%増量キャンペーン」実施のお知らせ", "掲載期間", "2024-02-05", "https://www.iijmio.jp/info/iij/1701665789.html", "2023-12-27", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "期間限定 回線セット特価端末販売のお知らせ（告知 2023-12-26）", "掲載期間", "2024-01-31", "https://www.iijmio.jp/info/iij/1702601216.html", "2024-01-10", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ゴーゴーキャンペーン【SIM特典】」延長のお知らせ", "告知日", "2023-12-01", "https://www.iijmio.jp/info/iij/1700784366.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル 20%増量キャンペーン」実施のお知らせ", "掲載期間", "2024-01-09", "https://www.iijmio.jp/info/iij/1700442296.html", "2023-12-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ゴーゴーキャンペーン【スマホ大特価セール】」実施のお知らせ", "掲載期間", "2024-01-17", "https://www.iijmio.jp/info/iij/1698122819.html", "2023-11-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ブラックフライデーセール」実施のお知らせ", "掲載期間", "2023-11-30", "https://www.iijmio.jp/info/iij/1698126017.html", "2023-11-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ファミリーマート」限定 「IIJmioクーポンカード/デジタル」20%増量キャンペーン実施のお知らせ", "掲載期間", "2023-11-27", "https://www.iijmio.jp/info/iij/1697425508.html", "2023-10-31", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「タブレット&PC大特価キャンペーン」実施のお知らせ", "掲載期間", "2023-10-31", "https://www.iijmio.jp/info/iij/1695712928.html", "2023-10-03", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「IIJmioクーポンカード20%増量キャンペーン」実施のお知らせ", "掲載期間", "2023-10-30", "https://www.iijmio.jp/info/iij/1695258431.html", "2023-09-26", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ゴーゴーキャンペーン【スマホ大特価セール】」実施のお知らせ", "掲載期間", "2023-10-31", "https://www.iijmio.jp/info/iij/1694743729.html", "2023-09-22", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「サマーキャンペーン」早期終了のお知らせ", "告知日", "2023-09-19", "https://www.iijmio.jp/info/iij/1694678891.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ファミリーマート」限定 「IIJmioクーポンカード/デジタル」20%増量キャンペーン実施のお知らせ", "告知日", "2023-09-05", "https://www.iijmio.jp/info/iij/1691463380.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ご愛顧感謝 機種変更キャンペーン」実施のお知らせ", "掲載期間", "2024-01-17", "https://www.iijmio.jp/info/iij/1692326324.html", "2023-09-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル もう1つプレゼントキャンペーン」実施のお知らせ", "掲載期間", "2023-08-31", "https://www.iijmio.jp/info/iij/1689641085.html", "2023-08-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「サマーキャンペーン【スマホ大特価セール】」実施のお知らせ", "掲載期間", "2023-09-30", "https://www.iijmio.jp/info/iij/1687929962.html", "2023-07-04", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「サマーキャンペーン【SIM特典】」実施のお知らせ", "掲載期間", "2023-09-30", "https://www.iijmio.jp/info/iij/1687931512.html", "2023-07-04", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「モバイルルータ特価セール」実施のお知らせ", "掲載期間", "2023-10-31", "https://www.iijmio.jp/info/iij/1687931766.html", "2023-07-04", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「IIJmioクーポンカード20%増量キャンペーン」実施のお知らせ", "掲載期間", "2023-07-31", "https://www.iijmio.jp/info/iij/1687159597.html", "2023-06-27", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「売り切れ御免!お宝セール」実施のお知らせ", "掲載期間", "2023-07-31", "https://www.iijmio.jp/info/iij/1685927695.html", "2023-06-09", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ファミリーマート」限定 「IIJmioクーポンカード/デジタル」20%増量キャンペーン実施のお知らせ", "掲載期間", "2023-06-26", "https://www.iijmio.jp/info/iij/1685500595.html", "2023-06-06", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ギガ増量!スタートキャンペーン【第2弾 スマホ大特価セール】」実施のお知らせ", "掲載期間", "2023-07-03", "https://www.iijmio.jp/info/iij/1685328783.html", "2023-06-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ギガ増量!スタートキャンペーン【SIM特典】」延長のお知らせ", "告知日", "2023-06-01", "https://www.iijmio.jp/info/iij/1685329284.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「タブレット&PC大特価セール」延長のお知らせ", "告知日", "2023-06-01", "https://www.iijmio.jp/info/iij/1685330095.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「モバイルルータ特価セール」実施のお知らせ", "掲載期間", "2023-07-03", "https://www.iijmio.jp/info/iij/1685330436.html", "2023-06-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ギガ増量!スタートキャンペーン【スマホ大特価セール】」延長のお知らせ", "告知日", "2023-05-02", "https://www.iijmio.jp/info/iij/1682060692.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「タブレット&PC大特価セール」実施のお知らせ", "掲載期間", "2023-05-31", "https://www.iijmio.jp/info/iij/1682061462.html", "2023-05-02", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル もう1つプレゼントキャンペーン」実施のお知らせ", "掲載期間", "2023-05-31", "https://www.iijmio.jp/info/iij/1681783787.html", "2023-05-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ギガ増量!スタートキャンペーン【MNP転入(SIM単体)でギフト券プレゼント】」実施のお知らせ", "掲載期間", "2023-07-03", "https://www.iijmio.jp/info/iij/1681708469.html", "2023-04-20", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「IIJmioクーポンカード20%増量キャンペーン」実施のお知らせ", "掲載期間", "2023-04-30", "https://www.iijmio.jp/info/iij/1679973535.html", "2023-04-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ギガ増量!スタートキャンペーン【スマホ大特価セール】」実施のお知らせ", "掲載期間", "2023-05-01", "https://www.iijmio.jp/info/iij/1679979775.html", "2023-04-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ギガ増量!スタートキャンペーン【SIM特典】」実施のお知らせ", "掲載期間", "2023-05-31", "https://www.iijmio.jp/info/iij/1679979733.html", "2023-04-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ギガ増量!先行記念キャンペーン【第2弾 スマホ大特価セール】」実施のお知らせ", "掲載期間", "2023-03-31", "https://www.iijmio.jp/info/iij/1677221352.html", "2023-03-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ギガ増量!先行記念キャンペーン【通話定額オプション割引】」実施のお知らせ", "掲載期間", "2023-03-31", "https://www.iijmio.jp/info/iij/1677221912.html", "2023-03-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ご愛顧感謝キャンペーン 掘り出し物セール」実施のお知らせ", "掲載期間", "2023-03-31", "https://www.iijmio.jp/info/iij/1677222921.html", "2023-03-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル 20%増量キャンペーン」実施のお知らせ", "掲載期間", "2023-03-31", "https://www.iijmio.jp/info/iij/1676854791.html", "2023-03-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ギガ増量!先行記念キャンペーン【スマホ大特価セール】(2023年2月20日ー2023年3月31日)」実施のお知らせ", "掲載期間", "2023-03-31", "https://www.iijmio.jp/info/iij/1676421939.html", "2023-02-20", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ギガ増量!先行記念キャンペーン【初期費用割引】(2023年2月20日ー2023年3月31日)」実施のお知らせ", "掲載期間", "2023-03-31", "https://www.iijmio.jp/info/iij/1676422496.html", "2023-02-20", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ファミリーマート」限定 「IIJmioクーポンカード/デジタル」20%増量キャンペーン実施のお知らせ", "掲載期間", "2023-02-27", "https://www.iijmio.jp/info/iij/1673327319.html", "2023-02-07", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「顧客満足度No.1(※)記念キャンペーン【スマホ大特価セール】」実施のお知らせ", "掲載期間", "2023-02-28", "https://www.iijmio.jp/info/iij/1674784498.html", "2023-02-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「モバイルルータ超特価キャンペーン」実施のお知らせ", "掲載期間", "2023-05-31", "https://www.iijmio.jp/info/iij/1674786576.html", "2023-02-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ご愛顧感謝キャンペーン 端末購入でギフト券プレゼント」実施のお知らせ", "掲載期間", "2023-07-03", "https://www.iijmio.jp/info/iij/1674785971.html", "2023-02-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「顧客満足度No.1(※)記念キャンペーン【タブレット&PCがギガプランとセットで大特価】」実施期間延長のお知らせ", "告知日", "2023-01-26", "https://www.iijmio.jp/info/iij/1674522323.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「『IIJmioクーポンカード/セレクタブル』『IIJmioクーポンカード』『IIJmioクーポンカード/デジタル』20%増量キャンペーン」実施のお知らせ", "掲載期間", "2023-02-06", "https://www.iijmio.jp/info/iij/1670984906.html", "2022-12-27", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「顧客満足度No.1記念キャンペーン【SIM特典】(2022年12月1日ー2023年1月31日)」実施のお知らせ", "掲載期間", "2023-02-28", "https://www.iijmio.jp/info/iij/1668671995.html", "2022-12-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「顧客満足度No.1記念キャンペーン【端末特典】(2022年12月1日ー2023年1月31日)」実施のお知らせ", "告知日", "2022-12-01", "https://www.iijmio.jp/info/iij/1668671968.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「IIJ創業30周年記念トリプルキャンペーン」実施のお知らせ", "掲載期間", "2023-01-31", "https://www.iijmio.jp/info/iij/1669351300.html", "2022-12-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル 20%増量キャンペーン」実施のお知らせ", "掲載期間", "2023-01-09", "https://www.iijmio.jp/info/iij/1668401618.html", "2022-12-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「乗り換え応援キャンペーン【端末特典】(2022年11月1日ー11月30日)」実施のお知らせ", "掲載期間", "2022-11-30", "https://www.iijmio.jp/info/iij/1666856948.html", "2022-11-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「乗り換え応援キャンペーン【SIM特典】」期間延長のお知らせ(2022年11月30日まで)", "告知日", "2022-11-01", "https://www.iijmio.jp/info/iij/1666856907.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ファミリーマート」限定「IIJmioクーポンカード/デジタル」20%増量キャンペーン実施のお知らせ", "掲載期間", "2022-11-28", "https://www.iijmio.jp/info/iij/1665033389.html", "2022-11-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「乗り換え応援キャンペーン【音声eSIM】」実施のお知らせ", "告知日", "2022-10-25", "https://www.iijmio.jp/info/iij/1666326244.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「乗り換え応援キャンペーン【端末特典】(2022年10月4日ー10月31日)」実施のお知らせ", "告知日", "2022-10-04", "https://www.iijmio.jp/info/iij/1664417859.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「『IIJmioクーポンカード/セレクタブル』『IIJmioクーポンカード』 『IIJmioクーポンカード/デジタル』20%増量キャンペーン」実施のお知らせ", "掲載期間", "2022-10-31", "https://www.iijmio.jp/info/iij/1663222134.html", "2022-09-27", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ファミリーマート」限定 「IIJmioクーポンカード/デジタル」20%増量キャンペーン実施のお知らせ", "掲載期間", "2022-09-26", "https://www.iijmio.jp/info/iij/1661413800.html", "2022-09-06", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「乗り換え応援キャンペーン【SIM特典】(2022年9月1日ー10月31日)」実施のお知らせ", "告知日", "2022-09-01", "https://www.iijmio.jp/info/iij/1661484567.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「乗り換え応援キャンペーン【端末特典】(2022年9月1日ー10月31日)」実施のお知らせ", "告知日", "2022-09-01", "https://www.iijmio.jp/info/iij/1661485572.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「乗り換え応援キャンペーン【SIM特典】」実施のお知らせ", "掲載期間", "2022-08-31", "https://www.iijmio.jp/info/iij/1658800263.html", "2022-08-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「乗り換え応援キャンペーン【端末特典】」実施のお知らせ", "告知日", "2022-08-01", "https://www.iijmio.jp/info/iij/1658800156.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル 20%増量キャンペーン」実施のお知らせ", "掲載期間", "2022-08-31", "https://www.iijmio.jp/info/iij/1658454318.html", "2022-08-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「夏のお得なトリプルキャンペーン【初期費用割引特典(eSIM)】」実施のお知らせ", "掲載期間", "2022-07-31", "https://www.iijmio.jp/info/iij/1656297506.html", "2022-07-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「『IIJmioクーポンカード/セレクタブル』『IIJmioクーポンカード』『IIJmioクーポンカード/デジタル』20%増量キャンペーン」実施のお知らせ", "掲載期間", "2022-07-31", "https://www.iijmio.jp/info/iij/1655699184.html", "2022-06-28", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「夏のお得なトリプルキャンペーン【月額料金 割引特典】」実施のお知らせ", "掲載期間", "2022-07-31", "https://www.iijmio.jp/info/iij/1655362822.html", "2022-06-20", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「ファミリーマート」限定 「IIJmioクーポンカード/デジタル」20%増量キャンペーン実施のお知らせ", "掲載期間", "2022-06-27", "https://www.iijmio.jp/info/iij/1652834456.html", "2022-06-07", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「夏のお得なトリプルキャンペーン【SIM特典】」実施のお知らせ", "掲載期間", "2022-07-31", "https://www.iijmio.jp/info/iij/1653544724.html", "2022-06-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「夏のお得なトリプルキャンペーン【端末特典】」実施のお知らせ", "掲載期間", "2022-07-31", "https://www.iijmio.jp/info/iij/1653542569.html", "2022-06-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「IIJmio10周年記念キャンペーン」実施のお知らせ", "掲載期間", "2022-05-08", "https://www.iijmio.jp/info/iij/1645759100.html", "2022-03-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル 10GBプレゼントキャンペーン」実施のお知らせ", "掲載期間", "2022-05-31", "https://www.iijmio.jp/info/iij/1650327514.html", "2022-05-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "ローソン・ミニストップ限定「『IIJmioクーポンカード/セレクタブル』『IIJmioクーポンカード』 『IIJmioクーポンカード/デジタル』20%増量キャンペーン」実施のお知らせ", "掲載期間", "2022-04-30", "https://www.iijmio.jp/info/iij/1648081975.html", "2022-04-05", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「第2弾 4年連続シェアNo.1(※)記念キャンペーン【端末特典】」実施のお知らせ", "告知日", "2022-04-01", "https://www.iijmio.jp/info/iij/1648528959.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「4年連続シェアNo.1(※)記念キャンペーン【SIM特典】」期間延長のお知らせ", "告知日", "2022-04-01", "https://www.iijmio.jp/info/iij/1648532881.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「4年連続シェアNo.1(※)記念キャンペーン【通話定額オプション割引特典】」実施のお知らせ", "掲載期間", "2022-05-31", "https://www.iijmio.jp/info/iij/1645769622.html", "2022-03-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「セブン-イレブン限定 IIJmioクーポンカード/デジタル 10GBプレゼントキャンペーン」実施のお知らせ", "掲載期間", "2022-03-31", "https://www.iijmio.jp/info/iij/1644385863.html", "2022-03-01", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「Famiポート」限定 「IIJmioクーポンカード/デジタル」20%増量キャンペーン実施のお知らせ", "掲載期間", "2022-02-28", "https://www.iijmio.jp/info/iij/1643869405.html", "2022-02-08", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「4年連続シェアNo.1(※)記念キャンペーン【SIM特典】」実施のお知らせ", "告知日", "2022-02-01", "https://www.iijmio.jp/info/iij/1643272049.html", "特典別の対象期間・延長・変更条件は原文を確認。", "https://www.iijmio.jp/info/iij/"], ["IIJmio", "施策", "「4年連続シェアNo.1(※)記念キャンペーン(端末特典)」実施のお知らせ", "掲載期間", "2022-03-31", "https://www.iijmio.jp/info/iij/1643271988.html", "2022-02-01", "https://www.iijmio.jp/info/iij/"]]);

const added19=[{"c": "docomo", "n": "ギガホ プレミア", "start": "2021-04-01", "end": "2023-06-30", "refs": ["https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/gigaho-premier.pdf", "https://www.docomo.ne.jp/charge/gigaho-premier/"], "versions": [["2021-04-01", [[3, 5555], [60, 7205]]], ["2026-12-01", [[3, 6105], [60, 7755]]]], "note": "定期契約なし。定期契約、増量・無制限キャンペーン、上限設定は別途確認。", "disc": [], "keep": true, "legacyVoice19": true, "guides17": [["音声定額は2023年7月申込分から料金改定。定額料割引は同月契約等の条件を確認して選択。", "https://www.docomo.ne.jp/charge/onsei_option/"], ["別途申込。再生料等は別。", "https://www.docomo.ne.jp/service/answer_phone/index.html"], ["キャッチホンは別途申込。", "https://www.docomo.ne.jp/service/catch_phone/"]], "calls17": [["5分通話無料", 880], ["かけ放題", 1980]], "extras17": [["留守番電話", 330], ["キャッチホン", 220]]}, {"c": "docomo", "n": "ギガライト 2（Xi）", "start": "2019-10-01", "end": "2023-06-30", "refs": ["https://www.docomo.ne.jp/charge/gigalite-2/", "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/charge_plan2.pdf"], "versions": [["2019-10-01", [[1, 3465], [3, 4565], [5, 5665], [7, 6765]]], ["2026-12-01", [[1, 3795], [3, 4895], [5, 5995], [7, 7095]]]], "note": "定期契約なし。定期契約、増量・無制限キャンペーン、上限設定は別途確認。", "disc": [], "keep": true, "legacyVoice19": true, "guides17": [["音声定額は2023年7月申込分から料金改定。定額料割引は同月契約等の条件を確認して選択。", "https://www.docomo.ne.jp/charge/onsei_option/"], ["別途申込。再生料等は別。", "https://www.docomo.ne.jp/service/answer_phone/index.html"], ["キャッチホンは別途申込。", "https://www.docomo.ne.jp/service/catch_phone/"]], "calls17": [["5分通話無料", 880], ["かけ放題", 1980]], "extras17": [["留守番電話", 330], ["キャッチホン", 220]]}, {"c": "docomo", "n": "5Gギガライト", "start": "2020-03-25", "end": "2023-06-30", "refs": ["https://www.docomo.ne.jp/charge/5g-gigalite/", "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/charge_5g-plan.pdf", "https://www.docomo.ne.jp/info/news_release/2020/03/18_00.html"], "versions": [["2020-03-25", [[1, 3465], [3, 4565], [5, 5665], [7, 6765]]], ["2026-12-01", [[1, 3795], [3, 4895], [5, 5995], [7, 7095]]]], "note": "定期契約なし。定期契約、増量・無制限キャンペーン、上限設定は別途確認。", "disc": [], "keep": true, "legacyVoice19": true, "guides17": [["音声定額は2023年7月申込分から料金改定。定額料割引は同月契約等の条件を確認して選択。", "https://www.docomo.ne.jp/charge/onsei_option/"], ["別途申込。再生料等は別。", "https://www.docomo.ne.jp/service/answer_phone/index.html"], ["キャッチホンは別途申込。", "https://www.docomo.ne.jp/service/catch_phone/"]], "calls17": [["5分通話無料", 880], ["かけ放題", 1980]], "extras17": [["留守番電話", 330], ["キャッチホン", 220]]}, {"c": "docomo", "n": "5Gギガホ", "start": "2020-03-25", "end": "2021-03-31", "refs": ["https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/charge_5g-plan.pdf", "https://www.docomo.ne.jp/info/news_release/2020/03/18_00.html"], "versions": [["2020-03-25", [[100, 8415]]], ["2026-12-01", [[100, 8965]]]], "note": "定期契約なし。定期契約、増量・無制限キャンペーン、上限設定は別途確認。", "disc": [], "keep": true, "legacyVoice19": true, "guides17": [["音声定額は2023年7月申込分から料金改定。定額料割引は同月契約等の条件を確認して選択。", "https://www.docomo.ne.jp/charge/onsei_option/"], ["別途申込。再生料等は別。", "https://www.docomo.ne.jp/service/answer_phone/index.html"], ["キャッチホンは別途申込。", "https://www.docomo.ne.jp/service/catch_phone/"]], "calls17": [["5分通話無料", 880], ["かけ放題", 1980]], "extras17": [["留守番電話", 330], ["キャッチホン", 220]]}, {"c": "docomo", "n": "ギガホ 2（Xi）", "start": "2019-10-01", "end": "2021-03-31", "refs": ["https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/charge_plan2.pdf", "https://www.docomo.ne.jp/charge/gigalite-2/"], "versions": [["2019-10-01", [[30, 7865]]], ["2026-12-01", [[30, 8415]]]], "note": "定期契約なし。定期契約、増量・無制限キャンペーン、上限設定は別途確認。", "disc": [], "keep": true, "legacyVoice19": true, "guides17": [["音声定額は2023年7月申込分から料金改定。定額料割引は同月契約等の条件を確認して選択。", "https://www.docomo.ne.jp/charge/onsei_option/"], ["別途申込。再生料等は別。", "https://www.docomo.ne.jp/service/answer_phone/index.html"], ["キャッチホンは別途申込。", "https://www.docomo.ne.jp/service/catch_phone/"]], "calls17": [["5分通話無料", 880], ["かけ放題", 1980]], "extras17": [["留守番電話", 330], ["キャッチホン", 220]]}, {"c": "au", "n": "使い放題MAX 5G/4G", "start": "2021-03-01", "end": "2024-12-02", "refs": ["https://news.kddi.com/kddi/corporate/newsrelease/2021/02/25/4976.html", "https://www.au.com/mobile/charge/application-ended/data-unlimited/", "https://www.au.com/pr/renewal2025/", "https://www.au.com/content/dam/au-com/pr/renewal2025/csv/item.csv"], "versions": [["2021-03-01", [[3, 5588], [0, 7238]]], ["2025-08-01", [[3, 5918], [0, 7568]]]], "note": "3GB以下の段階はテザリング等も合算した自動割引1,650円込み。", "disc": [], "keep": true, "guides17": [["国内通話の通常月額。一部対象外。旧通話オプションからの移行有無を確認。", "https://www.au.com/mobile/charge/smartphone/plan/calling-option2/"]], "calls17": [["通話定額ライト2（5分）", 880], ["通話定額2", 1980]]}, {"c": "au", "n": "auマネ活プラン 5G/4G", "start": "2023-09-01", "end": "2024-12-02", "refs": ["https://newsroom.kddi.com/news/detail/kddi_pr-966.html", "https://www.au.com/mobile/charge/application-ended/data-unlimited-moneyact/", "https://www.au.com/pr/renewal2025/", "https://www.au.com/content/dam/au-com/pr/renewal2025/csv/item.csv"], "versions": [["2023-09-01", [[3, 5588], [0, 7238]]], ["2025-08-01", [[3, 5918], [0, 7568]]]], "note": "3GB以下の段階はテザリング等も合算した自動割引1,650円込み。", "disc": [], "keep": true, "guides17": [["国内通話の通常月額。一部対象外。旧通話オプションからの移行有無を確認。", "https://www.au.com/mobile/charge/smartphone/plan/calling-option2/"]], "calls17": [["通話定額ライト2（5分）", 880], ["通話定額2", 1980]]}, {"c": "au", "n": "auマネ活プラン＋ 5G/4G", "start": "2024-12-03", "end": "2025-11-30", "refs": ["https://newsroom.kddi.com/news/detail/kddi_nr-338_3608.html", "https://www.au.com/mobile/charge/application-ended/data-unlimited-moneyact-plus/", "https://www.au.com/pr/renewal2025/", "https://www.au.com/content/dam/au-com/pr/renewal2025/csv/item.csv"], "versions": [["2024-12-03", [[0, 8778]]], ["2025-08-01", [[0, 9108]]]], "note": "金融特典・少量利用時の扱いは原典参照。", "disc": [], "keep": null, "guides17": [["国内通話の通常月額。一部対象外。旧通話オプションからの移行有無を確認。", "https://www.au.com/mobile/charge/smartphone/plan/calling-option2/"]], "calls17": [["通話定額ライト2（5分）", 880], ["通話定額2", 1980]]}, {"c": "au", "n": "スマホミニプラン 5G/4G", "start": "2023-02-01", "end": "2024-12-02", "refs": ["https://news.kddi.com/kddi/corporate/newsrelease/2022/12/21/6460.html", "https://www.au.com/mobile/charge/application-ended/sp-mini/", "https://www.au.com/content/dam/au-com/pr/renewal2025/csv/item.csv"], "versions": [["2023-02-01", [[1, 3465], [2, 4565], [3, 5665], [4, 6215]]], ["2025-11-01", [[1, 3685], [2, 4785], [3, 5885], [4, 6435]]]], "note": "", "disc": [], "keep": true, "guides17": [["国内通話の通常月額。一部対象外。旧通話オプションからの移行有無を確認。", "https://www.au.com/mobile/charge/smartphone/plan/calling-option2/"]], "calls17": [["通話定額ライト2（5分）", 880], ["通話定額2", 1980]]}, {"c": "au", "n": "スマホミニプラン＋ 5G/4G", "start": "2024-12-03", "end": "", "refs": ["https://newsroom.kddi.com/news/detail/kddi_nr-340_3606.html", "https://www.au.com/mobile/charge/smartphone/plan/sp-mini-plus/", "https://www.au.com/pr/renewal2025/", "https://www.au.com/content/dam/au-com/pr/renewal2025/csv/item.csv"], "versions": [["2024-12-03", [[1, 4708], [3, 6358], [5, 8008]]], ["2025-08-01", [[1, 4928], [3, 6578], [5, 8228]]]], "note": "", "disc": [], "guides17": [["国内通話の通常月額。一部対象外。旧通話オプションからの移行有無を確認。", "https://www.au.com/mobile/charge/smartphone/plan/calling-option2/"]], "calls17": [["通話定額ライト2（5分）", 880], ["通話定額2", 1980]]}, {"c": "au", "n": "ピタットプラン 5G", "start": "2020-03-26", "end": "2023-01-31", "refs": ["https://news.kddi.com/kddi/corporate/newsrelease/2020/03/23/4326.html", "https://www.au.com/mobile/charge/application-ended/5g-pitatto/", "https://www.au.com/pr/renewal2025/", "https://www.au.com/content/dam/au-com/pr/renewal2025/csv/item.csv"], "versions": [["2020-03-26", [[1, 3465], [4, 5115], [7, 6765]]], ["2025-08-01", [[1, 3685], [4, 5335], [7, 6985]]]], "note": "定期契約の有無に注意。", "disc": [], "keep": true, "guides17": [["国内通話の通常月額。一部対象外。旧通話オプションからの移行有無を確認。", "https://www.au.com/mobile/charge/smartphone/plan/calling-option2/"]], "calls17": [["通話定額ライト2（5分）", 880], ["通話定額2", 1980]]}, {"c": "au", "n": "スマホスタートプランベーシック 5G/4G", "start": "2024-07-01", "end": "2025-08-31", "refs": ["https://www.au.com/mobile/charge/application-ended/sp-start-basic/", "https://newsroom.kddi.com/news/detail/kddi_nr-147_3413.html", "https://www.au.com/pr/renewal2025/", "https://www.au.com/content/dam/au-com/pr/renewal2025/csv/item.csv"], "versions": [["2024-07-01", [[30, 5203]]], ["2025-08-01", [[30, 5423]]]], "note": "初スマホ等の加入条件、年齢別割引は要確認。", "disc": [], "keep": null}, {"c": "au", "n": "auバリューリンク マネ活2", "start": "2025-12-01", "end": "", "refs": ["https://newsroom.kddi.com/news/detail/kddi_nr-828_4213.html", "https://www.au.com/mobile/charge/smartphone/plan/auvaluelink-moneyact2/"], "versions": [["2025-12-01", [[0, 9328]]]], "note": "金融特典の還元は試算外。テザリング等に上限。", "disc": [["auスマートバリュー", 1100]], "guides17": [["国内通話の通常月額。一部対象外。旧通話オプションからの移行有無を確認。", "https://www.au.com/mobile/charge/smartphone/plan/calling-option2/"]], "calls17": [["通話定額ライト2（5分）", 880], ["通話定額2", 1980]]}, {"c": "au", "n": "使い放題MAX＋ マネ活2", "start": "2025-12-01", "end": "", "refs": ["https://newsroom.kddi.com/news/detail/kddi_nr-828_4213.html", "https://www.au.com/mobile/charge/smartphone/plan/data-unlimited-moneyact2-plus/"], "versions": [["2025-12-01", [[0, 9108]]]], "note": "金融特典の還元は試算外。テザリング等に上限。", "disc": [["auスマートバリュー", 1100]], "guides17": [["国内通話の通常月額。一部対象外。旧通話オプションからの移行有無を確認。", "https://www.au.com/mobile/charge/smartphone/plan/calling-option2/"]], "calls17": [["通話定額ライト2（5分）", 880], ["通話定額2", 1980]]}, {"c": "au", "n": "U12バリュープラン", "start": "2025-09-01", "end": "", "refs": ["https://newsroom.kddi.com/news/detail/kddi_nr-702_4083.html"], "versions": [["2025-09-01", [[0, 1870]]]], "note": "12歳以下。送受信最大300kbps。年齢到達時の扱いは原典確認。", "disc": [], "open": "2025-09-01"}, {"c": "au", "n": "U16バリュープラン", "start": "2025-09-01", "end": "", "refs": ["https://newsroom.kddi.com/news/detail/kddi_nr-702_4083.html"], "versions": [["2025-09-01", [[3, 2398], [20, 4048]]]], "note": "16歳以下。19歳の誕生日翌月以降は利用量によらず20GB料金を選択。", "disc": [], "open": "2025-09-01"}, {"c": "au", "n": "シニアバリュープラン", "start": "2025-09-01", "end": "", "refs": ["https://newsroom.kddi.com/news/detail/kddi_nr-702_4083.html"], "versions": [["2025-09-01", [[5, 4048]]]], "note": "60歳以上。5分以内の対象国内通話が無料。", "disc": [], "open": "2025-09-01"}, {"c": "SoftBank", "n": "メリハリ無制限", "start": "2021-03-17", "end": "2023-10-02", "refs": ["https://www.softbank.jp/mobile/price_plan/data/merihari-unlimited/", "https://www.softbank.jp/mobile/price_plan/renewal-2026/", "https://www.softbank.jp/mobile/set/data/price_plan/renewal-2026/js/shared/data/price-data.csv"], "versions": [["2021-03-17", [[3, 5588], [0, 7238]]], ["2026-07-01", [[3, 6138], [0, 7788]]]], "note": "基本プラン（音声）込み。低容量の段階はテザリング等も合算した自動割引1,650円込み。", "disc": [["新みんな家族割（3回線以上）", 1210], ["おうち割 光セット", 1100]], "keep": true, "guides17": [["基本プラン（音声）向け。一部対象外通話・付帯サービスは原典を確認。", "https://www.softbank.jp/mobile/set/common/pdf/legal/spguide/price_plan/tsuwakihon-plan-options-plus.pdf"]], "calls17": [["準定額オプション＋（5分）", 880], ["定額オプション＋", 1980]]}, {"c": "SoftBank", "n": "メリハリ無制限＋", "start": "2023-10-03", "end": "2026-06-01", "refs": ["https://www.softbank.jp/mobile/price_plan/data/merihari-unlimited-plus/", "https://www.softbank.jp/mobile/price_plan/renewal-2026/", "https://www.softbank.jp/mobile/set/data/price_plan/renewal-2026/js/shared/data/price-data.csv"], "versions": [["2023-10-03", [[2, 5775], [0, 7425]]], ["2026-07-01", [[2, 6325], [0, 7975]]]], "note": "基本プラン（音声）込み。低容量の段階はテザリング等も合算した自動割引1,650円込み。", "disc": [["新みんな家族割（3回線以上）", 1210], ["おうち割 光セット", 1100]], "keep": true, "guides17": [["基本プラン（音声）向け。一部対象外通話・付帯サービスは原典を確認。", "https://www.softbank.jp/mobile/set/common/pdf/legal/spguide/price_plan/tsuwakihon-plan-options-plus.pdf"]], "calls17": [["準定額オプション＋（5分）", 880], ["定額オプション＋", 1980]]}, {"c": "SoftBank", "n": "ミニフィットプラン＋", "start": "2021-03-17", "end": "2026-06-01", "refs": ["https://www.softbank.jp/mobile/price_plan/data/minifit-plan-plus/", "https://www.softbank.jp/mobile/price_plan/renewal-2026/", "https://www.softbank.jp/mobile/set/data/price_plan/renewal-2026/js/shared/data/price-data.csv"], "versions": [["2021-03-17", [[1, 3278], [2, 4378], [3, 5478]]], ["2026-07-01", [[1, 3608], [2, 4708], [3, 5808]]]], "note": "基本プラン（音声）込み。申込区分・年齢条件を原典で確認。", "disc": [], "keep": true, "guides17": [["基本プラン（音声）向け。一部対象外通話・付帯サービスは原典を確認。", "https://www.softbank.jp/mobile/set/common/pdf/legal/spguide/price_plan/tsuwakihon-plan-options-plus.pdf"]], "calls17": [["準定額オプション＋（5分）", 880], ["定額オプション＋", 1980]]}, {"c": "SoftBank", "n": "スマホデビュープラン＋ ライト", "start": "2022-11-16", "end": "2026-11-17", "refs": ["https://www.softbank.jp/mobile/price_plan/data/sumaho-debut-plan-plus-02/", "https://www.softbank.jp/mobile/price_plan/renewal-2026/", "https://www.softbank.jp/mobile/set/data/price_plan/renewal-2026/js/shared/data/price-data.csv"], "versions": [["2022-11-16", [[4, 2266]]], ["2026-07-01", [[4, 2596]]]], "note": "基本プラン（音声）込み。申込区分・年齢条件を原典で確認。", "disc": [], "keep": null}, {"c": "SoftBank", "n": "スマホデビュープラン＋ ベーシック", "start": "2022-11-16", "end": "2026-11-17", "refs": ["https://www.softbank.jp/mobile/price_plan/data/sumaho-debut-plan-plus-02/", "https://www.softbank.jp/mobile/price_plan/renewal-2026/", "https://www.softbank.jp/mobile/set/data/price_plan/renewal-2026/js/shared/data/price-data.csv"], "versions": [["2022-11-16", [[20, 3916]]], ["2026-07-01", [[20, 4246]]]], "note": "基本プラン（音声）込み。申込区分・年齢条件を原典で確認。", "disc": [], "keep": null}, {"c": "SoftBank", "n": "スマホデビュープラン2", "start": "2026-11-18", "end": "", "refs": ["https://www.softbank.jp/corp/news/press/sbkk/2026/20261116_02/"], "versions": [["2026-11-18", [[3, 1958], [30, 4246]]]], "note": "新規は年齢条件、機種変更・MNPは従前機種等の条件あり。デビュー割は試算外。", "disc": [["PayPayカード割", 330, "card19"], ["PayPayカード割 ゴールド", 550, "card19"], ["新みんな家族割（3回線以上）", 550]]}, {"c": "mineo", "n": "マイそく スーパーライト", "start": "2023-02-22", "end": "", "refs": ["https://king.mineo.jp/staff_blogs/2142", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2023/press_13.html", "https://optage.co.jp/press/2023/press_5.html"], "versions": [["2023-02-22", [[0, 250]]]], "note": "音声付き。平日昼・混雑時・短期大量利用の制限は原典確認。24時間データ使い放題は2023年3月23日以降198円／回。都度購入は試算外。", "disc": [], "cap": "速度制限あり・最大32kbps", "guides17": [["音声付き。かけ放題は2022年3月提供開始。月額は通常料金。", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf"], ["かけ放題と併用不可。2023年2月1日提供開始。", "https://mineo.jp/service/voice/voicepack/"]], "calls17": [["10分かけ放題", 550], ["時間無制限かけ放題", 1210], ["10分通話パック（月合計最大10分）", 110]]}, {"c": "mineo", "n": "マイそく ライト", "start": "2022-08-24", "end": "", "refs": ["https://king.mineo.jp/staff_blogs/2016", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2023/press_13.html", "https://optage.co.jp/press/2023/press_5.html"], "versions": [["2022-08-24", [[0, 660]]]], "note": "音声付き。平日昼・混雑時・短期大量利用の制限は原典確認。24時間データ使い放題は2023年3月23日以降198円／回。都度購入は試算外。", "disc": [], "cap": "速度制限あり・最大300kbps", "guides17": [["音声付き。かけ放題は2022年3月提供開始。月額は通常料金。", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf"], ["かけ放題と併用不可。2023年2月1日提供開始。", "https://mineo.jp/service/voice/voicepack/"]], "calls17": [["10分かけ放題", 550], ["時間無制限かけ放題", 1210], ["10分通話パック（月合計最大10分）", 110]]}, {"c": "mineo", "n": "マイそく スタンダード", "start": "2022-03-07", "end": "", "refs": ["https://optage.co.jp/press/2022/press_4.html", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2023/press_13.html", "https://optage.co.jp/press/2023/press_5.html"], "versions": [["2022-03-07", [[0, 990]]]], "note": "音声付き。平日昼・混雑時・短期大量利用の制限は原典確認。24時間データ使い放題は2023年3月23日以降198円／回。都度購入は試算外。", "disc": [], "cap": "速度制限あり・最大1.5Mbps", "guides17": [["音声付き。かけ放題は2022年3月提供開始。月額は通常料金。", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf"], ["かけ放題と併用不可。2023年2月1日提供開始。", "https://mineo.jp/service/voice/voicepack/"]], "calls17": [["10分かけ放題", 550], ["時間無制限かけ放題", 1210], ["10分通話パック（月合計最大10分）", 110]]}, {"c": "mineo", "n": "マイそく プレミアム", "start": "2022-03-07", "end": "", "refs": ["https://optage.co.jp/press/2022/press_4.html", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2023/press_13.html", "https://optage.co.jp/press/2023/press_5.html"], "versions": [["2022-03-07", [[0, 2200]]]], "note": "音声付き。平日昼・混雑時・短期大量利用の制限は原典確認。24時間データ使い放題は2023年3月23日以降198円／回。都度購入は試算外。2025年3月12日までは最大3Mbps。", "disc": [], "cap": "速度制限あり（2025年3月12日まで最大3Mbps、以降最大5Mbps）", "guides17": [["音声付き。かけ放題は2022年3月提供開始。月額は通常料金。", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf"], ["かけ放題と併用不可。2023年2月1日提供開始。", "https://mineo.jp/service/voice/voicepack/"]], "calls17": [["10分かけ放題", 550], ["時間無制限かけ放題", 1210], ["10分通話パック（月合計最大10分）", 110]]}, {"c": "mineo", "n": "マイピタ シングルタイプ 3GB", "start": "2021-02-01", "end": "", "refs": ["https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2025/press_20.html", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf"], "versions": [["2021-02-01", [[1, 880]]], ["2025-11-26", [[3, 880]]]], "note": "データ通信専用。SMS等は別料金。", "disc": [], "changingName": true, "call": "音声通話なし"}, {"c": "mineo", "n": "マイピタ シングルタイプ 7GB", "start": "2021-02-01", "end": "", "refs": ["https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2025/press_20.html", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf"], "versions": [["2021-02-01", [[5, 1265]]], ["2025-11-26", [[7, 1265]]]], "note": "データ通信専用。SMS等は別料金。", "disc": [], "changingName": true, "call": "音声通話なし"}, {"c": "mineo", "n": "マイピタ シングルタイプ 15GB", "start": "2021-02-01", "end": "", "refs": ["https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2025/press_20.html", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf"], "versions": [["2021-02-01", [[10, 1705]]], ["2025-11-26", [[15, 1705]]]], "note": "データ通信専用。SMS等は別料金。", "disc": [], "changingName": true, "call": "音声通話なし"}, {"c": "mineo", "n": "マイピタ シングルタイプ 30GB", "start": "2021-02-01", "end": "", "refs": ["https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2025/press_20.html", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf"], "versions": [["2021-02-01", [[20, 1925]]], ["2025-11-26", [[30, 1925]]]], "note": "データ通信専用。SMS等は別料金。", "disc": [], "changingName": true, "call": "音声通話なし"}, {"c": "mineo", "n": "マイピタ シングルタイプ 50GB", "start": "2025-03-13", "end": "", "refs": ["https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2025/press_20.html", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf"], "versions": [["2025-03-13", [[50, 2695]]]], "note": "データ通信専用。SMS等は別料金。", "disc": [], "changingName": true, "call": "音声通話なし"}];
plans.push(...added19);
const moneyPlan19=plans.find(p=>p.n==="auマネ活バリューリンクプラン");
moneyPlan19.end="2025-11-30";
moneyPlan19.keep=true;
moneyPlan19.refs.push("https://newsroom.kddi.com/news/detail/kddi_nr-828_4213.html");
index12.push(...[["イオンモバイル", "施策", "むりなく節約!お乗換えキャンペーン", "掲載期間", "2022-06-30", "https://web.archive.org/web/20220531170441id_/https://aeonmobile.jp/campaign/", "2022-06-01", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "家計応援キャンペーン", "掲載期間", "2023-06-30", "https://web.archive.org/web/20230626095422id_/https://aeonmobile.jp/campaign/", "2023-06-01", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "ナツパンダの壁紙プレゼント!", "掲載期間", "2025-07-27", "https://web.archive.org/web/20250705183230id_/https://aeonmobile.jp/campaign/", "2025-07-04", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "【家族通信費革命】みんなでのりかえ大作戦キャンペーン（店頭）", "掲載期間", "2025-08-31", "https://web.archive.org/web/20250705183230id_/https://aeonmobile.jp/campaign/", "2025-07-01", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "【家族通信費革命】みんなでのりかえ大作戦キャンペーン（WEB 9:00開始・8:59終了）", "掲載期間", "2025-09-01", "https://web.archive.org/web/20250705183230id_/https://aeonmobile.jp/campaign/", "2025-07-01", "https://aeonmobile.jp/campaign/"], ["mineo", "施策", "motorola端末購入で電子マネーギフトプレゼントキャンペーン", "掲載期間", "2026-06-30", "https://web.archive.org/web/20260629021536id_/https://mineo.jp/campaign/", "2026-05-11", "https://mineo.jp/campaign/"], ["イオンモバイル", "施策", "ハッピースタート（店頭）", "掲載期間", "2026-07-20", "https://web.archive.org/web/20260720122230id_/https://aeonmobile.jp/campaign/", "2026-07-11", "https://aeonmobile.jp/campaign/"], ["イオンモバイル", "施策", "みんなでハッピーサマー[家族通信費革命]（店頭）", "掲載期間", "2026-08-31", "https://web.archive.org/web/20260720122230id_/https://aeonmobile.jp/campaign/", "2026-07-01", "https://aeonmobile.jp/campaign/"], ["au", "施策", "au Online Shop × auスマートパスプレミアム(有料) スペシャルキャンペーン", "掲載期間", "2023-06-30", "https://web.archive.org/web/20230607071644id_/https://www.au.com/mobile/campaign/", "2023-06-01", "https://www.au.com/mobile/campaign/"], ["au", "施策", "auスマホ応援割(U22)", "掲載期間", "2023-06-12", "https://web.archive.org/web/20230607071644id_/https://www.au.com/mobile/campaign/", "2022-12-01", "https://www.au.com/mobile/campaign/"], ["au", "施策", "au +1 collection夏まつり2024", "掲載期間", "2024-08-19", "https://web.archive.org/web/20240623084129id_/https://www.au.com/mobile/campaign/", "2024-06-07", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Galaxy S23 FE機種変更おトク割", "掲載期間", "2024-07-31", "https://web.archive.org/web/20240623084129id_/https://www.au.com/mobile/campaign/", "2024-06-01", "https://www.au.com/mobile/campaign/"], ["au", "施策", "Xperia 1 VI機種変更おトク割", "掲載期間", "2024-07-31", "https://web.archive.org/web/20240623084129id_/https://www.au.com/mobile/campaign/", "2024-06-07", "https://www.au.com/mobile/campaign/"], ["au", "施策", "iPadおトク割", "掲載期間", "2024-07-31", "https://web.archive.org/web/20240623084129id_/https://www.au.com/mobile/campaign/", "2024-05-15", "https://www.au.com/mobile/campaign/"], ["au", "施策", "5G機種変更おトク割 Google Pixel 8aへの機種変更がいきなりおトク!", "掲載期間", "2024-06-30", "https://web.archive.org/web/20240623084129id_/https://www.au.com/mobile/campaign/", "2024-05-14", "https://www.au.com/mobile/campaign/"], ["au", "施策", "スマホスタート応援割", "掲載期間", "2024-06-30", "https://web.archive.org/web/20240623084129id_/https://www.au.com/mobile/campaign/", "2023-11-22", "https://www.au.com/mobile/campaign/"], ["au", "施策", "AirPods Pro 3 おトクキャンペーン", "掲載期間", "2026-12-06", "https://www.au.com/mobile/campaign/2611airpodspro3/", "2026-11-13", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "BLACK FRIDAY 2026", "掲載期間", "2026-12-06", "https://www.au.com/mobile/campaign/bf2026/", "2026-11-13", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Xperia 10 VIII機種変更おトク割", "掲載期間", "2026-11-30", "https://www.au.com/mobile/campaign/5g-otoku/2610_xperia10viii/", "2026-10-08", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G機種変更おトク割", "掲載期間", "2026-11-30", "https://www.au.com/mobile/campaign/5g-otoku/", "2020-12-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "iPadおトクに購入キャンペーン26", "掲載期間", "2026-10-31", "https://www.au.com/mobile/campaign/2609_ipad/", "2026-09-18", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Google Pixel 11シリーズ機種変更おトク割", "掲載期間", "2026-10-31", "https://www.au.com/mobile/campaign/5g-otoku/2608_pixel11/", "2026-08-20", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Samsung Galaxy Z Fold8シリーズ/Z Flip8機種変更おトク割", "掲載期間", "2026-10-31", "https://www.au.com/mobile/campaign/5g-otoku/2607_galaxyz8/", "2026-08-07", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "新iPhone機種変更おトク割", "掲載期間", "2026-09-30", "https://www.au.com/mobile/campaign/2509_iphone17/", "2025-09-19", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Xperia 1 VIII機種変更おトク割", "掲載期間", "2026-08-31", "https://www.au.com/mobile/campaign/5g-otoku/2605_xperia1viii/", "2026-06-11", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "サマーセール'26", "掲載期間", "2026-08-31", "https://www.au.com/mobile/campaign/sale2607/", "2026-07-17", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Samsung Galaxy Watchスタートキャンペーン2026", "掲載期間", "2026-08-23", "https://www.au.com/mobile/campaign/202607_samsung_galaxywatch_cp/", "2026-07-23", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Google Pixel Buds 2a 新色発売キャンペーン", "掲載期間", "2026-05-31", "https://www.au.com/mobile/campaign/202604googlepixelbuds2a/", "2026-04-14", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Google Pixel 10a機種変更おトク割", "掲載期間", "2026-05-31", "https://www.au.com/mobile/campaign/5g-otoku/2604_pixel10a/", "2026-04-14", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "au Online Shop アクセサリー購入でPontaポイントあたるキャンペーン 2026春", "掲載期間", "2026-05-31", "https://www.au.com/mobile/campaign/end/", "2026-04-02", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Samsung Galaxy S25おトク割", "掲載期間", "2026-05-31", "https://www.au.com/mobile/campaign/5g-otoku/2511_galaxys25/", "2025-11-28", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "GW ウォッチ割", "掲載期間", "2026-05-11", "https://www.au.com/mobile/campaign/end/202604_gwcp/", "2026-04-24", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "iPad機種変更おトク割", "掲載期間", "2026-05-11", "https://www.au.com/mobile/campaign/end/2603_ipad/", "2026-03-19", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Samsung Galaxy S26シリーズ機種変更おトク割", "掲載期間", "2026-05-11", "https://www.au.com/mobile/campaign/end/5g-otoku/2602_galaxys26/", "2026-03-12", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "TORQUE G07機種変更おトク割", "掲載期間", "2026-05-11", "https://www.au.com/mobile/campaign/end/5g-otoku/2603_torqueg07/", "2026-03-18", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "ASUS Chromebook 新生活応援キャンペーン 2026", "掲載期間", "2026-05-10", "https://www.au.com/mobile/campaign/end/chromebook2026/", "2026-03-02", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "3Gとりかえ割(スマホ)/3Gとりかえ割プラス", "掲載期間", "2026-03-31", "https://www.au.com/mobile/campaign/end/sp-debutwari-3g-plus/", "2019-12-06", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "新生活応援SALE!", "掲載期間", "2026-03-31", "https://www.au.com/mobile/campaign/end/sale2602/", "2026-02-06", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "OPPO Find X9機種変更おトク割", "掲載期間", "2026-02-28", "https://www.au.com/mobile/campaign/end/5g-otoku/2512_oppofindx9/", "2025-12-23", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G MNPおトク割", "掲載期間", "2026-01-09", "https://www.au.com/mobile/campaign/end/mnpotoku2511/", "2025-11-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "歳末&初売りセール", "掲載期間", "2026-01-13", "https://www.au.com/mobile/campaign/end/sale2025-2026/", "2025-12-24", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Samsung Galaxy Z Fold7/Z Flip7機種変更おトク割", "掲載期間", "2026-01-13", "https://www.au.com/mobile/campaign/end/5g-otoku/2507_galaxy_z7/", "2025-08-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Google Pixel Watch 3 おトクキャンペーン", "掲載期間", "2026-01-13", "https://www.au.com/mobile/campaign/end/2508googlepixelwatch3/", "2025-08-21", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Amazonプライム6カ月分ついてくる!キャンペーン", "掲載期間", "2025-12-31", "https://www.au.com/mobile/campaign/amazon_prime2025/", "2025-06-26", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "下取り査定キャンペーン", "掲載期間", "2025-12-31", "https://www.au.com/mobile/campaign/end/25spring_trade-in2/", "2025-02-27", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "au Online Shop アクセサリー購入でPontaポイントあたるキャンペーン", "掲載期間", "2025-12-11", "https://www.au.com/mobile/campaign/end/", "2025-09-13", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "BLACK FRIDAY 2025", "掲載期間", "2025-11-30", "https://www.au.com/mobile/campaign/end/bf2025/", "2025-11-13", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Xperia 10 VII機種変更おトク割", "掲載期間", "2025-11-30", "https://www.au.com/mobile/campaign/end/5g-otoku/2510_xperia10vii/", "2025-10-09", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "au Certified 機種変更おトク割", "掲載期間", "2025-11-30", "https://www.au.com/mobile/campaign/end/", "2023-01-27", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Google Pixel 10シリーズ機種変更おトク割", "掲載期間", "2025-10-31", "https://www.au.com/mobile/campaign/end/", "2025-08-28", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Google Pixel 10MNPおトク割", "掲載期間", "2025-10-31", "https://www.au.com/mobile/campaign/end/", "2025-08-28", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Xperia 1 VII機種変更おトク割", "掲載期間", "2025-09-15", "https://www.au.com/mobile/campaign/end/5g-otoku/202505_xperia_1_vii/", "2025-06-05", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "スマホスタート応援割", "掲載期間", "2025-08-31", "https://www.au.com/mobile/campaign/end/au-ouenwari2024/", "2024-12-03", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "auサマーセール", "掲載期間", "2025-08-20", "https://www.au.com/mobile/campaign/end/summersale2507/", "2025-07-18", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "auケータイ→スマホおトク割", "掲載期間", "2025-07-31", "https://www.au.com/mobile/campaign/end/fpsp-otoku/", "2025-04-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Galaxy S24 Ultra機種変更おトク割", "掲載期間", "2025-06-30", "https://www.au.com/mobile/campaign/end/5g-otoku/galaxy_s24u/", "2024-10-10", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Samsung Galaxy 機種変更SALE", "掲載期間", "2025-06-01", "https://www.au.com/mobile/campaign/end/5g-otoku/202504_galaxy/", "2025-04-10", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Google Pixel 9a 機種変更おトク割", "掲載期間", "2025-05-31", "https://www.au.com/mobile/campaign/end/5g-otoku/202504_pixel9a/", "2025-04-16", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "ゴールデンウィークキャンペーン", "掲載期間", "2025-05-26", "https://www.au.com/mobile/campaign/end/202504_gwcp/", "2025-04-25", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Google Pixel Watch 3 春の応援キャンペーン", "掲載期間", "2025-05-19", "https://www.au.com/mobile/campaign/end/2504googlepixelwatch3/", "2025-04-11", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "「SKYWORTH Smart TV」スマートテレビ発売キャンペーン", "掲載期間", "2025-05-14", "https://www.au.com/mobile/campaign/end/2503skyworth/", "2025-03-21", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "au Online Shop 機種変更紹介キャンペーン", "掲載期間", "2025-03-31", "https://www.au.com/mobile/campaign/end/", "2025-03-07", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "25春iPhone下取り増額キャンペーン", "掲載期間", "2025-03-31", "https://www.au.com/mobile/campaign/end/25spring_trade-in/", "2025-02-27", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "au Online Shop アクセサリー購入でPontaポイント当たるキャンペーン", "掲載期間", "2025-03-31", "https://www.au.com/mobile/campaign/end/", "2025-02-14", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Galaxy S25/S25 Ultra機種変更おトク割", "掲載期間", "2025-03-31", "https://www.au.com/mobile/campaign/end/5g-otoku/202501_galaxy_s25/", "2025-02-14", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Google Pixel 9 シリーズ機種変更おトク割", "掲載期間", "2025-03-31", "https://www.au.com/mobile/campaign/end/5g-otoku/202501_pixel9/", "2025-02-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "iPhone 16機種変更おトク割", "掲載期間", "2025-03-31", "https://www.au.com/mobile/campaign/end/5g-otoku/202502_iphone16/", "2025-02-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Xperia 10 VI機種変更おトク割", "掲載期間", "2025-03-31", "https://www.au.com/mobile/campaign/end/5g-otoku/202502_xperia10vi/", "2025-02-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "BASIO active2機種変更おトク割", "掲載期間", "2025-03-31", "https://www.au.com/mobile/campaign/end/basio2/", "2024-04-05", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "スマホMNPおトク割", "掲載期間", "2025-01-31", "https://www.au.com/mobile/campaign/end/mnp_otoku/", "2024-12-02", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "歳末&初売りセール", "掲載期間", "2025-01-14", "https://www.au.com/mobile/campaign/end/sale2024-2025/", "2024-12-26", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5Gプランもっと×2 ワクワクキャンペーン", "掲載期間", "2025-01-31", "https://www.au.com/mobile/campaign/end/", "2023-07-03", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "ASUS Chromebook 年末年始キャンペーン", "掲載期間", "2025-01-16", "https://www.au.com/mobile/campaign/end/chromebook2411/", "2024-12-06", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "「Prime Student」1年ついてくる!特典", "掲載期間", "2024-12-02", "https://www.au.com/mobile/charge/application-ended/sp-start-s-u22/ps/", "2022-10-06", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "スマートスピーカーおトク割", "掲載期間", "2024-12-02", "https://www.au.com/mobile/campaign/end/data-iot/", "2020-12-11", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "BLACK FRIDAY 2024", "掲載期間", "2024-12-01", "https://www.au.com/mobile/campaign/end/bf2024/", "2024-11-07", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Pixel 9シリーズ機種変更おトク割", "掲載期間", "2024-10-31", "https://www.au.com/mobile/campaign/end/5g-otoku/pixel9/", "2024-08-22", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Galaxy Z6シリーズ機種変更おトク割", "掲載期間", "2024-09-30", "https://www.au.com/mobile/campaign/end/5g-otoku/galaxy_z/", "2024-07-31", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G機種変更おトク割 Xperia 10 VIへの機種変更がいきなりおトク!", "掲載期間", "2024-09-30", "https://www.au.com/mobile/campaign/end/5g-otoku/xperia_10_vi/", "2024-07-05", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "iPhone下取り増額キャンペーン(2024年9月12日以前)", "掲載期間", "2024-09-12", "https://www.au.com/mobile/campaign/end/trade-in/0912/", "2024-07-18", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "機種変更サマーセール!", "掲載期間", "2024-08-19", "https://www.au.com/mobile/campaign/end/summersale2024/", "2024-08-09", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "auマネ活プラン じぶん支払スタート応援キャンペーン", "掲載期間", "2024-05-31", "https://www.au.com/mobile/campaign/end/moneyactivity/selfpayment202403/", "2024-03-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "BASIOとりかえ割", "掲載期間", "2024-04-04", "https://www.au.com/mobile/campaign/end/basio-torikaewari/", "2020-09-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "新生活応援SALE!", "掲載期間", "2024-03-31", "https://www.au.com/mobile/campaign/end/sale2402/", "2024-02-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "セットでおトク!キャンペーン", "掲載期間", "2024-03-31", "https://www.au.com/mobile/campaign/end/number-share-tablet-share-2023/", "2023-09-22", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "歳末&初売りセール", "掲載期間", "2024-01-09", "https://www.au.com/mobile/campaign/end/sale2023-2024/", "2023-12-27", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Google Pixel Buds Pro au特別キャンペーン", "掲載期間", "2024-01-08", "https://www.au.com/mobile/campaign/end/", "2023-12-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "auケータイ→スマホスタート特典", "掲載期間", "2023-12-26", "https://www.au.com/mobile/campaign/end/", "2023-07-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "4G LTEケータイとりかえ割", "掲載期間", "2023-12-26", "https://www.au.com/mobile/campaign/end/", "2019-10-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G機種変更おトク割 期間限定 Galaxyの機種変更がおトク!", "掲載期間", "2023-12-25", "https://www.au.com/mobile/campaign/end/", "2023-12-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G機種変更おトク割 新しいGoogle Pixelがいきなりおトク!", "掲載期間", "2023-11-30", "https://www.au.com/mobile/campaign/end/", "2023-10-12", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G機種変更おトク割 新しいTORQUEもいきなりおトク!", "掲載期間", "2023-11-30", "https://www.au.com/mobile/campaign/end/", "2023-10-19", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "iPhone機種変更おトク割(4G)", "掲載期間", "2023-11-30", "https://www.au.com/mobile/campaign/end/", "2023-09-22", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "スマホスタート1年割プラス(U22)", "掲載期間", "2023-11-21", "https://www.au.com/mobile/charge/application-ended/sp-start-u22/#puls-22", "2023-08-03", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "au Online Shop × auスマートパスプレミアム スペシャルキャンペーン 2023秋", "掲載期間", "2023-10-31", "https://www.au.com/mobile/campaign/end/", "2023-10-03", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G機種変更おトク割 Google Pixel Foldがいきなりおトク!", "掲載期間", "2023-09-30", "https://www.au.com/mobile/campaign/end/", "2023-07-27", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G機種変更おトク割 新しいXperiaがいきなりおトク!", "掲載期間", "2023-08-31", "https://www.au.com/mobile/campaign/end/", "2023-07-06", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "au Online Shop × auスマートパスプレミアム スペシャルキャンペーン 2023夏", "掲載期間", "2023-08-21", "https://www.au.com/mobile/campaign/end/", "2023-08-09", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "au Online Shop × auスマートパスプレミアム スペシャルキャンペーン", "掲載期間", "2023-06-30", "https://www.au.com/mobile/campaign/end/", "2023-06-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "【初夏のau Online Shop限定キャンペーン​】5Gスマートフォン機種変更キャンペーン", "掲載期間", "2023-05-31", "https://www.au.com/mobile/campaign/end/", "2023-04-28", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "【初夏のau Online Shop限定キャンペーン​】Beats Studio Buds 特別セール", "掲載期間", "2023-05-31", "https://www.au.com/mobile/campaign/end/", "2023-04-28", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "ホームルーター購入キャンペーン", "掲載期間", "2023-05-31", "https://www.au.com/mobile/campaign/end/", "2023-02-17", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G機種変更おトク割 新しいGalaxyがいきなりおトク!", "掲載期間", "2023-05-31", "https://www.au.com/mobile/campaign/end/", "2023-04-20", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Google Pixel Watch & Google Pixel Buds キャンペーン~新生活をGoogle製品でそろえよう~", "掲載期間", "2023-05-07", "https://www.au.com/mobile/campaign/end/", "2023-03-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "【au Online Shop限定】子育て家族応援!機種変更キャンペーン", "掲載期間", "2023-04-24", "https://www.au.com/mobile/campaign/end/", "2023-02-15", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "【au Online Shop限定】春の特別還元祭", "掲載期間", "2023-03-31", "https://www.au.com/mobile/campaign/end/", "2023-02-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "au Online Shop U22新規ご契約特典", "掲載期間", "2023-03-31", "https://www.au.com/mobile/campaign/end/", "2021-06-04", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G機種変更おトク割 新生活応援!機種変更SALE", "掲載期間", "2023-03-31", "https://www.au.com/mobile/campaign/end/", "2023-02-15", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Galaxy機種変更おトク割", "掲載期間", "2023-03-31", "https://www.au.com/mobile/campaign/end/", "2020-12-24", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Lenovo Tab購入キャンペーン", "掲載期間", "2023-03-08", "https://www.au.com/mobile/campaign/end/", "2022-12-23", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "新カケホ割60", "掲載期間", "2023-01-31", "https://www.au.com/mobile/campaign/end/new-kakehowari60/", "2019-10-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "iPad購入キャンペーン", "掲載期間", "2023-01-31", "https://www.au.com/mobile/campaign/end/", "2022-12-22", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "はじめよう!Apple Watchキャンペーン 2022", "掲載期間", "2023-01-31", "https://www.au.com/mobile/campaign/end/apple-watch-start-2022/", "2022-09-16", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "年末&初売りセール", "掲載期間", "2023-01-10", "https://www.au.com/mobile/campaign/end/", "2022-12-22", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "au Online Shop クリアランスセール", "掲載期間", "2023-01-10", "https://www.au.com/mobile/campaign/end/", "2022-12-22", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Google Pixel Watch をおトクにスタートしよう!", "掲載期間", "2022-12-31", "https://www.au.com/mobile/campaign/end/", "2022-10-13", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "Galaxy Watch5 をおトクにスタートしよう!", "掲載期間", "2022-12-31", "https://www.au.com/mobile/campaign/end/", "2022-09-29", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G機種変更おトク割 新機種続々!機種変更SALE", "掲載期間", "2022-11-30", "https://www.au.com/mobile/campaign/end/", "2022-10-07", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "ケータイ→auスマホスタート割", "掲載期間", "2022-10-27", "https://www.au.com/mobile/campaign/end/", "2020-10-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "スマホスタートプラン", "掲載期間", "2022-10-27", "https://www.au.com/mobile/campaign/end/", "2020-10-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "スマホスタートプラン60", "掲載期間", "2022-10-27", "https://www.au.com/mobile/campaign/end/", "2020-10-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "スマホスタートプラン(フラット)5G", "掲載期間", "2022-10-05", "https://www.au.com/mobile/campaign/end/sp-start-flat/", "2021-09-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "スマホスタートプラン(フラット)4G", "掲載期間", "2022-10-05", "https://www.au.com/mobile/campaign/end/sp-start-flat/", "2021-09-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G機種変更エンタメおトク割", "掲載期間", "2022-09-30", "https://www.au.com/mobile/campaign/end/", "2022-08-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "auケータイデビュー割", "掲載期間", "2022-09-30", "https://www.au.com/mobile/campaign/end/", "2019-10-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G機種変更おトク割 新しいGalaxyがお求めやすく!", "掲載期間", "2022-07-31", "https://www.au.com/mobile/campaign/end/", "2022-06-10", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5G機種変更おトク割・いまならGalaxy S22がおトク!", "掲載期間", "2022-05-11", "https://www.au.com/mobile/campaign/end/", "2022-04-21", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "au Online Shop クリアランスセール2022GW", "掲載期間", "2022-05-11", "https://www.au.com/mobile/campaign/end/", "2022-04-28", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "au Online Shop クリアランスセール2022春", "掲載期間", "2022-03-31", "https://www.au.com/mobile/campaign/end/", "2022-02-18", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "5Gスマートフォンおトク割", "掲載期間", "2022-03-31", "https://www.au.com/mobile/campaign/end/", "2021-12-10", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "はじめよう!auスマホおトク割", "掲載期間", "2022-03-31", "https://www.au.com/mobile/campaign/end/", "2021-12-23", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "iPhone 12 mini おトク割", "掲載期間", "2022-03-31", "https://www.au.com/mobile/campaign/end/", "2021-11-26", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "iPhone SEおトク割", "掲載期間", "2022-03-31", "https://www.au.com/mobile/campaign/end/", "2021-12-23", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "mamorino得割", "掲載期間", "2022-03-31", "https://www.au.com/mobile/campaign/end/", "2019-10-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "au Online Shop Appleアクセサリセール2022", "掲載期間", "2022-02-28", "https://www.au.com/mobile/campaign/end/", "2022-02-01", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "はじめよう!Apple Watchキャンペーン", "掲載期間", "2022-01-31", "https://www.au.com/mobile/campaign/end/", "2021-09-24", "https://www.au.com/mobile/campaign/end/"], ["au", "施策", "2022 初売り", "掲載期間", "2022-01-11", "https://www.au.com/mobile/campaign/end/", "2022-01-01", "https://www.au.com/mobile/campaign/end/"]]);
const periodFixes19=[["IIJmio", "ギガプラン 2GB", 2, 858, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン 5GB", 4, 1078, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン 10GB", 8, 1518, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン 15GB", 15, 1848, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン 25GB", 20, 2068, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["UQ mobile", "くりこしプラン S", 3, 1628, "https://www.uqwimax.jp/signup/term/files/jyuyou.pdf"], ["UQ mobile", "くりこしプラン M", 15, 2728, "https://www.uqwimax.jp/signup/term/files/jyuyou.pdf"], ["UQ mobile", "くりこしプラン L", 25, 3828, "https://www.uqwimax.jp/signup/term/files/jyuyou.pdf"], ["UQ mobile", "スマホプラン S", 3, 2178, "https://www.uqwimax.jp/signup/term/files/jyuyou.pdf"], ["UQ mobile", "スマホプラン M", 9, 3278, "https://www.uqwimax.jp/annai/news_release/201909122.html"], ["UQ mobile", "スマホプラン L", 14, 4378, "https://www.uqwimax.jp/annai/news_release/201909122.html"], ["UQ mobile", "スマホプラン R", 10, 3278, "https://www.uqwimax.jp/signup/term/files/jyuyou.pdf"], ["UQ mobile", "おしゃべりプラン・ぴったりプラン S", 2, 3278, "https://www.uqwimax.jp/signup/term/files/jyuyou.pdf"], ["UQ mobile", "おしゃべりプラン・ぴったりプラン M", 6, 4378, "https://www.uqwimax.jp/signup/term/files/jyuyou.pdf"], ["UQ mobile", "おしゃべりプラン・ぴったりプラン L", 14, 6578, "https://www.uqwimax.jp/signup/term/files/jyuyou.pdf"], ["UQ mobile", "データ高速プラン", 3, 1078, "https://www.uqwimax.jp/signup/term/files/jyuyou.pdf"], ["UQ mobile", "データ高速＋音声通話プラン", 3, 1848, "https://www.uqwimax.jp/signup/term/files/jyuyou.pdf"], ["UQ mobile", "データ無制限プラン", 0, 2178, "https://www.uqwimax.jp/signup/term/files/jyuyou.pdf"], ["UQ mobile", "データ無制限＋音声通話プラン", 0, 2948, "https://www.uqwimax.jp/signup/term/files/jyuyou.pdf"], ["IIJmio", "ギガプラン SMS SIM 2GB", 2, 825, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン データSIM（タイプD） 2GB", 2, 748, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン データeSIM（タイプI） 2GB", 2, 440, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン SMS SIM 5GB", 4, 1045, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン データSIM（タイプD） 5GB", 4, 968, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン データeSIM（タイプI） 5GB", 4, 660, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン SMS SIM 10GB", 8, 1485, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン データSIM（タイプD） 10GB", 8, 1408, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン データeSIM（タイプI） 10GB", 8, 1100, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン SMS SIM 15GB", 15, 1815, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン データSIM（タイプD） 15GB", 15, 1738, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン データeSIM（タイプI） 15GB", 15, 1430, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン SMS SIM 25GB", 20, 2035, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン データSIM（タイプD） 25GB", 20, 1958, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"], ["IIJmio", "ギガプラン データeSIM（タイプI） 25GB", 20, 1650, "https://www.iij.ad.jp/news/pressrelease/2021/0525.html"]];
for(const [brand,name,g,f,u] of periodFixes19){
 const p=plans.find(p=>p.c===brand && p.n===name);
 if(brand==="IIJmio"){
   p.versions.unshift(["2021-04-01",[[g,f]]]);
 }else{
   delete p.earliest;
   if(name.includes("＋音声通話プラン")) p.end="2019-09-30";
   p.note=p.note.replace("旧料金は2025年10月利用分の比較値で、当初の料金は未確認。","旧料金は当時の公表資料と2025年改定表を照合。個別の割引・増量は要確認。");
 }
 if(!p.refs.includes(u))p.refs.push(u);
}

{
 const dates19 = new Map([[["楽天モバイル", "施策", "iPhone 14 全機種発売記念キャンペーン", "掲載終了日", "2022-12-08", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1639", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-09-10", "2022-12-08"], [["楽天モバイル", "施策", "iPhone 13 全機種 & iPhone SE(第3世代)ポイント還元キャンペーン", "掲載終了日", "2022-12-08", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1551", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-01", "2022-12-08"], [["楽天モバイル", "施策", "【ショップ限定】3Gケータイ乗り換えキャンペーン", "掲載終了日", "2022-11-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1586", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-09-02", "2022-11-30"], [["楽天モバイル", "施策", "iPhone 13 全機種 ポイント還元キャンペーン", "掲載終了日", "2022-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1382", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2021-12-17", "2022-06-30"], [["楽天モバイル", "施策", "他社から乗り換え(MNP)限定!iPhone SE(第3世代)発売記念キャンペーン", "掲載終了日", "2022-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1458", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-11", "2022-06-30"], [["楽天モバイル", "施策", "新規ご契約・プラン変更(移行)の方対象!iPhone SE(第3世代)発売記念キャンペーン", "掲載終了日", "2022-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1558", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-06-14", "2022-06-30"], [["楽天モバイル", "施策", "激トク乗り換え!Androidスマホ割引キャンペーン ルール", "掲載終了日", "2022-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1470", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-23", "2022-06-30"], [["楽天モバイル", "施策", "Rakuten WiFi Pocket 2 本体価格1円キャンペーン", "掲載終了日", "2022-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1425", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-02-26", "2022-06-30"], [["楽天モバイル", "施策", "ショップ限定!iPhone SE(64GB)本体代1円キャンペーン", "掲載終了日", "2022-03-31", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1436", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-02-26", "2022-03-31"], [["楽天モバイル", "施策", "Rakuten WiFi Pocket 2 本体価格1円キャンペーン", "掲載終了日", "2022-02-26", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1247", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2021-07-29", "2022-02-26"], [["楽天モバイル", "施策", "ショップ限定!iPhone SE(64GB)激トクキャンペーン", "掲載終了日", "2022-02-25", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1449", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-02-22", "2022-02-25"], [["楽天モバイル", "施策", "Rakuten Hand15,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-01-14", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1313", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2021-09-22", "2022-01-14"], [["楽天モバイル", "施策", "【毎月開催】Rakuten UN-LIMIT VIIのお申し込み同日の楽天市場でのお買い物ポイント+4倍キャンペーン", "掲載終了日", "2022-12-31", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1422", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-11", "2022-12-31"], [["楽天モバイル", "施策", "【今年も1年ありがとうキャンペーン】Twitterフォロー&リツイートで、抽選で20名様に10,000ポイントプレゼント!", "掲載終了日", "2022-12-21", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1717", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-12-15", "2022-12-21"], [["楽天モバイル", "施策", "楽天カード新規入会&利用キャンペーン", "掲載終了日", "2022-12-19", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-20221219", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-12-09", "2022-12-19"], [["楽天モバイル", "施策", "楽天市場の超ポイントバック祭連動企画 Rakuten UN-LIMIT VIIのお申し込み&期間中に楽天市場で5,000円(税込)以上お買い物で2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-12-17", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1688", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-12-13", "2022-12-17"], [["楽天モバイル", "施策", "楽天市場のスーパーSALE連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-12-11", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1687", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-12-01", "2022-12-11"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルご契約者様限定!エントリー+はじめての楽天証券口座開設で、もれなく2,000円相当分ポイントプレゼント!", "掲載終了日", "2022-12-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1666", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-11-01", "2022-12-01"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 楽天モバイルオンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-12-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1239", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-11-01", "2022-12-01"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ 楽天モバイル オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-12-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1241", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-11-01", "2022-12-01"], [["楽天モバイル", "施策", "【毎月開催】楽天カード会員様へ エントリー後、楽天モバイルお申し込みでもれなく2,000ポイントプレゼント", "掲載終了日", "2022-12-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1234", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-11-01", "2022-12-01"], [["楽天モバイル", "施策", "【毎月開催】エントリー後、楽天モバイル(楽天回線)初めてのお申し込みで2,000ポイントプレゼント", "掲載終了日", "2022-12-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1518-2212", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-11-01", "2022-12-01"], [["楽天モバイル", "施策", "楽天市場のブラックフライデー連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-11-27", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1657", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-11-18", "2022-11-27"], [["楽天モバイル", "施策", "初めて楽天回線 複数回線お申し込み&2回線目以降譲渡で3,000ptプレゼントキャンペーン", "掲載終了日", "2022-11-25", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1644", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-10-27", "2022-11-25"], [["楽天モバイル", "施策", "エントリー後、楽天モバイルお申し込みとSmartNewsでポイント獲得&RAXY会員登録で1,000ポイントキャンペーン", "掲載終了日", "2022-11-21", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1667", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-11-04", "2022-11-21"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-11-11", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1658", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-11-02", "2022-11-11"], [["楽天モバイル", "施策", "【毎月開催】エントリー後、楽天モバイル(楽天回線)初めてのお申し込みで2,000ポイントプレゼント", "掲載終了日", "2022-11-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1518-2211", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-10-03", "2022-11-01"], [["楽天モバイル", "施策", "エントリー後、楽天モバイル(楽天回線)初めてのお申し込み+楽天ポイントカードキャンペーンエントリーで100ポイントプレゼントキャンペーン", "掲載終了日", "2022-11-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1643", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-10-03", "2022-11-01"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルご契約者様限定!エントリー+はじめての楽天証券口座開設で、もれなく2,000円相当分ポイントプレゼント!", "掲載終了日", "2022-11-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1645", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-10-03", "2022-11-01"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 楽天モバイルオンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-11-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1239-2211", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-10-02", "2022-11-01"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ 楽天モバイル オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-11-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1241-2211", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-10-02", "2022-11-01"], [["楽天モバイル", "施策", "【毎月開催】楽天カード会員様へ エントリー後、楽天モバイルお申し込みでもれなく2,000ポイントプレゼント", "掲載終了日", "2022-11-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1234-2211", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-10-03", "2022-11-01"], [["楽天モバイル", "施策", "【デュアルSIMスペシャルキャンペーン】Twitterフォロー&リツイートで、抽選で10名様に10,000ポイントプレゼント!", "掲載終了日", "2022-10-28", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1641", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-10-14", "2022-10-28"], [["楽天モバイル", "施策", "iPhoneあんしんサポート1,300円相当分ポイント還元キャンペーン", "掲載終了日", "2022-10-21", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1562", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-09-21", "2022-10-21"], [["楽天モバイル", "施策", "楽天カード新規入会&利用キャンペーン", "掲載終了日", "2022-10-17", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-20221017", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-10-07", "2022-10-17"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-10-11", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1637", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-10-02", "2022-10-11"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルご契約者様限定!エントリー+はじめての楽天証券口座開設で、もれなく2,000円相当分ポイントプレゼント!", "掲載終了日", "2022-10-03", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1625", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-09-01", "2022-10-03"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 楽天モバイル オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-10-02", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1239-2210", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-09-01", "2022-10-02"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ 楽天モバイル オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-10-02", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1241-2210", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-09-01", "2022-10-02"], [["楽天モバイル", "施策", "【毎月開催】エントリー後、楽天モバイル(楽天回線)初めてのお申し込みで2,000ポイントプレゼント", "掲載終了日", "2022-10-02", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1518-2210", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-09-01", "2022-10-02"], [["楽天モバイル", "施策", "夏のABEMAプレミアム 実質3カ月無料キャンペーン", "掲載終了日", "2022-09-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1564", "20:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-08-01", "2022-09-30"], [["楽天モバイル", "施策", "【楽天ママ割メンバー・楽天学割メンバー限定】エントリー後、楽天モバイルオンライン申し込みで2,000ポイントプレゼントキャンペーン ルール", "掲載終了日", "2022-09-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1612", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-09-01", "2022-09-30"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-09-24", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1598", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-09-17", "2022-09-24"], [["楽天モバイル", "施策", "楽天市場の楽天スーパーSALE連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-09-11", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1597", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-09-01", "2022-09-11"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルご契約者様限定!エントリー+はじめての楽天証券口座開設で、もれなく2,000円相当分ポイントプレゼント!", "掲載終了日", "2022-09-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1572", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-08-01", "2022-09-01"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 楽天モバイル オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-09-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1239-2209", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-08-01", "2022-09-01"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ 楽天モバイル オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-09-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1241-2209", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-08-01", "2022-09-01"], [["楽天モバイル", "施策", "【毎月開催】エントリー後、楽天モバイル(楽天回線)初めてのお申し込みで2,000ポイントプレゼント", "掲載終了日", "2022-09-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1518-2209", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-08-01", "2022-09-01"], [["楽天モバイル", "施策", "【楽メールリリース記念】Twitterフォロー&リツイートで、総額100万円相当分ポイントを10名様(抽選)で山分け!", "掲載終了日", "2022-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1575", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-01", "2022-08-31"], [["楽天モバイル", "施策", "【楽メールリリース記念】楽メール設定&データ利用量1GB超ご利用で、総額100万円相当分ポイントを合計1,000名様(抽選)で山分け!", "掲載終了日", "2022-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1574", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-01", "2022-08-31"], [["楽天モバイル", "施策", "エントリー後、楽天モバイル(楽天回線)オンラインでお申し込み+楽天シニアの動画視聴&アンケート回答で1,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1508", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-08-01", "2022-08-31"], [["楽天モバイル", "施策", "楽天カード新規入会&利用キャンペーン", "掲載終了日", "2022-08-29", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-20220829", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-08-22", "2022-08-29"], [["楽天モバイル", "施策", "スマホあんしんセット最大1,500円相当分ポイント還元キャンペーン", "掲載終了日", "2022-08-28", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1566", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-28", "2022-08-28"], [["楽天モバイル", "施策", "エントリー後、オンラインで初めての楽天モバイル(楽天回線)お申し込み&Super Point Screen条件達成で1,000ポイント進呈キャンペーン", "掲載終了日", "2022-08-22", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1560", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-19", "2022-08-22"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-08-11", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1568", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-08-02", "2022-08-11"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルご契約者様限定!エントリー+はじめての楽天証券口座開設で、もれなく2,000円相当分ポイントプレゼント!", "掲載終了日", "2022-08-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1549", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-01", "2022-08-01"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 Rakuten UN-LIMIT VII オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-08-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1239-2208", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-01", "2022-08-01"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ Rakuten UN-LIMIT VII オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-08-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1241-2208", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-01", "2022-08-01"], [["楽天モバイル", "施策", "【毎月開催】エントリー後、Rakuten UN-LIMIT VII初めてのお申し込みで2,000ポイントプレゼント", "掲載終了日", "2022-08-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1518-2208", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-01", "2022-08-01"], [["楽天モバイル", "施策", "楽天モバイル回線オンラインでお申し込み+楽天チェックでチェックイン1回で1,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-07-29", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1498-2208", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-01", "2022-07-29"], [["楽天モバイル", "施策", "「Rakuten UN-LIMIT VII」のオンラインお申し込み&楽天競馬で合計500円以上の馬券購入で1,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-07-29", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1531", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-01", "2022-07-29"], [["楽天モバイル", "施策", "エントリー後、本ページから楽天モバイル回線申し込みで、1,000円分のEdyプレゼントキャンペーン", "掲載終了日", "2022-07-29", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1534", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-01", "2022-07-29"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-07-26", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1529", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-17", "2022-07-26"], [["楽天モバイル", "施策", "楽天カード新規入会&利用キャンペーン", "掲載終了日", "2022-07-25", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-20220725", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-15", "2022-07-25"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-07-11", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1528", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-07-02", "2022-07-11"], [["楽天モバイル", "施策", "回線契約のみでOK!通常のRakuten UN-LIMIT VIお申し込み特典に加えて、さらに3,000ポイントプレゼントキャンペーン ルール", "掲載終了日", "2022-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1554", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-06-14", "2022-06-30"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1239-2207", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-06-01", "2022-06-30"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1241-2207", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-06-01", "2022-06-30"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル回線オンラインでお申し込み+楽天チェックでチェックイン1回で1,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1498-2207", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-06-06", "2022-06-30"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルご契約者様限定!エントリー+はじめての楽天証券口座開設で、もれなく2,000円相当分ポイントプレゼント!", "掲載終了日", "2022-07-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1522", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-06-01", "2022-07-01"], [["楽天モバイル", "施策", "マクドナルド×楽天 夏のスーパーコラボキャンペーン ポイントゲット大作戦<Rakuten Mobile>「Rakuten UN-LIMIT VI」のオンライン新規お申し込み&Rakuten Link利用でマクドナルドでも使える1,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-06-28", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1495-2206", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-06-08", "2022-06-28"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-06-27", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1493", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-06-20", "2022-06-27"], [["楽天モバイル", "施策", "楽天カード新規入会&利用キャンペーン", "掲載終了日", "2022-06-20", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-20220620", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-06-13", "2022-06-20"], [["楽天モバイル", "施策", "エントリー後、​Rakuten UN-LIMIT VI オンラインお申し込みとRakuten Pashaトクダネ5つGETで1,000ポイント進呈キャンペーン", "掲載終了日", "2022-06-10", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1461", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-05-10", "2022-06-10"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルご契約者様限定!エントリー+はじめての楽天証券口座開設で、もれなく2,000円相当分ポイントプレゼント!", "掲載終了日", "2022-06-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1480", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-05-02", "2022-06-01"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-06-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1239-2206", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-05-02", "2022-06-01"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-06-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1241-2206", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-05-02", "2022-06-01"], [["楽天モバイル", "施策", "【ショップ限定!】新規ご契約・プラン変更(移行)の方も対象!通常のRakuten UN-LIMIT VIお申し込み特典に加えて、さらに15,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-05-10", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1428", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-08", "2022-05-10"], [["楽天モバイル", "施策", "Rakuten UN-LIMIT VI初めてお申し込みで、楽天ポイントカードでのお買い物がポイント5倍プレゼントキャンペーン", "掲載終了日", "2022-05-31", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1433", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-15", "2022-05-31"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-05-27", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1457", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-05-21", "2022-05-27"], [["楽天モバイル", "施策", "楽天カード新規入会&利用キャンペーン", "掲載終了日", "2022-05-23", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-20220523", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-05-16", "2022-05-23"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-05-16", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1456", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-05-07", "2022-05-16"], [["楽天モバイル", "施策", "【10分(標準)通話かけ放題】はじめてのお申し込み&ご利用で最大5,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-05-11", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1478", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-04-01", "2022-05-11"], [["楽天モバイル", "施策", "プラン変更(移行)限定!iPhone購入で5,000ポイント還元キャンペーン", "掲載終了日", "2022-05-11", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1248", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2021-06-02", "2022-05-11"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルご契約者様限定!エントリー+はじめての楽天証券口座開設で、もれなく2,000円相当分ポイントプレゼント!", "掲載終了日", "2022-05-02", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1467", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-04-01", "2022-05-02"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-05-02", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1239-2205", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-04-01", "2022-05-02"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-05-02", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1241-2205", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-04-01", "2022-05-02"], [["楽天モバイル", "施策", "楽天ウェブ検索で検索条件達成&楽天モバイルオンライン申し込みで1,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-04-28", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1421", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-16", "2022-04-28"], [["楽天モバイル", "施策", "ラクマで合計購入金額が1,000円以上&初めての「Rakuten UN-LIMIT VI」オンライン申し込みで1,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-04-28", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1420", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-16", "2022-04-28"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-04-28", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1431", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-04-21", "2022-04-28"], [["楽天モバイル", "施策", "楽天カード新規入会&利用キャンペーン", "掲載終了日", "2022-04-25", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-20220425", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-04-18", "2022-04-25"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-04-16", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1430", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-04-07", "2022-04-16"], [["楽天モバイル", "施策", "【10分(標準)通話かけ放題】はじめてのお申し込み&ご利用で5,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-03-31", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1416", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-08", "2022-03-31"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルご契約者様限定!エントリー+はじめての楽天証券口座開設で、もれなく2,000円相当分ポイントプレゼント!", "掲載終了日", "2022-04-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1438", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-01", "2022-04-01"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-04-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1239-2204", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-01", "2022-04-01"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-04-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1241-2204", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-01", "2022-04-01"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-03-28", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1398", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-19", "2022-03-28"], [["楽天モバイル", "施策", "Rakuten Hand7,980ポイントプレゼントキャンペーン", "掲載終了日", "2022-03-23", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1391", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-01-14", "2022-03-23"], [["楽天モバイル", "施策", "楽天カード新規入会&利用キャンペーン", "掲載終了日", "2022-03-22", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-20220322", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-15", "2022-03-22"], [["楽天モバイル", "施策", "【楽天モバイル】楽天スーパーSALE連動企画 Rakuten UN-LIMIT VIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-03-11", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1397", "1:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-01", "2022-03-11"], [["楽天モバイル", "施策", "回線契約のみの方限定!通常のRakuten UN-LIMIT VIお申し込み特典に加えて、さらに4,000ポイントプレゼント!", "掲載終了日", "2022-03-08", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1447", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-02-18", "2022-03-08"], [["楽天モバイル", "施策", "新生活応援!iPhoneアップグレードプログラム適用で5,000ポイント還元", "掲載終了日", "2022-03-08", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1446", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-02-18", "2022-03-08"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルご契約者様限定!エントリー+はじめての楽天証券口座開設で、もれなく2,000円相当分ポイントプレゼント!", "掲載終了日", "2022-03-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1412", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-02-01", "2022-03-01"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-03-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1239-2203", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-02-01", "2022-03-01"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-03-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1241-2203", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-02-01", "2022-03-01"], [["楽天モバイル", "施策", "【楽天モバイル×楽天Edy】Rakuten UN-LIMIT VIはじめてお申し込みで、楽天Edyのお支払い金額の20%ポイントプレゼント", "掲載終了日", "2022-03-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1373", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-02-01", "2022-03-01"], [["楽天モバイル", "施策", "楽天カード新規入会&利用キャンペーン", "掲載終了日", "2022-02-21", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-20220221", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-02-14", "2022-02-21"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIのお申し込みで 楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-02-11", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1376", "01:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-02-02", "2022-02-11"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルご契約者様限定!エントリー+はじめての楽天証券口座開設で、もれなく2,000円相当分ポイントプレゼント!", "掲載終了日", "2022-02-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1372", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-01-07", "2022-02-01"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-02-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1239-2202", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-01-07", "2022-02-01"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-02-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1241-2202", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-01-07", "2022-02-01"], [["楽天モバイル", "施策", "【楽天の保険をご覧いただいたお客様へ】 Rakuten UN-LIMIT VI オンラインお申し込みでもれなく1,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-02-01", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1351-2202", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-01-06", "2022-02-01"], [["楽天モバイル", "施策", "【年末年始限定キャンペーン】楽天モバイルキャリア決済利用で最大20%ポイント還元!", "掲載終了日", "2022-01-31", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1381", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2021-12-24", "2022-01-31"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIのお申し込みで 楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-01-28", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1359", "01:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-01-22", "2022-01-28"], [["楽天モバイル", "施策", "楽天カード新規入会&利用キャンペーン", "掲載終了日", "2022-01-24", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-20220124", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-01-17", "2022-01-24"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2022-01-16", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1358", "01:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-01-07", "2022-01-16"], [["楽天モバイル", "施策", "楽天ウェブ検索で検索条件達成&楽天モバイルオンライン申し込みで1,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-01-07", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1334", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2021-12-01", "2022-01-07"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルご契約者様限定!エントリー+はじめての楽天証券口座開設で、もれなく2,000円相当分ポイントプレゼント!", "掲載終了日", "2022-01-07", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1364", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2021-12-01", "2022-01-07"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-01-07", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1239-2201", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2021-12-01", "2022-01-07"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ Rakuten UN-LIMIT VI オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2022-01-07", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1241-2201", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2021-12-01", "2022-01-07"], [["楽天モバイル", "施策", "【楽天イーグルス感謝祭】15分(標準)通話かけ放題に初めてお申し込みで豪華景品プレゼント", "掲載終了日", "2022-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1640", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-10-26", "2022-10-31"], [["楽天モバイル", "施策", "【楽天イーグルス感謝祭】楽天モバイル3GB超過で豪華景品プレゼント", "掲載終了日", "2022-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1642", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-10-26", "2022-10-31"], [["楽天モバイル", "施策", "Hulu無料トライアルキャンペーン", "掲載終了日", "2022-09-07", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1513", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-06-06", "2022-09-07"], [["楽天モバイル", "施策", "電話番号シェアサービス 月額料金3カ月無料キャンペーン", "掲載終了日", "2022-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1473", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-03-25", "2022-06-30"], [["楽天モバイル", "施策", "楽天モバイル オンライン申し込みでグループクーポン1,000円分プレゼント", "掲載終了日", "2022-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1464", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-05-02", "2022-06-30"], [["楽天モバイル", "施策", "楽天モバイル オンライン申し込みで対象サービスで使える1,000円OFFクーポンプレゼント", "掲載終了日", "2022-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1477", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-05-02", "2022-06-30"], [["楽天モバイル", "施策", "Rakuten UN-LIMIT VI 新規オンライン申し込みで楽天ビック1,500円クーポンプレゼントキャンペーン", "掲載終了日", "2022-05-10", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1429", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2022-04-01", "2022-05-10"], [["楽天モバイル", "施策", "「Rakuten UN-LIMIT VI」プラン料金3カ月無料キャンペーン", "掲載終了日", "2022-02-08", "https://network.mobile.rakuten.co.jp/campaign/close/2022/#accordion-1202", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2022/"], "2021-04-08", "2022-02-08"], [["楽天モバイル", "施策", "【ショップ限定】対象製品と楽天回線同時申込でさらに3,000ポイントキャンペーン", "掲載終了日", "2023-08-20", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1825", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-02-15", "2023-08-20"], [["楽天モバイル", "施策", "Rakuten WiFi Pocket ポイントバックキャンペーン", "掲載終了日", "2023-04-14", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1552", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-07-01", "2023-04-14"], [["楽天モバイル", "施策", "iPhone 対象機種ポイント還元キャンペーン", "掲載終了日", "2023-02-15", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1715", "6:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-12-08", "2023-02-15"], [["楽天モバイル", "施策", "【ショップ&土日祝日限定】OPPO A55s 5G 3,799ポイント還元キャンペーン", "掲載終了日", "2023-01-29", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1663", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-11-19", "2023-01-29"], [["楽天モバイル", "施策", "エントリー&初めてデータ利用を20GB超過利用で1,000ポイントキャンペーン", "掲載終了日", "2023-12-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1723", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-12-01", "2023-12-31"], [["楽天モバイル", "施策", "【今年も1年ありがとうキャンペーン】楽天モバイル公式X(旧Twitter)フォロー&リポストで抽選30名様に10,000ポイントプレゼント!", "掲載終了日", "2023-12-28", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2174", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-12-22", "2023-12-28"], [["楽天モバイル", "施策", "【再申し込み者様限定】15分(標準)通話かけ放題を申し込みで1,100ポイントプレゼント", "掲載終了日", "2023-12-26", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1978", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-09-01", "2023-12-26"], [["楽天モバイル", "施策", "テザリング利用で200ポイントプレゼントキャンペーン", "掲載終了日", "2023-12-26", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2060", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-12-01", "2023-12-26"], [["楽天モバイル", "施策", "楽天市場の大感謝祭連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-12-26", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2115", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-12-17", "2023-12-26"], [["楽天モバイル", "施策", "楽天市場 クリスマス特集2023連動「Rakuten最強プラン」を初めてお申し込みで2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-12-26", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2063", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-11-01", "2023-12-26"], [["楽天モバイル", "施策", "楽天市場 季節のくらしフェア連動 「Rakuten最強プラン」を初めてお申し込みで2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-12-21", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2026", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-09-22", "2023-12-21"], [["楽天モバイル", "施策", "iPhone購入&対象のiPhone下取りで、5,000ポイント還元キャンペーン", "掲載終了日", "2023-12-22", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2004", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-09-01", "2023-12-22"], [["楽天モバイル", "施策", "楽天モバイル買い替え超トクプログラムを利用してiPhone購入&iPhone下取りで5,000ポイント還元!キャンペーン", "掲載終了日", "2023-12-22", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1899", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-06-01", "2023-12-22"], [["楽天モバイル", "施策", "【ショップ限定】iPhone SE(第3世代)64GBポイントバックキャンペーン", "掲載終了日", "2023-12-21", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1629", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-10-21", "2023-12-21"], [["楽天モバイル", "施策", "楽天市場の超ポイントバック祭連動企画 Rakuten最強プランのお申し込み&期間中に楽天市場で1,000円(税込)以上お買い物で2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-12-17", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2112", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-12-13", "2023-12-17"], [["楽天モバイル", "施策", "【Android対象製品限定】ガンガン!ポイント還元キャンペーン", "掲載終了日", "2023-12-10", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1980", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-07-04", "2023-12-10"], [["楽天モバイル", "施策", "楽天市場のスーパーSALE連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-12-11", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2109", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-12-01", "2023-12-11"], [["楽天モバイル", "施策", "Nortonモバイルセキュリティ1カ月利用料相当ポイント還元キャンペーン", "掲載終了日", "2023-11-30", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2068", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-11-01", "2023-11-30"], [["楽天モバイル", "施策", "楽天モバイルキャリア決済_設定同日にはじめて決済で200ポイントキャンペーン", "掲載終了日", "2023-11-30", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1618", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-10-01", "2023-11-30"], [["楽天モバイル", "施策", "持ち込みスマホあんしん保証1カ月利用料相当ポイント還元キャンペーン", "掲載終了日", "2023-11-30", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2067", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-11-01", "2023-11-30"], [["楽天モバイル", "施策", "iPhoneあんしんサポート1カ月利用料相当ポイント還元キャンペーン", "掲載終了日", "2023-11-30", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2066", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-11-01", "2023-11-30"], [["楽天モバイル", "施策", "楽天市場のブラックフライデー連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-11-27", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2086", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-11-17", "2023-11-27"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】​楽天モバイルお申し込みでポイントプレゼント", "掲載終了日", "2023-12-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1815_231101", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-11-01", "2023-12-01"], [["楽天モバイル", "施策", "【楽天モバイル公式Web限定】Android対象製品ご購入でさらにポイントプレゼント!キャンペーン", "掲載終了日", "2023-11-24", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2039", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-09-22", "2023-11-24"], [["楽天モバイル", "施策", "【ショップ限定】Android対象製品ご購入&楽天モバイル買い替え超トクプログラムご利用でポイント還元キャンペーン", "掲載終了日", "2023-11-23", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2005", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-09-12", "2023-11-23"], [["楽天モバイル", "施策", "楽天カード新規入会+楽天モバイルを初めてお申し込みで20,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-11-20", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2075", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-11-10", "2023-11-20"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-11-11", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2082", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-11-02", "2023-11-11"], [["楽天モバイル", "施策", "【毎月開催】エントリー&楽天モバイルショップに来店で200ポイント", "掲載終了日", "2023-11-30", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2013_202311", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-11-01", "2023-11-30"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】​楽天モバイルお申し込みでポイントプレゼント", "掲載終了日", "2023-11-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1815_231002", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-10-02", "2023-11-01"], [["楽天モバイル", "施策", "【Rakuten最強プランお申し込み特典】だれでも3,000ポイントプレゼント", "掲載終了日", "2023-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1526", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-07-01", "2023-10-31"], [["楽天モバイル", "施策", "楽天モバイルもう1回線追加お申し込みで3,000ポイントプレゼント", "掲載終了日", "2023-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1896", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-04-14", "2023-10-31"], [["楽天モバイル", "施策", "【MNPで不便なこと教えて!キャンペーン】楽天モバイル公式Xアカウントのフォロー&引用ポストで抽選30名様に10,000ポイントプレゼント!", "掲載終了日", "2023-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2093", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-10-25", "2023-10-31"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-10-27", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2073", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-10-22", "2023-10-27"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-10-17", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2071", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-10-12", "2023-10-17"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-10-09", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2059", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-10-02", "2023-10-09"], [["楽天モバイル", "施策", "対象Android製品購入&下取りで最大5,000ポイント還元!!キャンペーン", "掲載終了日", "2023-09-29", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1960", "18:00", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-07-06", "2023-09-29"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】​楽天モバイルお申し込みでポイントプレゼント", "掲載終了日", "2023-10-02", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1815_230901", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-09-01", "2023-10-02"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-09-24", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2040", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-09-17", "2023-09-24"], [["楽天モバイル", "施策", "【契約数500万回線突破記念キャンペーン!】楽天モバイル公式Xアカウントのフォロー&引用リポストで抽選で55名様に5,555ポイントプレゼント!", "掲載終了日", "2023-09-15", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2046", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-09-01", "2023-09-15"], [["楽天モバイル", "施策", "楽天モバイル買い替え超トクプログラムを利用してiPhone購入で10,000ポイント還元キャンペーン", "掲載終了日", "2023-09-12", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1900", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-06-01", "2023-09-12"], [["楽天モバイル", "施策", "【ショップ限定】他社からのお乗り換え&回線のみ契約で4,000ポイントプレゼント", "掲載終了日", "2023-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1979", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-07-07", "2023-08-31"], [["楽天モバイル", "施策", "夏のポイント還元キャンペーン!楽天モバイルキャリア決済でお支払い金額の8%をポイントバック", "掲載終了日", "2023-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1923", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-07-01", "2023-08-31"], [["楽天モバイル", "施策", "【15分(標準)通話かけ放題】料金3カ月無料特典", "掲載終了日", "2023-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1525", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-07-01", "2023-08-31"], [["楽天モバイル", "施策", "Android新製品ご購入キャンペーン", "掲載終了日", "2023-08-30", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1921", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-06-01", "2023-08-30"], [["楽天モバイル", "施策", "【ショップ限定】対象製品購入でさらにポイント還元キャンペーン", "掲載終了日", "2023-08-30", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1584", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-07-29", "2023-08-30"], [["楽天モバイル", "施策", "【ショップ限定】iPhone 14 128GBポイントバックキャンペーン", "掲載終了日", "2023-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1982", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-07-01", "2023-08-31"], [["楽天モバイル", "施策", "【ショップ限定】iPhone 13 128GBポイントバックキャンペーン", "掲載終了日", "2023-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1903", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-06-01", "2023-08-31"], [["楽天モバイル", "施策", "【毎月開催】ママも!パパも!お子さまも!家族で!楽天モバイルデビューで2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1802-2308", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-08-01", "2023-08-31"], [["楽天モバイル", "施策", "楽天ブックスご利用中のお客様へ 楽天モバイルオンライン申し込みで2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-09-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1880-2309", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-08-01", "2023-09-01"], [["楽天モバイル", "施策", "【楽天モバイル】楽天市場でお買い物された方へ 「Rakuten最強プラン」のお申し込みで1,000円相当のポイントGETキャンペーンルール", "掲載終了日", "2023-09-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1056-2309", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-08-01", "2023-09-01"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】楽天モバイルお申し込みでポイントプレゼント", "掲載終了日", "2023-09-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1815-2309", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-08-01", "2023-09-01"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-08-27", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2010", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-08-23", "2023-08-27"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-08-11", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1986", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-08-02", "2023-08-11"], [["楽天モバイル", "施策", "【毎月開催】お客様サポートページのご意見聞かせてキャンペーン", "掲載終了日", "2023-07-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1865", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-07-03", "2023-07-31"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】​楽天モバイルお申し込みでポイントプレゼント", "掲載終了日", "2023-08-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1815-07", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-07-03", "2023-08-01"], [["楽天モバイル", "施策", "【ショップ限定】iPhone対象機種 10,000ポイント還元キャンペーン", "掲載終了日", "2023-07-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1888", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-05-01", "2023-07-31"], [["楽天モバイル", "施策", "【楽天モバイルのおすすめポイント大募集!キャンペーン】楽天モバイル公式Twitterアカウントのフォロー&対象投稿の引用リツイートで、抽選100名様に3,000ポイントプレゼント!", "掲載終了日", "2023-07-27", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1984", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-07-21", "2023-07-27"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-07-26", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1975", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-07-17", "2023-07-26"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-07-11", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1959", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-07-02", "2023-07-11"], [["楽天モバイル", "施策", "【ショップ&土日祝日限定】回線のみ契約で、さらに2,000ポイントプレゼント", "掲載終了日", "2023-07-06", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1943", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-06-10", "2023-07-06"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】楽天モバイルお申し込みでポイントプレゼント", "掲載終了日", "2023-07-03", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1815-03", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-06-01", "2023-07-03"], [["楽天モバイル", "施策", "Nortonモバイルセキュリティ1ヶ月利用料相当ポイント還元キャンペーン", "掲載終了日", "2023-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1905", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-06-01", "2023-06-30"], [["楽天モバイル", "施策", "iPhoneあんしんサポート1,300円相当分ポイント還元キャンペーン", "掲載終了日", "2023-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1893", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-06-01", "2023-06-30"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-06-27", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1938", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-06-20", "2023-06-27"], [["楽天モバイル", "施策", "楽天市場の楽天スーパーSALE連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-06-11", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1917", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-06-01", "2023-06-11"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】楽天モバイル初めてのお申し込みでポイントプレゼント", "掲載終了日", "2023-06-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1815-02", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-05-01", "2023-06-01"], [["楽天モバイル", "施策", "【楽天学割メンバー限定】楽天学割春特集 楽天モバイルオンライン申し込みで2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-05-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1801", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-03-20", "2023-05-31"], [["楽天モバイル", "施策", "MNPワンストップリリース記念!条件達成&抽選で20名様に10,000ポイントプレゼント!", "掲載終了日", "2023-05-30", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1908", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-05-24", "2023-05-30"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-05-28", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1881", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-05-21", "2023-05-28"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-05-16", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1877", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-05-07", "2023-05-16"], [["楽天モバイル", "施策", "【ショップ限定】春限定!対象製品購入でさらにポイント還元キャンペーン", "掲載終了日", "2023-05-09", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1849", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-03-17", "2023-05-09"], [["楽天モバイル", "施策", "【毎月開催】楽天カード会員様へ 楽天モバイルお申し込みでもれなく2,000ポイントプレゼント", "掲載終了日", "2023-05-08", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1234", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-04-03", "2023-05-08"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 楽天モバイルオンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-05-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1239", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-04-03", "2023-05-01"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ 楽天モバイルお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-05-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1241", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-04-03", "2023-05-01"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】楽天モバイル初めてのお申し込みでポイントプレゼント", "掲載終了日", "2023-05-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1815-05", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-04-03", "2023-05-01"], [["楽天モバイル", "施策", "iPhone新規購入&下取りで、10,000ポイント還元!!キャンペーン", "掲載終了日", "2023-04-30", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1743", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-02-01", "2023-04-30"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-04-29", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1859", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-04-21", "2023-04-29"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-04-16", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1835", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-04-07", "2023-04-16"], [["楽天モバイル", "施策", "【楽天モバイル3周年記念キャンペーン】楽天モバイル公式Twitterアカウントのフォロー&リツイートで、抽選で15名様に33,333ポイントプレゼント!", "掲載終了日", "2023-04-13", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1828", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-04-07", "2023-04-13"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 楽天モバイルオンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-04-03", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1239-2304", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-03-01", "2023-04-03"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ 楽天モバイルお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-04-03", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1241-2304", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-03-01", "2023-04-03"], [["楽天モバイル", "施策", "【毎月開催】楽天カード会員様へ 楽天モバイルお申し込みでもれなく2,000ポイントプレゼント", "掲載終了日", "2023-04-03", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1234-2304", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-03-01", "2023-04-03"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル初めてのお申し込みで2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-04-03", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1518-2304", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-03-01", "2023-04-03"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルお申し込みで、楽天ペイのお支払い金額1.5%還元", "掲載終了日", "2023-04-03", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1692", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-03-01", "2023-04-03"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-03-28", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1807", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-03-19", "2023-03-28"], [["楽天モバイル", "施策", "【新生活応援!キャンペーン】楽天モバイル公式Twitterアカウントのフォロー&リツイートで、抽選で20名様に15,000ポイントプレゼント!", "掲載終了日", "2023-03-23", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1827", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-03-17", "2023-03-23"], [["楽天モバイル", "施策", "楽天カード新規入会&利用キャンペーン", "掲載終了日", "2023-03-20", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-20230320", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-03-10", "2023-03-20"], [["楽天モバイル", "施策", "楽天市場のスーパーSALE連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-03-11", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1771", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-03-01", "2023-03-11"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 楽天モバイルオンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-03-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1239-2303", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-02-01", "2023-03-01"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ 楽天モバイルお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-03-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1241-2303", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-02-01", "2023-03-01"], [["楽天モバイル", "施策", "【毎月開催】楽天カード会員様へ 楽天モバイルお申し込みでもれなく2,000ポイントプレゼント", "掲載終了日", "2023-03-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1234-2303", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-02-01", "2023-03-01"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル初めてのお申し込みで2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-03-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1518-2303", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-02-01", "2023-03-01"], [["楽天モバイル", "施策", "福山市高齢者デジタル活用支援事業", "掲載終了日", "2023-02-28", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1578", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-08-01", "2023-02-28"], [["楽天モバイル", "施策", "【楽天モバイル 公式Twitterキャンペーン】 フォロー&ハッシュタグ投稿で、抽選で30名様に10,000ポイントプレゼント!", "掲載終了日", "2023-02-28", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1788", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-02-24", "2023-02-28"], [["楽天モバイル", "施策", "楽天カード新規入会&利用キャンペーン", "掲載終了日", "2023-02-27", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-20230227", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-02-17", "2023-02-27"], [["楽天モバイル", "施策", "回線契約のみでOK!通常のRakuten UN-LIMIT VIIお申し込み特典に加えて、さらに5,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-02-15", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1587", "6:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-07-20", "2023-02-15"], [["楽天モバイル", "施策", "お客様サポートページのご意見聞かせてキャンペーン", "掲載終了日", "2023-02-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1630", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-01-10", "2023-02-01"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 楽天モバイルオンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-02-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1239-2302", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-01-06", "2023-02-01"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ 楽天モバイルお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-02-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1241-2302", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-01-06", "2023-02-01"], [["楽天モバイル", "施策", "【毎月開催】楽天カード会員様へ楽天モバイルお申し込みでもれなく2,000ポイントプレゼント", "掲載終了日", "2023-02-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1234-2302", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-01-06", "2023-02-01"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル初めてのお申し込みで2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-02-01", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1518-2302", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-01-06", "2023-02-01"], [["楽天モバイル", "施策", "楽天モバイルお申し込みと楽天チェックでローソンに1回チェックインで200円分のローソンクーポンキャンペーン", "掲載終了日", "2023-01-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-20230131-01", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-01-06", "2023-01-31"], [["楽天モバイル", "施策", "楽天モバイルお申し込みと楽天チェックでローソンに5回チェックインで1,000ポイントキャンペーン", "掲載終了日", "2023-01-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-20230131-02", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-01-06", "2023-01-31"], [["楽天モバイル", "施策", "Android機種変更キャンペーン", "掲載終了日", "2023-01-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1675", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-11-30", "2023-01-31"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-01-28", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1718", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-01-22", "2023-01-28"], [["楽天モバイル", "施策", "【楽天モバイル×楽天市場 今年もよろしくお願いしますキャンペーン】Twitterフォロー&リツイートで、抽選で30名様に5,000ポイントプレゼント!", "掲載終了日", "2023-01-27", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1699", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-01-16", "2023-01-27"], [["楽天モバイル", "施策", "楽天カード新規入会&利用キャンペーン", "掲載終了日", "2023-01-23", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-20230123", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-01-13", "2023-01-23"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten UN-LIMIT VIIのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2023-01-16", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1716", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-01-07", "2023-01-16"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイルご契約者様限定!エントリー+楽天証券口座開設で2,000ポイントプレゼント!さらに12月度・1月度限定で1,000ポイントプラス!※期間限定ポイント", "掲載終了日", "2023-01-06", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1707", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-12-01", "2023-01-06"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル×楽天証券 楽天モバイルオンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-01-06", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1239-2301", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-12-01", "2023-01-06"], [["楽天モバイル", "施策", "【毎月開催】楽天銀行会員様へ 楽天モバイル オンラインお申し込みでもれなく2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-01-06", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1241-2301", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-12-01", "2023-01-06"], [["楽天モバイル", "施策", "【毎月開催】楽天カード会員様へ エントリー後、楽天モバイルお申し込みでもれなく2,000ポイントプレゼント", "掲載終了日", "2023-01-06", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1234-2301", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-12-01", "2023-01-06"], [["楽天モバイル", "施策", "【毎月開催】楽天モバイル初めてのお申し込みで2,000ポイントプレゼントキャンペーン", "掲載終了日", "2023-01-06", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1518-2301", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-12-01", "2023-01-06"], [["楽天モバイル", "施策", "iPhone対象機種特価キャンペーン", "掲載終了日", "2023-12-22", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1592", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2022-07-22", "2023-12-22"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】Rakuten GirlsAward 2024 SPRING/SUMMERチケット最速先行受付(抽選販売)キャンペーン", "掲載終了日", "2023-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-2076", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-09-30", "2023-10-31"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】お1人様2枚まで!楽天イーグルスの観戦チケットを先着で5,000名様分プレゼントキャンペーン", "掲載終了日", "2023-05-15", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1866", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-04-14", "2023-05-15"], [["楽天モバイル", "施策", "楽天モバイルショップ限定!お見積り後抽選でお買いものパンダグッズプレゼント!", "掲載終了日", "2023-03-31", "https://network.mobile.rakuten.co.jp/campaign/close/2023/#accordion-1745", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2023/"], "2023-01-10", "2023-03-31"], [["楽天モバイル", "施策", "Rakuten最強プランご契約とiPhone対象製品を買い替え超トクプログラム利用のご購入でポイントバックキャンペーン", "掲載終了日", "2024-03-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2231", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-02-21", "2024-03-31"], [["楽天モバイル", "施策", "新規ご契約・プラン変更(移行)の方対象!Rakuten最強プランご契約とiPhone 対象製品ご購入でさらに2,000ポイントバックキャンペーン", "掲載終了日", "2024-02-21", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2144", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2023-11-24", "2024-02-21"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】対象店舗でのお買い物で楽天ポイント2倍キャンペーン", "掲載終了日", "2024-12-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2528", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-11-25", "2024-12-31"], [["楽天モバイル", "施策", "【ヴィッセル神戸 優勝おめでとうキャンペーン】「Rakuten最強プラン」初めてのお申し込みで3,000ポイントプレゼント", "掲載終了日", "2024-12-20", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2548", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-12-09", "2024-12-20"], [["楽天モバイル", "施策", "【楽天カード会員様対象】楽天モバイル初めてお申し込みで20,000ポイントプレゼント", "掲載終了日", "2024-12-02", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2532", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-11-15", "2024-12-02"], [["楽天モバイル", "施策", "ダイヤモンド会員の方へ 本ページからRakuten最強プランのお申し込みで3,000ポイントプレゼントキャンペーン", "掲載終了日", "2024-11-30", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1067", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2023-07-02", "2024-11-30"], [["楽天モバイル", "施策", "楽天市場季節のくらしフェア連動企画 Rakuten最強プランのお申し込み&期間中に楽天市場で1,000円(税込)以上お買い物で3,000ポイントプレゼントキャンペーン", "掲載終了日", "2024-11-29", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2489", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-09-20", "2024-11-29"], [["楽天モバイル", "施策", "電話番号シェアサービス 3カ月利用料相当ポイント還元キャンペーン", "掲載終了日", "2024-11-29", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2113", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2023-12-14", "2024-11-29"], [["楽天モバイル", "施策", "楽天市場のブラックフライデー連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-11-27", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2555", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-11-17", "2024-11-27"], [["楽天モバイル", "施策", "【楽天イーグルス感謝祭】「Rakuten最強プラン」初めてのお申し込みで3,000ポイントプレゼント", "掲載終了日", "2024-11-21", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2535", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-11-14", "2024-11-21"], [["楽天モバイル", "施策", "【Rakuten Link AI提供開始記念】楽天モバイル公式Xフォロー&スクリーンショットをポストで抽選で50名様に10,000ポイントプレゼント!", "掲載終了日", "2024-11-14", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2553", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-10-31", "2024-11-14"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-11-11", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2558", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-11-02", "2024-11-11"], [["楽天モバイル", "施策", "楽天モバイル WOWOW加入で初月1,000円引き&最大1,500ポイント還元キャンペーン", "掲載終了日", "2024-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2442", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-09-02", "2024-10-31"], [["楽天モバイル", "施策", "【常時開催】楽天カードお申し込み後に楽天モバイルを 初めてお申し込みで3,000ポイントプレゼントキャンペーン", "掲載終了日", "2024-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1510", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2023-05-01", "2024-10-31"], [["楽天モバイル", "施策", "【常時開催】楽天証券会員様へ 楽天モバイルお申し込みで4,000ポイントプレゼント", "掲載終了日", "2024-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1239", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-08-01", "2024-10-31"], [["楽天モバイル", "施策", "【常時開催】楽天銀行会員様へ 楽天モバイル オンラインお申し込みで3,000ポイントプレゼントキャンペーン", "掲載終了日", "2024-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1241", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2023-05-01", "2024-10-31"], [["楽天モバイル", "施策", "【毎月開催】スマホ料金チェックの結果をご確認されたお客様限定​ 本ページから「Rakuten最強プラン」初めてのお申し込みで3,000ポイントプレゼントキャンペーン", "掲載終了日", "2024-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2344", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-10-01", "2024-10-31"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】楽天モバイル初めてのお申し込みでポイントプレゼント", "掲載終了日", "2024-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1815", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-09-01", "2024-10-31"], [["楽天モバイル", "施策", "【毎月開催】楽天サービスご利用中のお客様へ「Rakuten最強プラン」のオンラインお申し込みで3,000ポイントプレゼントキャンペーン", "掲載終了日", "2024-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1555", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-08-01", "2024-10-31"], [["楽天モバイル", "施策", "楽天モバイルに新規契約&ラクマで出品または購入で最大4,000ポイントプレゼント", "掲載終了日", "2024-10-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2357", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-10-21", "2024-10-31"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-10-27", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2518", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-10-22", "2024-10-27"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-10-17", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2515", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-10-12", "2024-10-17"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-10-09", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2501", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-10-02", "2024-10-09"], [["楽天モバイル", "施策", "【楽天カード会員様対象】楽天モバイル初めてお申し込みで20,000ポイントプレゼント", "掲載終了日", "2024-10-07", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2433", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-09-20", "2024-10-07"], [["楽天モバイル", "施策", "【最強シニアプログラム開始記念】フォロー&リポストキャンペーン", "掲載終了日", "2024-09-27", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2500", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-09-13", "2024-09-27"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-09-24", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2469", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-09-17", "2024-09-24"], [["楽天モバイル", "施策", "楽天市場のスーパーSALE連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-09-11", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2446", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-08-01", "2024-09-11"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】楽天モバイル初めてのお申し込みでポイントプレゼント", "掲載終了日", "2024-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1815_240801", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-08-01", "2024-08-31"], [["楽天モバイル", "施策", "楽天モバイル初めてお申し込みで楽天ペイのお支払い金額3.5%還元キャンペーン", "掲載終了日", "2024-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2299", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-08-01", "2024-08-31"], [["楽天モバイル", "施策", "【夏休み限定キャンペーン】楽天モバイルキャリア決済初利用でお支払い金額の8%分を楽天ポイント還元!", "掲載終了日", "2024-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2333", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-07-01", "2024-08-31"], [["楽天モバイル", "施策", "【迷惑電話・SMS対策 by Whoscall】料金実質初月無料特典", "掲載終了日", "2024-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2077", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-07-09", "2024-08-31"], [["楽天モバイル", "施策", "【Rakuten Optimism 2024 無料WiFiレンタル記念】楽天モバイルはじめてお申し込みで3,000ポイント!", "掲載終了日", "2024-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2487", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-08-26", "2024-08-31"], [["楽天モバイル", "施策", "対象のiPhoneに機種変更で10,000ポイントバック!", "掲載終了日", "2024-08-26", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2435", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-08-07", "2024-08-26"], [["楽天モバイル", "施策", "【SPECIAL SIM】Rakuten最強プランはじめてお申し込みで14,000ポイントキャンペーンルール", "掲載終了日", "2024-08-26", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2378", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-08-05", "2024-08-26"], [["楽天モバイル", "施策", "【Rakuten Optimism 2024 開催記念】楽天モバイルはじめてお申し込みで3,000ポイント!", "掲載終了日", "2024-08-26", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2382", "09:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-07-01", "2024-08-26"], [["楽天モバイル", "施策", "【Rakuten Optimism 2024 開催記念】スマホ料金をチェックするだけで300ポイントプレゼントキャンペーン", "掲載終了日", "2024-08-04", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2453", "17:30", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-08-01", "2024-08-04"], [["楽天モバイル", "施策", "楽天モバイル初めてお申し込みで10,000ポイント進呈", "掲載終了日", "2024-08-01", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2406", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-07-16", "2024-08-01"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】楽天モバイル初めてのお申し込みでポイントプレゼント", "掲載終了日", "2024-08-01", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1815_240701", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-07-01", "2024-08-01"], [["楽天モバイル", "施策", "楽天モバイル初めてお申し込みで楽天ペイのお支払い金額3.5%還元キャンペーン", "掲載終了日", "2024-08-01", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2299_240701", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-07-01", "2024-08-01"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-07-26", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2381", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-07-17", "2024-07-26"], [["楽天モバイル", "施策", "プラチナバンド始動&700万回線突破記念キャンペーン 抽選で77名様に7,777ポイントプレゼント", "掲載終了日", "2024-07-16", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2388", "14:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-06-27", "2024-07-16"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-07-11", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2365", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-07-02", "2024-07-11"], [["楽天モバイル", "施策", "【楽天カード会員様対象】楽天モバイル初めてお申し込みで20,000ポイントプレゼント", "掲載終了日", "2024-07-01", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2308", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-06-14", "2024-07-01"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】楽天モバイル初めてのお申し込みでポイントプレゼント", "掲載終了日", "2024-07-01", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1815_240604", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-06-04", "2024-07-01"], [["楽天モバイル", "施策", "楽天モバイル初めてお申し込みで楽天ペイのお支払い金額3.5%還元キャンペーン", "掲載終了日", "2024-07-01", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2299_240604", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-06-04", "2024-07-01"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-06-26", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2329", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-06-20", "2024-06-26"], [["楽天モバイル", "施策", "楽天市場の父の日特集連動企画 Rakuten最強プランのお申し込み&期間中に楽天市場で1,000円(税込)以上お買い物で3,000ポイントプレゼントキャンペーン", "掲載終了日", "2024-06-17", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2339", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-05-17", "2024-06-17"], [["楽天モバイル", "施策", "平日限定!来店予約&アンケートに回答で1,000ポイント", "掲載終了日", "2024-06-14", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2343", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-05-28", "2024-06-14"], [["楽天モバイル", "施策", "楽天モバイル初めてお申し込みで10,000ポイント進呈", "掲載終了日", "2024-06-14", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2330", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-06-01", "2024-06-14"], [["楽天モバイル", "施策", "楽天市場のスーパーSALE連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-06-11", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2311", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-06-01", "2024-06-11"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】楽天モバイル初めてのお申し込みでポイントプレゼント", "掲載終了日", "2024-06-04", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1815_240501", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-05-01", "2024-06-04"], [["楽天モバイル", "施策", "平日限定!楽天モバイルショップの来店予約とご来店アンケートに回答で100ポイント!", "掲載終了日", "2024-05-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2244", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-03-28", "2024-05-31"], [["楽天モバイル", "施策", "#ここでもつながる楽天モバイル「日本列島宝探し」", "掲載終了日", "2024-05-27", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2245", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-04-25", "2024-05-27"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-05-27", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2309", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-05-21", "2024-05-27"], [["楽天モバイル", "施策", "【A SPECIAL LIMITED OFFER】Rakuten最強プランはじめてお申し込みで14,000ポイントキャンペーン", "掲載終了日", "2024-05-20", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2286", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-04-16", "2024-05-20"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-05-16", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2268", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-05-07", "2024-05-16"], [["楽天モバイル", "施策", "【Rakuten GirlsAwardチケット抽選申し込み限定】楽天モバイルも申し込みで5,000ポイント", "掲載終了日", "2024-05-13", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2288", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-05-03", "2024-05-13"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】楽天モバイル初めてのお申し込みでポイントプレゼント", "掲載終了日", "2024-05-01", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1815_240401", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-04-01", "2024-05-01"], [["楽天モバイル", "施策", "【ショップ限定】Rakuten最強プランをもう1回線お申し込みで3,000ポイント", "掲載終了日", "2024-04-30", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2227", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-03-15", "2024-04-30"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-04-27", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2238", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-04-22", "2024-04-27"], [["楽天モバイル", "施策", "楽天モバイルの紹介ありがとう!楽天モバイル公式X(旧Twitter)アカウントのフォロー+リポスト+紹介リンクポストで抽選50名様に10,000ポイントプレゼントキャンペーン", "掲載終了日", "2024-04-18", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2297", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-04-11", "2024-04-18"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-04-17", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2239", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-04-12", "2024-04-17"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】楽天モバイルエンタメ祭 人気エンタメサービスの月額利用料20%ポイント還元(Hulu)", "掲載終了日", "2024-04-15", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2161", "20:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-02-15", "2024-04-15"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】楽天モバイルエンタメ祭 人気エンタメサービスの月額利用料20%ポイント還元(DAZN)", "掲載終了日", "2024-04-15", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2164", "20:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-02-15", "2024-04-15"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】楽天モバイルエンタメ祭 人気エンタメサービスの月額利用料20%ポイント還元(ABEMAプレミアム)", "掲載終了日", "2024-04-15", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2165", "20:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-02-15", "2024-04-15"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】楽天モバイルエンタメ祭 人気エンタメサービスの月額利用料20%ポイント還元(DMMプレミアム)", "掲載終了日", "2024-04-15", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2166", "20:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-02-15", "2024-04-15"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】楽天モバイルエンタメ祭 人気エンタメサービスの月額利用料20%ポイント還元(audiobook.jp)", "掲載終了日", "2024-04-15", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2167", "20:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-02-15", "2024-04-15"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】楽天モバイルエンタメ祭 人気エンタメサービスの月額利用料20%ポイント還元(U-NEXT)", "掲載終了日", "2024-04-15", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2168", "20:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-02-15", "2024-04-15"], [["楽天モバイル", "施策", "【楽天カード会員様限定】楽天モバイル初めてお申し込みで20,000ポイントプレゼント", "掲載終了日", "2024-04-15", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2217", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-03-22", "2024-04-15"], [["楽天モバイル", "施策", "【#なぜ今楽天モバイル】楽天モバイル公式X(旧Twitter)キャンペーン", "掲載終了日", "2024-04-11", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2179", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-03-21", "2024-04-11"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-04-10", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2237_240410", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-04-02", "2024-04-10"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】楽天モバイル初めてのお申し込みでポイントプレゼント", "掲載終了日", "2024-04-01", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1815_240301", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-03-01", "2024-04-01"], [["楽天モバイル", "施策", "【楽天モバイル×楽天ペイ】条件達成で楽天ペイアプリの支払金額20%ポイント還元キャンペーン", "掲載終了日", "2024-04-01", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2208", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-03-01", "2024-04-01"], [["楽天モバイル", "施策", "【毎月開催】100万ポイント山分け!楽天モバイルショップdeエントリー", "掲載終了日", "2024-03-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2124_202403", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-03-01", "2024-03-31"], [["楽天モバイル", "施策", "楽天市場の新生活特集連動企画 Rakuten最強プランのお申し込み&期間中に楽天市場で1,000円(税込)以上お買い物で3,000ポイントプレゼントキャンペーン", "掲載終了日", "2024-03-29", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2216", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-03-01", "2024-03-29"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-03-27", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2218", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-03-19", "2024-03-27"], [["楽天モバイル", "施策", "料金チェックの結果をシェアしよう!キャンペーン", "掲載終了日", "2024-03-20", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2252", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-03-06", "2024-03-20"], [["楽天モバイル", "施策", "楽天市場のスーパーSALE連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-03-11", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2205", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-03-01", "2024-03-11"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】楽天モバイル初めてのお申し込みでポイントプレゼント", "掲載終了日", "2024-03-01", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1815_240201", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-02-01", "2024-03-01"], [["楽天モバイル", "施策", "楽天モバイル地域版Xアカウントフォロー&リポストキャンペーン", "掲載終了日", "2024-02-29", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2200", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-02-20", "2024-02-29"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-02-23", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2204", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-02-17", "2024-02-23"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-02-10", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2181", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-02-02", "2024-02-10"], [["楽天モバイル", "施策", "【年末年始限定キャンペーン】楽天モバイルキャリア決済初利用でお支払い金額の8%分を楽天ポイント還元!", "掲載終了日", "2024-01-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2087", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2023-12-01", "2024-01-31"], [["楽天モバイル", "施策", "抽選で茨城ロボッツグッズが当たる!キャンペーン", "掲載終了日", "2024-01-31", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2150", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2023-12-11", "2024-01-31"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-01-28", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2180", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-01-22", "2024-01-28"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】楽天モバイル初めてのお申し込みでポイントプレゼント", "掲載終了日", "2024-02-01", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1815_240105", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-01-05", "2024-02-01"], [["楽天モバイル", "施策", "楽天市場のお買い物マラソン連動企画 Rakuten最強プランのお申し込みで楽天市場でのお買い物ポイント+9倍キャンペーン", "掲載終了日", "2024-01-16", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2137", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-01-07", "2024-01-16"], [["楽天モバイル", "施策", "楽天市場の初売り福袋特集連動企画 Rakuten最強プランのお申し込み&期間中に楽天市場で1,000円(税込)以上お買い物で3,000ポイントプレゼントキャンペーン", "掲載終了日", "2024-01-15", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2141", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-01-01", "2024-01-15"], [["楽天モバイル", "施策", "過去楽天モバイル契約者様限定!楽天モバイルにお申し込みで1カ月3GB分実質無料キャンペーン", "掲載終了日", "2024-01-11", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2129", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2023-12-01", "2024-01-11"], [["楽天モバイル", "施策", "【楽天カード会員様限定】楽天モバイル初めてお申し込みで20,000ポイントプレゼント", "掲載終了日", "2024-01-09", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2155", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2023-12-13", "2024-01-09"], [["楽天モバイル", "施策", "楽天ペイメントサービスご利用者様へ【毎月開催】​楽天モバイル初めてのお申し込みでポイントプレゼント", "掲載終了日", "2024-01-05", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1815_231201", "8:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2023-12-01", "2024-01-05"], [["楽天モバイル", "施策", "Rakuten GirlsAward 2025 SPRING/SUMMER最速先行チケット当選確率UP", "掲載終了日", "2024-10-23", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2498", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-10-19", "2024-10-23"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】楽天市場利用に使える合計10,000円OFFクーポンプレゼント", "掲載終了日", "2024-08-01", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2407", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-07-16", "2024-08-01"], [["楽天モバイル", "施策", "エントリー&条件達成で抽選10名様に楽天イーグルスグッズをプレゼント!", "掲載終了日", "2024-07-29", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2358", "16:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-06-01", "2024-07-29"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】楽天イーグルスの観戦チケットを抽選で2,100組4,200名様にプレゼントキャンペーン", "掲載終了日", "2024-06-26", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2328", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-06-12", "2024-06-26"], [["楽天モバイル", "施策", "INAC神戸レオネッサ応援キャンペーン", "掲載終了日", "2024-04-16", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2253", "9:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-03-16", "2024-04-16"], [["楽天モバイル", "施策", "【4月24日開催】楽天モバイル最強DAY特別ご招待", "掲載終了日", "2024-04-01", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2267", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-03-22", "2024-04-01"], [["楽天モバイル", "施策", "お買いものパンダグッズがその場で当たる!スピードくじ", "掲載終了日", "2024-03-03", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2172", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-01-15", "2024-03-03"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】3GBまたは20GB超過のデータ利用でNBA豪華景品が当たる!", "掲載終了日", "2024-02-29", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-2138", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2024-01-22", "2024-02-29"], [["楽天モバイル", "施策", "先着500名限定!Apple Watch用お買いものパンダバンド プレゼントキャンペーン", "掲載終了日", "2024-02-21", "https://network.mobile.rakuten.co.jp/campaign/close/2024/#accordion-1976", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2024/"], "2023-10-20", "2024-02-21"], [["楽天モバイル", "施策", "Rakutenオリジナル製品3カ月プラン実質無料キャンペーン", "掲載終了日", "2025-04-30", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2763", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-04-01", "2025-04-30"], [["楽天モバイル", "施策", "Rakuten最強プラン+Androidスマホご購入でポイント大還元キャンペーン", "掲載終了日", "2025-04-25", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2701", "08:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-03-05", "2025-04-25"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】対象店舗でのお会計で楽天ポイント20倍キャンペーン(常時開催)", "掲載終了日", "2025-12-31", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2996", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-10-01", "2025-12-31"], [["楽天モバイル", "施策", "【楽天カード会員様対象】楽天モバイル初めてお申し込みで20,000ポイント", "掲載終了日", "2025-12-15", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-3035", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-11-21", "2025-12-15"], [["楽天モバイル", "施策", "【楽天イーグルス感謝祭】楽天モバイル3GB超過で楽天ポイントが当たる!", "掲載終了日", "2025-11-21", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2984", "09:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-11-14", "2025-11-21"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】対象店舗でのお会計で楽天ポイント20倍キャンペーン(常時開催)", "掲載終了日", "2025-09-30", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2837", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-06-01", "2025-09-30"], [["楽天モバイル", "施策", "【楽天カード会員様対象】楽天モバイル初めてお申し込みで20,000ポイント", "掲載終了日", "2025-09-29", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2942", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-09-19", "2025-09-29"], [["楽天モバイル", "施策", "楽天モバイル初めてお申し込みで最大20,000ポイント進呈", "掲載終了日", "2025-09-01", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2859", "08:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-08-01", "2025-09-01"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】楽天市場でご利用できる合計10,000円OFFクーポンプレゼント", "掲載終了日", "2025-09-01", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2860", "08:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-08-01", "2025-09-01"], [["楽天モバイル", "施策", "【Rakuten AI Optimism 開催記念】楽天モバイルはじめてお申し込みで最大13,000ポイントプレゼント!", "掲載終了日", "2025-08-29", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2885", "09:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-07-30", "2025-08-29"], [["楽天モバイル", "施策", "来店予約&店頭でお見積もり&アンケートに回答で1,000ポイント", "掲載終了日", "2025-07-31", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2896", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-07-07", "2025-07-31"], [["楽天モバイル", "施策", "【楽天カード会員様対象】楽天モバイル初めてお申し込みで20,000ポイント", "掲載終了日", "2025-07-07", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2805", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-06-20", "2025-07-07"], [["楽天モバイル", "施策", "ハズレなし!来店予約&店頭でお見積もり&アンケートに回答で最大2,000ポイント", "掲載終了日", "2025-07-06", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2894", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-06-20", "2025-07-06"], [["楽天モバイル", "施策", "平日限定!来店予約&店頭でお見積もり&アンケートに回答で500ポイント", "掲載終了日", "2025-06-19", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2811", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-05-12", "2025-06-19"], [["楽天モバイル", "施策", "【みずほ楽天カード会員様対象】楽天モバイル初めてお申し込みで3,000ポイント", "掲載終了日", "2025-06-02", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2636", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-02-03", "2025-06-02"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】対象店舗でのお買い物で楽天ポイント10倍キャンペーン", "掲載終了日", "2025-05-31", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2716", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-02-26", "2025-05-31"], [["楽天モバイル", "施策", "新生活応援キャンペーン", "掲載終了日", "2025-05-31", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2677", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-02-14", "2025-05-31"], [["楽天モバイル", "施策", "学生応援キャンペーン", "掲載終了日", "2025-05-31", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2676", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-02-14", "2025-05-31"], [["楽天モバイル", "施策", "プラン変更(移行)限定!Rakuten最強プラン・スーパーホーダイ(楽天回線)・組み合わせプラン(楽天回線)の申し込みで【最大10,000ポイント】プレゼント", "掲載終了日", "2025-05-31", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2679", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-02-21", "2025-05-31"], [["楽天モバイル", "施策", "【A SPECIAL LIMITED OFFER】Rakuten最強プランはじめてお申し込みで14,000ポイントキャンペーン", "掲載終了日", "2025-05-30", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2750", "09:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-05-14", "2025-05-30"], [["楽天モバイル", "施策", "【GW特別企画】ハズレなし!来店予約&店頭でお見積もり&アンケートに回答で最大2,000ポイント", "掲載終了日", "2025-05-11", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2809", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-04-25", "2025-05-11"], [["楽天モバイル", "施策", "【楽天モバイルご契約で】Rakuten GirlsAward 2025 AUTUMN/WINTER 最速先行チケット当選確率UP!最大6倍のチャンス!", "掲載終了日", "2025-05-07", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2789", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-05-03", "2025-05-07"], [["楽天モバイル", "施策", "iPhone購入&対象のiPhone下取りで、5,000ポイント還元キャンペーン", "掲載終了日", "2025-04-30", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2440", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2024-09-13", "2025-04-30"], [["楽天モバイル", "施策", "【限定オファー】買い替え超トクプログラムで対象iPhoneへの機種変更でポイント還元キャンペーン", "掲載終了日", "2025-04-30", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2720", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-03-24", "2025-04-30"], [["楽天モバイル", "施策", "平日限定!来店予約&店頭でお見積もり&アンケートに回答で500ポイント", "掲載終了日", "2025-04-24", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2394", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2024-06-17", "2025-04-24"], [["楽天モバイル", "施策", "【楽天カード会員様対象】楽天モバイル初めてお申し込みで20,000ポイント", "掲載終了日", "2025-04-14", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2675", "10:00", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-03-21", "2025-04-14"], [["楽天モバイル", "施策", "楽天モバイル月額料金へのポイント利用で、ポイント利用分に対してポイント還元率が3カ月間最大10倍", "掲載終了日", "2025-03-31", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2685", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-03-01", "2025-03-31"], [["楽天モバイル", "施策", "楽天モバイル初めてお申し込みで最大10,000ポイント進呈", "掲載終了日", "2025-03-03", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2608", "09:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-02-03", "2025-03-03"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】楽天市場でご利用できる合計10,000円OFFクーポンプレゼント", "掲載終了日", "2025-03-03", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2609", "09:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-02-03", "2025-03-03"], [["楽天モバイル", "施策", "【年末年始限定】トク得!エンタメセレクション(Hulu)ポイント増量キャンペーン", "掲載終了日", "2025-01-31", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2590", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2024-12-18", "2025-01-31"], [["楽天モバイル", "施策", "楽天モバイル×Pococha 条件達成者の中から抽選で1,800名様に3,168ポイント(Rakuten最強プラン1カ月データ無制限相当)プレゼントキャンペーン", "掲載終了日", "2025-01-31", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2618", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2024-12-26", "2025-01-31"], [["楽天モバイル", "施策", "【ショップ限定】対象製品購入でポイント還元キャンペーン", "掲載終了日", "2025-01-14", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2530", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2024-11-15", "2025-01-14"], [["楽天モバイル", "施策", "【楽天モバイル×楽天証券】条件達成で15,000ポイントプレゼント", "掲載終了日", "2025-01-14", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2600", "09:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2024-12-17", "2025-01-14"], [["楽天モバイル", "施策", "【A SPECIAL LIMITED OFFER】Rakuten最強プランはじめてお申し込みで14,000ポイントキャンペーン", "掲載終了日", "2025-01-13", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2509", "09:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2024-12-23", "2025-01-13"], [["楽天モバイル", "施策", "楽天モバイルお申し込みでヴィッセル神戸の推し選手を応援!キャンペーン", "掲載終了日", "2025-12-24", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2772", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-04-06", "2025-12-24"], [["楽天モバイル", "施策", "クリぼっち満喫キャンペーン", "掲載終了日", "2025-12-02", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-3037", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-11-18", "2025-12-02"], [["楽天モバイル", "施策", "楽天モバイルお申し込みで楽天イーグルスの推し選手を応援!キャンペーン", "掲載終了日", "2025-11-04", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2810", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-05-15", "2025-11-04"], [["楽天モバイル", "施策", "【楽天モバイルご利用で】Rakuten GirlsAward 2026 SPRING/SUMMER 最速先行チケット販売 当選確率最大6倍UP!", "掲載終了日", "2025-10-22", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2990", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-10-18", "2025-10-22"], [["楽天モバイル", "施策", "楽天モバイルピンクの魔法をかけよう!親子でおそろい♡ハロウィンキャンペーン", "掲載終了日", "2025-10-08", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2958", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-09-25", "2025-10-08"], [["楽天モバイル", "施策", "楽天モバイル WOWOW加入で初月1,000円引き&最大1,500ポイント還元キャンペーン", "掲載終了日", "2025-09-30", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2944", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-08-01", "2025-09-30"], [["楽天モバイル", "施策", "TikTok Lite初めてダウンロード&登録で1,200円相当分のポイントプレゼント", "掲載終了日", "2025-09-30", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2880", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-07-16", "2025-09-30"], [["楽天モバイル", "施策", "Rakuten最強U-NEXT 先行キャンペーン", "掲載終了日", "2025-09-30", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2886", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-06-23", "2025-09-30"], [["楽天モバイル", "施策", "楽天モバイルショップの来店予約でサーティワン レギュラーシングルデジタルギフトプレゼント", "掲載終了日", "2025-08-31", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2928", "閉店", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-08-01", "2025-08-31"], [["楽天モバイル", "施策", "リワード広告キャンペーン", "掲載終了日", "2025-07-31", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-1755", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2023-03-30", "2025-07-31"], [["楽天モバイル", "施策", "900万回線突破記念キャンペーン", "掲載終了日", "2025-07-18", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2931", "09:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-07-11", "2025-07-18"], [["楽天モバイル", "施策", "#星に願いを", "掲載終了日", "2025-07-08", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2864", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-07-03", "2025-07-08"], [["楽天モバイル", "施策", "【楽天モバイルご契約で】ヴィッセル神戸30周年記念チャリティーマッチの観戦チケットが抽選で当たる!", "掲載終了日", "2025-07-08", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2881", "09:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-06-25", "2025-07-08"], [["楽天モバイル", "施策", "ヴィッセル神戸30周年記念チャリティーマッチ Xフォロー&引用ポストキャンペーン", "掲載終了日", "2025-07-07", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2895", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-07-04", "2025-07-07"], [["楽天モバイル", "施策", "【本案内を受け取った方限定】トク得!エンタメセレクション(DAZN) 80%ポイント増量キャンペーン", "掲載終了日", "2025-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2838", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-05-28", "2025-06-30"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】ChargeSPOT Pass初回最大2か月無料キャンペーン", "掲載終了日", "2025-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2717", "23:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-05-01", "2025-06-30"], [["楽天モバイル", "施策", "#日本の梅雨は長すぎる", "掲載終了日", "2025-06-30", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2843", "13:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-06-23", "2025-06-30"], [["楽天モバイル", "施策", "【楽天モバイルご契約者様限定】楽天イーグルスの観戦チケットを先着で3,500組7,000名様にプレゼントキャンペーン", "掲載終了日", "2025-04-14", "https://network.mobile.rakuten.co.jp/campaign/close/2025/#accordion-2689", "09:59", "https://network.mobile.rakuten.co.jp/campaign/close/2025/"], "2025-04-01", "2025-04-14"], [["SoftBank", "施策", "年末大感謝 モバイルセール", "受付終了", "2026-12-25", "https://www.softbank.jp/mobile/campaigns/list/nenmatsu-mobile-sale/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2026-12-14", "2026-12-25"], [["SoftBank", "施策", "ソフトバンクホークス 日本一キャンペーン", "受付終了", "2026-11-10", "https://www.softbank.jp/mobile/special/hawks-nipponchampions2026/?utm_source=owned&utm_medium=social&utm_campaign=_mobile_hsp_hawkschampion2026_20260928_069", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2026-10-28", "2026-11-10"], [["SoftBank", "施策", "ソフトバンクホークス 優勝キャンペーン", "受付終了", "2026-09-30", "https://www.softbank.jp/mobile/special/hawks-championship2026/?utm_source=owned&utm_medium=social&utm_campaign=_mobile_hsp_hawkschampion2026_20260902_069", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2026-09-17", "2026-09-30"], [["SoftBank", "施策", "【LINE友だち限定!】「PayPayポイント 最大10万円相当」がその場で当たる!", "受付終了", "2026-11-20", "https://www.softbank.jp/mobile/special/dream-chance/dc-20260827/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2026-08-27", "2026-11-20"], [["SoftBank", "施策", "PayPayポイント最大10,000円相当プレゼントキャンペーン", "受付終了", "2026-09-25", "https://www.softbank.jp/mobile/campaigns/list/lineid-mysoftbank-09/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2026-08-27", "2026-09-25"], [["SoftBank", "施策", "夏トク モバイルフェア", "受付終了", "2026-08-28", "https://www.softbank.jp/mobile/campaigns/list/natsutoku-mobilefair/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2026-08-10", "2026-08-28"], [["SoftBank", "施策", "ソフトバンクオンラインショップ事務手数料無料キャンペーン", "受付終了", "2026-08-31", "https://www.softbank.jp/mobile/campaigns/list/online-shop-tesuryo-zero/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2026-08-03", "2026-08-31"], [["SoftBank", "施策", "夏がおトク!キャリア決済でPayPayポイントプレゼント!", "受付終了", "2026-09-08", "https://www.softbank.jp/mobile/campaigns/list/payment-34/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2026-07-30", "2026-09-08"], [["SoftBank", "施策", "【ドリームチャンス】「PayPayポイント 最大10万円相当※1」がその場で当たる!", "受付終了", "2026-07-31", "https://www.softbank.jp/mobile/special/dream-chance/dc-20260424/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2026-04-24", "2026-07-31"], [["SoftBank", "施策", "スプリングセール", "受付終了", "2026-03-27", "https://www.softbank.jp/mobile/campaigns/list/spring-sale/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2026-03-02", "2026-03-27"], [["SoftBank", "施策", "ソフトバンクユーザーにLINEスタンププレゼントキャンペーン!条件クリアで必ずもらえる!", "受付終了", "2026-03-31", "https://www.softbank.jp/mobile/campaigns/list/lineid-mysoftbank-03/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2026-02-25", "2026-03-31"], [["SoftBank", "施策", "LINE MUSIC for SoftBank加入で「超特急」コラボステッカープレゼント!", "受付終了", "2026-01-31", "https://www.softbank.jp/mobile/campaigns/list/line-music-03/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2025-12-01", "2026-01-31"], [["SoftBank", "施策", "冬がおトク!キャリア決済で最大10,000円相当のPayPayポイントプレゼント!", "受付終了", "2026-01-13", "https://www.softbank.jp/mobile/campaigns/list/payment-32/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2025-11-27", "2026-01-13"], [["SoftBank", "施策", "ブラックフライデータイムセール", "受付終了", "2025-12-02", "https://www.softbank.jp/mobile/campaigns/list/blackfriday-timesale/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2025-11-25", "2025-12-02"], [["SoftBank", "施策", "【ドリームチャンス】「PayPayポイント 最大10万円相当*」がその場で当たる!", "受付終了", "2026-03-31", "https://www.softbank.jp/mobile/special/dream-chance/dc-20251125/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2025-11-25", "2026-03-31"], [["SoftBank", "施策", "福岡ソフトバンクホークス 日本一キャンペーン実施中!", "受付終了", "2025-11-12", "https://www.softbank.jp/mobile/special/hawks-nipponchampions2025/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2025-10-30", "2025-11-12"], [["SoftBank", "施策", "ソフトバンクホークス 優勝キャンペーン実施中!", "受付終了", "2025-10-17", "https://www.softbank.jp/mobile/special/hawks-championship2025/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2025-09-27", "2025-10-17"], [["SoftBank", "施策", "セブン-イレブンキャンペーン", "受付終了", "2026-05-31", "https://www.softbank.jp/mobile/point/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2025-09-01", "2026-05-31"], [["SoftBank", "施策", "【ドリームチャンス】「PayPayポイント 最大10万円相当※1」がその場で当たる!", "受付終了", "2025-11-05", "https://www.softbank.jp/mobile/special/dream-chance/dc-20250805/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2025-08-05", "2025-11-05"], [["SoftBank", "施策", "【ドリームチャンス】「PayPayポイント 最大10万円相当※1」がその場で当たる!", "受付終了", "2025-07-24", "https://www.softbank.jp/mobile/special/dream-chance/dc-20250424/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2025-04-24", "2025-07-24"], [["SoftBank", "施策", "PayPayで1年間ずっとおこづかい増量キャンペーン!", "受付終了", "2026-03-31", "https://www.softbank.jp/mobile/point/okozukai/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2024-12-19", "2026-03-31"], [["SoftBank", "施策", "メリハリStep Up大容量お試しキャンペーン", "受付終了", "2026-06-01", "https://www.softbank.jp/mobile/special/merihari-step-up-01/", "", "https://www.softbank.jp/scsystem/api/CreateJson/?category=mobile&sub_category=campaigns&campaign_closed_flag=true&language=ja-JP"], "2021-06-16", "2026-06-01"], [["LINEMO", "施策", "最大14,000円相当のPayPayポイントがもらえる「秋のPayPayポイント還元祭」を開始", "発表日", "2022-09-14", "https://www.linemo.jp/campaign/paypay_rfestival_202209/index.html", "詳細ページから抽出したキャンペーン期間候補 2022-09-14 ～ 2022-10-03。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2022.json"], "2022-09-14", "2022-10-03"], [["LINEMO", "施策", "PayPayポイント最大11,000円相当がもらえる「LINEスタンプ プレミアム for LINEMOリリース記念キャンペーン」を開始", "発表日", "2022-08-09", "https://www.linemo.jp/campaign/linestamp_202208/", "詳細ページから抽出したキャンペーン期間候補 2022-08-09 ～ 2022-08-28。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2022.json"], "2022-08-09", "2022-08-28"], [["LINEMO", "施策", "PayPayポイント990円相当を最大6カ月間もらえる「ミニプラン基本料半年間実質無料キャンペーン」を開始", "発表日", "2022-05-20", "https://www.linemo.jp/campaign/miniplanfree_202205/", "詳細ページから抽出したキャンペーン期間候補 2022-05-20 ～ 2023-08-16。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2022.json"], "2022-05-20", "2023-08-16"], [["LINEMO", "施策", "最大12,000円相当のPayPayボーナスがもらえる「PayPayボーナス還元祭」を開始", "発表日", "2022-02-18", "https://www.linemo.jp/campaign/paypay_rfestival/", "詳細ページから抽出したキャンペーン期間候補 2022-02-18 ～ 2022-04-04。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2022.json"], "2022-02-18", "2022-04-04"], [["LINEMO", "施策", "11月30日まで!合計最大2万円相当もらえる「LINEMOブラックフライデー」を本日より開始しました!", "発表日", "2023-11-15", "https://www.linemo.jp/info/press/2023/23111501.html", "詳細ページから抽出したキャンペーン期間候補 2023-11-15 ～ 2023-11-30。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2023.json"], "2023-11-15", "2023-11-30"], [["LINEMO", "施策", "本日からギガ増量!「3カ月間データ増量キャンペーン」開始!", "発表日", "2023-11-01", "https://www.linemo.jp/campaign/datazoryo_202311/", "詳細ページから抽出したキャンペーン期間候補 2023-11-01 ～ 2023-11-14。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2023.json"], "2023-11-01", "2023-11-14"], [["LINEMO", "施策", "10月2日までの期間限定!スマホプラン史上最大の特典総額「LINEMO秋の大感謝祭」を本日より開始しました!", "発表日", "2023-09-15", "https://www.linemo.jp/info/press/2023/23091501.html", "詳細ページから抽出したキャンペーン期間候補 2023-09-15 ～ 2023-10-02。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2023.json"], "2023-09-15", "2023-10-02"], [["LINEMO", "施策", "ギガ増量!本日から「3カ月間データ増量キャンペーン」開始!", "発表日", "2023-09-11", "https://www.linemo.jp/campaign/datazoryo_202309/", "詳細ページから抽出したキャンペーン期間候補 2023-09-11 ～ 2023-09-30。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2023.json"], "2023-09-11", "2023-09-30"], [["LINEMO", "施策", "「LINE バブル2×LINEMOキャンペーン」を本日より開始します。", "発表日", "2024-08-28", "https://www.linemo.jp/info/press/2024/24082801.html", "詳細ページから抽出した申込期間候補 2024-08-28 ～ 2024-09-30。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-08-28", "2024-09-30"], [["LINEMO", "施策", "「LINEMOベストプラン発表記念キャンペーン」を本日より開始します。", "発表日", "2024-06-14", "https://www.linemo.jp/campaign/best_2406/", "詳細ページから抽出した申込期間候補 2024-06-14 ～ 2024-07-29。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-06-14", "2024-07-29"], [["LINEMO", "施策", "「初夏のPayPayポイントプレゼントキャンペーン」を本日より開始します。", "発表日", "2024-05-16", "https://www.linemo.jp/info/press/2024/24051601.html", "詳細ページから抽出したキャンペーン期間候補 2024-05-16 ～ 2024-05-31。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-05-16", "2024-05-31"], [["LINEMO", "施策", "2月29日までの期間限定!おトクな「LINEMOフィーバータイム」キャンペーンを開始します。", "発表日", "2024-02-14", "https://www.linemo.jp/info/press/2024/24021401.html", "詳細ページから抽出したキャンペーン期間候補 2024-02-14 ～ 2024-02-29。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-02-14", "2024-02-29"], [["LINEMO", "施策", "(LINEMO週穫祭10月第3弾)「LINEMOベストプランV」がおトクに使えるキャンペーンを開始!10月26日(日)まで!", "発表日", "2025-10-20", "https://www.linemo.jp/info/press/2025/25102001.html", "詳細ページから抽出した申込期間候補 2025-10-20 ～ 2025-10-26。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-10-20", "2025-10-26"], [["LINEMO", "施策", "(LINEMO週穫祭8月第4弾)8月最後はPayPay増額キャンペーン!8月31日(日)まで!", "発表日", "2025-08-25", "https://www.linemo.jp/info/press/2025/25082501.html", "詳細ページから抽出した申込期間候補 2025-08-25 ～ 2025-08-31。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-08-25", "2025-08-31"], [["LINEMO", "施策", "(LINEMO週穫祭8月第3弾)「LINEMOベストプランV」がおトクに使えるキャンペーンを開始!8月24日(日)まで!", "発表日", "2025-08-18", "https://www.linemo.jp/info/press/2025/25081801.html", "詳細ページから抽出した申込期間候補 2025-08-18 ～ 2025-08-24。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-08-18", "2025-08-24"], [["LINEMO", "施策", "(LINEMO週穫祭8月第2弾)「LINEMOベストプラン」がおトクに使えるキャンペーンを開始!8月17日(日)まで!", "発表日", "2025-08-11", "https://www.linemo.jp/info/press/2025/25081101.html", "詳細ページから抽出した申込期間候補 2025-08-11 ～ 2025-08-17。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-08-11", "2025-08-17"], [["LINEMO", "施策", "(週穫祭7月第4弾)8月3日(日)まで!のりかえ対象!PayPay 増額キャンペーンを開始します。", "発表日", "2025-07-21", "https://www.linemo.jp/info/press/2025/25072101.html", "詳細ページから抽出した申込期間候補 2025-07-21 ～ 2025-08-03。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-07-21", "2025-08-03"], [["LINEMO", "施策", "(LINEMO週穫祭7月第3弾)「LINEMOベストプラン」がおトクに使えるキャンペーンを開始!7月20日(日)まで!", "発表日", "2025-07-14", "https://www.linemo.jp/info/press/2025/25071401.html", "詳細ページから抽出した申込期間候補 2025-07-14 ～ 2025-07-20。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-07-14", "2025-07-20"], [["LINEMO", "施策", "(LINEMO週穫祭7月第2弾)「LINEMOベストプランV」がおトクに使えるキャンペーンを開始!7月13日(日)まで!", "発表日", "2025-07-07", "https://www.linemo.jp/info/press/2025/25070701.html", "詳細ページから抽出した申込期間候補 2025-07-07 ～ 2025-07-13。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-07-07", "2025-07-13"], [["LINEMO", "施策", "(週穫祭6月第4弾)6月30日(月)まで!のりかえ対象!PayPay 増額キャンペーンを開始します。", "発表日", "2025-06-23", "https://www.linemo.jp/info/press/2025/25062301.html", "詳細ページから抽出した申込期間候補 2025-06-23 ～ 2025-06-30。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-06-23", "2025-06-30"], [["LINEMO", "施策", "(LINEMO週穫祭6月第3弾)「LINEMOベストプラン」がおトクに使えるキャンペーンを開始!6月22日(日)まで!", "発表日", "2025-06-16", "https://www.linemo.jp/info/press/2025/25061601.html", "詳細ページから抽出した申込期間候補 2025-06-16 ～ 2025-06-22。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-06-16", "2025-06-22"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭)LINEMO紹介キャンペーンの被紹介者特典がPayPayポイントに加えて契約事務手数料が0円に!9月18日(金)まで!", "発表日", "2026-09-07", "https://www.linemo.jp/info/press/2026/26090701.html", "詳細ページから抽出した申込期間候補 2026-09-07 ～ 2026-09-18。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-09-07", "2026-09-18"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭)LINEMO紹介キャンペーンの被紹介者特典がPayPayポイントに加えて契約事務手数料が0円に!8月23日(日)まで!", "発表日", "2026-08-10", "https://www.linemo.jp/info/press/2026/26081002.html", "詳細ページから抽出した申込期間候補 2026-08-10 ～ 2026-08-23。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-08-10", "2026-08-23"]].map(([key,s,e])=>[JSON.stringify(key),[s,e]]));
 for(const r of index12){
   const span=dates19.get(JSON.stringify(r));
   if(span){r[3]="掲載期間";r[4]=span[1];r[6]=span[0];}
 }
}

{
 const edits20=[{"c": "SoftBank", "n": "ペイトク無制限", "refs": [14, 53, 61, "https://www.softbank.jp/mobile/price_plan/data/paytoku/"], "note": "PayPayポイントは料金から控除しません。 公式の新規受付終了ページで示すプラン期間の初日。事前予約は含みません。", "open": "2023-10-03"}, {"c": "楽天モバイル", "n": "Rakuten最強プラン", "refs": [3, 84, 84.1, 59, "https://corp.mobile.rakuten.co.jp/news/press/2023/0512_01/?l-id=corp_top_press_20230512_01"], "note": "国内利用。公平なサービス提供のための速度制御あり。旧UN-LIMIT VIIから自動移行。 公式の新規申込案内に基づく。自動移行と新規契約を区別。", "open": "2023-06-01"}, {"c": "UQ mobile", "n": "コミコミプランバリュー", "guides17": [["基本料に含まれる10分通話からの変更額。", "https://www.uqwimax.jp/mobile/plan/option/calling-option-5g/"], ["無料期間を除く通常月額。ミニミニ・くりこしS＋5Gは＋2GB、ほかの対象プランは＋5GB。", "https://www.uqwimax.jp/mobile/plan/option/zouryo/"], ["別申込。コミコミ系3プラン、通話放題・通話放題ライト・通話パック60加入時は無料。最大3カ月無料等の特典は別途確認。", "https://www.uqwimax.jp/mobile/plan/option/denwa-kihon-v/"]], "extras17": [["増量オプションⅡ", 550], ["電話きほんパック（V）", 440]]}, {"c": "LINEMO", "n": "LINEMOベストプラン", "refs": [13, 2, "https://www.linemo.jp/campaign/invitation_202407/notice_202407/"], "guides17": [["転送時の発信料は別途確認。", "https://www.linemo.jp/service/pdf/answering_pack.pdf"], ["留守電パックは2022年10月4日提供開始。新規同時申込、加入後はMy Menuから。", "https://www.linemo.jp/info/press/2022/22092901.html"]], "open": "2024-07-30", "note": "新規申込受付開始の告知を確認。"}, {"c": "SoftBank", "n": "ペイトク30", "refs": [14, 53, 61, "https://www.softbank.jp/mobile/price_plan/data/paytoku/"], "open": "2023-10-03", "note": "公式の新規受付終了ページで示すプラン期間の初日。事前予約は含みません。"}, {"c": "SoftBank", "n": "ペイトク50", "refs": [14, 53, 61, "https://www.softbank.jp/mobile/price_plan/data/paytoku/"], "open": "2023-10-03", "note": "公式の新規受付終了ページで示すプラン期間の初日。事前予約は含みません。"}, {"c": "UQ mobile", "n": "トクトクプラン2", "guides17": [["パックは国内通話の月間合計最大60分相当。ライトは1回10分。", "https://www.uqwimax.jp/mobile/plan/option/calling-option-5g/"], ["無料期間を除く通常月額。ミニミニ・くりこしS＋5Gは＋2GB、ほかの対象プランは＋5GB。", "https://www.uqwimax.jp/mobile/plan/option/zouryo/"], ["別申込。コミコミ系3プラン、通話放題・通話放題ライト・通話パック60加入時は無料。最大3カ月無料等の特典は別途確認。", "https://www.uqwimax.jp/mobile/plan/option/denwa-kihon-v/"]], "extras17": [["増量オプションⅡ", 550], ["電話きほんパック（V）", 440]]}, {"c": "UQ mobile", "n": "コミコミプラン", "guides17": [["基本料に含まれる10分通話からの変更額。", "https://www.uqwimax.jp/mobile/plan/option/calling-option-5g/"], ["無料期間を除く通常月額。ミニミニ・くりこしS＋5Gは＋2GB、ほかの対象プランは＋5GB。", "https://www.uqwimax.jp/mobile/plan/option/zouryo/"], ["別申込。コミコミ系3プラン、通話放題・通話放題ライト・通話パック60加入時は無料。最大3カ月無料等の特典は別途確認。", "https://www.uqwimax.jp/mobile/plan/option/denwa-kihon-v/"]], "extras17": [["増量オプションⅡ", 550], ["電話きほんパック（V）", 440]]}, {"c": "UQ mobile", "n": "コミコミプラン＋", "guides17": [["基本料に含まれる10分通話からの変更額。", "https://www.uqwimax.jp/mobile/plan/option/calling-option-5g/"], ["無料期間を除く通常月額。ミニミニ・くりこしS＋5Gは＋2GB、ほかの対象プランは＋5GB。", "https://www.uqwimax.jp/mobile/plan/option/zouryo/"], ["別申込。コミコミ系3プラン、通話放題・通話放題ライト・通話パック60加入時は無料。最大3カ月無料等の特典は別途確認。", "https://www.uqwimax.jp/mobile/plan/option/denwa-kihon-v/"]], "extras17": [["増量オプションⅡ", 550], ["電話きほんパック（V）", 440]]}, {"c": "UQ mobile", "n": "ミニミニプラン", "guides17": [["パックは国内通話の月間合計最大60分相当。ライトは1回10分。", "https://www.uqwimax.jp/mobile/plan/option/calling-option-5g/"], ["無料期間を除く通常月額。ミニミニ・くりこしS＋5Gは＋2GB、ほかの対象プランは＋5GB。", "https://www.uqwimax.jp/mobile/plan/option/zouryo/"], ["別申込。コミコミ系3プラン、通話放題・通話放題ライト・通話パック60加入時は無料。最大3カ月無料等の特典は別途確認。", "https://www.uqwimax.jp/mobile/plan/option/denwa-kihon-v/"]], "extras17": [["増量オプションⅡ", 550], ["電話きほんパック（V）", 440]]}, {"c": "UQ mobile", "n": "トクトクプラン", "guides17": [["パックは国内通話の月間合計最大60分相当。ライトは1回10分。", "https://www.uqwimax.jp/mobile/plan/option/calling-option-5g/"], ["無料期間を除く通常月額。ミニミニ・くりこしS＋5Gは＋2GB、ほかの対象プランは＋5GB。", "https://www.uqwimax.jp/mobile/plan/option/zouryo/"], ["別申込。コミコミ系3プラン、通話放題・通話放題ライト・通話パック60加入時は無料。最大3カ月無料等の特典は別途確認。", "https://www.uqwimax.jp/mobile/plan/option/denwa-kihon-v/"]], "extras17": [["増量オプションⅡ", 550], ["電話きほんパック（V）", 440]]}, {"c": "LINEMO", "n": "LINEMOベストプランV", "refs": [13, 2, 13.1, 58, "https://www.linemo.jp/campaign/invitation_202407/notice_202407/"], "note": "2024年11月～2025年1月は20GB超で990円割引施策あり。MNP・新規等の初月は例外。試算は通常料金。 新規申込受付開始の告知を確認。", "guides17": [["転送時の発信料は別途確認。", "https://www.linemo.jp/service/pdf/answering_pack.pdf"], ["留守電パックは2022年10月4日提供開始。新規同時申込、加入後はMy Menuから。", "https://www.linemo.jp/info/press/2022/22092901.html"]], "open": "2024-07-30"}, {"c": "LINEMO", "n": "ミニプラン", "guides17": [["転送時の発信料は別途確認。", "https://www.linemo.jp/service/pdf/answering_pack.pdf"], ["留守電パックは2022年10月4日提供開始。新規同時申込、加入後はMy Menuから。", "https://www.linemo.jp/info/press/2022/22092901.html"]]}, {"c": "IIJmio", "n": "ギガプラン 35GB", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "note": "音声SIM。利用開始月は日割り。SIM発行料など別途。 2022年3〜4月に通話定額を申し込んだ対象者は開始月から13か月間月410円引き（試算外）。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。", "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン 45GB", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "note": "音声SIM。利用開始月は日割り。SIM発行料など別途。 2022年3〜4月に通話定額を申し込んだ対象者は開始月から13か月間月410円引き（試算外）。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。", "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン 55GB", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "note": "音声SIM。利用開始月は日割り。SIM発行料など別途。 2022年3〜4月に通話定額を申し込んだ対象者は開始月から13か月間月410円引き（試算外）。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。", "available20": "2024-03-01"}, {"c": "mineo", "n": "マイピタ 3GB", "refs": [20.1, "https://mineo.jp/price/mypita/", "https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_20.html", "https://king.mineo.jp/staff_blogs/1528"], "note": "デュアルタイプ。パケット放題は容量別の申込条件あり。 マイピタのデュアルタイプ。2025年11月の容量改定前は旧容量で表示。 新規・変更受付は旧容量（1・5・10・20GB）で開始。現容量の受付日とは異なります。", "guides17": [["デュアルタイプ向け。標準電話アプリで発信。", "https://mineo.jp/service/voice/kakehoudai/"], ["デュアルタイプ。1Mbpsは月額無料。速度制限条件とオプション変更要否を確認。", "https://mineo.jp/service/data/packet-free/"], ["国内通話440円分まで。かけ放題と併用不可。対象外番号あり。", "https://mineo.jp/service/voice/voicepack/"], ["初回は利用開始月と翌月無料。転送通話料は別。試算は通常月。", "https://mineo.jp/service/voice/smartrusuden/"], ["かけ放題は新規同時2022年3月1日、契約後の追加は3月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/1857"], ["10分通話パックは新規同時2023年2月1日、契約後の追加は2月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/2140"]], "extras17": [["パケット放題 3Mbps", 385], ["スマート留守電", 319]], "open": "2021-02-01"}, {"c": "mineo", "n": "マイピタ 7GB", "refs": [20.1, "https://mineo.jp/price/mypita/", "https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_20.html", "https://king.mineo.jp/staff_blogs/1528"], "note": "デュアルタイプ。パケット放題は容量別の申込条件あり。 マイピタのデュアルタイプ。2025年11月の容量改定前は旧容量で表示。 新規・変更受付は旧容量（1・5・10・20GB）で開始。現容量の受付日とは異なります。", "guides17": [["デュアルタイプ向け。標準電話アプリで発信。", "https://mineo.jp/service/voice/kakehoudai/"], ["デュアルタイプ。1Mbpsは月額無料。速度制限条件とオプション変更要否を確認。", "https://mineo.jp/service/data/packet-free/"], ["国内通話440円分まで。かけ放題と併用不可。対象外番号あり。", "https://mineo.jp/service/voice/voicepack/"], ["初回は利用開始月と翌月無料。転送通話料は別。試算は通常月。", "https://mineo.jp/service/voice/smartrusuden/"], ["かけ放題は新規同時2022年3月1日、契約後の追加は3月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/1857"], ["10分通話パックは新規同時2023年2月1日、契約後の追加は2月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/2140"]], "extras17": [["パケット放題 3Mbps", 385], ["スマート留守電", 319]], "open": "2021-02-01"}, {"c": "mineo", "n": "マイピタ 15GB", "refs": [20.1, "https://mineo.jp/price/mypita/", "https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_20.html", "https://king.mineo.jp/staff_blogs/1528"], "note": "デュアルタイプ。パケット放題は容量別の申込条件あり。 マイピタのデュアルタイプ。2025年11月の容量改定前は旧容量で表示。 新規・変更受付は旧容量（1・5・10・20GB）で開始。現容量の受付日とは異なります。", "guides17": [["デュアルタイプ向け。標準電話アプリで発信。", "https://mineo.jp/service/voice/kakehoudai/"], ["対象容量で月額無料。申込要否・速度制限条件は原典参照。", "https://mineo.jp/service/data/packet-free/"], ["国内通話440円分まで。かけ放題と併用不可。対象外番号あり。", "https://mineo.jp/service/voice/voicepack/"], ["初回は利用開始月と翌月無料。転送通話料は別。試算は通常月。", "https://mineo.jp/service/voice/smartrusuden/"], ["かけ放題は新規同時2022年3月1日、契約後の追加は3月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/1857"], ["10分通話パックは新規同時2023年2月1日、契約後の追加は2月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/2140"]], "extras17": [["パケット放題 3Mbps", 0], ["スマート留守電", 319]], "open": "2021-02-01"}, {"c": "mineo", "n": "マイピタ 30GB", "refs": [20.1, "https://mineo.jp/price/mypita/", "https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_20.html", "https://king.mineo.jp/staff_blogs/1528"], "note": "デュアルタイプ。パケット放題は容量別の申込条件あり。 マイピタのデュアルタイプ。2025年11月の容量改定前は旧容量で表示。 新規・変更受付は旧容量（1・5・10・20GB）で開始。現容量の受付日とは異なります。", "guides17": [["デュアルタイプ向け。標準電話アプリで発信。", "https://mineo.jp/service/voice/kakehoudai/"], ["対象容量で月額無料。申込要否・速度制限条件は原典参照。", "https://mineo.jp/service/data/packet-free/"], ["国内通話440円分まで。かけ放題と併用不可。対象外番号あり。", "https://mineo.jp/service/voice/voicepack/"], ["初回は利用開始月と翌月無料。転送通話料は別。試算は通常月。", "https://mineo.jp/service/voice/smartrusuden/"], ["かけ放題は新規同時2022年3月1日、契約後の追加は3月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/1857"], ["10分通話パックは新規同時2023年2月1日、契約後の追加は2月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/2140"]], "extras17": [["パケット放題 3Mbps", 0], ["スマート留守電", 319]], "open": "2021-02-01"}, {"c": "mineo", "n": "マイピタ 50GB", "refs": [20.1, "https://mineo.jp/price/mypita/", "https://optage.co.jp/press/2025/press_6.html", "https://king.mineo.jp/staff_blogs/2753"], "note": "デュアルタイプ。パケット放題は容量別の申込条件あり。 デュアルタイプで新規申込可能なことを提供初日の公式特典で確認。", "guides17": [["デュアルタイプ向け。標準電話アプリで発信。", "https://mineo.jp/service/voice/kakehoudai/"], ["対象容量で月額無料。申込要否・速度制限条件は原典参照。", "https://mineo.jp/service/data/packet-free/"], ["国内通話440円分まで。かけ放題と併用不可。対象外番号あり。", "https://mineo.jp/service/voice/voicepack/"], ["初回は利用開始月と翌月無料。転送通話料は別。試算は通常月。", "https://mineo.jp/service/voice/smartrusuden/"], ["かけ放題は新規同時2022年3月1日、契約後の追加は3月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/1857"], ["10分通話パックは新規同時2023年2月1日、契約後の追加は2月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/2140"]], "extras17": [["パケット放題 3Mbps", 0], ["スマート留守電", 319]], "available20": "2025-03-13"}, {"c": "HISモバイル", "n": "自由自在2.0 1GB", "refs": [23, 48.1, "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290", "https://web.archive.org/web/20240926140833id_/https://his-mobile.com/domestic/service/jiyujizai290"], "note": "初日は15時から。1GB契約で100MB未満なら280円。20・30GBは6分かけ放題付き。追加1GB 200円。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。", "until": "2026-09-16", "available20": "2024-09-26"}, {"c": "HISモバイル", "n": "自由自在2.0 3GB", "refs": [23, 48.1, "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290", "https://web.archive.org/web/20240926140833id_/https://his-mobile.com/domestic/service/jiyujizai290"], "note": "初日は15時から。1GB契約で100MB未満なら280円。20・30GBは6分かけ放題付き。追加1GB 200円。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。", "until": "2026-09-16", "available20": "2024-09-26"}, {"c": "HISモバイル", "n": "自由自在2.0 7GB", "refs": [23, 48.1, "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290", "https://web.archive.org/web/20240926140833id_/https://his-mobile.com/domestic/service/jiyujizai290"], "note": "初日は15時から。1GB契約で100MB未満なら280円。20・30GBは6分かけ放題付き。追加1GB 200円。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。", "until": "2026-09-16", "available20": "2024-09-26"}, {"c": "HISモバイル", "n": "自由自在2.0 10GB", "refs": [23, 48.1, "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290", "https://web.archive.org/web/20240926140833id_/https://his-mobile.com/domestic/service/jiyujizai290"], "note": "初日は15時から。1GB契約で100MB未満なら280円。20・30GBは6分かけ放題付き。追加1GB 200円。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。", "until": "2026-09-16", "available20": "2024-09-26"}, {"c": "HISモバイル", "n": "自由自在2.0 20GB", "refs": [23, 48.1, "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290", "https://web.archive.org/web/20240926140833id_/https://his-mobile.com/domestic/service/jiyujizai290"], "note": "初日は15時から。1GB契約で100MB未満なら280円。20・30GBは6分かけ放題付き。追加1GB 200円。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。", "until": "2026-09-16", "available20": "2024-09-26"}, {"c": "HISモバイル", "n": "自由自在2.0 30GB", "refs": [23, 48.1, "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290", "https://web.archive.org/web/20240926140833id_/https://his-mobile.com/domestic/service/jiyujizai290"], "note": "初日は15時から。1GB契約で100MB未満なら280円。20・30GBは6分かけ放題付き。追加1GB 200円。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。", "until": "2026-09-16", "available20": "2024-09-26"}, {"c": "NUROモバイル", "n": "バリュープラス VS", "refs": [46, "https://mobile.nuro.jp/plan/valueplus/", "https://prtimes.com/main/html/rd/p/000001294.000000196.html", "https://prtimes.com/i/196/1294/resize/d196-1294-194261-1.jpg", "https://prtimes.jp/a/?c=196&f=d196-1294-pdf-0.pdf&r=1294"], "note": "音声通話付きSIM。 3月の先行予約と区別。新規・MNPの先行予約者向け本申込受付の初日。", "available20": "2021-04-01"}, {"c": "NUROモバイル", "n": "バリュープラス VM", "refs": [46, "https://mobile.nuro.jp/plan/valueplus/", "https://prtimes.com/main/html/rd/p/000001294.000000196.html", "https://prtimes.com/i/196/1294/resize/d196-1294-194261-1.jpg", "https://prtimes.jp/a/?c=196&f=d196-1294-pdf-0.pdf&r=1294"], "note": "音声通話付きSIM。 3月の先行予約と区別。新規・MNPの先行予約者向け本申込受付の初日。", "available20": "2021-04-01"}, {"c": "NUROモバイル", "n": "バリュープラス VL", "start": "2021-04-01", "refs": [46, "https://mobile.nuro.jp/plan/valueplus/", "https://prtimes.com/main/html/rd/p/000001294.000000196.html", "https://prtimes.com/i/196/1294/resize/d196-1294-194261-1.jpg", "https://www.so-net.ne.jp/info/2021/op20211110_0049.html", "https://prtimes.jp/a/?c=196&f=d196-1294-pdf-0.pdf&r=1294", "https://prtimes.jp/a/?c=196&f=d196-1329-6859c84a94874606f2d1eb887f772b3c.pdf&r=1329"], "versions": [["2021-04-01", [[8, 1485]]], ["2021-12-01", [[10, 1485]]]], "note": "音声通話付きSIM。 提供当初は8GBで月1,485円。 2021年12月契約データ容量から増量。適用日は要確認。 3月の先行予約と区別。新規・MNPの先行予約者向け本申込受付の初日。 12月の契約容量から10GB。日付は月単位資料のため月初で表示。", "history14": null, "available20": "2021-04-01"}, {"c": "LIBMO", "n": "なっとくプラン 1GB", "end": "2022-02-02", "refs": [38, "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://cs.tnc.ne.jp/info/?p=3624", "https://cs.tnc.ne.jp/info/?p=3915"], "until": "2022-02-02", "note": "音声SIM。2022年2月3日に1・5GBの新規受付停止を発表。既契約は継続可。", "open": "2021-03-15"}, {"c": "LIBMO", "n": "なっとくプラン 5GB", "end": "2022-02-02", "refs": [38, "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://cs.tnc.ne.jp/info/?p=3624", "https://cs.tnc.ne.jp/info/?p=3915"], "until": "2022-02-02", "note": "音声SIM。2022年2月3日に1・5GBの新規受付停止を発表。既契約は継続可。", "open": "2021-03-15"}, {"c": "LIBMO", "n": "なっとくプラン 20GB", "refs": [38, "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://cs.tnc.ne.jp/info/?p=3624", "https://cs.tnc.ne.jp/info/?p=3915", "https://web.archive.org/web/20220617080252id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20230308033228id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20241113154340id_/https://www.libmo.jp/plan/"], "until": "2026-10-19", "note": "音声SIM。2022年2月3日に1・5GBの新規受付停止を発表。既契約は継続可。", "open": "2021-03-15", "libVoice20": true, "calls17": [["5分かけ放題", 550], ["10分かけ放題", 770], ["かけ放題マックス", 1430]], "guides17": [["2022年2月3日に5分・マックス追加。10分は2022年2月利用分から935円→770円。時間超過は11円/30秒、マックスも連続2時間超で切断。", "https://cs.tnc.ne.jp/info/?p=3915"]]}, {"c": "LIBMO", "n": "なっとくプラン 30GB", "refs": [38, "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://cs.tnc.ne.jp/info/?p=3624", "https://cs.tnc.ne.jp/info/?p=3915", "https://web.archive.org/web/20220617080252id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20230308033228id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20241113154340id_/https://www.libmo.jp/plan/"], "until": "2026-10-19", "note": "音声SIM。2022年2月3日に1・5GBの新規受付停止を発表。既契約は継続可。", "open": "2021-03-15", "libVoice20": true, "calls17": [["5分かけ放題", 550], ["10分かけ放題", 770], ["かけ放題マックス", 1430]], "guides17": [["2022年2月3日に5分・マックス追加。10分は2022年2月利用分から935円→770円。時間超過は11円/30秒、マックスも連続2時間超で切断。", "https://cs.tnc.ne.jp/info/?p=3915"]]}, {"c": "楽天モバイル", "n": "Rakuten UN-LIMIT VII", "refs": [125.1, 3, "https://corp.rakuten.co.jp/news/press/2022/0513_01.html"], "note": "2023年6月に最強プランへ自動移行。移行前の料金。 公式の新規申込案内に基づく。自動移行と新規契約を区別。", "open": "2022-07-01"}, {"c": "LINEMO", "n": "スマホプラン", "guides17": [["転送時の発信料は別途確認。", "https://www.linemo.jp/service/pdf/answering_pack.pdf"], ["留守電パックは2022年10月4日提供開始。新規同時申込、加入後はMy Menuから。", "https://www.linemo.jp/info/press/2022/22092901.html"]]}, {"c": "docomo", "n": "U15はじめてスマホプラン 5GB", "refs": [137.1, 67, 150.1, "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/u15_hajimete_plan.pdf"], "note": "2022/12/1以降の申込分。15歳以下でスマホデビューする利用者が対象。19歳の誕生日の翌月から1GB。 受付終了後の5GB・10GB間の変更およびXi・5G間の契約変更は継続。"}, {"c": "docomo", "n": "U15はじめてスマホプラン 10GB", "refs": [137.1, 67, 150.1, "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/u15_hajimete_plan.pdf"], "note": "2022/12/1以降の申込分。15歳以下でスマホデビューする利用者が対象。19歳の誕生日の翌月から2GB。 受付終了後の5GB・10GB間の変更およびXi・5G間の契約変更は継続。"}, {"c": "楽天モバイル", "n": "Rakuten UN-LIMIT VI（1回線目）", "refs": [148.1, 125.1, "https://corp.mobile.rakuten.co.jp/english/news/press/2021/0309_02/", "https://corp.mobile.rakuten.co.jp/news/press/2021/0309_02/"], "note": "2021年10月の重要事項説明書に基づく。2022年7月からVIIへ移行。 公式の新規申込案内に基づく。自動移行と新規契約を区別。", "open": "2021-04-01"}, {"c": "楽天モバイル", "n": "Rakuten UN-LIMIT VI（2〜5回線目）", "refs": [148.1, 125.1, "https://corp.mobile.rakuten.co.jp/english/news/press/2021/0309_02/", "https://corp.mobile.rakuten.co.jp/news/press/2021/0309_02/"], "note": "2021年10月の重要事項説明書に基づく。2022年7月からVIIへ移行。 公式の新規申込案内に基づく。自動移行と新規契約を区別。", "open": "2021-04-01"}, {"c": "イオンモバイル", "n": "シェア音声プラン 1GB", "note": "基本料のみ。追加SIM・オプションは別途。 新規契約は午前0時から。既契約の変更は翌月適用。", "open": "2022-05-12"}, {"c": "イオンモバイル", "n": "シェア音声プラン 2GB", "note": "基本料のみ。追加SIM・オプションは別途。 新規契約は午前0時から。既契約の変更は翌月適用。", "open": "2022-05-12"}, {"c": "イオンモバイル", "n": "シェア音声プラン 3GB", "note": "基本料のみ。追加SIM・オプションは別途。 新規契約は午前0時から。既契約の変更は翌月適用。", "open": "2022-05-12"}, {"c": "IIJmio", "n": "ギガプラン SMS SIM 35GB", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "note": "SMS SIM。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。", "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン データSIM（タイプD） 35GB", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "note": "データSIM（タイプD）。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。", "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン データeSIM（タイプI） 35GB", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "note": "データeSIM（タイプI）。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。", "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン SMS SIM 45GB", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "note": "SMS SIM。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。", "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン データSIM（タイプD） 45GB", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "note": "データSIM（タイプD）。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。", "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン データeSIM（タイプI） 45GB", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "note": "データeSIM（タイプI）。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。", "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン SMS SIM 55GB", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "note": "SMS SIM。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。", "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン データSIM（タイプD） 55GB", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "note": "データSIM（タイプD）。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。", "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン データeSIM（タイプI） 55GB", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "note": "データeSIM（タイプI）。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。", "available20": "2024-03-01"}, {"c": "HISモバイル", "n": "格安ステッププラン 1GB", "note": "提供終了。旧プランの基本料金です。 初日は13時から受付。", "open": "2021-06-28"}, {"c": "HISモバイル", "n": "格安ステッププラン 3GB", "note": "提供終了。旧プランの基本料金です。 初日は13時から受付。", "open": "2021-06-28"}, {"c": "HISモバイル", "n": "格安ステッププラン 5GB", "note": "提供終了。旧プランの基本料金です。 初日は13時から受付。", "open": "2021-06-28"}, {"c": "HISモバイル", "n": "格安ステッププラン 7GB", "note": "提供終了。旧プランの基本料金です。 初日は13時から受付。", "open": "2021-06-28"}, {"c": "HISモバイル", "n": "格安ステッププラン 10GB", "note": "提供終了。旧プランの基本料金です。 初日は13時から受付。", "open": "2021-06-28"}, {"c": "HISモバイル", "n": "自由自在スーパープラン 20GB", "refs": ["https://his-mobile.com/news20230706.html", "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290"], "note": "公式資料の掲載額は月2,190円（税込）。初日15時開始。5G対応。追加200円／GB、上限100GB。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。", "until": "2024-09-04"}, {"c": "HISモバイル", "n": "自由自在スーパープラン 50GB", "refs": ["https://his-mobile.com/news20230706.html", "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290"], "note": "公式資料の掲載額は月5,990円（税込）。初日15時開始。5G対応。追加200円／GB、上限100GB。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。", "until": "2024-09-04"}, {"c": "日本通信SIM", "n": "合理的かけほプラン", "note": "保存した2022年6月の通話重視コースは3GBで月2,728円。既存契約継続可。継続後の金額は要照合。 日本通信SIMの初代合理的プラン。公式サイトで13時から受付。", "open": "2020-07-15"}, {"c": "au", "n": "U16バリュープラン", "end": "2025-11-30", "refs": ["https://newsroom.kddi.com/news/detail/kddi_nr-702_4083.html", "https://newsroom.kddi.com/news/detail/kddi_nr-828_4210.html"], "note": "16歳以下。19歳の誕生日翌月以降は利用量によらず20GB料金を選択。 2025年12月からU18に自動移行。移行後はU18バリュープランを参照。", "until": "2025-11-30", "keep": false}, {"c": "SoftBank", "n": "メリハリ無制限", "note": "基本プラン（音声）込み。低容量の段階はテザリング等も合算した自動割引1,650円込み。 公式の受付終了プランページで示すプラン期間の初日。", "open": "2021-03-17"}, {"c": "SoftBank", "n": "メリハリ無制限＋", "note": "基本プラン（音声）込み。低容量の段階はテザリング等も合算した自動割引1,650円込み。 公式の受付終了プランページで示すプラン期間の初日。", "open": "2023-10-03"}, {"c": "SoftBank", "n": "ミニフィットプラン＋", "note": "基本プラン（音声）込み。申込区分・年齢条件を原典で確認。 公式の受付終了プランページで示すプラン期間の初日。", "open": "2021-03-17"}, {"c": "SoftBank", "n": "スマホデビュープラン＋ ライト", "note": "基本プラン（音声）込み。申込区分・年齢条件を原典で確認。 公式の新規受付終了ページで示すプラン期間の初日。事前予約は含みません。", "open": "2022-11-16"}, {"c": "SoftBank", "n": "スマホデビュープラン＋ ベーシック", "note": "基本プラン（音声）込み。申込区分・年齢条件を原典で確認。 公式の新規受付終了ページで示すプラン期間の初日。事前予約は含みません。", "open": "2022-11-16"}, {"c": "mineo", "n": "マイそく スーパーライト", "refs": ["https://king.mineo.jp/staff_blogs/2142", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2023/press_13.html", "https://optage.co.jp/press/2023/press_5.html", "https://king.mineo.jp/staff_blogs/2140"], "note": "音声付き。平日昼・混雑時・短期大量利用の制限は原典確認。24時間データ使い放題は2023年3月23日以降198円／回。都度購入は試算外。 追加当初は新規回線契約時のみ。既存回線からの変更不可。", "guides17": [["音声付き。かけ放題は2022年3月提供開始。月額は通常料金。", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf"], ["かけ放題と併用不可。2023年2月1日提供開始。", "https://mineo.jp/service/voice/voicepack/"], ["かけ放題は新規同時2022年3月1日、契約後の追加は3月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/1857"], ["10分通話パックは新規同時2023年2月1日、契約後の追加は2月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/2140"]], "open": "2023-02-22"}, {"c": "mineo", "n": "マイそく ライト", "guides17": [["音声付き。かけ放題は2022年3月提供開始。月額は通常料金。", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf"], ["かけ放題と併用不可。2023年2月1日提供開始。", "https://mineo.jp/service/voice/voicepack/"], ["かけ放題は新規同時2022年3月1日、契約後の追加は3月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/1857"], ["10分通話パックは新規同時2023年2月1日、契約後の追加は2月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/2140"]]}, {"c": "mineo", "n": "マイそく スタンダード", "refs": ["https://optage.co.jp/press/2022/press_4.html", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2023/press_13.html", "https://optage.co.jp/press/2023/press_5.html", "https://king.mineo.jp/staff_blogs/1827"], "note": "音声付き。平日昼・混雑時・短期大量利用の制限は原典確認。24時間データ使い放題は2023年3月23日以降198円／回。都度購入は試算外。 新規申込は2022年3月7日から。", "guides17": [["音声付き。かけ放題は2022年3月提供開始。月額は通常料金。", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf"], ["かけ放題と併用不可。2023年2月1日提供開始。", "https://mineo.jp/service/voice/voicepack/"], ["かけ放題は新規同時2022年3月1日、契約後の追加は3月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/1857"], ["10分通話パックは新規同時2023年2月1日、契約後の追加は2月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/2140"]], "open": "2022-03-07"}, {"c": "mineo", "n": "マイそく プレミアム", "refs": ["https://optage.co.jp/press/2022/press_4.html", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2023/press_13.html", "https://optage.co.jp/press/2023/press_5.html", "https://king.mineo.jp/staff_blogs/1827"], "note": "音声付き。平日昼・混雑時・短期大量利用の制限は原典確認。24時間データ使い放題は2023年3月23日以降198円／回。都度購入は試算外。2025年3月12日までは最大3Mbps。 新規申込は2022年3月7日から。", "guides17": [["音声付き。かけ放題は2022年3月提供開始。月額は通常料金。", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf"], ["かけ放題と併用不可。2023年2月1日提供開始。", "https://mineo.jp/service/voice/voicepack/"], ["かけ放題は新規同時2022年3月1日、契約後の追加は3月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/1857"], ["10分通話パックは新規同時2023年2月1日、契約後の追加は2月2日から受付、追加は翌月適用。", "https://king.mineo.jp/staff_blogs/2140"]], "open": "2022-03-07"}, {"c": "mineo", "n": "マイピタ シングルタイプ 3GB", "refs": ["https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2025/press_20.html", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf", "https://king.mineo.jp/staff_blogs/1528"], "note": "データ通信専用。SMS等は別料金。 新規・変更受付は旧容量（1・5・10・20GB）で開始。現容量の受付日とは異なります。", "open": "2021-02-01"}, {"c": "mineo", "n": "マイピタ シングルタイプ 7GB", "refs": ["https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2025/press_20.html", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf", "https://king.mineo.jp/staff_blogs/1528"], "note": "データ通信専用。SMS等は別料金。 新規・変更受付は旧容量（1・5・10・20GB）で開始。現容量の受付日とは異なります。", "open": "2021-02-01"}, {"c": "mineo", "n": "マイピタ シングルタイプ 15GB", "refs": ["https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2025/press_20.html", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf", "https://king.mineo.jp/staff_blogs/1528"], "note": "データ通信専用。SMS等は別料金。 新規・変更受付は旧容量（1・5・10・20GB）で開始。現容量の受付日とは異なります。", "open": "2021-02-01"}, {"c": "mineo", "n": "マイピタ シングルタイプ 30GB", "refs": ["https://optage.co.jp/press/2021/press_3.html", "https://optage.co.jp/press/2025/press_6.html", "https://optage.co.jp/press/2025/press_20.html", "https://support.mineo.jp/agency/pdf/mineo_catalog.pdf", "https://king.mineo.jp/staff_blogs/1528"], "note": "データ通信専用。SMS等は別料金。 新規・変更受付は旧容量（1・5・10・20GB）で開始。現容量の受付日とは異なります。", "open": "2021-02-01"}];
 for(const row of edits20){
  const p=plans.find(p=>p.c===row.c && p.n===row.n);
  Object.assign(p,row);
 }
 plans.push(...[{"c": "au", "n": "U18バリュープラン", "start": "2025-12-01", "end": "", "versions": [["2025-12-01", [[3, 2398], [20, 4048]]]], "refs": ["https://newsroom.kddi.com/news/detail/kddi_nr-828_4210.html", "https://www.au.com/mobile/charge/smartphone/plan/u18value/", "https://www.au.com/pr/valueplan_junior/u18/", "https://www.au.com/support/faq/details/00/0000/000033/pg00003372/"], "disc": [["家族割プラス（2人）", 220, "家族"], ["家族割プラス（3人以上）", 550, "家族"], ["auスマートバリュー", 550], ["au PAY カードお支払い割", 220]], "open": "2025-12-01", "call": "22円 / 30秒", "note": "申込時5～18歳。U16から自動移行。増量特典適用時は下段階の上限が3GBから10GBに変わります。23歳の誕生月翌月から利用量にかかわらず20GB料金です。", "calls17": [["通話定額ライト2（5分）", 880], ["通話定額2", 1980]], "guides17": [["0570など対象外あり。加入時は電話きほんパック対象サービスの料金が無料（別申込）。", "https://www.au.com/mobile/charge/smartphone/plan/u18value/"]]}, {"c": "docomo", "n": "eximo ポイ活", "start": "2024-08-01", "end": "2025-06-04", "versions": [["2024-08-01", [[0, 10615]]], ["2026-12-01", [[0, 11165]]]], "refs": ["https://www.docomo.ne.jp/info/news_release/2024/07/31_01.html", "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/eximo_poikatsu.pdf?ver=1796018986", "https://www.docomo.ne.jp/charge/eximo_poikatsu/index.html"], "disc": [], "keep": true, "call": "22円 / 30秒", "note": "指定ISPを含む。dカードなどの対象決済によるポイントは月額から控除しません。受付終了後も2026年12月に料金改定。", "calls17": [["5分通話無料", 880], ["かけ放題", 1980]], "guides17": [["対象外通話・音声オプション定額料割引は別途確認。", "https://www.docomo.ne.jp/charge/eximo_poikatsu/index.html"]]}, {"c": "docomo", "n": "U15はじめてスマホプラン（旧名称）", "start": "2021-07-07", "end": "2022-11-30", "versions": [["2021-07-07", [[3, 1980]]], ["2021-12-15", [[5, 1980]]], ["2022-01-19", [[5, 1980]]]], "refs": ["https://www.docomo.ne.jp/info/news_release/2021/07/05_00.html", "https://www.docomo.ne.jp/info/news_release/2021/12/14_00.html", "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/u15_hajimete_plan.pdf"], "disc": [["U15はじめてスマホISP割", 165], ["dカードお支払割", 187]], "until": "2022-11-30", "call": "国内5分まで無料", "speed": "最大128kbps", "note": "旧名称の期間。ISP割165円適用で1,815円。2022年1月19日より前は16歳、以降は19歳の年齢条件に注意。既契約は順次変更。2022年12月から5GB版を参照。", "calls17": [["かけ放題", 1100]], "guides17": [["5分を超える国内通話向け。対象外番号あり。", "https://www.docomo.ne.jp/info/news_release/2021/07/05_00.html"]]}, {"c": "HISモバイル", "n": "自由自在3.0 1GB", "start": "2026-09-17", "end": "", "versions": [["2026-09-17", [[1, 550]]]], "refs": ["https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290"], "disc": [], "call": "9円 / 30秒", "note": "開始日は事前発表の予定日、金額は現行公式表。追加1GBは200円。1GB契約で100MB未満は280円。", "calls17": [["6分かけ放題", 500], ["完全かけ放題", 1480]], "guides17": [["20GB・30GBは6分込み。", "https://his-mobile.com/domestic/service/jiyujizai290"], ["対象外通話あり。通常月額に追加。", "https://his-mobile.com/domestic/service/jiyujizai290"]]}, {"c": "HISモバイル", "n": "自由自在3.0 3GB", "start": "2026-09-17", "end": "", "versions": [["2026-09-17", [[3, 770]]]], "refs": ["https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290"], "disc": [], "call": "9円 / 30秒", "note": "開始日は事前発表の予定日、金額は現行公式表。追加1GBは200円。", "calls17": [["6分かけ放題", 500], ["完全かけ放題", 1480]], "guides17": [["20GB・30GBは6分込み。", "https://his-mobile.com/domestic/service/jiyujizai290"], ["対象外通話あり。通常月額に追加。", "https://his-mobile.com/domestic/service/jiyujizai290"]]}, {"c": "HISモバイル", "n": "自由自在3.0 7GB", "start": "2026-09-17", "end": "", "versions": [["2026-09-17", [[7, 990]]]], "refs": ["https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290"], "disc": [], "call": "9円 / 30秒", "note": "開始日は事前発表の予定日、金額は現行公式表。追加1GBは200円。", "calls17": [["6分かけ放題", 500], ["完全かけ放題", 1480]], "guides17": [["20GB・30GBは6分込み。", "https://his-mobile.com/domestic/service/jiyujizai290"], ["対象外通話あり。通常月額に追加。", "https://his-mobile.com/domestic/service/jiyujizai290"]]}, {"c": "HISモバイル", "n": "自由自在3.0 10GB", "start": "2026-09-17", "end": "", "versions": [["2026-09-17", [[10, 1299]]]], "refs": ["https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290"], "disc": [], "call": "9円 / 30秒", "note": "開始日は事前発表の予定日、金額は現行公式表。追加1GBは200円。", "calls17": [["6分かけ放題", 500], ["完全かけ放題", 1480]], "guides17": [["20GB・30GBは6分込み。", "https://his-mobile.com/domestic/service/jiyujizai290"], ["対象外通話あり。通常月額に追加。", "https://his-mobile.com/domestic/service/jiyujizai290"]]}, {"c": "HISモバイル", "n": "自由自在3.0 20GB", "start": "2026-09-17", "end": "", "versions": [["2026-09-17", [[20, 1699]]]], "refs": ["https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290"], "disc": [], "call": "6分以内の国内通話込み。超過9円 / 30秒", "note": "開始日は事前発表の予定日、金額は現行公式表。追加1GBは200円。", "calls17": [["完全かけ放題", 1480]], "guides17": [["対象外通話あり。通常月額に追加。", "https://his-mobile.com/domestic/service/jiyujizai290"]]}, {"c": "HISモバイル", "n": "自由自在3.0 30GB", "start": "2026-09-17", "end": "", "versions": [["2026-09-17", [[30, 1999]]]], "refs": ["https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290"], "disc": [], "call": "6分以内の国内通話込み。超過9円 / 30秒", "note": "開始日は事前発表の予定日、金額は現行公式表。追加1GBは200円。", "calls17": [["完全かけ放題", 1480]], "guides17": [["対象外通話あり。通常月額に追加。", "https://his-mobile.com/domestic/service/jiyujizai290"]]}, {"c": "HISモバイル", "n": "自由自在290 1GB", "start": "2022-05-19", "end": "", "versions": [["2022-05-19", [[1, 550]]]], "refs": ["https://his-mobile.com/news20220519.html", "https://his-mobile.com/news20220606.html", "https://web.archive.org/web/20220519130003id_/https://his-mobile.com/domestic/service/jiyujizai290"], "disc": [], "call": "9円 / 30秒", "until": "2024-09-04", "historic20": true, "note": "当初の月額。1GBは100MB未満なら290円。旧契約の変更・後継プランへの切替条件は要確認。", "calls17": [["5分かけ放題", 500], ["完全かけ放題", 1480]], "guides17": [["当初の通話オプション、対象外番号あり。", "https://his-mobile.com/news20220519.html"]], "available20": "2022-05-19"}, {"c": "HISモバイル", "n": "データ定額440 1GB", "start": "2022-05-19", "end": "", "versions": [["2022-05-19", [[1, 440]]]], "refs": ["https://his-mobile.com/news20220519.html", "https://his-mobile.com/news20220606.html", "https://web.archive.org/web/20220609234933id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "until": "2024-09-04", "historic20": true, "note": "データ専用。当初の料金。受付終了日、変更条件は要確認。 SMSの有無はプラン申込時のみ選択できます。", "extras17": [["SMS追加", 50]], "guides17": [["データ専用のSMS付加月額。送信料別。", "https://his-mobile.com/news20220606.html"]], "available20": "2022-06-09"}, {"c": "HISモバイル", "n": "自由自在290 3GB", "start": "2022-05-19", "end": "", "versions": [["2022-05-19", [[3, 770]]]], "refs": ["https://his-mobile.com/news20220519.html", "https://his-mobile.com/news20220606.html", "https://web.archive.org/web/20220519130003id_/https://his-mobile.com/domestic/service/jiyujizai290"], "disc": [], "call": "9円 / 30秒", "until": "2024-09-04", "historic20": true, "note": "当初の月額。1GBは100MB未満なら290円。旧契約の変更・後継プランへの切替条件は要確認。", "calls17": [["5分かけ放題", 500], ["完全かけ放題", 1480]], "guides17": [["当初の通話オプション、対象外番号あり。", "https://his-mobile.com/news20220519.html"]], "available20": "2022-05-19"}, {"c": "HISモバイル", "n": "データ定額440 3GB", "start": "2022-05-19", "end": "", "versions": [["2022-05-19", [[3, 580]]]], "refs": ["https://his-mobile.com/news20220519.html", "https://his-mobile.com/news20220606.html", "https://web.archive.org/web/20220609234933id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "until": "2024-09-04", "historic20": true, "note": "データ専用。当初の料金。受付終了日、変更条件は要確認。 SMSの有無はプラン申込時のみ選択できます。", "extras17": [["SMS追加", 50]], "guides17": [["データ専用のSMS付加月額。送信料別。", "https://his-mobile.com/news20220606.html"]], "available20": "2022-06-09"}, {"c": "HISモバイル", "n": "自由自在290 7GB", "start": "2022-05-19", "end": "", "versions": [["2022-05-19", [[7, 990]]]], "refs": ["https://his-mobile.com/news20220519.html", "https://his-mobile.com/news20220606.html", "https://web.archive.org/web/20220519130003id_/https://his-mobile.com/domestic/service/jiyujizai290"], "disc": [], "call": "9円 / 30秒", "until": "2024-09-04", "historic20": true, "note": "当初の月額。1GBは100MB未満なら290円。旧契約の変更・後継プランへの切替条件は要確認。", "calls17": [["5分かけ放題", 500], ["完全かけ放題", 1480]], "guides17": [["当初の通話オプション、対象外番号あり。", "https://his-mobile.com/news20220519.html"]], "available20": "2022-05-19"}, {"c": "HISモバイル", "n": "データ定額440 7GB", "start": "2022-05-19", "end": "", "versions": [["2022-05-19", [[7, 880]]]], "refs": ["https://his-mobile.com/news20220519.html", "https://his-mobile.com/news20220606.html", "https://web.archive.org/web/20220609234933id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "until": "2024-09-04", "historic20": true, "note": "データ専用。当初の料金。受付終了日、変更条件は要確認。 SMSの有無はプラン申込時のみ選択できます。", "extras17": [["SMS追加", 50]], "guides17": [["データ専用のSMS付加月額。送信料別。", "https://his-mobile.com/news20220606.html"]], "available20": "2022-06-09"}, {"c": "HISモバイル", "n": "自由自在290 20GB", "start": "2022-05-19", "end": "", "versions": [["2022-05-19", [[20, 2190]]]], "refs": ["https://his-mobile.com/news20220519.html", "https://his-mobile.com/news20220606.html", "https://web.archive.org/web/20220519130003id_/https://his-mobile.com/domestic/service/jiyujizai290"], "disc": [], "call": "9円 / 30秒", "until": "2023-07-05", "historic20": true, "note": "当初の月額。1GBは100MB未満なら290円。旧契約の変更・後継プランへの切替条件は要確認。", "calls17": [["5分かけ放題", 500], ["完全かけ放題", 1480]], "guides17": [["当初の通話オプション、対象外番号あり。", "https://his-mobile.com/news20220519.html"]], "available20": "2022-05-19"}, {"c": "HISモバイル", "n": "データ定額440 20GB", "start": "2022-05-19", "end": "", "versions": [["2022-05-19", [[20, 2080]]]], "refs": ["https://his-mobile.com/news20220519.html", "https://his-mobile.com/news20220606.html", "https://web.archive.org/web/20220609234933id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "until": "2024-09-04", "historic20": true, "note": "データ専用。当初の料金。受付終了日、変更条件は要確認。 SMSの有無はプラン申込時のみ選択できます。", "extras17": [["SMS追加", 50]], "guides17": [["データ専用のSMS付加月額。送信料別。", "https://his-mobile.com/news20220606.html"]], "available20": "2022-06-09"}, {"c": "HISモバイル", "n": "自由自在290 50GB", "start": "2022-05-19", "end": "", "versions": [["2022-05-19", [[50, 5990]]]], "refs": ["https://his-mobile.com/news20220519.html", "https://his-mobile.com/news20220606.html", "https://web.archive.org/web/20220519130003id_/https://his-mobile.com/domestic/service/jiyujizai290"], "disc": [], "call": "9円 / 30秒", "until": "2023-07-05", "historic20": true, "note": "当初の月額。1GBは100MB未満なら290円。旧契約の変更・後継プランへの切替条件は要確認。", "calls17": [["5分かけ放題", 500], ["完全かけ放題", 1480]], "guides17": [["当初の通話オプション、対象外番号あり。", "https://his-mobile.com/news20220519.html"]], "available20": "2022-05-19"}, {"c": "HISモバイル", "n": "データ定額440 50GB", "start": "2022-05-19", "end": "", "versions": [["2022-05-19", [[50, 5880]]]], "refs": ["https://his-mobile.com/news20220519.html", "https://his-mobile.com/news20220606.html", "https://web.archive.org/web/20220609234933id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "until": "2024-09-04", "historic20": true, "note": "データ専用。当初の料金。受付終了日、変更条件は要確認。 SMSの有無はプラン申込時のみ選択できます。", "extras17": [["SMS追加", 50]], "guides17": [["データ専用のSMS付加月額。送信料別。", "https://his-mobile.com/news20220606.html"]], "available20": "2022-06-09"}, {"c": "HISモバイル", "n": "データ定額2.0 データのみ 1GB", "start": "2024-09-05", "end": "", "versions": [["2024-09-05", [[1, 400]]]], "refs": ["https://his-mobile.com/news20240904.html", "https://his-mobile.com/domestic/service/datateigaku440", "https://his-mobile.com/news20240919.html", "https://web.archive.org/web/20240926112304id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "available20": "2024-09-26", "note": "データ専用。9月5日発表分。9月26日保存表で料金照合。eSIM提供は9月19日15時から。データ追加200円/GB。"}, {"c": "HISモバイル", "n": "データ定額2.0 SMS付き 1GB", "start": "2024-09-05", "end": "", "versions": [["2024-09-05", [[1, 480]]]], "refs": ["https://his-mobile.com/news20240904.html", "https://his-mobile.com/domestic/service/datateigaku440", "https://his-mobile.com/news20240919.html", "https://web.archive.org/web/20240926112304id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "available20": "2024-09-26", "note": "データ専用。9月5日発表分。9月26日保存表で料金照合。eSIM提供は9月19日15時から。データ追加200円/GB。"}, {"c": "HISモバイル", "n": "データ定額2.0 データのみ 3GB", "start": "2024-09-05", "end": "", "versions": [["2024-09-05", [[3, 580]]]], "refs": ["https://his-mobile.com/news20240904.html", "https://his-mobile.com/domestic/service/datateigaku440", "https://his-mobile.com/news20240919.html", "https://web.archive.org/web/20240926112304id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "available20": "2024-09-26", "note": "データ専用。9月5日発表分。9月26日保存表で料金照合。eSIM提供は9月19日15時から。データ追加200円/GB。"}, {"c": "HISモバイル", "n": "データ定額2.0 SMS付き 3GB", "start": "2024-09-05", "end": "", "versions": [["2024-09-05", [[3, 630]]]], "refs": ["https://his-mobile.com/news20240904.html", "https://his-mobile.com/domestic/service/datateigaku440", "https://his-mobile.com/news20240919.html", "https://web.archive.org/web/20240926112304id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "available20": "2024-09-26", "note": "データ専用。9月5日発表分。9月26日保存表で料金照合。eSIM提供は9月19日15時から。データ追加200円/GB。"}, {"c": "HISモバイル", "n": "データ定額2.0 データのみ 7GB", "start": "2024-09-05", "end": "", "versions": [["2024-09-05", [[7, 880]]]], "refs": ["https://his-mobile.com/news20240904.html", "https://his-mobile.com/domestic/service/datateigaku440", "https://his-mobile.com/news20240919.html", "https://web.archive.org/web/20240926112304id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "available20": "2024-09-26", "note": "データ専用。9月5日発表分。9月26日保存表で料金照合。eSIM提供は9月19日15時から。データ追加200円/GB。"}, {"c": "HISモバイル", "n": "データ定額2.0 SMS付き 7GB", "start": "2024-09-05", "end": "", "versions": [["2024-09-05", [[7, 930]]]], "refs": ["https://his-mobile.com/news20240904.html", "https://his-mobile.com/domestic/service/datateigaku440", "https://his-mobile.com/news20240919.html", "https://web.archive.org/web/20240926112304id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "available20": "2024-09-26", "note": "データ専用。9月5日発表分。9月26日保存表で料金照合。eSIM提供は9月19日15時から。データ追加200円/GB。"}, {"c": "HISモバイル", "n": "データ定額2.0 データのみ 10GB", "start": "2024-09-05", "end": "", "versions": [["2024-09-05", [[10, 1100]]]], "refs": ["https://his-mobile.com/news20240904.html", "https://his-mobile.com/domestic/service/datateigaku440", "https://his-mobile.com/news20240919.html", "https://web.archive.org/web/20240926112304id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "available20": "2024-09-26", "note": "データ専用。9月5日発表分。9月26日保存表で料金照合。eSIM提供は9月19日15時から。データ追加200円/GB。"}, {"c": "HISモバイル", "n": "データ定額2.0 SMS付き 10GB", "start": "2024-09-05", "end": "", "versions": [["2024-09-05", [[10, 1250]]]], "refs": ["https://his-mobile.com/news20240904.html", "https://his-mobile.com/domestic/service/datateigaku440", "https://his-mobile.com/news20240919.html", "https://web.archive.org/web/20240926112304id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "available20": "2024-09-26", "note": "データ専用。9月5日発表分。9月26日保存表で料金照合。eSIM提供は9月19日15時から。データ追加200円/GB。"}, {"c": "HISモバイル", "n": "データ定額2.0 データのみ 20GB", "start": "2024-09-05", "end": "", "versions": [["2024-09-05", [[20, 1850]]]], "refs": ["https://his-mobile.com/news20240904.html", "https://his-mobile.com/domestic/service/datateigaku440", "https://his-mobile.com/news20240919.html", "https://web.archive.org/web/20240926112304id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "available20": "2024-09-26", "note": "データ専用。9月5日発表分。9月26日保存表で料金照合。eSIM提供は9月19日15時から。データ追加200円/GB。"}, {"c": "HISモバイル", "n": "データ定額2.0 SMS付き 20GB", "start": "2024-09-05", "end": "", "versions": [["2024-09-05", [[20, 2050]]]], "refs": ["https://his-mobile.com/news20240904.html", "https://his-mobile.com/domestic/service/datateigaku440", "https://his-mobile.com/news20240919.html", "https://web.archive.org/web/20240926112304id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "available20": "2024-09-26", "note": "データ専用。9月5日発表分。9月26日保存表で料金照合。eSIM提供は9月19日15時から。データ追加200円/GB。"}, {"c": "HISモバイル", "n": "データ定額2.0 データのみ 30GB", "start": "2024-09-05", "end": "", "versions": [["2024-09-05", [[30, 2720]]]], "refs": ["https://his-mobile.com/news20240904.html", "https://his-mobile.com/domestic/service/datateigaku440", "https://his-mobile.com/news20240919.html", "https://web.archive.org/web/20240926112304id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "available20": "2024-09-26", "note": "データ専用。9月5日発表分。9月26日保存表で料金照合。eSIM提供は9月19日15時から。データ追加200円/GB。"}, {"c": "HISモバイル", "n": "データ定額2.0 SMS付き 30GB", "start": "2024-09-05", "end": "", "versions": [["2024-09-05", [[30, 2920]]]], "refs": ["https://his-mobile.com/news20240904.html", "https://his-mobile.com/domestic/service/datateigaku440", "https://his-mobile.com/news20240919.html", "https://web.archive.org/web/20240926112304id_/https://his-mobile.com/domestic/service/datateigaku440"], "disc": [], "available20": "2024-09-26", "note": "データ専用。9月5日発表分。9月26日保存表で料金照合。eSIM提供は9月19日15時から。データ追加200円/GB。"}, {"c": "LIBMO", "n": "なっとくプラン データ ライト", "start": "2021-03-15", "end": "2026-10-19", "versions": [["2021-03-15", [[0, 528]]]], "refs": ["https://cs.tnc.ne.jp/info/?p=3624", "https://cs.tnc.ne.jp/info/?p=3915", "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://web.archive.org/web/20220617080252id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20230308033228id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20241113154340id_/https://www.libmo.jp/plan/"], "disc": [], "open": "2021-03-15", "until": "2026-10-19", "keep": true, "note": "データ専用。上限200kbps。既契約は継続可。以後の料金を確認。"}, {"c": "LIBMO", "n": "なっとくプラン データ 1GB", "start": "2021-03-15", "end": "2022-02-02", "versions": [["2021-03-15", [[1, 748]]]], "refs": ["https://cs.tnc.ne.jp/info/?p=3624", "https://cs.tnc.ne.jp/info/?p=3915", "https://www.libmo.jp/news-archive/2026/10/15/17393"], "disc": [], "open": "2021-03-15", "until": "2022-02-02", "keep": true, "note": "データ専用。既契約は継続可。以後の料金を確認。"}, {"c": "LIBMO", "n": "なっとくプラン データ 5GB", "start": "2021-03-15", "end": "2022-02-02", "versions": [["2021-03-15", [[5, 1265]]]], "refs": ["https://cs.tnc.ne.jp/info/?p=3624", "https://cs.tnc.ne.jp/info/?p=3915", "https://www.libmo.jp/news-archive/2026/10/15/17393"], "disc": [], "open": "2021-03-15", "until": "2022-02-02", "keep": true, "note": "データ専用。既契約は継続可。以後の料金を確認。"}, {"c": "LIBMO", "n": "なっとくプラン データ 20GB", "start": "2021-03-15", "end": "2026-10-19", "versions": [["2021-03-15", [[20, 1991]]]], "refs": ["https://cs.tnc.ne.jp/info/?p=3624", "https://cs.tnc.ne.jp/info/?p=3915", "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://web.archive.org/web/20220617080252id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20230308033228id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20241113154340id_/https://www.libmo.jp/plan/"], "disc": [], "open": "2021-03-15", "until": "2026-10-19", "keep": true, "note": "データ専用。既契約は継続可。以後の料金を確認。"}, {"c": "LIBMO", "n": "なっとくプラン データ 30GB", "start": "2021-03-15", "end": "2026-10-19", "versions": [["2021-03-15", [[30, 2728]]]], "refs": ["https://cs.tnc.ne.jp/info/?p=3624", "https://cs.tnc.ne.jp/info/?p=3915", "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://web.archive.org/web/20220617080252id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20230308033228id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20241113154340id_/https://www.libmo.jp/plan/"], "disc": [], "open": "2021-03-15", "until": "2026-10-19", "keep": true, "note": "データ専用。既契約は継続可。以後の料金を確認。"}, {"c": "LIBMO", "n": "なっとくプラン 音声 3GB", "start": "2022-02-03", "end": "2026-10-19", "versions": [["2022-02-03", [[3, 980]]]], "refs": ["https://cs.tnc.ne.jp/info/?p=3915", "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://web.archive.org/web/20220617080252id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20230308033228id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20241113154340id_/https://www.libmo.jp/plan/"], "disc": [], "keep": true, "until": "2026-10-19", "available20": "2022-06-17", "note": "音声・データ別。提供当初の超過後は128kbps、2022年3月から順次200kbpsへ増速予定と発表。", "libVoice20": true, "calls17": [["5分かけ放題", 550], ["10分かけ放題", 770], ["かけ放題マックス", 1430]], "guides17": [["2022年2月3日に5分・マックス追加。10分は2022年2月利用分から935円→770円。時間超過は11円/30秒、マックスも連続2時間超で切断。", "https://cs.tnc.ne.jp/info/?p=3915"]]}, {"c": "LIBMO", "n": "なっとくプラン データ 3GB", "start": "2022-02-03", "end": "2026-10-19", "versions": [["2022-02-03", [[3, 858]]]], "refs": ["https://cs.tnc.ne.jp/info/?p=3915", "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://web.archive.org/web/20220617080252id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20230308033228id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20241113154340id_/https://www.libmo.jp/plan/"], "disc": [], "keep": true, "until": "2026-10-19", "available20": "2022-06-17", "note": "音声・データ別。提供当初の超過後は128kbps、2022年3月から順次200kbpsへ増速予定と発表。"}, {"c": "LIBMO", "n": "なっとくプラン 音声 8GB", "start": "2022-02-03", "end": "2026-10-19", "versions": [["2022-02-03", [[8, 1518]]]], "refs": ["https://cs.tnc.ne.jp/info/?p=3915", "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://web.archive.org/web/20220617080252id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20230308033228id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20241113154340id_/https://www.libmo.jp/plan/"], "disc": [], "keep": true, "until": "2026-10-19", "available20": "2022-06-17", "note": "音声・データ別。提供当初の超過後は128kbps、2022年3月から順次200kbpsへ増速予定と発表。", "libVoice20": true, "calls17": [["5分かけ放題", 550], ["10分かけ放題", 770], ["かけ放題マックス", 1430]], "guides17": [["2022年2月3日に5分・マックス追加。10分は2022年2月利用分から935円→770円。時間超過は11円/30秒、マックスも連続2時間超で切断。", "https://cs.tnc.ne.jp/info/?p=3915"]]}, {"c": "LIBMO", "n": "なっとくプラン データ 8GB", "start": "2022-02-03", "end": "2026-10-19", "versions": [["2022-02-03", [[8, 1320]]]], "refs": ["https://cs.tnc.ne.jp/info/?p=3915", "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://web.archive.org/web/20220617080252id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20230308033228id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20241113154340id_/https://www.libmo.jp/plan/"], "disc": [], "keep": true, "until": "2026-10-19", "available20": "2022-06-17", "note": "音声・データ別。提供当初の超過後は128kbps、2022年3月から順次200kbpsへ増速予定と発表。"}, {"c": "LIBMO", "n": "ゴーゴープラン 5分かけ放題", "start": "2022-02-03", "end": "2026-10-19", "versions": [["2022-02-03", [[0.5, 1100]]]], "refs": ["https://cs.tnc.ne.jp/info/?p=3915", "https://www.tokaiholdings.co.jp/news/assets/pdf/20221201release.pdf", "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://web.archive.org/web/20220617080252id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20230308033228id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20241113154340id_/https://www.libmo.jp/plan/"], "disc": [], "keep": true, "until": "2026-10-19", "available20": "2022-06-17", "note": "通話定額込み。ドコモショップでの取扱開始は2022年12月21日。かけほ割は条件を確認。"}, {"c": "LIBMO", "n": "ゴーゴープラン 10分かけ放題", "start": "2022-02-03", "end": "2026-10-19", "versions": [["2022-02-03", [[0.5, 1320]]]], "refs": ["https://cs.tnc.ne.jp/info/?p=3915", "https://www.tokaiholdings.co.jp/news/assets/pdf/20221201release.pdf", "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://web.archive.org/web/20220617080252id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20230308033228id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20241113154340id_/https://www.libmo.jp/plan/"], "disc": [], "keep": true, "until": "2026-10-19", "available20": "2022-06-17", "note": "通話定額込み。ドコモショップでの取扱開始は2022年12月21日。かけほ割は条件を確認。"}, {"c": "LIBMO", "n": "ゴーゴープラン かけ放題マックス", "start": "2022-02-03", "end": "2026-10-19", "versions": [["2022-02-03", [[0.5, 1980]]]], "refs": ["https://cs.tnc.ne.jp/info/?p=3915", "https://www.tokaiholdings.co.jp/news/assets/pdf/20221201release.pdf", "https://www.libmo.jp/news-archive/2026/10/15/17393", "https://web.archive.org/web/20220617080252id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20230308033228id_/https://www.libmo.jp/plan/", "https://web.archive.org/web/20241113154340id_/https://www.libmo.jp/plan/"], "disc": [], "keep": true, "until": "2026-10-19", "available20": "2022-06-17", "note": "通話定額込み。ドコモショップでの取扱開始は2022年12月21日。かけほ割は条件を確認。"}]);
}

{
 const periods20 = new Map([[["LINEMO", "施策", "6GBが3カ月実質0円でつかえる新キャンペーンなど、おトクなキャンペーンを本日より開始しました", "発表日", "2023-12-05", "https://www.linemo.jp/info/press/2023/23120501.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2023.json"], "2023-12-05", "2023-12-20"], [["LINEMO", "施策", "10月31日までの期間限定!最大2万円相当もらえる「スマホプランフィーバータイム」を本日より開始しました!", "発表日", "2023-10-19", "https://www.linemo.jp/info/press/2023/23101901.html", "詳細ページから抽出したキャンペーン期間候補 2023-10-19 ～ 2023-10-31。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2023.json"], "2023-10-19", "2023-10-31"], [["LINEMO", "施策", "LINEMOの年末年始はオトクなキャンペーンがたくさん!一部キャンペーンは期間限定で特典増額中!", "発表日", "2024-12-20", "https://www.linemo.jp/info/press/2024/24122001.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-12-20", "2025-01-06"], [["LINEMO", "施策", "12月3日(火)まで!PayPayポイントがもらえる二つのおトクなキャンペーンの特典増額!", "発表日", "2024-11-21", "https://www.linemo.jp/info/press/2024/24112101.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-11-21", "2024-12-03"], [["LINEMO", "施策", "11月5日(火)まで!PayPayポイントがもらえる二つのおトクなキャンペーンの特典増額!", "発表日", "2024-10-23", "https://www.linemo.jp/info/press/2024/24102301.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-10-23", "2024-11-05"], [["LINEMO", "施策", "9月30日(月)まで!PayPayポイントがもらえる二つのおトクなキャンペーン増額中!", "発表日", "2024-09-20", "https://www.linemo.jp/info/press/2024/24092001.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-09-20", "2024-09-30"], [["LINEMO", "施策", "9月2日(月)まで!PayPayポイントがもらえる二つのおトクなキャンペーン増額中!", "発表日", "2024-08-15", "https://www.linemo.jp/info/press/2024/24081501.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-08-15", "2024-09-02"], [["LINEMO", "施策", "7月29日(月)までの期間限定!キャンペーンの特典金額を増額します。", "発表日", "2024-07-12", "https://www.linemo.jp/info/press/2024/24071201.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-07-12", "2024-07-29"], [["LINEMO", "施策", "スマホプランのご契約がおトクになるキャンペーンなどを本日より開始します。", "発表日", "2024-06-14", "https://www.linemo.jp/info/press/2024/24061402.html", "詳細ページから抽出したキャンペーン期間候補 2024-06-14 ～ 2024-06-30。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-06-14", "2024-06-30"], [["LINEMO", "施策", "データ容量上限を90GBに増量する「海外ギガ大増量キャンペーン」を4月26日(金)より開始します", "発表日", "2024-04-23", "https://www.softbank.jp/mobile/info/personal/news/service/20240423a/", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-04-26", "2024-05-06"], [["LINEMO", "施策", "「新生活応援キャンペーン2024」を本日から実施します。", "発表日", "2024-04-15", "https://www.linemo.jp/info/press/2024/24041501.html", "詳細ページから抽出したキャンペーン期間候補 2024-04-15 ～ 2024-05-07。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-04-15", "2024-05-07"], [["LINEMO", "施策", "PayPayポイント合計最大33,333円分GETのチャンス!LINEMO3周年記念キャンペーンなどを本日より開始します。", "発表日", "2024-03-15", "https://www.linemo.jp/info/press/2024/24031501.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-03-15", "2024-03-31"], [["LINEMO", "施策", "本日から期間限定!「LINE ポコポコ」とのコラボキャンペーンと、3カ月間データ増量キャンペーンを開始しました!", "発表日", "2024-03-01", "https://www.linemo.jp/info/press/2024/24030101.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-03-01", "2024-03-31"], [["LINEMO", "施策", "初めての方も、2回目以降の方もおトク! 期間限定のおトクなキャンペーンを開始します。", "発表日", "2024-01-19", "https://www.linemo.jp/info/press/2024/24011902.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2024.json"], "2024-01-19", "2024-01-31"], [["LINEMO", "施策", "LINEMO週穫祭|「2025→2026 LINEMOお年玉キャンペーン」を実施!", "発表日", "2025-12-26", "https://www.linemo.jp/info/press/2025/25122601.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-12-26", "2026-01-12"], [["LINEMO", "施策", "(LINEMO週穫祭12月第4弾)最大20,000円相当のPayPayポイントをプレゼント!「年末年始PayPay増額キャンペーン」および「3カ月間データ増量キャンペーン」を開始!1月12日(月)まで!", "発表日", "2025-12-22", "https://www.linemo.jp/info/press/2025/25122201.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-12-22", "2026-01-12"], [["LINEMO", "施策", "(LINEMO週穫祭12月第3弾)LINEMOが500円で使えるキャンペーンを開始! 12月21日(日)まで!", "発表日", "2025-12-15", "https://www.linemo.jp/info/press/2025/25121501.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-12-15", "2025-12-21"], [["LINEMO", "施策", "(LINEMO週穫祭12月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始します!12月14日(日)まで!", "発表日", "2025-12-08", "https://www.linemo.jp/info/press/2025/25120801.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-12-08", "2025-12-14"], [["LINEMO", "施策", "LINEMO週穫祭|12月は「LINEMO週穫祭 超豪華クリスマスプレゼントキャンペーン」を開催!", "発表日", "2025-12-01", "https://www.linemo.jp/info/press/2025/25120101.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-12-01", "2025-12-25"], [["LINEMO", "施策", "(LINEMO週穫祭11月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始します!11月30日(日)まで!", "発表日", "2025-11-24", "https://www.linemo.jp/info/press/2025/25112401.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-11-24", "2025-11-30"], [["LINEMO", "施策", "(LINEMO週穫祭11月第3弾)契約事務手数料が実質無料!他社から乗り換えや新しい電話番号での契約が対象!11月23日(日)まで!", "発表日", "2025-11-17", "https://www.linemo.jp/info/press/2025/25111701.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-11-17", "2025-11-23"], [["LINEMO", "施策", "(LINEMO週穫祭11月第2弾)「のりかえ対象!PayPay 増額キャンペーン」を開始します!11月16日(日)まで!", "発表日", "2025-11-10", "https://www.linemo.jp/info/press/2025/25111001.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-11-10", "2025-11-16"], [["LINEMO", "施策", "LINEMO週穫祭|11月は「LINEMO BLACK FRIDAY 2025抽選キャンペーン」を開催!", "発表日", "2025-11-03", "https://www.linemo.jp/info/press/2025/25110303.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-11-03", "2025-11-30"], [["LINEMO", "施策", "(LINEMO週穫祭10月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始します!11月2日(日)まで!", "発表日", "2025-10-27", "https://www.linemo.jp/info/press/2025/25102701.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-10-27", "2025-11-02"], [["LINEMO", "施策", "(LINEMO週穫祭10月第2弾)「のりかえ対象!PayPay 増額キャンペーン」を開始します!10月19日(日)まで!", "発表日", "2025-10-13", "https://www.linemo.jp/info/press/2025/25101301.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-10-13", "2025-10-19"], [["LINEMO", "施策", "LINEMO週穫祭|10月は「LINEMO週穫祭 6社コラボ!ハロウィンBOXキャンペーン」を開催!", "発表日", "2025-10-06", "https://www.linemo.jp/info/press/2025/25100601.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-10-06", "2025-11-02"], [["LINEMO", "施策", "(LINEMO週穫祭9月第4弾)PayPay増額キャンペーンを開始します!10月5日(日)まで!", "発表日", "2025-09-22", "https://www.linemo.jp/info/press/2025/25092201.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-09-22", "2025-10-05"], [["LINEMO", "施策", "(LINEMO週穫祭9月第3弾)「LINEMOベストプランV」がおトクに使えるキャンペーンを開始!9月21日(日)まで!", "発表日", "2025-09-15", "https://www.linemo.jp/info/press/2025/25091503.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-09-15", "2025-09-21"], [["LINEMO", "施策", "(LINEMO週穫祭9月第2弾)のりかえ対象!PayPay 増額キャンペーンを開始します!9月14日(日)まで!", "発表日", "2025-09-08", "https://www.linemo.jp/info/press/2025/25090801.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-09-08", "2025-09-14"], [["LINEMO", "施策", "LINEMO週穫祭|9月の月替わりキャンペーンは「総額1,000万円!大抽選キャンペーン(2025年9月開催)」を実施!", "発表日", "2025-09-01", "https://www.linemo.jp/info/press/2025/25090101.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-09-01", "2025-09-30"], [["LINEMO", "施策", "LINEMO週穫祭|8月は「LINEMO週穫祭 家計を応援!月額900円×10年分当たるキャンペーン」を開催!", "発表日", "2025-08-04", "https://www.linemo.jp/info/press/2025/25080401.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-08-04", "2025-08-10"], [["LINEMO", "施策", "LINEMO週穫祭|7月は総額100万円相当の豪華景品が当たる、「LINEMO週穫祭 真夏の推し活大豊作キャンペーン」を開催!", "発表日", "2025-07-01", "https://www.linemo.jp/info/press/2025/25070101.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-07-01", "2025-08-03"], [["LINEMO", "施策", "(LINEMO週穫祭6月第2弾)6月15日(日)まで!留守電パックとセキュリティパックプレミアム(L)が無料で使えるキャンペーンを開始します。", "発表日", "2025-06-09", "https://www.linemo.jp/info/press/2025/25060901.html", "詳細ページから抽出した申込期間候補 2025-06-09 ～ 2025-06-15。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-06-09", "2025-06-15"], [["LINEMO", "施策", "LINEMO週穫祭|6月は誰でも参加できる抽選キャンペーンを実施!毎週変わるオトクな契約特典も!", "発表日", "2025-06-02", "https://www.linemo.jp/info/press/2025/25060201.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-06-02", "2025-06-30"], [["LINEMO", "施策", "(週穫祭5月第3弾)6月1日(日)まで!のりかえ対象!PayPay 増額キャンペーンを開始します。", "発表日", "2025-05-26", "https://www.linemo.jp/info/press/2025/25052601.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-05-26", "2025-06-01"], [["LINEMO", "施策", "(週穫祭5月第2弾)5月25日(日)まで!新しい電話番号の契約でPayPayポイント増額キャンペーンを開始します。", "発表日", "2025-05-19", "https://www.linemo.jp/info/press/2025/25051901.html", "詳細ページから抽出した申込期間候補 2025-05-12 ～ 2025-06-01。別施策や延長前の記載を含む可能性があります。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-05-19", "2025-05-25"], [["LINEMO", "施策", "お待たせしました!本日から期間限定で一部キャンペーンの特典増額!", "発表日", "2025-04-24", "https://www.linemo.jp/info/press/2025/25042402.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-04-24", "2025-05-07"], [["LINEMO", "施策", "LINEMO4周年!本日から期間限定で、一部キャンペーンの特典増額中!", "発表日", "2025-03-13", "https://www.linemo.jp/info/press/2025/25031301.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-03-13", "2025-03-31"], [["LINEMO", "施策", "本日から期間限定で特典増額中!ご契約なら今がチャンス!", "発表日", "2025-02-20", "https://www.linemo.jp/info/press/2025/25022002.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-02-20", "2025-03-04"], [["LINEMO", "施策", "新機能「2回線まとめて申し込み」の提供および「2回線まとめて申し込みでPayPayポイントプレゼントキャンペーン」を開始", "発表日", "2025-02-20", "https://www.linemo.jp/info/press/2025/25022001.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-02-20", "2025-03-04"], [["LINEMO", "施策", "本日から期間限定で特典増額中!ご契約なら今がチャンス!", "発表日", "2025-01-24", "https://www.linemo.jp/info/press/2025/25012401.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2025.json"], "2025-01-24", "2025-02-04"], [["LINEMO", "施策", "\\年末年始の契約がオトク/最大20,000円相当PayPayポイントプレゼント!さらに今なら契約事務手数料が無料!", "発表日", "2026-12-25", "https://www.linemo.jp/info/press/2026/26122503.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-12-25", "2027-01-11"], [["LINEMO", "施策", "\\本日開始/海外旅行やPayPayポイントが抽選で当たる!年末年始の2大キャンペーンのお知らせ", "発表日", "2026-12-25", "https://www.linemo.jp/info/press/2026/26122502.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-12-25", "2026-12-31"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭12月第2弾)「LINEMOベストプランV」が2カ月間基本料0円で使えるキャンペーンを開始!12月24日(木)まで!", "発表日", "2026-12-14", "https://www.linemo.jp/info/press/2026/26121401.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-12-14", "2026-12-24"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭)LINEMO紹介キャンペーンの被紹介者特典として、PayPayポイントに加えて契約事務手数料0円特典が追加!12月24日(木)まで!", "発表日", "2026-12-07", "https://www.linemo.jp/info/press/2026/26120702.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-12-07", "2026-12-24"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭11月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!さらに今なら契約事務手数料が0円!12月6日(日)まで!", "発表日", "2026-11-23", "https://www.linemo.jp/info/press/2026/26112302.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-11-23", "2026-12-06"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭11月第3弾)「LINEMOベストプランV」が2カ月間基本料0円で使えるキャンペーンを開始!11月22日(日)まで!", "発表日", "2026-11-16", "https://www.linemo.jp/info/press/2026/26111601.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-11-16", "2026-11-22"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭)LINEMO紹介キャンペーンの被紹介者特典として、PayPayポイントに加えて契約事務手数料0円特典が追加!11月22日(日)まで!", "発表日", "2026-11-09", "https://www.linemo.jp/info/press/2026/26110902.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-11-09", "2026-11-22"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭11月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!", "発表日", "2026-11-09", "https://www.linemo.jp/info/press/2026/26110901.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-11-09", "2026-11-15"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭11月第1弾)契約事務手数料が0円になる「契約事務手数料無料キャンペーン(2026年11月1週目開催)」を開始!", "発表日", "2026-11-04", "https://www.linemo.jp/info/press/2026/26110401.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-11-04", "2026-11-08"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭10月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!さらに今なら契約事務手数料が0円!11月3日(火)まで!", "発表日", "2026-10-24", "https://www.linemo.jp/info/press/2026/26102401.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-10-24", "2026-11-03"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭10月第3弾)2カ月間データ容量最大40GBが基本料0円でご利用できるキャンペーンを開始!10月23日(金)まで!", "発表日", "2026-10-17", "https://www.linemo.jp/info/press/2026/26101701.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-10-17", "2026-10-23"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭10月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!", "発表日", "2026-10-10", "https://www.linemo.jp/info/press/2026/26101001.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-10-10", "2026-10-16"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭)LINEMO紹介キャンペーンの被紹介者特典として、PayPayポイントに加えて契約事務手数料0円特典が追加!10月18日(日)まで!", "発表日", "2026-10-05", "https://www.linemo.jp/info/press/2026/26100502.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-10-05", "2026-10-18"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭10月第1弾)持込端末保証が最大3カ月間無料で利用できるキャンペーンを開始!10月9日(金)まで!", "発表日", "2026-10-05", "https://www.linemo.jp/info/press/2026/26100501.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-10-05", "2026-10-09"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭9月第3弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!さらに今なら契約事務手数料が0円!10月4日(日)まで!", "発表日", "2026-09-19", "https://www.linemo.jp/info/press/2026/26091901.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-09-19", "2026-10-04"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭9月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!", "発表日", "2026-09-14", "https://www.linemo.jp/info/press/2026/26091401.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-09-14", "2026-09-18"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭9月第1弾)「セキュリティパックプレミアム(L)3カ月無料キャンペーン(2026年9月開催)」を開始!9月13日(日)まで!", "発表日", "2026-09-07", "https://www.linemo.jp/info/press/2026/26090702.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-09-07", "2026-09-13"], [["LINEMO", "施策", "LINEMOを最大3カ月間無料でお試しできるお得なキャンペーンを開始!10月31日(土)まで!", "発表日", "2026-09-01", "https://www.linemo.jp/info/press/2026/26090101.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-09-01", "2026-10-31"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭8月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!さらに今なら契約事務手数料が0円!9月6日(日)まで!", "発表日", "2026-08-24", "https://www.linemo.jp/info/press/2026/26082401.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-08-24", "2026-09-06"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭8月第3弾)3カ月間データ10GB増量キャンペーンを開始します!8月23日(日)まで!", "発表日", "2026-08-17", "https://www.linemo.jp/info/press/2026/26081702.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-08-17", "2026-08-23"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭8月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始! 8月16日(日)まで!", "発表日", "2026-08-10", "https://www.linemo.jp/info/press/2026/26081001.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-08-10", "2026-08-16"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭8月第1弾)契約事務手数料が0円になる「契約事務手数料無料キャンペーン(2026年8月1週目開催)」を開始!", "発表日", "2026-08-03", "https://www.linemo.jp/info/press/2026/26080301.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-08-03", "2026-08-09"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭7月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!さらに今なら契約事務手数料が0円!8月2日(日)まで!", "発表日", "2026-07-27", "https://www.linemo.jp/info/press/2026/26072701.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-07-27", "2026-08-02"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭7月第3弾)「LINEMOベストプランV」が2カ月間月額0円で使えるキャンペーンを開始!7月26日(日)まで!", "発表日", "2026-07-20", "https://www.linemo.jp/info/press/2026/26072001.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-07-20", "2026-07-26"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭7月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始! 7月19日(日)まで!", "発表日", "2026-07-13", "https://www.linemo.jp/info/press/2026/26071301.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-07-13", "2026-07-19"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭7月第1弾)2カ月間データ10GB増量キャンペーンを開始します!7月12日(日)まで!", "発表日", "2026-07-06", "https://www.linemo.jp/info/press/2026/26070601.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-07-06", "2026-07-12"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭6月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始!さらに今なら契約事務手数料が0円!7月5日(日)まで!", "発表日", "2026-06-22", "https://www.linemo.jp/info/press/2026/26062201.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-06-22", "2026-07-05"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭6月第3弾)「LINEMOベストプランV」が2カ月間月額0円で使えるキャンペーンを開始!6月21日(日)まで!", "発表日", "2026-06-15", "https://www.linemo.jp/info/press/2026/26061501.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-06-15", "2026-06-21"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭6月第2弾)2カ月間データ10GB増量キャンペーンを開始します!6月14日(日)まで!", "発表日", "2026-06-08", "https://www.linemo.jp/info/press/2026/26060801.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-06-08", "2026-06-14"], [["LINEMO", "施策", "(LINEMO5周年大週穫祭6月第1弾)「留守電パック+セキュリティパックプレミアム(L)3カ月無料キャンペーン(2026年6月開催)」を開始!6月7日(日)まで!", "発表日", "2026-06-01", "https://www.linemo.jp/info/press/2026/26060104.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-06-01", "2026-06-07"], [["LINEMO", "施策", "(LINEMO週穫祭5月第3弾)最大20,000円相当 プレゼント!PayPay 増額キャンペーンを開始します!5月31日(日)まで!", "発表日", "2026-05-25", "https://www.linemo.jp/info/press/2026/26052502.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-05-25", "2026-05-31"], [["LINEMO", "施策", "(LINEMO週穫祭5月第2弾)「LINEMOベストプランV」が2カ月間月額0円で使えるキャンペーンを開始!5月24日(日)まで!", "発表日", "2026-05-18", "https://www.linemo.jp/info/press/2026/26051801.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-05-18", "2026-05-24"], [["LINEMO", "施策", "「LINEMO週穫祭 春奈とやす子のハルナツGO!GO!キャンペーン」を開催!", "発表日", "2026-05-11", "https://www.linemo.jp/info/press/2026/26051101.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-05-11", "2026-05-17"], [["LINEMO", "施策", "(LINEMO週穫祭4月第4弾)「PayPay増額キャンペーン」を開始します! さらに今なら契約事務手数料が無料!5月10日(日)まで!", "発表日", "2026-04-27", "https://www.linemo.jp/info/press/2026/26042701.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-04-27", "2026-05-10"], [["LINEMO", "施策", "(LINEMO週穫祭4月第3弾)「LINEMOベストプランV」が1カ月間月額0円で使えるキャンペーンを開始!4月26日(日)まで!", "発表日", "2026-04-20", "https://www.linemo.jp/info/press/2026/26042001.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-04-20", "2026-04-26"], [["LINEMO", "施策", "(LINEMO週穫祭4月第2弾)データ10GB増量キャンペーンを開始します!4月19日(日)まで!!", "発表日", "2026-04-13", "https://www.linemo.jp/info/press/2026/26041301.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-04-13", "2026-04-19"], [["LINEMO", "施策", "銀魂オリジナルグッズが990名さまに当たる|LINEMO契約者は当選確率10倍アップ|「LINEMO週穫祭 銀魂総動員コラボキャンペーン第3弾」", "発表日", "2026-04-06", "https://www.linemo.jp/info/press/2026/26040601.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-04-06", "2026-04-12"], [["LINEMO", "施策", "(LINEMO週穫祭3月第4弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始します!さらに今なら契約事務手数料が無料!4月5日(日)まで!", "発表日", "2026-03-23", "https://www.linemo.jp/info/press/2026/26032301.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-03-23", "2026-04-05"], [["LINEMO", "施策", "(LINEMO週穫祭3月第3弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始します!3月22日(日)まで!", "発表日", "2026-03-16", "https://www.linemo.jp/info/press/2026/26031601.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-03-16", "2026-03-22"], [["LINEMO", "施策", "(LINEMO週穫祭3月第2弾)PayPay増額キャンペーンを開始します! さらに今なら契約事務手数料が無料!3月15日(日)まで!", "発表日", "2026-03-09", "https://www.linemo.jp/info/press/2026/26030901.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-03-09", "2026-03-15"], [["LINEMO", "施策", "銀魂オリジナルグッズが990名さまに当たる|LINEMO契約者は当選確率10倍アップ|「LINEMO週穫祭 銀魂総動員コラボキャンペーン第2弾」", "発表日", "2026-03-02", "https://www.linemo.jp/info/press/2026/26030201.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-03-02", "2026-03-08"], [["LINEMO", "施策", "(LINEMO週穫祭2月第4弾)最大20,000円相当のPayPayポイントをプレゼントする「PayPay増額キャンペーン」および「3カ月間データ増量キャンペーン」を開始!3月1日(日)まで!", "発表日", "2026-02-23", "https://www.linemo.jp/info/press/2026/26022301.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-02-23", "2026-03-01"], [["LINEMO", "施策", "(LINEMO週穫祭2月第3弾)「LINEMOベストプランV」が3カ月間月額0円で使えるキャンペーンを開始!2月22日(日)まで!", "発表日", "2026-02-16", "https://www.linemo.jp/info/press/2026/26021601.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-02-16", "2026-02-22"], [["LINEMO", "施策", "(LINEMO週穫祭2月第2弾)最大20,000円相当プレゼント!PayPay 増額キャンペーンを開始します!2月15日(日)まで!", "発表日", "2026-02-09", "https://www.linemo.jp/info/press/2026/26020901.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-02-09", "2026-02-15"], [["LINEMO", "施策", "(LINEMO週穫祭2月第1弾)「留守電パック」「セキュリティパックプレミアム(L)」が無料で使えるキャンペーンを開始!2月8日(日)まで!", "発表日", "2026-02-02", "https://www.linemo.jp/info/press/2026/26020201.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-02-02", "2026-02-08"], [["LINEMO", "施策", "(LINEMO週穫祭1月第3弾)PayPay増額キャンペーンを開始します! さらに今なら契約事務手数料が無料!2月1日(日)まで!", "発表日", "2026-01-26", "https://www.linemo.jp/info/press/2026/26012601.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-01-26", "2026-02-01"], [["LINEMO", "施策", "(LINEMO週穫祭1月第2弾)「LINEMOベストプランV」が2カ月間月額0円で使えるキャンペーンを開始!1月25日(日)まで!", "発表日", "2026-01-19", "https://www.linemo.jp/info/press/2026/26011901.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-01-19", "2026-01-25"], [["LINEMO", "施策", "LINEMO週穫祭|1月は「LINEMO週穫祭 2026年は午年!“うま”くいくキャンペーン」を開催!", "発表日", "2026-01-13", "https://www.linemo.jp/info/press/2026/26011301.html", "告知見出しから分類。掲載元で当時の条件を確認。", "https://www.linemo.jp/info/common/json/press_2026.json"], "2026-01-13", "2026-02-08"]].map(([k,s,e])=>[JSON.stringify(k),[s,e]]));
 for(const row of index12){
   const span=periods20.get(JSON.stringify(row));
   if(span){row[3]="掲載期間";row[4]=span[1];row[6]=span[0];}
 }
 index12.push(...[["au", "施策", "U18ギガ増量キャンペーン", "掲載期間", "2026-05-31", "https://www.au.com/mobile/charge/smartphone/plan/u18value/", "2025-12-01", "https://www.au.com/mobile/charge/smartphone/plan/u18value/"], ["IIJmio", "施策", "大容量プラン 月額割引キャンペーン（発表時）", "掲載期間", "2024-03-31", "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "2024-03-01", "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf"], ["IIJmio", "施策", "大容量プラン データ増量キャンペーン（発表時）", "掲載期間", "2024-03-31", "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "2024-03-01", "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf"], ["LINEMO", "施策", "留守電パック 3ヶ月無料キャンペーン（2022年開始分）", "掲載期間", "2023-01-31", "https://www.linemo.jp/campaign/option-3months-campaign/pdf/answering_pack.pdf", "2022-12-22", "https://www.linemo.jp/campaign/option-3months-campaign/pdf/answering_pack.pdf"], ["mineo", "施策", "春のマイネオ割 第2弾（マイピタ50GB）", "掲載期間", "2025-06-03", "https://king.mineo.jp/staff_blogs/2753", "2025-03-13", "https://king.mineo.jp/staff_blogs/2753"], ["au", "施策", "au Starlink Direct 他社回線向け提供開始時の6カ月無料", "掲載期間", "2025-06-30", "https://newsroom.kddi.com/news/detail/kddi_nr-562_3846.html", "2025-05-07", "https://newsroom.kddi.com/news/detail/kddi_nr-562_3846.html"], ["HISモバイル", "施策", "自由自在3.0 発表記念エントリーパッケージ特価", "掲載期間", "2026-09-16", "https://his-mobile.com/news20260828-2.html", "2026-08-28", "https://his-mobile.com/news20260828-2.html"], ["HISモバイル", "施策", "自由自在スーパープラン登場記念 契約事務手数料キャッシュバック", "掲載期間", "2023-07-31", "https://his-mobile.com/news20230606.html", "2023-06-06", "https://his-mobile.com/news20230606.html"], ["docomo", "施策", "eximo×Amazonプライム 1,000ポイント", "掲載期間", "2024-05-31", "https://ssw.web.docomo.ne.jp/prime/campaign/eximo_202405/", "2024-05-01", "https://ssw.web.docomo.ne.jp/prime/campaign/eximo_202405/"], ["docomo", "施策", "Jリーグ ファン・サポーター還元 第1弾 5,000ポイント", "掲載期間", "2025-11-30", "https://www.docomo.ne.jp/binary/pdf/info/news_release/topics_250926_f1.pdf", "2025-09-26", "https://www.docomo.ne.jp/binary/pdf/info/news_release/topics_250926_f1.pdf"], ["docomo", "施策", "ドコモ×Netflix 春のポイント大還元祭", "掲載期間", "2026-03-31", "https://www.docomo.ne.jp/binary/pdf/info/news_release/topics_260116_f1.pdf", "2026-01-16", "https://www.docomo.ne.jp/binary/pdf/info/news_release/topics_260116_f1.pdf"], ["docomo", "施策", "ドコモ×Netflix メェ～っちゃおトクなキャンペーン 2026-2027", "掲載期間", "2027-02-28", "https://www.docomo.ne.jp/binary/pdf/info/news_release/topics_261130_s1.pdf", "2026-12-01", "https://www.docomo.ne.jp/binary/pdf/info/news_release/topics_261130_s1.pdf"], ["ahamo", "施策", "DIALOGUE+ × ahamo（エントリー期間）", "掲載期間", "2022-10-31", "https://ahamo.com/special/dialogue/", "2022-10-14", "https://ahamo.com/special/dialogue/"], ["ahamo", "施策", "GENIC × ahamo（エントリー期間）", "掲載期間", "2022-09-23", "https://ahamo.com/special/genic/", "2022-09-02", "https://ahamo.com/special/genic/"], ["ahamo", "施策", "にじさんじ 第5弾 × ahamo（エントリー期間）", "掲載期間", "2023-06-25", "https://ahamo.com/special/nijisanji07/", "2023-06-01", "https://ahamo.com/special/nijisanji07/"], ["ahamo", "施策", "にじさんじ 第4弾 × ahamo（エントリー期間）", "掲載期間", "2023-03-20", "https://ahamo.com/special/nijisanji05/", "2023-03-01", "https://ahamo.com/special/nijisanji05/"], ["ahamo", "施策", "オモコロ × ahamo（エントリー期間）", "掲載期間", "2024-02-26", "https://ahamo.com/special/omocoro02/?x1=othersitecontenttext240212omocorobros", "2024-02-12", "https://ahamo.com/special/omocoro02/?x1=othersitecontenttext240212omocorobros"], ["ahamo", "施策", "マユリカ × ahamo（エントリー期間）", "掲載期間", "2024-06-26", "https://ahamo.com/special/mayurika/", "2024-06-10", "https://ahamo.com/special/mayurika/"], ["ahamo", "施策", "ギガでおなかいっぱいキャンペーン", "掲載期間", "2024-02-29", "https://ahamo.com/special/oomoricampaign03/", "2024-02-01", "https://ahamo.com/special/oomoricampaign03/"], ["ahamo", "施策", "アゲちゃうWeeeek2024春の陣 第2弾", "掲載期間", "2024-05-31", "https://ahamo.com/special/agecyauweeeek7/", "2024-05-01", "https://ahamo.com/special/agecyauweeeek7/"], ["ahamo", "施策", "アゲちゃうWeeeek2024夏の陣 第2弾", "掲載期間", "2024-09-30", "https://ahamo.com/special/agecyauweeeek9/", "2024-09-01", "https://ahamo.com/special/agecyauweeeek9/"], ["LIBMO", "施策", "5,000TLCポイントプレゼント（初回）", "掲載期間", "2022-07-15", "https://www.tnc.ne.jp/libmo/campaign/5000point_present/", "2022-06-24", "https://www.tnc.ne.jp/libmo/campaign/5000point_present/"], ["だれでもモバイル", "施策", "11月新規契約 2,000円分ポイント還元", "掲載期間", "2026-11-30", "https://daredemomobile.com/cp202609/", "2026-11-01", "https://daredemomobile.com/cp202609/"], ["ahamo", "施策", "大盛り先行エントリー 2,000ポイント（エントリー期間）", "掲載期間", "2022-06-08", "https://www.docomo.ne.jp/info/news_release/2022/06/06_01.html", "2022-03-23", "https://www.docomo.ne.jp/info/news_release/2022/06/06_01.html"], ["docomo", "施策", "「爆アゲ Apple One」開始記念キャンペーン", "掲載期間", "2026-03-31", "https://www.docomo.ne.jp/info/news_release/2026/02/16_00.html", "2026-02-26", "https://www.docomo.ne.jp/info/news_release/2026/02/16_00.html"], ["docomo", "施策", "Amazonアカウント連携 買い物で抽選10万ポイント", "掲載期間", "2024-05-31", "https://www.docomo.ne.jp/info/news_release/2024/04/10_00.html", "2024-04-10", "https://www.docomo.ne.jp/info/news_release/2024/04/10_00.html"], ["docomo", "施策", "ドコモからAmazonプライム登録で200ポイント", "掲載期間", "2024-05-31", "https://www.docomo.ne.jp/info/news_release/2024/04/10_00.html", "2024-04-11", "https://www.docomo.ne.jp/info/news_release/2024/04/10_00.html"], ["LIBMO", "施策", "かけ放題割引キャンペーン", "資料記載日", "2025-02-05", "https://www.tnc.ne.jp/libmo/campaign/call_discount/", "音声SIM新規と対象定額の同時申込。最大3カ月間月550円割引。終了日は要確認。", "https://www.tnc.ne.jp/libmo/campaign/call_discount/"], ["ahamo", "施策", "ahamo ポイ活 dポイント還元率増量（当初発表）", "資料記載日", "2024-04-01", "https://www.docomo.ne.jp/info/news_release/2024/03/21_00.html", "大盛り・ポイ活オプションと対象のd払い決済。開始時資料では10%。上限と後日の改定を確認。", "https://www.docomo.ne.jp/info/news_release/2024/03/21_00.html"], ["au", "施策", "au U18応援キャンペーン", "資料記載日", "2026-12-01", "https://www.au.com/support/faq/details/00/0000/000033/pg00003372/", "5〜18歳の期間内のU18バリュープラン申込。既加入者の扱い・終了日は原典を確認。", "https://www.au.com/support/faq/details/00/0000/000033/pg00003372/"], ["docomo", "施策", "eximo ポイ活 10%ポイント還元キャンペーン（発表時）", "資料記載日", "2024-08-01", "https://www.docomo.ne.jp/info/news_release/2024/07/31_01.html", "当初発表。対象決済・上限・条件変更・終了時期を確認。", "https://www.docomo.ne.jp/info/news_release/2024/07/31_01.html"], ["NUROモバイル", "施策", "NEOプラン お乗り換え特典（発表時）", "資料記載日", "2021-12-01", "https://prtimes.jp/a/?c=196&f=d196-1329-6859c84a94874606f2d1eb887f772b3c.pdf&r=1329", "20GBのMNP。利用開始月を除く12カ月間550円引き。エントリーパッケージ対象外。併用条件に注意。", "https://prtimes.jp/a/?c=196&f=d196-1329-6859c84a94874606f2d1eb887f772b3c.pdf&r=1329"], ["HISモバイル", "施策", "複数回線同時のお申込みで 最大8,250円キャッシュバック!", "保存日（UTC）", "2022-09-24", "https://web.archive.org/web/20220924230332id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["HISモバイル", "施策", "皆得キャンペーン", "保存日（UTC）", "2022-09-24", "https://web.archive.org/web/20220924230332id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["HISモバイル", "施策", "スマホ端末買取金額UPキャンペーン9/30まで", "保存日（UTC）", "2022-09-24", "https://web.archive.org/web/20220924230332id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["HISモバイル", "施策", "レンタルWi-Fi 手数料キャッシュバック", "保存日（UTC）", "2022-09-24", "https://web.archive.org/web/20220924230332id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["HISモバイル", "施策", "光回線同時契約キャンペーン", "保存日（UTC）", "2022-09-24", "https://web.archive.org/web/20220924230332id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["HISモバイル", "施策", "HISモバイルご契約特典!旅行特別ご優待!国内航空券+ホテルご予約時に使える最大3000円引クーポン", "保存日（UTC）", "2022-09-24", "https://web.archive.org/web/20220924230332id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["HISモバイル", "施策", "【法人のお客様】 ステッププラン【データ利用料が初月無料!】", "保存日（UTC）", "2022-09-24", "https://web.archive.org/web/20220924230332id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["UQ mobile", "施策", "UQ mobileオンラインショップ限定キャンペーン(SIMのりかえ特典)", "保存日（UTC）", "2022-10-12", "https://web.archive.org/web/20221012025239id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "UQ mobileオンラインショップ限定キャンペーン(新規契約特典)", "保存日（UTC）", "2022-10-12", "https://web.archive.org/web/20221012025239id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "2021年9月2日(木)~受付開始! 「くりこしプラン +5G」へのプラン変更でデータ容量プレゼント!", "保存日（UTC）", "2022-10-12", "https://web.archive.org/web/20221012025239id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "UQ→au乗りかえ特典! UQモバイル→au移行プログラム auに超おトクにのりかえ!", "保存日（UTC）", "2022-10-12", "https://web.archive.org/web/20221012025239id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "UQスマホおトク割", "保存日（UTC）", "2022-10-12", "https://web.archive.org/web/20221012025239id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "SIM変更手数料がおトク!", "保存日（UTC）", "2022-10-12", "https://web.archive.org/web/20221012025239id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "くりこしプラン 最大1ヵ月無料キャンペーン", "保存日（UTC）", "2022-10-12", "https://web.archive.org/web/20221012025239id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "スマホプラン データ増量キャンペーン", "保存日（UTC）", "2022-10-12", "https://web.archive.org/web/20221012025239id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "auにお乗り換えされるお客様限定特典", "保存日（UTC）", "2022-10-12", "https://web.archive.org/web/20221012025239id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "ファミゼロ学割", "保存日（UTC）", "2022-10-12", "https://web.archive.org/web/20221012025239id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "UQゼロ学割", "保存日（UTC）", "2022-10-12", "https://web.archive.org/web/20221012025239id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "スマホデビュー応援キャンペーン", "保存日（UTC）", "2022-10-12", "https://web.archive.org/web/20221012025239id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["SoftBank", "施策", "オンライン限定特典!!iPhone14シリーズも対象!対象機種に他社からのりかえすると端末代金が最大21,600円割引(税込)", "保存日（UTC）", "2022-11-04", "https://web.archive.org/web/20221104182402id_/https://www.softbank.jp/mobile/campaigns/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.softbank.jp/mobile/campaigns/"], ["SoftBank", "施策", "3G買い替えキャンペーン 3Gガラケーの方はスマホ超特価!", "保存日（UTC）", "2022-11-04", "https://web.archive.org/web/20221104182402id_/https://www.softbank.jp/mobile/campaigns/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.softbank.jp/mobile/campaigns/"], ["UQ mobile", "施策", "UQ mobile オンラインショップ限定 SIMのりかえキャンペーン", "保存日（UTC）", "2023-09-28", "https://web.archive.org/web/20230928042222id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "UQ mobileオンラインショップ限定 新春SIMのりかえキャンペーン", "保存日（UTC）", "2023-09-28", "https://web.archive.org/web/20230928042222id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["HISモバイル", "施策", "格安SIM手数料無料クーポンが当たる!ハッピーハロウィンガチャキャンペーン開催", "保存日（UTC）", "2023-10-27", "https://web.archive.org/web/20231027070050id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["HISモバイル", "施策", "レンタルWi-Fiと格安SIM同時契約で3,300円キャッシュバック!", "保存日（UTC）", "2023-10-27", "https://web.archive.org/web/20231027070050id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["HISモバイル", "施策", "HIS Mobileケアリリース記念!3カ月無料トライアル!", "保存日（UTC）", "2023-10-27", "https://web.archive.org/web/20231027070050id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["HISモバイル", "施策", "法人のお客様限定!決算前新規契約お試しキャンペーン", "保存日（UTC）", "2023-10-27", "https://web.archive.org/web/20231027070050id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["HISモバイル", "施策", "「音声通話プラン for Biz」「データ定額プラン for Biz」はデータ利用料初月無料!", "保存日（UTC）", "2023-10-27", "https://web.archive.org/web/20231027070050id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["SoftBank", "施策", "オンラインショップ割 対象機種にのりかえ(MNP/番号移行)すると機種代金が最大21,984円割引", "保存日（UTC）", "2023-11-03", "https://web.archive.org/web/20231103183828id_/https://www.softbank.jp/mobile/campaigns/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.softbank.jp/mobile/campaigns/"], ["SoftBank", "施策", "お買い物を楽しくおトクに!超PayPay祭 11/1~1/8", "保存日（UTC）", "2023-11-03", "https://web.archive.org/web/20231103183828id_/https://www.softbank.jp/mobile/campaigns/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.softbank.jp/mobile/campaigns/"], ["HISモバイル", "施策", "新プラン提供記念 ココロオドル キャンペーン", "保存日（UTC）", "2024-09-16", "https://web.archive.org/web/20240916104115id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["SoftBank", "施策", "U22オンラインショップ割 22歳以下のお客さまは新規に対象機種をご購入いただくと機種代金を割引中!", "保存日（UTC）", "2024-11-08", "https://web.archive.org/web/20241108050907id_/https://www.softbank.jp/mobile/campaigns/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.softbank.jp/mobile/campaigns/"], ["SoftBank", "施策", "オンラインショップ割 対象機種にのりかえ(MNP/番号移行)すると機種代金が最大43,872円割引", "保存日（UTC）", "2024-11-08", "https://web.archive.org/web/20241108050907id_/https://www.softbank.jp/mobile/campaigns/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.softbank.jp/mobile/campaigns/"], ["UQ mobile", "施策", "UQ mobileから初回加入でDAZN 1カ月無料!", "保存日（UTC）", "2024-11-27", "https://web.archive.org/web/20241127054136id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "YouTube Premium UQ mobileから加入で今なら3カ月無料!! 今すぐ無料体験", "保存日（UTC）", "2024-11-27", "https://web.archive.org/web/20241127054136id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "\\期間限定/テラサ初回加入で60日間無料!​", "保存日（UTC）", "2024-11-27", "https://web.archive.org/web/20241127054136id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "Pixel 8a機種変更おトク割(UQ)", "保存日（UTC）", "2024-11-27", "https://web.archive.org/web/20241127054136id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "機種変更サマーセール!", "保存日（UTC）", "2024-11-27", "https://web.archive.org/web/20241127054136id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "UQ親子応援割", "保存日（UTC）", "2024-11-27", "https://web.archive.org/web/20241127054136id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["HISモバイル", "施策", "はじめてのスマホキャンペーン", "保存日（UTC）", "2025-10-23", "https://web.archive.org/web/20251023201503id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["HISモバイル", "施策", "友達・家族割紹介割キャンペーン", "保存日（UTC）", "2025-10-23", "https://web.archive.org/web/20251023201503id_/https://his-mobile.com/campaign", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://his-mobile.com/campaign"], ["SoftBank", "施策", "親子で入るとおトク!ソフトバンクデビュー割", "保存日（UTC）", "2025-11-13", "https://web.archive.org/web/20251113020056id_/https://www.softbank.jp/mobile/campaigns/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.softbank.jp/mobile/campaigns/"], ["UQ mobile", "施策", "5G MNPおトク割(UQ) 他社からのお乗りけがおトク!", "保存日（UTC）", "2025-11-13", "https://web.archive.org/web/20251113072448id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "UQ mobile オンラインショップ限定!もう1回線お申し込みでおトクキャンペーン", "保存日（UTC）", "2025-11-13", "https://web.archive.org/web/20251113072448id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "Netflix加入で最大20%Pontaポイント還元!", "保存日（UTC）", "2025-11-13", "https://web.archive.org/web/20251113072448id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "Apple Music加入で最大20%Pontaポイント還元!", "保存日（UTC）", "2025-11-13", "https://web.archive.org/web/20251113072448id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "25春iPhone下取り増額キャンペーン", "保存日（UTC）", "2025-11-13", "https://web.archive.org/web/20251113072448id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "Google Pixel 8a購入&応募​で5,300Ponta​ポイントプレゼント", "保存日（UTC）", "2025-11-13", "https://web.archive.org/web/20251113072448id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "Xperia 10 VI機種変更おトク割(UQ)", "保存日（UTC）", "2025-11-13", "https://web.archive.org/web/20251113072448id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "AQUOS オト9キャンペーン", "保存日（UTC）", "2025-11-13", "https://web.archive.org/web/20251113072448id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "らくらくスマートフォン Lite購入でもれなくポイントバック", "保存日（UTC）", "2025-11-13", "https://web.archive.org/web/20251113072448id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "スマホMNPおトク割(UQ)", "保存日（UTC）", "2025-11-13", "https://web.archive.org/web/20251113072448id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "UQ mobileからApple Musicにご加入で、6カ月間無料!​", "保存日（UTC）", "2025-11-13", "https://web.archive.org/web/20251113072448id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["UQ mobile", "施策", "AQUOS sense9 機種変更割引", "保存日（UTC）", "2025-11-13", "https://web.archive.org/web/20251113072448id_/https://www.uqwimax.jp/mobile/cp/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://www.uqwimax.jp/mobile/cp/"], ["povo", "施策", "タウンWiFi by GMOで#ギガ活!!〜 WiFiポイントがギガと交換可能に! 〜", "保存日（UTC）", "2023-10-17", "https://web.archive.org/web/20231017134749id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "他社からお乗り換えで au PAY 残高還元キャンペーン", "保存日（UTC）", "2023-10-17", "https://web.archive.org/web/20231017134749id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "スマホギガトレード100GBプレゼントキャンペーン", "保存日（UTC）", "2023-10-17", "https://web.archive.org/web/20231017134749id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "auスマートパスプレミアム入会でギガゲット!キャンペーン", "保存日（UTC）", "2023-10-17", "https://web.archive.org/web/20231017134749id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "eSIMでの新規加入で、データ使い放題ボーナス(7日間)プレゼントキャンペーン", "保存日（UTC）", "2023-10-17", "https://web.archive.org/web/20231017134749id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "からあげクンとデータがセットでおトクに!+αトッピング データ追加0.5GB(3日間) + からあげクン1個 税込238円", "保存日（UTC）", "2023-10-17", "https://web.archive.org/web/20231017134749id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "2回分の「24時間データ使い放題」の料金で3回分使える!キャンペーン", "保存日（UTC）", "2023-10-17", "https://web.archive.org/web/20231017134749id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "おともだち紹介で「うまい棒 111本」プレゼントキャンペーン", "保存日（UTC）", "2023-10-17", "https://web.archive.org/web/20231017134749id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "DAZN トッピングを買ってギガゲットキャンペーン", "保存日（UTC）", "2023-10-17", "https://web.archive.org/web/20231017134749id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "60GB/150GBトッピング購入者向けキャンペーン", "保存日（UTC）", "2023-10-17", "https://web.archive.org/web/20231017134749id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "1GB30日フリートライアルキャンペーンキャンペーン", "保存日（UTC）", "2023-10-17", "https://web.archive.org/web/20231017134749id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "Pontaパス入会でギガゲット!キャンペーン", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "おともだち紹介キャンペーン", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "対象トッピング購入でPontaポイントもらえる!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "povoへのお乗り換えと、対象トッピングのご購入で、au PAY残高最大10,000円相当(不課税)還元!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "クレカで#ギガ活 powered by Nudge ナッジクレカ利用応援キャンペーン", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "データボーナス5GB(3日間)プレゼント!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "新規加入でデータボーナス100GB(3日間)&抽選でU-NEXTギフトコード 1,100ポイントをプレゼント!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "新規加入でデータボーナス100GB(3日間)&抽選でDMMポイント500ポイントをプレゼント!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "新規加入でデータボーナス222GB(3日間)&抽選でAmazonギフトカード 500円分プレゼント!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "新規加入でデータボーナス321GB(3日間)プレゼント!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "あと払い(ペイディ)で「データ追加3GB(30日間)」トッピングを購入すると全額キャッシュバック!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "データ追加1GB(7日間)トッピング実質無料キャンペーン!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "新規加入でデータボーナス5GB(3日間)&抽選でCoke ON® ドリンクチケット※プレゼント!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "ローソン新規加入キャンペーン!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "povo2.0新規加入時にキャンペーンコード「23POKO」を入力した方に、データ使い放題(3日間)をプレゼント!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "Coke ONドリンクチケットとデータがセットでおトクに!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "キャンペーン期間中に対象のデータトッピング購入で、最大25GB増量!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "からあげクンとデータがセットでおトクに!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"], ["povo", "施策", "ピッコマのポイントとデータがセットでおトク!", "保存日（UTC）", "2024-11-12", "https://web.archive.org/web/20241112133546id_/https://povo.jp/campaign/", "公式キャンペーン一覧に掲載。受付期間・適用条件は要確認。", "https://povo.jp/campaign/"]]);
}

{
 for (const r of [{"c": "ahamo", "n": "ahamo", "start": "2021-03-26", "end": "", "refs": [57, 1, 67, 95, 82, "https://ahamo.com/plan/", "https://web.archive.org/web/20210326142427id_/https://ahamo.com/"], "versions": [["2021-03-26", [[20, 2970]]], ["2024-10-01", [[30, 2970]]], ["2026-12-01", [[40, 3135], [60, 4125], [120, 5115]]]], "speed": "最大1Mbps", "call": "5分まで無料、以降22円 / 30秒", "opts": [["かけ放題", 1100]], "note": "2026年12月から上限設定に注意。11月1日時点の契約者は大盛り契約者を除き初期上限40GB。大盛りは11月末終了。 2021年3月26日保存の公式サイトで新規・MNPの申込案内を確認。先行エントリーは別手続き。", "table10": {"tiers": [[40, 3135], [60, 4125], [120, 5115]], "u": "https://ahamo.com/plan/", "d": "2026-12-30"}, "guides17": [["2022年6月9日から2026年11月30日まで。2026年12月の改定で自動廃止。", "https://www.docomo.ne.jp/info/news_release/2022/06/06_01.html"], ["2026年2月25日から留守番電話・キャッチホンを提供。ドコモの音声オプション定額料割引は引き継ぎません。変更月の扱いは要確認。", "https://ahamo.com/news/ima1bh000000eifd.html"]], "extras17": [["大盛り（＋80GB）", 1980], ["留守番電話", 330], ["キャッチホン", 220]], "available20": "2021-03-26"}, {"c": "LINEMO", "n": "LINEMOベストプラン", "start": "2024-07-30", "end": "", "refs": [13, 2, "https://www.linemo.jp/campaign/invitation_202407/notice_202407/", "https://www.linemo.jp/campaign/free_call2/pdf/free_call2.pdf?20240723=#page=1"], "versions": [["2024-07-30", [[3, 990], [10, 2090]]]], "call": "22円 / 30秒", "speed": "最大300kbps、15GB超で128kbps", "opts": [["通話準定額（5分）", 550], ["通話定額", 1650]], "guides17": [["転送時の発信料は別途確認。", "https://www.linemo.jp/service/pdf/answering_pack.pdf"], ["留守電パックは2022年10月4日提供開始。新規同時申込、加入後はMy Menuから。", "https://www.linemo.jp/info/press/2022/22092901.html"]], "extras17": [["留守電パック", 220]], "open": "2024-07-30", "note": "新規申込受付開始の告知を確認。 通話オプション割引2は対象プランに初加入した月から7か月目まで月550円引き。プラン変更は同月エントリー等の追加条件あり。"}, {"c": "docomo", "n": "eximo", "start": "2023-07-01", "end": "2025-06-04", "refs": [0.2, 0.1, 67, "https://web.archive.org/web/20230628170733id_/https://www.docomo.ne.jp/charge/eximo/"], "versions": [["2023-07-01", [[1, 4565], [3, 5665], [0, 7315]]], ["2026-12-01", [[1, 5115], [3, 6215], [0, 7865]]]], "call": "22円 / 30秒", "opts": [["5分通話無料", 880], ["かけ放題", 1980]], "disc": [["ドコモ光 または home 5G セット割", 1100], ["dカードお支払割", 187], ["みんなドコモ割（3回線以上）", 1100]], "note": "spモード込み。ファミリー割引グループ内の対象通話は無料。 開始前の公式プランページに受付開始日を明記。保存日はUTC。", "keep": true, "autoDay": "2026-12-01", "notice": {"url": "https://www.docomo.ne.jp/info/news_release/2026/09/25_00.html", "dt": "2026-12-01", "delta": 550}, "guides17": [["留守番電話は別途申込。再生時の通話料は別。", "https://www.docomo.ne.jp/service/answer_phone/index.html"], ["キャッチホンは別途申込。", "https://www.docomo.ne.jp/service/catch_phone/"], ["定額料割引は2023年7月以降に対象通話オプションを新規申込、同月に付加サービスも契約する場合。通常月の試算です。定額料が発生しない月・2024年6月以降の翌月適用予約・解約時は原典を確認。", "https://www.docomo.ne.jp/charge/onsei_option/"]], "extras17": [["留守番電話", 330], ["キャッチホン", 220]], "open": "2023-07-01"}, {"c": "docomo", "n": "irumo 0.5GB", "start": "2023-07-01", "end": "2025-06-04", "refs": [45, 0, 67, "https://web.archive.org/web/20230701182437id_/https://irumo.docomo.ne.jp/"], "versions": [["2023-07-01", [[0.5, 550]]], ["2026-12-01", [[0.5, 660]]]], "keep": true, "call": "22円 / 30秒", "opts": [["5分通話無料", 880], ["かけ放題", 1980]], "speed": "最大128kbps（通常時も最大3Mbps・4G）", "disc": [], "autoDay": "2026-12-01", "notice": {"url": "https://www.docomo.ne.jp/info/news_release/2026/09/25_00.html", "dt": "2026-12-01", "delta": 110}, "guides17": [["留守番電話は別途申込。再生時の通話料は別。", "https://www.docomo.ne.jp/service/answer_phone/index.html"], ["キャッチホンは別途申込。", "https://www.docomo.ne.jp/service/catch_phone/"], ["定額料割引は2023年7月以降に対象通話オプションを新規申込、同月に付加サービスも契約する場合。通常月の試算です。定額料が発生しない月・2024年6月以降の翌月適用予約・解約時は原典を確認。", "https://www.docomo.ne.jp/charge/onsei_option/"]], "extras17": [["留守番電話", 330], ["キャッチホン", 220]], "available20": "2023-07-02", "note": " 日本時間7月2日の保存版に申込手続きの案内あり。"}, {"c": "docomo", "n": "irumo 3GB", "start": "2023-07-01", "end": "2025-06-04", "refs": [45, 0, 67, "https://web.archive.org/web/20230701182437id_/https://irumo.docomo.ne.jp/"], "versions": [["2023-07-01", [[3, 2167]]], ["2026-12-01", [[3, 2497]]]], "keep": true, "call": "22円 / 30秒", "opts": [["5分通話無料", 880], ["かけ放題", 1980]], "speed": "最大300kbps", "disc": [["ドコモ光 または home 5G セット割", 1100], ["dカードお支払割", 187]], "autoDay": "2026-12-01", "notice": {"url": "https://www.docomo.ne.jp/info/news_release/2026/09/25_00.html", "dt": "2026-12-01", "delta": 330}, "guides17": [["留守番電話は別途申込。再生時の通話料は別。", "https://www.docomo.ne.jp/service/answer_phone/index.html"], ["キャッチホンは別途申込。", "https://www.docomo.ne.jp/service/catch_phone/"], ["定額料割引は2023年7月以降に対象通話オプションを新規申込、同月に付加サービスも契約する場合。通常月の試算です。定額料が発生しない月・2024年6月以降の翌月適用予約・解約時は原典を確認。", "https://www.docomo.ne.jp/charge/onsei_option/"]], "extras17": [["留守番電話", 330], ["キャッチホン", 220]], "available20": "2023-07-02", "note": " 日本時間7月2日の保存版に申込手続きの案内あり。"}, {"c": "docomo", "n": "irumo 6GB", "start": "2023-07-01", "end": "2025-06-04", "refs": [45, 0, 67, "https://web.archive.org/web/20230701182437id_/https://irumo.docomo.ne.jp/"], "versions": [["2023-07-01", [[6, 2827]]], ["2026-12-01", [[6, 3157]]]], "keep": true, "call": "22円 / 30秒", "opts": [["5分通話無料", 880], ["かけ放題", 1980]], "speed": "最大300kbps", "disc": [["ドコモ光 または home 5G セット割", 1100], ["dカードお支払割", 187]], "autoDay": "2026-12-01", "notice": {"url": "https://www.docomo.ne.jp/info/news_release/2026/09/25_00.html", "dt": "2026-12-01", "delta": 330}, "guides17": [["留守番電話は別途申込。再生時の通話料は別。", "https://www.docomo.ne.jp/service/answer_phone/index.html"], ["キャッチホンは別途申込。", "https://www.docomo.ne.jp/service/catch_phone/"], ["定額料割引は2023年7月以降に対象通話オプションを新規申込、同月に付加サービスも契約する場合。通常月の試算です。定額料が発生しない月・2024年6月以降の翌月適用予約・解約時は原典を確認。", "https://www.docomo.ne.jp/charge/onsei_option/"]], "extras17": [["留守番電話", 330], ["キャッチホン", 220]], "available20": "2023-07-02", "note": " 日本時間7月2日の保存版に申込手続きの案内あり。"}, {"c": "docomo", "n": "irumo 9GB", "start": "2023-07-01", "end": "2025-06-04", "refs": [45, 0, 67, "https://web.archive.org/web/20230701182437id_/https://irumo.docomo.ne.jp/"], "versions": [["2023-07-01", [[9, 3377]]], ["2026-12-01", [[9, 3707]]]], "keep": true, "call": "22円 / 30秒", "opts": [["5分通話無料", 880], ["かけ放題", 1980]], "speed": "最大300kbps", "disc": [["ドコモ光 または home 5G セット割", 1100], ["dカードお支払割", 187]], "autoDay": "2026-12-01", "notice": {"url": "https://www.docomo.ne.jp/info/news_release/2026/09/25_00.html", "dt": "2026-12-01", "delta": 330}, "guides17": [["留守番電話は別途申込。再生時の通話料は別。", "https://www.docomo.ne.jp/service/answer_phone/index.html"], ["キャッチホンは別途申込。", "https://www.docomo.ne.jp/service/catch_phone/"], ["定額料割引は2023年7月以降に対象通話オプションを新規申込、同月に付加サービスも契約する場合。通常月の試算です。定額料が発生しない月・2024年6月以降の翌月適用予約・解約時は原典を確認。", "https://www.docomo.ne.jp/charge/onsei_option/"]], "extras17": [["留守番電話", 330], ["キャッチホン", 220]], "available20": "2023-07-02", "note": " 日本時間7月2日の保存版に申込手続きの案内あり。"}, {"c": "UQ mobile", "n": "コミコミプラン", "start": "2023-06-01", "end": "2024-11-11", "refs": [11, 62, 77, "https://web.archive.org/web/20230530133109id_/https://www.uqwimax.jp/mobile/plan/"], "versions": [["2023-06-01", [[20, 3278]]], ["2025-11-01", [[22, 3498]]]], "call": "10分まで無料、以降22円 / 30秒", "speed": "最大1Mbps", "guides17": [["基本料に含まれる10分通話からの変更額。", "https://www.uqwimax.jp/mobile/plan/option/calling-option-5g/"], ["無料期間を除く通常月額。ミニミニ・くりこしS＋5Gは＋2GB、ほかの対象プランは＋5GB。", "https://www.uqwimax.jp/mobile/plan/option/zouryo/"], ["別申込。コミコミ系3プラン、通話放題・通話放題ライト・通話パック60加入時は無料。最大3カ月無料等の特典は別途確認。", "https://www.uqwimax.jp/mobile/plan/option/denwa-kihon-v/"]], "calls17": [["通話放題", 1100]], "extras17": [["増量オプションⅡ", 550], ["電話きほんパック（V）", 440]], "open": "2023-06-01", "note": " 開始前の公式プランページに受付開始日を明記。保存日はUTC。"}, {"c": "UQ mobile", "n": "ミニミニプラン", "start": "2023-06-01", "end": "2025-06-02", "refs": [11, 12, 77, "https://web.archive.org/web/20230530133109id_/https://www.uqwimax.jp/mobile/plan/"], "versions": [["2023-06-01", [[4, 2365]]], ["2025-11-01", [[5, 2475]]]], "call": "22円 / 30秒", "speed": "最大300kbps", "disc": [["自宅セット割（対象ネット・でんき等）", 1100, "u"], ["家族セット割", 550, "u"], ["au PAY カード払い", 187]], "note": "増量オプションⅡは開始時＋2GBで月550円。 開始前の公式プランページに受付開始日を明記。保存日はUTC。", "guides17": [["パックは国内通話の月間合計最大60分相当。ライトは1回10分。", "https://www.uqwimax.jp/mobile/plan/option/calling-option-5g/"], ["無料期間を除く通常月額。ミニミニ・くりこしS＋5Gは＋2GB、ほかの対象プランは＋5GB。", "https://www.uqwimax.jp/mobile/plan/option/zouryo/"], ["別申込。コミコミ系3プラン、通話放題・通話放題ライト・通話パック60加入時は無料。最大3カ月無料等の特典は別途確認。", "https://www.uqwimax.jp/mobile/plan/option/denwa-kihon-v/"]], "calls17": [["通話パック60", 660], ["通話放題ライト（10分）", 880], ["通話放題", 1980]], "extras17": [["増量オプションⅡ", 550], ["電話きほんパック（V）", 440]], "open": "2023-06-01"}, {"c": "UQ mobile", "n": "トクトクプラン", "start": "2023-06-01", "end": "2025-06-02", "refs": [11, 12, 77, "https://web.archive.org/web/20230530133109id_/https://www.uqwimax.jp/mobile/plan/"], "versions": [["2023-06-01", [[15, 3465]]], ["2025-11-01", [[17, 3685]]]], "call": "22円 / 30秒", "speed": "最大1Mbps", "disc": [["自宅セット割（対象ネット・でんき等）", 1100, "u"], ["家族セット割", 550, "u"], ["au PAY カード払い", 187]], "note": "1GB以下（繰越分含む）は改定前1,188円引き。改定後は1GB以下の料金が改定前比110円増。低利用時の割引は試算外。 開始前の公式プランページに受付開始日を明記。保存日はUTC。", "guides17": [["パックは国内通話の月間合計最大60分相当。ライトは1回10分。", "https://www.uqwimax.jp/mobile/plan/option/calling-option-5g/"], ["無料期間を除く通常月額。ミニミニ・くりこしS＋5Gは＋2GB、ほかの対象プランは＋5GB。", "https://www.uqwimax.jp/mobile/plan/option/zouryo/"], ["別申込。コミコミ系3プラン、通話放題・通話放題ライト・通話パック60加入時は無料。最大3カ月無料等の特典は別途確認。", "https://www.uqwimax.jp/mobile/plan/option/denwa-kihon-v/"]], "calls17": [["通話パック60", 660], ["通話放題ライト（10分）", 880], ["通話放題", 1980]], "extras17": [["増量オプションⅡ", 550], ["電話きほんパック（V）", 440]], "open": "2023-06-01"}, {"c": "LINEMO", "n": "LINEMOベストプランV", "start": "2024-07-30", "end": "", "refs": [13, 2, 13.1, 58, "https://www.linemo.jp/campaign/invitation_202407/notice_202407/", "https://www.linemo.jp/campaign/free_call2/pdf/free_call2.pdf?20240723=#page=1"], "versions": [["2024-07-30", [[20, 2970], [30, 3960]]], ["2025-02-01", [[30, 2970]]]], "call": "5分まで無料、以降22円 / 30秒", "speed": "最大1Mbps、45GB超で128kbps", "opts": [["通話定額", 1100]], "note": "2024年11月～2025年1月は20GB超で990円割引施策あり。MNP・新規等の初月は例外。試算は通常料金。 新規申込受付開始の告知を確認。 通話オプション割引2は対象プランに初加入した月から7か月目まで月550円引き。プラン変更は同月エントリー等の追加条件あり。", "guides17": [["転送時の発信料は別途確認。", "https://www.linemo.jp/service/pdf/answering_pack.pdf"], ["留守電パックは2022年10月4日提供開始。新規同時申込、加入後はMy Menuから。", "https://www.linemo.jp/info/press/2022/22092901.html"]], "extras17": [["留守電パック", 220]], "open": "2024-07-30"}, {"c": "LINEMO", "n": "ミニプラン", "start": "2021-07-15", "end": "2024-07-29", "refs": [88, 114, "https://www.linemo.jp/end_service/plan/minisumaho_plan/", "https://www.linemo.jp/campaign/linemo_detamon_202103/pdf/telephone_optioncpn01_20230529.pdf?240326=#page=1", "https://www.linemo.jp/info/press/2023/23052901.html"], "versions": [["2021-07-15", [[3, 990]]]], "speed": "最大300kbps", "call": "22円 / 30秒", "note": "受付は2024/7/29 21:59まで。 基本通話料と定額の適用開始月、日割りを確認。 通話オプション割引は2023年7月3日までの対象契約で契約月から13か月、550円引き。 7月4日以降の対象契約は7か月目まで。新規・MNP・番号移行が対象。", "guides17": [["転送時の発信料は別途確認。", "https://www.linemo.jp/service/pdf/answering_pack.pdf"], ["留守電パックは2022年10月4日提供開始。新規同時申込、加入後はMy Menuから。", "https://www.linemo.jp/info/press/2022/22092901.html"]], "extras17": [["留守電パック", 220]], "opts": [["通話準定額（5分）", 550], ["通話定額", 1650]]}, {"c": "povo", "n": "povo2.0", "start": "2021-09-29", "end": "", "refs": [25, 25.1, "https://news.kddi.com/kddi/corporate/newsrelease/2021/09/27/5433.html", "https://web.archive.org/web/20210929084005id_/https://povo.jp/"], "versions": [["2021-09-29", [[null, 0]]]], "cap": "基本 0GB", "note": "基本料金0円。通話・トッピング別。データ追加の例は1GB（7日）390円、3GB（30日）990円、5GB（30日）1,380円、30GB（30日）2,780円、60GB（365日）13,200円。期間制で月額・年額の試算外。現在の掲載例で、過去の販売期間は原典を参照。 開始時刻は2021年9月29日午前9時。専用アプリで申込。povo1.0の同日受付終了と区別。", "noYear": true, "guides17": [["通話＋データ専用。継続購入の通話トッピング。", "https://povo.jp/spec/detail/"], ["通話＋データ専用。", "https://povo.jp/spec/detail/"]], "calls17": [["5分以内通話かけ放題", 550], ["通話かけ放題", 1650]], "extras17": [["留守番電話サービス", 330]], "available20": "2021-09-29"}, {"c": "日本通信SIM", "n": "合理的 みんなのプラン", "start": "2021-06-03", "end": "", "refs": [21, "https://www.j-com.co.jp/news/2301.html", "https://www.j-com.co.jp/news/info_20230428.html", "https://www.j-com.co.jp/news/2408.html", "https://www.nihontsushin.com/"], "versions": [["2021-06-03", [[6, 1390]]], ["2023-04-28", [[10, 1390]]], ["2024-09-30", [[20, 1390]]]], "note": "2023年4月28日に6GBから10GB、2024年9月30日に20GBへ既存回線も自動増量。5分かけ放題オプションへの無料変更は2023年4月28日から。 通話かけ放題の受付初日は要確認。月70分無料から5分かけ放題へ無料で切り替える選択肢は2023年4月28日開始。", "revision": true, "table10": {"tiers": [[20, 1390]], "u": "https://www.nihontsushin.com/", "d": "2026-12-30"}, "guides17": [["5分と月70分は選択制。初期設定は月70分。", "https://nihontsushin.com/support/support_option_callflat.html"], ["音声SIM用。いずれも申込が必要。", "https://www.nihontsushin.com/support/support_option_voice.html"]], "calls17": [["通話5分かけ放題", 0], ["月70分無料通話", 0], ["通話かけ放題", 1600]], "extras17": [["留守番電話", 330], ["キャッチホン", 220]]}, {"c": "IIJmio", "n": "ギガプラン 35GB", "start": "2024-03-01", "end": "", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "versions": [["2024-03-01", [[30, 2700]]], ["2025-03-01", [[35, 2400]]]], "note": "音声SIM。利用開始月は日割り。SIM発行料など別途。 2022年3〜4月に通話定額を申し込んだ対象者は開始月から13か月間月410円引き（試算外）。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。 新規申込窓口は公式Web・即日開通カウンター等。2024年3月1日から新規契約が対象の増量特典あり。先行受付の有無は未確認。", "keep": true, "changingName": true, "guides17": [["音声回線用。長時間の通話は自動切断の場合あり。", "https://help.iijmio.jp/answer/602dc50207f19b0012186f09/"], ["音声通話SIM用。転送でんわは月額無料。", "https://help.iijmio.jp/answer/60370db868b6360011ac5a4a/"], ["追加データ量は1GBあたり220円。当月末まで有効。都度購入のため月額に含めません。", "https://help.iijmio.jp/answer/6b16672bb9f51905e0e3ea5f/"]], "calls17": [["通話定額5分＋", 500], ["通話定額10分＋", 700], ["かけ放題＋", 1400]], "extras17": [["留守番電話", 330]], "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン 45GB", "start": "2024-03-01", "end": "", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "versions": [["2024-03-01", [[40, 3300]]], ["2025-03-01", [[45, 3300]]]], "note": "音声SIM。利用開始月は日割り。SIM発行料など別途。 2022年3〜4月に通話定額を申し込んだ対象者は開始月から13か月間月410円引き（試算外）。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。 新規申込窓口は公式Web・即日開通カウンター等。2024年3月1日から新規契約が対象の増量特典あり。先行受付の有無は未確認。", "keep": true, "changingName": true, "guides17": [["音声回線用。長時間の通話は自動切断の場合あり。", "https://help.iijmio.jp/answer/602dc50207f19b0012186f09/"], ["音声通話SIM用。転送でんわは月額無料。", "https://help.iijmio.jp/answer/60370db868b6360011ac5a4a/"], ["追加データ量は1GBあたり220円。当月末まで有効。都度購入のため月額に含めません。", "https://help.iijmio.jp/answer/6b16672bb9f51905e0e3ea5f/"]], "calls17": [["通話定額5分＋", 500], ["通話定額10分＋", 700], ["かけ放題＋", 1400]], "extras17": [["留守番電話", 330]], "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン 55GB", "start": "2024-03-01", "end": "", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "versions": [["2024-03-01", [[50, 3900]]], ["2025-03-01", [[55, 3900]]]], "note": "音声SIM。利用開始月は日割り。SIM発行料など別途。 2022年3〜4月に通話定額を申し込んだ対象者は開始月から13か月間月410円引き（試算外）。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。 新規申込窓口は公式Web・即日開通カウンター等。2024年3月1日から新規契約が対象の増量特典あり。先行受付の有無は未確認。", "keep": true, "changingName": true, "guides17": [["音声回線用。長時間の通話は自動切断の場合あり。", "https://help.iijmio.jp/answer/602dc50207f19b0012186f09/"], ["音声通話SIM用。転送でんわは月額無料。", "https://help.iijmio.jp/answer/60370db868b6360011ac5a4a/"], ["追加データ量は1GBあたり220円。当月末まで有効。都度購入のため月額に含めません。", "https://help.iijmio.jp/answer/6b16672bb9f51905e0e3ea5f/"]], "calls17": [["通話定額5分＋", 500], ["通話定額10分＋", 700], ["かけ放題＋", 1400]], "extras17": [["留守番電話", 330]], "available20": "2024-03-01"}, {"c": "HISモバイル", "n": "自由自在2.0 1GB", "start": "2024-09-05", "end": "", "refs": [23, 48.1, "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290", "https://web.archive.org/web/20240926140833id_/https://his-mobile.com/domestic/service/jiyujizai290", "https://his-mobile.com/news20240904.html"], "versions": [["2024-09-05", [[1, 550]]]], "call": "9円 / 30秒", "note": "初日は15時から。1GB契約で100MB未満なら280円。20・30GBは6分かけ放題付き。追加1GB 200円。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。 2024年9月5日の提供開始時刻は15時。受付初日の明記とは別。", "guides17": [["自由自在2.0の小容量向け。20・30GBは6分込み。", "https://his-mobile.com/column/2025_04_05"]], "calls17": [["6分かけ放題", 500], ["完全かけ放題", 1480]], "until": "2026-09-16", "available20": "2024-09-26"}, {"c": "HISモバイル", "n": "自由自在2.0 3GB", "start": "2024-09-05", "end": "", "refs": [23, 48.1, "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290", "https://web.archive.org/web/20240926140833id_/https://his-mobile.com/domestic/service/jiyujizai290", "https://his-mobile.com/news20240904.html"], "versions": [["2024-09-05", [[3, 770]]]], "call": "9円 / 30秒", "note": "初日は15時から。1GB契約で100MB未満なら280円。20・30GBは6分かけ放題付き。追加1GB 200円。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。 2024年9月5日の提供開始時刻は15時。受付初日の明記とは別。", "guides17": [["自由自在2.0の小容量向け。20・30GBは6分込み。", "https://his-mobile.com/column/2025_04_05"]], "calls17": [["6分かけ放題", 500], ["完全かけ放題", 1480]], "until": "2026-09-16", "available20": "2024-09-26"}, {"c": "HISモバイル", "n": "自由自在2.0 7GB", "start": "2024-09-05", "end": "", "refs": [23, 48.1, "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290", "https://web.archive.org/web/20240926140833id_/https://his-mobile.com/domestic/service/jiyujizai290", "https://his-mobile.com/news20240904.html"], "versions": [["2024-09-05", [[7, 990]]]], "call": "9円 / 30秒", "note": "初日は15時から。1GB契約で100MB未満なら280円。20・30GBは6分かけ放題付き。追加1GB 200円。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。 2024年9月5日の提供開始時刻は15時。受付初日の明記とは別。", "guides17": [["自由自在2.0の小容量向け。20・30GBは6分込み。", "https://his-mobile.com/column/2025_04_05"]], "calls17": [["6分かけ放題", 500], ["完全かけ放題", 1480]], "until": "2026-09-16", "available20": "2024-09-26"}, {"c": "HISモバイル", "n": "自由自在2.0 10GB", "start": "2024-09-05", "end": "", "refs": [23, 48.1, "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290", "https://web.archive.org/web/20240926140833id_/https://his-mobile.com/domestic/service/jiyujizai290", "https://his-mobile.com/news20240904.html"], "versions": [["2024-09-05", [[10, 1340]]]], "call": "9円 / 30秒", "note": "初日は15時から。1GB契約で100MB未満なら280円。20・30GBは6分かけ放題付き。追加1GB 200円。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。 2024年9月5日の提供開始時刻は15時。受付初日の明記とは別。", "guides17": [["自由自在2.0の小容量向け。20・30GBは6分込み。", "https://his-mobile.com/column/2025_04_05"]], "calls17": [["6分かけ放題", 500], ["完全かけ放題", 1480]], "until": "2026-09-16", "available20": "2024-09-26"}, {"c": "HISモバイル", "n": "自由自在2.0 20GB", "start": "2024-09-05", "end": "", "refs": [23, 48.1, "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290", "https://web.archive.org/web/20240926140833id_/https://his-mobile.com/domestic/service/jiyujizai290", "https://his-mobile.com/news20240904.html"], "versions": [["2024-09-05", [[20, 2090]]]], "call": "9円 / 30秒", "note": "初日は15時から。1GB契約で100MB未満なら280円。20・30GBは6分かけ放題付き。追加1GB 200円。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。 2024年9月5日の提供開始時刻は15時。受付初日の明記とは別。", "until": "2026-09-16", "available20": "2024-09-26"}, {"c": "HISモバイル", "n": "自由自在2.0 30GB", "start": "2024-09-05", "end": "", "refs": [23, 48.1, "https://his-mobile.com/news20260828-2.html", "https://his-mobile.com/domestic/service/jiyujizai290", "https://web.archive.org/web/20240926140833id_/https://his-mobile.com/domestic/service/jiyujizai290", "https://his-mobile.com/news20240904.html"], "versions": [["2024-09-05", [[30, 2970]]]], "call": "9円 / 30秒", "note": "初日は15時から。1GB契約で100MB未満なら280円。20・30GBは6分かけ放題付き。追加1GB 200円。 旧版の金額です。現行3.0の条件、既契約への反映・新規受付終了日は別途確認。 2024年9月5日の提供開始時刻は15時。受付初日の明記とは別。", "until": "2026-09-16", "available20": "2024-09-26"}, {"c": "LINEMO", "n": "スマホプラン", "start": "2021-03-17", "end": "2024-07-29", "refs": [114, "https://www.softbank.jp/corp/news/press/sbkk/2021/20210218_04/", "https://web.archive.org/web/20210316200554id_/https://www.linemo.jp/", "https://www.linemo.jp/end_service/plan/minisumaho_plan/", "https://www.linemo.jp/campaign/linemo_detamon_202103/pdf/telephone_optioncpn01_20230529.pdf?240326=#page=1", "https://www.linemo.jp/info/press/2023/23052901.html"], "versions": [["2021-03-17", [[20, 2728]]]], "call": "22円 / 30秒", "note": "受付は終了日の21:59まで。 2021年3月17日午前10時、申込受付開始。保存日はUTC表記。 基本通話料と定額の適用開始月、日割りを確認。 通話オプション割引は2023年7月3日までの対象契約で契約月から13か月、550円引き。 7月4日以降の対象契約は7か月目まで。新規・MNP・番号移行が対象。", "revision": false, "guides17": [["転送時の発信料は別途確認。", "https://www.linemo.jp/service/pdf/answering_pack.pdf"], ["留守電パックは2022年10月4日提供開始。新規同時申込、加入後はMy Menuから。", "https://www.linemo.jp/info/press/2022/22092901.html"]], "extras17": [["留守電パック", 220]], "open": "2021-03-17", "opts": [["通話準定額（5分）", 550], ["通話定額", 1650]]}, {"c": "IIJmio", "n": "ギガプラン SMS SIM 35GB", "start": "2024-03-01", "end": "", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "versions": [["2024-03-01", [[30, 2680]]], ["2025-03-01", [[35, 2380]]]], "note": "SMS SIM。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。 新規申込窓口は公式Web・即日開通カウンター等。2024年3月1日から新規契約が対象の増量特典あり。先行受付の有無は未確認。", "keep": true, "changingName": true, "call": "音声通話なし", "guides17": [["追加データ量は1GBあたり220円。当月末まで有効。都度購入のため月額に含めません。", "https://help.iijmio.jp/answer/6b16672bb9f51905e0e3ea5f/"]], "extras17": [], "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン データSIM（タイプD） 35GB", "start": "2024-03-01", "end": "", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "versions": [["2024-03-01", [[30, 2640]]], ["2025-03-01", [[35, 2340]]]], "note": "データSIM（タイプD）。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。 新規申込窓口は公式Web・即日開通カウンター等。2024年3月1日から新規契約が対象の増量特典あり。先行受付の有無は未確認。", "keep": true, "changingName": true, "call": "音声通話なし", "guides17": [["追加データ量は1GBあたり220円。当月末まで有効。都度購入のため月額に含めません。", "https://help.iijmio.jp/answer/6b16672bb9f51905e0e3ea5f/"]], "extras17": [], "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン データeSIM（タイプI） 35GB", "start": "2024-03-01", "end": "", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "versions": [["2024-03-01", [[30, 2340]]], ["2025-03-01", [[35, 2240]]]], "note": "データeSIM（タイプI）。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。 新規申込窓口は公式Web・即日開通カウンター等。2024年3月1日から新規契約が対象の増量特典あり。先行受付の有無は未確認。", "keep": true, "changingName": true, "call": "音声通話なし", "guides17": [["追加データ量は1GBあたり220円。当月末まで有効。都度購入のため月額に含めません。", "https://help.iijmio.jp/answer/6b16672bb9f51905e0e3ea5f/"]], "extras17": [], "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン SMS SIM 45GB", "start": "2024-03-01", "end": "", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "versions": [["2024-03-01", [[40, 3280]]], ["2025-03-01", [[45, 3280]]]], "note": "SMS SIM。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。 新規申込窓口は公式Web・即日開通カウンター等。2024年3月1日から新規契約が対象の増量特典あり。先行受付の有無は未確認。", "keep": true, "changingName": true, "call": "音声通話なし", "guides17": [["追加データ量は1GBあたり220円。当月末まで有効。都度購入のため月額に含めません。", "https://help.iijmio.jp/answer/6b16672bb9f51905e0e3ea5f/"]], "extras17": [], "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン データSIM（タイプD） 45GB", "start": "2024-03-01", "end": "", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "versions": [["2024-03-01", [[40, 3240]]], ["2025-03-01", [[45, 3240]]]], "note": "データSIM（タイプD）。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。 新規申込窓口は公式Web・即日開通カウンター等。2024年3月1日から新規契約が対象の増量特典あり。先行受付の有無は未確認。", "keep": true, "changingName": true, "call": "音声通話なし", "guides17": [["追加データ量は1GBあたり220円。当月末まで有効。都度購入のため月額に含めません。", "https://help.iijmio.jp/answer/6b16672bb9f51905e0e3ea5f/"]], "extras17": [], "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン データeSIM（タイプI） 45GB", "start": "2024-03-01", "end": "", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "versions": [["2024-03-01", [[40, 2940]]], ["2025-03-01", [[45, 2940]]]], "note": "データeSIM（タイプI）。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。 新規申込窓口は公式Web・即日開通カウンター等。2024年3月1日から新規契約が対象の増量特典あり。先行受付の有無は未確認。", "keep": true, "changingName": true, "call": "音声通話なし", "guides17": [["追加データ量は1GBあたり220円。当月末まで有効。都度購入のため月額に含めません。", "https://help.iijmio.jp/answer/6b16672bb9f51905e0e3ea5f/"]], "extras17": [], "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン SMS SIM 55GB", "start": "2024-03-01", "end": "", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "versions": [["2024-03-01", [[50, 3880]]], ["2025-03-01", [[55, 3880]]]], "note": "SMS SIM。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。 新規申込窓口は公式Web・即日開通カウンター等。2024年3月1日から新規契約が対象の増量特典あり。先行受付の有無は未確認。", "keep": true, "changingName": true, "call": "音声通話なし", "guides17": [["追加データ量は1GBあたり220円。当月末まで有効。都度購入のため月額に含めません。", "https://help.iijmio.jp/answer/6b16672bb9f51905e0e3ea5f/"]], "extras17": [], "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン データSIM（タイプD） 55GB", "start": "2024-03-01", "end": "", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "versions": [["2024-03-01", [[50, 3840]]], ["2025-03-01", [[55, 3840]]]], "note": "データSIM（タイプD）。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。 新規申込窓口は公式Web・即日開通カウンター等。2024年3月1日から新規契約が対象の増量特典あり。先行受付の有無は未確認。", "keep": true, "changingName": true, "call": "音声通話なし", "guides17": [["追加データ量は1GBあたり220円。当月末まで有効。都度購入のため月額に含めません。", "https://help.iijmio.jp/answer/6b16672bb9f51905e0e3ea5f/"]], "extras17": [], "available20": "2024-03-01"}, {"c": "IIJmio", "n": "ギガプラン データeSIM（タイプI） 55GB", "start": "2024-03-01", "end": "", "refs": ["https://www.iijmio.jp/info/iij/1707454676.html", "https://www.iijmio.jp/info/iij/1738145015.html", "https://www.iijmio.jp/info/iij/1769999760.html", 19, "https://www.iij.ad.jp/news/pressrelease/2024/pdf/IIJmio_giga_large.pdf", "https://www-w.iw.iij.ad.jp/news/pressrelease/2025/0204.html"], "versions": [["2024-03-01", [[50, 3540]]], ["2025-03-01", [[55, 3540]]]], "note": "データeSIM（タイプI）。利用開始月は日割り。SIM発行料など別途。 旧容量30・40・50GBの提供初日。新規申込対象の大容量増量施策も同日開始。ギガプラン内容量変更は翌月から。 新規申込窓口は公式Web・即日開通カウンター等。2024年3月1日から新規契約が対象の増量特典あり。先行受付の有無は未確認。", "keep": true, "changingName": true, "call": "音声通話なし", "guides17": [["追加データ量は1GBあたり220円。当月末まで有効。都度購入のため月額に含めません。", "https://help.iijmio.jp/answer/6b16672bb9f51905e0e3ea5f/"]], "extras17": [], "available20": "2024-03-01"}, {"c": "LIBMO", "n": "超なっとくプラン 音声 5GB", "start": "2026-10-20", "end": "", "refs": ["https://www.libmo.jp/news-archive/2026/10/15/17393", "https://www.libmo.jp/plan/", "https://www.libmo.jp/news-archive/2026/10/15/17486", "https://www.libmo.jp/campaign/webtoku/"], "versions": [["2026-10-20", [[5, 990]]]], "disc": [["対象の光回線・CATVとのセット割", 220]], "note": "音声SIMの定価。対象のTOKAIグループ回線が必要。 LIBMOの報道発表に超なっとくプランの受付開始日を明記。 要確認　WEB得は個人の新規Web申込で利用開始月を含め最大6か月、月440円引きで550円。対象外プランからの変更や再適用は不可。光セット割との併用例あり。他のキャンペーン・プログラムはかけ放題割引とお友達紹介を除き併用不可。開始年は公式発表2026年と詳細ページ2025年で相違。", "call": "", "alert": "", "table10": {"tiers": [[5, 990]], "u": "https://www.libmo.jp/plan/", "d": "2026-12-30"}, "guides17": [["キャンペーンの一時値引き前の月額。", "https://www.libmo.jp/campaign/call_discount/"]], "calls17": [["5分かけ放題", 550], ["10分かけ放題", 770], ["かけ放題マックス", 1430]], "open": "2026-10-20", "web21": 440}, {"c": "LIBMO", "n": "超なっとくプラン データ 5GB", "start": "2026-10-20", "end": "", "refs": ["https://www.libmo.jp/news-archive/2026/10/15/17393", "https://www.libmo.jp/plan/", "https://www.libmo.jp/news-archive/2026/10/15/17486"], "versions": [["2026-10-20", [[5, 880]]]], "disc": [], "note": "データ専用SIMの定価。 LIBMOの報道発表に超なっとくプランの受付開始日を明記。", "call": "音声通話なし", "alert": "", "table10": {"tiers": [[5, 880]], "u": "https://www.libmo.jp/plan/", "d": "2026-12-30"}, "open": "2026-10-20"}, {"c": "LIBMO", "n": "超なっとくプラン 音声 10GB", "start": "2026-10-20", "end": "", "refs": ["https://www.libmo.jp/news-archive/2026/10/15/17393", "https://www.libmo.jp/plan/", "https://www.libmo.jp/news-archive/2026/10/15/17486", "https://www.libmo.jp/campaign/webtoku/"], "versions": [["2026-10-20", [[10, 1540]]]], "disc": [["対象の光回線・CATVとのセット割", 330]], "note": "音声SIMの定価。対象のTOKAIグループ回線が必要。 LIBMOの報道発表に超なっとくプランの受付開始日を明記。 要確認　WEB得は個人の新規Web申込で利用開始月を含め最大6か月、月990円引きで550円。対象外プランからの変更や再適用は不可。光セット割との併用例あり。他のキャンペーン・プログラムはかけ放題割引とお友達紹介を除き併用不可。開始年は公式発表2026年と詳細ページ2025年で相違。", "call": "", "alert": "", "table10": {"tiers": [[10, 1540]], "u": "https://www.libmo.jp/plan/", "d": "2026-12-30"}, "guides17": [["キャンペーンの一時値引き前の月額。", "https://www.libmo.jp/campaign/call_discount/"]], "calls17": [["5分かけ放題", 550], ["10分かけ放題", 770], ["かけ放題マックス", 1430]], "open": "2026-10-20", "web21": 990}, {"c": "LIBMO", "n": "超なっとくプラン データ 10GB", "start": "2026-10-20", "end": "", "refs": ["https://www.libmo.jp/news-archive/2026/10/15/17393", "https://www.libmo.jp/plan/", "https://www.libmo.jp/news-archive/2026/10/15/17486"], "versions": [["2026-10-20", [[10, 1430]]]], "disc": [], "note": "データ専用SIMの定価。 LIBMOの報道発表に超なっとくプランの受付開始日を明記。", "call": "音声通話なし", "alert": "", "table10": {"tiers": [[10, 1430]], "u": "https://www.libmo.jp/plan/", "d": "2026-12-30"}, "open": "2026-10-20"}, {"c": "LIBMO", "n": "超なっとくプラン 音声 20GB", "start": "2026-10-20", "end": "", "refs": ["https://www.libmo.jp/news-archive/2026/10/15/17393", "https://www.libmo.jp/plan/", "https://www.libmo.jp/news-archive/2026/10/15/17486", "https://www.libmo.jp/campaign/webtoku/"], "versions": [["2026-10-20", [[20, 1980]]]], "disc": [["対象の光回線・CATVとのセット割", 440]], "note": "音声SIMの定価。対象のTOKAIグループ回線が必要。 LIBMOの報道発表に超なっとくプランの受付開始日を明記。 要確認　WEB得は個人の新規Web申込で利用開始月を含め最大6か月、月440円引きで1,540円。対象外プランからの変更や再適用は不可。光セット割との併用例あり。他のキャンペーン・プログラムはかけ放題割引とお友達紹介を除き併用不可。開始年は公式発表2026年と詳細ページ2025年で相違。", "call": "", "alert": "", "table10": {"tiers": [[20, 1980]], "u": "https://www.libmo.jp/plan/", "d": "2026-12-30"}, "guides17": [["キャンペーンの一時値引き前の月額。", "https://www.libmo.jp/campaign/call_discount/"]], "calls17": [["5分かけ放題", 550], ["10分かけ放題", 770], ["かけ放題マックス", 1430]], "open": "2026-10-20", "web21": 440}, {"c": "LIBMO", "n": "超なっとくプラン データ 20GB", "start": "2026-10-20", "end": "", "refs": ["https://www.libmo.jp/news-archive/2026/10/15/17393", "https://www.libmo.jp/plan/", "https://www.libmo.jp/news-archive/2026/10/15/17486"], "versions": [["2026-10-20", [[20, 1870]]]], "disc": [], "note": "データ専用SIMの定価。 LIBMOの報道発表に超なっとくプランの受付開始日を明記。", "call": "音声通話なし", "alert": "", "table10": {"tiers": [[20, 1870]], "u": "https://www.libmo.jp/plan/", "d": "2026-12-30"}, "open": "2026-10-20"}, {"c": "LIBMO", "n": "超なっとくプラン 音声 40GB", "start": "2026-10-20", "end": "", "refs": ["https://www.libmo.jp/news-archive/2026/10/15/17393", "https://www.libmo.jp/plan/", "https://www.libmo.jp/news-archive/2026/10/15/17486", "https://www.libmo.jp/campaign/webtoku/"], "versions": [["2026-10-20", [[40, 2970]]]], "disc": [["対象の光回線・CATVとのセット割", 550]], "note": "音声SIMの定価。対象のTOKAIグループ回線が必要。 LIBMOの報道発表に超なっとくプランの受付開始日を明記。 要確認　WEB得は個人の新規Web申込で利用開始月を含め最大6か月、月1,430円引きで1,540円。対象外プランからの変更や再適用は不可。光セット割との併用例あり。他のキャンペーン・プログラムはかけ放題割引とお友達紹介を除き併用不可。開始年は公式発表2026年と詳細ページ2025年で相違。", "call": "", "alert": "", "table10": {"tiers": [[40, 2970]], "u": "https://www.libmo.jp/plan/", "d": "2026-12-30"}, "guides17": [["キャンペーンの一時値引き前の月額。", "https://www.libmo.jp/campaign/call_discount/"]], "calls17": [["5分かけ放題", 550], ["10分かけ放題", 770], ["かけ放題マックス", 1430]], "open": "2026-10-20", "web21": 1430}, {"c": "LIBMO", "n": "超なっとくプラン データ 40GB", "start": "2026-10-20", "end": "", "refs": ["https://www.libmo.jp/news-archive/2026/10/15/17393", "https://www.libmo.jp/plan/", "https://www.libmo.jp/news-archive/2026/10/15/17486"], "versions": [["2026-10-20", [[40, 2860]]]], "disc": [], "note": "データ専用SIMの定価。 LIBMOの報道発表に超なっとくプランの受付開始日を明記。", "call": "音声通話なし", "alert": "", "table10": {"tiers": [[40, 2860]], "u": "https://www.libmo.jp/plan/", "d": "2026-12-30"}, "open": "2026-10-20"}, {"c": "LIBMO", "n": "超なっとくプラン 音声 60GB", "start": "2026-10-20", "end": "", "refs": ["https://www.libmo.jp/news-archive/2026/10/15/17393", "https://www.libmo.jp/plan/", "https://www.libmo.jp/news-archive/2026/10/15/17486", "https://www.libmo.jp/campaign/webtoku/"], "versions": [["2026-10-20", [[60, 3960]]]], "disc": [["対象の光回線・CATVとのセット割", 660]], "note": "音声SIMの定価。対象のTOKAIグループ回線が必要。 LIBMOの報道発表に超なっとくプランの受付開始日を明記。 要確認　WEB得は個人の新規Web申込で利用開始月を含め最大6か月、月2,420円引きで1,540円。対象外プランからの変更や再適用は不可。光セット割との併用例あり。他のキャンペーン・プログラムはかけ放題割引とお友達紹介を除き併用不可。開始年は公式発表2026年と詳細ページ2025年で相違。", "call": "", "alert": "", "table10": {"tiers": [[60, 3960]], "u": "https://www.libmo.jp/plan/", "d": "2026-12-30"}, "guides17": [["キャンペーンの一時値引き前の月額。", "https://www.libmo.jp/campaign/call_discount/"]], "calls17": [["5分かけ放題", 550], ["10分かけ放題", 770], ["かけ放題マックス", 1430]], "open": "2026-10-20", "web21": 2420}, {"c": "LIBMO", "n": "超なっとくプラン データ 60GB", "start": "2026-10-20", "end": "", "refs": ["https://www.libmo.jp/news-archive/2026/10/15/17393", "https://www.libmo.jp/plan/", "https://www.libmo.jp/news-archive/2026/10/15/17486"], "versions": [["2026-10-20", [[60, 3850]]]], "disc": [], "note": "データ専用SIMの定価。 LIBMOの報道発表に超なっとくプランの受付開始日を明記。", "call": "音声通話なし", "alert": "", "table10": {"tiers": [[60, 3850]], "u": "https://www.libmo.jp/plan/", "d": "2026-12-30"}, "open": "2026-10-20"}, {"c": "LIBMO", "n": "超なっとくプラン ライト", "start": "2026-10-20", "end": "", "refs": ["https://www.libmo.jp/news-archive/2026/10/15/17393", "https://www.libmo.jp/plan/", "https://www.libmo.jp/news-archive/2026/10/15/17486"], "versions": [["2026-10-20", [[0, 660]]]], "call": "音声通話なし", "note": "データ専用。最大300kbps。 LIBMOの報道発表に超なっとくプランの受付開始日を明記。", "open": "2026-10-20"}, {"c": "日本通信SIM", "n": "合理的シンプル290", "start": "2022-01-27", "end": "", "refs": ["https://www.j-com.co.jp/news/2105.html", "https://www.nihontsushin.com/", "https://www.j-com.co.jp/ir/pdf/shiryo_2022_q4.pdf#page=14", "https://www.j-com.co.jp/news/2307.html"], "versions": [["2022-01-27", [[1, 290]]]], "call": "11円／30秒（国内対象通話）", "note": "基本1GB。追加220円／GBの従量制です。基本料のみ表示。上限設定や利用量、通話料、オプションは含みません。 開始当時の通話定額は70分700円、かけ放題1,600円。 2024年3月1日から月70分無料通話を700円から390円へ自動値下げし、5分かけ放題390円を追加。", "noYear": true, "table10": {"tiers": [[1, 290]], "u": "https://www.nihontsushin.com/", "d": "2026-12-30"}, "guides17": [["5分と月70分は選択制。", "https://nihontsushin.com/support/support_option_callflat.html"], ["音声SIM用。いずれも申込が必要。", "https://www.nihontsushin.com/support/support_option_voice.html"]], "calls17": [["通話5分かけ放題", 390], ["月70分無料通話", 390], ["通話かけ放題", 1600]], "extras17": [["留守番電話", 330], ["キャッチホン", 220]]}, {"c": "スターモバイル", "n": "DXコース", "start": null, "end": "", "refs": ["https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108", "https://www.starservice.jp/pdf/termsDxlms.pdf", "https://www.starservice.jp/pdf/termsImportant.pdf", "https://www.starservice.jp/campaign/user/"], "versions": [[null, [[120, 5720]]]], "note": "公式資料の掲載額は月5,720円（税込）。1日4GB。D1から移行可能。 月のGBは目安。 夜間カウントフリーなし。 公式案内では2024年提供開始。月日は未確認。 解約料の基準日と月額料金の開始日は別。 発売は2024年4月。日付未公表のため当月は要確認。通話は22円/30秒。5分・10分・24時間定額は別契約。", "call": "かけ放題は別契約", "speed": "", "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。", "historic13": true, "earliest": "2024-04-01", "month21": "2024-04"}, {"c": "スターモバイル", "n": "DLコース", "start": null, "end": "", "refs": ["https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108", "https://www.starservice.jp/pdf/termsDxlms.pdf", "https://www.starservice.jp/pdf/termsImportant.pdf", "https://www.starservice.jp/campaign/user/"], "versions": [[null, [[60, 5720]]]], "note": "公式資料の掲載額は月5,720円（税込）。1日2GB。 月のGBは目安。 夜間カウントフリーなし。 公式案内では2024年提供開始。月日は未確認。 解約料の基準日と月額料金の開始日は別。 発売は2024年4月。日付未公表のため当月は要確認。", "call": "24時間かけ放題付き", "speed": "", "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。", "historic13": true, "earliest": "2024-04-01", "month21": "2024-04"}, {"c": "スターモバイル", "n": "DMコース", "start": null, "end": "", "refs": ["https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108", "https://www.starservice.jp/pdf/termsDxlms.pdf", "https://www.starservice.jp/pdf/termsImportant.pdf", "https://www.starservice.jp/campaign/user/"], "versions": [[null, [[30, 3520]]]], "note": "公式資料の掲載額は月3,520円（税込）。1日1GB。DX・DL・DSからのみ変更可。正規代理店契約不可。 月のGBは目安。 夜間カウントフリーなし。 公式案内では2024年提供開始。月日は未確認。 解約料の基準日と月額料金の開始日は別。 発売は2024年4月。日付未公表のため当月は要確認。D1・D2から直接変更不可。DX・DLからの変更条件を確認。", "call": "5分かけ放題付き、超過22円／30秒", "speed": "", "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。", "historic13": true, "earliest": "2024-04-01", "month21": "2024-04"}, {"c": "スターモバイル", "n": "DSコース", "start": null, "end": "", "refs": ["https://help.starservice.jp/%E6%96%B0%E3%82%B3%E3%83%BC%E3%82%B9%EF%BC%88DX%E3%83%BBDL%E3%83%BBDM%E3%83%BBDS%EF%BC%89%E3%81%AE%E6%A6%82%E8%A6%81-693f628c43aed5e302cc1108", "https://www.starservice.jp/pdf/termsDxlms.pdf", "https://www.starservice.jp/pdf/termsImportant.pdf", "https://www.starservice.jp/campaign/user/"], "versions": [[null, [[3, 1078]]]], "note": "公式資料の掲載額は月1,078円（税込）。月3GB。DX・DL・DMからのみ変更可。正規代理店契約不可。 夜間カウントフリーなし。 公式案内では2024年提供開始。月日は未確認。 解約料の基準日と月額料金の開始日は別。 発売は2024年4月。日付未公表のため当月は要確認。D1・D2から直接変更不可。DX・DLからの変更条件を確認。通話は22円/30秒。5分・10分・24時間定額は別契約。", "call": "かけ放題は別契約", "speed": "", "alert": "資料掲載時の参考額です。照会日への適用可否を確認できないため参考額で試算します。", "historic13": true, "earliest": "2024-04-01", "month21": "2024-04"}]) Object.assign(plans.find(p=>p.n===r.n&&p.c===r.c),r);
 plans.push(...[{"c": "povo", "n": "povo1.0", "start": "2021-03-23", "end": "2021-09-29", "versions": [["2021-03-23", [[20, 2728]]]], "refs": ["https://povo.jp/povo1/spec/", "https://news.kddi.com/kddi/corporate/newsrelease/2021/02/25/4983.html", "https://news.kddi.com/kddi/corporate/newsrelease/2021/09/27/5433.html"], "call": "22円 / 30秒", "speed": "最大1Mbps", "opts": [["5分以内通話かけ放題", 550], ["通話かけ放題", 1650]], "note": "旧povo。2021年9月29日は午前9時に受付終了。同日分は手続き時刻を確認。5分超は22円／30秒。一部対象外番号あり。"}, {"c": "docomo", "n": "はじめてスマホプラン", "start": "2021-04-01", "end": "2026-03-31", "versions": [["2021-04-01", [[1, 1980]]], ["2026-12-01", [[1, 2090]]]], "refs": ["https://www.docomo.ne.jp/charge/hajimete_plan/index.html", "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/hajimete_plan.pdf?ver=1797234615#page=1", "https://www.docomo.ne.jp/info/news_release/2020/12/18_01.html"], "call": "5分以内無料、超過22円 / 30秒", "speed": "最大128kbps", "opts": [["かけ放題オプション（1,000円）", 1100]], "note": "定期契約なし。FOMAからの契約変更・他社3GからのMNP向け。指定ISP必須。基本料は標準ISP込み、ISP割適用前。初回の割引月から最大12か月。dカードは月末の支払方法等を確認。定期契約ありの場合は別料金。", "disc": [["はじめてスマホISP割（対象ISP）", 165], ["dカードお支払割", 187, "card"], ["はじめてスマホ割（対象月のみ・最大12か月）", 550]], "noYear": true}, {"c": "docomo", "n": "キッズケータイプラン 3", "start": "2023-02-24", "end": "", "versions": [["2023-02-24", [[null, 550]]], ["2026-12-01", [[null, 660]]]], "refs": ["https://www.docomo.ne.jp/info/news_release/2023/02/20_00.html", "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/kidskeitaiplan.pdf#page=1"], "call": "対象の家族間無料、その他22円 / 30秒", "speed": "指定機能のみ", "opts": [], "note": "12歳以下で申込、1人1回線。12歳超でも継続可。KY-41C向け。SH-03Mは2023年8月30日受付開始。一般のスマホ用データ通信には使えません。", "cap": "指定端末の対象機能に限定"}, {"c": "Y!mobile", "n": "スマホベーシックプランS", "start": "", "end": "2021-02-17", "versions": [["2019-10-01", [[3, 2948]]]], "refs": ["https://www.ymobile.jp/support/faq/view/24804?spnv=001", "https://www.ymobile.jp/plan/option/super_daretodemo/?wovn=ko", "https://www.softbank.jp/corp/news/press/sbkk/2019/20190930_01/", "https://www.softbank.jp/corp/news/press/sbkk/2020/20200601_01/", "https://www.ymobile.jp/biz/info/2021/210208.html"], "call": "10分以内無料、超過22円 / 30秒", "speed": "最大300kbps", "opts": [["スーパーだれとでも定額", 1100]], "note": "受付終了済み。既契約の継続用。履歴は掲載容量と料金の組み合わせを確認できた時点から。提供開始日とは別。データ追加0.5GBごとに550円。", "keep": true, "review14": true, "earliest": "2019-10-01"}, {"c": "Y!mobile", "n": "スマホベーシックプランM", "start": "", "end": "2021-02-17", "versions": [["2019-10-01", [[9, 4048]]], ["2020-07-01", [[10, 4048]]]], "refs": ["https://www.ymobile.jp/support/faq/view/24804?spnv=001", "https://www.ymobile.jp/plan/option/super_daretodemo/?wovn=ko", "https://www.softbank.jp/corp/news/press/sbkk/2019/20190930_01/", "https://www.softbank.jp/corp/news/press/sbkk/2020/20200601_01/", "https://www.ymobile.jp/biz/info/2021/210208.html"], "call": "10分以内無料、超過22円 / 30秒", "speed": "最大1Mbps", "opts": [["スーパーだれとでも定額", 1100]], "note": "受付終了済み。既契約の継続用。履歴は掲載容量と料金の組み合わせを確認できた時点から。提供開始日とは別。データ追加0.5GBごとに550円。", "keep": true, "review14": true, "earliest": "2019-10-01"}, {"c": "Y!mobile", "n": "スマホベーシックプランR", "start": "", "end": "2021-02-17", "versions": [["2019-10-01", [[14, 5148]]], ["2021-03-01", [[20, 4928]]]], "refs": ["https://www.ymobile.jp/support/faq/view/24804?spnv=001", "https://www.ymobile.jp/plan/option/super_daretodemo/?wovn=ko", "https://www.softbank.jp/corp/news/press/sbkk/2019/20190930_01/", "https://www.softbank.jp/corp/news/press/sbkk/2020/20200601_01/", "https://www.ymobile.jp/biz/info/2021/210208.html"], "call": "10分以内無料、超過22円 / 30秒", "speed": "最大1Mbps", "opts": [["スーパーだれとでも定額", 1100]], "note": "受付終了済み。既契約の継続用。履歴は掲載容量と料金の組み合わせを確認できた時点から。提供開始日とは別。データ追加0.5GBごとに550円。2021年3月1日に14GBから20GBへ変更。", "keep": true, "review14": true, "earliest": "2019-10-01"}, {"c": "Y!mobile", "n": "スマホベーシックプランL", "start": "", "end": "2019-09-30", "versions": [["", [[14, 6248]]]], "refs": ["https://www.ymobile.jp/support/faq/view/24804?spnv=001", "https://www.ymobile.jp/plan/option/super_daretodemo/?wovn=ko"], "call": "10分以内無料、超過22円 / 30秒", "speed": "最大128kbps", "opts": [["スーパーだれとでも定額", 1100]], "note": "受付終了済み。既契約の継続用。履歴は掲載容量と料金の組み合わせを確認できた時点から。提供開始日とは別。データ追加0.5GBごとに550円。14GBへの容量改定は2018年9月1日。全期間の月額は未確認。", "keep": true, "review14": true, "earliest": "2018-09-01"}, {"c": "docomo", "n": "ケータイプラン 2（Xi）", "start": "2019-10-01", "end": "", "versions": [["2019-10-01", [[0.1, 1507]]], ["2026-12-01", [[0.1, 1617]]]], "refs": ["https://www.docomo.ne.jp/charge/keitaiplan-2/?dynaviid=case0005.dynavi&icid=CRP_CHA_keitaiplan_to_CRP_CHA_keitaiplan-2", "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/charge_plan2.pdf?ver=1797234374#page=1"], "call": "対象の家族間無料、その他22円 / 30秒", "speed": "最大128kbps", "opts": [["5分通話無料", 880], ["かけ放題", 1980]], "note": "定期契約なし、指定ISP込み。請求書上のケータイプラン2。通話定額は申込日で金額が異なります。", "cap": "100MB", "legacyVoice19": true, "disc": [["dカードお支払割", 187, "card"]]}, {"c": "docomo", "n": "キッズケータイプラン 2（Xi）", "start": "2020-01-17", "end": "2023-08-30", "versions": [["2020-01-17", [[null, 550]]], ["2026-12-01", [[null, 660]]]], "refs": ["https://www.docomo.ne.jp/info/news_release/2020/01/08_01.html", "https://www.docomo.ne.jp/info/news_release/2023/02/20_00.html", "https://www.docomo.ne.jp/info/news_release/2021/08/11_00.html", "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/charge_plan2.pdf?ver=1797234374#page=1"], "call": "対象の家族間無料、その他22円 / 30秒", "speed": "指定機能のみ", "opts": [], "note": "SH-03M向けの旧契約。12歳以下の申込、1人1回線。2021年8月18日の条件変更と2023年8月30日のプラン3受付開始を確認。継続可能。", "cap": "キッズケータイ指定機能", "keep": true}]);
}

index12.push(...[["IIJmio", "施策", "乗り換え応援キャンペーン スマホ大特価セール", "掲載期間", "2022-11-30", "https://www.iijmio.jp/campaign/gigaplan2022autumn/device_2.html", "2022-11-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "OPPO Pad Air & NEC Atermセット発売記念キャンペーン", "掲載期間", "2022-11-30", "https://www.iijmio.jp/campaign/device/oppopad202212.html", "2022-10-06", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "ASUS新機種発売記念キャンペーン", "掲載期間", "2022-11-30", "https://www.iijmio.jp/campaign/device/ASUS202211.html", "2022-11-25", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "RedmiPad発売記念キャンペーン", "掲載期間", "2022-11-30", "https://www.iijmio.jp/campaign/device/redmipad202211.html", "2022-11-25", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "モバイルルータ大特価キャンペーン", "掲載期間", "2022-11-21", "https://www.iijmio.jp/campaign/device/mobilerouter202209.html", "2022-09-22", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "乗り換え応援キャンペーン スマホ大特価セール", "掲載期間", "2022-10-31", "https://www.iijmio.jp/campaign/gigaplan2022autumn/device_1.html", "2022-10-04", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "ご愛顧感謝キャンペーン", "掲載期間", "2022-10-31", "https://www.iijmio.jp/campaign/goaiko202206.html", "2022-06-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "OPPO Reno7 A発売記念キャンペーン", "掲載期間", "2022-10-03", "https://www.iijmio.jp/campaign/device/oppo202206.html", "2022-06-23", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "乗り換え応援キャンペーン スマホ大特価セール", "掲載期間", "2022-10-03", "https://www.iijmio.jp/campaign/gigaplan2022summer/gigaplan_3.html", "2022-09-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "Xperia10 IV発売記念キャンペーン", "掲載期間", "2022-08-31", "https://www.iijmio.jp/campaign/device/xperia202207.html", "2022-07-22", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "乗り換え応援キャンペーン スマホ大特価セール", "掲載期間", "2022-08-31", "https://www.iijmio.jp/campaign/gigaplan2022summer/gigaplan_2.html", "2022-08-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "夏のお得なトリプルキャンペーン スマホ大特価セール", "掲載期間", "2022-07-31", "https://www.iijmio.jp/campaign/gigaplan2022summer/gigaplan_1.html", "2022-06-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "4年連続シェアNo.1記念キャンペーン 第2弾 スマホ大特価セール", "掲載期間", "2022-05-31", "https://www.iijmio.jp/campaign/gigaplan2022spring/gigaplan_3.html", "2022-04-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "ご愛顧感謝キャンペーン", "掲載期間", "2022-05-31", "https://www.iijmio.jp/campaign/goaiko202202.html", "2022-02-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "4年連続シェアNo.1記念キャンペーン【サプライ×音声回線(SIMのみ)特典】", "掲載期間", "2022-05-31", "https://www.iijmio.jp/campaign/device/supply202202.html", "2022-02-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "4年連続シェアNo.1記念キャンペーン スマホ大特価セール", "掲載期間", "2022-03-31", "https://www.iijmio.jp/campaign/gigaplan2022spring/gigaplan_2.html", "2022-02-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "ギガプラン限定 スマホ大特価セール", "掲載期間", "2022-01-31", "https://www.iijmio.jp/campaign/gigaplan2021winter/gigaplan_12.html", "2021-12-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "ご愛顧感謝キャンペーン", "掲載期間", "2022-01-31", "https://www.iijmio.jp/campaign/goaiko202112.html", "2021-12-21", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "SHARP新機種発売記念キャンペーン", "掲載期間", "2022-01-31", "https://www.iijmio.jp/campaign/device/sharp202112.html", "2021-12-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "乗り換え応援キャンペーン【月額割引・通話定額割引・初期費用割引/eSIM含む】", "掲載期間", "2022-11-30", "https://www.iijmio.jp/campaign/gigaplan2022autumn/sim_2.html", "2022-11-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "デュアルSIMでギフト券プレゼントキャンペーン(はじめてIIJmioをご契約の方)", "掲載期間", "2022-11-30", "https://www.iijmio.jp/campaign/mio/attention2210_dual_first.html", "2022-11-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "デュアルSIMでギフト券プレゼントキャンペーン(既にIIJmioをご利用中の方)", "掲載期間", "2022-11-30", "https://www.iijmio.jp/campaign/mio/attention2210_dual_customer.html", "2022-11-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "乗り換え応援キャンペーン【月額割引・通話定額割引・初期費用割引/eSIM含む】", "掲載期間", "2022-10-31", "https://www.iijmio.jp/campaign/gigaplan2022autumn/sim_1.html", "2022-09-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "乗り換え応援キャンペーン【月額割引・通話定額割引・初期費用割引/eSIM含む】", "掲載期間", "2022-08-31", "https://www.iijmio.jp/campaign/gigaplan2022summer/gigaplan_sim_2.html", "2022-08-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "夏のお得なトリプルキャンペーン【月額割引・通話定額割引・初期費用割引/eSIM含む】", "掲載期間", "2022-07-31", "https://www.iijmio.jp/campaign/gigaplan2022summer/gigaplan_sim.html", "2022-06-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "4年連続シェアNo.1記念キャンペーン【つながる端末保証×音声回線(SIMのみ)特典】", "掲載期間", "2022-05-31", "https://www.iijmio.jp/campaign/option/tsunagaru202202.html", "2022-02-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "かけ放題も新登場!通話定額オプション3ヵ月無料キャンペーン", "掲載期間", "2022-01-31", "https://www.iijmio.jp/campaign/voicefree/202112.html", "2021-12-07", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "IIJmioひかり ダブルキャンペーン", "掲載期間", "2022-11-30", "https://www.iijmio.jp/campaign/imh/hikaricp202211.html", "2022-11-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "ローソン限定 ローソンクーポンカード&クーポンカード/セレクタブル&クーポンカード/デジタル増量キャンペーン", "掲載期間", "2022-10-31", "https://www.iijmio.jp/campaign/loppi/2210.html", "2022-09-27", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "IIJmioひかり 大盤振る舞いキャンペーン", "掲載期間", "2022-10-31", "https://www.iijmio.jp/campaign/imh/hikaricp202209.html", "2022-09-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "IIJmioひかり おいでよ!夏の大還元キャンペーン", "掲載期間", "2022-08-31", "https://www.iijmio.jp/campaign/imh/monthly202208.html", "2022-08-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "セブンイレブン限定 IIJmioクーポンカード/デジタル増量キャンペーン", "掲載期間", "2022-08-31", "https://www.iijmio.jp/campaign/sej/sej2208.html", "2022-08-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "IIJmioひかり もっと!乗り換えキャッシュバックキャンペーン", "掲載期間", "2022-07-31", "https://www.iijmio.jp/campaign/imh/monthly202206.html", "2022-07-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "IIJmioひかりワンコインスタートキャンペーン", "掲載期間", "2022-07-31", "https://www.iijmio.jp/campaign/imh/monthly202206.html", "2022-06-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "ローソン限定 ローソンクーポンカード&クーポンカード/セレクタブル&クーポンカード/デジタル増量キャンペーン", "掲載期間", "2022-07-31", "https://www.iijmio.jp/campaign/lawson/2207.html", "2022-06-28", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "ファミリーマート限定 IIJmioクーポンカード/デジタル増量キャンペーン", "掲載期間", "2022-06-27", "https://www.iijmio.jp/campaign/familymart/2206.html", "2022-06-07", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "IIJmioひかり 春の新規でみんな割引キャンペーン", "掲載期間", "2022-05-31", "https://www.iijmio.jp/campaign/imh/monthly202204.html", "2022-04-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "IIJmioひかり|キャッシュバックキャンペーン!", "掲載期間", "2022-05-31", "https://www.iijmio.jp/campaign/imh/cashback202205.html", "2022-05-25", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "セブンイレブン限定 クーポンカード/デジタルもう1プレゼントキャンペーン", "掲載期間", "2022-05-31", "https://www.iijmio.jp/campaign/sej/sej2205.html", "2022-05-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "Chromebookを購入でギフト券プレゼントキャンペーン", "掲載期間", "2022-05-09", "https://www.iijmio.jp/campaign/device/new_lineup_202204.html", "2022-04-08", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "IIJmio10周年記念キャンペーン", "掲載期間", "2022-05-08", "https://www.iijmio.jp/campaign/10thanniversary.html", "2022-03-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "ローソン限定 ローソンクーポンカード&クーポンカード/セレクタブル&クーポンカード/デジタル増量キャンペーン", "掲載期間", "2022-04-30", "https://www.iijmio.jp/campaign/lawson/2204.html", "2022-04-05", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "2022年春のIIJmioひかりスタートキャンペーン", "掲載期間", "2022-03-31", "https://www.iijmio.jp/campaign/imh/monthly202202.html", "2022-02-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "セブンイレブン限定 IIJmioクーポンカード/デジタル増量キャンペーン", "掲載期間", "2022-03-31", "https://www.iijmio.jp/campaign/sej/sej2203.html", "2022-03-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "IIJmio10周年記念カウントダウンキャンペーン", "掲載期間", "2022-02-27", "https://www.iijmio.jp/campaign/10thtwitter.html", "2022-02-22", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "ファミリーマート限定 IIJmioクーポンカード/デジタル増量キャンペーン", "掲載期間", "2022-02-28", "https://www.iijmio.jp/campaign/famiport/2202.html", "2022-02-08", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "ローソン限定 IIJmioクーポンカード&クーポンカード/セレクタブル&クーポンカード/デジタル増量キャンペーン", "掲載期間", "2022-02-07", "https://www.iijmio.jp/campaign/lawson/2201.html", "2021-12-27", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "IIJmioひかりキャッシュバック+割引キャンペーン", "掲載期間", "2022-01-31", "https://www.iijmio.jp/campaign/imh/monthly202109.html", "2021-09-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "セブンイレブン限定 IIJmioクーポンカード/デジタル増量キャンペーン", "掲載期間", "2022-01-07", "https://www.iijmio.jp/campaign/sej/sej2112.html", "2021-12-01", "https://www.iijmio.jp/campaign/archive/2022.html"], ["IIJmio", "施策", "ゴーゴーキャンペーン スマホ大特価セール", "掲載期間", "2023-11-30", "https://www.iijmio.jp/campaign/gigaplan2023autumn/device_2.html", "2023-11-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ブラックフライデーセール", "掲載期間", "2023-11-30", "https://www.iijmio.jp/campaign/blackfriday2023.html", "2023-11-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "タブレット&PC大特価キャンペーン", "掲載期間", "2023-10-31", "https://www.iijmio.jp/campaign/device/gigapctab202310.html", "2023-10-03", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ゴーゴーキャンペーン スマホ大特価セール", "掲載期間", "2023-10-31", "https://www.iijmio.jp/campaign/gigaplan2023autumn/device_1.html", "2023-09-22", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "motorola新機種発売記念キャンペーン", "掲載期間", "2023-10-31", "https://www.iijmio.jp/campaign/device/moto202307.html", "2023-07-21", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "モバイルルータ特価セール", "掲載期間", "2023-10-31", "https://www.iijmio.jp/campaign/device/mobilerouter202306.html", "2023-07-04", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "OPPO Reno9 A 発売記念キャンペーン", "掲載期間", "2023-10-02", "https://www.iijmio.jp/campaign/device/oppo202306.html", "2023-06-22", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "moto g53j 5G 発売記念キャンペーン", "掲載期間", "2023-10-02", "https://www.iijmio.jp/campaign/device/moto202306.html", "2023-06-16", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "サマーキャンペーン スマホ大特価セール", "掲載期間", "2023-09-21", "https://www.iijmio.jp/campaign/gigaplan2023summer/device_3.html", "2023-09-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "サマーキャンペーン スマホ大特価セール", "掲載期間", "2023-08-31", "https://www.iijmio.jp/campaign/gigaplan2023summer/device_2.html", "2023-08-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "タブレット&PC大特価セール", "掲載期間", "2023-08-31", "https://www.iijmio.jp/campaign/device/gigapctab202305.html", "2023-05-02", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "サマーキャンペーン スマホ大特価セール", "掲載期間", "2023-07-31", "https://www.iijmio.jp/campaign/gigaplan2023summer/device_1.html", "2023-07-04", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "売り切れ御免!お宝セール", "掲載期間", "2023-07-31", "https://www.iijmio.jp/campaign/otakara2306.html", "2023-06-09", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "モバイルルータ特価セール", "掲載期間", "2023-07-03", "https://www.iijmio.jp/campaign/device/mobilerouter202306_arc.html", "2023-06-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ギガ増量!スタートキャンペーン 第2弾スマホ大特価セール", "掲載期間", "2023-07-03", "https://www.iijmio.jp/campaign/gigaplan2023spring/device_5.html", "2023-06-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ご愛顧感謝キャンペーン 端末購入でギフト券プレゼント", "掲載期間", "2023-07-03", "https://www.iijmio.jp/campaign/goaiko202302.html", "2023-02-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ギガ増量!スタートキャンペーン スマホ大特価セール", "掲載期間", "2023-05-31", "https://www.iijmio.jp/campaign/gigaplan2023spring/device_4.html", "2023-04-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "IIJ創業30周年記念 モバイルルータ超特価キャンペーン", "掲載期間", "2023-05-31", "https://www.iijmio.jp/campaign/device/mobilerouter202302.html", "2023-02-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ギガ増量!スタートキャンペーン スマホ大特価セール", "掲載期間", "2023-05-01", "https://www.iijmio.jp/campaign/gigaplan2023spring/device_3.html", "2023-04-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "タブレット&PCがギガプランとセットで大特価", "掲載期間", "2023-05-01", "https://www.iijmio.jp/campaign/device/gigapctab202212.html", "2022-12-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ギガ増量!先行記念キャンペーン 第2弾スマホ大特価セール", "掲載期間", "2023-03-31", "https://www.iijmio.jp/campaign/gigaplan2023spring/device_2.html", "2023-03-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ご愛顧感謝キャンペーン 掘り出し物セール", "掲載期間", "2023-03-31", "https://www.iijmio.jp/campaign/goaiko202302_sale.html", "2023-03-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ギガ増量!先行記念キャンペーン スマホ大特価セール", "掲載期間", "2023-02-28", "https://www.iijmio.jp/campaign/gigaplan2023spring/device_1.html", "2023-02-20", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "顧客満足度No.1記念キャンペーン スマホ大特価セール", "掲載期間", "2023-02-19", "https://www.iijmio.jp/campaign/gigaplan2022winter/device_2.html", "2023-02-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "顧客満足度No.1記念キャンペーン スマホ大特価セール", "掲載期間", "2023-01-31", "https://www.iijmio.jp/campaign/gigaplan2022winter/device_1.html", "2022-12-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "IIJ創業30周年キャンペーン", "掲載期間", "2023-01-31", "https://www.iijmio.jp/campaign/iij30th_2212.html", "2022-12-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "SHARP新機種発売記念キャンペーン", "掲載期間", "2023-01-31", "https://www.iijmio.jp/campaign/device/sharp202211.html", "2022-11-25", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "Xperia10 IV特別セール", "掲載期間", "2023-01-11", "https://www.iijmio.jp/campaign/device/xperia202212.html", "2022-12-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "音声限定!SIM交換手数料割引キャンペーン", "掲載期間", "2023-11-30", "https://www.iijmio.jp/campaign/simchange/202309.html", "2023-09-22", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "サマーキャンペーン【初期費用割引・通話定額オプション割引・MNP回線(SIMのみ)契約でギフト券】", "掲載期間", "2023-09-21", "https://www.iijmio.jp/campaign/gigaplan2023summer/sim_1.html", "2023-07-04", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "サマーキャンペーン【データeSIM初期費用割引】", "掲載期間", "2023-09-21", "https://www.iijmio.jp/campaign/esim/esim202306.html", "2023-07-04", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ギガ増量!スタートキャンペーン【初期費用割引・通話定額オプション割引・MNP回線(SIMのみ)契約でギフト券】", "掲載期間", "2023-07-03", "https://www.iijmio.jp/campaign/gigaplan2023spring/sim_3.html", "2023-04-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ギガ増量!先行記念キャンペーン【初期費用割引・通話定額オプション割引】", "掲載期間", "2023-03-31", "https://www.iijmio.jp/campaign/gigaplan2023spring/sim_2.html", "2023-03-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "顧客満足度No.1記念キャンペーン 通話定額オプション割引", "掲載期間", "2023-02-28", "https://www.iijmio.jp/campaign/gigaplan2023spring/sim_1.html", "2022-12-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "顧客満足度No.1記念キャンペーン初期費用割引", "掲載期間", "2023-02-19", "https://www.iijmio.jp/campaign/gigaplan2022winter/sim_2.html", "2023-02-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "IIJmioひかり 今ならおトク!2万円分還元キャンペーン", "掲載期間", "2023-11-30", "https://www.iijmio.jp/campaign/imh/hikaricp202310.html?cp=gift", "2023-10-03", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ファミリーマート限定 IIJmioクーポンカード/デジタル増量キャンペーン", "掲載期間", "2023-11-27", "https://www.iijmio.jp/campaign/familymart/2311.html", "2023-10-31", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ローソン限定 IIJmioクーポンカード増量キャンペーン", "掲載期間", "2023-10-30", "https://www.iijmio.jp/campaign/loppi/2310.html", "2023-09-26", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "夏のIIJmioひかりスタートキャンペーン", "掲載期間", "2023-10-02", "https://www.iijmio.jp/campaign/imh/hikaricp202306.html", "2023-06-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ファミリーマート限定 IIJmioクーポンカード/デジタル増量キャンペーン", "掲載期間", "2023-09-25", "https://www.iijmio.jp/campaign/familymart/2309.html", "2023-09-05", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "セブンイレブン限定 IIJmioクーポンカード/デジタル増量キャンペーン", "掲載期間", "2023-08-31", "https://www.iijmio.jp/campaign/sej/sej2308.html", "2023-08-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "Hulu 1ヵ月間無料トライアル", "掲載期間", "2023-07-31", "https://www.iijmio.jp/campaign/hulu/2112.html", "2021-12-21", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ローソン限定 IIJmioクーポンカード増量キャンペーン", "掲載期間", "2023-07-31", "https://www.iijmio.jp/campaign/loppi/2307.html", "2023-06-27", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ファミリーマート限定 IIJmioクーポンカード/デジタル増量キャンペーン", "掲載期間", "2023-06-26", "https://www.iijmio.jp/campaign/familymart/2306.html", "2023-06-06", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "セブンイレブン限定 IIJmioクーポンカード/デジタル増量キャンペーン", "掲載期間", "2023-05-31", "https://www.iijmio.jp/campaign/sej/sej2305.html", "2023-05-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "2023年春のIIJmioひかりスタートキャンペーン", "掲載期間", "2023-05-31", "https://www.iijmio.jp/campaign/imh/hikaricp202303.html", "2023-03-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ローソン限定 IIJmioクーポンカード増量キャンペーン", "掲載期間", "2023-04-30", "https://www.iijmio.jp/campaign/loppi/2304.html", "2023-04-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "セブンイレブン限定 IIJmioクーポンカード/デジタル増量キャンペーン", "掲載期間", "2023-03-31", "https://www.iijmio.jp/campaign/sej/sej2303.html", "2023-03-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "IIJmioひかり Webリニューアルキャンペーン", "掲載期間", "2023-02-28", "https://www.iijmio.jp/campaign/imh/hikaricp202212.html", "2022-12-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ファミリーマート限定 IIJmioクーポンカード/デジタル増量キャンペーン", "掲載期間", "2023-02-27", "https://www.iijmio.jp/campaign/familymart/2302.html", "2023-02-07", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ローソンクーポンカード&クーポンカード/セレクタブル&クーポンカード/デジタル増量キャンペーン", "掲載期間", "2023-02-06", "https://www.iijmio.jp/campaign/loppi/2301.html", "2022-12-27", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "セブンイレブン限定 IIJmioクーポンカード/デジタル増量キャンペーン", "掲載期間", "2023-01-09", "https://www.iijmio.jp/campaign/sej/sej2212.html", "2022-12-01", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "ADSL→IIJmioひかり 乗り換えキャンペーン", "掲載期間", "2023-01-15", "https://www.iijmio.jp/campaign/imh/adsl202111.html", "2021-11-11", "https://www.iijmio.jp/campaign/archive/2023.html"], ["IIJmio", "施策", "10日間限定タイムセール【nubia Ivy】", "掲載期間", "2024-12-26", "https://www.iijmio.jp/campaign/device/timesale20241217.html", "2024-12-17", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "2週間限定タイムセール【AQUOS sense8】", "掲載期間", "2024-12-16", "https://www.iijmio.jp/campaign/device/timesale20241203.html", "2024-12-03", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "2週間限定タイムセール【Reno7 A】", "掲載期間", "2024-11-28", "https://www.iijmio.jp/campaign/device/timesale20241115.html", "2024-11-15", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "2週間限定タイムセール【AQUOS sense8】", "掲載期間", "2024-11-14", "https://www.iijmio.jp/campaign/device/timesale20241101.html", "2024-11-01", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "arrows新機種発売記念キャンペーン", "掲載期間", "2024-10-31", "https://www.iijmio.jp/campaign/device/fcnt_special202408_end.html", "2024-08-14", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "OPPO新機種発売記念キャンペーン", "掲載期間", "2024-10-31", "https://www.iijmio.jp/campaign/device/OPPO_special202406.html", "2024-06-27", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "サマーキャンペーン スマホ大特価セール", "掲載期間", "2024-09-02", "https://www.iijmio.jp/campaign/gigaplan2024summer/device_1.html", "2024-06-04", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "Xiaomi新機種発売記念キャンペーン(新規申し込み者特典)", "掲載期間", "2024-09-30", "https://www.iijmio.jp/campaign/device/xiaomi_special202405.html", "2024-05-16", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "motorola新機種発売記念キャンペーン", "掲載期間", "2024-09-30", "https://www.iijmio.jp/campaign/device/motorola_special202407.html", "2024-07-12", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "ROG Phone 8 発売記念キャンペーン", "掲載期間", "2024-07-02", "https://www.iijmio.jp/campaign/device/asus202405.html", "2024-05-17", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "Xiaomi新機種発売記念キャンペーン", "掲載期間", "2024-06-03", "https://www.iijmio.jp/campaign/device/xiaomi202405.html", "2024-05-16", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "シェアNo.1記念キャンペーン スマホ大特価セール", "掲載期間", "2024-06-03", "https://www.iijmio.jp/campaign/gigaplan2024spring/device_1.html", "2024-01-18", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "春の機種変更応援キャンペーン", "掲載期間", "2024-04-30", "https://www.iijmio.jp/campaign/device/kisyuhen202403.html", "2024-03-15", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "ご愛顧感謝 機種変更キャンペーン", "掲載期間", "2024-04-30", "https://www.iijmio.jp/campaign/goaiko202401.html", "2024-01-18", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "モバイルルータ大特価キャンペーン", "掲載期間", "2024-03-31", "https://www.iijmio.jp/campaign/device/mobilerouter202401.html", "2024-01-18", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "ゴーゴーキャンペーン スマホ大特価セール", "掲載期間", "2024-01-17", "https://www.iijmio.jp/campaign/gigaplan2023winter/device_1.html", "2023-12-01", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "ご愛顧感謝 機種変更キャンペーン", "掲載期間", "2024-01-17", "https://www.iijmio.jp/campaign/goaiko202309.html", "2023-09-01", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "トクトクキャンペーン【家族割引スタート記念 音声SIM複数ご利用特典(ギフト券プレゼント)】", "掲載期間", "2024-10-31", "https://www.iijmio.jp/campaign/family_start_gift.html", "2024-09-03", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "サマーキャンペーン【音声SIM月額割引・通話定額オプション割引・MNP回線(SIMのみ)契約でギフト券】", "掲載期間", "2024-09-02", "https://www.iijmio.jp/campaign/gigaplan2024summer/sim_1.html", "2024-06-04", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "大容量プランキャンペーン", "掲載期間", "2024-09-02", "https://www.iijmio.jp/campaign/large-capacity2024summer.html", "2024-06-04", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "大容量プランキャンペーン", "掲載期間", "2024-06-03", "https://www.iijmio.jp/campaign/large-capacity2024spring.html", "2024-03-01", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "家族割引キャンペーン", "掲載期間", "2024-06-03", "https://www.iijmio.jp/campaign/family.html", "2024-03-01", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "音声限定!SIM交換手数料割引", "掲載期間", "2024-06-03", "https://www.iijmio.jp/campaign/simchange/202401.html", "2024-01-18", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "シェアNo.1記念キャンペーン【音声SIM月額割引(既存契約)】", "掲載期間", "2024-06-03", "https://www.iijmio.jp/campaign/memberbenefit/202401.html", "2024-01-18", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "シェアNo.1記念キャンペーン【音声SIM月額割引(新規契約)・通話定額オプション割引・MNP回線(SIMのみ)契約でギフト券】", "掲載期間", "2024-06-03", "https://www.iijmio.jp/campaign/gigaplan2024spring/sim_1.html", "2024-01-18", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "ゴーゴーキャンペーン 音声限定!月額料金割引&データ増量", "掲載期間", "2024-01-17", "https://www.iijmio.jp/campaign/gigaplan2023winter/sim_1.html", "2023-09-22", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "ゴーゴーキャンペーン ギガプランご利用中の方も対象!データ増量", "掲載期間", "2024-01-17", "https://www.iijmio.jp/campaign/dataincrease/202309.html", "2023-09-22", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "セブン・イレブン限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2024-09-30", "https://www.iijmio.jp/campaign/sej/sej2408.html", "2023-08-01", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "IIJmioひかりバリュースタートキャンペーン", "掲載期間", "2024-07-24", "https://www.iijmio.jp/campaign/imh/hikaricp202312.html", "2023-10-03", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "ローソン限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2024-07-31", "https://www.iijmio.jp/campaign/loppi/2407.html", "2024-07-01", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "おトクに光はじめようキャンペーン", "掲載期間", "2024-05-31", "https://www.iijmio.jp/campaign/imh/hikaricp202403.html", "2024-03-15", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "セブン・イレブン限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2024-05-31", "https://www.iijmio.jp/campaign/sej/sej2405.html", "2024-05-01", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "ローソン限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2024-04-30", "https://www.iijmio.jp/campaign/loppi/2404.html", "2024-04-01", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "Japan Travel SIM(eSIM)限定 マチカフェギフト券プレゼントキャンペーン", "掲載期間", "2024-04-01", "https://www.iijmio.jp/campaign/archive/2024.html", "2024-03-19", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "セブン・イレブン限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2024-03-31", "https://www.iijmio.jp/campaign/sej/sej2403.html", "2024-03-01", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "ファミリーマート限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2024-02-26", "https://www.iijmio.jp/campaign/familymart/2402.html", "2024-02-06", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "ローソン限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2024-02-05", "https://www.iijmio.jp/campaign/loppi/2401.html", "2023-12-27", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "セブン・イレブン限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2024-01-09", "https://www.iijmio.jp/campaign/sej/sej2312.html", "2023-12-01", "https://www.iijmio.jp/campaign/archive/2024.html"], ["IIJmio", "施策", "クリスマスセール", "掲載期間", "2025-12-25", "https://www.iijmio.jp/campaign/christmassale2025.html", "2025-12-02", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "Black Fridayセール", "掲載期間", "2025-12-01", "https://www.iijmio.jp/campaign/blackfriday2025.html", "2025-11-05", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "ハッピーオータムキャンペーン スマホ大特価セール", "掲載期間", "2025-11-20", "https://www.iijmio.jp/campaign/gigaplan2025autumn/device_1.html", "2025-09-01", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "arrows新機種発売記念キャンペーン", "掲載期間", "2025-11-20", "https://www.iijmio.jp/campaign/device/fcnt_special202508_end.html", "2025-08-28", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "OPPO新機種発売記念キャンペーン", "掲載期間", "2025-09-30", "https://www.iijmio.jp/campaign/device/oppo_special202506.html", "2025-06-26", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "motorola新機種発売記念キャンペーン", "掲載期間", "2025-08-31", "https://www.iijmio.jp/campaign/device/motorola_special202507.html", "2025-07-04", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "サマーキャンペーン スマホ大特価セール", "掲載期間", "2025-08-31", "https://www.iijmio.jp/campaign/gigaplan2025summer/device_1.html", "2025-06-03", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "トクトクキャンペーン+ スマホ大特価セール", "掲載期間", "2025-06-02", "https://www.iijmio.jp/campaign/gigaplan2025spring/device_1.html", "2025-02-04", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "らくらくスマートフォン Lite MR01発売記念キャンペーン", "掲載期間", "2025-02-03", "https://www.iijmio.jp/campaign/device/fcnt_special202412.html", "2024-12-17", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "motorola razr 50 ultra 新機種発売記念キャンペーン", "掲載期間", "2025-02-03", "https://www.iijmio.jp/campaign/device/motorola_special202411.html", "2024-12-06", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "トクトクキャンペーン スマホ大特価セール", "掲載期間", "2025-02-03", "https://www.iijmio.jp/campaign/gigaplan2024winter/device_1.html", "2024-09-03", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "CMF Phone1新機種発売記念キャンペーン", "掲載期間", "2025-01-14", "https://www.iijmio.jp/campaign/device/nothing202410.html", "2024-10-01", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "音声限定!SIM交換手数料割引キャンペーン", "掲載期間", "2025-11-20", "https://www.iijmio.jp/campaign/simchange/202509.html", "2025-09-17", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "ハッピーオータムキャンペーン アップグレードでおトク!プラン変更で最大6ヵ月間 10分かけ放題コミ35GB月額1,950円", "掲載期間", "2025-11-20", "https://www.iijmio.jp/campaign/35giga-upgrade202509/", "2025-09-01", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "ハッピーオータムキャンペーン 最大6ヵ月間 20ギガ900円【音声SIM割引・音声SIMデータ増量・通話定額オプション割引】", "掲載期間", "2025-11-20", "https://www.iijmio.jp/campaign/gigaplan2025autumn/sim_1.html", "2025-09-01", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "ハッピーオータムキャンペーン データeSIMデビュー割", "掲載期間", "2025-09-30", "https://www.iijmio.jp/campaign/esimdebut202509/", "2025-09-01", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "サマーキャンペーン 最大3ヵ月間 45ギガ 1,950円【音声SIM割引・音声SIMデータ増量・通話定額オプション割引】", "掲載期間", "2025-08-31", "https://www.iijmio.jp/campaign/gigaplan2025summer/exlarge_1.html", "2025-06-03", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "サマーキャンペーン 最大3ヵ月間 20ギガ900円【音声SIM割引・音声SIMデータ増量・通話定額オプション割引】", "掲載期間", "2025-08-31", "https://www.iijmio.jp/campaign/gigaplan2025summer/large_1.html", "2025-06-03", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "サマーキャンペーン 最大3ヵ月間 5ギガ500円【音声SIM割引・通話定額オプション割引】", "掲載期間", "2025-08-31", "https://www.iijmio.jp/campaign/gigaplan2025summer/sim_1.html", "2025-06-03", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "サマーキャンペーン アップグレードでおトク!", "掲載期間", "2025-08-31", "https://www.iijmio.jp/campaign/35giga-upgrade202506/", "2025-06-03", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "<2回線目以降の申込はもっとおトク>トクトクキャンペーン+", "掲載期間", "2025-06-02", "https://www.iijmio.jp/campaign/sim-tsuika202502/", "2025-02-04", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "トクトクキャンペーン+【音声SIM割引・通話定額オプション割引】", "掲載期間", "2025-06-02", "https://www.iijmio.jp/campaign/gigaplan2025spring/sim_1.html", "2025-02-04", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "トクトクキャンペーン+【音声SIM データ増量】", "掲載期間", "2025-06-02", "https://www.iijmio.jp/campaign/gigaplan2025spring/large_1.html", "2025-02-04", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "春のプラン変更特典", "掲載期間", "2025-03-30", "https://www.iijmio.jp/campaign/changeplan202502/", "2025-02-04", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "トクトクキャンペーン 【音声SIM データ増量・通話定額オプション割引】", "掲載期間", "2025-02-03", "https://www.iijmio.jp/campaign/gigaplan2024winter/sim_1.html", "2024-09-03", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "トクトクキャンペーン 【大容量プラン 音声SIM割引】", "掲載期間", "2025-02-03", "https://www.iijmio.jp/campaign/gigaplan2024winter/large_1.html", "2024-09-03", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "トクトクキャンペーン データeSIM初期費用割引", "掲載期間", "2025-01-22", "https://www.iijmio.jp/campaign/esim/esim202409.html", "2024-09-03", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "ローソン限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2025-11-30", "https://www.iijmio.jp/campaign/loppi/2510.html", "2025-10-01", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "U-NEXT for スマートシネマ デビュー応援割引", "掲載期間", "2025-11-20", "https://www.iijmio.jp/campaign/u-next202510.html", "2025-10-16", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "セブン・イレブン限定 クーポンカード/デジタルプレゼントキャンペーン", "掲載期間", "2025-09-30", "https://www.iijmio.jp/campaign/sej/sej2506.html", "2025-06-01", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "ローソン限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2025-05-31", "https://www.iijmio.jp/campaign/loppi/2504.html", "2025-04-01", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "セブン・イレブン限定 クーポンカード/デジタルプレゼントキャンペーン", "掲載期間", "2025-03-31", "https://www.iijmio.jp/campaign/sej/sej2503.html", "2025-03-01", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "Xプレゼントキャンペーン", "掲載期間", "2025-02-28", "https://www.iijmio.jp/campaign/xcp202502.html", "2025-02-19", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "ローソン限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2025-02-28", "https://www.iijmio.jp/campaign/loppi/2502.html", "2025-02-01", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "IIJmioひかり・10ギガ デビューキャンペーン", "掲載期間", "2025-02-03", "https://www.iijmio.jp/campaign/imh/hikari10g202409.html", "2024-09-04", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "IIJmioひかり 新バリュースタートキャンペーン", "掲載期間", "2025-02-03", "https://www.iijmio.jp/campaign/imh/hikaricp202407.html", "2024-07-25", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "セブン・イレブン限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2025-01-09", "https://www.iijmio.jp/campaign/sej/sej2411.html", "2024-11-12", "https://www.iijmio.jp/campaign/archive/2025.html"], ["IIJmio", "施策", "年末年始セール", "掲載期間", "2027-01-04", "https://www.iijmio.jp/campaign/yearendsale2026.html", "2026-12-01", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "Black Fridayセール", "掲載期間", "2026-11-30", "https://www.iijmio.jp/campaign/blackfriday2026.html", "2026-11-05", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "arrows Alpha2 発売記念キャンペーン", "掲載期間", "2026-11-04", "https://www.iijmio.jp/campaign/device/fcnt_special202608_end.html", "2026-08-27", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "motorola razr fold発売記念キャンペーン", "掲載期間", "2026-11-04", "https://www.iijmio.jp/campaign/device/motorola_special202607_end.html", "2026-08-04", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "スマホ大特価セール", "掲載期間", "2026-11-04", "https://www.iijmio.jp/campaign/gigaplan2026autumn/device_1.html", "2026-06-09", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "夏のボーナスセール", "掲載期間", "2026-08-03", "https://www.iijmio.jp/campaign/summer-bonus-sale2026/", "2026-06-09", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "スマホ大特価セール", "掲載期間", "2026-06-08", "https://www.iijmio.jp/campaign/gigaplan2026spring/device_1.html", "2026-02-03", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "機種変更応援キャンペーン", "掲載期間", "2026-06-08", "https://www.iijmio.jp/campaign/phoneupgrade.html", "2026-02-03", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "スマホ大特価セール", "掲載期間", "2026-02-02", "https://www.iijmio.jp/campaign/gigaplan2025winter/device_1.html", "2025-11-21", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "IIJmio×すみっコぐらしコラボキャンペーン第3弾 SIM申し込みキャンペーン", "掲載期間", "2026-12-24", "https://www.iijmio.jp/collaboration/sumikko_202611/", "2026-11-17", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "音声限定 SIM交換手数料割引キャンペーン", "掲載期間", "2026-11-04", "https://www.iijmio.jp/campaign/simchange/202609.html", "2026-09-01", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "eSIMスタート応援キャンペーン", "掲載期間", "2026-11-04", "https://www.iijmio.jp/campaign/data-esim/", "2026-09-01", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "ハッピースマイルキャンペーン+", "掲載期間", "2026-11-04", "https://www.iijmio.jp/campaign/gigaplan2026autumn/small_1.html", "2026-06-09", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "ハッピープライスキャンペーン+", "掲載期間", "2026-11-04", "https://www.iijmio.jp/campaign/gigaplan2026autumn/sim_1.html", "2026-06-09", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "eSIM初期費用割引キャンペーン", "掲載期間", "2026-11-04", "https://www.iijmio.jp/campaign/esim/esim202603.html", "2026-03-01", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "25ギガプラン ステップアップキャンペーン", "掲載期間", "2026-10-30", "https://www.iijmio.jp/campaign/25giga-upgrade202609/", "2026-09-01", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "ハッピープライスキャンペーン", "掲載期間", "2026-06-08", "https://www.iijmio.jp/campaign/gigaplan2026spring/sim_1.html", "2026-02-03", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "15ギガプラン ステップアップキャンペーン", "掲載期間", "2026-03-30", "https://www.iijmio.jp/campaign/15giga-upgrade202602/", "2026-02-20", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "15ギガプラン お試し割", "掲載期間", "2026-01-21", "https://www.iijmio.jp/campaign/15giga-upgrade202511/", "2025-11-21", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "eSIM初期費用割引キャンペーン", "掲載期間", "2026-01-21", "https://www.iijmio.jp/campaign/esim/esim202511.html", "2025-11-21", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "ローソン限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2026-11-30", "https://www.iijmio.jp/campaign/loppi/2610.html", "2026-10-01", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "Huluワンコインスタートキャンペーン", "掲載期間", "2026-09-30", "https://www.iijmio.jp/campaign/hulu202609.html", "2026-07-24", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "海外eSIM夏休み応援キャンペーン", "掲載期間", "2026-09-30", "https://www.iijmio.jp/campaign/gtsesim2607.html", "2026-07-07", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "セブン‐イレブン限定!IIJmioクーポンカード/デジタルキャンペーン", "掲載期間", "2026-09-30", "https://www.iijmio.jp/campaign/sej/sej2606.html", "2026-06-01", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "ローソン限定 クーポンカード/デジタル増量キャンペーン", "掲載期間", "2026-05-31", "https://www.iijmio.jp/campaign/loppi/2604.html", "2026-04-01", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "IIJmio 海外eSIM発売記念キャンペーン", "掲載期間", "2026-05-11", "https://www.iijmio.jp/campaign/gtsesim2603.html", "2026-03-25", "https://www.iijmio.jp/campaign/archive/"], ["IIJmio", "施策", "セブン・イレブン限定 クーポンカード/デジタルプレゼントキャンペーン", "掲載期間", "2026-03-31", "https://www.iijmio.jp/campaign/sej/sej2512.html", "2025-12-01", "https://www.iijmio.jp/campaign/archive/"], ["docomo", "施策", "ドコモ光 10ギガ基本料金最大6か月間ワンコインキャンペーン", "掲載期間", "2026-11-30", "https://www.docomo.ne.jp/campaign_event/close/", "2024-08-29", "https://www.docomo.ne.jp/campaign_event/close/"], ["docomo", "施策", "ahamo光 10ギガ基本料金最大6か月間ワンコインキャンペーン", "掲載期間", "2026-11-30", "https://www.docomo.ne.jp/campaign_event/close/", "2024-08-29", "https://www.docomo.ne.jp/campaign_event/close/"], ["docomo", "施策", "「ahamo光 1ギガ/10ギガ(2年定期契約)のお申込みでdポイント(期間・用途限定)最大10,000ptプレゼント!」キャンペーン", "掲載期間", "2026-09-30", "https://www.docomo.ne.jp/campaign_event/close/", "2026-07-01", "https://www.docomo.ne.jp/campaign_event/close/"], ["docomo", "施策", "home 5G 6か月分実質0円キャンペーン", "掲載期間", "2026-05-07", "https://www.docomo.ne.jp/campaign_event/close/", "2026-03-06", "https://www.docomo.ne.jp/campaign_event/close/"], ["docomo", "施策", "ドコモでApple Watchご購入&ワンナンバーサービスご契約でdポイントプレゼントキャンペーン", "掲載期間", "2026-04-30", "https://www.docomo.ne.jp/campaign_event/close/", "2022-11-22", "https://www.docomo.ne.jp/campaign_event/close/"], ["docomo", "施策", "【公式Web 期間限定】ドコモ光 新規 dポイント増額キャンペーン", "掲載期間", "2025-03-31", "https://www.docomo.ne.jp/campaign_event/close/", "2024-12-25", "https://www.docomo.ne.jp/campaign_event/close/"], ["docomo", "施策", "【公式Web 期間限定】ahamo光 新規 dポイント増額キャンペーン", "掲載期間", "2025-03-31", "https://www.docomo.ne.jp/campaign_event/close/", "2024-12-25", "https://www.docomo.ne.jp/campaign_event/close/"], ["docomo", "施策", "ドコモ光テレビオプション/スカパー! 乗り換え特典", "掲載期間", "2024-09-30", "https://www.docomo.ne.jp/campaign_event/close/", "2024-06-01", "https://www.docomo.ne.jp/campaign_event/close/"], ["docomo", "施策", "【期間限定】home 5G U25 dポイント増額キャンペーン", "掲載期間", "2025-01-31", "https://www.docomo.ne.jp/campaign_event/close/", "2024-11-15", "https://www.docomo.ne.jp/campaign_event/close/"], ["mineo", "施策", "月額料金割引キャンペーン（契約変更）", "掲載期間", "2022-05-31", "https://web.archive.org/web/20220426032132id_/https://mineo.jp/campaign/", "2022-02-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "マイピタ割引キャンペーン（契約変更）", "掲載期間", "2023-05-31", "https://web.archive.org/web/20230405091143id_/https://mineo.jp/campaign/", "2023-02-01", "https://mineo.jp/campaign/"], ["mineo", "施策", "moto g52j 5G購入で電子マネーギフトプレゼントキャンペーン（追加購入等）", "掲載期間", "2023-05-31", "https://web.archive.org/web/20230405091143id_/https://mineo.jp/campaign/", "2023-04-03", "https://mineo.jp/campaign/"], ["mineo", "施策", "春のマイネオ割（2026年）", "掲載期間", "2026-06-03", "https://web.archive.org/web/20260415150002id_/https://mineo.jp/campaign/", "2026-02-03", "https://mineo.jp/campaign/"], ["イオンモバイル", "施策", "家族でシェアしてフレッシュスタート（Web）", "掲載期間", "2026-06-01", "https://web.archive.org/web/20260421161041id_/https://aeonmobile.jp/campaign/", "2026-04-01", "https://aeonmobile.jp/campaign/"], ["povo", "施策", "5G SA提供開始記念キャンペーン!", "掲載期間", "2026-10-31", "https://povo.jp/campaign/unpublished/", "2026-08-25", "https://povo.jp/campaign/unpublished/"], ["povo", "施策", "データ増量祭!対象のいつものトッピングが最大15GB増量!", "掲載期間", "2026-11-30", "https://povo.jp/campaign/unpublished/", "2026-11-26", "https://povo.jp/campaign/unpublished/"], ["povo", "施策", "【LAWSON限定】「クラフトボス」povo2.0のギガかならずもらえる!キャンペーン", "掲載期間", "2026-12-28", "https://povo.jp/campaign/unpublished/", "2026-10-05", "https://povo.jp/campaign/unpublished/"], ["povo", "施策", "Google Birthday × povo 2.0 5周年キャンペーン", "掲載期間", "2026-10-21", "https://povo.jp/campaign/unpublished/", "2026-09-25", "https://povo.jp/campaign/unpublished/"], ["povo", "施策", "データ増量祭!対象のいつものトッピングが最大15GB増量!", "掲載期間", "2026-09-30", "https://povo.jp/campaign/unpublished/", "2026-09-24", "https://povo.jp/campaign/unpublished/"], ["povo", "施策", "新幹線改札「ピッ」で3時間データ使い放題プレゼント", "掲載期間", "2026-12-17", "https://povo.jp/campaign/unpublished/", "2026-09-18", "https://povo.jp/campaign/unpublished/"], ["povo", "施策", "オンライン診療をデータで応援!", "掲載期間", "2026-09-30", "https://povo.jp/campaign/unpublished/", "2026-09-10", "https://povo.jp/campaign/unpublished/"], ["povo", "施策", "横浜スタジアム限定!データ容量0.5GB(24時間)を無料でチャージ!", "掲載期間", "2026-10-07", "https://povo.jp/campaign/unpublished/", "2026-09-08", "https://povo.jp/campaign/unpublished/"], ["povo", "施策", "「SWEET LOVE SHOWER」会場限定で povo Data Oasisが0.5GBに増量!", "掲載期間", "2026-08-30", "https://povo.jp/campaign/unpublished/", "2026-08-28", "https://povo.jp/campaign/unpublished/"], ["povo", "施策", "ペイディを利用してpovo 認定中古スマホを購入すると必ず、20%キャッシュバック!", "掲載期間", "2026-08-31", "https://povo.jp/campaign/unpublished/?absolutepage=2", "2026-08-03", "https://povo.jp/campaign/unpublished/?absolutepage=2"], ["povo", "施策", "データ増量祭!対象のいつものトッピングが最大15GB増量!", "掲載期間", "2026-07-31", "https://povo.jp/campaign/unpublished/?absolutepage=2", "2026-07-28", "https://povo.jp/campaign/unpublished/?absolutepage=2"], ["povo", "施策", "海外データ 1つ買うと、もう1つもらえる!", "掲載期間", "2026-09-30", "https://povo.jp/campaign/unpublished/?absolutepage=2", "2026-07-14", "https://povo.jp/campaign/unpublished/?absolutepage=2"], ["povo", "施策", "povoで当てよう!EBiDAN THE LIVE 2026", "掲載期間", "2026-07-26", "https://povo.jp/campaign/unpublished/?absolutepage=2", "2026-07-08", "https://povo.jp/campaign/unpublished/?absolutepage=2"], ["povo", "施策", "おともだち紹介キャンペーン", "掲載期間", "2026-06-30", "https://povo.jp/campaign/unpublished/?absolutepage=2", "2026-06-01", "https://povo.jp/campaign/unpublished/?absolutepage=2"], ["povo", "施策", "povo2.0でペイディを初めて利用する方限定!対象のトッピングをペイディで購入すると、最大1,000円キャッシュバック!", "掲載期間", "2026-06-30", "https://povo.jp/campaign/unpublished/?absolutepage=2", "2026-06-01", "https://povo.jp/campaign/unpublished/?absolutepage=2"], ["povo", "施策", "データ増量祭!対象のいつものトッピングが最大15GB増量!", "掲載期間", "2026-05-31", "https://povo.jp/campaign/unpublished/?absolutepage=2", "2026-05-28", "https://povo.jp/campaign/unpublished/?absolutepage=2"], ["povo", "施策", "Google ストアコラボキャンペーン|Google Pixel 10a がおトクに購入できる", "掲載期間", "2026-06-29", "https://povo.jp/campaign/unpublished/?absolutepage=2", "2026-05-20", "https://povo.jp/campaign/unpublished/?absolutepage=2"], ["povo", "施策", "povo2.0新規ご登録でYouTube チャンネルメンバーシップが当たる!", "掲載期間", "2026-05-31", "https://povo.jp/campaign/unpublished/?absolutepage=3", "2026-04-24", "https://povo.jp/campaign/unpublished/?absolutepage=3"], ["povo", "施策", "GW限定!対象の使い放題トッピング購入でBIG1000プレゼントキャンペーン!", "掲載期間", "2026-05-11", "https://povo.jp/campaign/unpublished/?absolutepage=3", "2026-04-23", "https://povo.jp/campaign/unpublished/?absolutepage=3"], ["povo", "施策", "データ増量祭!対象のいつものトッピングが最大15GB増量!", "掲載期間", "2026-03-31", "https://povo.jp/campaign/unpublished/?absolutepage=3", "2026-03-26", "https://povo.jp/campaign/unpublished/?absolutepage=3"], ["povo", "施策", "Google ストアコラボキャンペーン", "掲載期間", "2026-03-30", "https://povo.jp/campaign/unpublished/?absolutepage=3", "2026-02-25", "https://povo.jp/campaign/unpublished/?absolutepage=3"], ["povo", "施策", "「使い放題ボーナス」キャンペーン", "掲載期間", "2026-01-31", "https://povo.jp/campaign/unpublished/?absolutepage=3", "2026-01-09", "https://povo.jp/campaign/unpublished/?absolutepage=3"], ["povo", "施策", "歳末ボーナス", "掲載期間", "2025-12-31", "https://povo.jp/campaign/unpublished/?absolutepage=3", "2025-12-25", "https://povo.jp/campaign/unpublished/?absolutepage=3"], ["povo", "施策", "海外データ 1つ買うと、もう1つもらえる!", "掲載期間", "2026-01-13", "https://povo.jp/campaign/unpublished/?absolutepage=3", "2025-12-16", "https://povo.jp/campaign/unpublished/?absolutepage=3"], ["povo", "施策", "2025年 年末年始キャンペーン", "掲載期間", "2026-01-31", "https://povo.jp/campaign/unpublished/?absolutepage=3", "2025-12-10", "https://povo.jp/campaign/unpublished/?absolutepage=3"], ["povo", "施策", "データ増量祭!対象のいつものトッピングが最大15GB増量!", "掲載期間", "2025-11-30", "https://povo.jp/campaign/unpublished/?absolutepage=4", "2025-11-27", "https://povo.jp/campaign/unpublished/?absolutepage=4"], ["povo", "施策", "Googleストアで対象機種を購入すると、Googleストアポイント5,000円分プレゼント!", "掲載期間", "2025-12-02", "https://povo.jp/campaign/unpublished/?absolutepage=4", "2025-11-21", "https://povo.jp/campaign/unpublished/?absolutepage=4"], ["povo", "施策", "povo2.0新規ご登録でYouTube チャンネルメンバーシップが当たる!", "掲載期間", "2025-11-30", "https://povo.jp/campaign/unpublished/?absolutepage=4", "2025-11-13", "https://povo.jp/campaign/unpublished/?absolutepage=4"], ["povo", "施策", "ささやか割キャンペーン!", "掲載期間", "2026-03-31", "https://povo.jp/campaign/unpublished/?absolutepage=4", "2025-10-01", "https://povo.jp/campaign/unpublished/?absolutepage=4"], ["povo", "施策", "データ増量祭!対象のいつものトッピングが最大15GB増量!", "掲載期間", "2025-09-30", "https://povo.jp/campaign/unpublished/?absolutepage=4", "2025-09-25", "https://povo.jp/campaign/unpublished/?absolutepage=4"], ["povo", "施策", "おともだち紹介キャンペーン", "掲載期間", "2024-11-30", "https://povo.jp/campaign/unpublished/?absolutepage=4", "2024-09-19", "https://povo.jp/campaign/unpublished/?absolutepage=4"], ["povo", "施策", "1年間トッピング デビュー割", "掲載期間", "2024-12-31", "https://povo.jp/campaign/unpublished/?absolutepage=4", "2024-10-18", "https://povo.jp/campaign/unpublished/?absolutepage=4"], ["povo", "施策", "新規加入でデータボーナス222GB(3日間)&抽選でAmazonギフトカード 500円分プレゼント!", "掲載期間", "2024-06-30", "https://povo.jp/campaign/unpublished/?absolutepage=4", "2024-06-13", "https://povo.jp/campaign/unpublished/?absolutepage=4"], ["povo", "施策", "新規加入でデータボーナス100GB(3日間)&抽選でローソンお買物券600円分(300円 2枚)をプレゼント!", "掲載期間", "2024-08-31", "https://povo.jp/campaign/unpublished/?absolutepage=5", "2024-08-01", "https://povo.jp/campaign/unpublished/?absolutepage=5"], ["povo", "施策", "新規加入でデータボーナス100GB(3日間)&抽選でU-NEXTギフトコード 1,100ポイントをプレゼント!", "掲載期間", "2024-07-22", "https://povo.jp/campaign/unpublished/?absolutepage=5", "2024-07-10", "https://povo.jp/campaign/unpublished/?absolutepage=5"], ["povo", "施策", "データボーナス100GB(3日間)プレゼント!", "掲載期間", "2024-09-30", "https://povo.jp/campaign/unpublished/?absolutepage=5", "2024-09-12", "https://povo.jp/campaign/unpublished/?absolutepage=5"], ["povo", "施策", "対象トッピング購入でPontaポイントもらえる!", "掲載期間", "2024-11-30", "https://povo.jp/campaign/unpublished/?absolutepage=5", "2024-09-19", "https://povo.jp/campaign/unpublished/?absolutepage=5"], ["povo", "施策", "クレカで#ギガ活 powered by Nudge ナッジクレカ利用応援キャンペーン", "掲載期間", "2024-10-31", "https://povo.jp/campaign/unpublished/?absolutepage=5", "2024-10-01", "https://povo.jp/campaign/unpublished/?absolutepage=5"], ["povo", "施策", "対象のトッピング購入でAmazonプライム3ヶ月分がついてくる!", "掲載期間", "2024-10-31", "https://povo.jp/campaign/unpublished/?absolutepage=6", "2024-10-15", "https://povo.jp/campaign/unpublished/?absolutepage=6"], ["povo", "施策", "1年間トッピング購入で、データ使い放題(24時間)3回分ついてくる!", "掲載期間", "2024-11-30", "https://povo.jp/campaign/unpublished/?absolutepage=6", "2024-11-26", "https://povo.jp/campaign/unpublished/?absolutepage=6"], ["povo", "施策", "クレカで#ギガ活 powered by Nudge 利用開始で大容量ギガが当たるキャンペーン!", "掲載期間", "2025-01-31", "https://povo.jp/campaign/unpublished/?absolutepage=6", "2024-12-01", "https://povo.jp/campaign/unpublished/?absolutepage=6"], ["povo", "施策", "新規加入でデータボーナス5GB(3日間)&U-NEXTギフトコードプレゼント!", "掲載期間", "2024-12-25", "https://povo.jp/campaign/unpublished/?absolutepage=6", "2024-12-16", "https://povo.jp/campaign/unpublished/?absolutepage=6"], ["povo", "施策", "おともだち紹介キャンペーン", "掲載期間", "2025-01-06", "https://povo.jp/campaign/unpublished/?absolutepage=6", "2024-12-26", "https://povo.jp/campaign/unpublished/?absolutepage=6"], ["povo", "施策", "povo Data Oasis ギガ2倍チャレンジ!ローソンへの来店でチャージできるデータ容量を0.2GBに増量!", "掲載期間", "2025-09-15", "https://povo.jp/campaign/unpublished/?absolutepage=6", "2025-09-09", "https://povo.jp/campaign/unpublished/?absolutepage=6"], ["povo", "施策", "povo2.0新規ご登録でYouTube チャンネルメンバーシップ1ヶ月無料が当たる!", "掲載期間", "2025-09-12", "https://povo.jp/campaign/unpublished/?absolutepage=6", "2025-08-19", "https://povo.jp/campaign/unpublished/?absolutepage=6"], ["povo", "施策", "海外データ 1つ買うと、もう1つもらえる!", "掲載期間", "2025-09-30", "https://povo.jp/campaign/unpublished/?absolutepage=6", "2025-07-25", "https://povo.jp/campaign/unpublished/?absolutepage=6"], ["povo", "施策", "データ増量祭!対象トッピングが10%増量!", "掲載期間", "2025-07-31", "https://povo.jp/campaign/unpublished/?absolutepage=6", "2025-07-24", "https://povo.jp/campaign/unpublished/?absolutepage=6"], ["povo", "施策", "おともだち紹介キャンペーン", "掲載期間", "2025-07-31", "https://povo.jp/campaign/unpublished/?absolutepage=7", "2025-06-12", "https://povo.jp/campaign/unpublished/?absolutepage=7"], ["povo", "施策", "povo Data Oasis ギガ2倍チャレンジ!ローソンへの来店で最大2GBデータ容量がもらえる!", "掲載期間", "2025-06-16", "https://povo.jp/campaign/unpublished/?absolutepage=7", "2025-06-03", "https://povo.jp/campaign/unpublished/?absolutepage=7"], ["povo", "施策", "1年間トッピング デビュー割", "掲載期間", "2025-05-31", "https://povo.jp/campaign/unpublished/?absolutepage=7", "2025-05-01", "https://povo.jp/campaign/unpublished/?absolutepage=7"], ["povo", "施策", "データ増量祭!対象トッピングが10%増量!", "掲載期間", "2025-05-31", "https://povo.jp/campaign/unpublished/?absolutepage=7", "2025-05-22", "https://povo.jp/campaign/unpublished/?absolutepage=7"], ["povo", "施策", "新規登録で海外ローミングが利用できる!", "掲載期間", "2025-08-31", "https://povo.jp/campaign/unpublished/?absolutepage=7", "2025-05-30", "https://povo.jp/campaign/unpublished/?absolutepage=7"], ["povo", "施策", "ギガチャージカード購入&エントリーでQUOカードPay200円分をプレゼント!", "掲載期間", "2025-05-31", "https://povo.jp/campaign/unpublished/?absolutepage=7", "2025-04-28", "https://povo.jp/campaign/unpublished/?absolutepage=7"], ["povo", "施策", "新規登録でデータボーナス5GB(3日間)&抽選で Uber Eats ギフトカードが必ず当たる!", "掲載期間", "2025-05-31", "https://povo.jp/campaign/unpublished/?absolutepage=7", "2025-04-17", "https://povo.jp/campaign/unpublished/?absolutepage=7"], ["povo", "施策", "データ増量祭!対象トッピングが10%増量!", "掲載期間", "2025-03-31", "https://povo.jp/campaign/unpublished/?absolutepage=7", "2025-03-24", "https://povo.jp/campaign/unpublished/?absolutepage=7"], ["povo", "施策", "1年間トッピング デビュー割", "掲載期間", "2025-03-31", "https://povo.jp/campaign/unpublished/?absolutepage=8", "2025-03-03", "https://povo.jp/campaign/unpublished/?absolutepage=8"], ["povo", "施策", "「月末っちょ」トッピング購入すると、抽選で「月末っちょダンベル」プレゼント", "掲載期間", "2025-02-28", "https://povo.jp/campaign/unpublished/?absolutepage=8", "2025-02-21", "https://povo.jp/campaign/unpublished/?absolutepage=8"], ["povo", "施策", "おともだち紹介キャンペーン", "掲載期間", "2025-03-31", "https://povo.jp/campaign/unpublished/?absolutepage=8", "2025-03-03", "https://povo.jp/campaign/unpublished/?absolutepage=8"], ["povo", "施策", "対象のトッピング購入でAmazonプライム3ヶ月分がついてくる!", "掲載期間", "2025-02-28", "https://povo.jp/campaign/unpublished/?absolutepage=8", "2025-02-13", "https://povo.jp/campaign/unpublished/?absolutepage=8"], ["povo", "施策", "海外データ 1つ買うと、もう1つもらえる!", "掲載期間", "2025-04-30", "https://povo.jp/campaign/unpublished/?absolutepage=8", "2025-02-04", "https://povo.jp/campaign/unpublished/?absolutepage=8"], ["povo", "施策", "データ増量祭!対象トッピングが10%増量!", "掲載期間", "2025-01-31", "https://povo.jp/campaign/unpublished/?absolutepage=8", "2025-01-23", "https://povo.jp/campaign/unpublished/?absolutepage=8"], ["povo", "施策", "かけ放題 デビューキャンペーン", "掲載期間", "2025-12-31", "https://povo.jp/campaign/unpublished/?absolutepage=8", "2025-01-14", "https://povo.jp/campaign/unpublished/?absolutepage=8"], ["povo", "施策", "Pontaパス入会でギガゲット!キャンペーン", "掲載期間", "2025-03-31", "https://povo.jp/campaign/unpublished/?absolutepage=8", "2024-10-02", "https://povo.jp/campaign/unpublished/?absolutepage=8"], ["povo", "施策", "おともだち紹介キャンペーン", "掲載期間", "2024-09-11", "https://povo.jp/campaign/unpublished/?absolutepage=8", "2024-07-11", "https://povo.jp/campaign/unpublished/?absolutepage=8"], ["povo", "施策", "365日間のトッピングをおトクに購入しませんか?キャンペーン", "掲載期間", "2024-05-31", "https://povo.jp/campaign/unpublished/?absolutepage=8", "2024-05-27", "https://povo.jp/campaign/unpublished/?absolutepage=8"], ["povo", "施策", "365日間のトッピングをおトクに購入しませんか?キャンペーン", "掲載期間", "2024-04-30", "https://povo.jp/campaign/unpublished/?absolutepage=9", "2024-04-25", "https://povo.jp/campaign/unpublished/?absolutepage=9"], ["povo", "施策", "新規加入でデータボーナス100GB(3日間)&抽選でDMMオンクレキャンペーンコード1,000円相当分プレゼント!", "掲載期間", "2024-04-26", "https://povo.jp/campaign/unpublished/?absolutepage=9", "2024-03-26", "https://povo.jp/campaign/unpublished/?absolutepage=9"], ["povo", "施策", "あと払い (ペイディ)で「データ追加3GB(30日間)」トッピングを購入すると全額キャッシュバック!", "掲載期間", "2024-06-30", "https://povo.jp/campaign/unpublished/?absolutepage=10", "2024-02-01", "https://povo.jp/campaign/unpublished/?absolutepage=10"], ["povo", "施策", "ART OF MIKU×povoキャンペーン", "掲載期間", "2024-03-04", "https://povo.jp/campaign/unpublished/?absolutepage=10", "2024-02-01", "https://povo.jp/campaign/unpublished/?absolutepage=10"], ["povo", "施策", "新規加入でデータボーナス100GB(3日間)&抽選でスシローお食事券1,000円分プレゼント!", "掲載期間", "2024-01-31", "https://povo.jp/campaign/unpublished/?absolutepage=10", "2024-01-24", "https://povo.jp/campaign/unpublished/?absolutepage=10"], ["povo", "施策", "お買い得なトッピング、試してみませんかキャンペーン", "掲載期間", "2024-01-31", "https://povo.jp/campaign/unpublished/?absolutepage=10", "2024-01-23", "https://povo.jp/campaign/unpublished/?absolutepage=10"], ["povo", "施策", "他社からお乗り換えでau PAY 残高還元キャンペーン!", "掲載期間", "2025-04-30", "https://povo.jp/campaign/unpublished/?absolutepage=10", "2023-12-15", "https://povo.jp/campaign/unpublished/?absolutepage=10"], ["povo", "施策", "お買い得なトッピング、試してみませんかキャンペーン", "掲載期間", "2023-11-30", "https://povo.jp/campaign/unpublished/?absolutepage=10", "2023-11-24", "https://povo.jp/campaign/unpublished/?absolutepage=10"], ["povo", "施策", "Google Play Points がpovoのギガと交換可能に!!", "掲載期間", "2023-06-30", "https://povo.jp/campaign/unpublished/?absolutepage=11", "2023-03-30", "https://povo.jp/campaign/unpublished/?absolutepage=11"], ["povo", "施策", "povo2.0 × auスマートパスプレミアム入会キャンペーン", "掲載期間", "2023-03-31", "https://povo.jp/campaign/unpublished/?absolutepage=11", "2023-02-06", "https://povo.jp/campaign/unpublished/?absolutepage=11"], ["povo", "施策", "BIGLOBEモバイルの方限定povoへの乗り換え特典", "掲載期間", "2022-09-30", "https://povo.jp/campaign/unpublished/?absolutepage=12", "2022-03-25", "https://povo.jp/campaign/unpublished/?absolutepage=12"], ["スターモバイル", "施策", "eSIM発行手数料無料（SIM再発行受付）", "掲載期間", "2026-12-31", "https://support.starservice.jp/hc/ja/articles/51104453642137--%E6%9C%9F%E9%96%93%E9%99%90%E5%AE%9A-eSIM%E7%99%BA%E8%A1%8C%E6%89%8B%E6%95%B0%E6%96%99%E7%84%A1%E6%96%99%E3%82%AD%E3%83%A3%E3%83%B3%E3%83%9A%E3%83%BC%E3%83%B3", "2025-10-10", "https://support.starservice.jp/hc/ja/articles/51104453642137--%E6%9C%9F%E9%96%93%E9%99%90%E5%AE%9A-eSIM%E7%99%BA%E8%A1%8C%E6%89%8B%E6%95%B0%E6%96%99%E7%84%A1%E6%96%99%E3%82%AD%E3%83%A3%E3%83%B3%E3%83%9A%E3%83%BC%E3%83%B3"], ["LINEMO", "施策", "通話オプション割引キャンペーン（初代）", "掲載期間", "2023-07-03", "https://www.linemo.jp/campaign/linemo_detamon_202103/pdf/telephone_optioncpn01_20230529.pdf?240326=#page=1", "2021-03-17", "https://www.linemo.jp/campaign/linemo_detamon_202103/pdf/telephone_optioncpn01_20230529.pdf?240326=#page=1"], ["LINEMO", "施策", "通話オプション割引キャンペーン2（旧2プラン新規契約分）", "掲載期間", "2024-07-29", "https://www.linemo.jp/info/press/2023/23052901.html", "2023-07-04", "https://www.linemo.jp/info/press/2023/23052901.html"]]);

for(const p of phones)if(p.c==="J:COM MOBILE" && p.n==="MIVE ケースマ" && !p.d && p.s[14]==="Android 14 Go edition"){p.d="2026-02-26";p.refs=[...(p.refs||[]),"https://newsreleases.jcom.co.jp/news/20260212_19863.html"];}
