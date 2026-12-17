import {gsap} from 'gsap';
import {ScrollToPlugin} from 'gsap/ScrollToPlugin';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
const video = document.querySelector('video')!;
const media = gsap.matchMedia();
media.add('(prefers-reduced-motion:no-preference) and (min-height:560px)', () => {
  let progress = 0;
  function seek() {
    if (!video.duration || video.seeking) return;
    const target = Math.min(video.duration - 0.04, progress * video.duration);
    if (Math.abs(target - video.currentTime) > 0.035) video.currentTime = target;
  }
  video.addEventListener('seeked', seek);
  video.addEventListener('loadedmetadata', seek);
  function updateFilm(time: number) {
    if (!video.hasAttribute('src') && time > 0 && time < 1) {
      video.preload = 'auto';
      video.src = matchMedia('(max-width:760px)').matches ? '/media/mobile.mp4' : '/media/rail.mp4';
      video.load();
    }
    progress = Math.max(0, Math.min(1, (time - 0.3) / 0.7));
    seek();
  }
  const track = gsap.timeline({
    defaults: {ease: 'none'},
    scrollTrigger: {trigger: '.opening', start: 'top top', end: 'bottom bottom', scrub: true},
  });
  track
    .to('.intro,.rail', {autoAlpha: 0, y: -45, duration: 0.18}, 0)
    .to('.hero .glass', {scale: 3.5, duration: 0.35}, 0)
    .to('.hero .left', {xPercent: -52, duration: 0.35}, 0)
    .to('.hero .right', {xPercent: 52, duration: 0.35}, 0)
    .to('.hero .slash', {yPercent: -88, duration: 0.35}, 0)
    .to('.hero .glass', {opacity: 0, duration: 0.14}, 0.19)
    .to('.film', {opacity: 1, duration: 0.2}, 0.1)
    .to({}, {duration: 0.7}, 0.3);
  track.eventCallback('onUpdate', () => updateFilm(track.time()));
  document.querySelectorAll('.beats span').forEach((el, i) => {
    track.to(el, {opacity: 1, duration: 0.05}, 0.33 + i * 0.22).to(el, {opacity: 0, duration: 0.05}, 0.49 + i * 0.22);
  });

  const work = document.querySelector<HTMLElement>('#our-work')!;
  const links = document.querySelectorAll<HTMLAnchorElement>('.opening a[href="#our-work"]');
  let journey: gsap.core.Timeline | undefined;
  function stop() {
    journey?.kill();
  }
  function explore(event: MouseEvent) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    stop();
    if (location.hash !== '#our-work') history.pushState(null, '', '#our-work');

    // Advance the same scroll position as a manual gesture, then ease out of the sticky stage.
    const trigger = track.scrollTrigger!;
    const interrupt = new AbortController();
    for (const type of ['wheel', 'pointerdown', 'keydown', 'popstate']) {
      window.addEventListener(type, stop, {passive: true, signal: interrupt.signal});
    }
    const scroll = {autoKill: true, onAutoKill: stop};
    journey = gsap.timeline({
      onInterrupt: () => interrupt.abort(),
      onComplete: () => {
        interrupt.abort();
        work.focus({preventScroll: true});
      },
    });
    journey
      .to(window, {scrollTo: {...scroll, y: trigger.end}, duration: 5 * (1 - trigger.progress), ease: 'none'})
      .to(window, {
        scrollTo: {...scroll, y: work, offsetY: document.querySelector('header')!.offsetHeight},
        duration: 0.85,
        ease: 'power2.out',
      });
  }
  links.forEach(link => link.addEventListener('click', explore));

  gsap.from('.closing img', {
    xPercent: i => (i - 1) * 35,
    yPercent: i => (i === 1 ? -35 : 10),
    rotation: i => (i - 1) * 16,
    scrollTrigger: {trigger: '.closing', start: 'top bottom', end: 'center 65%', scrub: true},
  });

  return () => {
    stop();
    links.forEach(link => link.removeEventListener('click', explore));
    video.removeEventListener('loadedmetadata', seek);
    video.removeEventListener('seeked', seek);
    video.removeAttribute('src');
    video.load();
  };
});
