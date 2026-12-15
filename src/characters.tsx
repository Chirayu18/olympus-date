import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, LockKeyhole, Sparkles } from 'lucide-react';
import {
  abilityOptions,
  claim,
  gods,
  flawOptions,
  other,
  people,
  quiz,
  titleOptions,
  weaponOptions,
  type God,
  type QuizQuestion,
  type Role,
} from './content';
import { useQuest } from './context';
import { Divider, Laurel, Mascot } from './Art';
import { Button, DownloadButtons, PairStatus } from './ui';
export function useDraft<T>(name: string, fallback: T) {
  const { s, role } = useQuest();
  const key = `olympus-draft-${s.id}-${role}-${name}-${s.createdAt}`;
  const [value, set] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback;
    } catch {
      return fallback;
    }
  });
  const save = (next: T) => {
    set(next);
    localStorage.setItem(key, JSON.stringify(next));
  };
  return [value, save] as const;
}
export type Character = {
  name: string;
  weapon: string;
  ability: string;
  flaw: string;
  companion: string;
  nickname: string;
  title: string;
  giftNickname: string;
  giftAbility: string;
  giftTitle: string;
};
export function godFor(
  subs: Record<string, unknown>,
  questions: QuizQuestion[] = quiz,
): God | undefined {
  return subs.claim
    ? Array.isArray(subs.claim)
      ? claim(subs.claim as number[], questions)
      : gods.find((g) => g.name === (subs.claim as { parent: string }).parent)
    : undefined;
}
export function IdentityCard({ who, download = true }: { who: Role; download?: boolean }) {
  const { s } = useQuest();
  const ref = useRef<HTMLDivElement>(null);
  const god = godFor(s.submissions[who], (s.settings.quiz || quiz) as QuizQuestion[]);
  const c = s.submissions[who].character as Character | undefined;
  const gift = s.submissions[other(who)].character as Character | undefined;
  return (
    <div className="identity-wrap">
      <div
        ref={ref}
        className="identity-card"
        style={{ '--god-color': god?.color || '#d4b776' } as React.CSSProperties}
      >
        <div className="card-corners" />
        <div className="identity-top">
          <span>CAMP HALF-BLOOD</span>
          <span>{god ? `CABIN ${god.cabin}` : 'UNCLAIMED'}</span>
        </div>
        <div className="god-symbol">{god?.symbol || '✧'}</div>
        <Mascot role={who} size={150} />
        <p className="eyebrow ink">
          {god ? `CHILD OF ${god.name.toUpperCase()}` : 'A LEGEND IN THE MAKING'}
        </p>
        <h3>{c?.name || people[who].nick}</h3>
        {c?.nickname && c.nickname !== c.name && (
          <small className="card-nickname">a.k.a. {c.nickname}</small>
        )}
        <p className="card-title">
          {gift?.giftTitle || c?.title || 'Eternally Assigned Quest Partner'}
        </p>
        <Divider />
        {god && <p className="card-description">{god.description}</p>}
        <dl>
          <dt>Weapon</dt>
          <dd>{c?.weapon || 'Unlimited affection'}</dd>
          <dt>Special ability</dt>
          <dd>{c?.ability || god?.powers || 'Emergency cuddle summoning'}</dd>
          <dt>Fatal flaw</dt>
          <dd>{c?.flaw || god?.flaw || 'Excessive cuteness'}</dd>
          <dt>Companion</dt>
          <dd>{c?.companion || 'A very loyal quest partner'}</dd>
        </dl>
        {gift && (
          <p className="gift-note">
            Bestowed by {people[other(who)].nick}:<br />
            <strong>{gift.giftNickname}</strong> · {gift.giftAbility}
          </p>
        )}
        <div className="identity-seal">
          <Laurel /> IMMORTAL RECORD No. {who === 'chirayu' ? '001' : '002'}
        </div>
      </div>
      {download && <DownloadButtons target={ref} name={people[who].nick + '-demigod-card'} />}
    </div>
  );
}
export function Claiming() {
  const { s, role, act, busy } = useQuest();
  const questions = (s.settings.quiz || quiz) as QuizQuestion[];
  const [answers, setAnswers] = useDraft<number[]>('claim', []);
  const [index, setIndex] = useState(
    Math.min(answers.filter((v) => v !== undefined).length, questions.length - 1),
  );
  const own = s.ready[role].includes('claim');
  const both = own && s.ready[other(role)].includes('claim');
  const [revealed, setRevealed] = useState(false);
  if (both)
    return (
      <div className="claim-reveal">
        {!revealed ? (
          <div className="ceremony-altar">
            <div className="altar-orb">✧</div>
            <p className="eyebrow">THE FIRE HAS CHANGED COLOUR</p>
            <h2>Olympus knows your names.</h2>
            <p>Two divine sparks. One rather wonderful partnership.</p>
            <Button onClick={() => setRevealed(true)}>
              <Sparkles size={17} /> Let the gods claim us
            </Button>
          </div>
        ) : (
          <>
            <motion.h2 initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
              All hail the children of Olympus.
            </motion.h2>
            <div className="two-cards">
              {(['chirayu', 'chavi'] as Role[]).map((r, i) => {
                const god = godFor(s.submissions[r], questions)!;
                return (
                  <motion.section
                    key={r}
                    initial={{ opacity: 0, y: 35 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.35 }}
                  >
                    <IdentityCard who={r} />
                    <div className="god-details">
                      <h3>
                        {god.name} has claimed {people[r].nick}.
                      </h3>
                      <p>
                        <strong>Powers:</strong> {god.powers}
                      </p>
                      <p>
                        <strong>Strengths:</strong> {god.strengths}
                      </p>
                      <p>
                        <strong>Fatal flaw:</strong> {god.flaw}
                      </p>
                    </div>
                  </motion.section>
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  if (own)
    return (
      <div className="waiting">
        <LockKeyhole />
        <h2>Your divine spark is sealed.</h2>
        <p>When your partner finishes, both claiming cards become available together.</p>
        <PairStatus item="claim" />
      </div>
    );
  const q = questions[index];
  return (
    <section className="quiz-panel">
      <div className="quiz-top">
        <span>THE CAMPFIRE KNOWS</span>
        <span>
          {String(index + 1).padStart(2, '0')} / {questions.length}
        </span>
      </div>
      <div className="progress-track">
        <span style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
      </div>
      <div className="question-mark">✧</div>
      <h2>{q.question}</h2>
      <div className="quiz-options">
        {q.options.map((o, i) => (
          <button
            key={i}
            className={`quiz-option ${answers[index] === i ? 'selected' : ''}`}
            onClick={() => {
              const a = [...answers];
              a[index] = i;
              setAnswers(a);
            }}
          >
            <span>{String.fromCharCode(65 + i)}</span>
            {o.text}
          </button>
        ))}
      </div>
      <div className="quiz-nav">
        <Button secondary disabled={index === 0} onClick={() => setIndex(index - 1)}>
          <ArrowLeft size={16} /> Previous
        </Button>
        {index === questions.length - 1 ? (
          <Button
            disabled={busy || answers.filter((v) => v !== undefined).length !== questions.length}
            onClick={() => act({ type: 'submit', key: 'claim', value: answers })}
          >
            Discover my divine spark <Sparkles size={15} />
          </Button>
        ) : (
          <Button disabled={answers[index] === undefined} onClick={() => setIndex(index + 1)}>
            Next <ArrowRight size={16} />
          </Button>
        )}
      </div>
      <p className="small muted">
        No right answers. Just the suspiciously specific person you already are.
      </p>
    </section>
  );
}
function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (s: string) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
export function Characters() {
  const { s, role, act, busy } = useQuest();
  const [draft, setDraft] = useDraft<Character>('character', {
    name: people[role].nick,
    weapon: weaponOptions[0],
    ability: abilityOptions[0],
    flaw: flawOptions[0],
    companion: role === 'chirayu' ? 'A tiny, fearless chick' : 'A slightly clingy squirrel',
    nickname: people[role].nick,
    title: role === 'chirayu' ? titleOptions[0] : titleOptions[1],
    giftNickname: role === 'chirayu' ? 'Supreme Chickni' : 'Professional Chipku',
    giftAbility: abilityOptions[3],
    giftTitle: role === 'chirayu' ? titleOptions[1] : titleOptions[0],
  });
  const own = s.ready[role].includes('character');
  const both = own && s.ready[other(role)].includes('character');
  const set = (key: keyof Character, value: string) => setDraft({ ...draft, [key]: value });
  if (both)
    return (
      <>
        <div className="section-intro">
          <h2>The legends are official.</h2>
          <p>Your own choices, plus a little magic bestowed by your favourite person.</p>
        </div>
        <div className="two-cards">
          <IdentityCard who="chirayu" />
          <IdentityCard who="chavi" />
        </div>
      </>
    );
  if (own)
    return (
      <div className="waiting">
        <Mascot role={role} />
        <h2>Your legend is ready.</h2>
        <p>Both collectible cards will appear when your partner seals theirs.</p>
        <PairStatus item="character" />
      </div>
    );
  return (
    <section className="story-card character-forge">
      <div>
        <p className="eyebrow">AT THE CELESTIAL FORGE</p>
        <h2>Make a little mythology.</h2>
      </div>
      <div className="forge-grid">
        <div>
          <h3>Your demigod identity</h3>
          <label>
            Demigod name
            <input
              maxLength={70}
              value={draft.name}
              onChange={(e) => set('name', e.target.value)}
            />
          </label>
          <label>
            Nickname
            <input
              maxLength={60}
              value={draft.nickname}
              onChange={(e) => set('nickname', e.target.value)}
            />
          </label>
          <Select
            label="Demigod title"
            value={draft.title}
            options={titleOptions}
            onChange={(v) => set('title', v)}
          />
          <Select
            label="Magical weapon"
            value={draft.weapon}
            options={weaponOptions}
            onChange={(v) => set('weapon', v)}
          />
          <Select
            label="Special ability"
            value={draft.ability}
            options={abilityOptions}
            onChange={(v) => set('ability', v)}
          />
          <Select
            label="Fatal flaw"
            value={draft.flaw}
            options={flawOptions}
            onChange={(v) => set('flaw', v)}
          />
          <label>
            Companion animal
            <input
              maxLength={100}
              value={draft.companion}
              onChange={(e) => set('companion', e.target.value)}
            />
          </label>
        </div>
        <div className="gift-forge">
          <Mascot role={other(role)} size={130} />
          <h3>A blessing for {people[other(role)].nick}</h3>
          <p>
            Assign your partner a title, a secret nickname, and one truly unnecessary superpower.
          </p>
          <label>
            Their new nickname
            <input
              maxLength={70}
              value={draft.giftNickname}
              onChange={(e) => set('giftNickname', e.target.value)}
            />
          </label>
          <Select
            label="Their bestowed title"
            value={draft.giftTitle}
            options={titleOptions}
            onChange={(v) => set('giftTitle', v)}
          />
          <Select
            label="Their bonus ability"
            value={draft.giftAbility}
            options={abilityOptions}
            onChange={(v) => set('giftAbility', v)}
          />
          <p className="small muted">Your blessings stay a surprise until both cards are sealed.</p>
        </div>
      </div>
      <Button
        disabled={busy || !draft.name.trim()}
        onClick={() => act({ type: 'submit', key: 'character', value: draft })}
      >
        Seal my demigod identity
      </Button>
    </section>
  );
}
