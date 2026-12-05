'use strict';
(() => {
  const data = window.DATOS_INVITACION || {};
  const photos = [...(data.fotos || [])];
  [data.cumpleanos, data.bautizo].forEach(girl => {
    if (girl?.foto) photos.push({ src: girl.foto, texto: girl.nombrePortada });
  });
  const section = document.getElementById('retratos');
  const tray = document.getElementById('fotosCarrusel');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!section || !tray) return;
  section.hidden = photos.length === 0;
  let first = 0;
  let timer = 0;
  let finishing = 0;
  let version = 0;
  let busy = false;
  let started = false;
  const batchSize = Math.min(3, photos.length);
  const pauseMs = 6500;
  function visible() {
    const rect = section.getBoundingClientRect();
    return !document.hidden && document.body.classList.contains('opened') && rect.top < innerHeight * .8 && rect.bottom > innerHeight * .15;
  }

  function schedule() {
    clearTimeout(timer);
    if (visible() && !reduced.matches && photos.length > batchSize && !busy) {
      timer = setTimeout(() => printBatch(batchSize), pauseMs);
    }
  }
  async function printBatch(step = 0) {
    if (busy || !photos.length) return;
    clearTimeout(timer);
    busy = true;

    const token = ++version;
    first = (first + step + photos.length) % photos.length;
    if (tray.children.length && !reduced.matches) {
      tray.classList.add('photobooth__tray--leaving');
      await new Promise(resolve => setTimeout(resolve, 600));
    }
    if (token !== version) return;
    const figures = [];
    for (let slot = 0; slot < batchSize; slot++) {
      const photo = photos[(first + slot) % photos.length];
      const figure = document.createElement('figure');
      figure.className = 'polaroid polaroid--' + slot;
      const image = document.createElement('img');
      image.src = photo.src;
      if (photo.encuadre) image.style.objectPosition = photo.encuadre;
      image.alt = photo.texto || 'Nora y Chloe';
      image.decoding = 'async';
      image.draggable = false;
      image.addEventListener('contextmenu', event => event.preventDefault());
      image.addEventListener('dragstart', event => event.preventDefault());
      const window = document.createElement('div');
      window.className = 'polaroid__window';
      window.append(image);
      const ornament = document.createElement('span');
      ornament.className = 'polaroid__horse';
      ornament.setAttribute('aria-hidden', 'true');
      figure.append(window, ornament);
      figures.push(figure);
    }
    await Promise.allSettled(figures.map(figure => figure.querySelector('img').decode()));
    if (token !== version) return;
    const strip = document.createElement('div');
    strip.className = 'photostrip';
    strip.append(...figures);
    tray.replaceChildren(strip);
    tray.classList.remove('photobooth__tray--leaving');
    tray.classList.toggle('photobooth__tray--printing', !reduced.matches);
    tray.parentElement.classList.toggle('photobooth--printing', !reduced.matches);
    finishing = setTimeout(() => {
      busy = false;
      tray.parentElement.classList.remove('photobooth--printing');

      schedule();
    }, reduced.matches ? 0 : 16000);
  }
  function startCarousel() {
    clearTimeout(timer);
    if (!visible()) return;
    if (!started) {
      started = true;
      printBatch();
    } else schedule();
  }
  window.iniciarRecuerdos = startCarousel;
  document.addEventListener('visibilitychange', startCarousel);
  reduced.addEventListener('change', () => {
    tray.classList.remove('photobooth__tray--printing');
    tray.parentElement.classList.remove('photobooth--printing');
    schedule();
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(startCarousel, { threshold: [0, .15, .5] }).observe(section);
  else window.addEventListener('scroll', startCarousel, { passive: true });

})();
