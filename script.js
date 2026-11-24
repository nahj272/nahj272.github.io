// 전화번호 (비워 두면 숨김) 나중에 추가
const PHONE = "";

// 휴대폰(767px 이하)이면 웹툰처럼 세로 스크롤, 아니면 만화책 넘기기
const phone = window.matchMedia("(max-width: 767px)");
const narrowScreen = window.matchMedia("(max-width: 1023px)");
const book = document.getElementById("book");
let savePage = () => {}; // 새로 그리기 전에 보던 쪽 기억하기

if (phone.matches) {
  // 읽은 만큼 위쪽 바 채우기
  const bar = document.getElementById("bar");
  window.addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (scrollY / max) * 100 + "%";
  });
} else {
  // 태블릿(1024px 미만)은 한 쪽씩, PC는 두 쪽 펼쳐서
  const tablet = narrowScreen.matches;

  // 한 쪽 = 만화책 128 x 182 비율로 고정 (640 x 910px로 디자인)
  const PW = 640;
  const PH = 910;
  const BW = tablet ? PW : PW * 2; // 책 전체 너비
  book.style.width = BW + "px";
  book.style.height = PH + "px";

  // 화면에 맞춰 책 전체를 같은 비율로 키우고 줄이기
  let k = 1;
  function fit() {
    k = Math.min(innerWidth / BW, innerHeight / PH); // 여백 없이 화면 높이에 꽉
    const x = (innerWidth - BW * k) / 2;
    const y = (innerHeight - PH * k) / 2;
    book.style.transform = `translate(${x}px, ${y}px) scale(${k})`;

    // 책 양옆 빈 공간 너비 → 테이블 소품 크기·위치에 사용
    document.body.style.setProperty("--side", x + "px");
    document.body.classList.toggle("narrow", x < 70); // 공간이 너무 좁으면 소품 숨김
  }
  fit();
  window.addEventListener("resize", fit);

  const flip = new St.PageFlip(book, {
    width: PW,
    height: PH,
    size: "fixed",
    usePortrait: tablet,
    showCover: false,
    flippingTime: 900,
    maxShadowOpacity: 0.45,
    mobileScrollSupport: false,
  });
  flip.loadFromHTML(document.querySelectorAll(".page"));

  // 화면 크기 때문에 새로 그렸다면 보던 쪽으로 돌아가기
  const saved = sessionStorage.getItem("page");
  if (saved !== null) {
    sessionStorage.removeItem("page");
    flip.turnToPage(Number(saved));
  }
  savePage = () => sessionStorage.setItem("page", flip.getCurrentPageIndex());

  // 책을 키우고 줄였으니 마우스 위치도 같은 비율로 맞춰주기
  const ui = flip.getUI();
  ui.getMousePos = (cx, cy) => {
    const r = ui.distElement.getBoundingClientRect();
    return { x: (cx - r.left) / k, y: (cy - r.top) / k };
  };

  // 링크·버튼 위에서는 페이지 안 접히게
  let onLink = false;
  ["pointermove", "pointerdown"].forEach((type) =>
    document.addEventListener(type, (e) => (onLink = !!e.target.closest("a, button")), true)
  );

  // 아래 모서리(오른쪽 = 다음 장, 왼쪽 = 이전 장) 안에 있는지 확인
  // 크기는 2쪽 '다음 장' 박스만큼
  const CW = 200;
  const CH = 300;
  function inCorner(pos) {
    if (onLink) return false;
    const r = flip.getRender().getRect();
    const right = r.left + r.width;
    const left = right - (tablet ? r.pageWidth : r.pageWidth * 2);
    const bottom = pos.y > r.top + r.height - CH;
    return bottom && (pos.x > right - CW || pos.x < left + CW);
  }

  // 마우스를 올렸을 때 접히는 모서리: 아래 양쪽만
  const ctrl = flip.getFlipController();
  ctrl.isPointOnCorners = inCorner; // 라이브러리 기본 모서리 크기 대신
  const showCorner = ctrl.showCorner.bind(ctrl);
  ctrl.showCorner = (pos) => showCorner(inCorner(pos) ? pos : { x: -1, y: -1 });

  // 잡고 끌거나 클릭해서 넘기기: 아래 모서리에서 시작할 때만
  const startTouch = flip.startUserTouch.bind(flip);
  flip.startUserTouch = (pos) => {
    if (inCorner(pos)) startTouch(pos);
  };

  // 버튼·키보드로 넘길 때도 아래 모서리에서 넘어가게
  const next = flip.flipNext.bind(flip);
  const prev = flip.flipPrev.bind(flip);
  flip.flipNext = () => next("bottom");
  flip.flipPrev = () => prev("bottom");

  // 핸드폰을 누르면 연락처 페이지(9~10쪽)로
  // 이미 연락처 페이지면: 짧게 진동 + 아이폰 알림
  const phoneBtn = document.getElementById("phone");
  const notes = document.getElementById("notes");
  const lastPage = tablet ? 9 : 8;

  // 3.5초 뒤 자동으로 닫기 (마우스를 올리면 멈춤)
  let hideTimer;
  function startHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => showNotes(false), 3500);
  }
  notes.addEventListener("mouseenter", () => clearTimeout(hideTimer));
  notes.addEventListener("mouseleave", () => {
    if (notes.classList.contains("show")) startHide();
  });

  function showNotes(on) {
    notes.classList.toggle("show", on);
    notes.querySelectorAll(".note").forEach((n) => (n.tabIndex = on ? 0 : -1));
    clearTimeout(hideTimer);
    if (on) startHide();
  }

  phoneBtn.addEventListener("click", () => {
    if (flip.getCurrentPageIndex() < lastPage) {
      flip.flip(lastPage, "bottom");
      return;
    }
    phoneBtn.classList.remove("buzz");
    void phoneBtn.offsetWidth; // 연달아 눌러도 진동이 다시 시작되게
    phoneBtn.classList.add("buzz");
    showNotes(true);
  });
  phoneBtn.addEventListener("animationend", () => phoneBtn.classList.remove("buzz"));

  // 커피 잔: 작업 페이지(7~8쪽)에선 빈 잔, 누르면 작업 페이지로
  const cupBtn = document.getElementById("cup");
  const onWork = (i) => i === 6 || i === 7;
  function updateCup(i) {
    cupBtn.classList.toggle("empty", onWork(i));
    cupBtn.dataset.tip = "작업";
  }
  updateCup(flip.getCurrentPageIndex());
  flip.on("flip", (e) => updateCup(e.data));

  cupBtn.addEventListener("click", () => {
    if (onWork(flip.getCurrentPageIndex())) cupBtn.dataset.tip = "다 마셨어요!";
    else flip.flip(6, "bottom");
  });

  // 알림을 누르면 복사 후 닫기
  notes.querySelectorAll(".note").forEach((n) =>
    n.addEventListener("click", () => {
      navigator.clipboard.writeText(n.dataset.copy);
      const sub = n.querySelector(".note-sub");
      const text = sub.textContent;
      sub.textContent = "복사됐어요!";
      setTimeout(() => {
        showNotes(false);
        sub.textContent = text;
      }, 1200);
    })
  );

  // 바깥을 누르면 닫기
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#phone, #notes")) showNotes(false);
  });

  // '다음 장' 버튼
  document.querySelectorAll(".next").forEach((b) =>
    b.addEventListener("click", () => flip.flipNext())
  );

  // 키보드: → · 스페이스바 · 엔터 = 다음 장, ← = 이전 장
  document.addEventListener("keydown", (e) => {
    const onBtn = e.target.closest("a, button"); // 버튼에 있을 땐 버튼 동작 그대로

    if (e.key === "ArrowRight") flip.flipNext();
    if (e.key === "ArrowLeft") flip.flipPrev();
    if ((e.key === " " || e.key === "Enter") && !onBtn) {
      e.preventDefault();
      flip.flipNext();
    }
  });
}

// 화면 크기가 휴대폰 ↔ 태블릿 ↔ PC로 바뀌면 새로 그리기
function redraw() {
  savePage();
  location.reload();
}
phone.addEventListener("change", redraw);
narrowScreen.addEventListener("change", redraw);

// 전화번호 채우기
if (PHONE) {
  const tel = document.getElementById("tel");
  tel.textContent = PHONE;
  tel.href = "tel:" + PHONE.replace(/[^\d+]/g, "");
  tel.hidden = false;

  document.querySelector("#tel-note .tel-num").textContent = PHONE;
  document.getElementById("tel-note").dataset.copy = PHONE;
  document.getElementById("tel-note").hidden = false;
}

// 이메일 주소: PC·태블릿은 복사, 휴대폰은 메일 앱
const mail = document.querySelector(".mail");
mail.addEventListener("click", (e) => {
  if (phone.matches) return;
  e.preventDefault();
  navigator.clipboard.writeText("nahj272@gmail.com");
  mail.textContent = "복사됐어요!";
  setTimeout(() => (mail.textContent = "nahj272@gmail.com"), 1500);
});
