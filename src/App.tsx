import { lazy, Suspense, useMemo } from 'react';
import { IntroScreen, Loader, Arrival } from './components/IntroScreen/IntroScreen';
import { NavigationControls } from './components/NavigationControls/NavigationControls';
import { useJourney } from './hooks/useJourney';
import { weddingData } from './config/weddingData';

const Experience = lazy(() => import('./components/SceneManager/Experience'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Shown when WebGL is unavailable: the invitation still reads, with no broken canvas. */
function Fallback() {
  const { couple, intro, event } = weddingData;
  return (
    <main className="grid min-h-dvh place-items-center bg-[radial-gradient(ellipse_at_50%_30%,#6b3a1c,#120a06_70%)] px-6 text-center text-ivory">
      <div>
        <p className="font-display text-xl italic text-gold">{intro.headline}</p>
        <h1 className="mt-6 font-display text-5xl font-light">{couple.bride.name}</h1>
        <p className="my-2 font-display text-3xl italic text-gold">&amp;</p>
        <h1 className="font-display text-5xl font-light">{couple.groom.name}</h1>
        <p className="mt-6 font-body text-[15px] text-ivory/70">{event.displayDate} · {event.venue}</p>
      </div>
    </main>
  );
}

export default function App() {
  const webgl = useMemo(hasWebGL, []);
  const { start, skip, replay } = useJourney();
  if (!webgl) return <Fallback />;
  return (
    <>
      <Suspense fallback={null}>
        <Experience />
      </Suspense>
      <Arrival onReplay={replay} />
      <IntroScreen onEnter={start} />
      <NavigationControls onSkip={skip} />
      <Loader />
    </>
  );
}
