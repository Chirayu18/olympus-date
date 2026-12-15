import { useEffect, useState } from 'react';
import { Check, LockKeyhole } from 'lucide-react';
import {
  bingoEvents,
  bingoLines,
  other,
  people,
  seaTrivia,
  seededCard,
  trivia,
  type Role,
  type Trivia,
} from './content';
import { useQuest } from './context';
import { Mascot } from './Art';
import { Button, PairStatus, Timer, useNow } from './ui';
import { clockMs } from './engine';
/** One shared "3… 2… 1… press play" countdown. No running clock to manage during the film. */
function PlayCountdown({ name }: { name: string }) {
  const { s, role, act, busy } = useQuest();
  const now = useNow() + (s.clockOffset || 0);
  const c = s.clocks[name];
  const startAt = c?.running && c.started ? c.started : null;
  const left = startAt ? Math.ceil((startAt - now) / 1000) : null;
  const message =
    left === null
      ? null
      : left > 0
        ? `Play in ${left}…`
        : now - startAt! < 15000
          ? 'Press play! ▶'
          : 'Enjoy the film ♡';
  return (
    <div className="timer-bar">
      {message ? (
        <div className="timer" role="status" aria-live="polite">
          {message}
        </div>
      ) : (
        <small>
          {role === 'chirayu'
            ? 'Get the film ready on both screens, then start the countdown.'
            : 'Chipku will start a shared countdown. Press play when it says so.'}
        </small>
      )}
      {role === 'chirayu' && (
        <div className="button-row">
          <Button
            secondary
            disabled={busy || (left !== null && left > 0)}
            onClick={() => act({ type: 'clock', key: name, value: 'start' })}
          >
            {startAt ? 'Count down again' : 'Start the countdown'}
          </Button>
        </div>
      )}
    </div>
  );
}
export function Scoreboard() {
  const { s } = useQuest();
  function score(r: Role) {
    let points = 0;
    for (const [key, val] of Object.entries(s.submissions[r])) {
      if (key.startsWith('trivia:') || key.startsWith('seaTrivia:')) {
        const questions = (
          key.startsWith('sea') ? s.settings.seaTrivia || seaTrivia : s.settings.trivia || trivia
        ) as Trivia[];
        if (val === questions[Number(key.split(':')[1])]?.answer) points += 10;
      }
      if (key.startsWith('bingo:')) points += bingoLines(val as number[]) * 20;
    }
    return points;
  }
  return (
    <div className="scoreboard">
      {(['chirayu', 'chavi'] as Role[]).map((r) => (
        <div key={r}>
          <Mascot role={r} size={55} />
          <span>
            {people[r].nick}
            <small>{score(r)} glory points</small>
          </span>
        </div>
      ))}
    </div>
  );
}
export function Movie({ movie }: { movie: 0 | 1 }) {
  const { s, role, act, busy } = useQuest();
  const [quiet, setQuiet] = useState(false);
  const [post, setPost] = useState(false);
  const key = 'bingo:' + movie;
  const card = seededCard(s.id + ':' + movie + ':' + role);
  const marked = (s.submissions[role][key] || []) as number[];
  const lines = bingoLines(marked);
  return (
    <>
      <div className={`movie-marquee ${movie ? 'ocean-movie' : ''}`}>
        <div
          className="movie-art"
          aria-label={
            movie
              ? 'Original illustration of a ship on a mythic sea'
              : 'Original illustration of an enchanted lightning bolt'
          }
        >
          <div className="art-stars" />
          <span className="mythic-emblem">{movie ? '♆' : 'ϟ'}</span>
          <div className="art-horizon" />
          <small>AN EVENING AT THE DEMIGOD PICTURE HOUSE</small>
        </div>
        <div className="movie-copy">
          <p className="eyebrow">
            FEATURE {movie + 1} OF TWO · {movie ? '2013' : '2010'}
          </p>
          <h2>
            Percy Jackson
            {movie ? (
              <>
                <br />
                <em>Sea of Monsters</em>
              </>
            ) : (
              <>
                <br />& the Olympians
                <br />
                <em>The Lightning Thief</em>
              </>
            )}
          </h2>
          <p>
            {movie
              ? 'A ship, an impossible sea, and a friendship stronger than monsters.'
              : 'Let the first adventure begin. Get your snacks, open your streaming service, and meet at the starting line.'}
          </p>
          <p className="small muted">
            Watch on a legitimate service available in your region. This is a companion, with no
            movie playback. The shared countdown tells you both when to press play; there is no
            timer to pause during the film.
          </p>
          <PlayCountdown name={'movie' + movie} />
        </div>
      </div>
      <div className="bingo-heading">
        <div>
          <p className="eyebrow">SPOT THE MOMENT. CLAIM THE GLORY.</p>
          <h2>Demigod movie bingo</h2>
        </div>
        <Button secondary onClick={() => setQuiet(!quiet)}>
          {quiet ? 'Show bingo' : 'Quiet movie mode'}
        </Button>
      </div>
      {quiet ? (
        <div className="quiet-mode">
          <span>{movie ? '≈' : 'ϟ'}</span>
          <h3>Go enjoy the adventure.</h3>
          <p>We’ll keep your place. Your person is one video call away.</p>
        </div>
      ) : (
        <>
          <div className="bingo-rules">
            <p>
              Your card is different from your partner’s. Tap a square when you spot it. Four
              across, down, or diagonally earns 20 glory points per line.
            </p>
            <strong>
              {lines ? 'BINGO! ' : ''}
              {lines} {lines === 1 ? 'line' : 'lines'} · {lines * 20} points
            </strong>
          </div>
          <div className="bingo-grid">
            {card.map((event, i) => (
              <button
                key={event}
                disabled={busy}
                className={marked.includes(i) ? 'marked' : ''}
                onClick={() =>
                  act({
                    type: 'submit',
                    key,
                    value: marked.includes(i) ? marked.filter((v) => v !== i) : [...marked, i],
                  })
                }
              >
                {marked.includes(i) && <Check size={15} />}
                <span>{bingoEvents[event]}</span>
              </button>
            ))}
          </div>
          <Scoreboard />
        </>
      )}
      {movie === 1 && (
        <div className="post-movie">
          <Button secondary onClick={() => setPost(!post)}>
            {post ? 'Close bonus trivia' : 'Optional: a final Sea of Monsters trivia round'}
          </Button>
          {post && <TriviaGame sea />}
        </div>
      )}
    </>
  );
}
export function TriviaGame({ sea = false }: { sea?: boolean }) {
  const { s, role, act, busy } = useQuest();
  const questions = (
    sea ? s.settings.seaTrivia || seaTrivia : s.settings.trivia || trivia
  ) as Trivia[];
  const prefix = sea ? 'seaTrivia:' : 'trivia:';
  const cursor = sea ? 'seaTrivia' : 'trivia';
  const index = s.cursors[cursor] || 0;
  const key = prefix + index;
  const q = questions[index];
  const own = s.ready[role].includes(key);
  const both = own && s.ready[other(role)].includes(key);
  const selected = s.submissions[role][key] as number | undefined;
  const duration = s.settings.durations.trivia;
  const now = useNow() + (s.clockOffset || 0);
  const clock = s.clocks[key];
  const expired = !!(duration && clock && clockMs(clock, now) >= duration * 1000);
  useEffect(() => {
    if (expired && !own && !busy && q) act({ type: 'submit', key, value: -1 });
  }, [expired, own, busy]);
  if (index >= questions.length) {
    const totals = Object.fromEntries(
      (['chirayu', 'chavi'] as Role[]).map((r) => [
        r,
        questions.reduce(
          (sum, q, i) => sum + (s.submissions[r][prefix + i] === q.answer ? 10 : 0),
          0,
        ),
      ]),
    );
    const tied = totals.chirayu === totals.chavi;
    return (
      <div className="trivia-result">
        <div className="hero-mascots">
          <Mascot role="chirayu" />
          <span>♜</span>
          <Mascot role="chavi" />
        </div>
        <p className="eyebrow">ATHENA HAS COUNTED THE POINTS</p>
        <h2>
          {tied
            ? 'A divine tie. How suspiciously romantic.'
            : `${people[totals.chirayu > totals.chavi ? 'chirayu' : 'chavi'].nick} wins the Battle of Wits!`}
        </h2>
        <p>
          {tied
            ? 'One mutually agreed favour for each of you. Olympus approves.'
            : 'The champion earns one favour on your next real-life date — chosen together, subject to mutual agreement.'}
        </p>
        <Scoreboard />
        <p className="small muted">
          No obligation, no loopholes, and absolutely no divine coercion. A favour should be fun for
          both of you.
        </p>
      </div>
    );
  }
  return (
    <section className="quiz-panel trivia-panel">
      <Scoreboard />
      <div className="quiz-top">
        <span>{sea ? 'THE SEA REMEMBERS' : 'THE BATTLE OF WITS'}</span>
        <span>
          QUESTION {index + 1} / {questions.length}
        </span>
      </div>
      {duration > 0 && <Timer name={key} duration={duration} />}
      <h2>{q.question}</h2>
      <div className="quiz-options">
        {q.options.map((option, i) => (
          <button
            key={i}
            disabled={own || busy}
            className={`quiz-option ${selected === i ? 'selected' : ''} ${both && q.answer === i ? 'correct' : ''} ${both && selected === i && q.answer !== i ? 'incorrect' : ''}`}
            onClick={() => act({ type: 'submit', key, value: i })}
          >
            <span>{String.fromCharCode(65 + i)}</span>
            {option}
          </button>
        ))}
      </div>
      {both ? (
        <div className="answer-reveal">
          <h3>
            {selected === q.answer
              ? 'A very wise demigod indeed.'
              : 'A tactical learning opportunity.'}
          </h3>
          <p>{q.explanation}</p>
          <div className="trivia-reactions">
            {(['chirayu', 'chavi'] as Role[]).map((r) => (
              <span key={r}>
                {people[r].emoji} {people[r].nick}:{' '}
                {s.submissions[r][key] === q.answer
                  ? 'nailed it! +10'
                  : s.submissions[r][key] === -1
                    ? 'the sands ran out'
                    : 'emotionally correct, factually adventurous'}
              </span>
            ))}
          </div>
          {role === 'chirayu' ? (
            <Button onClick={() => act({ type: 'cursor', key: cursor, value: index + 1 })}>
              {index === questions.length - 1 ? 'Reveal the champion' : 'Next question'}
            </Button>
          ) : (
            <p className="small muted">Chipku will open the next question.</p>
          )}
        </div>
      ) : (
        <>
          <PairStatus item={key} />
          {own && (
            <p className="sealed-answer">
              <LockKeyhole size={14} /> Your answer is sealed until your partner submits.
            </p>
          )}
        </>
      )}
    </section>
  );
}
