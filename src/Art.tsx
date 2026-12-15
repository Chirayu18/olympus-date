import type { Role } from './content';
export function Laurel({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 100" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.5">
        <path d="M55 88C8 75 6 30 32 8M65 88c47-13 49-58 23-80" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i} transform={`translate(0 ${i * 10})`}>
            <path
              d={`M${26 - i * 1.3} ${16 + i * 1.1}q-20-10-14 7q2 8 14 9q9-12 16-10q4-9-10-10`}
            />
            <path
              transform="translate(120 0) scale(-1 1)"
              d={`M${26 - i * 1.3} ${16 + i * 1.1}q-20-10-14 7q2 8 14 9q9-12 16-10q4-9-10-10`}
            />
          </g>
        ))}
      </g>
      <path d="m60 23 4 12 13 1-10 8 3 13-10-7-10 7 3-13-10-8 13-1Z" stroke="currentColor" />
    </svg>
  );
}
export function Mascot({ role, size = 100 }: { role: Role; size?: number }) {
  const squirrel = role === 'chirayu';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      role="img"
      aria-label={squirrel ? 'Chipku, the squirrel demigod' : 'Chickni, the chick demigod'}
    >
      <defs>
        <linearGradient id={'fur' + role} x2="1" y2="1">
          <stop stopColor={squirrel ? '#db9c55' : '#fff0a6'} />
          <stop offset="1" stopColor={squirrel ? '#8d4b29' : '#e8b54a'} />
        </linearGradient>
      </defs>
      {squirrel && (
        <path
          d="M89 103C143 115 142 41 111 46c-29 4 14 36-25 32"
          fill="#ad6339"
          stroke="#e0ac6a"
          strokeWidth="3"
        />
      )}
      <ellipse cx="68" cy="99" rx="31" ry="31" fill={'url(#fur' + role + ')'} />
      <path d="M42 92q25 15 52 0l-6 27H46Z" fill="#e8d9ba" />
      <path d="m46 94 37 24M84 93l-36 25" stroke="#b49b66" strokeWidth="2" />
      {squirrel && (
        <>
          <path
            d="m41 53-2-32 23 23M75 43l19-23-2 37"
            fill="#ae6233"
            stroke="#dda15a"
            strokeWidth="3"
          />
          <path d="m44 44 0-14 12 15M82 44l9-13-1 15" fill="#f1c194" />
        </>
      )}
      <ellipse cx="67" cy="63" rx="33" ry="29" fill={'url(#fur' + role + ')'} />
      <ellipse cx="67" cy="75" rx="18" ry="12" fill={squirrel ? '#f4d7ae' : '#fff1b3'} />
      <ellipse cx="54" cy="61" rx="4" ry="5" fill="#332b28" />
      <ellipse cx="79" cy="61" rx="4" ry="5" fill="#332b28" />
      <circle cx="55" cy="59" r="1.4" fill="white" />
      <circle cx="80" cy="59" r="1.4" fill="white" />
      <path
        d={squirrel ? 'M61 72q6-6 12 0l-6 5Z' : 'm60 72 15 0-8 8Z'}
        fill={squirrel ? '#643c2c' : '#d78036'}
      />
      <path d="M62 80q5 5 10 0" stroke="#6e492e" fill="none" strokeWidth="1.5" />
      <ellipse cx="44" cy="73" rx="5" ry="3" fill="#d99379" opacity=".6" />
      <ellipse cx="88" cy="73" rx="5" ry="3" fill="#d99379" opacity=".6" />
      <path d="M41 43q27-20 52 0" fill="none" stroke="#b69a4c" strokeWidth="4" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g
          key={i}
          transform={`translate(${43 + i * 10},${38 - Math.sin((i / 4) * Math.PI) * 7}) rotate(${i * 14 - 30})`}
        >
          <ellipse rx="3" ry="7" fill="#dcc374" />
        </g>
      ))}
      <path
        d="M38 98 28 78M95 98l10-20"
        stroke={squirrel ? '#b5763d' : '#f0d06b'}
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path d="m27 105 2-51 4-6 3 6-4 51" fill="#d6bd7b" />
      <path d="m25 52 5-21 7 21" fill="#cad8d3" />
      <ellipse cx="53" cy="126" rx="12" ry="5" fill={squirrel ? '#864b2b' : '#c78937'} />
      <ellipse cx="81" cy="126" rx="12" ry="5" fill={squirrel ? '#864b2b' : '#c78937'} />
    </svg>
  );
}
export function CampScene({ night = false }: { night?: boolean }) {
  return (
    <svg
      className="camp-scene"
      viewBox="0 0 1600 950"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor={night ? '#060e26' : '#0b293d'} />
          <stop offset=".6" stopColor="#235369" />
          <stop offset="1" stopColor="#d3a568" />
        </linearGradient>
        <linearGradient id="sea" x2="0" y2="1">
          <stop stopColor="#366d7a" />
          <stop offset="1" stopColor="#0a283d" />
        </linearGradient>
        <linearGradient id="land" x2="0" y2="1">
          <stop stopColor="#1c4149" />
          <stop offset="1" stopColor="#071c28" />
        </linearGradient>
        <radialGradient id="sun">
          <stop stopColor="#f5dc9c" stopOpacity=".6" />
          <stop offset="1" stopColor="#f5dc9c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="temple" x2="1" y2="1">
          <stop stopColor="#eed3a0" />
          <stop offset="1" stopColor="#8e8768" />
        </linearGradient>
      </defs>
      <rect width="1600" height="950" fill="url(#sky)" />
      <circle cx="1130" cy="310" r="290" fill="url(#sun)" />
      <circle cx="1130" cy="280" r="47" fill="#e4d9ad" opacity=".7" />
      {Array.from({ length: 70 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 137.7) % 1600}
          cy={(i * 53.1) % 460}
          r={i % 5 === 0 ? 1.8 : 0.8}
          fill="#fff3c9"
          opacity={0.3 + (i % 4) * 0.15}
          className={i % 3 === 0 ? 'star' : ''}
        />
      ))}
      <path
        d="M0 480 150 340 280 440 430 270 650 460 810 350 1050 480 1260 350 1450 440 1600 365V700H0"
        fill="#214658"
        opacity=".7"
      />
      <path
        d="M0 530 200 425 400 520 610 405 820 530 1100 440 1350 530 1600 460V700H0"
        fill="#2b5361"
      />
      <path d="M0 550Q500 490 1600 525V950H0" fill="url(#sea)" />
      {Array.from({ length: 20 }, (_, i) => (
        <path
          className="wave"
          key={i}
          d={`M${(i * 97) % 1600} ${570 + i * 17}q90-9 180 0t180 0`}
          fill="none"
          stroke="#98c6bf"
          strokeWidth="1"
          opacity={0.09 + (i % 3) * 0.04}
        />
      ))}
      <path d="M0 530Q280 490 450 570t300 95q150 12 340 125L880 950H0Z" fill="url(#land)" />
      <path d="M0 678q310-160 570 9t300 263H0" fill="#0b2b32" />
      <path d="M195 580 300 494 620 532 695 613Z" fill="#253f3d" />
      <g fill="url(#temple)" stroke="#c8b98b" strokeWidth="1">
        <path d="m222 482 220-100 218 100Z" />
        <path d="m252 477 190-76 185 76Z" fill="#66726a" />
        <rect x="214" y="484" width="452" height="18" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <g key={i}>
            <rect x={238 + i * 64} y="510" width="22" height="102" />
            <rect x={231 + i * 64} y="501" width="36" height="10" />
            <rect x={230 + i * 64} y="611" width="38" height="12" />
            <path d={`M${244 + i * 64} 512v94M${253 + i * 64} 512v94`} stroke="#8b896c" />
          </g>
        ))}
        <path d="M209 624h460v11H200v11h480v13H190" />
      </g>
      <g fill="#173c3e">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <g
            key={i}
            transform={`translate(${40 + i * 81},${590 + (i % 4) * 30}) scale(${0.6 + (i % 3) * 0.2})`}
          >
            <path d="M0 0-36 86h18l-30 40h95l-28-40h17Z" />
            <rect x="-4" y="100" width="8" height="54" />
          </g>
        ))}
      </g>
      <g transform="translate(741 664)">
        <path d="M0 20 60-10 115 20v50H0Z" fill="#7f684b" />
        <path d="m-8 20 68-39 63 39Z" fill="#b67a49" />
        <rect x="45" y="29" width="25" height="41" fill="#e3ac5c" opacity=".75" />
      </g>
      <path d="M0 900q320-146 530-35t390 85H0" fill="#071d28" />
      <path d="M1010 783q120-37 240-11l41 27q-145-27-258 5Z" fill="#183e47" />
      <g transform="translate(1192 674)">
        <path d="M0 100h132l-25 25H25Z" fill="#192d33" />
        <path d="M60 0v100M64 12l57 68H64Z" fill="#c7c1a0" stroke="#b4af8f" strokeWidth="3" />
      </g>
      <path
        className="lightning"
        d="m970 30-35 92h35l-57 95 17-70h-35Z"
        fill="#d7eafa"
        opacity="0"
      />
    </svg>
  );
}
export function Divider() {
  return (
    <div className="ornament" aria-hidden="true">
      <span />✧<span />
    </div>
  );
}
