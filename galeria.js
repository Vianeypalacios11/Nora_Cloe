'use strict';
(() => {
  const data = window.DATOS_INVITACION || {};
  const photos = [...(data.fotos || [])];
  [data.cumpleanos, data.bautizo].forEach(girl => {
    if (girl?.foto) photos.push({ src: girl.foto, texto: girl.nombrePortada });
  });
  const section = document.getElementById('retratos');
  const tray = document.getElementById('fotosCarrusel');
  if (!section || !tray) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  section.hidden = photos.length === 0;
  const batchSize = Math.min(3, photos.length);
  const pauseMs = 6500;
  let first = 0, timer = 0, busy = false, started = false;
  const windows = [];
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  function visible() {
    const rect = section.getBoundingClientRect();
    return !document.hidden && document.body.classList.contains('opened') && rect.top < innerHeight * .8 && rect.bottom > innerHeight * .15;
  }
  function schedule() {
    clearTimeout(timer);
    if (visible() && !reduced.matches && photos.length > batchSize && !busy) timer = setTimeout(() => changePhotos(batchSize), pauseMs);
  }
  function buildFrames() {
    const strip = document.createElement('div');
    strip.className = 'photostrip';
    for (let slot = 0; slot < batchSize; slot++) {
      const figure = document.createElement('figure');
      figure.className = 'polaroid polaroid--' + slot;
      const frame = document.createElement('div');
      frame.className = 'polaroid__window';
      figure.append(frame);
      windows.push(frame);
      for (const corner of ['tl', 'tr', 'bl', 'br']) {
        const ornament = document.createElement('img');
        ornament.className = 'album__corner album__corner--' + corner;
        ornament.src = 'assets/esquinero-recuerdos.svg';
        ornament.alt = '';
        ornament.setAttribute('aria-hidden', 'true');
        figure.append(ornament);
      }
      strip.append(figure);
    }
    tray.replaceChildren(strip);
  }
  async function preparePhoto(photo) {
    const image = document.createElement('img');
    image.src = photo.src;
    if (photo.encuadre) image.style.objectPosition = photo.encuadre;
    image.alt = photo.texto || 'Nora y Chloe';
    image.decoding = 'async';
    image.draggable = false;
    image.addEventListener('contextmenu', event => event.preventDefault());
    image.addEventListener('dragstart', event => event.preventDefault());
    await image.decode();
    if (image.naturalWidth < 2 || image.naturalHeight < 2) throw new Error('Foto incompleta');
    return image;
  }
  async function changePhotos(step = 0) {
    if (busy || !photos.length) return;
    busy = true;
    clearTimeout(timer);
    const next = (first + step) % photos.length;
    // Decodificar primero: una conexión lenta no deja espacios vacíos.
    const prepared = await Promise.allSettled(windows.map((_, slot) => preparePhoto(photos[(next + slot) % photos.length])));
    const available = prepared.some(result => result.status === 'fulfilled');
    if (available) {
      if (!reduced.matches && started) {
        tray.classList.add('album--fading');
        await wait(1400);
      }
      prepared.forEach((result, slot) => {
        if (result.status === 'fulfilled') windows[slot].replaceChildren(result.value);
      });
      first = next;
      // Mantener los marcos; solamente cambia la opacidad de las fotografías.
      tray.classList.add('album--fading');
      void tray.offsetWidth;
      await new Promise(resolve => requestAnimationFrame(resolve));
      tray.classList.remove('album--fading');
      tray.classList.add('album--ready');
      if (!reduced.matches) await wait(1800);
    }
    busy = false;
    schedule();
  }
  function startCarousel() {
    if (!visible()) { clearTimeout(timer); return; }
    section.classList.add('album--arrived');
    if (!started) {
      buildFrames();
      changePhotos();
      started = true;
    } else schedule();
  }
  window.iniciarRecuerdos = startCarousel;
  document.addEventListener('visibilitychange', startCarousel);
  reduced.addEventListener('change', schedule);
  if ('IntersectionObserver' in window) new IntersectionObserver(startCarousel, { threshold: [0, .15, .5] }).observe(section);
  else window.addEventListener('scroll', startCarousel, { passive: true });
})();
