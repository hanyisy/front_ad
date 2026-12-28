// 0A static fixtures only. No submission, selection or delivery service.
const $ = (selector) => document.querySelector(selector);
const main = $("main"),
  modal = $("dialog"),
  search = $("#search input");
const icon = (name) => '<i aria-hidden="true" data-lucide="' + name + '"></i>';
const modes = ["일반 순환", "신규 등록"];
const types = ["창작자 지원", "이용자 추천", "랜덤 뽑기"];
const ads = [
  [
    "Blue Summer",
    "루아",
    "음악 아이돌",
    "신곡 여름 컴백",
    0,
    0,
    0,
    "Blue Summer",
  ],
  [
    "해피 유나 데이",
    "핑크클럽",
    "아이돌 라이프",
    "생일 배너 팬덤",
    1,
    1,
    1,
    "Happy Yuna Day!",
  ],
  [
    "AIR RUN 02",
    "러너스",
    "스포츠 브랜드",
    "러닝 운동화",
    2,
    1,
    0,
    "AIR RUN 02",
  ],
  [
    "오렌지 선셋 에이드",
    "오후 세 시",
    "푸드 브랜드",
    "음료 카페",
    4,
    2,
    1,
    "SUNSET ADE",
  ],
  [
    "서울 라이브 나이트",
    "클럽 제로",
    "음악 공연",
    "밴드 라이브",
    3,
    0,
    1,
    "LIVE NIGHT",
  ],
  [
    "노을을 따라, 제주",
    "트립로그",
    "여행 라이프",
    "제주 자연",
    5,
    2,
    0,
    "JEJU",
  ],
  [
    "리듬 오브 서울",
    "클럽 제로",
    "음악 공연",
    "공연 페스티벌",
    3,
    1,
    0,
    "RHYTHM",
  ],
  [
    "클라우드 트레일",
    "러너스",
    "스포츠 브랜드",
    "트레킹 러닝",
    2,
    0,
    1,
    "CLOUD TRAIL",
  ],
  ["한여름의 기억", "트립로그", "여행", "노을 휴가", 5, 0, null, "AUGUST"],
  [
    "첫 번째 생일 카페",
    "핑크클럽",
    "아이돌",
    "기념일 생일",
    1,
    1,
    null,
    "BIRTHDAY",
  ],
].map(([title, source, category, tags, pic, type, mode, copy], id) => ({
  id,
  title,
  source,
  category,
  tags,
  pic,
  type,
  mode,
  copy,
  media: ["디스플레이", "SNS", "웹"][id % 3],
  target: ["전 연령", "10대", "20대"][pic % 3],
}));
const categories = [
  "전체",
  ...new Set(ads.flatMap((a) => a.category.split(" "))),
];
const posts = [
  [
    "음악",
    "요즘 반복해서 보는 신곡 광고가 있나요?",
    "여름 하늘과 별 모양 포인트가 잘 어울리는 루아의 신곡 광고를 골랐어요.",
    0,
  ],
  [
    "배너",
    "생일 배너에 담긴 작은 디테일",
    "케이크와 토끼 인형으로 꾸민 생일 배너를 소개해요.",
    1,
  ],
  [
    "제작 이야기",
    "스포츠 광고의 색 조합",
    "형광 배경 위에 무채색 운동화를 배치해서 제품의 윤곽이 선명하게 보여요.",
    2,
  ],
  [
    "추천 요청",
    "여행을 떠나고 싶어지는 광고",
    "제주 노을처럼 인상적인 풍경을 담은 광고를 찾고 있어요.",
    5,
  ],
];
const rules =
  "직접 제작하고 필요한 권리를 확보한 광고만 이미지 첨부 대상입니다. 타인의 광고는 공식 원본 링크와 허용된 공식 임베드만 이용할 수 있습니다. 전광판 송출은 별도 권리 확인과 심사를 거칩니다.";
