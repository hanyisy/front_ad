const $ = (s) => document.querySelector(s),
  modal = $("dialog"),
  icon = (n) => '<i data-lucide="' + n + '"></i>',
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
const pages = ["광고 탐색", "배너", "아카이브", "킵", "통계"],
  types = ["유료광고", "이용자추천", "창작자지원", "랜덤뽑기광고"],
  media = ["웹", "모바일", "전광판", "SNS"],
  targets = ["전 연령", "10대", "20대", "30대 이상"],
  cats = ["신곡", "생일", "스포츠", "공연", "푸드", "여행", "기타"];
const seed = [
  "루아 • Blue Summer 신곡 공개",
  "해피 유나 데이! 생일 카페",
  "AIR RUN 02 러닝화 출시",
  "라이브 클럽 나이트",
  "오렌지 선셋 에이드",
  "보랏빛 제주 여행",
  "루아의 첫 팬 콘서트",
  "봄날의 생일 파티",
  "시티 러닝 페스티벌",
].map((title, id) => ({
  id,
  title,
  pic: id % 6,
  type: types[[2, 1, 0, 3, 0, 1, 2, 3, 0][id]],
  media: media[id % 4],
  target: targets[(id + 2) % 4],
  cat: cats[id === 6 ? 3 : id % 6],
  keywords: [
    "K팝 여름",
    "팬덤 카페",
    "패션 운동",
    "인디 밴드",
    "카페 음료",
    "제주 노을",
    "팬덤 음악",
    "기념일",
    "마라톤",
  ][id],
  fresh: id >= 3 && id < 7,
  archived: id >= 7,
  likes: 128 - id * 11,
  hype: 54 - id * 5,
}));
// Replace this adapter with the API operations in API.md.
const api = {
  read: () => JSON.parse(localStorage.getItem("front_ad_v1")) || { ads: seed },
  save: (state) => localStorage.setItem("front_ad_v1", JSON.stringify(state)),
};
const state = api.read(),
  ads = state.ads,
  find = (id) => ads.find((a) => a.id === id),
  live = () => ads.filter((a) => !a.archived),
  weight = (a) => 1 + a.likes + 3 * a.hype,
  chance = (a) =>
    ((100 * weight(a)) / live().reduce((n, b) => n + weight(b), 0)).toFixed(2) +
    "%";
let page = 0,
  tab = 0,
  slideId = 0,
  timer;
