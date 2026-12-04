'use strict';
/* Lógica de la invitación. Personaliza contenido en datos.js; no necesitas tocar este archivo. */
(() => {
  const d = window.DATOS_INVITACION || {};
  const $ = id => document.getElementById(id);
  const write = (id, value) => { const node=$(id); if (node) node.textContent=String(value ?? ''); };
  const valueOr = (v, alt) => String(v || '').trim() || alt;
  const fullNames = (id, names) => {
    const target = $(id); if (!target) return; target.replaceChildren();
    (Array.isArray(names) ? names : []).forEach(n => {
      const line = document.createElement('span'); line.textContent = n; target.appendChild(line);
    });
  };

  const { bautizo, cumpleanos } = d;
  const nombres = `${cumpleanos.nombreCorto} & ${bautizo.nombreCorto}`;
  write('nombreSobre', nombres);
  write('nombreCumpleanos', cumpleanos.nombrePortada);
  write('nombreBautizo', bautizo.nombrePortada);
  write('tituloCumpleanos', `Mis ${cumpleanos.edad} años`);
  const birthdayTitle = document.getElementById('tituloCumpleanos');
  const birthdayNumber = document.createElement('span');
  birthdayNumber.className = 'hero__age';
  birthdayNumber.textContent = cumpleanos.edad;
  birthdayTitle.replaceChildren('Mis ', birthdayNumber, ' años');
  write('dedicatoria', d.dedicatoria);
  document.title = `${cumpleanos.edad} años de ${cumpleanos.nombreCorto} y bautizo de ${bautizo.nombreCorto} | Invitación`;
  const oracion = $('oracion'); oracion.replaceChildren();
  (Array.isArray(d.oracion) ? d.oracion : []).forEach(line => {
    const p=document.createElement('p');p.textContent=line;oracion.appendChild(p);
  });
  fullNames('padres', d.padres);
  write('tituloPadrinosCumpleanos', `Padrinos de ${cumpleanos.nombreCorto}`);
  fullNames('padrinosCumpleanos', cumpleanos.padrinos);
  write('tituloPadrinosBautizo', `Padrinos de ${bautizo.nombreCorto}`);
  fullNames('padrinosBautizo', bautizo.padrinos);

  // Fecha: se muestra solo si tiene formato válido AAAA-MM-DD, para no inventar datos.
  const fechaTexto = /^\d{4}-\d{2}-\d{2}$/.test(d.fecha || '') ? d.fecha : '';
  const [yyyy, mm, dd] = fechaTexto ? fechaTexto.split('-').map(Number) : [0,0,0];
  const fecha = yyyy ? new Date(yyyy, mm-1, dd, 12) : null;
  const fechaValida = fecha && fecha.getFullYear()===yyyy && fecha.getMonth()===mm-1 && fecha.getDate()===dd;
  if (fechaValida && /^([01]\d|2[0-3]):[0-5]\d$/.test(d.ceremonia?.hora || '')) {
    const target = new Date(`${fechaTexto}T${d.ceremonia.hora}:00-06:00`);
    const countdown = $('cuentaRegresiva');
    const tick = () => {
      const diff=target.getTime()-Date.now();
      if (diff <= 0) {
        countdown.hidden = false;
        ['dias', 'horas', 'minutos', 'segundos'].forEach(id => write(id, '00'));
        return false;
      }
      countdown.hidden=false;
      const seconds=Math.floor(diff/1000);
      const min=Math.floor(seconds/60);
      write('dias',String(Math.floor(min/1440)).padStart(2,'0'));
      write('horas',String(Math.floor(min%1440/60)).padStart(2,'0'));
      write('minutos',String(min%60).padStart(2,'0'));
      write('segundos',String(seconds%60).padStart(2,'0'));
      return true;
    };
    if(tick()) { const timer=setInterval(()=>{if(!tick())clearInterval(timer);},1000); }
  }

  function isHttpsUrl(url) { try { const u=new URL(url); return u.protocol === 'https:'; } catch { return false; } }
  [ ['ceremonia', 'Ceremonia'], ['recepcion', 'Recepcion'] ].forEach(([key, suffix]) => {
    const item=d[key] || {};
    write(key+'Titulo', valueOr(item.titulo, key==='ceremonia'?'Ceremonia religiosa':'Recepción'));
    write(key+'Fecha', item.fecha ? new Intl.DateTimeFormat('es-MX', {day:'numeric', month:'long', year:'numeric', timeZone:'America/Mexico_City'}).format(new Date(item.fecha + 'T12:00:00-06:00')) : '');
    write(key+'Hora', item.hora ? new Intl.DateTimeFormat('es-MX', {hour:'numeric', minute:'2-digit', hour12:true, timeZone:'America/Mexico_City'}).format(new Date(item.fecha + 'T' + item.hora + ':00-06:00')) : 'Horario por confirmar');
    write(key+'Lugar',valueOr(item.lugar,'Lugar por confirmar'));
    write(key+'Direccion', item.direccion);
    if ($(key+'Direccion')) $(key+'Direccion').hidden = !item.direccion;
    const button=$('mapa'+suffix);
    if (!button) return;
    if (isHttpsUrl(item.maps)) {
      button.addEventListener('click',()=>window.open(item.maps,'_blank','noopener,noreferrer'));
    } else {button.disabled=true;button.title='Ubicación pendiente de confirmar';}
  });

  // Apertura del sobre: compatible con clic, toque y teclado.
  const intro=$('intro'), page=$('contenido');
  let opening=false;
  function enter(skip=false){
    if(opening)return;
    opening=true;
    tryPlayMusic();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animate = !skip && !reduced;
    if(animate) {
      intro.classList.add('intro--opening');
    }
    window.setTimeout(()=>{
      page.hidden = false;
      page.setAttribute('aria-hidden','false');

      document.body.classList.add('opened');
      window.iniciarRecuerdos?.();
      $('portada').classList.add('visible');
      if(animate) page.classList.add('page--arriving');
      window.scrollTo({top:0,behavior:'instant'});
      intro.classList.add('intro--leaving');
      window.setTimeout(()=>{
        intro.hidden=true;
        intro.setAttribute('aria-hidden','true');
        $('tituloPrincipal').setAttribute('tabindex','-1');
        $('tituloPrincipal').focus({preventScroll:true});
              page.classList.remove('page--arriving');
      },animate ? 3350 : 0);
    },animate ? 5200 : 0);
  }
  $('abrirSobre').addEventListener('click',()=>enter(false));
  $('saltarIntro').addEventListener('click',()=>enter(true));

  // Música opcional, inicia solo como consecuencia de interacción del usuario.
  const audio=$('musicaAudio'), musicButton=$('musicaBoton');
  if (d.musica && typeof d.musica === 'string') {
    audio.src=d.musica;musicButton.hidden=false;
  }
  audio.loop = true;
  audio.volume = 1;
  function updateMusicButton() {
    const audible = !audio.paused && !audio.muted;
    musicButton.classList.toggle('is-playing', audible);
    musicButton.textContent = audible ? '🔊' : '🔇';
    musicButton.setAttribute('aria-label', audible ? 'Silenciar música' : 'Activar música');
    musicButton.setAttribute('aria-pressed', String(audible));
  }
  async function tryPlayMusic(){
    if(!audio.src)return;
    try { await audio.play(); } catch {}
    updateMusicButton();
  }
  audio.addEventListener('play', updateMusicButton);
  audio.addEventListener('pause', updateMusicButton);
  audio.addEventListener('volumechange', updateMusicButton);
  musicButton.addEventListener('click',()=>{
    if (audio.paused) {
      audio.muted = false;
      tryPlayMusic();
    } else {
      audio.muted = !audio.muted;
    }
    updateMusicButton();
  });

  // Aparición suave de secciones al desplazarse.
  const els=document.querySelectorAll('.section');
  if('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}
    }),{threshold:.07});
    els.forEach(el=>{el.classList.add('reveal');observer.observe(el);});
  }
  window.invitationInitialized = true;
})();
