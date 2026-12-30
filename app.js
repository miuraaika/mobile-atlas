const $ = (id) => document.getElementById(id),
  device = location.pathname.endsWith("devices.html"),
  data = device ? phones : plans,
  icon = (n) => icons[n] || "",
  esc = (x) =>
    String(x ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  num = (x) => x.toLocaleString("ja-JP"),
  money = (x) => (x == null ? "未確認" : num(x) + "円"),
  date = (x) => (x ? x.replaceAll("-", "/") : "未確認"),
  norm = (x) =>
    String(x)
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[ぁ-ゖ]/g, (l) => String.fromCharCode(l.charCodeAt() + 96))
      .replace(/[\s.・:ー\-／/]/g, ""),
  unique = (a) => [...new Set(a)];
const years = Array.from(
  { length: Number(atlasUpdates.lastRun.slice(0, 4)) - 2021 },
  (_, i) => Number(atlasUpdates.lastRun.slice(0, 4)) - i,
);
const carriers = unique(plans.map((x) => x.c)),
  makers = unique(phones.map((x) => x.m)).sort(),
  colors = {
    docomo: "#cb183b",
    au: "#ed6705",
    SoftBank: "#59606e",
    楽天モバイル: "#c6005c",
    ahamo: "#077f69",
    "UQ mobile": "#1179b7",
    "Y!mobile": "#e61c38",
    LINEMO: "#019c64",
    Apple: "#303040",
    Google: "#3579e7",
    Samsung: "#244bc0",
    Sony: "#161623",
    SHARP: "#d92938",
    mineo: "#388730",
  },
  marks = {
    docomo: "d",
    au: "au",
    SoftBank: "〓",
    楽天モバイル: "R",
    ahamo: "a",
    "UQ mobile": "UQ",
    "Y!mobile": "Y!",
    LINEMO: "L",
    Apple: "A",
  };
const aliases = {
  docomo: "ドコモ",
  au: "エーユー KDDI",
  SoftBank: "ソフトバンク",
  ahamo: "アハモ",
  "UQ mobile": "UQモバイル ユーキュー",
  "Y!mobile": "ワイモバイル ワイモバ",
  楽天モバイル: "楽天 Rakuten",
  mineo: "マイネオ",
  BIGLOBEモバイル: "BICLOBE ビッグローブ",
  だれでもモバイル: "誰でもモバイル",
  LINEMO: "ラインモ",
  "J:COM MOBILE": "ジェイコム JCOMモバイル",
  IIJmio: "アイアイジェイミオ",
  Google: "グーグル ピクセル",
  Apple: "アップル アイフォン アイフォーン",
  Sony: "ソニー エクスペリア",
  Samsung: "ギャラクシー サムスン",
  SHARP: "シャープ アクオス",
};
const logo = (c) =>
    '<span class="logo" style="color:' +
    (colors[c] || "#6957c8") +
    '">' +
    esc(marks[c] || c.slice(0, 1)) +
    "</span>",
  tag = (s, cl = "") => '<span class="tag ' + cl + '">' + s + "</span>",
  options = (arr, first = "") =>
    (first ? '<option value="">' + first + "</option>" : "") +
    arr.map((x) => "<option>" + esc(x) + "</option>").join(""),
  fact = (k, v) =>
    '<div class="facts"><span>' +
    k +
    "</span><b>" +
    esc(v || "未確認") +
    "</b></div>",
  hd = (ico, s) => "<h3>" + icon(ico) + s + "</h3>",
  hint = (t) => '<p class="hint">' + esc(t) + "</p>";
const header = device ? "端末検索" : "プラン検索",
  key = (a) => (device ? "d" : "p") + [a.c, a.n, a.model].join("|");
let bookmarks = [];
try {
  bookmarks = JSON.parse(localStorage.getItem("mobile-saved") || "[]");
} catch {}
let showSaved = false,
  selected = null,
  tab = 0,
  tier = 0,
  discounts = new Set(),
  option = -1,
  scrollYBefore = 0;
const specNames = [
  "CPU / SoC",
  "GPU",
  "RAM",
  "ストレージ",
  "ディスプレイ",
  "解像度",
  "リフレッシュレート",
  "カメラ（主に背面）",
  "バッテリー",
  "防水・防塵",
  "生体認証",
  "通信規格（抜粋）",
  "重量",
  "サイズ",
  "初期OS（系統）",
  "サポート終了時OS",
  "仕様表記載のOS",
];
document
  .querySelectorAll("[data-i]")
  .forEach((x) => (x.innerHTML = icon(x.dataset.i)));
$(device ? "devices" : "plans").className = "on";
$("kicker").textContent = device ? "DEVICE FINDER" : "PLAN FINDER";
document.querySelector("h1").textContent = header;
$("coverage").innerHTML =
  (device
    ? makers.length + "メーカー　／　" + phones.length + "件（型番・販売元別）"
    : carriers.length + "ブランド　／　" + plans.length + "件（容量別）") +
  "　" +
  icon("info");
$("q").placeholder = device
  ? "機種名、型番、メーカーで検索"
  : "プラン名、キャリア、キーワードで検索";
$("carrier").innerHTML = options(carriers, "全キャリア");
$("sort").innerHTML = options(
  device
    ? ["標準順", "発売が新しい順", "発売価格が安い順", "機種名順"]
    : ["標準順", "料金が安い順", "容量が多い順", "提供開始が新しい順"],
);
const sel = (id, title, list) =>
  "<label>" +
  title +
  '<select id="' +
  id +
  '">' +
  options(list, "指定なし") +
  "</select></label>";
$("extra").innerHTML =
  (device
    ? sel("year", "発売年", years) +
      sel("priced", "キャリア価格", ["価格の記録あり"]) +
      sel("offerYear", "価格資料の年", years) +
      sel("method", "資料の購入条件", [
        "MNP",
        "新規",
        "新規2回線目以降",
        "機種変更",
        "番号移行",
        "一括",
        "24回",
        "36回",
        "48回",
        "60回",
        "72回",
        "回収",
      ]) +
      sel("os", "OS", ["iOS", "Android"]) +
      sel("memory", "ストレージ", [
        "64GB",
        "128GB",
        "256GB",
        "512GB",
        "1TB",
        "2TB",
      ])
    : '<label>料金照会日<input type="date" id="at" max="' +
      asOf +
      '" value="' +
      asOf +
      '"></label>' +
      sel("sbDate19","SoftBank 2026年7月改定",["7月1日（通常）","7月21日（一部の20日締め）"]) +
      sel("known", "適用時期", ["適用日の記録あり"]) +
      sel("status", "受付状況", ["終了記録あり", "終了記録なし"]) +
      sel("size", "容量（最大枠）", [
        "3GB以下",
        "3GB超〜10GB",
        "10GB超〜30GB",
        "30GB超",
        "無制限",
      ]) +
      '<label>基本料の下限が次の金額以内<input type="number" id="budget" min="0" placeholder="円 / 月"></label>') +
  '<button id="reset">' +
  icon("rotate-ccw") +
  "条件をリセット</button>";
if (device)
  $("datelabel").innerHTML =
    icon("cpu") +
    '<select id="maker" aria-label="メーカー">' +
    options(makers, "全メーカー") +
    "</select>";
else $("contract").max = asOf;
const val = (id) => $(id)?.value || "",
  asat = () => val("at") || asOf;
const labelGB = (g) =>
  g == null ? "容量未確認" : g === 0 ? "無制限" : g + "GB";
