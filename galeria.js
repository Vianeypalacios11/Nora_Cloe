'use strict';
(() => {
 const data=window.DATOS_INVITACION||{};
 const photos=[...(data.fotos||[])];
 [data.cumpleanos,data.bautizo].forEach(g=>{if(g?.foto)photos.push({src:g.foto,texto:g.nombrePortada});});
 const section=document.getElementById('retratos'),tray=document.getElementById('fotosCarrusel');
 if(!section||!tray)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 section.hidden=!photos.length;
 const batchSize=Math.min(3,photos.length),frames=[],wait=ms=>new Promise(r=>setTimeout(r,ms));
 let first=0,timer=0,busy=false,started=false;
 function visible(){const r=section.getBoundingClientRect();return !document.hidden&&document.body.classList.contains('opened')&&r.top<innerHeight*.8&&r.bottom>innerHeight*.15;}
 function schedule(){clearTimeout(timer);if(visible()&&!reduced.matches&&photos.length>batchSize&&!busy)timer=setTimeout(()=>changePhotos(batchSize),6500);}
 function buildFrames(){const strip=document.createElement('div');strip.className='photostrip';for(let i=0;i<batchSize;i++){const figure=document.createElement('figure');figure.className='polaroid polaroid--'+i;const frame=document.createElement('div');frame.className='polaroid__window';frames.push(frame);figure.append(frame);for(const c of ['tl','tr','bl','br']){const img=document.createElement('img');img.className='album__corner album__corner--'+c;img.src='assets/esquinero-recuerdos.svg';img.alt='';img.setAttribute('aria-hidden','true');figure.append(img);}strip.append(figure);}tray.replaceChildren(strip);}
 async function prepare(photo){const img=document.createElement('img');img.src=photo.src;if(photo.encuadre)img.style.objectPosition=photo.encuadre;img.alt=photo.texto||'Nora y Chloe';img.decoding='async';img.draggable=false;img.addEventListener('contextmenu',e=>e.preventDefault());img.addEventListener('dragstart',e=>e.preventDefault());await img.decode();if(img.naturalWidth<2||img.naturalHeight<2)throw Error('Foto incompleta');return img;}
 async function changePhotos(step=0){if(busy||!photos.length)return;busy=true;clearTimeout(timer);const next=(first+step)%photos.length;const prepared=await Promise.allSettled(frames.map((_,i)=>prepare(photos[(next+i)%photos.length])));if(prepared.some(r=>r.status==='fulfilled')){if(!reduced.matches&&started){tray.classList.add('album--fading');await wait(1400);}prepared.forEach((r,i)=>{if(r.status==='fulfilled')frames[i].replaceChildren(r.value);});first=next;tray.classList.add('album--fading');void tray.offsetWidth;await new Promise(r=>requestAnimationFrame(r));tray.classList.remove('album--fading');tray.classList.add('album--ready');if(!reduced.matches)await wait(1800);}busy=false;schedule();}
 function start(){if(!visible()){clearTimeout(timer);return;}section.classList.add('album--arrived');if(!started){buildFrames();changePhotos();started=true;}else schedule();}
 window.iniciarRecuerdos=start;document.addEventListener('visibilitychange',start);reduced.addEventListener('change',schedule);if('IntersectionObserver'in window)new IntersectionObserver(start,{threshold:[0,.15,.5]}).observe(section);else window.addEventListener('scroll',start,{passive:true});
})();
