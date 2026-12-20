const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const intro = document.querySelector('.intro-film video');
const listen = document.querySelector('.intro-film button');
listen.hidden = false;
listen.addEventListener('click', () => {
  intro.currentTime = 0;
  intro.muted = false;
  intro.play().catch(() => intro.focus());
});

// Offer a single muted preview. Afterward leave playback to the viewer.
if ('IntersectionObserver' in window && !navigator.connection?.saveData) {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < 0.5) return;
    observer.disconnect();
    if (!reducedMotion.matches && intro.paused && intro.currentTime === 0 && intro.muted) {
      // Native controls remain available if the browser blocks autoplay.
      intro.play().catch(() => {
        intro.controls = true;
      });
    }
  }, { threshold: 0.5 });
  observer.observe(intro);
  intro.addEventListener('play', () => observer.disconnect(), { once: true });
}
