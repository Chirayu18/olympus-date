import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  DoorOpen,
  Download,
  Eraser,
  ImagePlus,
  LockKeyhole,
  Pencil,
  Undo2,
} from 'lucide-react';
import { other, people, riddles, romanticQuestions, type Role } from './content';
import { useQuest } from './context';
import { Button, PairStatus, Timer } from './ui';
import { useDraft } from './characters';
const trials = [
  {
    id: 'poseidon',
    god: 'Poseidon',
    name: 'The Scavenger Hunt',
    icon: '♆',
    copy: 'No ocean required. Just 30 seconds and a heroic amount of imagination.',
  },
  {
    id: 'athena',
    god: 'Athena',
    name: 'The Temple of Riddles',
    icon: '🦉',
    copy: 'Three locks. Two clever heads. One door that takes itself far too seriously.',
  },
  {
    id: 'apollo',
    god: 'Apollo',
    name: 'The Musical Challenge',
    icon: '☀',
    copy: 'The gods request a concert. Your neighbours have not been consulted.',
  },
  {
    id: 'zeus',
    god: 'Zeus',
    name: 'The Divine Portrait',
    icon: 'ϟ',
    copy: 'Draw your partner as a Greek demigod. Artistic talent is strictly optional.',
  },
  {
    id: 'aphrodite',
    god: 'Aphrodite',
    name: 'The Trial of Hearts',
    icon: '♡',
    copy: 'Some things are easier to say when the universe gives you a little space.',
  },
];
export function Trials() {
  const { s, role, act } = useQuest();
  const [tab, setTab] = useState(Math.min(s.fragments.length, 4));
  const t = trials[tab];
  const both = (k: string) => s.ready.chirayu.includes(k) && s.ready.chavi.includes(k);
  const solved = riddles.every((_, i) =>
    ['chirayu', 'chavi'].some(
      (r) => (s.submissions[r as Role]['riddle:' + i] as { correct?: boolean })?.correct,
    ),
  );
  const done = [both('scavenger'), solved, both('music'), both('drawing'), both('hearts')][tab];
  return (
    <>
      <div className="oracle-prophecy">
        <span>◈</span>
        <p>
          The gods have scattered five fragments of the Heart of Olympus.
          <br />
          Only a quest undertaken together can gather them again.
        </p>
        <div className="fragment-counter">
          {trials.map((t) => (
            <span
              key={t.id}
              className={s.fragments.includes(t.id) ? 'collected' : ''}
              title={t.god}
            >
              {t.icon}
            </span>
          ))}
        </div>
        <small>{s.fragments.length} / 5 divine fragments restored</small>
      </div>
      <div className="trial-tabs" role="tablist" aria-label="The five trials">
        {trials.map((t, i) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === i}
            onClick={() => setTab(i)}
            className={tab === i ? 'active' : ''}
          >
            <span>{s.fragments.includes(t.id) ? '✓' : t.icon}</span>
            <strong>{t.god}</strong>
          </button>
        ))}
      </div>
      <section className="trial-chamber">
        <div className="trial-heading">
          <p className="eyebrow">
            TRIAL {tab + 1} · {t.god.toUpperCase()}
          </p>
          <h2>{t.name}</h2>
          <p>{t.copy}</p>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {[<Scavenger />, <RiddleTemple />, <Musical />, <Drawing />, <Hearts />][tab]}
          </motion.div>
        </AnimatePresence>
        <div className="fragment-award">
          {s.fragments.includes(t.id) ? (
            <p>
              <Check size={18} /> {t.god}’s fragment is safely in your satchel.
            </p>
          ) : done ? (
            role === 'chirayu' ? (
              <Button onClick={() => act({ type: 'fragment', key: t.id })}>
                Claim {t.god}’s fragment ◈
              </Button>
            ) : (
              <p>The trial is complete. Chipku can claim your fragment.</p>
            )
          ) : (
            <p className="small muted">Complete this trial together to earn its divine fragment.</p>
          )}
        </div>
      </section>
    </>
  );
}
async function photoData(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw Error('Choose an image file.');
  if (file.size > 15 * 1024 * 1024) throw Error('Please choose a photo smaller than 15 MB.');
  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width * ratio;
  canvas.height = bitmap.height * ratio;
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.75);
}
type Hunt = { items: string[]; photos: string[] };
function Scavenger() {
  const { s, role, act, busy, notify } = useQuest();
  const [draft, setDraft] = useDraft<Hunt>('hunt', { items: [], photos: [] });
  const prompts = [
    'Something blue',
    'Something that could be a demigod weapon',
    'Something that reminds you of your partner',
  ];
  const own = s.ready[role].includes('scavenger');
  const both = own && s.ready[other(role)].includes('scavenger');
  return (
    <>
      <Timer name="scavenger" duration={s.settings.durations.scavenger} />
      <p className="small muted">
        Find real objects and show each other on the video call. The timer is for fun; you can
        finish at your own pace.
      </p>
      <div className="hunt-prompts">
        {prompts.map((p, i) => (
          <button
            key={p}
            disabled={own}
            className={draft.items.includes(p) ? 'found' : ''}
            onClick={() =>
              setDraft({
                ...draft,
                items: draft.items.includes(p)
                  ? draft.items.filter((v) => v !== p)
                  : [...draft.items, p],
              })
            }
          >
            <span>0{i + 1}</span>
            <strong>{p}</strong>
            {draft.items.includes(p) && <Check size={19} />}
          </button>
        ))}
      </div>
      {!own && (
        <>
          <label className="upload-label">
            <ImagePlus size={19} /> Optional: add up to three keepsake photos
            <input
              type="file"
              accept="image/*"
              disabled={draft.photos.length >= 3}
              onChange={async (e) => {
                if (e.target.files?.[0])
                  try {
                    const photo = await photoData(e.target.files[0]);
                    setDraft({ ...draft, photos: [...draft.photos, photo] });
                  } catch (err) {
                    notify((err as Error).message);
                  }
              }}
            />
          </label>
          <div className="photo-strip">
            {draft.photos.map((p, i) => (
              <div key={i}>
                <img src={p} alt={'Scavenger keepsake ' + (i + 1)} />
                <button
                  aria-label={'Remove photo ' + (i + 1)}
                  onClick={() =>
                    setDraft({ ...draft, photos: draft.photos.filter((_, j) => j !== i) })
                  }
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <Button
            disabled={busy || draft.items.length < 3}
            onClick={() => act({ type: 'submit', key: 'scavenger', value: draft })}
          >
            All three treasures found
          </Button>
        </>
      )}
      <PairStatus item="scavenger" />
      {both && (
        <div className="hunt-reveal">
          <h3>Poseidon approves of these highly questionable treasures.</h3>
          {(['chirayu', 'chavi'] as Role[]).map((r) => (
            <div key={r}>
              <h4>
                {people[r].emoji} {people[r].nick}’s finds
              </h4>
              <div className="photo-strip">
                {((s.submissions[r].scavenger as Hunt)?.photos || []).map((p, i) => (
                  <img key={i} src={p} alt={people[r].nick + ' scavenger keepsake'} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
function RiddleTemple() {
  const { s, role, act, busy } = useQuest();
  const [answers, setAnswers] = useDraft<string[]>('riddles', ['', '', '']);
  const [hints, setHints] = useState([0, 0, 0]);
  const solved = (i: number) =>
    ['chirayu', 'chavi'].some(
      (r) => (s.submissions[r as Role]['riddle:' + i] as { correct?: boolean })?.correct,
    );
  const all = riddles.every((_, i) => solved(i));
  return (
    <>
      <div className={`temple-door ${all ? 'opened' : ''}`}>
        <span className="door-left" />
        <span className="door-right" />
        <DoorOpen size={45} />
        <p>
          {all
            ? 'The temple opens. Athena is quietly impressed.'
            : 'The door waits for three answers.'}
        </p>
      </div>
      {riddles.map((r, i) => (
        <div className="riddle" key={r.question}>
          <p className="eyebrow">
            LOCK {i + 1} {solved(i) ? '· OPEN ✓' : ''}
          </p>
          <h3>{r.question}</h3>
          {!solved(i) && (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const input = answers[i]
                    .trim()
                    .toLowerCase()
                    .replace(/^(chest |the |a )/, '');
                  const correct =
                    i === 1
                      ? /^(a|chest a)$/i.test(answers[i].trim())
                      : i === 2
                        ? /^(1|one|1 drachma|one drachma)$/i.test(input)
                        : input === r.answer;
                  act({
                    type: 'submit',
                    key: 'riddle:' + i,
                    value: { answer: answers[i], correct },
                  });
                }}
              >
                <label className="sr-only" htmlFor={'riddle-' + i}>
                  Answer to lock {i + 1}
                </label>
                <input
                  id={'riddle-' + i}
                  value={answers[i]}
                  maxLength={100}
                  onChange={(e) =>
                    setAnswers(answers.map((v, j) => (i === j ? e.target.value : v)))
                  }
                  placeholder="Whisper your answer…"
                />
                <Button type="submit" disabled={busy || !answers[i].trim()}>
                  Try the lock
                </Button>
              </form>
              {(s.submissions[role]['riddle:' + i] as { correct?: boolean })?.correct === false && (
                <p className="small incorrect-text">
                  The lock gives a patient little click. Try again.
                </p>
              )}
              <button
                className="text-button"
                disabled={hints[i] >= 2}
                onClick={() => setHints(hints.map((v, j) => (i === j ? v + 1 : v)))}
              >
                Ask Athena for a hint ({hints[i]}/2)
              </button>
              {r.hints.slice(0, hints[i]).map((h) => (
                <p className="hint" key={h}>
                  {h}
                </p>
              ))}
            </>
          )}
        </div>
      ))}
    </>
  );
}
function Musical() {
  const { s, role, act, busy } = useQuest();
  const [song, setSong] = useDraft('song', '');
  const own = s.ready[role].includes('music');
  const both = own && s.ready[other(role)].includes('music');
  return (
    <div className="music-trial">
      <div className="music-notes">
        ♫ <span>♪</span> ♬
      </div>
      <h3>Hum a little piece of us.</h3>
      <p>
        Choose a song that feels like your relationship. Take turns humming on the video call while
        the other guesses. Dramatic performances and terrible humming are both valid offerings.
      </p>
      <Timer name="music" duration={s.settings.durations.music} />
      <div className="music-prompts">
        <span>Our reunion soundtrack</span>
        <span>A song that makes me think of you</span>
        <span>The end credits of our love story</span>
      </div>
      {!own && (
        <>
          <label>
            The song you hummed (optional keepsake)
            <input
              value={song}
              maxLength={160}
              onChange={(e) => setSong(e.target.value)}
              placeholder="The song, the artist, or ‘divine mystery’"
            />
          </label>
          <Button
            disabled={busy}
            onClick={() =>
              act({
                type: 'submit',
                key: 'music',
                value: { song: song || 'An unforgettable divine performance' },
              })
            }
          >
            We hummed, we guessed, we survived
          </Button>
        </>
      )}
      <PairStatus item="music" />
      {both && (
        <div className="song-reveal">
          {(['chirayu', 'chavi'] as Role[]).map((r) => (
            <p key={r}>
              {people[r].emoji} {people[r].nick} chose{' '}
              <em>{(s.submissions[r].music as { song: string }).song}</em>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
type Point = { x: number; y: number };
type Stroke = { points: Point[]; color: string; width: number };
export function Drawing() {
  const { s, role, act, busy, notify } = useQuest();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [strokes, setStrokes] = useDraft<Stroke[]>('drawing', []);
  const [color, setColor] = useState('#263c4a');
  const [erase, setErase] = useState(false);
  const [width, setWidth] = useState(4);
  const current = useRef<Stroke | null>(null);
  const [dirty, setDirty] = useState(false);
  const own = s.ready[role].includes('drawing');
  const both = own && s.ready[other(role)].includes('drawing');
  function draw(stroke: Stroke) {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.beginPath();
    stroke.points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    if (stroke.points.length === 1) {
      const p = stroke.points[0];
      ctx.lineTo(p.x + 0.1, p.y + 0.1);
    }
    ctx.stroke();
  }
  function paint() {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#fbf4df';
    ctx.fillRect(0, 0, 1000, 650);
    strokes.forEach(draw);
  }
  useEffect(() => paint(), [strokes, own, both]);
  function point(e: React.PointerEvent<HTMLCanvasElement>): Point {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * 1000) / rect.width,
      y: ((e.clientY - rect.top) * 650) / rect.height,
    };
  }
  function finish() {
    if (current.current) {
      setStrokes([...strokes, current.current]);
      current.current = null;
      setDirty(false);
    }
  }
  function saveDrawing(src: string, name: string) {
    const a = document.createElement('a');
    a.href = src;
    a.download = name + '.png';
    a.click();
  }
  return (
    <>
      <Timer name="drawing" duration={s.settings.durations.drawing} />
      <p className="small muted">
        Your canvas stays private until you both seal it. Two minutes is a suggestion from Zeus, who
        has never tried drawing a squirrel.
      </p>
      {!own ? (
        <>
          <div className="drawing-toolbar">
            <button
              className={`tool ${!erase ? 'active' : ''}`}
              onClick={() => setErase(false)}
              aria-label="Pencil"
            >
              <Pencil size={18} />
            </button>
            <button
              className={`tool ${erase ? 'active' : ''}`}
              onClick={() => setErase(true)}
              aria-label="Eraser"
            >
              <Eraser size={18} />
            </button>
            <label className="color-picker">
              Ink
              <input
                aria-label="Drawing colour"
                type="color"
                value={color}
                onChange={(e) => {
                  setColor(e.target.value);
                  setErase(false);
                }}
              />
            </label>
            <label>
              Width
              <input
                aria-label="Pencil width"
                type="range"
                min="2"
                max="24"
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
              />
            </label>
            <button
              className="tool"
              aria-label="Undo last stroke"
              disabled={!strokes.length}
              onClick={() => setStrokes(strokes.slice(0, -1))}
            >
              <Undo2 size={18} />
            </button>
          </div>
          <canvas
            ref={canvas}
            className="drawing-canvas"
            width="1000"
            height="650"
            aria-label="Private portrait drawing canvas"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              current.current = {
                points: [point(e)],
                color: erase ? '#fbf4df' : color,
                width: erase ? width * 4 : width,
              };
              setDirty(true);
              draw(current.current);
            }}
            onPointerMove={(e) => {
              if (current.current) {
                current.current.points.push(point(e));
                draw(current.current);
              }
            }}
            onPointerUp={finish}
            onPointerCancel={finish}
          />
          <Button
            disabled={busy || dirty || !strokes.length}
            onClick={() => {
              try {
                act({
                  type: 'submit',
                  key: 'drawing',
                  value: canvas.current!.toDataURL('image/png'),
                });
              } catch (e) {
                notify((e as Error).message);
              }
            }}
          >
            Seal my divine masterpiece <LockKeyhole size={15} />
          </Button>
        </>
      ) : !both ? (
        <div className="waiting">
          <LockKeyhole />
          <h3>Your masterpiece is under divine protection.</h3>
          <p>Both drawings will appear when your partner is ready.</p>
        </div>
      ) : (
        <div className="drawing-reveal">
          {(['chirayu', 'chavi'] as Role[]).map((r) => (
            <motion.div
              key={r}
              initial={{ opacity: 0, rotate: -3 }}
              animate={{ opacity: 1, rotate: 0 }}
            >
              <h3>By {people[r].nick}, with questionable talent & unlimited love</h3>
              <img
                src={s.submissions[r].drawing as string}
                alt={people[r].nick + ' drew ' + people[other(r)].nick + ' as a demigod'}
              />
              <Button
                secondary
                onClick={() =>
                  saveDrawing(
                    s.submissions[r].drawing as string,
                    people[r].nick + '-divine-portrait',
                  )
                }
              >
                <Download size={16} /> Save masterpiece
              </Button>
            </motion.div>
          ))}
        </div>
      )}
      <PairStatus item="drawing" />
    </>
  );
}
export function Hearts() {
  const { s, role, act, busy } = useQuest();
  const [answers, setAnswers] = useDraft<(string | null)[]>(
    'hearts',
    romanticQuestions.map(() => ''),
  );
  const own = s.ready[role].includes('hearts');
  const both = own && s.ready[other(role)].includes('hearts');
  if (both)
    return (
      <>
        <div className="section-intro">
          <h3>Two letters. One little universe.</h3>
          <p>Take your time reading. You can stay here as long as you like.</p>
        </div>
        <div className="love-letters">
          {(['chirayu', 'chavi'] as Role[]).map((r, j) => (
            <motion.article
              className="love-letter"
              key={r}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: j * 0.4 }}
            >
              <span className="letter-seal">♡</span>
              <h3>To my {people[other(r)].nick},</h3>
              {romanticQuestions.map((q, i) => (
                <div key={q}>
                  <small>{q}</small>
                  <p>
                    {(s.submissions[r].hearts as (string | null)[])[i] ||
                      'A little thought kept close to the heart. ♡'}
                  </p>
                </div>
              ))}
              <p className="signature">
                Always your {people[r].nick} {people[r].emoji}
              </p>
            </motion.article>
          ))}
        </div>
      </>
    );
  if (own)
    return (
      <div className="waiting">
        <LockKeyhole />
        <h3>Your letter is sealed with a little magic.</h3>
        <p>Both letters open together, when you’re both ready.</p>
        <PairStatus item="hearts" />
      </div>
    );
  return (
    <div className="hearts-form">
      <p className="comfort-note">
        Nothing here is a test. Write a little, write a lot, or skip any question. Skipped thoughts
        stay yours, and the quest continues just the same.
      </p>
      {romanticQuestions.map((q, i) => (
        <div className="heart-question" key={q}>
          <label htmlFor={'heart-' + i}>
            {i + 1}. {q}
          </label>
          <textarea
            id={'heart-' + i}
            maxLength={3000}
            value={answers[i] || ''}
            disabled={answers[i] === null}
            placeholder="A little truth, just for your person…"
            onChange={(e) => setAnswers(answers.map((v, j) => (i === j ? e.target.value : v)))}
          />
          <label className="skip-check">
            <input
              type="checkbox"
              checked={answers[i] === null}
              onChange={(e) =>
                setAnswers(answers.map((v, j) => (i === j ? (e.target.checked ? null : '') : v)))
              }
            />{' '}
            Keep this thought to myself
          </label>
        </div>
      ))}
      <Button
        disabled={busy}
        onClick={() =>
          act({ type: 'submit', key: 'hearts', value: answers.map((v) => v?.trim() || null) })
        }
      >
        Seal my letter ♡
      </Button>
      <PairStatus item="hearts" />
    </div>
  );
}
