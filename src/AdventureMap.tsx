import { stages } from './content';
import { useQuest } from './context';
export function AdventureMap({ onSelect }: { onSelect: (stage: number) => void }) {
  const { s, role } = useQuest();
  const coords = [
    [10, 70],
    [19, 44],
    [32, 27],
    [46, 39],
    [38, 66],
    [54, 79],
    [67, 61],
    [78, 38],
    [89, 20],
    [91, 72],
  ];
  return (
    <section className="adventure-chart">
      <div className="chart-title">
        <p className="eyebrow">CARTOGRAPHY BY THE ORACLE · SCALE EXTREMELY QUESTIONABLE</p>
        <h2>A map of our impossible adventure</h2>
        <p>
          Follow the golden thread. Beyond the known shore, the prophecy is still writing itself.
        </p>
      </div>
      <div className="chart-scroll">
        <div className="chart-world">
          <svg viewBox="0 0 1000 540" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <pattern id="mapsea" width="80" height="50" patternUnits="userSpaceOnUse">
                <path d="M8 30q10-7 20 0t20 0" stroke="#7a967b" fill="none" opacity=".25" />
              </pattern>
              <filter id="paper-shadow">
                <feDropShadow
                  dx="2"
                  dy="3"
                  stdDeviation="3"
                  floodColor="#746b3c"
                  floodOpacity=".15"
                />
              </filter>
            </defs>
            <rect width="1000" height="540" fill="url(#mapsea)" />
            <g fill="#b4b78b" stroke="#8d9b71" strokeWidth="1.5" filter="url(#paper-shadow)">
              <path d="M12 312 49 269 40 216 91 194 122 145 188 124 225 77 273 91 326 47 384 74 387 137 415 170 385 213 402 259 347 297 319 356 275 374 224 432 163 425 138 480 66 453 91 406 33 385Z" />
              <path d="m513 335 40-57 27-1 8-59 54-24 53 23 9 57 39 16 6 56-55 14-26 66-67 9-26-35-62-5Z" />
              <path d="m746 157 32-43 52 6 21-52 69-8 53 42-23 56 28 36-46 29-34-15-42 17-41-20-39 2Z" />
              <path d="m827 382 54-50 51 16 15 44-42 46-58-4Z" />
              <path d="m443 81 30-28 37 15 2 39-38 14Z" />
            </g>
            <g fill="#808e6b" opacity=".7">
              <path d="m125 256 20-46 21 46Zm25 11 23-53 24 53Zm34-12 15-38 17 38Zm408 73 23-54 24 54Zm28-8 17-43 20 43Zm232-170 22-54 26 54Z" />
              <path
                d="M185 330v-28h29v28m-34-28 20-15 20 15M612 350v-30h35v30m-40-30 23-16 22 16"
                stroke="#64755d"
                strokeWidth="3"
                fill="none"
              />
            </g>
            <path
              d={coords.map(([x, y], i) => (i ? 'L' : 'M') + x * 10 + ' ' + y * 5.4).join(' ')}
              fill="none"
              stroke="#a47d36"
              strokeWidth="2"
              strokeDasharray="4 7"
            />
            <g transform="translate(80 64)" stroke="#9a8348" fill="none">
              <circle r="28" />
              <path d="M0-39V39M-39 0H39M-20-20l40 40M20-20l-40 40" />
              <path d="M0-30 6 0 0 30-6 0Z" fill="#a88e50" />
              <text y="-44" stroke="none" fill="#9a8348" textAnchor="middle" fontSize="12">
                N
              </text>
            </g>
            <text
              x="450"
              y="255"
              fill="#7f8d79"
              fontSize="14"
              letterSpacing="4"
              fontFamily="Georgia"
              transform="rotate(-13 450 255)"
            >
              THE AEGEAN OF AFFECTION
            </text>
            <text x="70" y="511" fill="#9b8755" fontSize="10" letterSpacing="2">
              HERE BE MONSTERS. AND SNACKS.
            </text>
          </svg>
          {coords.map(([x, y], i) => {
            const unlocked = i <= s.unlocked;
            return (
              <button
                key={i}
                disabled={!unlocked && role !== 'chirayu'}
                onClick={() => onSelect(i)}
                className={`chart-node ${unlocked ? 'unlocked' : ''} ${s.stage === i ? 'current' : ''}`}
                style={{ left: x + '%', top: y + '%' }}
                aria-label={
                  unlocked || role === 'chirayu'
                    ? `Visit ${stages[i].name}`
                    : 'Undiscovered chapter'
                }
              >
                <span>{unlocked || role === 'chirayu' ? stages[i].icon : '?'}</span>
                <strong>{unlocked || role === 'chirayu' ? stages[i].short : 'Uncharted'}</strong>
                <small>
                  {i + 1 < 10 ? '0' : ''}
                  {i + 1}
                </small>
              </button>
            );
          })}
        </div>
      </div>
      <p className="chart-caption">
        ✧{' '}
        {role === 'chirayu'
          ? 'Touch a landmark to preview its chapter. Use Continue the quest to guide both heroes.'
          : 'New shores reveal themselves as your quest unfolds.'}
      </p>
    </section>
  );
}
