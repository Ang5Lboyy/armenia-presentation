const presentation = document.querySelector('#presentation');
const slides = [...document.querySelectorAll('.slide')];
const dots = [...document.querySelectorAll('.rail__dot')];
const currentLabel = document.querySelector('#current-slide');
const previousButton = document.querySelector('#previous');
const nextButton = document.querySelector('#next');
const audio = document.querySelector('#background-audio');
const soundControl = document.querySelector('#sound-control');
const soundLabel = document.querySelector('#sound-label');
let activeIndex = 0;
let wheelLocked = false;

function showSlide(index) {
  const safeIndex = Math.max(0, Math.min(index, slides.length - 1));
  slides[safeIndex].scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setActive(index) {
  activeIndex = index;
  document.body.classList.toggle('light-interface', false);
  currentLabel.textContent = String(index + 1).padStart(2, '0');
  dots.forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex === index));
  previousButton.disabled = index === 0;
  nextButton.disabled = index === slides.length - 1;
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const index = slides.indexOf(entry.target);
      setActive(index);
      entry.target.classList.add('in-view');
    }
  });
}, { root: presentation, threshold: 0.58 });
slides.forEach((slide) => observer.observe(slide));

previousButton.addEventListener('click', () => showSlide(activeIndex - 1));
nextButton.addEventListener('click', () => showSlide(activeIndex + 1));
dots.forEach((dot, index) => dot.addEventListener('click', (event) => { event.preventDefault(); showSlide(index); }));

document.addEventListener('keydown', (event) => {
  if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); showSlide(activeIndex + 1); }
  if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); showSlide(activeIndex - 1); }
  if (event.key === 'Home') { event.preventDefault(); showSlide(0); }
  if (event.key === 'End') { event.preventDefault(); showSlide(slides.length - 1); }
});

presentation.addEventListener('wheel', (event) => {
  if (Math.abs(event.deltaY) < 12 || wheelLocked) return;
  event.preventDefault();
  wheelLocked = true;
  showSlide(activeIndex + (event.deltaY > 0 ? 1 : -1));
  window.setTimeout(() => { wheelLocked = false; }, 680);
}, { passive: false });

let touchStartY = 0;
presentation.addEventListener('touchstart', (event) => { touchStartY = event.touches[0].clientY; }, { passive: true });
presentation.addEventListener('touchend', (event) => {
  const distance = touchStartY - event.changedTouches[0].clientY;
  if (Math.abs(distance) > 48) showSlide(activeIndex + (distance > 0 ? 1 : -1));
}, { passive: true });

// To add music later, put a file in this folder and set audio.src below, for example: audio.src = 'music.mp3';
if (audio.getAttribute('src')) {
  soundControl.disabled = false;
  soundLabel.textContent = 'Նվագարկել';
  soundControl.addEventListener('click', async () => {
    if (audio.paused) { await audio.play(); soundLabel.textContent = 'Դադարեցնել'; }
    else { audio.pause(); soundLabel.textContent = 'Նվագարկել'; }
  });
}

setActive(0);
