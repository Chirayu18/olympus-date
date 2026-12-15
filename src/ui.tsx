import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Volume2, VolumeX, Download, LoaderCircle } from 'lucide-react';
import { toPng } from 'html-to-image';

import { clockMs } from './engine';
import { useQuest } from './context';
import { people, type Role } from './content';
export function Button({
  children,
  onClick,
  disabled = false,
  secondary = false,
  ...rest
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  secondary?: boolean;
  type?: 'submit' | 'button';
  className?: string;
  title?: string;
}) {
  return (
    <button
      {...rest}
      type={rest.type || 'button'}
      onClick={onClick}
      disabled={disabled}
      className={`button ${secondary ? 'secondary' : ''} ${rest.className || ''}`}
    >
      {children}
    </button>
  );
}
export function PairStatus({ item }: { item: string }) {
  const { s } = useQuest();
  return (
    <div className="pair-status">
      {(['chirayu', 'chavi'] as Role[]).map((r) => (
        <span key={r} className={s.ready[r].includes(item) ? 'ready' : ''}>
          {people[r].emoji} {people[r].nick} ·{' '}
          {s.ready[r].includes(item) ? 'sealed ✓' : 'still adventuring'}
        </span>
      ))}
    </div>
  );
}
export function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, []);
  return now;
}
export function Timer({ name, duration }: { name: string; duration?: number }) {
  const { s, role, act } = useQuest();
  const now = useNow() + (s.clockOffset || 0);
  const c = s.clocks[name];
  const countdown =
    c?.running && c.started && c.started > now ? Math.ceil((c.started - now) / 1000) : null;
  const ms = clockMs(c, now);
  const seconds = Math.floor(ms / 1000);
  const remaining = duration !== undefined ? Math.max(0, duration - seconds) : seconds;
  return (
    <div className="timer-bar">
      <div
        className={`timer ${duration !== undefined && remaining === 0 ? 'time-up' : ''}`}
        role="timer"
      >
        {countdown
          ? `Ready in ${countdown}…`
          : `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`}
      </div>
      {role === 'chirayu' && (
        <div className="button-row">
          <Button
            secondary
            onClick={() =>
              act({
                type: 'clock',
                key: name,
                value: c?.running ? 'pause' : ms ? 'resume' : 'start',
              })
            }
          >
            {c?.running ? 'Pause' : ms ? 'Resume' : 'Start together'}
          </Button>
          <Button secondary onClick={() => act({ type: 'clock', key: name, value: 'reset' })}>
            Reset timer
          </Button>
        </div>
      )}
      {role === 'chavi' && !c && <small>Chipku will start the shared countdown.</small>}
    </div>
  );
}
export function DownloadButtons({
  target,
  name,
  highResolution = false,
}: {
  target: React.RefObject<HTMLDivElement | null>;
  name: string;
  highResolution?: boolean;
}) {
  const { notify } = useQuest();
  const [working, setWorking] = useState(false);
  async function save(pdf: boolean) {
    if (!target.current) return;
    setWorking(true);
    let exportClone: HTMLDivElement | null = null;
    let exportFrame: HTMLDivElement | null = null;
    try {
      await document.fonts.ready;
      if (highResolution) {
        exportClone = target.current.cloneNode(true) as HTMLDivElement;
        Object.assign(exportClone.style, { width: '1000px', minWidth: '1000px', maxWidth: 'none' });
        exportFrame = document.createElement('div');
        Object.assign(exportFrame.style, {
          position: 'fixed',
          left: '-20000px',
          top: '0',
          width: '1000px',
          pointerEvents: 'none',
        });
        exportFrame.appendChild(exportClone);
        document.body.appendChild(exportFrame);
      }
      const capture = exportClone || target.current;
      const width = capture.offsetWidth;
      const height = capture.offsetHeight;
      const data = await toPng(capture, {
        pixelRatio: highResolution ? 3300 / width : 3,
        backgroundColor: '#eee1bd',
        cacheBust: true,
      });
      if (pdf) {
        const { jsPDF } = await import('jspdf');
        const doc = new jsPDF({
          orientation: width >= height ? 'landscape' : 'portrait',
          compress: true,
          unit: 'px',
          format: [width, height],
          hotfixes: ['px_scaling'],
        });
        doc.addImage(data, 'PNG', 0, 0, width, height, undefined, 'FAST');
        doc.save(name + '.pdf');
      } else {
        const a = document.createElement('a');
        a.href = data;
        a.download = name + '.png';
        a.click();
      }
    } catch (e) {
      notify('Export could not finish. ' + (e as Error).message);
    } finally {
      exportFrame?.remove();
      setWorking(false);
    }
  }
  return (
    <div className="button-row export-actions">
      <Button secondary disabled={working} onClick={() => save(false)}>
        {working ? <LoaderCircle className="spin" size={16} /> : <Download size={16} />} Download
        PNG
      </Button>
      <Button secondary disabled={working} onClick={() => save(true)}>
        Print-ready PDF
      </Button>
    </div>
  );
}
export function Ambient() {
  const [volume, setVolume] = useState(0.2);
  const [on, setOn] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const gain = useRef<GainNode | null>(null);
  function toggle() {
    if (on) {
      ctx.current?.suspend();
      setOn(false);
      return;
    }
    if (!ctx.current) {
      const a = new AudioContext();
      ctx.current = a;
      const g = a.createGain();
      g.gain.value = volume * 0.14;
      g.connect(a.destination);
      gain.current = g;
      [130.81, 196, 261.63, 329.63].forEach((freq, i) => {
        const osc = a.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const v = a.createGain();
        v.gain.value = 0.12 / (i + 1);
        osc.connect(v);
        v.connect(g);
        const lfo = a.createOscillator();
        lfo.frequency.value = 0.04 + i * 0.01;
        const depth = a.createGain();
        depth.gain.value = 0.04;
        lfo.connect(depth);
        depth.connect(v.gain);
        lfo.start();
        osc.start();
      });
    }
    ctx.current.resume();
    setOn(true);
  }
  useEffect(() => {
    if (!on) return;
    const chime = (e: MouseEvent) => {
      if (!(e.target as Element).closest('button') || !ctx.current || !gain.current) return;
      const a = ctx.current;
      const o = a.createOscillator();
      const g = a.createGain();
      o.frequency.value = 523.25;
      o.type = 'sine';
      g.gain.setValueAtTime(0.06, a.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.25);
      o.connect(g);
      g.connect(gain.current);
      o.start();
      o.stop(a.currentTime + 0.25);
    };
    document.addEventListener('click', chime);
    return () => document.removeEventListener('click', chime);
  }, [on]);
  useEffect(
    () => () => {
      ctx.current?.close();
    },
    [],
  );
  return (
    <div className="ambient">
      <button
        className="icon-button"
        onClick={toggle}
        aria-label={on ? 'Mute ambient music' : 'Play ambient music'}
        title="Original, softly generated ambient tones"
      >
        {on ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>
      <label className="sr-only" htmlFor="volume">
        Ambient volume
      </label>
      <input
        id="volume"
        aria-label="Ambient volume"
        type="range"
        min="0"
        max="1"
        step=".01"
        value={volume}
        onChange={(e) => {
          const v = Number(e.target.value);
          setVolume(v);
          if (gain.current) gain.current.gain.value = v * 0.14;
        }}
      />
    </div>
  );
}
