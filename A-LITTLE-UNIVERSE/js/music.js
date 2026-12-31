(function () {
  const audio = document.getElementById('bg-music');
  const toggleBtn = document.getElementById('music-toggle');
  const statusEl = document.getElementById('music-status');
  const volumeSlider = document.getElementById('volume-slider');

  if (!audio) return;

  // Restore saved volume
  const savedVolume = localStorage.getItem('musicVolume');
  audio.volume = savedVolume !== null ? Number(savedVolume) : (volumeSlider ? Number(volumeSlider.value) : 0.6);
  if (volumeSlider) volumeSlider.value = String(audio.volume);

  // Restore saved playback position from the previous page
  const savedTime = sessionStorage.getItem('musicTime');
  const wasPlaying = sessionStorage.getItem('musicPlaying') === 'true';

  if (savedTime !== null) {
    const resumeTime = parseFloat(savedTime);
    if (!Number.isNaN(resumeTime)) {
      audio.addEventListener('loadedmetadata', () => {
        audio.currentTime = resumeTime;
      }, { once: true });
      // Fallback if metadata is already loaded
      if (audio.readyState >= 1) {
        audio.currentTime = resumeTime;
      }
    }
  }

  function saveState() {
    sessionStorage.setItem('musicTime', String(audio.currentTime));
    sessionStorage.setItem('musicPlaying', String(!audio.paused));
  }

  function syncUi() {
    if (!statusEl) return;
    statusEl.textContent = audio.paused ? 'Music OFF' : 'Music ON';
    if (toggleBtn) toggleBtn.setAttribute('aria-pressed', String(!audio.paused));
  }

  function startPlayback() {
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          syncUi();
          saveState();
          removeUnlockListeners();
        })
        .catch(() => {
          syncUi();
        });
    } else {
      syncUi();
      saveState();
    }
  }

  function onFirstInteraction(e) {
    if (toggleBtn && (e.target === toggleBtn || toggleBtn.contains(e.target))) return;
    startPlayback();
  }

  function addUnlockListeners() {
    window.addEventListener('pointerdown', onFirstInteraction, { passive: true });
    window.addEventListener('keydown', onFirstInteraction, { passive: true });
  }

  function removeUnlockListeners() {
    window.removeEventListener('pointerdown', onFirstInteraction);
    window.removeEventListener('keydown', onFirstInteraction);
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (audio.paused) {
        startPlayback();
      } else {
        audio.pause();
        removeUnlockListeners();
        syncUi();
        saveState();
      }
    });
  }

  if (volumeSlider) {
    volumeSlider.addEventListener('input', () => {
      audio.volume = Number(volumeSlider.value);
      localStorage.setItem('musicVolume', String(audio.volume));
    });
  }

  // Continuously save timestamp while playing and right before switching pages
  audio.addEventListener('timeupdate', saveState);
  audio.addEventListener('play', () => {
    syncUi();
    saveState();
  });
  audio.addEventListener('pause', () => {
    syncUi();
    saveState();
  });
  window.addEventListener('pagehide', saveState);
  window.addEventListener('beforeunload', saveState);

  // Resume automatically if it was playing, or wait for first tap if blocked
  if (wasPlaying || savedTime === null) {
    addUnlockListeners();
    startPlayback();
  } else {
    syncUi();
  }
})();