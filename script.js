// 페이지마다 캐릭터가 하는 말
const lines = [
  "안녕하세요! 나혜진이에요.",
  "10년 동안 손님을 만났어요.",
  "그리고, 만들고, 편집해요!",
  "제가 만든 이야기들이에요.",
  "연락 기다릴게요!",
];

const pages = document.querySelectorAll(".page");
const tabs = document.querySelectorAll(".tab");
const bubble = document.getElementById("bubble");
const num = document.getElementById("num");
let now = 0;

// n번 페이지로 넘기기
function go(n) {
  now = (n + pages.length) % pages.length;
  pages.forEach((p, i) => p.classList.toggle("on", i === now));
  tabs.forEach((t, i) => t.classList.toggle("on", i === now));
  bubble.textContent = lines[now];
  num.textContent = `${now + 1} / ${pages.length}`;
}

// 메뉴, 로고 클릭
document.querySelectorAll("[data-go]").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    go(Number(el.dataset.go));
  });
});

// 화살표 버튼, 캐릭터 클릭, 키보드
document.getElementById("prev").addEventListener("click", () => go(now - 1));
document.getElementById("next").addEventListener("click", () => go(now + 1));
document.getElementById("char").addEventListener("click", () => go(now + 1));
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") go(now + 1);
  if (e.key === "ArrowLeft") go(now - 1);
});
