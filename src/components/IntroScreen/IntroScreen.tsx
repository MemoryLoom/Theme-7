import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { weddingData } from '../../config/weddingData';
import { useExperience, rig } from '../../hooks/useExperience';

function Ornament() {
  return (
    <svg width="132" height="18" viewBox="0 0 132 18" aria-hidden className="mx-auto text-gold">
      <path d="M0 9h50M82 9h50" stroke="currentColor" strokeWidth="0.8" />
      <path d="M66 1l6 8-6 8-6-8z" fill="none" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="66" cy="9" r="1.6" fill="currentColor" />
      <circle cx="54" cy="9" r="1" fill="currentColor" />
      <circle cx="78" cy="9" r="1" fill="currentColor" />
    </svg>
  );
}

export function Loader() {
  const phase = useExperience((s) => s.phase);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (phase !== 'loading' && ref.current) gsap.to(ref.current, { autoAlpha: 0, duration: 1.4, ease: 'sine.inOut' });
  }, [phase]);
  return (
    <div ref={ref} className="fixed inset-0 z-50 grid place-items-center bg-night">
      <div className="text-center">
        <div className="mx-auto mb-5 h-10 w-[2px] origin-bottom animate-flame rounded-full bg-gradient-to-t from-gold to-[#fff4d6]" />
        <p className="font-display text-xl italic text-ivory/80">Lighting the lamps…</p>
      </div>
    </div>
  );
}

export function IntroScreen({ onEnter }: { onEnter: () => void }) {
  const phase = useExperience((s) => s.phase);
  const root = useRef<HTMLDivElement>(null);
  const { couple, intro, event } = weddingData;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (phase === 'intro') {
      gsap.set(el, { autoAlpha: 1 });
      gsap.fromTo(
        el.querySelectorAll('[data-rise]'),
        { y: 22, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 1.6, stagger: 0.18, ease: 'power3.out', delay: 0.6 },
      );
    } else if (phase !== 'loading') {
      gsap.to(el, { autoAlpha: 0, duration: 0.9, ease: 'sine.in' });
    }
  }, [phase]);

  return (
    <div ref={root} className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-end opacity-0">
      <div className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-night/85 via-night/40 to-transparent" />
      <div className="relative mx-auto w-full max-w-4xl px-6 pb-[max(6vh,env(safe-area-inset-bottom))] text-center">
        <div data-rise><Ornament /></div>
        <h1 data-rise className="mt-5 font-display text-[clamp(34px,4.2vw,54px)] font-light leading-[1.04] text-ivory [text-wrap:balance]">
          {intro.headline}
        </h1>
        <p data-rise className="mt-4 font-body text-[15px] font-light text-ivory/75">
          <span className="whitespace-nowrap">{couple.bride.name} <span className="text-gold">&amp;</span> {couple.groom.name}</span><span className="hidden sm:inline"> · </span><span className="block whitespace-nowrap sm:inline">{event.displayDate}</span>
        </p>
        <button
          data-rise
          onClick={onEnter}
          className="pointer-events-auto mt-8 min-h-[48px] rounded-full border border-gold/70 bg-night/30 px-8 py-3 font-body text-[15px] text-ivory backdrop-blur-[2px] transition hover:border-gold hover:bg-gold/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
        >
          {intro.cta}
        </button>
      </div>
    </div>
  );
}

/** Warm fade driven by rig.fade, then the arrival card. */
export function Arrival({ onReplay }: { onReplay: () => void }) {
  const phase = useExperience((s) => s.phase);
  const fade = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const { couple, event } = weddingData;
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (fade.current) fade.current.style.opacity = String(rig.fade * 0.92);
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    if (phase === 'arrived') {
      gsap.set(el, { autoAlpha: 1 });
      gsap.fromTo(el.querySelectorAll('[data-rise]'), { y: 26, autoAlpha: 0, filter: 'blur(6px)' }, { y: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 1.8, stagger: 0.22, ease: 'power3.out' });
    } else gsap.set(el, { autoAlpha: 0 });
  }, [phase]);
  return (
    <>
      <div ref={fade} className="pointer-events-none fixed inset-0 z-10 bg-[radial-gradient(ellipse_at_50%_55%,#fff1d8_0%,#f0cf9a_45%,#b9773e_100%)] opacity-0" />
      <div ref={card} className="pointer-events-none fixed inset-0 z-30 grid place-items-center px-6 opacity-0">
        <div className="text-center text-[#3a1d0e]">
          <div data-rise className="text-[#9a6a1f]"><Ornament /></div>
          <h2 data-rise className="mt-6 font-display text-[clamp(40px,7vw,78px)] font-light leading-[1.02]">{couple.bride.name}</h2>
          <p data-rise className="my-2 font-display text-[clamp(28px,4vw,40px)] italic text-[#9a6a1f]">&amp;</p>
          <h2 data-rise className="font-display text-[clamp(40px,7vw,78px)] font-light leading-[1.02]">{couple.groom.name}</h2>
          <p data-rise className="mt-6 font-display text-2xl italic">{couple.tagline}</p>
          <p data-rise className="mt-3 font-body text-[15px] text-[#3a1d0e]/70">{event.displayDate} · {event.venue}</p>
          <button
            data-rise
            onClick={onReplay}
            className="pointer-events-auto mt-9 min-h-[48px] rounded-full border border-[#9a6a1f]/60 px-7 py-3 font-body text-[15px] transition hover:bg-[#9a6a1f]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9a6a1f]"
          >
            Replay the entrance
          </button>
          <p data-rise className="mt-6 font-body text-[13px] text-[#3a1d0e]/55">Prototype · entrance scene. The courtyard and wedding stage come next.</p>
        </div>
      </div>
    </>
  );
}
