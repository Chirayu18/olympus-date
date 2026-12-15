import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, LockKeyhole, Star } from 'lucide-react';
import {
  bingoLines,
  people,
  quiz,
  romanticQuestions,
  type QuizQuestion,
  type Role,
} from './content';
import { useQuest } from './context';
import { Divider, Laurel, Mascot } from './Art';
import { Button, DownloadButtons } from './ui';
import { godFor, IdentityCard, type Character } from './characters';
import { Scoreboard } from './movies';
export function Fleece() {
  const { s } = useQuest();
  const [woven, setWoven] = useState(false);
  if (s.fragments.length < 5)
    return (
      <div className="waiting">
        <LockKeyhole />
        <h2>The threads are still scattered.</h2>
        <p>
          Return to the Five Trials and claim all five divine fragments, or use host controls to
          continue at your own pace.
        </p>
        <div className="fragment-counter">
          {['♆', '🦉', '☀', 'ϟ', '♡'].map((t, i) => (
            <span key={t} className={i < s.fragments.length ? 'collected' : ''}>
              {t}
            </span>
          ))}
        </div>
        <p>{s.fragments.length} / 5 fragments collected</p>
      </div>
    );
  return (
    <div className={`fleece-ceremony ${woven ? 'woven' : ''}`}>
      <div className="fleece-orbit">
        {['♆', '🦉', '☀', 'ϟ', '♡'].map((t, i) => (
          <motion.span
            key={t}
            initial={false}
            animate={
              woven
                ? { x: 0, y: 0, opacity: 0, scale: 0.2 }
                : {
                    x: Math.cos((i * Math.PI * 2) / 5 - Math.PI / 2) * 125,
                    y: Math.sin((i * Math.PI * 2) / 5 - Math.PI / 2) * 125,
                    opacity: 1,
                    scale: 1,
                  }
            }
            transition={{ duration: 1.8, delay: i * 0.12 }}
          >
            {t}
          </motion.span>
        ))}
        <motion.div
          className="golden-fleece"
          initial={{ opacity: 0, scale: 0.2 }}
          animate={{ opacity: woven ? 1 : 0, scale: woven ? 1 : 0.2 }}
          transition={{ delay: 1.8, duration: 1 }}
        >
          ♈
        </motion.div>
      </div>
      <p className="eyebrow">
        {woven ? 'THE GOLDEN FLEECE IS YOURS' : 'FIVE DIVINE FRAGMENTS. ONE UNBREAKABLE THREAD.'}
      </p>
      <h2>
        {woven
          ? 'Even the gods could not keep these two apart.'
          : 'Some things were always meant to come together.'}
      </h2>
      {!woven ? (
        <Button onClick={() => setWoven(true)}>Weave the fragments together ◈</Button>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>
          <p>
            Poseidon’s courage. Athena’s wisdom. Apollo’s joy.
            <br />
            Zeus’s imagination. Aphrodite’s heart.
          </p>
          <p>
            Take a little break, refill the snacks, and return when you’re ready.
            <br />
            The Sea of Monsters can wait a few minutes.
          </p>
          <div className="hero-mascots">
            <Mascot role="chirayu" />
            <span>♡</span>
            <Mascot role="chavi" />
          </div>
        </motion.div>
      )}
    </div>
  );
}
export function Stars() {
  const { s } = useQuest();
  const [selected, setSelected] = useState<number | null>(null);
  const positions = [
    [13, 30],
    [33, 13],
    [54, 31],
    [78, 17],
    [89, 52],
    [67, 72],
    [42, 62],
    [19, 76],
  ];
  return (
    <section className="stars-finale">
      <p className="eyebrow">TOUCH A STAR. FIND A LITTLE PIECE OF US.</p>
      <div className="constellation">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path
            d={positions.map((p, i) => (i ? 'L' : 'M') + p.join(' ')).join(' ')}
            fill="none"
            stroke="#cdbd86"
            strokeWidth=".2"
            strokeDasharray="1 1.5"
            opacity=".4"
          />
        </svg>
        {s.settings.messages.map((m, i) => (
          <button
            key={i}
            style={{ left: positions[i % 8][0] + '%', top: positions[i % 8][1] + '%' }}
            aria-label={'Reveal constellation message ' + (i + 1)}
            className={`constellation-star ${selected === i ? 'selected' : ''}`}
            onClick={() => setSelected(i)}
          >
            <Star size={i % 3 === 0 ? 24 : 18} />
            <span>{i + 1}</span>
            <span className="sr-only">{m}</span>
          </button>
        ))}
      </div>
      <div className="star-message" aria-live="polite">
        {selected === null ? (
          <p>
            Somewhere beneath all this sky,
            <br />
            you are my favourite place.
          </p>
        ) : (
          <motion.p key={selected} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {s.settings.messages[selected]}
          </motion.p>
        )}
      </div>
      <div className="stargazing-duo">
        <Mascot role="chirayu" size={135} />
        <div className="little-heart">♡</div>
        <Mascot role="chavi" size={125} />
      </div>
      <Divider />
      <h2>
        Every demigod needs a quest partner.
        <br />
        <em>In every universe, I would choose you.</em>
      </h2>
    </section>
  );
}
export function Certificate({ artifactOnly = false }: { artifactOnly?: boolean }) {
  const { s } = useQuest();
  const ref = useRef<HTMLDivElement>(null);
  const questions = (s.settings.quiz || quiz) as QuizQuestion[];
  const completed = s.completedAt
    ? new Date(s.completedAt).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'A prophecy yet to be completed';
  return (
    <>
      <div className="certificate-frame">
        <div ref={ref} className="certificate">
          <div className="certificate-border" />
          <div className="greek-column left-column" />
          <div className="greek-column right-column" />
          <Laurel className="certificate-laurel" />
          <p className="decree-top">BY DIVINE DECREE OF THE COUNCIL OF OLYMPUS</p>
          <h2>
            OFFICIAL CAMP HALF-BLOOD
            <br />
            <span>CERTIFICATE</span>
          </h2>
          <p className="award-label">PROUDLY AWARDED TO</p>
          <h3>Chickni 🐣 & Chipku 🐿️</h3>
          <p className="certificate-quest">
            For successfully completing the
            <br />
            <strong>Quest of the Stolen Heart of Olympus</strong>
          </p>
          <div className="certificate-heroes">
            {(['chavi', 'chirayu'] as Role[]).map((r) => {
              const g = godFor(s.submissions[r], questions);
              const c = s.submissions[r].character as Character | undefined;
              const gift = s.submissions[r === 'chirayu' ? 'chavi' : 'chirayu'].character as
                Character | undefined;
              return (
                <div key={r}>
                  <Mascot role={r} size={105} />
                  <strong>{c?.name || people[r].nick}</strong>
                  <span>{g ? `Child of ${g.name} · Cabin ${g.cabin}` : 'Unclaimed demigod'}</span>
                  <em>{gift?.giftTitle || c?.title || 'Keeper of the Stolen Heart'}</em>
                </div>
              );
            })}
          </div>
          <Divider />
          <div className="decree-details">
            <p>
              <b>Relationship designation</b>Eternally Assigned Quest Partners
            </p>
            <p>
              <b>Special abilities</b>Unlimited Affection & Professional Ragebaiting
            </p>
            <p>
              <b>Trials completed</b>
              {s.fragments.length} of 5 ·{' '}
              {s.fragments.length
                ? s.fragments.map((f) => f[0].toUpperCase() + f.slice(1)).join(', ')
                : 'The adventure awaits'}
            </p>
            <p>
              <b>Collected magical artefacts</b>
              {s.fragments.length === 5
                ? 'Five Divine Fragments · The Golden Fleece · The Heart of Olympus'
                : s.fragments.length + ' Divine Fragments'}
            </p>
            <p className="reward">
              <b>YOUR ETERNAL REWARD</b>Unlimited hugs, redeemable upon reunion.
            </p>
          </div>
          <div className="certificate-signature">
            <div>
              <span>{completed}</span>
              <small>DATE OF COMPLETION</small>
            </div>
            <div className="certificate-wax">ϟ</div>
            <div>
              <span>The Council of Olympus</span>
              <small>SIGNED & DIVINELY APPROVED</small>
            </div>
          </div>
          <p className="certificate-disclaimer">
            Valid in all mortal and immortal realms. Cannot be revoked by monsters, distance, minor
            arguments or excessive chipkuness.
          </p>
        </div>
      </div>
      <DownloadButtons target={ref} name="Chickni-and-Chipku-quest-certificate" highResolution />
      {!artifactOnly && (
        <>
          <div className="section-intro">
            <h2>Your demigod identities, forever.</h2>
            <p>A little mythology to keep until your next adventure.</p>
          </div>
          <div className="two-cards">
            <IdentityCard who="chavi" />
            <IdentityCard who="chirayu" />
          </div>
          <Gallery compact />
        </>
      )}
    </>
  );
}
export function Gallery({ compact = false }: { compact?: boolean }) {
  const { s, notify } = useQuest();
  const [show, setShow] = useState(!compact);
  function exportMemories() {
    const blob = new Blob([JSON.stringify({ ...s, invite: undefined }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'our-olympian-scrapbook.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Your private scrapbook was saved to this device. Keep it somewhere personal.');
  }
  return (
    <section className="gallery">
      <div className="section-intro">
        <p className="eyebrow">KEEPSAKES FROM OUR LITTLE UNIVERSE</p>
        <h2>Things distance couldn’t steal.</h2>
        <p>
          This room keeps your memories after the date. Return with your invitation in the same
          browser, and save an offline backup below.
        </p>
        <div className="button-row">
          <Button secondary onClick={() => setShow(!show)}>
            {show ? 'Fold the scrapbook' : 'Open our scrapbook'}
          </Button>
          <Button secondary onClick={exportMemories}>
            <Download size={16} /> Back up all memories
          </Button>
        </div>
      </div>
      {show && (
        <>
          {!compact && <Certificate artifactOnly />}
          <Scoreboard />
          <div className="scrapbook-grid">
            {(['chirayu', 'chavi'] as Role[]).map((r) => {
              const subs = s.submissions[r];
              const hunt = subs.scavenger as { photos: string[] } | undefined;
              return (
                <article className="scrapbook-page" key={r}>
                  <h3>
                    {people[r].emoji} {people[r].nick}’s adventure
                  </h3>
                  <p>
                    <b>Godly parent:</b>{' '}
                    {godFor(subs, (s.settings.quiz || quiz) as QuizQuestion[])?.name ||
                      'Awaiting claiming'}
                  </p>
                  <p>
                    <b>Completed activities:</b>{' '}
                    {Object.keys(subs)
                      .filter((k) => !k.includes(':'))
                      .join(', ') || 'The story is beginning'}
                  </p>
                  <p>
                    <b>Bingo lines:</b> Film I: {bingoLines((subs['bingo:0'] || []) as number[])} ·
                    Film II: {bingoLines((subs['bingo:1'] || []) as number[])}
                  </p>
                  {!!subs.music && (
                    <p>
                      <b>Our song:</b> {(subs.music as { song: string }).song}
                    </p>
                  )}
                  {!!subs.drawing && (
                    <figure>
                      <img src={subs.drawing as string} alt={people[r].nick + ' divine portrait'} />
                      <figcaption>A masterpiece, objectively.</figcaption>
                      <a href={subs.drawing as string} download={people[r].nick + '-portrait.png'}>
                        Save drawing
                      </a>
                    </figure>
                  )}
                  <div className="photo-strip">
                    {hunt?.photos?.map((p, i) => (
                      <a key={i} href={p} download={people[r].nick + '-treasure-' + i + '.jpg'}>
                        <img src={p} alt="A scavenger hunt treasure" />
                      </a>
                    ))}
                  </div>
                  {!!subs.hearts && (
                    <div className="scrapbook-letter">
                      {romanticQuestions.map((q, i) => (
                        <div key={q}>
                          <small>{q}</small>
                          <p>
                            {(subs.hearts as (string | null)[])[i] ||
                              'A thought kept close to the heart. ♡'}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          <p className="small muted">
            Trials completed: {s.fragments.join(', ') || 'The trials await'}. Your character cards
            and certificate can be saved above. The offline JSON backup includes your answers,
            scores, drawings, photos, identities, and settings; it contains personal memories.
          </p>
        </>
      )}
    </section>
  );
}
