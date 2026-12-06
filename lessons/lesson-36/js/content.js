/* ════════════════════════════════════════════════════════════════════
   LESSON 36 · THE GAME THAT BECAME REAL — увесь зміст уроку
   Тільки дані (без інтерфейсу). Відповіді й Teacher Notes живуть лише тут
   і на сторінці вчителя; join.html (сторінка учня) цей файл НЕ завантажує.
   ════════════════════════════════════════════════════════════════════ */
window.L36 = (function () {
const L = {};

L.meta = {
  n: 36, title: 'The Game That Became Real', tagline: 'What if life suddenly became a video game?',
  sub: 'Lesson 36 · Revision (34–35) · Gaming vocabulary + Advanced Conditionals',
  storageKey: 'lesson36-v1', liveChannel: 'ak-l36', targetMin: 30
};

/* ── 16 слів з Lesson 34 ── */
L.vocab = [
  { id: 'perseverance', w: 'perseverance', d: 'The ability to keep trying when something is difficult.', ua: 'наполегливість', ex: 'Perseverance helped her complete the final level.', ev: 2, re: 'perseverance' },
  { id: 'glitch', w: 'glitch', d: 'A small error in a game or system.', ua: 'збій, баг', ex: 'A glitch made my character disappear.', ev: 1, re: 'glitch(?:es)?' },
  { id: 'revive', w: 'revive', d: 'Bring a character back into the game.', ua: 'оживити, відновити', ex: 'My teammate revived my character.', ev: 5, re: 'reviv(?:e|es|ed|ing)' },
  { id: 'noob', w: 'noob', d: 'A new or inexperienced player. Informal; sometimes insulting.', ua: 'новачок, нуб', ex: 'Everyone is a noob when they start.', ev: 2, re: 'noobs?' },
  { id: 'rage-quit', w: 'rage quit', d: 'Stop playing because you are angry.', ua: 'вийти з гри через злість', ex: 'He rage quit after losing the match.', ev: 1, re: 'rage[- ]quit(?:s|ting)?' },
  { id: 'gamer-tag', w: 'gamer tag', d: 'A player’s username.', ua: 'ігровий нікнейм', ex: 'My gamer tag is ShadowWolf.', ev: 2, re: 'gamer tags?' },
  { id: 'lag', w: 'lag', d: 'A delay in the game’s response.', ua: 'затримка, лаг', ex: 'I couldn’t move because of lag.', ev: 1, re: 'lag(?:s|gy|ging)?' },
  { id: 'mayhem', w: 'mayhem', d: 'A situation full of chaos.', ua: 'хаос, безлад', ex: 'There was complete mayhem in the game.', ev: 3, re: 'mayhem' },
  { id: 'sore-loser', w: 'sore loser', d: 'Someone who reacts badly when they lose.', ua: 'той, хто не вміє програвати', ex: 'Don’t be a sore loser!', ev: 5, re: 'sore losers?' },
  { id: 'bluff', w: 'bluff', d: 'Make others believe something that is not true.', ua: 'блефувати', ex: 'He bluffed about his cards.', ev: 4, re: 'bluff(?:s|ed|ing)?' },
  { id: 'take-turns', w: 'take turns', d: 'Do something one after another.', ua: 'робити по черзі', ex: 'We need to take turns.', ev: 3, re: '(?:take|takes|took|taking|taken) turns' },
  { id: 'team-up', w: 'team up', d: 'Join others to work together.', ua: 'об’єднатися в команду', ex: 'Let’s team up to finish the quest.', ev: 5, re: 'team(?:s|ed|ing)? up' },
  { id: 'draw-a-card', w: 'draw a card', d: 'Take a card from a deck.', ua: 'витягнути картку', ex: 'Draw a card and read your mission.', ev: 3, re: '(?:draw|draws|drew|drawing|drawn) (?:a|one) (?:bad |mystery )?card' },
  { id: 'roleplay', w: 'roleplay', d: 'Act as a different character.', ua: 'грати роль персонажа', ex: 'We roleplay as detectives.', ev: 4, re: 'role-?play(?:s|ed|ing)?' },
  { id: 'deck', w: 'deck', d: 'A set of playing cards.', ua: 'колода карт', ex: 'Shuffle the deck before playing.', ev: 4, re: 'decks?' },
  { id: 'roll-the-dice', w: 'roll the dice', d: 'Throw dice to get a random number.', ua: 'кидати кубики', ex: 'Roll the dice to move forward.', ev: 3, re: '(?:roll|rolls|rolled|rolling) the dice' }
];

/* ── 7 розділів основного уроку ── */
L.chapters = [
  { id: 'c0', n: 0, name: 'Player Lobby', act: 'Setup' },
  { id: 'c1', n: 1, name: 'The Mysterious Controller', act: 'Story & Warm-up', min: 2 },
  { id: 'c2', n: 2, name: 'Welcome to Game Mode', act: 'Vocabulary', min: 4 },
  { id: 'c3', n: 3, name: 'A Message from the Game Master', act: 'Listening', min: 4 },
  { id: 'c4', n: 4, name: 'Reality Repair Console', act: 'Grammar', min: 6 },
  { id: 'c5', n: 5, name: 'Would You Keep This Rule?', act: 'Speaking & Voting', min: 4 },
  { id: 'c6', n: 6, name: 'Three Impossible Situations', act: 'Breakout & Team Reports', min: 9 },
  { id: 'c7', n: 7, name: 'The Final Choice', act: 'Ending', min: 1 }
];

/* ── екрани: id стабільні; sec — орієнтовний час сюжетної частини (без завдань) ── */
L.screens = [
  { id: 'lobby',          ch: 'c0', t: 'Player Lobby',                 img: 'cover',             sec: 0 },
  { id: 'c1-strange',     ch: 'c1', t: '1.1 Something Strange',        img: 'controller',        sec: 40 },
  { id: 'c1-activated',   ch: 'c1', t: '1.2 Reality Has Changed',      img: 'reality-activated', sec: 25 },
  { id: 'c1-warmup',      ch: 'c1', t: '1.2 Warm-up',                  img: 'reality-activated', sec: 15, stage: 'warmup' },
  { id: 'c2-map',         ch: 'c2', t: '2.1 Explore the New World',    img: 'reality-activated', sec: 15 },
  { id: 'c2-events',      ch: 'c2', t: '2.2 World Events',             img: 'bus-glitch',        sec: 75, stage: 'vocab' },
  { id: 'c3-transmission',ch: 'c3', t: '3.1 Incoming Transmission',    img: 'game-master',       sec: 15 },
  { id: 'c3-gist',        ch: 'c3', t: '3.2 Listening · The Warning',  img: 'game-master',       sec: 65 },
  { id: 'c3-details',     ch: 'c3', t: '3.2 Second Listening',         img: 'game-master',       sec: 50, stage: 'listening' },
  { id: 'c4-console',     ch: 'c4', t: '4.1 The Broken System',        img: 'repair-console',    sec: 20 },
  { id: 'c4-timemachine', ch: 'c4', t: '4.2 Conditional Time Machine', img: 'repair-console',    sec: 50 },
  { id: 'c4-repair',      ch: 'c4', t: '4.3 Repair the Rules',         img: 'repair-console',    sec: 15, stage: 'grammar' },
  { id: 'c5-settings',    ch: 'c5', t: '5.1 World Settings',           img: 'world-settings',    sec: 20 },
  { id: 'c5-vote',        ch: 'c5', t: '5.2 Keep It or Remove It?',    img: 'world-settings',    sec: 20, stage: 'speaking' },
  { id: 'c6-challenge',   ch: 'c6', t: '6.1 The Final Challenge',      img: 'final-challenge',   sec: 20 },
  { id: 'c6-teams',       ch: 'c6', t: '6.2 Mission Instructions',     img: 'final-challenge',   sec: 30 },
  { id: 'c6-breakout',    ch: 'c6', t: '6.2 Breakout · 5 minutes',     img: 'final-challenge',   sec: 300 },
  { id: 'c6-report',      ch: 'c6', t: '6.3 Share Your Decisions',     img: 'team-report',       sec: 90, perTeam: true },
  { id: 'c6-results',     ch: 'c6', t: '6.4 The Challenge Results',    img: 'team-report',       sec: 25 },
  { id: 'c7-portals',     ch: 'c7', t: '7.1 The Future of Reality',    img: 'final-portals',     sec: 15 },
  { id: 'c7-choose',      ch: 'c7', t: '7.2 Choose Your Ending',       img: 'final-portals',     sec: 30 },
  { id: 'c7-ending',      ch: 'c7', t: '7.2 The Ending',               img: 'ending-hybrid',     sec: 20 },
  { id: 'c7-complete',    ch: 'c7', t: '7.3 Mission Complete',         img: 'mission-complete',  sec: 15 },
  { id: 'zone',           ch: 'zone', t: 'Game Zone',                  img: 'reality-activated', sec: 0 }
];

/* ── Розділ 1 ── */
L.c1 = {
  strange: [
    { who: 'leo', t: 'Mia, look what I found! It’s some kind of gaming controller.' },
    { who: 'mia', t: 'Where did you get it?' },
    { who: 'leo', t: 'I found it in an old box. It has only one button.' },
    { who: 'mia', t: 'What does it say?' },
    { who: 'leo', t: 'Real Life — Game Mode. What if we pressed it?' },
    { who: 'mia', t: 'Leo, don’t even think about it!' },
    { who: 'leo', t: 'Come on! What’s the worst that could happen?' }
  ],
  decision: { q: 'Should Leo press the button?', opts: [{ id: 'press', l: 'A', t: 'Press it!' }, { id: 'nopress', l: 'B', t: 'Don’t touch it!' }] },
  branch: {
    press: [
      { who: 'leo', t: 'Great! Let’s see what happens!' },
      { who: 'sys', t: 'Game Mode activated.' }
    ],
    nopress: [
      { who: 'leo', t: 'Okay, okay. I’ll leave it alone.' },
      { who: 'mia', t: 'Leo! Why is the button flashing?!' },
      { who: 'sys', t: 'Automatic activation initiated.' }
    ]
  },
  activated: [
    { who: 'mia', t: 'Leo... why is there a gamer tag above your head?' },
    { who: 'leo', t: 'Wait! I’ve just got 10 XP for opening the door!' },
    { who: 'mia', t: 'And look at the street! Everything has changed!' },
    { who: 'leo', t: 'This is amazing! Real life is a video game!' },
    { who: 'mia', t: 'Or a complete disaster.' }
  ],
  warmupInstruction: 'Imagine that real life has become a video game. Answer your question.',
  warmupEnd: [
    { who: 'leo', t: 'I think we’re going to have a lot of fun!' },
    { who: 'mia', t: 'Maybe. But first, we need to understand the rules of this world.' },
    { who: 'sys', t: 'NEW MISSION — EXPLORE THE WORLD.' }
  ]
};

/* ── Розділ 2: п’ять подій міста ── */
L.events = [
  { n: 1, id: 'bus', loc: 'Bus stop', icon: '🚌', img: 'bus-glitch', title: 'The Lagging Bus', x: 14, y: 62,
    text: 'There was a terrible glitch at the bus stop. The bus moved a few metres and then froze because of lag. One passenger got angry and decided to rage quit the transport quest.',
    q: 'Why did the passenger give up?', a: 'The bus kept freezing because of lag, and the passenger got angry.',
    words: ['glitch', 'lag', 'rage-quit'] },
  { n: 2, id: 'school', loc: 'School', icon: '🏫', img: 'school-noob', title: 'The New Player', x: 36, y: 34,
    text: 'A new student has the gamer tag UltimateHero, but he’s a complete noob. He keeps failing his quests. Luckily, he has enough perseverance to keep trying.',
    q: 'Why hasn’t the new player given up?', a: 'He has perseverance. He keeps trying even when things are difficult.',
    words: ['gamer-tag', 'noob', 'perseverance'] },
  { n: 3, id: 'shop', loc: 'Supermarket', icon: '🛒', img: 'shopping-mayhem', title: 'Shopping Mayhem', x: 58, y: 66,
    text: 'Customers must roll the dice to move forward in the queue and draw a card before paying. But nobody wants to take turns, so there’s complete mayhem.',
    q: 'What is causing the chaos?', a: 'People don’t want to take turns.',
    words: ['roll-the-dice', 'draw-a-card', 'take-turns', 'mayhem'] },
  { n: 4, id: 'park', loc: 'City park', icon: '🌳', img: 'park-cards', title: 'The Secret Card Game', x: 74, y: 30,
    text: 'People can now roleplay as different characters in the park. Each player receives a deck of cards. Some players bluff about the cards they have.',
    q: 'How are some players trying to trick the others?', a: 'They bluff about the cards they have.',
    words: ['roleplay', 'deck', 'bluff'] },
  { n: 5, id: 'arena', loc: 'Sports arena', icon: '🏟️', img: 'sports-team', title: 'The Second Chance', x: 88, y: 60,
    text: 'Players must team up to complete a challenge. They can revive eliminated characters, but one sore loser refuses to help anyone after losing.',
    q: 'Why is the team having problems?', a: 'One player is a sore loser and refuses to help the team.',
    words: ['team-up', 'revive', 'sore-loser'] }
];
L.c2 = {
  instruction: 'Read the event. Explain what’s happening. Answer the question.',
  mapIntro: 'The city has turned into a game world. Five locations have new rules. Open each one.',
  end: [
    { who: 'leo', t: 'Okay... maybe turning real life into a game wasn’t the best idea.' },
    { who: 'mia', t: 'People are confused, the city is full of glitches, and things are getting worse!' },
    { who: 'leo', t: 'What if we just turned Game Mode off?' },
    { who: 'mia', t: 'I don’t think it’s that simple.' },
    { who: 'sys', t: 'INCOMING TRANSMISSION FROM GAME MASTER.' }
  ]
};

/* ── Розділ 3: аудіо Game Master ── */
L.listening = {
  instruction: 'Listen to the Game Master’s message. Find out what went wrong and how to fix it.',
  /* таймкоди абзаців у audio/game-master.mp3 (сек) — для підсвічування транскрипту й перемотки */
  paras: [
    { at: 0.0,   t: 'Attention, players! Welcome to Game Mode.' },
    { at: 3.54,  t: 'At first, everything seemed fun. You could earn XP for everyday activities, complete quests and unlock new abilities.' },
    { at: 12.43, t: 'However, some game rules are causing serious problems. People are refusing to take turns, and glitches are making everyday life difficult.' },
    { at: 22.6,  t: 'If Leo had read the instructions, he might have avoided these problems. If the controller hadn’t been activated, the world would still be normal now.' },
    { at: 32.9,  t: 'But don’t panic. You can restore reality, provided that you repair the system and complete the final team challenge.' },
    { at: 41.45, t: 'What if you suddenly faced an impossible situation in this new world? Would you know what to do?' },
    { at: 48.21, t: 'Team up, complete your missions and make your final decision. Will you return to normal life or keep some game features?' },
    { at: 56.46, t: 'The choice is yours.' },
    { at: 58.61, t: 'Good luck, players!' }
  ],
  gist: { q: 'What is the Game Master’s main message?', opts: [
    { id: 'A', t: 'Players must defeat a powerful monster.' },
    { id: 'B', t: 'Players must repair the system and complete a final team challenge.' },
    { id: 'C', t: 'Players must collect as many coins as possible.' }], correct: 'B' },
  icq: [
    ['Do you need to understand every word?', 'No.'],
    ['Are you listening for your specific answer?', 'Yes.'],
    ['Do you need to write a long answer?', 'No.']
  ],
  end: [
    { who: 'leo', t: 'So we can actually fix this?' },
    { who: 'mia', t: 'Yes, but we need to repair the system first.' },
    { who: 'leo', t: 'How are we supposed to do that?' },
    { who: 'gm', t: 'Access the Reality Repair Console. Your next mission is ready.' },
    { who: 'sys', t: 'NEW MISSION UNLOCKED — REPAIR THE REALITY SYSTEM.' }
  ]
};

/* ── Розділ 4: граматика ── */
L.c4 = {
  console: [
    { who: 'mia', t: 'Look! The system controls different versions of reality.' },
    { who: 'leo', t: 'So we can see what might happen, what could happen and what could have happened?' },
    { who: 'mia', t: 'Exactly! But some of the instructions are broken.' },
    { who: 'gm', t: 'Repair the instructions to unlock your next mission.' }
  ],
  tabs: [
    { k: 'F', name: 'First Conditional', color: '#3B82F6', meaning: 'A real future possibility.', structure: ['Present simple', 'will / can / may + verb'],
      ex: 'As long as we repair the system, we can restore reality.', hl: ['As long as we repair the system', 'we can restore reality'],
      line: ['NOW', 'REAL FUTURE'], ccq: 'Is it possible to repair the system?', ccqA: 'Yes.' },
    { k: 'S', name: 'Second Conditional', color: '#8B5CF6', meaning: 'An imaginary present or future situation.', structure: ['Past simple', 'would / could / might + verb'],
      ex: 'Suppose you had three lives. What would you do?', hl: ['Suppose you had three lives', 'What would you do?'],
      line: ['IMAGINARY NOW', 'IMAGINARY RESULT'], ccq: 'Do you really have three lives?', ccqA: 'No. We’re imagining the situation.' },
    { k: 'T', name: 'Third Conditional', color: '#FACC15', meaning: 'Imagine a different past.', structure: ['Past perfect', 'would / could / might have + V3'],
      ex: 'If Leo had read the instructions, he could have avoided the glitch.', hl: ['If Leo had read the instructions', 'he could have avoided the glitch'],
      line: ['IMAGINARY PAST', 'IMAGINARY PAST RESULT'], ccq: 'Did Leo read the instructions?', ccqA: 'No.' },
    { k: 'M', name: 'Mixed Conditional', color: '#22C55E', meaning: 'An imagined past change with a result now.', structure: ['Past perfect', 'would / could / might + verb'],
      ex: 'If the controller hadn’t been activated, life would be normal now.', hl: ['If the controller hadn’t been activated', 'life would be normal now'],
      line: ['IMAGINARY PAST', 'RESULT NOW'], ccq: 'When did the activation happen? When is the result?', ccqA: 'The activation happened in the past. The result is now.' }
  ],
  /* приклад «з нашої історії» — залежить від рішення в 1.1 */
  story: {
    press: 'If Leo hadn’t pressed the button, Game Mode wouldn’t have started.',
    nopress: 'Even if Leo hadn’t touched the button, the controller would still have activated itself.'
  },
  conj: [
    { w: 'as long as', m: 'only if this is true', ex: 'As long as we work together, we can repair the system.' },
    { w: 'provided that', m: 'only if this condition happens', ex: 'Provided that everyone follows the rules, the game will be fair.' },
    { w: 'on condition that', m: 'this is a necessary condition (formal)', ex: 'You can unlock the ability on condition that you use it responsibly.' },
    { w: 'suppose / supposing', m: 'imagine this situation', ex: 'Suppose the system crashes tomorrow. What will we do? · Suppose you had perfect memory. What would you do?' },
    { w: 'even if', m: 'the result doesn’t change', ex: 'Even if I lost all my XP, I wouldn’t give up.' },
    { w: 'what if', m: 'a question about a possible or imaginary situation', ex: 'What if everyone could teleport? · What if Leo had never found the controller?' }
  ],
  conjNote: 'Suppose, supposing, even if and what if can be used with different conditionals. The tense depends on the time and on whether the situation is real or imaginary.',
  modules: ['Time Limit', 'Extra Lives', 'Undo the Mistake', 'Normal Reality', 'Multiplayer Access'],
  done: [
    { who: 'sys', t: 'REALITY REPAIR COMPLETED.' },
    { who: 'leo', t: 'We did it! Everything is working again!' },
    { who: 'mia', t: 'Wait... Look at this! We can actually change the rules of reality.' },
    { who: 'leo', t: 'You mean we could keep some of the game features?' },
    { who: 'gm', t: 'Correct. But be careful. Every rule has consequences.' }
  ]
};

/* ── Розділ 5 ── */
L.c5 = {
  intro: [
    { who: 'leo', t: 'Imagine getting XP for doing homework! That would be awesome!' },
    { who: 'mia', t: 'Maybe. But what if people started doing everything just to get points?' },
    { who: 'leo', t: 'Hmm... Good point.' },
    { who: 'gm', t: 'Players, it’s time to decide which features are worth keeping.' }
  ],
  instruction: 'Read the rule. Vote: keep it or remove it. Explain your choice using a conditional sentence.',
  phrases: ['I’d definitely keep it.', 'I’d rather remove it.', 'That sounds fun, but...', 'It could cause problems.', 'What could go wrong?', 'I agree with you.', 'I’m not so sure about that.', 'What do you think?'],
  pass: [
    'Student 1: I’d keep the XP system. If people earned XP for studying, they might study more. What do you think?',
    'Student 2: I agree, but even if people earned XP, some of them would still dislike homework.'
  ],
  end: [
    { who: 'leo', t: 'Wow! Some of these features could actually make life better.' },
    { who: 'mia', t: 'As long as we use them responsibly.' },
    { who: 'gm', t: 'You have repaired the system and explored the world settings.' },
    { who: 'leo', t: 'So what’s next?' },
    { who: 'gm', t: 'Your final team challenge. Let’s see how you would deal with some impossible situations.' },
    { who: 'mia', t: 'Players, get ready. This is your last mission!' }
  ]
};

/* ── Розділ 6: Three Impossible Situations ── */
L.c6 = {
  intro: [
    { who: 'leo', t: 'Living in a video game sounds pretty awesome!' },
    { who: 'mia', t: 'Really? What if something unexpected happened?' },
    { who: 'leo', t: 'Like what?' },
    { who: 'gm', t: 'It’s time to find out.' },
    { who: 'mia', t: 'Oh no... What now?' },
    { who: 'gm', t: 'I’ve prepared several unusual situations for you. Some of them might be fun. Others might be difficult.' },
    { who: 'leo', t: 'What do we have to do?' },
    { who: 'gm', t: 'Work in teams. Discuss each situation and decide what you would do.' },
    { who: 'mia', t: 'Players, let’s see how well you’d survive in a video game world!' }
  ],
  mission: ['Read your three situations.', 'Discuss what you would do.', 'Agree on one answer for each situation.', 'Use conditional sentences.', 'Share your decisions with the class.'],
  rules: ['Time: 5 minutes.', 'No writing required.', 'Everyone must speak.'],
  icq: [
    ['How many situations do you have?', 'Three.'], ['Do you need to write anything?', 'No.'], ['Should you discuss your ideas together?', 'Yes.'],
    ['Is there only one correct answer?', 'No.'], ['Does everyone need to speak?', 'Yes.'], ['How much time do you have?', 'Five minutes.']
  ],
  goals: ['One First Conditional (real future): We’ll... as long as... / I’ll... provided that...', 'One Second Conditional: If I had to choose, I would...', 'One Third or Mixed Conditional: If we had..., we could have... / ...we would... now.', 'At least three target words'],
  report: [
    { who: 'gm', t: 'Welcome back, players! Let’s hear your decisions.' },
    { who: 'leo', t: 'I’m really curious about what you’ve chosen!' },
    { who: 'mia', t: 'Remember, there isn’t always one right answer.' }
  ],
  template: ['Our first situation was about...', 'We decided to... because...', 'In our second situation...', 'If we had..., we could have...', 'In our final situation...', 'We’ll... as long as...'],
  examples: {
    A: ['Our first situation was about homework. Even if we could earn 10,000 XP, we would go to the party because spending time with friends is important.',
        'Our second situation was about an embarrassing presentation. If we had prepared better, we could have avoided some mistakes. We would save the replay card for the future.',
        'Our final situation was about a mystery deck. We’ll draw a card as long as the effects disappear after 24 hours.'],
    B: ['Our first situation was about teleportation. If we could teleport anywhere, we would visit our friends, go to school and travel abroad.',
        'Our second situation was about a failed team quest. If the players had taken turns instead of getting angry and deciding to rage quit, they could have completed it.',
        'Our final situation was about exchanging skills. We’ll accept the challenge on condition that we get our original skills back after seven days.']
  },
  peer: ['Did everyone agree?', 'Why did you choose that option?', 'What if something went wrong?', 'Would you change your decision?', 'What was the most difficult choice?'],
  resultsQ: 'Which situation was the most interesting?',
  resultsEnd: [
    { who: 'gm', t: 'Well done, players! You’ve successfully completed the final challenge.' },
    { who: 'leo', t: 'Some of those situations were crazy!' },
    { who: 'mia', t: 'If we hadn’t discussed everything together, we might have made some terrible decisions.' },
    { who: 'leo', t: 'So, what’s going to happen to our world now?' },
    { who: 'gm', t: 'That’s your final decision. Choose your reality.' }
  ]
};

L.situations = [
  { id: 'A1', set: 'A', n: 1, img: 'homework-jackpot', title: 'The Homework Jackpot',
    text: ['Imagine that you can earn 10,000 XP for doing extra homework.', 'With enough XP, you can unlock a special ability. However, you have to spend your entire weekend studying.', 'Your friends have invited you to an amazing party.'],
    q: 'What would you do?', opts: ['A. Do the homework and unlock a special ability.', 'B. Go to the party and enjoy time with friends.'], optNote: 'You can also explain a different solution.',
    disc: ['What would you choose and why?', 'What special ability would make the homework worth it?', 'Would everyone in your team make the same choice?'],
    gram: ['If I had to choose, I would...', 'Even if I could earn 10,000 XP, I would...', 'I’ll do the homework provided that...'],
    words: ['perseverance', 'team-up', 'gamer-tag'],
    ans: ['Even if I could earn 10,000 XP, I would go to the party because spending time with friends is important.', 'If I could unlock teleportation, I would definitely do the homework.', 'I’ll do the homework provided that the reward is really useful.'] },
  { id: 'A2', set: 'A', n: 2, img: 'embarrassing-replay', title: 'The Embarrassing Replay',
    text: ['You gave a presentation at school yesterday. You forgot almost everything, made several mistakes and felt really embarrassed.', 'Today, you discover a special card that lets you replay one moment from the past.', 'But you can only use this card once in your life.'],
    q: 'Would you use the card now or save it for another situation?', opts: ['A. Replay the moment and fix yesterday’s mistake.', 'B. Save the card for the future.'],
    disc: ['Would you use the card?', 'What could you have done differently yesterday?', 'How would you feel now if the presentation had gone well?'],
    gram: ['If I had prepared better, I could have...', 'If my presentation had gone well, I would feel... now.', 'Even if I felt embarrassed, I would...'],
    words: ['perseverance', 'draw-a-card'],
    ans: ['Even if I felt embarrassed, I would save the card for a more important situation.', 'If I had practised more, I could have given a better presentation.', 'If my presentation had gone well, I would feel more confident now.'] },
  { id: 'A3', set: 'A', n: 3, img: 'mystery-deck', title: 'The Mystery Deck',
    text: ['You find a mysterious deck of cards. Each card gives you a special ability for 24 hours.', 'But there is a catch: some cards contain funny disadvantages.'],
    lists: [['Good cards', ['Teleportation.', 'Perfect memory.', 'Super speed.']], ['Bad cards', ['Speak only in rhymes.', 'Walk backwards.', 'Sing every sentence.']]],
    q: 'Would you draw a card or walk away?',
    disc: ['Would you take the risk?', 'Which good ability would you prefer?', 'Which disadvantage would be the funniest?'],
    gram: ['Suppose I drew a bad card. I would...', 'Even if I had to sing every sentence, I would...', 'What if we all drew a card?', 'We’ll draw a card as long as...'],
    words: ['deck', 'draw-a-card', 'bluff'],
    ans: ['Even if I drew a bad card, I would enjoy the experience.', 'If I got perfect memory, I could learn English much faster.', 'Supposing we all drew bad cards, our day would be hilarious.', 'We’ll draw a card as long as the effects disappear after 24 hours.'] },
  { id: 'B1', set: 'B', n: 1, img: 'ultimate-shortcut', title: 'The Ultimate Shortcut',
    text: ['You unlock a special ability that lets you teleport anywhere.', 'However, you can only use it three times a week, and you must choose the trips before the week begins.'],
    lists: [['Suggested destinations', ['School.', 'Home.', 'A holiday destination.', 'Friend’s house.', 'Stadium.', 'Restaurant.']]],
    q: 'Which three trips would you choose?', optNote: 'You can suggest your own destinations.',
    disc: ['Where would you teleport?', 'How would this ability improve your life?', 'Which three trips should your team choose?'],
    gram: ['Supposing we could teleport anywhere, we would...', 'If we could teleport to school, we wouldn’t...', 'As long as we plan carefully, we can...'],
    words: ['team-up', 'roll-the-dice'],
    ans: ['If I could teleport to school, I wouldn’t have to wake up so early.', 'Supposing we could teleport abroad, we would visit our favourite countries.', 'As long as we plan our trips carefully, we can save a lot of time.'] },
  { id: 'B2', set: 'B', n: 2, img: 'lost-achievement', title: 'The Lost Achievement',
    text: ['Yesterday, you and your friends had a chance to complete a special team quest.', 'However, nobody wanted to take turns, two players started arguing, and one player decided to rage quit.', 'Your team failed the quest. Now you cannot unlock a special reward.'],
    q: 'What should your team have done differently?',
    disc: ['Who or what caused the team to fail?', 'What could the players have done differently?', 'How would the situation be different now if they had worked together?'],
    gram: ['If we had teamed up, we could have...', 'Even if we had lost, we shouldn’t have...', 'If we had completed the quest, we would have... now.'],
    words: ['take-turns', 'rage-quit', 'team-up', 'sore-loser', 'perseverance'],
    ans: ['If we had taken turns, we might have completed the quest.', 'Even if we had lost the game, nobody should have got angry.', 'If we had worked together yesterday, we would have access to the reward now.'] },
  { id: 'B3', set: 'B', n: 3, img: 'skill-swap', title: 'The Skill Swap',
    text: ['You discover a feature that lets you instantly become amazing at one skill.', 'However, you must temporarily give up one skill you are already good at for seven days.'],
    lists: [['Suggested skills', ['Music.', 'Sports.', 'Coding.', 'Drawing.', 'Languages.', 'Cooking.']]],
    q: 'Would you accept the challenge? Which skills would you exchange?',
    disc: ['Which skill would you choose?', 'Which skill could you give up for a week?', 'Would the exchange be worth it?'],
    gram: ['If I could master one skill instantly, I would choose...', 'I’ll accept the challenge on condition that...', 'Even if I lost my favourite skill for a week, I would...'],
    words: ['perseverance', 'roleplay'],
    ans: ['If I could master one skill instantly, I would choose programming.', 'I’ll accept the challenge on condition that I get my original skill back after seven days.', 'Even if I couldn’t play football for a week, I would choose to master five languages.'] }
];

/* ── Розділ 7 ── */
L.c7 = {
  portals: [
    { who: 'gm', t: 'Congratulations, players. You have repaired the system and completed the final challenge.' },
    { who: 'leo', t: 'So... are we going back to normal life?' },
    { who: 'mia', t: 'Maybe we don’t have to. Some game features could actually be useful.' },
    { who: 'leo', t: 'What if we kept the best ones?' },
    { who: 'gm', t: 'The final decision belongs to you.' }
  ],
  q: 'Which reality would you choose?',
  options: [
    { id: 'normal', l: 'A', name: 'Normal Reality', d: 'Return to the original world. No game features.', img: 'ending-normal', icon: '🌅' },
    { id: 'game', l: 'B', name: 'Full Game Mode', d: 'Keep the repaired game world and its available mechanics.', img: 'ending-game', icon: '🎮' },
    { id: 'hybrid', l: 'C', name: 'Hybrid Reality', d: 'Keep normal life with three selected game features.', img: 'ending-hybrid', icon: '✨' }
  ],
  endings: {
    normal: { title: 'BACK TO REAL LIFE', img: 'ending-normal', lines: [
      { who: 'leo', t: 'Well... I guess life doesn’t need a scoreboard to be exciting.' },
      { who: 'mia', t: 'Exactly! Real life is already full of challenges and adventures.' },
      { who: 'gm', t: 'Game Mode deactivated. Welcome home, players.' }] },
    game: { title: 'THE WORLD IS YOUR GAME', img: 'ending-game', lines: [
      { who: 'leo', t: 'Yes! Real life is officially a video game!' },
      { who: 'mia', t: 'As long as everyone follows the new rules, we can make it work.' },
      { who: 'gm', t: 'Game Mode permanently activated. Your adventure has just begun.' }] },
    hybrid: { title: 'REALITY UPGRADED', img: 'ending-hybrid', lines: [
      { who: 'leo', t: 'We get to keep the best features? Awesome!' },
      { who: 'mia', t: 'If we hadn’t worked together, we wouldn’t have this amazing world now.' },
      { who: 'gm', t: 'Reality upgraded successfully. Well done, players.' }] }
  },
  reflection: 'If real life became a video game, I would...',
  tagline: 'Every choice changes your world.'
};

/* ── персонажі ── */
L.cast = {
  leo: { name: 'Leo', c: '#3B82F6' },
  mia: { name: 'Mia', c: '#8B5CF6' },
  gm: { name: 'Game Master', c: '#22D3EE' },
  sys: { name: 'System', c: '#FACC15' }
};

/* ── гравці: теги й аватари ── */
L.tags = ['ShadowBolt', 'FireDragon', 'PixelMaster', 'IceHunter', 'GlitchGhost', 'DiceKing', 'NeonWolf', 'QuestHunter', 'CyberFox', 'LevelLegend', 'StormRider', 'NovaBlade', 'TurboOwl', 'CodeNinja'];
L.avatars = ['🐺', '🐉', '🦊', '🤖', '👾', '🦉', '🐯', '🦅', '🐼', '🦈', '🦄', '🐙'];

/* ── XP: 5 місій × 100 ── */
L.xp = [
  { id: 'explore', name: 'World Exploration', stages: ['warmup', 'vocab'] },
  { id: 'transmission', name: 'Game Master Transmission', stages: ['listening'], gist: true },
  { id: 'repair', name: 'Reality Repair', stages: ['grammar'] },
  { id: 'settings', name: 'World Settings', stages: ['speaking'] },
  { id: 'impossible', name: 'Three Impossible Situations', breakout: true }
];
L.levels = [0, 100, 200, 300, 400]; /* 5 рівнів */

/* ── Game Zone ── */
L.roulette = [
  { q: 'What if your homework gave you 1,000 XP?', s: 'If my homework gave me 1,000 XP, I would...', a: 'If my homework gave me 1,000 XP, I would do it more often.' },
  { q: 'Suppose you could teleport anywhere.', s: 'If I could teleport anywhere, I would...', a: 'If I could teleport anywhere, I would visit Japan.' },
  { q: 'You can unlock a new skill only if you practise every day. Use as long as.', s: 'As long as I...', a: 'As long as I practise every day, I can unlock a new skill.' },
  { q: 'Leo didn’t read the instructions and a glitch happened.', s: 'If Leo had...', a: 'If Leo had read the instructions, he could have avoided the glitch.' },
  { q: 'You missed yesterday’s quest and have no bonus points now.', s: 'If I had completed...', a: 'If I had completed yesterday’s quest, I would have bonus points now.' },
  { q: 'Even if you lost all your XP...', s: 'Even if I lost all my XP, I...', a: 'Even if I lost all my XP, I wouldn’t give up.' },
  { q: 'What if everyone had the same gamer tag?', s: 'If everyone had the same gamer tag, it...', a: 'If everyone had the same gamer tag, it would be confusing.' },
  { q: 'You can use a special ability only if you don’t cheat. Use provided that.', s: 'I can use a special ability provided that...', a: 'I can use a special ability provided that I don’t cheat.' },
  { q: 'Your team refused to work together and lost.', s: 'If my team had...', a: 'If my team had worked together, we might have won.' },
  { q: 'You didn’t complete your training and can’t use the ability now.', s: 'If I had completed my training, I...', a: 'If I had completed my training, I could use the ability now.' }
];

L.quiz = [
  { q: 'What does a glitch mean?', o: ['A reward', 'A system error', 'A player', 'A level'], c: 1, why: 'A glitch is a small error in a game or system.' },
  { q: 'A person who gets angry when they lose is a...', o: ['Noob', 'Game master', 'Sore loser', 'Hero'], c: 2, why: 'A sore loser reacts badly when they lose.' },
  { q: 'What does it mean to bluff?', o: ['To give up', 'To pretend something is true', 'To help someone', 'To take turns'], c: 1, why: 'To bluff = to make others believe something that is not true.' },
  { q: 'What is a deck?', o: ['A set of cards', 'A quest', 'A username', 'A reward'], c: 0, why: 'A deck is a set of playing cards.' },
  { q: 'You keep trying even after failing. You show...', o: ['Lag', 'Mayhem', 'Perseverance', 'Roleplay'], c: 2, why: 'Perseverance = you keep trying when something is difficult.' },
  { q: 'As long as you ___ the rules, you can play.', o: ['followed', 'follow', 'will follow', 'would follow'], c: 1, why: 'Real future condition: as long as + present simple.' },
  { q: 'What if you ___ invisible?', o: ['are always', 'will be', 'were', 'have been'], c: 2, why: 'An imaginary situation: what if + past simple (were).' },
  { q: 'Even if I lost, I ___ give up.', o: ['won’t', 'wouldn’t', 'haven’t', 'don’t'], c: 1, why: 'Imaginary situation (lost = past simple) → wouldn’t + verb.' },
  { q: 'If Leo had read the instructions, he ___ the glitch yesterday.', o: ['could avoid', 'will avoid', 'could have avoided', 'can avoid'], c: 2, why: 'Imaginary past → could have + past participle.' },
  { q: 'If the controller hadn’t been activated, life ___ normal now.', o: ['would be', 'would have been', 'had been', 'will be'], c: 0, why: 'Past condition, result now → mixed conditional: would + verb.' }
];

L.aliasRules = 'Explain the word in English without saying the word itself. Other players try to guess it.';

return L;
})();