function versions19(a) {
  if(a.c!=="SoftBank" || !val("sbDate19").startsWith("7月21日")) return a.versions;
  return a.versions.map((v,i)=>i>0 && v[0]==="2026-07-01"?["2026-07-21",v[1]]:v);
}
function version(a, t) {
  if (a.neo14 && t === "2025-02-28" && val("contract") === t)
    return [t, a.versions[1][1]];
  if (a.history14 && t.slice(0, 7) < a.history14[1])
    return t < a.history14[0]
      ? undefined
      : [a.history14[0], [[a.history14[2], a.history14[3]]]];

  return versions19(a).filter(([start]) => !start || start <= t).at(-1);
}
function rate(a, t = asat()) {
  const v = version(a, t);
  return v ? v[1] : [];
}
function displayName(a) {
  if(a.voiceJP24==="new")return "合理的 "+labelGB(rate(a)[0]?.[0])+"プラン";
  if(a.lite23)return "NEOプランLite（当初20GB・後に35GB）";
  return a.changingName ? a.n.replace(/\d+GB$/, labelGB(rate(a)[0]?.[0])) : a.n;
}
function closed(a, t = asat()) {
  if(a.voiceJP24==="old")return t>a.until;
  return !!a.legacy13 || !!a.legacy12 || (!!a.end && a.end < t);
}
function needsReview(a, t = asat()) {
  return Boolean(
    (a.observed22 && t<a.observed22) ||
    (a.neo14 && t === "2025-02-28") ||
    a.review14 ||
    a.alert ||
    (a.until && a.until < t) ||
    (closed(a, t) && a.keep === false),
  );
}
function reference(a) {
  return !version(a, asat())?.[0] || !!(a.until && a.until < asat());
}
function methodMatch(o, method) {
  if (!method) return true;
  const label = o[2]?.[0]?.split("　").at(-1) || "";
  if (
    ["新規", "新規2回線目以降", "MNP", "機種変更", "番号移行"].includes(method)
  ) {
    const specific = o[8] || label;
    if (
      typeof specific === "string" &&
      /^(?:新規|MNP|機種変更|番号移行)/.test(specific)
    ) {
      return specific.startsWith("新規2回線目以降")
        ? method === "新規2回線目以降"
        : specific === method || specific === method + "（S欄）";
    }
    if (method !== "MNP") return false;
  }
  return !!o[5]?.includes(method);
}
function offerMatch(o) {
  return (
    (!val("carrier") || o[0] === val("carrier")) &&
    (!val("offerYear") ||
      (o[1]?.startsWith(val("offerYear")) && o[3].length)) &&
    (!val("priced") || o[3].length) &&
    methodMatch(o, val("method")) &&
    (!val("memory") ||
      !o[2].length ||
      o[2].some((t) => t.split("　").at(-1) === val("memory")))
  );
}
function intake20(a,contract){
  if(!contract)return true;
  // 旧プランの提供初日は受付日の下限にしない。
  if(a.oldEdition22 && contract>a.until)return false;
  const first=a.open || ((!a.revision || a.newEdition) ? a.start : "");
  return !(first && contract<first) && !closed(a,contract);
}
function visible(a) {
  let c = val("carrier"),
    contract = val("contract"),
    t = asat();
  if (showSaved && !bookmarks.includes(key(a))) return false;
  if (device) {
    if (
      ((c || val("offerYear") || val("method") || val("priced")) &&
        !a.offers.some(offerMatch)) ||
      (val("maker") && a.m !== val("maker")) ||
      (val("year") && !a.d.startsWith(val("year"))) ||
      (val("priced") &&
        !a.offers.some((x) => (!c || x[0] === c) && x[3].length)) ||
      (val("os") && (a.m === "Apple") !== (val("os") === "iOS")) ||
      (val("memory") &&
        ![
          ...(c || val("offerYear") || val("priced") || val("method")
            ? a.offers
                .filter(offerMatch)
                .filter((o) => !o[2].length && a.c === o[0])
                .map(() => a.s[3])
            : [a.s[3]]),
          ...a.offers.filter(offerMatch).flatMap((o) => o[2]),
        ].some((v) =>
          String(v)
            .replaceAll(" ", "")
            .match(/\d+(?:GB|TB)/g)
            ?.includes(val("memory")),
        ))
    )
      return false;
  } else {
    if (
      (c && a.c !== c) ||
      t > asOf ||
      ((a.oldEdition22 || a.voiceJP24==="old") && t>a.until) ||
      (a.earliest && t < a.earliest) ||
      contract > t ||
      !intake20(a,contract) ||
      (a.n==="U16バリュープラン" && t>"2025-11-30" && !contract && !val("status") && !val("q") && !showSaved) ||
      !rate(a).length
    )
      return false;
    if (val("known") && (reference(a) || needsReview(a))) return false;
    if (val("status") && closed(a) !== (val("status") === "終了記録あり"))
      return false;
    let g = rate(a).at(-1)[0],
      f = rate(a)[0][1];
    if (
      (val("budget") && (f == null || f > +val("budget"))) ||
      (val("size") &&
        (g == null ||
          $("size").selectedIndex !==
            (g === 0 ? 5 : g <= 3 ? 1 : g <= 10 ? 2 : g <= 30 ? 3 : 4)))
    )
      return false;
  }
  let brand = device ? a.m : a.c,
    idx = norm([
      brand,
      aliases[brand],
      displayName(a),
      a.voiceJP24==="new" ? "合理的20GBプラン 合理的30GBプラン 合理的50GBプラン" : "",
      a.n==="新コース 音声 500MB" ? "0.5GB 500MB" : "",
      a.n.includes("eximo") ? "エクシモ" : "",
      a.n.includes("irumo") ? "イルモ" : "",
      device
        ? [a.model, a.s, a.offers.map((o) => [o[0], o[2], o[5]])]
        : [
            a.note,
            a.disc,
            a.call,
            options14(a), services17(a,asat()),
            a.cap || rate(a).map((r) => labelGB(r[0])),
          ],
    ]);
  return val("q")
    .trim()
    .split(/[ 　]+/)
    .every((x) => {
      if(device && /^5g$/i.test(x.normalize("NFKC")) && a.s[11]?.includes("5G非対応"))return false;
      const cap = x.normalize("NFKC").match(/^(\d+(?:\.\d+)?)gb$/i);
      return cap && !device
        ? rate(a).some(([g]) => g > 0 && g === Number(cap[1]))
        : idx.includes(norm(x));
    });
}
function cmp(a, b) {
  let s = $("sort").selectedIndex,
    byDate = (x, y) => (y || "").localeCompare(x || "");
  if (device)
    return s === 1
      ? byDate(a.d, b.d)
      : s === 2
        ? (a.base ?? Infinity) - (b.base ?? Infinity)
        : s === 3
          ? a.n.localeCompare(b.n, "ja")
          : 0;
  return s === 1
    ? (rate(a)[0][1] ?? Infinity) - (rate(b)[0][1] ?? Infinity)
    : s === 2
      ? (rate(b).at(-1)[0] === 0 ? Infinity : (rate(b).at(-1)[0] ?? -1)) -
        (rate(a).at(-1)[0] === 0 ? Infinity : (rate(a).at(-1)[0] ?? -1))
      : s === 3
        ? byDate(a.start, b.start)
        : 0;
}
function choose(a) {
  selected = a;
  tab = 0;
  tier = 0;
  option = -1;
  extraGB24=0; extrasChosen17.clear(); ymJoined24=""; ymConfirmed24=false; confirmed18=false; earlyVoice17=false;
  discounts.clear();
}
function render(reset = false) {
  let activeCount = [...$("extra").querySelectorAll("input,select")].filter(
    (x) => x.value && x.value !== asOf,
  ).length;
  $("more").innerHTML =
    icon("sliders-horizontal") +
    "詳細条件" +
    (activeCount ? " (" + activeCount + ")" : "");

  let list = data.filter(visible).sort(cmp);
  if (reset || !list.includes(selected)) choose(list[0]);
  if (!selected) document.body.classList.remove("show");
  $("count").textContent = list.length + "件";
  $("saved").classList.toggle("on", showSaved);
  $("saved").querySelector("b").textContent = data.filter((x) =>
    bookmarks.includes(key(x)),
  ).length;
  $("results").innerHTML =
    list
      .map((a) => {
        let r = device ? null : rate(a),
          brand = device ? a.m : a.c,
          amt = device ? (a.alert ? null : a.base) : r[0][1],
          detail = device
            ? (a.model ? esc(a.model) + "　" : "") +
              (a.c ? a.c + " ・ " : "") +
              (a.d ? date(a.d) + " 発売" : "発売日未確認")
            : a.cap || r.map((t) => labelGB(t[0])).join(" / ");
        return (
          '<button class="item ' +
          (selected === a ? "on" : "") +
          '" data-index="' +
          data.indexOf(a) +
          '">' +
          logo(brand) +
          '<div class="text"><div class="row small">' +
          esc(brand) +
          (device
            ? ""
            : (closed(a) ? tag("受付終了") : "") +
              (reference(a) || needsReview(a) ? tag("要確認", "warn") : "")) +
          (bookmarks.includes(key(a)) ? icon("bookmark") : "") +
          '</div><div class="name">' +
          esc(displayName(a)) +
          '</div><div class="small">' +
          detail +
          '</div></div><div class="amt">' +
          (amt == null
            ? !device && needsReview(a)
              ? "要確認"
              : ""
            : num(amt) +
              "<small>円" +
              (device || r.length > 1 ? "〜" : "") +
              "</small>") +
          "</div>" +
          icon("chevron-right") +
          "</button>"
        );
      })
      .join("") ||
    '<div class="blank">' +
      (val("contract") > asat()
        ? "契約日が照会日より後です"
        : asat() > asOf
          ? "収録基準日を超えています"
          : showSaved
            ? "該当する保存済みデータはありません"
            : "該当するデータはありません") +
      '<button class="primary" data-clear>条件をリセット</button></div>';
  if (reset) $("results").scrollTop = 0;
  detail();
}
const sourceUrl = (id) => sources[id] || id;
function link(id, title) {
  let url = sourceUrl(id);
  if (!/^https:\/\//.test(url)) return hint("資料のURLが未確認です。");
  let host = new URL(url).hostname.replace(/^www\./, "");
  const status = atlasUpdates.sources[url];
  if (status)
    title += status[1]
      ? "（取得失敗・要確認）"
      : status[2] > 1
        ? "（掲載変更あり・要確認）"
        : " ｜ 取得 " + date(status[0]);
  return (
    '<a class="footlink" target="_blank" rel="noopener noreferrer" href="' +
    esc(url) +
    '">' +
    icon("file-text") +
    esc(title) +
    "<small>" +
    host +
    "</small>" +
    icon("arrow-up-right") +
    "</a>"
  );
}
const titles = {
  0: "irumo 受付終了・継続条件",
  0.1: "eximo 受付状況",
  0.2: "eximo 提供開始・料金表",
  1: "ahamo 容量改定（2024年）",
  16: "料金・割引の発表資料（2025年）",
  17: "モデル番号と容量",
  67: "料金改定・新プラン（2026年12月）",
  60: "シンプル各プランの料金改定",
  77: "UQ mobile 料金改定表",
  95: "ahamo 提供条件書",
  82: "上限設定と段階制料金",
  53: "ペイトク 受付状況と料金",
  61: "2026年料金改定",
  51: "シンプル2 容量改定",
  58: "ベストプランV 改定",
  21: "契約中プランの増量条件",
  107: "J:COM 重要事項説明",
  114: "受付終了とプラン詳細",
  96: "料金表・契約条件",
};
function refs(a) {
  return (
    hd("book-open", device?"仕様・価格の出典":"公式資料") +
    unique([a.u, ...(a.refs || [])].filter((x) => x !== undefined))
      .map((id, i) =>
        link(
          id,
          titles[id] ||
            (id === a.u
              ? "製品仕様・取扱情報"
              : device && a.refs?.[0] === id && a.m === "Apple"
                ? "発売日・発売時価格"
                : (device ? (a.external22?.includes(id)?"外部資料・参考値":"端末資料") : "料金・サービス条件") +
                  " " +
                  (i + 1)),
        ),
      )
      .join("")
  );
}
function price(x, xn, y, yn) {
  let box = (t, n) =>
    "<div><small>" +
    t +
    "</small><b>" +
    (n == null ? "未確認" : num(n) + "<em>円</em>") +
    "</b></div>";
  return '<div class="price">' + box(x, xn) + box(y, yn) + "</div>";
}
function discList(a) {
  let d = [...(a.disc || [])];
  const contract21=val("contract");
  if(a.unext24 && contract21 && (contract21<a.open || contract21>asat() || contract21>"2026-01-31"))d=d.filter(x=>x[1]!==1100);
  const months21=contract21 ? 12*(+asat().slice(0,4)- +contract21.slice(0,4)) + +asat().slice(5,7) - +contract21.slice(5,7) : 0;
  if(a.web21 && asat()>="2026-10-20" && (!contract21 || (contract21>="2026-10-20" && contract21<=asat() && months21<6)))
    d.push(["WEB得（要確認・新規Web音声、最大6か月）",a.web21]);
  if (
    a.n.includes("シンプル3") &&
    asat() >= "2026-06-02" &&
    val("contract") &&
    val("contract") <= "2026-06-01"
  )
    d.push([
      "特別割引（6/1までに適用済・併用条件を確認）",
      220,
      "",
      "",
      "2026-12-31",
    ]);
  return d.filter(
    (x) => (!x[3] || x[3] <= asat()) && (!x[4] || x[4] >= asat()),
  );
}
function selections(a) {
  const selectedRows = discList(a).filter((x, i) => discounts.has(i));
  return selectedRows.flatMap(([x], i) =>
    selectedRows.slice(i + 1).map(([y]) => ({
      x,
      y,
      ...compatible(a.c, x, y, val("contract") || asat(), a.n),
    })),
  );
}
let earlyVoice17=false;
const extrasChosen17 = new Set();
let extraGB24=0;
function dataRate24(p,t=asat()){
  if(!p.voiceJP24)return null;
  const gb=rate(p,t)[0]?.[0];
  if(p.voiceJP24==="simple" && gb===1)return [220,99];
  if(p.voiceJP24==="minna"){
    if(gb===10)return [220,20];
    if(gb===20)return [220,30];
  }
  if(p.voiceJP24==="old" && gb===20 && t<=p.until)
    return [t<"2023-05-12"?275:220,10];
  if(p.voiceJP24==="new"){
    if(gb===30)return [220,20];
    if(gb===50)return [220,50];
  }
  return null;
}
function dataField24(p){
  const data=dataRate24(p);
  if(!data)return "";
  const [unit,max]=data;
  return '<label>課金対象の追加データ（基本容量を超えた分）<select data-jpgb="1">'+
    Array.from({length:max+1},(_,i)=>'<option value="'+i+'" '+(i===extraGB24?'selected':'')+'>'+i+' GB　＋'+money(i*unit)+'</option>').join("")+
    '</select></label>'+hint("追加1GBごとに"+money(unit)+"。契約の上限値や総使用量ではなく、実際の課金単位を選択してください。適用月と上限は契約内容をご確認ください。");
}
let ymJoined24="",ymConfirmed24=false;
function ymBenefit24(plan,joined,confirmed,day){
  if(!plan.ym24 || !confirmed || !/^\d{4}-\d{2}-\d{2}$/.test(joined) || joined<"2019-11-29" || joined>day)return "";
  const start=Date.parse(joined);
  if(!Number.isFinite(start) || new Date(start).toISOString().slice(0,10)!==joined)return "";
  const months=joined<="2023-06-13"?12:6;
  const last=new Date(Date.UTC(+joined.slice(0,4),+joined.slice(5,7)+months,0)).toISOString().slice(0,10);
  return day<=last ? last : "";
}
function optionFees24(plan){
  const rows=priced18(plan);
  const last=ymBenefit24(plan,ymJoined24,ymConfirmed24,asat());
  if(!last)return rows;
  return rows.map(([n,v])=>n==="データ増量オプション"?[n+"（特典適用・"+date(last)+"まで）",0]:[n,v]);
}
function ymControls24(plan){
  if(!plan.ym24)return "";
  return '<label>データ増量オプションの初回加入日<input type="date" data-ymday="1" min="2019-11-29" max="'+asat()+'" value="'+esc(ymJoined24)+'"></label>'+
    '<label><input type="checkbox" data-ymok="1" '+(ymConfirmed24?'checked':'')+'> 個人契約で初加入・同時申込などの適用条件を確認済み</label>'+
    hint("加入日と条件を確認し、下のデータ増量オプションを選択すると、無料月を反映します。再加入で無料期間は延長されません。");
}
function ymMessage24(plan){
  if(!plan.ym24)return "";
  const last=ymBenefit24(plan,ymJoined24,ymConfirmed24,asat());
  if(last)return hint("データ増量を選ぶと、"+date(last)+"までは無料。継続の場合は翌月から月550円です。");
  if(ymConfirmed24&&(!ymJoined24 || ymJoined24>asat() || ymJoined24<"2019-11-29"))return hint("要確認　初回加入日が未入力または対象期間外です。増量を選ぶと通常月550円で計算します。");
  return hint("データ増量は通常月550円。対象者は加入月とその翌月から12か月（2023年6月13日までの加入）または6か月（同14日以降）が無料です。");
}
function guides17(p) {
  if (!p.guides17) return "";
  const ended = (p.c==="ahamo" || p.c==="楽天モバイル") && !services17(p,asat()).length;
  return (ended ? hint("過去の変更記録です。照会日は以下の追加料金を計算しません。") : "") + hint("要確認　2026年12月30日に照合した通常月額です。過去の申込時点の提供状況や料金、対象外通話、無料期間、他の特典との併用は原典をご確認ください。") +
    p.guides17.filter(([msg])=>!(p.c==="LINEMO" && asat()<"2022-10-04" && msg.includes("留守電"))).map(([msg,u])=>hint(esc(msg))+link(u,"オプションの根拠")).join("") +
    (p.c==="ahamo"?hint("大盛りの試算対象は2022年6月9日から2026年11月30日まで。")+link("https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/ahamo.pdf","大盛りの提供終了・移行条件"):"");
}
function options14(a, t = asat()) {
  if(a.voiceJP24==="old")
    return a.calls17.filter((x,i)=>i===0 || (i===1 ? t>="2023-05-12" : t>="2021-12-27"));
  if(a.nu23 && a.calls17){
    const d=val("contract");
    return a.calls17.filter(([name,fee])=>{
      if(fee===490)return t>="2022-01-19";
      if(fee!==1430)return true;
      if(t<"2022-12-21")return false;
      return t>="2023-02-01" || !d || d>="2022-12-21";
    }).map(([name,fee])=>[fee===1430?"かけ放題（ドコモ・au限定、1回120分まで・開始日参考）":name,fee]);
  }
  if(a.senior22 && a.opts){
    if(t<"2022-03-01") return a.opts;
    const ten=["やさしい10分かけ放題（契約者60歳以上・電話サポート付）",935];
    if(t<"2022-08-01")return [...a.opts,ten];
    const opt=["イオンでんわ フル（契約者60歳以上・条件要確認）",1210];
    return [...a.opts,ten,opt];
  }
  if(a.c==="日本通信SIM" && a.n==="合理的シンプル290" && t<"2024-03-01")
    return [["月70分無料通話",700],["通話かけ放題",1600]];
  if(a.c==="日本通信SIM" && a.n==="合理的 みんなのプラン" && t<"2023-04-28")
    return [["月70分無料通話",0]];
  if(a.c==="LINEMO" && a.opts){
    const d=val("contract");
    const first=a.open||a.start;
    if(!d || d<first || d>t || (a.end && d>a.end))return a.opts;
    const span=d<="2023-07-03"?13:7;
    const elapsed=(Number(t.slice(0,4))-Number(d.slice(0,4)))*12+Number(t.slice(5,7))-Number(d.slice(5,7));
    if(elapsed>=span)return a.opts;
    return [...a.opts,...a.opts.map(([name,fee])=>[name+"（特典条件確認済み・"+span+"か月枠）",fee-550])];
  }
  if ((a.legacyVoice19 || a.n==="5Gギガホ プレミア") && (earlyVoice17 || t<"2023-07-01"))
    return [["5分通話無料",770],["かけ放題",1870]];
  if (a.c==="mineo" && a.calls17 && t<"2023-02-01")
    return a.calls17.filter(([n])=>t>="2022-03-01" && !n.startsWith("10分通話パック"));
  if (a.libVoice20 && t<"2022-02-03")
    return [["10分かけ放題",t<"2022-02-01"?935:770]];
  if (a.calls17) return a.calls17;
  if (!a.full14) return a.opts;
  const current = t >= "2023-06-01";
  return [
    [
      "フルカケホ" + (t < "2023-04-24" ? "（改定前の参考額）" : ""),
      current ? 2035 : 2200,
    ],
  ];
}
function total(a) {
  let f = rate(a)[tier]?.[1] ?? null,
    d = discList(a),
    sum = 0,
    fee = option === -1 ? 0 : (options14(a)?.[option]?.[1] ?? null);
  const data=dataRate24(a);
  if(data && extraGB24){
    if(fee===null || !Number.isInteger(extraGB24) || extraGB24<0 || extraGB24>data[1])return [f,null,null,null];
    fee+=data[0]*extraGB24;
  }
  const extras = optionFees24(a);
  for (const i of extrasChosen17) {
    const amount=extras[i]?.[1];
    if (!Number.isSafeInteger(amount)||amount<0||fee===null) return [f,null,null,null];
    fee+=amount;
  }
  let groups = new Set();
  for (let i of discounts) {
    if (!d[i] || !Number.isSafeInteger(d[i][1]) || d[i][1] < 0)
      return [f, null, fee, null];
    let group = d[i][2];
    if (group && groups.has(group)) return [f, null, fee, null];
    if (group) groups.add(group);
    sum += d[i][1];
  }
  return [
    f,
    sum,
    fee,
    !Number.isSafeInteger(f) ||
    f < 0 ||
    !Number.isSafeInteger(fee) ||
    fee < 0 ||
    !Number.isSafeInteger(sum) ||
    sum < 0 ||
    f < sum
      ? null
      : f - sum + fee,
  ];
}
function historyEstimate(a) {
  const date0 = asat().split("-").map(Number);
  const periods = [];
  if (a.noYear || reference(a) || a.alert) return "";
  const used = rate(a)[tier][0];
  for (let i = 11; i >= 0; i--) {
    const day = new Date(Date.UTC(date0[0], date0[1] - 1 - i, 1))
      .toISOString()
      .slice(0, 10);
    if (!val("contract") || val("contract") > day) return "";
    const tiers = rate(a, day);
    if (
      tiers.length !== 1 ||
      tiers[0][1] == null ||
      !version(a, day)?.[0] ||
      tiers[0][0] !== used
    )
      return "";
    periods.push(tiers[0][1]);
  }
  return (
    hd("receipt-text", "直近12か月の基本料") +
    fact("月初の料金合計", money(periods.reduce((a, b) => a + b, 0))) +
    hint(
      "照会月までの各月1日時点の収録額を合計。割引、オプション、従量料金は含みません。",
    )
  );
}
function promotions(a) {
  const rows = promos.filter((x) => x[0] === a.c),
    pair = combo[a.c],
    d = val("contract");
  const observed = snapshot13.filter(([c, n]) => c === a.c && n === a.n);
  const archive =
    (observed.length
      ? '<details class="offer"><summary>当時の公式料金表（保存記録）</summary>' +
        hint("保存日は料金の適用日ではありません。試算には使いません。") +
        observed
          .map(([, , day, n, note, u]) =>
            fact(esc(n), esc(note) + link(u, day + " UTC 保存版")),
          )
          .join("") +
        "</details>"
      : "") +
    '<a class="footlink" href="campaigns.html?brand=' +
    encodeURIComponent(a.c) +
    "&day=" +
    encodeURIComponent(d) +
    '">特典を申込日・名称で検索 ↗</a>';
  if (!rows.length && !pair) return archive;
  return (
    archive +
    (pair ? hint(pair[1]) + link(evidence[pair[0]], "割引の併用条件") : "") +
    '<details class="offer"><summary>' +
    esc(a.c) +
    " のキャンペーン履歴（" +
    rows.length +
    "件）</summary>" +
    hint(
      "同じ販売元の参考資料です。このプランへの適用や併用は未判定です。契約日と申込日は異なる場合があります。試算には含めません。",
    ) +
    rows
      .map(
        ([, title, start, end, key, note]) =>
          fact(
            esc(title),
            (start || "開始未確認") +
              " ～ " +
              (end || "終了未確認") +
              (d && start && end
                ? d >= start && d <= end
                  ? " ｜ 契約日は期間内"
                  : " ｜ 契約日は期間外"
                : ""),
          ) +
          hint(note) +
          link(evidence[key] || key, "公式の対象条件・申込期限"),
      )
      .join("") +
    "</details>"
  );
}
function compareQuote(computed, raw) {
  if (!Number.isSafeInteger(computed))
    return "要確認　金額と選択項目を確認してください。";
  if (!raw) return "個人情報は入力不要です。入力額は保存しません。";
  const str = raw.normalize("NFKC").trim().replace(/円$/, "");
  if (!/^(?:0|[1-9]\d{0,5}|[1-9]\d{0,2},\d{3})$/.test(str))
    return "公式見積もりの月額を整数で入力してください。";
  const gap = Number(str.replace(",", "")) - computed;
  if (gap === 0)
    return "月額は一致しました。割引期間・対象回線・次回改定日は別途確認してください。";
  return (
    "金額不一致。公式見積もりの方が" +
    money(Math.abs(gap)) +
    (gap > 0 ? "高く" : "低く") +
    "なっています。適用条件を確認してください。"
  );
}
function planView(a) {
  let list = rate(a),
    [base, off, opt, monthly] = total(a),
    d = discList(a);
  let picker =
    list.length < 2
      ? ""
      : '<div class="action">' +
        list
          .map(
            ([cap], i) =>
              '<button class="' +
              (tier === i ? "on" : "") +
              '" data-tier="' +
              i +
              '">' +
              (i ? list[i - 1][0] + "GB超" : "") +
              (cap === 0 ? "（無制限）" : "〜" + cap + "GB") +
              "</button>",
          )
          .join("") +
        "</div>";
  const unverified = selections(a).filter(
    (r) => !["条件付き可", "可"].includes(r.state),
  );
  const webChosen = a.web21 && [...discounts].some(i=>d[i]?.[0].startsWith("WEB得"));
  const limited = (extraGB24>0 && !!dataRate24(a)) || (a.ym24 && extrasChosen17.size && ymBenefit24(a,ymJoined24,ymConfirmed24,asat())) || (a.senior22 && option>=a.opts.length) || (a.c==="LINEMO" && option>=a.opts?.length) || webChosen || a.noYear || [...discounts].some((i) => d[i]?.[4]);
  const caution =
    reference(a) ||
    needsReview(a) ||
    (closed(a) && a.keep !== true) ||
    (a.guides17 && (option >= 0 || extrasChosen17.size)) ||
    unverified.length ||
    limited ||
    monthly == null;
  let p =
    (a.shared24 ? hint("子回線単体の追加額です。親回線の月額が別途必要です。"):"") +
    (a.trace24 && val("contract") ? hint("受付初日は要確認。"+date(a.trace24[0])+"　"+a.trace24[1]):"") +
    (a.voiceJP24==="old" ? hint("個人向け通常月の試算です。月70分無料を標準とし、定額の申込日と適用開始月は原典で確認してください。2023年11月27日に30GBへ自動移行。"):"") +
    (a.voiceJP24==="new" ? hint("旧20GBは2023年11月27日に30GBへ、2024年9月30日に50GBへ自動移行。切替月は適用日の使用量と上限設定を確認してください。"):"") +
    (a.voiceJP24==="minna" && asat()<"2023-04-28" ? hint("6GB時代の超過分は1GBあたり275円です。当時の追加上限は要確認。超過分は試算に含みません。"):"") +
    (a.voiceJP24==="minna" && asat()>="2023-04-28" && asat()<="2023-05-01" ? hint("要確認　4月28日〜5月1日が課金日で、6GB選択後またはプラン変更後に上限を変えていなかった一部の回線では、10GBへの上限変更に遅れがありました。5月1日に解消。")+link("https://www.nihontsushin.com/info/info_apologyNoapply_202305.html","上限変更に関するお知らせ"):"") +
    (a.voiceJP24==="old" && asat()>="2023-11-20" ? hint("要確認　11月20日から同月27日の切替前までの新規申込は上限設定が30GBのみです。初回基本料は11月28日以降のため、初回の試算には照会日を11月28日以降に指定してください。表示は従前の契約を継続した通常月です。"):"") +
    (a.voiceJP24 && ["old","new"].includes(a.voiceJP24) && val("contract") ? hint("提供開始の記録は2020年12月10日（当初16GB）。新規受付の初日は未確認です。"):"") +
    ymMessage24(a) +
    picker +
    price(
      (caution ? "要確認 ・ " : "") +
        (off || opt ? "選択条件の試算月額" : "基本料の試算月額"),
      monthly,
      "同じ月額の12か月換算（税込）",
      monthly == null ? null : monthly * 12,
    ) +
    (unverified.length
      ? hint(
          "要確認　全割引を仮に合算した金額です。" +
            unverified
              .map((r) => esc(r.x + " × " + r.y + "（" + r.state + "）"))
              .join(" ／ "),
        )
      : "") +
    (webChosen && monthly!=null ? hint("WEB得が終了すると、ほかの条件が同じ場合の月額は"+money(monthly+a.web21)+"です。利用開始月から最大6か月。公式資料の開始年に相違があるため要確認。"):"") +
    (limited
      ? hint("要確認　適用期間を考慮せず、同じ月額を12倍しています。")
      : "") +
    (monthly == null
      ? hint("要確認　金額の不足、割引額超過、または選択の重複があります。")
      : "") +
    "<p>税込の概算です。日割り・従量通話・端末代・手数料は含みません。</p>";
  let warnings =
    (a.c==="イオンモバイル" && a.opts && asat()<"2022-03-01"?hint("通話定額の料金表は2022年3月版です。これより前の適用可否・金額は要確認。"):"") +
    (a.observed22 && asat()<a.observed22?hint("約款掲載時の料金です。掲載以前の適用初日は要確認。"):"") +
    (a.oldEdition22?hint("旧料金区分。2024年4月以降は同容量のやさしいプランを参照してください。"):"") +
    (a.month21 && asat().startsWith(a.month21)?hint("発売月です。日単位の提供開始は要確認。"):"") +
    (a.web21 && !val("contract")?hint("WEB得は新規Web契約限定です。契約日未入力のため開始月から6か月以内か要確認。"):"") +
    (a.c==="povo" && (val("contract")==="2021-09-29" || asat()==="2021-09-29")?hint("要確認　2021年9月29日午前9時がpovo1.0と2.0の切替時刻です。"):"") +
    (a.evidence15 ? hint(esc(a.evidence15)) : "") +
    (a.snapshotDay && a.snapshotDay !== asat()
      ? hint(
          "要確認　基本料は" +
            date(a.snapshotDay) +
            "の掲載額を仮に使用しています。照会日時点の料金は未確認です。",
        )
      : "") +
    (!version(a, asat())?.[0]
      ? hint(
          "要確認　料金の適用開始日が未確認です。表示額は資料掲載時の参考額です。",
        )
      : "") +
    (a.n==="U16バリュープラン" && asat()>="2025-12-01"?hint("2025年12月1日にU18へ自動移行。移行後の料金はU18バリュープランを参照してください。"):"") +
    (a.n==="U18バリュープラン"?hint("通常の料金境界は3GBです。U18ギガ増量（2025年12月〜2026年5月受付）またはau U18応援（2026年12月受付開始）の適用者は10GBまで下の料金です。23歳の誕生月の翌月から20GBの料金です。"):"") +
    (a.historic20 ? hint("旧料金表です。受付終了日・既契約の継続条件は要確認です。"):"") +
    (a.neo14 && asat() === "2025-02-28" ? hint("要確認　" + esc(a.note)) : "") +
    (a.nu23 ? hint("要確認　かけ放題はドコモ・au回線のみ。2022年12月21日の新規追加開始は報道参考。MNP同時は利用開始翌日から適用。既存回線は2023年1月から申込、翌月適用。5分定額は2022年1月19日20時開始予定の告知です。") : "") +
    (a.review14 ? hint("要確認　" + esc(a.note)) : "") +
    (a.notice && a.notice.dt <= asat()
      ? hint(
          "公式告知で照合した改定　" +
            date(a.notice.dt) +
            "から税込月額＋" +
            money(a.notice.delta),
        ) + link(a.notice.url, "改定対象・適用日を確認")
      : "") +
    (closed(a) && a.keep !== true
      ? hint(
          a.keep === false
            ? "要確認　後継プランへの移行前の金額で試算しています。"
            : "新規受付終了後の継続利用を確認できません。参考試算です。",
        )
      : "") +
    (a.c==="mineo" && a.calls17 && asat()<"2022-03-01" ? hint("この日の旧通話オプションは要確認です。2022年3月開始のかけ放題は試算に含めません。"):"") +
    (a.c==="mineo" && a.n==="マイそく プレミアム" ? hint(asat()<"2025-03-13"?"照会日の最大速度は3Mbpsです。":"照会日の最大速度は5Mbpsです。"):"") +
    (a.c==="SoftBank" && a.versions.slice(1).some(([d])=>d==="2026-07-01") ?
      hint("月額改定日は通常7月1日、一部の20日締めでは7月21日です。詳細条件で変更できます。") +
      link("https://www.softbank.jp/mobile/price_plan/renewal-2026/","改定日の原典") : "") +
    (a.table10
      ? hint(
          "公式掲載額の取得日　" +
            a.table10.d +
            "　" +
            a.table10.tiers.map(([v, y]) => v + "GB " + money(y)).join(" ／ ") +
            "。契約日への適用は別途照合。",
        ) + link(a.table10.u, "照合した料金表")
      : "") +
    (a.observation
      ? hint(
          "公式掲載額の観測記録　" +
            a.observation.day +
            "　" +
            (a.observation.fee ? money(a.observation.fee) : "未確認") +
            "（適用開始日・契約日の金額とは別）",
        ) + link(a.observation.url, "料金表を照合")
      : "") +
    promotions(a) +
    (!a.open
      ? hint(
          "受付開始日は未確認です。契約時の申込可否を原典で確認してください。",
        )
      : "") +
    (reference(a)
      ? hint(
          a.until && a.until < asat()
            ? "この金額は過去の参考値です。照会日の料金は未確認です。"
            : "料金の適用開始日が未確認です。過去の契約への適用は判断できません。",
        )
      : "");
  if (tab === 2)
    return (
      warnings +
      hd("history", "受付・適用期間") +
      fact("提供開始日", a.revision ? "" : date(a.start)) +
      fact("新規受付開始", a.open ? date(a.open) : "資料で未確認") +
      (a.trace24 ? fact("申込に関する記録",date(a.trace24[0])+"　"+a.trace24[1])+link(a.trace24[2],"当時の申込資料") : "") +
      (!a.trace24 && a.available20 ? fact("申込・料金資料の確認日",date(a.available20)+"（受付初日は未確定）"):"") +
      fact("新規受付終了", date(a.end)) +
      fact(
        "既存契約",
        a.keep
          ? "継続可（終了時の案内）"
          : a.keep === false
            ? "後継プランへ移行"
            : "",
      ) +
      (a.lite23 ? fact("容量の確認記録","2022年4月提供開始時・2023年3月発表は20GB。旧プラン掲載値35GB。改定日未確認。") : "") +
      hd("calendar-days", "収録した料金履歴") +
      versions19(a)
        .map(([start, rows],i,all) =>
          fact(
            start ? date(start) + " 〜 " + (all[i+1]?.[0] ? date(new Date(Date.parse(all[i+1][0])-86400000).toISOString().slice(0,10)) : a.until ? date(a.until) : "最終収録版") : "開始日未確認",
            rows
              .map(([g, f]) => (a.cap || labelGB(g)) + "　" + money(f))
              .join("\n"),
          ),
        )
        .join("") +
      historyEstimate(a) +
      hint("最終更新後の変更が未収録の場合があります。" + (a.note || "")) +
      refs(a)
    );
  if (tab === 1) {
    let check = (kind, i, x, checked) =>
      '<label class="option"><input type="' +
      (kind !== "opt" ? "checkbox" : "radio") +
      '" name="' +
      kind +
      '" data-' +
      kind +
      '="' +
      i +
      '" ' +
      (checked ? "checked" : "") +
      ">" +
      esc(x[0]) +
      "<b>" +
      (kind === "disc" ? "−" : "＋") +
      money(x[1]) +
      "</b></label>";
    return (
      warnings +
      p +
      hd("calculator", "月額の内訳") +
      fact("割引前基本料", money(base)) +
      fact("選択中の割引", monthly === null ? "要確認" : "−" + money(off)) +
      fact(dataRate24(a)?"オプションと追加データの合計":"オプション合計", "＋" + money(opt)) +
      dataField24(a) +
      '<div class="quoteCheck"><label>公式見積もりの月額（税込・円）<input type="text" inputmode="numeric" autocomplete="off" id="quoteCompare" placeholder="月額を入力" maxlength="9" ' +
      (monthly === null ? "disabled" : "") +
      '></label><p>'+(dataRate24(a)?"選択した追加データ料金を含めて照合してください。端末代・従量通話・手数料は対象外です。":"基本料・選択した割引・オプションのみ。端末代、従量料金、手数料を除いて照合してください。")+'</p><output id="quoteResult" aria-live="polite">' +
      esc(compareQuote(monthly, "")) +
      "</output></div>" +
      hd("check", "適用する割引") +
      (a.c === uq && d.some((r) => r[2] === "u")
        ? hint(
            "家族セット割に切り替えるには、自宅セット割を先に外してください。両方に該当する場合は自宅セット割が優先です。",
          )
        : "") +
      (d.length
        ? d.map((x, i) => check("disc", i, x, discounts.has(i))).join("")
        : "<p>試算できる割引は未登録です。</p>") +
      selections(a)
        .map(
          (r) =>
            hint(esc(r.x + " × " + r.y + "　" + r.state + "　" + r.reason)) +
            (r.url ? link(r.url, "併用条件の原典") : ""),
        )
        .join("") +
      hd("phone", "通話オプション") +
      (a.senior22 && asat()>="2022-03-01"?hint("やさしい10分かけ放題は契約者が満60歳以上の個人向け。電話サポート付き。番号ごとに申込が必要です。出張費・対象外通話は別途。"):"") +
      (a.senior22 && asat()>="2022-08-01"?hint("フルかけ放題は契約者本人が満60歳以上なら、通常1,650円から自動で440円引き。既加入者は60歳の誕生月から。該当時は1,210円の選択肢を使用してください。シェアは同一グループの対象回線ごとに適用。初月は日割り料が割引上限。この試算は通常月です。"):"") +
      (a.c==="LINEMO"?hint("契約日を入力すると対象月の割引候補が表示されます。契約月を対象プラン加入月と仮定した通常月の試算です。日割りや加入時期、プラン変更時の条件は原典を確認してください。"):"") +
      ((a.legacyVoice19 || a.n==="5Gギガホ プレミア") && asat()>="2023-07-01" ?
        '<label>音声オプションの申込時期<select data-voiceperiod="1"><option value="new">2023年7月以降（未指定時の仮定）</option><option value="old" '+ (earlyVoice17?"selected":"") +'>2023年6月以前から継続</option></select></label>' : "") +
      (options14(a)
        ? [["追加なし", 0], ...options14(a)]
            .map((x, i) => check("opt", i - 1, x, option === i - 1))
            .join("")
        : "<p>選択可能なオプションは未登録です。</p>") +
      (services17(a,asat()).length ? hd("layers-3","付加サービス（複数選択可）") +
        ymControls24(a)+optionFees24(a).map((v,i)=>check("addon",i,v,extrasChosen17.has(i))).join("") : "") +
      (eligible18(a)?'<label><input type="checkbox" data-confirm18="1" '+(confirmed18?'checked':'')+'>音声オプション定額料割引の条件を確認済み（通常月）</label>':"") +
      guides17(a) +
      hint(
        "併用条件は契約日（未入力なら料金照会日）で判定します。申込日が異なる場合は特典検索でご確認ください。同一グループや併用不可の割引は選択を切り替えます。UQは自宅セット割優先です。適用資格・期間は自動判定しません。原典の条件を満たす項目のみ選択してください。" +
          (a.note || ""),
      ) +
      refs(a)
    );
  }
  return (
    warnings +
    p +
    hd("layers-3", "プラン概要") +
    fact("データ容量", a.cap || labelGB(list.at(-1)[0])) +
    fact("超過後の速度", a.c==="Y!mobile" && a.n.startsWith("スマホベーシック") && asat()<"2021-04-01" ? "契約時期と切替状況を要確認" : a.speed) +
    fact("国内通話", a.call) +
    fact(
      "通話定額",
      options14(a)
        ?.map((x) => x[0] + " " + money(x[1]))
        .join(" ／ "),
    ) +
    (services17(a,asat()).length ? fact("付加サービス",services17(a,asat()).map(([n,v])=>n+" "+money(v)).join(" ／ ")) : "") +
    guides17(a) +
    fact("提供開始日", !a.revision && a.start ? date(a.start) : "") +
    fact("新規受付開始",a.open ? date(a.open) : "要確認") +
    fact("新規受付終了", a.end ? date(a.end) : "終了記録なし（要確認）") +
    (a.note ? hint(a.note) : "") +
    refs(a)
  );
}
function phoneView(a) {
  const offerList = a.offers
    .filter(offerMatch)
    .sort((a, b) => (b[1] || "").localeCompare(a[1] || ""))
    .map(
      ([carrier, day, caps, prices, id, note, proof, category]) =>
        '<div class="offer"><div class="row"><b>' +
        esc(carrier) +
        "</b>" +
        tag(
          [
            "発売前の掲載額",
            "値引き記載なし・掲載総額",
            "販売元の一括額",
            "直販掲載額",
            "発表価格",
          ].includes(category)
            ? category
            : ["条件付き特価", "最低掲載額"].includes(category)
              ? "条件付き特価・通常額別"
              : prices.length
                ? "過去の価格記録"
                : "取扱記録あり",
          ["条件付き特価", "最低掲載額"].includes(category)
            ? "purple"
            : "active",
        ) +
        "<small>" +
        date(day) +
        "</small></div>" +
        prices.map((n, i) => fact(esc(caps[i]), money(n))).join("") +
        "<p>" +
        esc(note || "") +
        (!proof && atlasUpdates.sources[id]?.[0]
          ? " 資料の最終取得日 " +
            esc(atlasUpdates.sources[id][0]) +
            "（掲載額の有効期限ではありません）。"
          : "") +
        (atlasUpdates.checks[id] && atlasUpdates.checks[id][2] !== "取得"
          ? esc(
              " 再確認できません（" +
                atlasUpdates.checks[id].slice(1).join(" ") +
                "）。現行価格は未確認です。",
            )
          : "") +
        "</p>" +
        link(
          id,
          proof ? "販売元の元URL（移転・掲載終了あり）" : "公式の掲載資料",
        ) +
        (proof
          ? '<details class="offer"><summary>保存記録・取得日時・出典</summary>' +
            fact(
              "保存日時（UTC）",
              proof.timestamp.replace(
                /^(....)(..)(..)(..)(..)(..)$/,
                "$1-$2-$3 $4:$5:$6",
              ),
            ) +
            (proof.archive
              ? link(proof.archive, "Internet Archiveの保存版")
              : hint(
                  "Common Crawl の保存記録。原本位置は historical-prices.csv に収録。",
                ) +
                fact("収集回", proof.filename.split("/")[1]) +
                fact(
                  "収録位置",
                  proof.offset + " / " + proof.length + " bytes",
                )) +
            '<div style="overflow-wrap:anywhere">' +
            esc(proof.digest) +
            "</div></details>"
          : "") +
        "</div>",
    )
    .join("");
  let part =
    hd("radio", "キャリア別の取扱い・価格") +
    (val("carrier") || val("method") || val("offerYear") || val("priced")
      ? hint("指定条件に合う記録のみ表示しています。")
      : "") +
    (a.n === "Google Pixel 11 Pro XL"
      ? hint(
          "楽天モバイルの発売発表に掲載されたのはPixel 11と11 Proです。Pro XLの取扱いは要確認です。",
        ) +
        link(
          "https://corp.mobile.rakuten.co.jp/news/press/2026/0813_01/",
          "楽天モバイルの発売発表",
        )
      : "") +
    (offerList || "<p>この型番の取扱資料は未登録です。</p>") +
    hint(
      "取扱未確認　" +
        [doc, au, sb, uq, ym, rk]
          .filter((c) => !a.offers.some((o) => o[0] === c))
          .join("、") +
        "。未確認は取扱なしを意味しません。価格は資料上の掲載額です。契約別の特価や最低額を含み、現在の在庫・売価・税込条件は別途照合が必要です。",
    );
  if (atlasUpdates.retailError)
    part =
      hint(
        "価格更新に失敗しました。最新の価格は公式ページで確認してください。",
      ) + part;
  const terms = unique(a.offers.filter(offerMatch).map((o) => o[0])).filter(
    (c) => returnTerms[c],
  );
  if (terms.length)
    part +=
      hd("history", "販売元別の端末返却条件") +
      hint(
        "制度の概要です。この型番の対象可否・購入時の規約・免除額は未判定です。",
      ) +
      terms
        .map((c) => {
          const [title, key, note] = returnTerms[c];
          return (
            fact(esc(c), title) +
            hint(
              atlasUpdates.signedTerms?.[key]?.[1]
                ? note
                : "条件が変更されたか原典を取得できません。公式資料を確認してください。",
            ) +
            link(evidence[key], "公式の返却条件") +
            priorReturns
              .filter((r) => r[0] === c)
              .map(
                ([, t, k, n]) =>
                  fact("旧制度", t) +
                  hint(
                    atlasUpdates.signedTerms[k][1]
                      ? n
                      : "原典が変更または未取得です。",
                  ) +
                  link(atlasUpdates.signedTerms[k][0], "旧制度の公式条件"),
              )
              .join("")
          );
        })
        .join("");
  if (val("carrier") && a.c && a.c !== val("carrier"))
    part =
      hint(
        "価格は選択した販売元の記録です。基本仕様・発売日は " +
          esc(a.c) +
          " 版のため、販売元ごとの相違を確認してください。",
      ) + part;
  if (tab === 1) return part + refs(a);
  if (tab === 2) return refs(a) + part;
  return (
    '<div class="price"><div><small>発売時価格（最小構成）</small><b>' +
    (a.base && !a.alert ? num(a.base) + "<em>円</em>" : "未確認") +
    "</b></div>" +
    "<div><small>発売日" +
    (a.c ? "（" + esc(a.c) + "）" : "") +
    '</small><b style="font-size:clamp(15px,2vw,24px)">' +
    date(a.d) +
    "</b></div></div>" +
    link(a.u || a.refs[0], "公式資料を開く") +
    (a.launch && !a.alert
      ? hd(
          "smartphone",
          a.m==="ASUS" ? "国内発売時の希望小売価格" : a.m === "Google" ? "Google ストア発売時価格" : "メーカー発売時価格",
        ) +
        Object.entries(a.launch)
          .map(([cap, v]) => fact(esc(cap), money(v)))
          .join("") +
        link(a.launchUrl, "メーカー発表・国内発売価格") +
        hint("販売元ごとの発売日・取扱構成は異なる場合があります。")
      : "") +
    '<button class="info" data-tab="1">' +
    icon("radio") +
    "取扱記録　" +
    (unique(a.offers.map((o) => o[0])).join("・") || "未確認") +
    icon("chevron-right") +
    "</button>" +
    (a.n === "motorola razr 50s"
      ? hint(
          "要確認　説明書にリフレッシュレートの設定はありますが、最大値は記載されていません。",
        ) +
        link(
          "https://www.softbank.jp/mobile/support/manual/smartphone/motorola-razr-50s/detail/128855/",
          "SoftBank 取扱説明書・ディスプレイ設定",
        )
      : "") +
    hd("history", "OSサポート") +
    (a.support
      ? hint(a.support[0]) +
        a.support
          .slice(1)
          .map((u, i) =>
            link(
              u,
              i
                ? u === evidence.osDates
                  ? "米国での販売開始月"
                  : "機種別の補足資料"
                : "更新方針の公式資料",
            ),
          )
          .join("")
      : hint("サポート終了日と最終OSは未確認です。")) +
    (a.rollouts.length
      ? hd("history", a.c==="docomo"?"ドコモのOS配信履歴":"OS配信履歴") +
        hint(
          "配信日には同じOSの再開・対象ビルド追加を含みます。配信が最後になるか、サポートがいつ終了するかはこの履歴からは判断できません。",
        ) +
        a.rollouts.map(([day,os,url,checked])=>fact(date(day),os) +
          (a.pause24?.includes(url) ? hint("この更新は配信停止・再開のお知らせがあります。更新後のビルドと現在の配信状況を原典で確認してください。") : "") +
          link(url,"機種別アップデート情報 "+os+" ・確認 "+(checked||a.n))).join("")
      : "") +
    (a.extraSpecs.length
      ? hd("layers-3", "項目別の根拠と確認範囲") +
        a.extraSpecs
          .map(
            ({ u, d, status, note, f, policy, globalOnly }) =>
              link(u, note + " ・" + status + " " + d) +
              (status === "保留"
                ? hint(
                    "資料の変更、取得失敗または記載の不一致があるため表示を保留しています。",
                  )
                : (globalOnly
                    ? hint(
                        "海外発表の参考情報です。国内型番には適用できません。" +
                          policy,
                      )
                    : "") +
                  Object.entries(f)
                    .map(([i, v]) =>
                      fact((globalOnly ? "海外発表・" : "") + specNames[i], v),
                    )
                    .join("")),
          )
          .join("")
      : "") +
    hd("smartphone", "基本仕様") +
    fact("メーカー", a.m) +
    fact(
      "型番",
      a.model || a.n.match(/(?:[A-Z]+-\d+[A-Z]|[A-Z]+G\d\d)$/)?.[0],
    ) +
    hint(
      "17項目中 " +
        a.s.filter(Boolean).length +
        "項目に記載があります。仕様表のOS、発売時のOS、サポート終了時のOSは別の情報です。未確認は機能なしを意味しません。",
    ) +
    (a.hardware.some((r) => r[5] === "保留")
      ? hint(
          "公式仕様の変更または取得失敗を検出しました。該当資料からの補完を保留しています。",
        )
      : "") +
    (a.c && val("carrier") && a.c !== val("carrier")
      ? hint(
          "下記は " +
            a.c +
            " の機種情報です。選択した販売元の構成は別途確認してください。",
        )
      : "") +
    specNames.map((name,i)=>fact(name,a.s[i])+
      (i===1 && !a.s[1] && a.extraSpecs.some(x=>x.note.includes("Tensor G4のOpenCL") && x.status!=="保留") ?
        hint("同じTensor G4の認証記録にはMali-G715の記載があります。この機種は認証一覧にないため、GPUは要確認です。")+
        link("https://www.khronos.org/conformance/adopters/conformant-products/opencl","Khronos 認証番号435"):"")).join("") +
    (a.hardware.length
      ? hd("layers-3", "仕様表・取扱説明書") +
        a.hardware
          .filter(
            (r, i, all) =>
              all.findIndex(
                (x) =>
                  x[2] === r[2] && x[3][2] === r[3][2] && x[3][3] === r[3][3],
              ) === i,
          )
          .map(
            ([, n, u, v, d, kind, proof]) =>
              link(
                u,
                kind +
                  " " +
                  d +
                  " " +
                  [v[2] ? "RAM " + v[2] : "", v[3] ? "容量 " + v[3] : ""].join(
                    " ",
                  ),
              ) +
              (proof
                ? hint(
                    "保存時点の記載。旧URLはリンク切れの場合があります。保存位置は spec-evidence.csv を参照。",
                  )
                : ""),
          )
          .join("")
      : "") +
    refs(a)
  );
}
function detail() {
  let a = selected,
    el = $("detail");
  if (!a) {
    el.innerHTML =
      '<div class="blank">条件に一致する' +
      header.slice(0, -2) +
      "がありません。<p>キーワードや日付の指定を変更してください。</p></div>";
    return;
  }
  let sourceDates = (
    device ? [a.u, ...(a.refs || []), ...a.offers.map((o) => o[4])] : a.refs
  )
    .filter((id) => id != null)
    .map((id) => atlasUpdates.sources[sourceUrl(id)]?.[0])
    .filter(Boolean)
    .sort();
  let active = bookmarks.includes(key(a)),
    brand = device ? a.m : a.c,
    tabs = device
      ? ["スペック", "取扱い・価格", "情報ソース"]
      : ["基本情報", "割引・試算", "料金履歴", "情報ソース"];
  el.innerHTML =
    '<button class="back" data-back>' +
    icon("arrow-left") +
    '検索結果へ戻る</button><div class="detailhead">' +
    logo(brand) +
    '<div><div class="row"><span class="small">' +
    esc(brand) +
    "</span>" +
    (device
      ? tag(esc(a.s[14] || a.s[16] || "端末情報"), "purple")
      : closed(a)
        ? tag("新規受付終了")
        : tag("受付状況は要確認", "purple")) +
    "</div><h2>" +
    esc(displayName(a)) +
    '</h2></div><div class="spacer"></div><button class="save ' +
    (active ? "on" : "") +
    '" aria-label="保存の切り替え" aria-pressed="' +
    active +
    '">' +
    icon("bookmark") +
    '</button></div><div class="tabs">' +
    tabs
      .map(
        (x, i) =>
          '<button data-tab="' +
          i +
          '" class="' +
          (i === tab ? "on" : "") +
          '">' +
          x +
          "</button>",
      )
      .join("") +
    "</div>" +
    (device
      ? ""
      : '<div class="row small">' +
        icon("calendar-days") +
        "料金照会日　" +
        date(asat()) +
        '<button id="editday" style="color:var(--purple)">変更</button><a class="quick" target="_blank" rel="noopener noreferrer" href="' +
        esc(sourceUrl(a.refs.at(-1))) +
        '">公式資料' +
        icon("arrow-up-right") +
        "</a></div>") +
    (sourceDates.length
      ? '<p class="small">取得できた出典の日付　' +
        date(sourceDates[0]) +
        (sourceDates[0] !== sourceDates.at(-1)
          ? " 〜 " + date(sourceDates.at(-1))
          : "") +
        "（適用日とは異なります）</p>"
      : hint("出典の取得成功記録がありません。")) +
    (device
      ? hint(priceWarning({ ...a, offers: a.offers.filter(offerMatch) }))
      : new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" }) >
          (a.autoDay || manualDay)
        ? hint(
            "料金版の基準日は" +
              (a.autoDay || manualDay) +
              "です。それ以降の現行料金として案内できません。",
          )
        : "") +
    (device &&
    a.n === "Google Pixel 9a" &&
    a.offers.some((o) => o[0] === "Y!mobile" && offerMatch(o))
      ? hint(
          "要確認　Y!mobile 128GB 発売時の報道参考額（公式未確定）　2025年9月12日、通常 " +
            money(secondaryPrice12[1]) +
            "。MNPでシンプル2 M/Lの場合は " +
            money(secondaryPrice12[2]) +
            "引き、総額 " +
            money(secondaryPrice12[3]) +
            "。現在の販売価格ではありません。",
        ) +
        link(secondaryPrice12[4], "すまほん!! 発売日報道") +
        link(secondaryPrice12[5], "OREfolder 発売日報道") +
        link(
          "https://web.archive.org/web/20250916033431id_/https://www.ymobile.jp/lineup/pixel9a/",
          "発売直後の公式製品ページ（価格の動的表示は未復元）",
        )
      : "") +
    (a.alert ? hint("要確認　" + esc(a.alert)) : "") +
    (atlasUpdates.changes.some(
      (x) =>
        (atlasUpdates.watch[device ? a.m : a.c] || []).includes(x[0]) &&
        (x[3].length || x[4].length),
    )
      ? hint(
          "関連する監視資料に金額・容量・機種表記の差分があります。更新履歴を確認してください。",
        )
      : "") +
    ((device
      ? [a.u, ...(a.refs || []), ...a.offers.map((o) => o[4])]
      : a.refs
    ).some((id) => {
      const u = sourceUrl(id),
        r = atlasUpdates.sources[u];
      return (
        id != null &&
        (atlasUpdates.issues[u] || !r || !r[0] || r[1] || r[2] > 1)
      );
    })
      ? hint(
          "変更・取得失敗・未取得の出典があります。案内前に原典を再確認してください。",
        )
      : "") +
    (device ? phoneView(a) : tab === 3 ? refs(a) : planView(a));
}
function reset() {
  document.querySelectorAll("main input, main select").forEach((x) => {
    if (x.tagName === "SELECT") x.selectedIndex = 0;
    else x.value = x.id === "at" ? asOf : "";
  });
  showSaved = false;
  render(true);
}
function openExtra() {
  $("extra").hidden = !$("extra").hidden;
  $("more").setAttribute("aria-expanded", !$("extra").hidden);
}
$("more").onclick = openExtra;
$("reset").onclick = reset;
$("saved").onclick = () => {
  document.body.classList.remove("show");
  showSaved = !showSaved;
  render(true);
  window.scrollTo(0, 0);
};
document
  .querySelectorAll(
    ".filters input,.filters select,#extra input,#extra select,#sort",
  )
  .forEach((x) =>
    x.addEventListener("input", () => {
      const prev = selected;
      render(true);
      if ((x.id === "at" || x.id==="sbDate19") && prev && visible(prev)) {
        choose(prev);
        render();
      }
    }),
  );
document.addEventListener("click", (event) => {
  const btn = event.target.closest("button");
  if (!btn) return;
  let b = btn.dataset;
  if ("clear" in b) reset();
  if ("index" in b) {
    choose(data[b.index]);
    render();
    scrollYBefore = window.scrollY;
    document.body.classList.add("show");
    if (innerWidth <= 800) window.scrollTo(0, 0);
    else if ($("detail").getBoundingClientRect().top < 0)
      $("detail").scrollIntoView();
  }
  if ("back" in b) {
    document.body.classList.remove("show");
    window.scrollTo(0, scrollYBefore);
  }
  if ("tab" in b) {
    tab = +b.tab;
    detail();
  }
  if ("tier" in b) {
    tier = +b.tier;
    detail();
  }
  if (btn.id === "editday") {
    document.body.classList.remove("show");
    $("extra").hidden = false;
    $("more").setAttribute("aria-expanded", "true");
    $("at").focus();
    $("extra").scrollIntoView({ block: "center" });
  }
  if (btn.classList.contains("save")) {
    const k = key(selected);
    bookmarks = bookmarks.includes(k)
      ? bookmarks.filter((x) => x !== k)
      : bookmarks.concat(k);
    try {
      localStorage.setItem("mobile-saved", JSON.stringify(bookmarks));
    } catch {
      alert("保存はこの画面を開いている間のみ有効です。");
    }
    render();
    if (!selected) document.body.classList.remove("show");
  }
});
$("detail").addEventListener("input", (e) => {
  if (e.target.id !== "quoteCompare" || !selected || device) return;
  const field = $("quoteResult");
  field.textContent = compareQuote(total(selected)[3], e.target.value);
  field.classList.toggle(
    "mismatch",
    field.textContent.startsWith("金額不一致"),
  );
});
$("detail").addEventListener("change", (e) => {
  if (e.target.id === "quoteCompare") return;
  let x = e.target.dataset;
  if ("disc" in x) {
    let i = +x.disc,
      d = discList(selected),
      group = d[i][2];
    if (e.target.checked) {
      const remove = [];
      for (const j of discounts) {
        const verdict = compatible(
          selected.c,
          d[j][0],
          d[i][0],
          val("contract") || asat(),
          selected.n,
        );
        if (
          (!group || d[j][2] !== group) &&
          !["不可", "併用不可", "対象外"].includes(verdict.state)
        )
          continue;
        if (
          selected.c === uq &&
          group === "u" &&
          discountName(d[j][0]) === "自宅セット割" &&
          discountName(d[i][0]) === "家族セット割"
        ) {
          detail();
          return;
        }
        remove.push(j);
      }
      for (const j of remove) discounts.delete(j);
    }
    if (e.target.checked) discounts.add(i);
    else discounts.delete(i);
  }
  if ("confirm18" in x) confirmed18=e.target.checked;
  if ("opt" in x || "voiceperiod" in x) confirmed18=false;
  if ("voiceperiod" in x) earlyVoice17=e.target.value==="old";
  if("jpgb"in x)extraGB24=Number(e.target.value);
  if("ymday"in x){ymJoined24=e.target.value;ymConfirmed24=false;}
  if("ymok"in x)ymConfirmed24=e.target.checked;
  if ("addon" in x) {
    if (e.target.checked) extrasChosen17.add(+x.addon);
    else extrasChosen17.delete(+x.addon);
  }
  if ("opt" in x) option = +x.opt;
  detail();
});
$("coverage").onclick = $("about").onclick = () => {
  $("explain").innerHTML =
    "<h2>収録範囲と使い方</h2>" +
    '<a class="footlink" href="updates.html">公式資料の取得履歴・要確認一覧 ↗</a>' +
    hint(
      "検証版　" +
        date(asOf) +
        " 料金照会の上限。収録内容の確認日は資料ごとに異なります。過去5年の一部資料と、それ以前からの旧プランを収録。全期間の網羅性や受付可否は保証されません。",
    ) +
    hd("calendar-days", "検索日と料金") +
    "<p>契約日は判明した提供開始日と受付終了日で絞ります。適用期間が不明な参考料金も要確認と表示して試算できます。受付開始が不明な候補は原典で確認してください。詳細条件の料金照会日は、その日以前の最後の収録版を表示します。終了日当日は検索対象です。料金試算は割引対象であることを前提とした概算です。</p>" +
    hd("smartphone", "端末の扱い") +
    "<p>販売元や型番ごとに掲載。発売日は掲載元の発売日です。価格記録のある時点以外への補間は行いません。保存した項目はこのブラウザ内に限り有効です。</p>" +
    hd("database", "ブランド別の収録件数") +
    carriers
      .map((c) =>
        fact(
          c,
          "プラン " +
            plans.filter((a) => a.c === c).length +
            "件　端末 " +
            phones.filter((x) => x.offers.some((o) => o[0] === c)).length +
            "件",
        ),
      )
      .join("");
  $("help").showModal();
};
document.querySelector(".close").onclick = () => $("help").close();
function panorama() {
  const blocks = Array.from({ length: 29 }, (_, i) => {
    let x = i * 24,
      y = 148 - ((i * 31) % 54),
      w = 15 + (i % 7);
    return (
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="65" rx="2" fill="' +
      (i % 2 ? "#d7d3fc" : "#e6e5ff") +
      '"/><path stroke="#fff" stroke-width="3" stroke-dasharray="4 5" d="M' +
      (x + 5) +
      " " +
      (y + 6) +
      'v54m7 -54v54"/>'
    );
  }).join("");
  const waves = [16, 28, 40]
    .map(
      (r) =>
        '<path d="M' +
        -r * 0.75 +
        " " +
        -r * 0.72 +
        "a" +
        r +
        " " +
        r +
        " 0 0 0 0 " +
        1.44 * r +
        " M" +
        r * 0.75 +
        " " +
        -r * 0.72 +
        "a" +
        r +
        " " +
        r +
        " 0 0 1 0 " +
        1.44 * r +
        '" stroke-width="3" stroke-linecap="round" stroke="#8c78ed" fill="none"/>',
    )
    .join("");
  return (
    '<svg viewBox="0 0 690 158" fill="none"><defs><linearGradient id="fade"><stop stop-color="white" stop-opacity="0"/><stop offset=".4" stop-color="white"/><stop offset=".89" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="m"><rect width="690" height="158" fill="url(#fade)"/></mask></defs><g mask="url(#m)"><circle cx="440" cy="115" r="101" fill="#eeebff"/><path fill="#e5e1ff" d="M0 135 Q180 7 340 115 T690 78 V160H0Z"/><path fill="#dcd7fc" d="M80 160 Q275 58 368 125 T690 86 V160Z"/>' +
    blocks +
    '<g stroke="#9d8ef2" stroke-width="1.5" stroke-dasharray="4 5"><path d="M22 130Q200 -3 344 123Q451 6 655 115"/><path d="M196 118Q393 -38 587 92"/></g><g fill="#9985fb" stroke="white" stroke-width="3"><circle cx="196" cy="117" r="6"/><circle cx="344" cy="123" r="6"/><circle cx="587" cy="92" r="6"/><circle cx="264" cy="79" r="6"/></g><g transform="translate(442 58)">' +
    waves +
    '<path d="M-28 105L0 0 28 105M-17 65H17M-9 36H9L-17 65 26 97H-26L17 65 -9 36" stroke="#6a56d7" stroke-width="4" stroke-linejoin="round"/><circle r="8" fill="#6646dc"/></g><path fill="#c7bdf9" d="M0 157Q80 96 310 149Q410 171 516 132T690 150V160H0Z"/><path d="M301 51h46m-35-6h18m216 10h38m-28-6h17" stroke="#d6d2f9" stroke-linecap="round" stroke-width="4"/></g></svg>'
  );
}
$("art").innerHTML = panorama();
render();