const info = {
  "광고 신청 안내":
    "무료 직접 신청·창작자 지원, 이용자 추천, 랜덤 뽑기를 준비하고 있습니다. 현재는 검수용 화면으로 신청을 받지 않습니다. " +
    rules,
  공지: "1.1.vWorld 무료 테스트를 준비 중입니다. 광고와 게시글, 편성은 예시이며 실제 송출되지 않습니다.",
  "이용 정책":
    rules +
    " 이용자 등록은 공식 승인이나 협업을 뜻하지 않습니다. 권리 침해 신고에 따라 수정, 비공개 또는 삭제될 수 있습니다.",
  "제휴 안내":
    "현재는 자체 월드 전광판을 준비하고 있습니다. 외부 사이트 송출과 유료 계약은 운영하지 않습니다.",
  "창작자 지원": "직접 만든 작품을 무료 전광판에 소개하는 프로그램입니다.",
  "이용자 추천":
    "좋아하는 광고의 공식 출처와 추천 이유를 나누고 회차별로 투표합니다.",
  "랜덤 뽑기":
    "마감 후 송출 권리가 확인된 무료 응모작 중에서 추첨합니다. 구매나 반응 수는 추첨에 영향을 주지 않습니다.",
};
let route,
  category = "전체",
  folder = "전체",
  positions = [0, 0],
  filters = {};
const matchesCategory = (a) =>
  category === "전체" || a.category.split(" ").includes(category);
const queue = (m) => ads.filter((a) => matchesCategory(a) && a.mode === m);
// Original static test posters with different intrinsic sizes.
const artwork = [
  [
    640,
    360,
    "#21004d",
    "#ff6946",
    '<circle cx="440" cy="180" r="155" fill="none" stroke="currentColor" stroke-width="64" stroke-dasharray="12 16"/>',
  ],
  [
    360,
    450,
    "#00483f",
    "#e2ff72",
    '<path d="M0 330L220 10L360 215V450H0Z" fill="#42af92"/><path d="M0 405L315 65L360 125V450H0Z" fill="#112b25"/>',
  ],
  [
    630,
    270,
    "#5823ac",
    "#ffcc60",
    '<circle cx="455" cy="150" r="120" fill="#ff784e"/><path d="M0 200 Q260 120 630 220V270H0Z" fill="#340b7d"/>',
  ],
  [
    360,
    360,
    "#fbd8ee",
    "#a90045",
    '<path d="M180 315Q-60 140 85 55Q135 37 180 95Q235 37 275 55Q420 140 180 315" fill="#ff92ba"/>',
  ],
];
function photo(a) {
  const art = artwork[a.id - 6];
  if (art) {
    const [w, h, bg, ink, pattern] = art;
    return `<svg class="sample" aria-hidden="true" viewBox="0 0 ${w} ${h}" style="color:${ink};background:${bg}"><rect width="100%" height="100%" fill="${bg}"/>${pattern}<text x="50%" y="55%" text-anchor="middle" fill="currentColor" font-weight="950" font-size="${(w * 1.10) / a.copy.length}" font-style="italic">${a.copy}</text></svg>`;
  }
  return `<span class="photo p${a.pic}" style="--x:${(a.pic % 3) * 50}%;--y:${a.pic < 3 ? 0 : 100}%"></span>`;
}
const button = (label, attr, active) =>
  "<button " + attr + ' aria-pressed="' + active + '">' + label + "</button>";
