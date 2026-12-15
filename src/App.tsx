import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  Compass,
  Copy,
  ExternalLink,
  Map,
  Settings as SettingsIcon,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { QuestClient, type Snapshot, type Action, type Settings } from './engine';
import { people, stages, type Role, quiz, trivia, seaTrivia } from './content';
import { AdventureMap } from './AdventureMap';
import { Context, useQuest } from './context';
import { CampScene, Divider, Laurel, Mascot } from './Art';
import { Ambient, Button } from './ui';
import {
  Claiming,
  Characters,
  Movie,
  TriviaGame,
  Trials,
  Fleece,
  Stars,
  Certificate,
  Gallery,
} from './activities';
const configKey = 'olympus-connection';
function readConfig() {
  try {
    return JSON.parse(localStorage.getItem(configKey) || '{}');
  } catch {
    return {};
  }
}
function invitation(client: QuestClient, s: Snapshot) {
  const p = new URLSearchParams({ room: s.id });
  if (client.mode === 'demo') {
    p.set('demo', '1');
    p.set('role', 'chavi');
  } else {
    p.set('invite', s.invite || '');
    const c = readConfig();
    if (c.url) p.set('url', c.url);
    if (c.key) p.set('key', c.key);
  }
  return location.href.split('#')[0] + '#' + p;
}
export default function App() {
  const [client, setClient] = useState<QuestClient | null>(null);
  const [s, setS] = useState<Snapshot | null>(null);
  const [role, setRole] = useState<Role>('chirayu');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [online, setOnline] = useState(navigator.onLine);
  const [connected, setConnected] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const summonsOnly = new URLSearchParams(location.hash.slice(1)).has('summons');
  const [unrolled, setUnrolled] = useState(false);
  const [setup, setSetup] = useState(false);
  const [pendingJoin, setPendingJoin] = useState<{
    mode: 'demo' | 'live';
    role: Role;
    id: string;
    invite?: string;
    cfg: { url: string; key: string };
  } | null>(null);
  const [config, setConfig] = useState(() => ({
    ...readConfig(),
    url: import.meta.env.VITE_SUPABASE_URL || readConfig().url || '',
    key: import.meta.env.VITE_SUPABASE_ANON_KEY || readConfig().key || '',
  }));
  const active = useRef<QuestClient | null>(null);
  async function connect(
    mode: 'demo' | 'live',
    who: Role,
    id: string,
    invite?: string,
    cfg = config,
  ) {
    setBusy(true);
    setError('');
    try {
      active.current?.close();
      if (mode === 'live') {
        if (cfg.key.startsWith('sb_secret_'))
          throw Error('Use the public publishable/anon key, never a secret key.');
        if (cfg.key.startsWith('eyJ')) {
          const payload = JSON.parse(
            atob(cfg.key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')),
          );
          if (payload.role !== 'anon')
            throw Error(
              'Use the public anon key. Service-role credentials must never enter this website.',
            );
        }
        localStorage.setItem(configKey, JSON.stringify(cfg));
      }
      const q = new QuestClient(mode, who, id, cfg.url, cfg.key);
      active.current = q;
      q.onChange = (state) => {
        if (active.current !== q) return;
        setS(state);
        setRole(q.role);
        setConnected(true);
      };
      const state = await q.connect(invite);
      setClient(q);
      setS(state);
      setRole(q.role);
      setAccepted(true);
      if (who === 'chavi') sessionStorage.setItem('olympus-accepted-' + q.id, '1');
      const hash = new URLSearchParams({ room: q.id });
      if (mode === 'demo') {
        hash.set('demo', '1');
        hash.set('role', who);
      } else if (who === 'chavi' && invite) {
        hash.set('invite', invite);
      }
      history.replaceState(null, '', '#' + hash);
      setSetup(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    const p = new URLSearchParams(location.hash.slice(1));
    if (p.get('room')) {
      const cfg = { url: p.get('url') || config.url, key: p.get('key') || config.key };
      const join = {
        mode: (p.has('demo') ? 'demo' : 'live') as 'demo' | 'live',
        role: (p.get('role') === 'chavi' || p.has('invite') ? 'chavi' : 'chirayu') as Role,
        id: p.get('room')!,
        invite: p.get('invite') || undefined,
        cfg,
      };
      if (join.role === 'chavi' && !sessionStorage.getItem('olympus-accepted-' + join.id))
        setPendingJoin(join);
      else connect(join.mode, join.role, join.id, join.invite, join.cfg);
    }
    return () => active.current?.close();
  }, []);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    if (!client)
      return () => {
        window.removeEventListener('online', update);
        window.removeEventListener('offline', update);
      };
    const poll = window.setInterval(() => {
      if (navigator.onLine)
        client
          .refresh()
          .then(() => setConnected(true))
          .catch(() => setConnected(false));
    }, 15000);
    return () => {
      clearInterval(poll);
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, [client]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSetup(false);
    };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, []);
  useEffect(() => {
    if (!status) return;
    const id = setTimeout(() => setStatus(''), 5000);
    return () => clearTimeout(id);
  }, [status]);
  async function act(a: Action) {
    if (!client) return;
    setBusy(true);
    try {
      await client.act(a);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <CampScene night={!!s && s.stage >= 8} />
      <div className="grain" />
      <header className="site-header">
        <a
          className="brand"
          href={location.pathname}
          onClick={(e) => {
            if (client) {
              e.preventDefault();
              setStatus('Your quest is safely here. Use the map to explore.');
            }
          }}
        >
          <Laurel />
          <span>
            CAMP HALF-BLOOD<small>A QUEST FOR TWO</small>
          </span>
        </a>
        <div className="header-right">
          {client && (
            <span className="connection">
              {online && connected ? <Wifi size={13} /> : <WifiOff size={13} />}{' '}
              {client.mode === 'demo'
                ? 'Local demo'
                : online && connected
                  ? 'Quest connected'
                  : 'Reconnecting…'}
            </span>
          )}
          <Ambient />
        </div>
      </header>
      {error && (
        <div className="notice error" role="alert">
          {error}
          <button onClick={() => setError('')} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}
      {status && (
        <div className="toast" role="status">
          {status}
        </div>
      )}
      {!client || !s ? (
        <main className="entrance">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="entrance-copy"
          >
            <div className="eyebrow">
              <span /> AN EVENING WRITTEN IN THE STARS <span />
            </div>
            <h1>
              Some quests
              <br />
              are better <em>together.</em>
            </h1>
            <p>
              One stolen heart. Two unlikely heroes.
              <br />
              An adventure made for Chipku & Chickni.
            </p>
            <div className="hero-mascots">
              <Mascot role="chirayu" size={100} />
              <span>♡</span>
              <Mascot role="chavi" size={100} />
            </div>
          </motion.div>
          <motion.section
            className={`summons ${unrolled ? 'unrolled' : ''}`}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="scroll-edge" />
            <div className="summons-inner">
              <Laurel className="summons-laurel" />
              <p className="eyebrow ink">SEALED BY THE ORACLE OF DELPHI</p>
              <h2>
                An official summons
                <br />
                from Camp Half-Blood
              </h2>
              {!unrolled ? (
                <>
                  <p className="sealed-hint">
                    A rather important prophecy
                    <br />
                    has your name on it.
                  </p>
                  <button
                    className="wax-seal"
                    aria-label="Unroll the invitation"
                    onClick={() => setUnrolled(true)}
                  >
                    ϟ
                  </button>
                  <small>Touch the seal to open</small>
                </>
              ) : (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                >
                  <p className="dear">Dear Chickni,</p>
                  <p>
                    You have been chosen for a special quest alongside your favourite demigod,
                    Chipku.
                  </p>
                  <p>
                    Prepare yourself for an evening of Greek mythology, monsters, questionable
                    decisions, professional ragebaiting and unlimited affection.
                  </p>
                  <p className="oracle-note">
                    Attendance is mandatory.
                    <br />
                    The Oracle has spoken.
                  </p>
                  <Button
                    disabled={busy || (summonsOnly && accepted)}
                    onClick={() => {
                      setAccepted(true);
                      if (pendingJoin)
                        connect(
                          pendingJoin.mode,
                          pendingJoin.role,
                          pendingJoin.id,
                          pendingJoin.invite,
                          pendingJoin.cfg,
                        );
                      else if (!summonsOnly) setSetup(true);
                    }}
                  >
                    {busy
                      ? 'Opening the gates…'
                      : summonsOnly && accepted
                        ? 'Quest accepted ♡'
                        : 'Accept the quest'}{' '}
                    <ArrowRight size={16} />
                  </Button>
                  {summonsOnly && accepted && (
                    <p className="summons-rsvp" role="status">
                      Your place beside Chipku is reserved. Keep an evening free — he will send your
                      private quest portal before the adventure begins. ♡
                    </p>
                  )}
                </motion.div>
              )}
            </div>
            <div className="scroll-edge bottom" />
          </motion.section>
          <div className="entrance-footer">
            <span>EST. AT THE DAWN OF YOUR ADVENTURE</span>
            <span>🐿️ + 🐣 · MILES APART, ALWAYS A TEAM</span>
          </div>
        </main>
      ) : (
        <Context value={{ s, role, client, busy, act, notify: setStatus }}>
          <QuestShell />
        </Context>
      )}
      {setup && accepted && (
        <div className="modal-backdrop">
          <section
            className="modal connection-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="connect-title"
          >
            <button
              className="close"
              onClick={() => setSetup(false)}
              aria-label="Close connection settings"
            >
              <X />
            </button>
            <p className="eyebrow">CHOOSE YOUR ADVENTURE</p>
            <h2 id="connect-title">Meet at the campfire.</h2>
            <p>Try the entire quest here, or create a private room for your two devices.</p>
            <Button disabled={busy} onClick={() => connect('demo', 'chirayu', crypto.randomUUID())}>
              Explore the local demo <Compass size={16} />
            </Button>
            <p className="small muted">
              Demo progress stays in this browser. Open the invitation in another tab to play as
              Chickni. Demo data is not private from other users of this browser.
            </p>
            <Divider />
            <h3>Private multiplayer</h3>
            <p className="small">
              No player accounts needed. Connect your own free Supabase project once. Setup
              instructions are in the repository.
            </p>
            <label>
              Supabase project URL
              <input
                type="url"
                value={config.url}
                onChange={(e) => setConfig({ ...config, url: e.target.value })}
                placeholder="https://your-project.supabase.co"
              />
            </label>
            <label>
              Publishable / anon key
              <input
                value={config.key}
                onChange={(e) => setConfig({ ...config, key: e.target.value })}
                placeholder="sb_publishable_… or anon key"
              />
            </label>
            <Button
              disabled={busy || !config.url || !config.key}
              onClick={() => connect('live', 'chirayu', 'new')}
            >
              {busy ? 'Consulting the Oracle…' : 'Create our private room'}
            </Button>
          </section>
        </div>
      )}
    </>
  );
}
function QuestShell() {
  const { s, role, client, act, notify, busy } = useQuest();
  const [settings, setSettings] = useState(false);
  const [map, setMap] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  const [gallery, setGallery] = useState(false);
  const [copied, setCopied] = useState(false);
  const stage = preview ?? s.stage;
  const current = stages[stage];
  const prevStage = useRef(s.stage);
  useEffect(() => {
    if (prevStage.current !== s.stage) {
      setPreview(null);
      setGallery(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      prevStage.current = s.stage;
    }
  }, [s.stage]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(invitation(client, s));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      notify('Copy the invitation from the host settings panel.');
    }
  }
  const panels: ReactNode[] = [
    <Arrival />,
    <Claiming />,
    <Characters />,
    <Movie movie={0} />,
    <TriviaGame />,
    <Trials />,
    <Fleece />,
    <Movie movie={1} />,
    <Stars />,
    <Certificate />,
  ];
  return (
    <div className="quest-layout">
      <aside className={`quest-map ${map ? 'map-open' : ''}`}>
        <div className="map-heading">
          <Compass size={21} />
          <div>
            <h2>The quest journal</h2>
            <p>THE STOLEN HEART OF OLYMPUS</p>
          </div>
          <button
            className="mobile-only icon-button"
            onClick={() => setMap(false)}
            aria-label="Close quest map"
          >
            <X />
          </button>
        </div>
        <div className="map-route">
          {stages.map((st, i) => {
            const unlocked = i <= s.unlocked;
            return (
              <button
                key={st.name}
                className={`map-stop ${i === stage ? 'active' : ''} ${!unlocked ? 'locked' : ''} ${i < s.stage ? 'completed' : ''}`}
                disabled={!unlocked && role !== 'chirayu'}
                onClick={() => {
                  if (i <= s.unlocked || role === 'chirayu') {
                    setPreview(i);
                    setGallery(false);
                    setMap(false);
                  }
                }}
              >
                <span className="stop-icon">
                  {i < s.stage ? (
                    <Check size={15} />
                  ) : unlocked || role === 'chirayu' ? (
                    st.icon
                  ) : (
                    '·'
                  )}
                </span>
                <span>
                  <small>{st.chapter}</small>
                  <strong>
                    {unlocked || role === 'chirayu' ? st.name : 'An undiscovered chapter'}
                  </strong>
                </span>
              </button>
            );
          })}
        </div>
        <div className="map-bottom">
          <div className="tiny-mascots">
            <Mascot role="chirayu" size={55} />
            <Mascot role="chavi" size={55} />
          </div>
          <p>
            ETERNALLY ASSIGNED
            <br />
            QUEST PARTNERS
          </p>
          {s.stage === 9 && (
            <button className="text-button" onClick={() => setGallery(true)}>
              Open our keepsake gallery →
            </button>
          )}
        </div>
      </aside>
      <main className={`quest-main stage-${stage}`}>
        <div className="quest-toolbar">
          <button className="text-button mobile-only" onClick={() => setMap(true)}>
            <Map size={17} /> Quest map
          </button>
          <div className="playing-as">
            {people[role].emoji} Playing as <strong>{people[role].nick}</strong>
            {s.members.includes(role === 'chirayu' ? 'chavi' : 'chirayu') ? (
              <span className="online-dot" title="Both characters have joined" />
            ) : (
              <small> · waiting for your partner</small>
            )}
          </div>
          <div className="button-row">
            {role === 'chirayu' && (
              <>
                <button className="text-button" onClick={copy}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}{' '}
                  {copied ? 'Copied' : 'Invite Chickni'}
                </button>
                <button
                  className="icon-button"
                  onClick={() => setSettings(true)}
                  aria-label="Host settings"
                >
                  <SettingsIcon size={19} />
                </button>
              </>
            )}
          </div>
        </div>
        {client.mode === 'demo' && (
          <div className="demo-ribbon">
            LOCAL DEMO · Not a long-distance room.{' '}
            <a href={invitation(client, s)} target="_blank" rel="noreferrer">
              Open Chickni’s tab <ExternalLink size={12} />
            </a>
          </div>
        )}
        {preview !== null && preview !== s.stage && (
          <div className="preview-ribbon">
            Viewing {stage < s.stage ? 'an earlier chapter' : 'a host preview'}. The shared quest
            remains at {stages[s.stage].name}.
            <button onClick={() => setPreview(null)}>Return to live quest</button>
          </div>
        )}
        {gallery ? (
          <Gallery />
        ) : (
          <>
            <div className="chapter-heading">
              <p className="eyebrow">
                {current.chapter} <span> / </span> THE QUEST OF THE STOLEN HEART
              </p>
              <h1>{current.name}</h1>
              <p>
                {current.intro.split(' / ').map((line, i) => (
                  <span key={i}>
                    {line}
                    {i < current.intro.split(' / ').length - 1 && <br />}
                  </span>
                ))}
              </p>
              <Divider />
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={stage}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                {panels[stage]}
                {stage === 0 && <AdventureMap onSelect={setPreview} />}
              </motion.div>
            </AnimatePresence>
          </>
        )}
        <footer className="chapter-footer">
          <span>
            🐿️ <span className="heart">♡</span> 🐣<small>ONE PROPHECY. OUR LITTLE UNIVERSE.</small>
          </span>
          {role === 'chirayu' && stage < 9 && !gallery && (
            <Button
              disabled={busy}
              onClick={() => {
                setPreview(null);
                act({ type: 'stage', value: stage + 1 });
              }}
            >
              Continue the quest <ArrowRight size={16} />
            </Button>
          )}
          {role === 'chavi' && stage === s.stage && stage < 9 && (
            <small>Chipku will guide you to the next chapter when you’re both ready.</small>
          )}
          {gallery && (
            <Button secondary onClick={() => setGallery(false)}>
              Back to certificate
            </Button>
          )}
        </footer>
      </main>
      {settings && (
        <HostSettings
          close={() => setSettings(false)}
          preview={(n) => {
            setPreview(n);
            setSettings(false);
          }}
          openGallery={() => {
            setGallery(true);
            setSettings(false);
          }}
        />
      )}
    </div>
  );
}
function Arrival() {
  return (
    <div className="arrival">
      <div className="arrival-landscape">
        <span className="scene-label">LONG ISLAND · SOMEWHERE BETWEEN MYTH & MAGIC</span>
        <div className="arrival-duo">
          <Mascot role="chirayu" size={135} />
          <Mascot role="chavi" size={125} />
        </div>
        <div className="camp-sign">
          CAMP HALF-BLOOD<small>HEROES WELCOME. MONSTERS, PLEASE KNOCK.</small>
        </div>
      </div>
      <section className="story-card">
        <p className="eyebrow">A MESSAGE FROM THE ORACLE</p>
        <h2>Welcome home, demigods.</h2>
        <p>
          Someone has stolen the Heart of Olympus. Without it, the constellations are fading, the
          sea has forgotten its songs, and even Aphrodite has left everyone on read.
        </p>
        <p>
          The Oracle has chosen two heroes: a rather clingy squirrel and a dangerously adorable
          chick. Five divine fragments will restore the heart. The catch? Neither hero can complete
          this quest alone.
        </p>
        <blockquote>
          “Distance is merely a monster with excellent PR.
          <br />
          Go on, then. Prove it wrong.”
        </blockquote>
        <div className="quest-promise">
          <span>ϟ TWO MOVIES</span>
          <span>◈ FIVE TRIALS</span>
          <span>♡ UNLIMITED AFFECTION</span>
        </div>
        <p className="small muted">
          Allow around five hours, including both films and an intermission. Keep your video call
          open. Bring snacks, paper, and a willingness to be ridiculous.
        </p>
      </section>
    </div>
  );
}
function HostSettings({
  close,
  preview,
  openGallery,
}: {
  close: () => void;
  preview: (n: number) => void;
  openGallery: () => void;
}) {
  const { s, client, act, notify, busy } = useQuest();
  const [draft, setDraft] = useState<Settings>(structuredClone(s.settings));
  const [questions, setQuestions] = useState(
    JSON.stringify(
      {
        quiz: s.settings.quiz || quiz,
        trivia: s.settings.trivia || trivia,
        seaTrivia: s.settings.seaTrivia || seaTrivia,
      },
      null,
      2,
    ),
  );
  const [confirm, setConfirm] = useState(false);
  const link = invitation(client, s);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, []);
  async function save() {
    try {
      const q = JSON.parse(questions);
      if (
        !Array.isArray(q.quiz) ||
        !q.quiz.length ||
        !q.quiz.every(
          (x: { question: string; options: { text: string; weights: number[] }[] }) =>
            typeof x.question === 'string' &&
            x.options.length >= 2 &&
            x.options.every(
              (o) =>
                typeof o.text === 'string' &&
                o.weights.length === 11 &&
                o.weights.every((w) => Number.isInteger(w) && w >= 0),
            ),
        )
      )
        throw Error('Each claiming option needs text and 11 numeric weights.');
      for (const round of [q.trivia, q.seaTrivia])
        if (
          !Array.isArray(round) ||
          !round.length ||
          !round.every(
            (x: { question: string; options: string[]; answer: number; explanation: string }) =>
              typeof x.question === 'string' &&
              x.options.length >= 2 &&
              x.options.every((o) => typeof o === 'string') &&
              Number.isInteger(x.answer) &&
              x.answer >= 0 &&
              x.answer < x.options.length &&
              typeof x.explanation === 'string',
          )
        )
          throw Error('Trivia needs a question, options, valid answer index, and explanation.');
      await act({ type: 'settings', value: { ...draft, ...q } });
      notify('The Oracle has saved your edits.');
      close();
    } catch (e) {
      notify((e as Error).message);
    }
  }
  return (
    <div className="modal-backdrop">
      <section
        className="modal settings-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="host-title"
      >
        <button className="close" onClick={close} aria-label="Close host settings">
          <X />
        </button>
        <p className="eyebrow">FOR CHIPKU’S EYES ONLY</p>
        <h2 id="host-title">Behind the prophecy</h2>
        <p className="small">
          Host controls are enforced by the backend in live rooms. Don’t share your host browser
          session.
        </p>
        <label>
          Chickni’s invitation link
          <input readOnly value={link} onFocus={(e) => e.target.select()} />
        </label>
        <div className="button-row">
          <Button
            secondary
            onClick={() => {
              navigator.clipboard
                .writeText(link)
                .then(() => notify('Invitation copied.'))
                .catch(() => notify('Select and copy the link above.'));
            }}
          >
            Copy guest invitation
          </Button>
          <Button secondary onClick={openGallery}>
            Open keepsake gallery
          </Button>
        </div>
        <Divider />
        <h3>Constellation messages</h3>
        <p className="small muted">Chickni receives these only when the finale opens.</p>
        {draft.messages.map((m, i) => (
          <label key={i}>
            Star {i + 1}
            <textarea
              value={m}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  messages: draft.messages.map((v, j) => (i === j ? e.target.value : v)),
                })
              }
            />
          </label>
        ))}
        <h3>Activity durations · seconds</h3>
        <div className="duration-grid">
          {Object.entries(draft.durations).map(([k, v]) => (
            <label key={k}>
              {k}
              {k === 'trivia' ? ' (0 = untimed)' : ''}
              <input
                type="number"
                min="0"
                max="3600"
                value={v}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    durations: {
                      ...draft.durations,
                      [k]: Math.max(0, Math.min(3600, Number(e.target.value))),
                    },
                  })
                }
              />
            </label>
          ))}
        </div>
        <details>
          <summary>Edit claiming & film trivia questions</summary>
          <p className="small">
            Make edits before playing. Quiz weights follow the god order Zeus, Poseidon, Athena,
            Apollo, Aphrodite, Ares, Hermes, Hephaestus, Demeter, Dionysus, Hades. Trivia answer
            indexes start at 0.
          </p>
          <textarea
            className="json-editor"
            aria-label="Question JSON"
            value={questions}
            onChange={(e) => setQuestions(e.target.value)}
          />
        </details>
        <Button onClick={save} disabled={busy}>
          Save the prophecy
        </Button>
        <Divider />
        <h3>Chapter controls</h3>
        <div className="stage-controls">
          {stages.map((st, i) => (
            <div key={st.name}>
              <span>
                {i + 1}. {st.name}
              </span>
              <button className="text-button" onClick={() => preview(i)}>
                Preview
              </button>
              <button
                className="text-button"
                onClick={() => {
                  act({ type: 'stage', value: i });
                  close();
                }}
              >
                Go live
              </button>
            </div>
          ))}
        </div>
        <p className="small muted">
          Preview opens a chapter for you alone. “Go live” advances or replays it for both players.
          Existing answers remain until reset.
        </p>
        <details>
          <summary>Replay an activity</summary>
          <div className="button-row">
            {[
              'claim',
              'character',
              'trivia:',
              'seaTrivia:',
              'scavenger',
              'riddle:',
              'music',
              'drawing',
              'hearts',
              'bingo:',
            ].map((key) => (
              <Button key={key} secondary onClick={() => act({ type: 'replay', key })}>
                Clear {key}
              </Button>
            ))}
          </div>
        </details>
        <Divider />
        {confirm ? (
          <div className="reset-confirm">
            <p>
              This removes both players’ answers, drawings, scores, timers, and photographs from
              this room. It keeps your custom settings and room link.
            </p>
            <Button
              onClick={() => {
                act({ type: 'reset' });
                close();
              }}
            >
              Yes, reset the date
            </Button>
            <Button secondary onClick={() => setConfirm(false)}>
              Keep our memories
            </Button>
          </div>
        ) : (
          <Button secondary onClick={() => setConfirm(true)}>
            Reset date after testing
          </Button>
        )}
        <button className="text-button back" onClick={close}>
          <ChevronLeft size={16} /> Back to our adventure
        </button>
      </section>
    </div>
  );
}
