const presentation = document.querySelector('#presentation');
const steps = [...document.querySelectorAll('.slide')];
const contentSlides = steps.filter((slide) => !slide.classList.contains('media-slide'));
const dots = [...document.querySelectorAll('.rail__dot')];
const currentLabel = document.querySelector('#current-slide');
const previousButton = document.querySelector('#previous');
const nextButton = document.querySelector('#next');
const audio = document.querySelector('#background-audio');
const audioStartButton = document.querySelector('#start-audio');
const soundControl = document.querySelector('#sound-control');
const soundLabel = document.querySelector('#sound-label');
const videos = [...document.querySelectorAll('.video-slide video')];
let activeIndex = 0;
let wheelLocked = false;

function showSlide(index) {
  const safeIndex = Math.max(0, Math.min(index, steps.length - 1));
  steps[safeIndex].scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function contentIndexFor(stepIndex) {
  const step = steps[stepIndex];
  if (!step.classList.contains('media-slide')) return contentSlides.indexOf(step);
  const nextContent = steps.slice(stepIndex + 1).find((item) => !item.classList.contains('media-slide'));
  return nextContent ? contentSlides.indexOf(nextContent) : contentSlides.length - 1;
}

function setActive(index) {
  activeIndex = index;
  const contentIndex = contentIndexFor(index);
  document.body.classList.toggle('light-interface', false);
  currentLabel.textContent = String(contentIndex + 1).padStart(2, '0');
  dots.forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex === contentIndex));
  previousButton.disabled = index === 0;
  nextButton.disabled = index === steps.length - 1;
  videos.forEach((video) => { if (!steps[index].contains(video)) video.pause(); });
  if (index !== 0 && !audio.paused) audio.pause();
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const index = steps.indexOf(entry.target);
      setActive(index);
      entry.target.classList.add('in-view');
    }
  });
}, { root: presentation, threshold: 0.58 });
steps.forEach((slide) => observer.observe(slide));

previousButton.addEventListener('click', () => showSlide(activeIndex - 1));
nextButton.addEventListener('click', () => showSlide(activeIndex + 1));
dots.forEach((dot, index) => dot.addEventListener('click', (event) => {
  event.preventDefault();
  showSlide(steps.indexOf(contentSlides[index]));
}));

document.addEventListener('keydown', (event) => {
  if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); showSlide(activeIndex + 1); }
  if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); showSlide(activeIndex - 1); }
  if (event.key === 'Home') { event.preventDefault(); showSlide(0); }
  if (event.key === 'End') { event.preventDefault(); showSlide(steps.length - 1); }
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

if (audio.getAttribute('src')) {
  soundControl.disabled = false;
  soundLabel.textContent = 'Նվագարկել';

  const playAudio = async () => {
    try {
      await audio.play();
      soundLabel.textContent = 'Դադարեցնել';
      if (audioStartButton) audioStartButton.textContent = 'Երաժշտությունը միացված է';
    } catch {
      if (audioStartButton) audioStartButton.textContent = 'Չհաջողվեց բացել Audio.mp3 ֆայլը';
    }
  };

  audioStartButton?.addEventListener('click', playAudio);
  soundControl.addEventListener('click', async () => {
    if (audio.paused) await playAudio();
    else {
      audio.pause();
      soundLabel.textContent = 'Նվագարկել';
      if (audioStartButton) audioStartButton.textContent = '▶ Նվագարկել';
    }
  });
  audio.addEventListener('ended', () => {
    soundLabel.textContent = 'Նվագարկել';
    if (audioStartButton) audioStartButton.textContent = '▶ Նվագարկել';
    if (activeIndex === 0) showSlide(1);
  });
}

setActive(0);
