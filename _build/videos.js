(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const video of document.querySelectorAll('.film-fr video')) {
    const button = video.nextElementSibling;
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
      if (!visible || document.hidden || !(manual ?? !reduced.matches)) {
        video.pause();
        return;
      }
      if (!manual && document.readyState !== 'complete') return;
      poster();
      video.muted = true;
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
    window.addEventListener('load', sync, {once:true});
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', () => {
      manual = null;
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
