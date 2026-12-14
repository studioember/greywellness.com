const page = document.querySelector('.daylight');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let scheduled = false;
function updateDaylight() {
  const progress = Math.max(0, Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
  const phase = reducedMotion.matches ? 1 : progress;
  const angle = phase * Math.PI;
  // Trace the upper half of an ellipse from the left horizon to the right.
  page.style.setProperty('--orbit-x', ((1 - Math.cos(angle)) / 2).toFixed(4));
  page.style.setProperty('--orbit-rise', Math.sin(angle).toFixed(4));
  page.style.setProperty('--day', phase.toFixed(3));
  scheduled = false;
}
function scheduleUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateDaylight);
}
addEventListener('scroll', scheduleUpdate, { passive: true });
addEventListener('resize', scheduleUpdate);
reducedMotion.addEventListener('change', scheduleUpdate);
updateDaylight();
