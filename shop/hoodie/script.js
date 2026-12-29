// 착용샷 휠 슬라이드
const pinned = matchMedia('screen and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const WHEEL_PER_PHOTO = 400; // 작을수록 빨리 넘어감

const shop = document.querySelector('.shop');
const headHeight = () => (getComputedStyle(shop).position === 'sticky' ? shop.offsetHeight : 0);

document.querySelectorAll('.wheel').forEach((wheel) => {
  const slides = wheel.querySelector('.slides');
  const count = wheel.querySelector('.count');
  const last = slides.children.length - 1;
  const max = () => slides.scrollWidth - slides.clientWidth;
  let current = 0;
  let seen = false; // 다 봤으면 위로 올릴 때 안 멈춤
  const setDistance = () => wheel.style.setProperty('--dist', `${seen ? 0 : last * WHEEL_PER_PHOTO}px`);

  const prev = wheel.querySelector('.prev');
  const next = wheel.querySelector('.next');
  const showCount = (index) => {
    current = index;
    count.textContent = `${index + 1} / ${last + 1}`;
    prev.disabled = index === 0;
    next.disabled = index === last;
  };
  const move = (behavior) => {
    if (!pinned.matches) return;
    const box = wheel.getBoundingClientRect();
    // 위로 벗어나면 처음부터 다시
    if (seen && box.top > innerHeight) { seen = false; setDistance(); }
    if (seen) return;
    const passed = (headHeight() - box.top) / WHEEL_PER_PHOTO;
    const index = Math.min(last, Math.max(0, Math.round(passed)));
    if (index === current && behavior === 'smooth') return;
    slides.scrollTo({ left: (max() / last) * index, behavior });
    showCount(index);
  };
  const setup = () => {
    setDistance();
    showCount(current);
    if (seen && pinned.matches) slides.scrollTo({ left: max(), behavior: 'instant' });
    move('instant');
  };

  // 모바일: 밀어서 넘길 때 번호
  slides.addEventListener('scroll', () => {
    if (!pinned.matches || seen) showCount(Math.round((slides.scrollLeft / max()) * last));
  }, { passive: true });
  addEventListener('scroll', () => move('smooth'), { passive: true });
  // 마지막 사진까지 보면 고정 풀기 (보이는 위치는 그대로)
  addEventListener('scrollend', () => {
    if (seen || !pinned.matches || current !== last) return;
    const stage = wheel.querySelector('.stage');
    const before = stage.getBoundingClientRect().top;
    seen = true;
    setDistance();
    scrollBy({ top: stage.getBoundingClientRect().top - before, behavior: 'instant' });
  });
  addEventListener('resize', setup);
  pinned.addEventListener('change', setup);
  // 화살표, 방향키
  const go = (dir) => {
    const index = Math.min(last, Math.max(0, current + dir));
    if (pinned.matches && !seen) {
      scrollBy({ top: wheel.getBoundingClientRect().top - headHeight() + index * WHEEL_PER_PHOTO });
    } else {
      slides.scrollTo({ left: (max() / last) * index, behavior: 'smooth' });
    }
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  slides.addEventListener('keydown', (e) => {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    go(dir);
  });
  setup();
});

// 구매 영역: 사진, 색상 선택
const mainPhoto = document.querySelector('.photo .main');
const thumbs = [...document.querySelectorAll('.thumbs button')];
const colors = [...document.querySelectorAll('.option button')];
const press = (list, target) => list.forEach((b) => b.setAttribute('aria-pressed', b === target));
const showPhoto = (thumb) => {
  const box = thumb.querySelector('.ph');
  mainPhoto.textContent = box.textContent;
  mainPhoto.setAttribute('aria-label', box.getAttribute('aria-label'));
  mainPhoto.classList.toggle('light', box.classList.contains('light'));
  press(thumbs, thumb);
};
thumbs.forEach((b) => b.addEventListener('click', () => showPhoto(b)));
colors.forEach((b) => b.addEventListener('click', () => {
  press(colors, b);
  showPhoto(thumbs[b.dataset.photo]);
  document.querySelector('.total output').textContent = '53,000원 (1개)';
}));

// 구매 영역을 지나면 구매 바 보이기
const floating = document.querySelector('.floating');
let passedBuy = false;
let goingDown = true;
let lastY = scrollY;
// 모바일: 내리면 구매 바, 올리면 탭바
const setBar = () => document.body.classList.toggle('buying', passedBuy && goingDown);
addEventListener('scroll', () => {
  if (scrollY === lastY) return;
  goingDown = scrollY > lastY;
  lastY = scrollY;
  setBar();
}, { passive: true });
new IntersectionObserver(([entry]) => {
  passedBuy = !entry.isIntersecting && entry.boundingClientRect.top < 0;
  floating.classList.toggle('show', passedBuy);
  setBar();
}).observe(document.querySelector('.info'));

// TOP 버튼은 푸터 위에서 멈춤
const topButton = document.querySelector('.top');
const footer = document.querySelector('footer');
const bar = document.querySelector('.bar');
const liftTop = () => {
  const covered = innerHeight - bar.offsetHeight - footer.getBoundingClientRect().top;
  topButton.style.transform = `translateY(${-Math.max(0, covered)}px)`;
};
addEventListener('scroll', liftTop, { passive: true });
addEventListener('resize', liftTop);
liftTop();
