(() => {
  'use strict';

  const LOADER_FILL_MS = 5000;
  const LOADER_TOTAL_MS = 5200;
  const SUCCESS_REDIRECT_MS = 18000;
  const REDIRECT_URL = '../index.html';

  const body = document.body;
  const video = document.getElementById('hero-video');
  const loaderScreen = document.getElementById('loader-screen');
  const successScreen = document.getElementById('success-screen');
  const successCard = document.getElementById('success-card');
  const progressTrack = document.querySelector('.progress-track');
  const progressFill = document.getElementById('progress-fill');

  let transitionTimer = null;
  let redirectTimer = null;
  let ariaRaf = null;
  let startTime = 0;

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function updateAriaProgress(now) {
    const elapsed = now - startTime;
    const progress = Math.min(1, Math.max(0, elapsed / LOADER_FILL_MS));
    const percent = Math.round(easeInOut(progress) * 100);
    if (progressTrack) {
      progressTrack.setAttribute('aria-valuenow', String(percent));
    }
    if (elapsed < LOADER_FILL_MS && body.classList.contains('phase-loader')) {
      ariaRaf = requestAnimationFrame(updateAriaProgress);
    }
  }

  function showSuccess() {
    if (ariaRaf !== null) {
      cancelAnimationFrame(ariaRaf);
      ariaRaf = null;
    }
    if (progressTrack) {
      progressTrack.setAttribute('aria-valuenow', '100');
    }
    body.classList.remove('phase-loader');
    body.classList.add('phase-success');
    loaderScreen.setAttribute('aria-busy', 'false');
    loaderScreen.hidden = true;
    successScreen.hidden = false;

    if (successCard) {
      successCard.focus({ preventScroll: true });
    }

    redirectTimer = setTimeout(() => {
      window.location.href = REDIRECT_URL;
    }, SUCCESS_REDIRECT_MS);
  }

  function startSequence() {
    if (transitionTimer !== null) {
      clearTimeout(transitionTimer);
      transitionTimer = null;
    }
    if (redirectTimer !== null) {
      clearTimeout(redirectTimer);
      redirectTimer = null;
    }
    if (ariaRaf !== null) {
      cancelAnimationFrame(ariaRaf);
      ariaRaf = null;
    }

    body.classList.remove('phase-success');
    body.classList.add('phase-loader');
    successScreen.hidden = true;
    loaderScreen.hidden = false;
    loaderScreen.setAttribute('aria-busy', 'true');

    // Restart CSS progress animation cleanly
    progressFill.classList.remove('is-animating');
    void progressFill.offsetWidth;
    progressFill.classList.add('is-animating');

    startTime = performance.now();

    if (video) {
      if (video.readyState >= 1 && video.currentTime > 0.1) {
        video.currentTime = 0;
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay may be deferred until user gesture in strict browsers
        });
      }
    }

    ariaRaf = requestAnimationFrame(updateAriaProgress);
    transitionTimer = setTimeout(showSuccess, LOADER_TOTAL_MS);
  }

  // Plain 'R' replays the animation sequence without interfering with browser reload shortcuts
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) {
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      startSequence();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startSequence, { once: true });
  } else {
    startSequence();
  }
})();
