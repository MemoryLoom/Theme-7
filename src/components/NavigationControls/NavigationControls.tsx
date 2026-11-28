import { useEffect, useState } from 'react';
import { Maximize, Minimize, RotateCcw, FastForward, Hand } from 'lucide-react';
import { useExperience } from '../../hooks/useExperience';

const btn =
  'pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-ivory/25 bg-night/35 text-ivory/90 backdrop-blur-sm transition hover:border-gold hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold';

export function NavigationControls({ onSkip }: { onSkip: () => void }) {
  const phase = useExperience((s) => s.phase);
  const [fs, setFs] = useState(false);
  const [hint, setHint] = useState(true);
  useEffect(() => {
    const on = () => setFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);
  useEffect(() => {
    if (phase !== 'journey') return;
    const t = setTimeout(() => setHint(false), 7000);
    return () => clearTimeout(t);
  }, [phase]);
  const toggleFs = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      /* fullscreen refused (iOS Safari / sandboxed frame) */
    }
  };
  if (phase === 'loading') return null;
  return (
    <>
      <div className="pointer-events-none fixed right-4 top-4 z-40 flex gap-2 pt-[env(safe-area-inset-top)]">
        {phase === 'journey' && (
          <button className={`${btn} w-auto px-4 font-body text-sm`} onClick={onSkip} aria-label="Speed up the entrance">
            <span className="flex items-center gap-2"><FastForward size={16} /> Skip</span>
          </button>
        )}
        <button className={btn} onClick={() => window.dispatchEvent(new Event('camera:reset'))} aria-label="Reset view">
          <RotateCcw size={18} />
        </button>
        <button className={btn} onClick={toggleFs} aria-label={fs ? 'Exit fullscreen' : 'Fullscreen'}>
          {fs ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
      </div>
      {phase !== 'arrived' && (
        <div className={`pointer-events-none fixed bottom-4 left-4 z-40 flex items-center gap-2 font-body text-[13px] text-ivory/70 transition-opacity duration-1000 ${hint ? 'opacity-100' : 'opacity-0'}`}>
          <Hand size={15} /> Drag to look around
        </div>
      )}
    </>
  );
}
