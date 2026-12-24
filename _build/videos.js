(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const films = document.querySelectorAll('.film-fr video');
  for (const video of films) {
    const button = video.nextElementSibling;
    const sound = button.nextElementSibling;
    function renderSound() {
      const label = video.muted ? 'Activer le son' : 'Couper le son';
      sound.title = label;
      sound.setAttribute('aria-label', label + ' — ' + button.dataset.title);
      sound.classList.toggle('audible', !video.muted);
    }
    video.addEventListener('volumechange', renderSound);
    let visible = false;
    let manual = null;

    function poster() {
      if (!video.poster) video.poster = video.dataset.poster;
    }
    function render() {
      button.classList.toggle('playing', !video.paused);
      const action = video.paused ? 'Lire' : 'Mettre en pause';
      button.setAttribute('aria-label', action + ' la vidéo — ' + button.dataset.title);
    }
    // Give the initial page and its priority images precedence over autoplay.
    function sync() {
      if (!visible || document.hidden) video.muted = true;
      if (!visible || document.hidden || !(manual ?? !reduced.matches)) {
        video.pause();
        return;
      }
      if (!manual && document.readyState !== 'complete') return;
      poster();
      if (!video.src) video.src = video.dataset.src;
      video.play().catch(render);
    }
    video.addEventListener('play', render);
    video.addEventListener('pause', render);
    button.addEventListener('click', () => {
      manual = video.paused;
      visible = true;
      sync();
    });
    sound.addEventListener('click', () => {
      if (!video.muted) {
        video.muted = true;
        return;
      }
      for (const other of films) if (other !== video) other.muted = true;
      manual = true;
      visible = true;
      poster();
      if (!video.src) video.src = video.dataset.src;
      video.currentTime = 0;
      video.muted = false;
      sync();
    });
    window.addEventListener('load', sync, {once:true});
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', () => {
      manual = null;
      video.muted = true;
      if (reduced.matches && video.src) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      sync();
    });
    if (!('IntersectionObserver' in window)) {
      poster();
      continue;
    }
    const near = new IntersectionObserver(entries => {
      if (!entries[entries.length - 1].isIntersecting) return;
      poster();
      near.disconnect();
    }, {rootMargin:'200px 0px'});
    near.observe(video);
    new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      sync();
    }).observe(video);
  }
})();
