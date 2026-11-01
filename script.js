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
  const w = tablet ? innerWidth - 40 : (innerWidth - 40) / 2;
  const h = innerHeight - 40;

  const flip = new St.PageFlip(book, {
    width: Math.round(w),
    height: Math.round(h),
    size: "stretch",
    minWidth: tablet ? 520 : 300,
    maxWidth: 2000,
    minHeight: 400,
    maxHeight: 2000,
    usePortrait: tablet,
    showCover: false,
    flippingTime: 900,
    maxShadowOpacity: 0.45,
    mobileScrollSupport: false,
  });
  flip.loadFromHTML(document.querySelectorAll(".page"));

  // '다음 장' 버튼, 방향키
  document.querySelectorAll(".next").forEach((b) =>
    b.addEventListener("click", () => flip.flipNext())
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") flip.flipNext();
    if (e.key === "ArrowLeft") flip.flipPrev();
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
