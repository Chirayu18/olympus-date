export type Role = 'chirayu' | 'chavi';
export const people = {
  chirayu: { name: 'Chirayu', nick: 'Chipku', emoji: '🐿️' },
  chavi: { name: 'Chavi', nick: 'Chickni', emoji: '🐣' },
};
export const other = (role: Role): Role => (role === 'chirayu' ? 'chavi' : 'chirayu');
export const stages = [
  {
    name: 'Arrival at Camp Half-Blood',
    short: 'The summons',
    icon: '⛺',
    chapter: 'Prologue',
    intro: 'Two demigods. One suspiciously romantic prophecy. A very long way from ordinary.',
  },
  {
    name: 'The Claiming Ceremony',
    short: 'Your divine spark',
    icon: '✧',
    chapter: 'Chapter I',
    intro:
      'The fire flickers. The gods are watching. Somewhere in Olympus, someone is filling out adoption paperwork.',
  },
  {
    name: 'Demigod Character Creation',
    short: 'Legends in the making',
    icon: '⚔',
    chapter: 'Chapter II',
    intro: 'Every hero needs a weapon, a weakness, and an unnecessarily dramatic title.',
  },
  {
    name: 'The Lightning Thief',
    short: 'A bolt from the blue',
    icon: 'ϟ',
    chapter: 'Chapter III',
    intro:
      'The Oracle’s first clue lies in a stolen lightning bolt. Settle in beside your favourite demigod, even from miles away.',
  },
  {
    name: 'The Battle of Wits',
    short: 'Wisdom has entered the chat',
    icon: '♜',
    chapter: 'Chapter IV',
    intro:
      'You have witnessed the quest. Now Athena would like to know whether either of you was paying attention.',
  },
  {
    name: 'The Five Trials of Olympus',
    short: 'Five fragments. Two hearts.',
    icon: '◈',
    chapter: 'Chapter V',
    intro:
      'Five trials stand between two hearts, / Across the lands, though miles apart. / Through wit and laughter, love shall prevail, / Together, the demigods shall never fail.',
  },
  {
    name: 'The Golden Fleece',
    short: 'What distance cannot steal',
    icon: '♈',
    chapter: 'Chapter VI',
    intro: 'Five fragments shimmer in your hands. Even the gods could not keep these two apart.',
  },
  {
    name: 'Sea of Monsters',
    short: 'Into the deep',
    icon: '≈',
    chapter: 'Chapter VII',
    intro:
      'Beyond the familiar shore, a darker sea awaits. Good thing you brought your eternally assigned quest partner.',
  },
  {
    name: 'Under the Olympian Stars',
    short: 'Our own little universe',
    icon: '✶',
    chapter: 'Chapter VIII',
    intro:
      'The monsters are quiet. Camp is asleep. For once, the universe asks nothing of you except to be here, together.',
  },
  {
    name: 'Quest Completion Certificate',
    short: 'Written in the stars',
    icon: '❦',
    chapter: 'Epilogue',
    intro: 'Every demigod needs a quest partner. In every universe, I would choose you.',
  },
];
export type God = {
  name: string;
  symbol: string;
  cabin: number;
  color: string;
  description: string;
  powers: string;
  strengths: string;
  flaw: string;
};
export const gods: God[] = [
  {
    name: 'Zeus',
    symbol: 'ϟ',
    cabin: 1,
    color: '#e0c873',
    description:
      'You light up a room before anyone remembers to check the forecast. Bold, protective, and impossible to ignore.',
    powers: 'Stormcalling · electric courage · dramatic entrances',
    strengths: 'Leadership, loyalty, big-hearted bravery',
    flaw: 'Turning a tiny disagreement into a full weather event.',
  },
  {
    name: 'Poseidon',
    symbol: '♆',
    cabin: 3,
    color: '#62c9da',
    description:
      'A calm harbour with an entire ocean underneath. You feel deeply and stand beside your people through every storm.',
    powers: 'Tideweaving · sea-whispering · emergency beach dates',
    strengths: 'Resilience, intuition, fierce devotion',
    flaw: 'Saying “I’m fine” while causing a small tsunami.',
  },
  {
    name: 'Athena',
    symbol: '🦉',
    cabin: 6,
    color: '#c3cfcb',
    description:
      'You see the hidden pattern, the clever escape, and exactly where your partner left their keys.',
    powers: 'Battle strategy · puzzle sight · excellent advice',
    strengths: 'Wisdom, inventiveness, quiet care',
    flaw: 'Preparing a 37-slide explanation of why you are right.',
  },
  {
    name: 'Apollo',
    symbol: '☀',
    cabin: 7,
    color: '#f5c96c',
    description:
      'A warm light in difficult places. You turn ordinary moments into songs worth remembering.',
    powers: 'Sunlit healing · melody magic · suspiciously good timing',
    strengths: 'Hope, creativity, emotional warmth',
    flaw: 'Making a playlist instead of making a decision.',
  },
  {
    name: 'Aphrodite',
    symbol: '♡',
    cabin: 10,
    color: '#efacc5',
    description:
      'You notice the little things that make a person feel chosen. Your greatest magic is making love feel like home.',
    powers: 'Heartreading · charmweaving · infinite hug attack',
    strengths: 'Empathy, connection, thoughtful affection',
    flaw: 'Being so cute that accountability briefly stops working.',
  },
  {
    name: 'Ares',
    symbol: '⚔',
    cabin: 5,
    color: '#e5a28d',
    description:
      'You go all in for the people you love. Under the armour is a heart that never learned to give up.',
    powers: 'Courage surge · unbreakable guard · monster intimidation',
    strengths: 'Passion, determination, protectiveness',
    flaw: 'Challenging the Wi-Fi router to single combat.',
  },
  {
    name: 'Hermes',
    symbol: '☿',
    cabin: 11,
    color: '#a5dfb2',
    description:
      'A quick mind, a quicker joke, and the ability to turn a wrong turn into the best story of the night.',
    powers: 'Swift travel · delightful mischief · expert ragebaiting',
    strengths: 'Adaptability, humour, resourcefulness',
    flaw: 'Saying “trust me” immediately before a questionable decision.',
  },
  {
    name: 'Hephaestus',
    symbol: '⚒',
    cabin: 9,
    color: '#e5a968',
    description:
      'You build the things other people only imagine. Your care shows up in small repairs and impossible solutions.',
    powers: 'Forgecraft · enchanted inventions · cuddle-machine engineering',
    strengths: 'Patience, practical love, persistence',
    flaw: 'Trying to fix feelings with a screwdriver.',
  },
  {
    name: 'Demeter',
    symbol: '❀',
    cabin: 4,
    color: '#b3cd8d',
    description:
      'You help good things grow. People become softer, safer, and a little more themselves around you.',
    powers: 'Bloomcalling · hearth magic · emergency snack growth',
    strengths: 'Nurturing, steadiness, generosity',
    flaw: 'Adopting every sad plant and every sad person.',
  },
  {
    name: 'Dionysus',
    symbol: '❦',
    cabin: 12,
    color: '#c7a5df',
    description:
      'You know that joy is serious business. You make space for weirdness, laughter, and the glorious mess of being alive.',
    powers: 'Revelry · illusion · turning awkwardness into a party',
    strengths: 'Spontaneity, acceptance, infectious joy',
    flaw: 'Calling complete chaos “a vibe”.',
  },
  {
    name: 'Hades',
    symbol: '♜',
    cabin: 13,
    color: '#b1a6dc',
    description:
      'You keep your promises in the quiet places. Your trust is rare, your love deep, and your humour exquisitely dry.',
    powers: 'Shadowwalking · gemcraft · unwavering loyalty',
    strengths: 'Depth, integrity, quiet devotion',
    flaw: 'Brooding dramatically when a simple hug would work.',
  },
];
export type QuizOption = { text: string; weights: number[] };
export type QuizQuestion = { question: string; options: QuizOption[] };
const q = (question: string, opts: [string, number, number][]): QuizQuestion => ({
  question,
  options: opts.map(([text, a, b]) => ({
    text,
    weights: gods.map((_, i) => (i === a ? 3 : i === b ? 2 : 0)),
  })),
});
export const quiz: QuizQuestion[] = [
  q('A mysterious package arrives at your cabin. It is humming. You…', [
    ['Check who might be missing it before touching it.', 8, 4],
    ['Work out the pattern in the hum.', 2, 7],
    ['Open it outside. Adventure has arrived.', 6, 5],
    ['Listen: perhaps it is trying to tell you something.', 3, 10],
  ]),
  q('Your quest partner freezes halfway across a rope bridge. What happens next?', [
    ['I stay beside them, for as long as it takes.', 1, 8],
    ['I make them laugh, then we take one step.', 6, 9],
    ['I find a safer route using what we have.', 7, 2],
    ['I tell them I believe in them. Loudly.', 0, 4],
  ]),
  q('One free afternoon at camp. Where do you disappear?', [
    ['A quiet corner with someone I trust.', 10, 4],
    ['Somewhere with a project and no instructions.', 7, 2],
    ['Wherever the music and terrible dancing are.', 9, 3],
    ['Beyond the path, just to see what is there.', 1, 6],
  ]),
  q('Your cabin wins a surprise prize. You choose…', [
    ['A feast everyone can come to.', 8, 9],
    ['A secret passage to anywhere.', 6, 10],
    ['A chance to learn from a legendary hero.', 2, 5],
    ['A night beneath a sky that tells stories.', 3, 0],
  ]),
  q('Someone underestimates your partner. Your response?', [
    ['A very calm, devastatingly precise correction.', 2, 10],
    ['Stand up for them immediately.', 5, 0],
    ['Remind my partner who they are in private.', 4, 8],
    ['Let our next achievement do the talking.', 7, 1],
  ]),
  q('A magic mirror shows your happiest future. What catches your eye?', [
    ['The people gathered around our table.', 8, 4],
    ['All the places we have been together.', 6, 1],
    ['Something beautiful we made ourselves.', 7, 3],
    ['The fearless person I have become.', 0, 5],
  ]),
  q('A monster blocks the road but looks utterly exhausted. You…', [
    ['Ask what is wrong. There might be another story.', 4, 8],
    ['Study what it is protecting.', 2, 10],
    ['Offer a distraction and slip past.', 6, 9],
    ['Face it honestly and offer a fair bargain.', 5, 0],
  ]),
  q('Your partner has had a terrible day. Your instinct?', [
    ['Make their favourite comfort food.', 8, 7],
    ['Listen without trying to fill the silence.', 10, 1],
    ['Find one ridiculous thing to laugh about.', 9, 6],
    ['Make a little surprise just for them.', 3, 4],
  ]),
  q('The Oracle offers you a gift. You pick…', [
    ['The courage to begin again.', 0, 5],
    ['The ability to hear what is left unsaid.', 1, 4],
    ['The wisdom to choose the right question.', 2, 10],
    ['The skill to make broken things beautiful.', 7, 3],
  ]),
  q('Your ideal victory celebration includes…', [
    ['A truly chaotic group photograph.', 9, 6],
    ['A quiet “we did it” and a very long hug.', 4, 10],
    ['Watching the sunrise after an impossible night.', 3, 1],
    ['Planning the next impossible thing.', 0, 2],
  ]),
  q('What would your friends secretly recruit you for?', [
    ['Turning a disaster into a workable plan.', 2, 7],
    ['Being brave when everyone is scared.', 5, 0],
    ['Making someone feel they belong.', 8, 4],
    ['Making a boring day legendary.', 6, 9],
  ]),
  q('You can leave one thing at camp for future demigods. It is…', [
    ['A map with the dangerous parts marked.', 1, 2],
    ['A garden that always has something to share.', 8, 3],
    ['A box of stories, jokes, and terrible advice.', 9, 6],
    ['A promise carved into stone: you are not alone.', 10, 5],
  ]),
  q('On a quest, which small moment means the most?', [
    ['Their hand finding mine without looking.', 4, 1],
    ['The first time our impossible plan works.', 7, 2],
    ['Laughing so hard we forget to be afraid.', 9, 3],
    ['Knowing I would choose them again.', 10, 0],
  ]),
];
export function claim(answers: number[], questions = quiz): God {
  const totals = gods.map(() => 0);
  questions.forEach((q, i) =>
    q.options[answers[i]]?.weights.forEach((w, j) => {
      totals[j] += w;
    }),
  );
  return gods[totals.indexOf(Math.max(...totals))];
}
export type Trivia = { question: string; options: string[]; answer: number; explanation: string };
export const trivia: Trivia[] = [
  {
    question: 'At the beginning of the 2010 film, which museum teacher turns out to be a Fury?',
    options: ['Mrs Dodds', 'Mr Brunner', 'Gabe', 'Luke'],
    answer: 0,
    explanation: 'Mrs Dodds attacks Percy during the museum trip.',
  },
  {
    question: 'What is Mr Brunner’s true identity?',
    options: ['A satyr', 'Chiron, a centaur', 'Hermes in disguise', 'A cyclops'],
    answer: 1,
    explanation: 'Mr Brunner is Chiron, the centaur who trains demigods.',
  },
  {
    question: 'Who is Annabeth’s divine parent?',
    options: ['Hera', 'Artemis', 'Athena', 'Aphrodite'],
    answer: 2,
    explanation: 'Annabeth is a daughter of Athena.',
  },
  {
    question: 'What everyday object transforms into Percy’s sword?',
    options: ['A watch', 'A pen', 'A key', 'A necklace'],
    answer: 1,
    explanation: 'Chiron gives Percy a pen that becomes a sword.',
  },
  {
    question: 'Why does Percy set out for the Underworld?',
    options: [
      'To find a new cabin',
      'To rescue his mother',
      'To steal the Fleece',
      'To visit a casino',
    ],
    answer: 1,
    explanation: 'Hades has taken Sally; Percy wants to bring her back.',
  },
  {
    question: 'What do the trio collect to escape the Underworld?',
    options: ['Three green pearls', 'Four silver coins', 'A golden apple', 'An enchanted sail'],
    answer: 0,
    explanation: 'The film quest takes them to three locations for Persephone’s pearls.',
  },
  {
    question: 'Where do they find a pearl in Nashville?',
    options: ['A recording studio', 'The Parthenon replica', 'A train station', 'A riverboat'],
    answer: 1,
    explanation: 'A pearl is on the crown of the Athena statue in Nashville’s Parthenon.',
  },
  {
    question: 'What defeats the Hydra in the film?',
    options: ['A lightning strike', 'A bronze net', 'Medusa’s severed head', 'A flood'],
    answer: 2,
    explanation: 'Grover uses Medusa’s head to turn the Hydra to stone.',
  },
  {
    question: 'What makes the trio lose track of time in Las Vegas?',
    options: [
      'A magical hourglass',
      'Lotus flowers at the casino',
      'A dream from Zeus',
      'Hermes’s shoes',
    ],
    answer: 1,
    explanation: 'The lotus flowers keep casino guests distracted while days pass.',
  },
  {
    question: 'Where is Zeus’s lightning bolt concealed?',
    options: [
      'Inside Luke’s shield',
      'Inside a pearl',
      'In Grover’s pipes',
      'Under Athena’s statue',
    ],
    answer: 0,
    explanation: 'The bolt is hidden inside the shield Luke gave Percy.',
  },
  {
    question: 'Who stays behind when there are too few pearls?',
    options: ['Sally', 'Annabeth', 'Percy', 'Grover'],
    answer: 3,
    explanation: 'Grover stays behind so Sally can leave with Percy and Annabeth.',
  },
  {
    question: 'Who is revealed to be the lightning thief?',
    options: ['Chiron', 'Luke', 'Grover', 'Poseidon'],
    answer: 1,
    explanation: 'Luke stole the bolt to turn the gods against each other.',
  },
];
export const seaTrivia: Trivia[] = [
  {
    question: 'Who is Tyson to Percy?',
    options: ['His half-brother', 'His teacher', 'His uncle', 'His cabin counsellor'],
    answer: 0,
    explanation: 'Tyson is also a son of Poseidon.',
  },
  {
    question: 'What threatens the camp’s magical protection?',
    options: ['A broken trident', 'Thalia’s poisoned tree', 'A missing chariot', 'A stolen sword'],
    answer: 1,
    explanation: 'Poisoning Thalia’s tree weakens the camp barrier.',
  },
  {
    question: 'Which magical object can heal the tree?',
    options: ['The Golden Fleece', 'Zeus’s shield', 'A lotus flower', 'Hermes’s sandals'],
    answer: 0,
    explanation: 'The quest is to recover the Golden Fleece.',
  },
  {
    question: 'Who guards the Fleece on the island?',
    options: ['Medusa', 'Polyphemus', 'Chiron', 'Atlas'],
    answer: 1,
    explanation: 'Polyphemus is the cyclops guarding the Fleece.',
  },
];
export const bingoEvents = [
  'Percy makes a reckless decision',
  'Annabeth saves the situation',
  'Grover panics',
  'A magical weapon appears',
  'Someone mentions a prophecy',
  'A monster attacks',
  'Percy uses water',
  'Someone makes a sarcastic comment',
  'Greek mythology gets questionable',
  'Someone nearly dies',
  'A god appears',
  'Someone gives cryptic advice',
  'An extremely dramatic entrance',
  'A suspiciously convenient escape',
  'Friendship saves the day',
  'Someone ignores good advice',
  'A beautiful ancient building',
  'A very questionable plan',
  'Someone says “Percy” urgently',
  'A magical creature appears',
  'The soundtrack gets heroic',
  'Someone looks profoundly confused',
  'A parent causes a problem',
  'A promise is made',
];
export const romanticQuestions = [
  'What is your favourite memory of us?',
  'What is one small thing your partner does that you secretly love?',
  'What adventure would you like us to experience together?',
  'What would you tell your partner if you were reunited right now?',
  'What is your favourite ridiculous thing about our relationship?',
];
export const defaultMessages = [
  'Unlimited hugs. No expiry date. Redeemable the moment we reunite.',
  'Being your Chipku is my favourite full-time occupation.',
  'Professional ragebaiting. Amateur attempts at staying mad at you.',
  'Next quest: a new city, two terrible navigators, and your hand in mine.',
  'Every goodbye is one day closer to our next airport hug.',
  'In our little squirrel and chick universe, you are always home.',
  'A slow morning together. No time zones. No countdown to goodbye.',
  'I promise to keep choosing our adventures, especially the ordinary ones.',
];
export const riddles = [
  {
    question:
      'I can fill a room without taking up any space. A single candle can invite me in. What am I?',
    answer: 'light',
    hints: [
      'Think about what changes when you open the curtains.',
      'It is the opposite of darkness.',
    ],
  },
  {
    question:
      'Three chests stand in the temple. Exactly one inscription is true. A: “The key is in B.” B: “The key is not in B.” C: “The key is not in A.” Which chest holds the key?',
    answer: 'a',
    hints: [
      'The statements on A and B are opposites, so one is already true.',
      'C must be false. What does that tell you about A?',
    ],
  },
  {
    question:
      'Two demigods have 3 and 5 drachmas. A third has none. They share a feast costing all 8 drachmas equally. The third repays 8 drachmas for their portion. How many should the demigod who paid 3 receive?',
    answer: '1',
    hints: [
      'Each person consumed 8/3 drachmas worth of feast.',
      'The first contributed 1/3 extra; the second contributed 7/3 extra. Divide the repayment in that ratio.',
    ],
  },
];
export const weaponOptions = [
  'Celestial bronze squirrel sword',
  'Trident of questionable decisions',
  'Bow of devastating compliments',
  'Shield of emotional damage immunity',
  'Spear of professional ragebaiting',
];
export const abilityOptions = [
  'Infinite Hug Attack',
  'Uncontrollable Cuteness',
  'Emotional Damage Immunity',
  'Emergency Cuddle Summoning',
  'Professional Ragebaiting',
];
export const flawOptions = [
  'Excessive chipkuness',
  'Cannot resist a cute face',
  'Competitive about absolutely everything',
  'One more episode syndrome',
  'Legendary Ragebaiter',
];
export const titleOptions = [
  'Professional Chipku',
  'Supreme Chickni',
  'Legendary Ragebaiter',
  'Keeper of the Stolen Heart',
  'Defender of the Cuddle Realm',
];
export function seededCard(seed: string) {
  let n = 2166136261;
  for (const c of seed) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  const a = bingoEvents.map((_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    const j = n % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, 16);
}
export function bingoLines(marked: number[]) {
  const m = new Set(marked);
  const lines = [
    ...Array.from({ length: 4 }, (_, r) => [0, 1, 2, 3].map((c) => r * 4 + c)),
    ...Array.from({ length: 4 }, (_, c) => [0, 1, 2, 3].map((r) => r * 4 + c)),
    [0, 5, 10, 15],
    [3, 6, 9, 12],
  ];
  return lines.filter((l) => l.every((i) => m.has(i))).length;
}