function chips(items, key, current) {
  const options = items
    .map((label) => button(label, `data-${key}="${label}"`, label === current))
    .join("");
  return `<div class="rail"><div class="chips">${options}</div><button class="more" hidden aria-label="분류 전체 펼치기" aria-expanded="false">${icon("chevron-down")}</button></div>`;
}
function sizeRail() {
  const rail = $(".rail");
  if (!rail) return;
  const list = rail.querySelector(".chips");
  if (!rail.classList.contains("open")) {
    rail.querySelector(".more").hidden = list.scrollWidth <= rail.clientWidth;
    const selected = list.querySelector("[aria-pressed=true]");
    list.scrollLeft =
      selected.offsetLeft - (list.clientWidth - selected.offsetWidth) / 2;
  }
}
window.addEventListener("resize", sizeRail);
document.fonts.ready.then(sizeRail);
function board(m) {
  const list = queue(m),
    i = positions[m],
    a = list[i],
    next = list[(i + 1) % list.length];
  const number = (n) => String(n).padStart(2, "0");
  const counter = a ? `예시 ${number(i + 1)} / ${number(list.length)}` : "";
  const frame = `<section class="board ${m ? "new" : "rotation"} ${a ? "" : "empty"}">
 <div class="strip">${icon(m ? "sparkles" : "repeat-2")}${modes[m]} 전광판 <span aria-live="polite">${counter}</span></div>`;
  if (!a) return frame + `<p>아직 ${modes[m]} 광고가 없어요.</p></section>`;
  const controls =
    list.length > 1
      ? [-1, 1]
          .map(
            (step) =>
              `<button data-step="${step}" data-mode="${m}" aria-label="${modes[m]} ${step < 0 ? "이전" : "다음"}">${icon(step < 0 ? "chevron-left" : "chevron-right")}</button>`,
          )
          .join("")
      : "";
  return (
    frame +
    `
 <button class="poster" data-ad="${a.id}" aria-label="${modes[m]} 전광판 ${a.title} 상세">${photo(a)}</button>
 <div class="caption"><div><span class="muted">${types[a.type]} · ${a.source}</span><h2>${a.title}</h2></div>
 <div class="arrows">${controls}</div></div>
 <div class="next"><b>NEXT</b> ${list.length > 1 ? next.title : "다음 편성 없음"}</div></section>`
  );
}
function cards(list) {
  return (
    list
      .map(
        (a) =>
          '<button class="card" data-ad="' +
          a.id +
          '"><span class="thumb">' +
          photo(a) +
          "</span><small>" +
          (route === "archive"
            ? a.mode === null
              ? "과거 송출"
              : "공개 중"
            : types[a.type]) +
          "</small><strong>" +
          a.title +
          '</strong><span class="muted">' +
          a.source +
          " · " +
          a.category.split(" ")[0] +
          "</span></button>",
      )
      .join("") || '<p class="none">조건에 맞는 광고가 없습니다.</p>'
  );
}
function schedule() {
  return modes
    .map((name, m) => {
      let list = queue(m);
      return (
        "<h3>" +
        name +
        "</h3>" +
        (list.length
          ? list
              .map((_, j) => {
                const a = list[(positions[m] + j) % list.length];
                return (
                  '<button class="line" data-ad="' +
                  a.id +
                  '"><b>' +
                  (["현재", "다음"][j] || "예정") +
                  "</b>" +
                  a.title +
                  icon("chevron-right") +
                  "</button>"
                );
              })
              .join("")
          : "편성 없음")
      );
    })
    .join("");
}
function heading(name) {
  return `<div class="heading"><h1>${name}</h1>${route === "home" ? '<span class="version">1.1.vWorld</span>' : ""}</div>`;
}
function participation() {
  const paths = [
    [
      "랜덤 뽑기",
      "dices",
      "보고 싶은 광고를 무료로 응모하고 추첨으로 송출 기회를 얻어요.",
    ],
    [
      "이용자 추천",
      "thumbs-up",
      "좋아하는 가수의 신곡이나 기억에 남는 광고를 추천해요.",
    ],
    [
      "창작자 지원",
      "palette",
      "직접 만든 작품을 전광판에서 더 많은 사람에게 소개해요.",
    ],
  ];
  return `<section class="join"><h2>내가 고른 광고가 전광판에?</h2><p class="muted">무료 참여 방법을 살펴보세요. 현재 신청은 받지 않습니다.</p>
 <div class="programs">${paths.map(([name, symbol, desc]) => `<button data-info="${name}"><strong>${icon(symbol)}${name === "랜덤 뽑기" ? "전광판 랜덤 뽑기" : name}${icon("arrow-right")}</strong><span>${desc}</span></button>`).join("")}</div></section>`;
}
function home() {
  let greeting = true;
  try {
    greeting = !localStorage.getItem("front-ad-welcome");
  } catch {}
  return (
    (greeting
      ? "<aside>" +
        icon("globe-2") +
        '<div><b>안녕, 고객님! 광고 보러 오셨나요?</b><span>광고를 발견하고 응원하며 함께 전광판에 올리는 공간이에요.</span><span>회원가입·결제 없는 무료 테스트를 준비해요.</span><span>vWorld는 국가·언어 구분 없는 통합 채널이에요.</span><span>지금은 검수용 예시로 신청을 받지 않아요.</span></div><button aria-label="인사 닫기" data-close>' +
        icon("x") +
        "</button></aside>"
      : "") +
    '<div class="row">' +
    heading("월드 전광판") +
    "<button data-schedule>" +
    icon("calendar-days") +
    "편성표</button></div>" +
    `<div class="scope">분야 선택 · 전광판에만 적용</div>` +
    chips(categories, "category", category) +
    '<div class="jump"><button data-jump="0">일반 순환 ↓</button><button data-jump="1">신규 등록 ↓</button></div><div class="boards">' +
    board(0) +
    board(1) +
    "</div>" +
    participation() +
    '<div class="row section"><h2>광고 탐색</h2><a href="#explore">전체 보기 ' +
    icon("arrow-right") +
    '</a></div><div class="grid">' +
    cards([2, 3, 4, 5].map((i) => ads[i])) +
    "</div>" +
    '<div class="row section"><h2>커뮤니티</h2><a href="#community">전체 보기 ' +
    icon("arrow-right") +
    "</a></div>" +
    threads()
  );
}
function threads() {
  return posts
    .map(([f, title], i) =>
      folder === "전체" || folder === f
        ? '<button class="line" data-post="' +
          i +
          '"><b>' +
          f +
          "</b>" +
          title +
          icon("chevron-right") +
          "</button>"
        : "",
    )
    .join("");
}
function catalog() {
  const axes = {
    media: "게시 매체",
    target: "광고 대상",
    type: "참여 유형",
    mode: route === "archive" ? "편성 구분" : "편성 모드",
  };
  return (
    heading(route === "archive" ? "광고 아카이브" : "광고 탐색") +
    `<div class="scope">분야 선택 · 예시 광고 목록에 적용</div>` +
    chips(categories, "category", category) +
    '<div class="filters"><label>' +
    icon("search") +
    '<input type="search" placeholder="제목, 브랜드, 키워드" aria-label="키워드 검색"></label>' +
    Object.entries(axes)
      .map(([key, label]) => {
        const values =
          key === "mode"
            ? [...modes, ...(route === "archive" ? ["과거 송출"] : [])]
            : key === "type"
              ? types
              : [...new Set(ads.map((a) => a[key]))];
        return (
          '<select data-axis="' +
          key +
          '" aria-label="' +
          label +
          '"><option value="">' +
          label +
          "</option>" +
          values.map((v) => "<option>" + v + "</option>").join("") +
          "</select>"
        );
      })
      .join("") +
    "<button data-reset>" +
    icon("rotate-ccw") +
    '초기화</button></div><p id="count" aria-live="polite"></p><div class="grid"></div>' +
    (route === "archive"
      ? '<div class="notice">이용자 등록은 공식 승인을 의미하지 않습니다. 권리자 요청에 따라 수정·비공개·삭제될 수 있습니다.<button data-info="이용 정책">상세 정책 보기 →</button></div>'
      : "")
  );
}
function results() {
  const list = ads.filter(
    (a) =>
      (route === "archive" || a.mode !== null) &&
      matchesCategory(a) &&
      [a.title, a.tags, a.source, a.category]
        .join(" ")
        .toLowerCase()
        .includes(search.value.trim().toLowerCase()) &&
      Object.entries(filters).every(
        ([k, v]) =>
          !v ||
          v ===
            (k === "mode"
              ? modes[a.mode] || "과거 송출"
              : k === "type"
                ? types[a.type]
                : a[k]),
      ),
  );
  $("#count").textContent = "광고 " + list.length + "개";
  $(".grid").innerHTML = cards(list);
}
function render() {
  main.innerHTML =
    route === "home"
      ? home()
      : route === "community"
        ? heading("커뮤니티") +
          chips(["전체", ...posts.map((p) => p[0])], "folder", folder) +
          threads()
        : catalog();
  if ($(".filters")) {
    $(".filters input").value = search.value;
    document
      .querySelectorAll("select")
      .forEach((s) => (s.value = filters[s.dataset.axis] || ""));
    results();
  }
  lucide.createIcons();
  sizeRail();
}
function navigate() {
  route = $('nav a[href="' + CSS.escape(location.hash) + '"]')
    ? location.hash.slice(1)
    : "home";
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.hash === "#" + route
        ? a.setAttribute("aria-current", "page")
        : a.removeAttribute("aria-current"),
    );
  category = folder = "전체";
  positions = [0, 0];
  filters = {};
  if (route !== "explore") search.value = "";
  render();
  window.scrollTo(0, 0);
}
function show(title, body) {
  $("article").innerHTML = '<h2 id="dialogTitle">' + title + "</h2>" + body;
  lucide.createIcons();
  modal.showModal();
  $("dialog form button").focus();
  modal.scrollTop = 0;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (b.classList.contains("more")) {
    const open = b.parentElement.classList.toggle("open");
    b.setAttribute("aria-expanded", String(open));
    b.setAttribute("aria-label", open ? "분류 접기" : "분류 전체 펼치기");
    sizeRail();
  }
  if (d.jump !== undefined) {
    const board = document.querySelectorAll(".board")[Number(d.jump)];
    board.tabIndex = -1;
    board.focus({ preventScroll: true });
    board.scrollIntoView({ block: "start" });
  }
  if (d.info) show(d.info, "<p>" + info[d.info] + "</p>");
  if (d.schedule !== undefined)
    show(category + " 편성표", "<p>검수용 예시 순서입니다.</p>" + schedule());
  if (d.ad !== undefined) {
    const a = ads[d.ad];
    show(
      a.title,
      '<div class="thumb">' +
        photo(a) +
        "</div><p>" +
        a.source +
        " · " +
        types[a.type] +
        " · " +
        (modes[a.mode] || "과거 송출") +
        "</p><p>" +
        "게시 매체 · " +
        a.media +
        " · " +
        a.target +
        " · " +
        a.category +
        "</p><b>#" +
        a.tags.split(" ").join(" #") +
        '</b><p class="muted">소재 형식 · 정적 이미지<br>최초 공개일 미확인 · 검수용 예시 광고</p>',
    );
  }
  if (d.post !== undefined) {
    const [, title, body, id] = posts[d.post];
    show(
      title,
      "<p>" +
        body +
        '</p><button class="line" data-ad="' +
        id +
        '">관련 광고 · ' +
        ads[id].title +
        icon("arrow-right") +
        "</button>",
    );
  }
  if (d.close !== undefined) {
    try {
      localStorage.setItem("front-ad-welcome", "1");
    } catch {}
    $("aside").remove();
    $("[data-schedule]").focus({ preventScroll: true });
  }
  if (d.step) {
    const m = +d.mode,
      n = queue(m).length;
    positions[m] = (positions[m] + n + Number(d.step)) % n;
    document.querySelectorAll(".board")[m].outerHTML = board(m);
    lucide.createIcons();
    $('[data-mode="' + m + '"][data-step="' + d.step + '"]').focus({
      preventScroll: true,
    });
  }
  if (d.category || d.folder || d.reset !== undefined) {
    if (d.category) {
      category = d.category;
      positions = [0, 0];
    }
    if (d.folder) folder = d.folder;
    if (d.reset !== undefined) {
      category = "전체";
      filters = {};
      search.value = "";
    }
    render();
    $(
      d.reset !== undefined ? "[data-reset]" : ".chips [aria-pressed=true]",
    ).focus({ preventScroll: true });
  }
});
main.onchange = (e) => {
  if (e.target.dataset.axis) {
    filters[e.target.dataset.axis] = e.target.value;
    results();
  }
};
main.oninput = (e) => {
  if (e.target.matches("input")) {
    search.value = e.target.value;
    results();
  }
};
$("#search").onsubmit = (e) => {
  e.preventDefault();
  if (route !== "explore") {
    history.pushState(null, "", "#explore");
    navigate();
  } else {
    $(".filters input").value = search.value;
    results();
  }
  $(".filters input").focus();
};
$(".skip").onclick = (e) => {
  e.preventDefault();
  main.focus();
};
window.onhashchange = () => {
  modal.close();
  navigate();
};
navigate();
