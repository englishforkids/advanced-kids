/* ════════════════════════════════════════════════════════════════════
   LESSON 17 · WHO’S CONTROLLING THE SCROLL? — увесь зміст уроку
   Тільки дані (без інтерфейсу). Відповіді й Teacher Notes живуть лише тут
   і на сторінці вчителя; join.html (сторінка учня) цей файл НЕ завантажує.
   Розмітка в текстах: [[фраза]] — підсвітити фразу (без підказки).
   ════════════════════════════════════════════════════════════════════ */
window.L17 = (function () {
const L = {};

L.meta = {
  n: 17, title: 'Who’s Controlling the Scroll?', tagline: 'Help Mia find out who is really controlling the scroll.',
  sub: 'Lesson 17 · Unit 2 · Digital Life · Vocabulary (no grammar)',
  storageKey: 'lesson17-v2', liveChannel: 'ak-l17', targetMin: 30
};

/* ── персонажі ── */
L.cast = {
  mia: { name: 'Mia', c: '#FF8FC7' },
  leo: { name: 'Leo', c: '#5AA9FF' },
  nar: { name: 'Story', c: '#B8FF3D' },
  sys: { name: 'Phone', c: '#FFD84D' }
};
L.avatars = ['🦊', '🐼', '🐙', '🦄', '🐯', '🐸', '🦉', '🐬', '🦁', '🐧', '🐨', '🦖'];
L.tags = [];

/* ── 15 нових виразів (switch off / switch it off — одна картка) + бонус ──
   unlock: на якому екрані відкривається значення (до того лише підсвічування) */
L.vocab = [
  { id: 'go-off', w: 'go off', d: 'Start making a sound (a phone or an alarm).', ua: 'задзвонити / спрацювати', ex: 'My phone went off in the middle of the test.', re: '(?:go|goes|went|gone|going) off', unlock: 'disc1' },
  { id: 'get-pinged', w: 'get pinged', d: 'Receive a notification.', ua: 'отримати сповіщення', ex: 'I get pinged every time someone writes in the class chat.', re: '(?:(?:get|gets|got|getting) )?pinged', unlock: 'disc1' },
  { id: 'pop-up', w: 'pop up', d: 'Suddenly appear on a screen.', ua: 'раптово з’явитися', ex: 'An ad popped up in the middle of my game.', re: '(?:pop|pops|popped|popping) up', unlock: 'disc1' },
  { id: 'stay-plugged-in', w: 'stay plugged in', d: 'Stay connected and know what is happening.', ua: 'залишатися на зв’язку / постійно бути онлайн', ex: 'Leo likes to stay plugged in, so he checks the group chat a lot.', re: '(?:stay|stays|stayed|staying) plugged in', unlock: 'disc1' },
  { id: 'zone-out', w: 'zone out', d: 'Stop paying attention to what is around you.', ua: 'відключитися / перестати звертати увагу', ex: 'Sorry, I zoned out. What did you say?', re: '(?:zone|zones|zoned|zoning) out', unlock: 'disc2' },
  { id: 'get-sucked-in', w: 'get sucked in', d: 'Become so interested that you forget about time.', ua: 'втягнутися', ex: 'I opened YouTube for one video and got sucked in.', re: '(?:(?:get|gets|got|getting) )?sucked in(?:to)?', unlock: 'disc2' },
  { id: 'binge-watch', w: 'binge-watch', d: 'Watch many episodes or videos one after another.', ua: 'дивитися багато серій або відео підряд', ex: 'We binge-watched the whole season at the weekend.', re: 'binge-watch(?:es|ed|ing)?', unlock: 'disc2' },
  { id: 'scroll-guilt', w: 'scroll guilt', d: 'A bad feeling because you spent too much time scrolling.', ua: 'почуття провини через довге гортання стрічки', ex: 'After two hours on TikTok, I had real scroll guilt.', re: 'scroll guilt', unlock: 'disc2' },
  { id: 'freak-out', w: 'freak out over likes', d: 'Become very worried about likes.', ua: 'дуже переживати через лайки', ex: 'Don’t freak out over likes — they’re just numbers.', re: '(?:freak|freaks|freaked|freaking) out(?: over(?: likes| them| it)?)?', unlock: 'disc3' },
  { id: 'get-inside-head', w: 'get inside your head', d: 'Strongly affect the way you think.', ua: 'засісти в голові / сильно впливати на думки', ex: 'Don’t let one mean comment get inside your head.', re: '(?:get|gets|got|getting) inside (?:your|my|his|her|our|their|people’s|people\'s) heads?', unlock: 'disc3' },
  { id: 'turn-into-content', w: 'turn it into content', d: 'Make something into a post, photo, or video.', ua: 'перетворити щось на контент', ex: 'She turns every meal into content.', re: '(?:turn|turns|turned|turning) (?:[\\w’\']+ ){1,3}into content', unlock: 'disc3' },
  { id: 'tune-out', w: 'tune it out', d: 'Stop paying attention to something.', ua: 'перестати звертати увагу / ігнорувати', ex: 'The TV was loud, but I tuned it out.', re: '(?:tune|tunes|tuned|tuning) (?:it |them |him |her |that |the noise )?out', unlock: 'disc3' },
  { id: 'switch-off', w: 'switch off / switch it off', d: 'Turn a device off. (“It” is the thing you turn off.)', ua: 'вимкнути', ex: 'I switch off my phone before bed. / My phone is loud — switch it off!', re: '(?:switch|switches|switched|switching) (?:(?:it|them|the phone|her phone|my phone|his phone|notifications) )?off', unlock: 'micro' },
  { id: 'mute-ads', w: 'mute ads', d: 'Stop the sound from an ad.', ua: 'вимкнути звук реклами', ex: 'I always mute ads when I watch videos.', re: '(?:mute|mutes|muted|muting) (?:the )?ads?', unlock: 'micro' },
  { id: 'plug', w: 'plug something', d: 'Promote or mention something publicly (optional).', ua: 'рекламувати, «просувати» щось', ex: 'He plugged his new channel in the video.', re: 'plug(?:s|ged|ging)? (?:his|her|my|their|a|the) (?:new )?(?:channel|video|song|merch)', unlock: 'micro', extra: true }
];
/* бонус «plug» не входить до основних 15 */
L.coreVocab = L.vocab.filter(v => !v.extra).map(v => v.id);

/* ── 5 виразів минулого розділу (лише швидке повторення) ── */
L.review = [
  { id: 'check-out', w: 'check out', d: 'Look at something interesting.', ua: 'переглянути, глянути' },
  { id: 'be-into', w: 'be into something', d: 'Really like something.', ua: 'захоплюватися чимось' },
  { id: 'live-up', w: 'live up to the hype', d: 'Be as good as people say.', ua: 'виправдати очікування (хайп)' },
  { id: 'get-over', w: 'get over it', d: 'Stop feeling upset about something.', ua: 'оговтатися, пережити' },
  { id: 'back-off', w: 'back off', d: 'Go away; stop bothering me.', ua: 'відчепися, не тисни' }
];

/* ── розділи (5 стадій історії) ── */
L.chapters = [
  { id: 'c0', n: 0, name: 'Teacher Setup', act: 'Setup' },
  { id: 'c1', n: 1, name: 'Trigger', act: 'Opening & Quick Recall', min: 4 },
  { id: 'c2', n: 2, name: 'Notification Attack', act: 'Vocabulary 1', min: 5 },
  { id: 'c3', n: 3, name: 'Scroll Trap', act: 'Vocabulary 2 · Story choice', min: 6 },
  { id: 'c4', n: 4, name: 'Social Pressure', act: 'Vocabulary 3', min: 5 },
  { id: 'c5', n: 5, name: 'Take Back Control', act: 'Listening · Speaking · Mission · Ending', min: 11 }
];

/* ── екрани: sec — орієнтовний час сюжетної частини (без індивідуальних ходів) ── */
L.screens = [
  { id: 'setup',     ch: 'c0', t: 'Teacher Setup',                       img: 'cover',     sec: 0 },
  { id: 'opening',   ch: 'c1', t: '1 · One More Video',                  img: 'night',     sec: 80 },
  { id: 'recall',    ch: 'c1', t: '1 · Quick Recall · Old Posts',        img: 'night',     sec: 5, stage: 'recall' },
  { id: 'ep1',       ch: 'c2', t: '2 · Episode 1 · Notification Attack', img: 'morning',   sec: 40 },
  { id: 'disc1',     ch: 'c2', t: '2 · Vocabulary Discovery 1',          img: 'morning',   sec: 55 },
  { id: 'prac1',     ch: 'c2', t: '2 · Vocabulary Practice 1',           img: 'morning',   sec: 5, stage: 'v1' },
  { id: 'ep2',       ch: 'c3', t: '3 · Episode 2 · The Scroll Trap',     img: 'scroll',    sec: 40 },
  { id: 'disc2',     ch: 'c3', t: '3 · Vocabulary Discovery 2',          img: 'scroll',    sec: 55 },
  { id: 'prac2',     ch: 'c3', t: '3 · Vocabulary Practice 2',           img: 'scroll',    sec: 5, stage: 'v2' },
  { id: 'choice',    ch: 'c3', t: '3 · Story Choice · I Need to Study',  img: 'study',     sec: 45 },
  { id: 'ep3',       ch: 'c4', t: '4 · Episode 3 · The Pressure',        img: 'filming',   sec: 45 },
  { id: 'disc3',     ch: 'c4', t: '4 · Vocabulary Discovery 3',          img: 'filming',   sec: 55 },
  { id: 'prac3',     ch: 'c4', t: '4 · Practice 3 · Who Said It?',       img: 'filming',   sec: 5, stage: 'v3' },
  { id: 'micro',     ch: 'c4', t: '4 · Extra · Switch Off & Mute',       img: 'study',     sec: 40, extra: true },
  { id: 'listen',    ch: 'c5', t: '5 · Listening · The One-Day Experiment', img: 'leo-night', sec: 90 },
  { id: 'listen-tf', ch: 'c5', t: '5 · Listening Practice · True or False', img: 'leo-night', sec: 20, stage: 'listening' },
  { id: 'speak',     ch: 'c5', t: '5 · Speaking · You vs the Feed',      img: 'friends',   sec: 10, stage: 'speaking' },
  { id: 'mission',   ch: 'c5', t: '5 · Breakout · Save Mia’s Afternoon', img: 'mission',   sec: 210 },
  { id: 'present',   ch: 'c5', t: '5 · Team Presentations',              img: 'mission',   sec: 35, perTeam: true },
  { id: 'final',     ch: 'c5', t: '5 · Final Story · Who Won?',          img: 'ending',    sec: 55 },
  { id: 'exit',      ch: 'c5', t: '5 · Quick Exit',                      img: 'ending',    sec: 25 },
  { id: 'zone',      ch: 'zone', t: 'Game Zone',                         img: 'zone',      sec: 0 }
];

/* ── 1 · OPENING ── */
L.opening = {
  line1: [{ who: 'mia', t: 'Okay. One last video. Then I’m going to sleep.' }],
  times: ['11:47', '12:03', '12:18', '12:41'],
  screenTime: 'You’ve been scrolling for 54 minutes.',
  line2: [{ who: 'mia', t: 'Wait… WHAT?! I swear it was five minutes.' }],
  q1: 'What happened to Mia?', q1a: 'She started watching videos and lost track of time.',
  q1hint: 'She started… · She didn’t notice… · She forgot…',
  q2: 'Has this ever happened to you?', q2hint: 'Yes, last night I… · Sometimes when I… · Not really, because…',
  mission: 'Help Mia find out:', missionQ: 'Who is really controlling the scroll?',
  stages: [
    { k: 'c1', icon: '🌙', t: 'Trigger' }, { k: 'c2', icon: '🔔', t: 'Notification Attack' }, { k: 'c3', icon: '🌀', t: 'Scroll Trap' },
    { k: 'c4', icon: '❤️', t: 'Social Pressure' }, { k: 'c5', icon: '🛡️', t: 'Take Back Control' }
  ]
};
L.recall = {
  instruction: 'Read it. Explain the highlighted phrase.',
  rule: 'Classmates can help only after the student answers.'
};

/* ── 2 · NOTIFICATION ATTACK ── */
L.ep1 = {
  time: '7:32',
  lines: [
    { who: 'nar', t: 'Mia is trying to get ready.', ph: 0 },
    { who: 'nar', t: 'Her phone suddenly goes off.', ph: 1 },
    { who: 'nar', t: 'Leo has pinged her.', ph: 2 },
    { who: 'nar', t: 'Then another notification pops up.', ph: 3 },
    { who: 'nar', t: 'Mia checks it because she likes to stay plugged in.', ph: 4 },
    { who: 'mia', t: 'Why does this always happen when I’m trying to leave?', ph: 4 }
  ],
  notes: [
    { icon: '⏰', app: 'ALARM', t: 'School in 30 minutes!' },
    { icon: '💬', app: 'LEO', t: 'did u see this?? 😂😂' },
    { icon: '🔴', app: 'LIVE NOW', t: '@dance.crew started a live video' },
    { icon: '❤️', app: 'FEED', t: '12 people liked your post' }
  ]
};
L.disc = {
  disc1: {
    title: 'Vocabulary Discovery 1', story: 'ep1',
    items: [
      { v: 'go-off', ctx: 'Her phone suddenly goes off.', k: 'D' },
      { v: 'get-pinged', ctx: 'Leo has pinged her.', k: 'C' },
      { v: 'pop-up', ctx: 'Then another notification pops up.', k: 'B' },
      { v: 'stay-plugged-in', ctx: 'Mia checks it because she likes to stay plugged in.', k: 'A' }
    ],
    means: [
      { L: 'A', t: 'stay connected and know what is happening' },
      { L: 'B', t: 'suddenly appear on a screen' },
      { L: 'C', t: 'receive a notification' },
      { L: 'D', t: 'start making a sound' }
    ],
    ccq: ['If your phone goes off, is it quiet?', 'No — it makes a sound.']
  },
  disc2: {
    title: 'Vocabulary Discovery 2', story: 'ep2',
    items: [
      { v: 'zone-out', ctx: 'Mia completely zones out.', k: 'C' },
      { v: 'get-sucked-in', ctx: 'She gets sucked in.', k: 'D' },
      { v: 'binge-watch', ctx: 'Yesterday she binge-watched an entire series too.', k: 'B' },
      { v: 'scroll-guilt', ctx: 'Now she feels scroll guilt.', k: 'A' }
    ],
    means: [
      { L: 'A', t: 'feel bad because you spent too much time scrolling' },
      { L: 'B', t: 'watch many episodes or videos one after another' },
      { L: 'C', t: 'stop paying attention to what is around you' },
      { L: 'D', t: 'become so interested that you forget about time' }
    ],
    ccq: ['If you zone out in class, are you listening carefully?', 'No — your mind is somewhere else.']
  },
  disc3: {
    title: 'Vocabulary Discovery 3', story: 'ep3',
    items: [
      { v: 'freak-out', ctx: 'Why are you freaking out over likes?', k: 'C' },
      { v: 'get-inside-head', ctx: 'These numbers really get inside my head.', k: 'A' },
      { v: 'turn-into-content', ctx: 'Do people seriously turn everything into content now?', k: 'D' },
      { v: 'tune-out', ctx: 'Sometimes you just need to tune it out.', k: 'B' }
    ],
    means: [
      { L: 'A', t: 'strongly affect the way you think' },
      { L: 'B', t: 'stop paying attention to something' },
      { L: 'C', t: 'become very worried about likes' },
      { L: 'D', t: 'make something into a post, photo, or video' }
    ],
    ccq: ['If you tune out the notifications, do you read them?', 'No — you ignore them.']
  }
};
L.practice = {
  v1: { title: 'Choose the phrase. Explain why.', sub: '' },
  v2: { title: 'Explain the situation. Use a phrase.', sub: '' },
  v3: { title: 'Who said it? What does it mean?', sub: 'Mia worries about the feed. Leo gives calm advice.' }
};

/* ── 3 · THE SCROLL TRAP ── */
L.ep2 = {
  start: [{ who: 'mia', t: 'Okay. One video.' }],
  counts: [1, 4, 12],
  lines: [
    { who: 'nar', t: 'Mia completely zones out.' },
    { who: 'nar', t: 'She gets sucked in.' },
    { who: 'nar', t: 'Yesterday she binge-watched an entire series too.' },
    { who: 'nar', t: 'Now she feels scroll guilt.' }
  ]
};
L.choice = {
  ask: [{ who: 'mia', t: 'I need to study. What should I do?' }],
  q: 'What should Mia do?',
  opts: [
    { id: 'keep', l: 'A', icon: '📱', t: 'Keep scrolling' },
    { id: 'mute', l: 'B', icon: '🔕', t: 'Mute notifications' },
    { id: 'off', l: 'C', icon: '📵', t: 'Switch the phone off' }
  ],
  react: {
    keep: [{ who: 'leo', t: 'Bold strategy. Probably not the best one. 😅' }],
    mute: [{ who: 'leo', t: 'Good idea. 🔕' }],
    off: [{ who: 'leo', t: 'Maximum defence mode. 📵' }]
  },
  after: [{ who: 'mia', t: 'Okay… but the feed isn’t finished yet.' }]
};

/* ── 4 · SOCIAL PRESSURE ── */
L.ep3 = {
  likes: [17, 18, 18],
  lines: [
    { who: 'leo', t: 'Why are you freaking out over likes?' },
    { who: 'mia', t: 'I don’t know. These numbers really get inside my head.' },
    { who: 'nar', t: 'Then Mia sees someone filming everything they do.' },
    { who: 'mia', t: 'Do people seriously turn everything into content now?' },
    { who: 'leo', t: 'Sometimes you just need to tune it out.' }
  ]
};
L.micro = {
  lines: [
    { who: 'nar', t: 'Mia starts studying.' },
    { who: 'nar', t: 'She switches off her phone.' },
    { who: 'nar', t: 'Later, an ad begins playing.' },
    { who: 'nar', t: 'She mutes the ad.' }
  ],
  cards: [
    { v: 'switch-off', m: 'turn a device off', note: '“switch off” and “switch it off” mean the same. “It” = the thing (the phone, the TV).' },
    { v: 'mute-ads', m: 'stop the sound from an ad', note: 'You still see the ad, but you don’t hear it.' }
  ],
  plug: { ex: 'He plugged his new channel in the video.', m: 'promote or mention something publicly', not: 'Don’t confuse it with “plug it in” 🔌 = connect to electricity.' }
};

/* ── 5 · LISTENING ── */
L.listening = {
  intro: [{ who: 'leo', t: 'Hey Mia! I tried a little experiment yesterday. Listen to this… 🎧' }],
  predict: 'What do you think changed when Leo switched off his notifications?',
  predictHint: 'Maybe he… · I think he felt… · Probably he…',
  /* at — секунда початку абзацу в audio/leo-experiment.mp3 (якщо файл є) */
  paras: [
    { at: 0, t: 'Yesterday I switched off most of my notifications for the whole day.' },
    { at: 4.5, t: 'At first, I kept checking my phone because I thought I was getting pinged, but nothing was there.' },
    { at: 11, t: 'After a while, I noticed I wasn’t zoning out as much and I didn’t get sucked into random videos.' },
    { at: 18, t: 'I finished my homework faster too.' },
    { at: 21, t: 'The strange thing was that I didn’t miss anything important.' },
    { at: 25, t: 'When I checked my messages later, everything was still there.' },
    { at: 29, t: 'I still like staying plugged in, but now I want to choose when I check my phone instead of letting my phone choose for me.' }
  ],
  tfInstruction: 'True or false? If it’s false, correct it.',
  learnQ: 'What did Leo learn?',
  learnA: 'He learned that he can choose when to check his phone.'
};

/* ── 5 · SPEAKING ── */
L.speaking = {
  instruction: 'Answer your card. Then choose one classmate and ask one follow-up question.',
  followups: ['Why?', 'How often?', 'What about weekends?', 'Does that happen to you?', 'Can you give an example?']
};

/* ── 5 · BREAKOUT MISSION ── */
L.mission = {
  title: 'Save Mia’s Afternoon',
  has: [
    { icon: '📚', t: 'homework' }, { icon: '🔔', t: '14 notifications' }, { icon: '🎬', t: '3 unfinished videos' },
    { icon: '❤️', t: 'a new post with likes' }, { icon: '💬', t: 'friends messaging her' }
  ],
  minutes: 90,
  task: 'Plan Mia’s next 90 minutes.',
  decide: [
    'What should she switch off or mute?',
    'What should she tune out?',
    'When can she check her phone?',
    'What should she NOT worry about?'
  ],
  rule: 'Use at least 3 expressions from today’s lesson.',
  lang: ['We think Mia should…', 'First, she should…', 'She shouldn’t…', 'She can check…', 'She should tune out…', 'She doesn’t need to freak out over…'],
  present: 'Our plan for Mia is…',
  prep: 180, talk: 30,
  example: [
    'First, she should switch off the notifications and do her homework.',
    'She should tune out the videos — they can wait.',
    'She can check her phone after 45 minutes, for 10 minutes.',
    'She doesn’t need to freak out over likes.'
  ]
};

/* ── 5 · FINAL STORY ── */
L.final = {
  board: [
    { icon: '📚', t: 'Homework', v: 'DONE ✅' },
    { icon: '🔕', t: 'Notifications', v: 'MUTED' },
    { icon: '📉', t: 'Screen time', v: 'DOWN' }
  ],
  down: 'Mia puts down her phone.',
  q: '🔔 PING! What should Mia do?',
  opts: [{ id: 'check', l: 'A', icon: '📲', t: 'Check now' }, { id: 'leave', l: 'B', icon: '⏳', t: 'Leave it' }],
  check: [{ who: 'mia', t: 'Okay… the feed almost got me again. 😅' }],
  leave: [{ who: 'mia', t: 'I don’t need to answer everything immediately.' }, { who: 'leo', t: 'Exactly.' }],
  message: ['Control doesn’t mean never scrolling.', 'It means choosing when to scroll.']
};
L.exit = {
  q: 'Who controls your scroll?',
  opts: [{ id: 'me', l: 'A', icon: '😎', t: 'Me' }, { id: 'mostly', l: 'B', icon: '😅', t: 'Mostly me' }, { id: 'phone', l: 'C', icon: '💀', t: 'Probably my phone' }, { id: 'depends', l: 'D', icon: '🤔', t: 'It depends' }]
};

/* ── GAME ZONE ── */
L.quiz = [
  { q: 'What does “get pinged” mean?', o: ['receive a notification', 'lose your phone', 'turn off the sound', 'post a photo'], c: 0 },
  { q: 'Mia’s alarm starts ringing at 7 a.m. Her alarm…', o: ['pops up', 'goes off', 'zones out', 'tunes out'], c: 1 },
  { q: 'You watched six episodes in one night. You…', o: ['muted the ads', 'stayed plugged in', 'binge-watched the show', 'got pinged'], c: 2 },
  { q: 'Don’t let one mean comment get ___ your head.', o: ['over', 'off', 'into', 'inside'], c: 3 },
  { q: '“Scroll guilt” is…', o: ['a bad feeling after scrolling for too long', 'a new social media app', 'a very long video', 'a funny comment'], c: 0 },
  { q: 'Leo checks his messages all the time. He likes to…', o: ['switch off', 'stay plugged in', 'zone out', 'tune it out'], c: 1 },
  { q: 'My brother is so loud, but I just tune him ___.', o: ['off', 'up', 'out', 'in'], c: 2 },
  { q: 'She films every meal and posts it. She turns everything into…', o: ['likes', 'notifications', 'ads', 'content'], c: 3 }
];
L.alias = ['get-sucked-in', 'zone-out', 'scroll-guilt', 'get-pinged', 'go-off', 'stay-plugged-in', 'freak-out', 'get-inside-head', 'tune-out', 'pop-up'];

return L;
})();
