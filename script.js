// 휴대폰(767px 이하)이면 웹툰처럼 세로 스크롤, 아니면 만화책 넘기기
const phone = window.matchMedia("(max-width: 767px)");
const book = document.getElementById("book");

if (phone.matches) {
  // 읽은 만큼 위쪽 바 채우기
  const bar = document.getElementById("bar");
  window.addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (scrollY / max) * 100 + "%";
  });
} else {
  // 태블릿(1024px 미만)은 한 쪽씩, PC는 두 쪽 펼쳐서
  const tablet = innerWidth < 1024;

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

  // 책을 키우고 줄였으니 마우스 위치도 같은 비율로 맞춰주기
  const ui = flip.getUI();
  ui.getMousePos = (cx, cy) => {
    const r = ui.distElement.getBoundingClientRect();
    return { x: (cx - r.left) / k, y: (cy - r.top) / k };
  };

  // 오른쪽 아래 모서리 안에 있는지 확인
  function inCorner(pos) {
    const r = flip.getRender().getRect();
    const size = Math.max(80, r.pageWidth * 0.22);
    return pos.x > r.left + r.width - size && pos.y > r.top + r.height - size;
  }

  // 마우스를 올렸을 때 접히는 모서리: 오른쪽 아래만
  const ctrl = flip.getFlipController();
  const showCorner = ctrl.showCorner.bind(ctrl);
  ctrl.showCorner = (pos) => showCorner(inCorner(pos) ? pos : { x: -1, y: -1 });

  // 잡고 끌거나 클릭해서 넘기기: 오른쪽 아래에서 시작할 때만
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
  document.getElementById("phone").addEventListener("click", () => {
    flip.flip(tablet ? 9 : 8, "bottom");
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

// 화면 크기가 휴대폰 ↔ PC로 바뀌면 새로 그리기
phone.addEventListener("change", () => location.reload());

// 이메일 주소 복사
const copy = document.getElementById("copy");
copy.addEventListener("click", () => {
  navigator.clipboard.writeText("nahj272@gmail.com");
  copy.textContent = "복사됐어요!";
  setTimeout(() => (copy.textContent = "주소 복사"), 1500);
});