function slide(step) {
  slideId = (slideId + step + 3) % 3;
  const [label, title, sub] = [
    [
      "HYPE UP!",
      "좋아하는 광고에 하이프!",
      "좋아요와 하이프로 광고 송출 기회를 높여보세요.",
    ],
    [
      "NEW MUSIC",
      "오늘의 신곡을 발견해요",
      "배너에서 새로 나온 음악을 만나보세요.",
    ],
    [
      "LUCKY DRAW",
      "이번엔 어떤 광고일까?",
      "통계에서 모의 송출을 직접 실행해 보세요.",
    ],
  ][slideId];
  $("#copy").innerHTML =
    "<b>✦ " + label + "</b><h1>" + title + "</h1><p>" + sub + "</p>";
  $("#number").textContent = "0" + (slideId + 1) + " / 03";
}
function options(list, first) {
  return (
    (first ? '<option value="">' + first + "</option>" : "") +
    list.map((x) => "<option>" + esc(x) + "</option>").join("")
  );
}
function go(n) {
  page = n;
  tab = 0;
  modal.close();
  $("#query").value = "";
  $("nav").innerHTML = pages
    .map(
      (x, i) =>
        '<button class="' +
        (i === n ? "on" : "") +
        '" onclick="go(' +
        i +
        ')">' +
        x +
        "</button>",
    )
    .join("");
  $("#hero").style.display = n ? "none" : "block";
  $(".heading").style.marginTop = n ? "32px" : "0";
  $("h2").textContent = pages[n];
  const lists = [media, targets, types, cats, ["인기순", "최신순", "하이프순"]];
  $("#filters").innerHTML = lists
    .map(
      (l, i) =>
        '<select aria-label="' +
        ["매체", "타겟", "종류", "종목", "정렬"][i] +
        '" onchange="render()">' +
        options(l, ["매체", "타겟", "종류", "종목", ""][i]) +
        "</select>",
    )
    .join("");
  render();
  scrollTo(0, 0);
}
function art(a, detail = false) {
  const pos = (a.pic % 3) * 50 + "% " + (a.pic < 3 ? 14 : 86) + "%";
  const style =
    a.pic != null
      ? "background-image:url(ads.png);background-size:301% auto;background-position:" +
        pos
      : "";
  const content = a.image
    ? '<img alt="광고 이미지" referrerpolicy="no-referrer" src="' +
      esc(a.image) +
      '">'
    : a.pic == null
      ? icon("play-circle")
      : "";
  if (detail)
    return '<div class="art" style="' + style + '">' + content + "</div>";
  return (
    '<button class="art" aria-label="' +
    esc(a.title) +
    '" onclick="detail(' +
    a.id +
    ')" style="' +
    style +
    '">' +
    content +
    '<span class="tag">' +
    a.type +
    "</span></button>"
  );
}
function actions(a) {
  return (
    '<div class="actions">' +
    ["heart", "flame", "message-circle", "bookmark"]
      .map(
        (name, i) =>
          '<button aria-label="' +
          ["좋아요", "하이프", "댓글", "책갈피"][i] +
          '" class="' +
          (a[["liked", "boost", "", "keep"][i]] ? "active" : "") +
          '" onclick="react(' +
          a.id +
          "," +
          i +
          ')">' +
          icon(name) +
          [a.likes, a.hype, a.comments?.length || 0, ""][i] +
          "</button>",
      )
      .join("") +
    "</div>"
  );
}
function render() {
  const tabs =
    page === 0
      ? ["전체", "기존 광고", "신규 등록"]
      : page === 1
        ? ["전체 배너", "신곡", "생일", "스포츠"]
        : [];
  $("#tabs").innerHTML = tabs
    .map(
      (x, i) =>
        '<button class="' +
        (tab === i ? "on" : "") +
        '" onclick="tab=' +
        i +
        ';render()">' +
        x +
        "</button>",
    )
    .join("");
  $("#tabs").style.display = tabs.length ? "flex" : "none";
  const f = [...document.querySelectorAll("#filters select")].map(
      (e) => e.value,
    ),
    q = $("#query").value.trim().toLowerCase();
  let list = ads.filter(
    (a) =>
      (page === 3 ? a.keep : page === 2 ? a.archived : !a.archived) &&
      (!tab || (page === 0 ? a.fresh === (tab === 2) : a.cat === tabs[tab])) &&
      ["media", "target", "type", "cat"].every(
        (k, i) => !f[i] || a[k] === f[i],
      ) &&
      [a.title, a.keywords, a.cat, a.type].join(" ").toLowerCase().includes(q),
  );
  list.sort((a, b) =>
    f[4] === "최신순"
      ? b.id - a.id
      : f[4] === "인기순"
        ? weight(b) - weight(a)
        : b.hype - a.hype,
  );
  $("#grid").innerHTML =
    (page === 4
      ? '<section style="grid-column:1/-1">전체 활성 광고의 점수 비율로 송출합니다. 기본 1점 + 좋아요 × 1 + 하이프 × 3<button class="black" onclick="draw()">모의 송출 실행</button></section>'
      : "") +
    (list
      .map(
        (a) =>
          '<section class="card">' +
          art(a) +
          '<div class="info"><button class="title" onclick="detail(' +
          a.id +
          ')">' +
          esc(a.title) +
          '</button><div class="meta">' +
          a.cat +
          " · " +
          a.media +
          " · " +
          a.target +
          (a.fresh ? " · NEW" : "") +
          "</div>" +
          (page === 4
            ? "<p>송출 확률 " +
              chance(a) +
              " · 송출 " +
              (a.shown || 0) +
              "회</p>"
            : "") +
          actions(a) +
          "</div></section>",
      )
      .join("") ||
      '<div class="empty">' +
        (page === 3 && !ads.some((a) => a.keep)
          ? "책갈피를 눌러 광고를 킵해 보세요."
          : "조건에 맞는 광고가 없습니다.") +
        '<button style="margin:auto" onclick="go(' +
        page +
        ')">필터 초기화</button></div>');
  lucide.createIcons();
}
function show(html) {
  $("article").innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  lucide.createIcons();
}
function save() {
  api.save(state);
  render();
}
function react(id, i) {
  if (i === 2) {
    detail(id);
    $("#comment").focus();
    return;
  }
  const a = find(id),
    k = ["liked", "boost", "", "keep"][i],
    count = ["likes", "hype"][i];
  a[k] = !a[k];
  if (count) a[count] += a[k] ? 1 : -1;
  save();
  if (modal.open) detail(id);
  else {
    let o = $("output");
    o.textContent = count
      ? a.archived
        ? "종료된 광고입니다"
        : "송출 확률 " + chance(a)
      : a.keep
        ? "킵에 저장했습니다"
        : "킵에서 삭제했습니다";
    o.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => (o.hidden = true), 2000);
  }
}
function detail(id) {
  const a = find(id);
  show(
    "<h2>" +
      esc(a.title) +
      "</h2>" +
      (a.image || a.pic != null ? art(a, true) : "") +
      (a.video
        ? '<video style="width:100%" controls src="' +
          esc(a.video) +
          '"></video><a target="_blank" rel="noopener noreferrer" href="' +
          esc(a.video) +
          '">영상 원본 보기</a>'
        : "") +
      (a.frame
        ? '<iframe style="height:245px" sandbox="allow-scripts" referrerpolicy="no-referrer" src="' +
          esc(a.frame) +
          '"></iframe>'
        : "") +
      "<p>" +
      a.type +
      " · " +
      a.cat +
      " · " +
      a.media +
      " · " +
      a.target +
      "</p><p>" +
      esc(a.keywords) +
      "</p>" +
      (a.url
        ? '<a target="_blank" rel="noopener noreferrer" href="' +
          esc(a.url) +
          '">광고 링크 열기 ↗</a>'
        : "") +
      "<p>" +
      (a.archived ? "송출 종료" : "모의 송출 확률 " + chance(a)) +
      "</p>" +
      actions(a) +
      "<h3>댓글</h3>" +
      (a.comments || []).map((c) => "<p>익명　" + esc(c) + "</p>").join("") +
      '<form class="row" onsubmit="commentOn(event,' +
      id +
      ')"><input id="comment" maxlength="300" required placeholder="댓글 남기기"><button style="flex:none">등록</button></form>',
  );
}
function commentOn(e, id) {
  e.preventDefault();
  let t = $("#comment").value.trim();
  if (t) {
    (find(id).comments ??= []).push(t);
    save();
    detail(id);
    modal.scrollTop = modal.scrollHeight;
  }
}
function draw() {
  let r = Math.random() * live().reduce((s, a) => s + weight(a), 0);
  const a = live().find((a) => (r -= weight(a)) < 0);
  a.shown = (a.shown || 0) + 1;
  save();
  show(
    "<h2>모의 송출 결과</h2>" +
      art(a) +
      "<h3>" +
      esc(a.title) +
      "</h3>" +
      chance(a) +
      " · 누적 " +
      a.shown +
      '회<button class="black" onclick="draw()">다시 뽑기</button>',
  );
}
function alerts() {
  show(
    "<h2>업로드 알림</h2>" +
      live()
        .filter((a) => a.fresh)
        .reverse()
        .map(
          (a) =>
            '<button class="row" onclick="detail(' +
            a.id +
            ')">' +
            esc(a.title) +
            "<small>NEW</small></button>",
        )
        .join(""),
  );
}
function applyAd() {
  show(
    '<h2>광고 신청</h2>베타 신청은 이 브라우저에만 등록됩니다. 회원가입과 결제는 지원하지 않습니다.<form onsubmit="submitAd(event)"><label>광고 제목<input name="title" required maxlength="70"></label>' +
      [types, media, targets, cats]
        .map(
          (l, i) =>
            "<label>" +
            ["종류", "매체", "타겟", "배너 종목"][i] +
            '<select name="' +
            ["type", "media", "target", "cat"][i] +
            '">' +
            options(l) +
            "</select></label>",
        )
        .join("") +
      '<label>키워드<input name="keywords" maxlength="120"></label>세 가지 소재 중 하나 이상 입력하세요. HTTPS 링크만 지원합니다.' +
      [
        "이미지 링크",
        "영상 링크 (MP4 등)",
        "아이프레임 URL 또는 코드",
        "클릭 이동 링크",
      ]
        .map(
          (x, i) =>
            "<label>" +
            x +
            '<input name="' +
            ["image", "video", "frame", "url"][i] +
            '" maxlength="2048"></label>',
        )
        .join("") +
      '<div role="alert"></div><button class="black">베타 등록</button></form>',
  );
}
function submitAd(e) {
  e.preventDefault();
  let a = Object.fromEntries(new FormData(e.target));
  try {
    if (!a.title.trim() || !(a.image || a.video || a.frame)) throw Error();
    if (a.frame.trim().startsWith("<"))
      a.frame = a.frame.match(/<iframe\s[^>]*?\bsrc\s*=\s*["']([^"']+)/i)[1];
    for (let k of ["image", "video", "frame", "url"])
      if (a[k]) {
        let u = new URL(a[k]);
        if (u.protocol !== "https:" || u.username || u.password) throw Error();
        a[k] = u.href;
      }
  } catch {
    $("[role=alert]").textContent =
      "제목과 소재를 입력하고 HTTPS 주소를 확인하세요.";
    return;
  }
  ads.push({ ...a, id: Date.now(), likes: 0, hype: 0, fresh: true });
  go(0);
  tab = 2;
  $("#filters select:last-child").value = "최신순";
  save();
}
slide(0);
go(0);
