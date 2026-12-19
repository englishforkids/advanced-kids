/* ════════════════════════════════════════════════════════════════════
   LESSON 18 · WHO ACTUALLY SAID THAT? — увесь зміст уроку (Advanced Kids 2.0)
   Тільки дані (без інтерфейсу). Відповіді й Teacher Notes живуть лише тут
   і на сторінці вчителя; join.html (сторінка учня) цей файл НЕ завантажує.
   Розмітка в текстах: [[фраза]] — підсвітити фразу; {{слово}} — змінене слово.
   ════════════════════════════════════════════════════════════════════ */
window.L18 = (function () {
const L = {};

L.meta = {
  n: 18, title: 'Who Actually Said That?', tagline: 'A Reported Speech Mystery. Find out what Mia actually said.',
  sub: 'Lesson 18 · Unit 2 · Digital Life · Grammar: Reported Speech',
  storageKey: 'lesson18-v2', liveChannel: 'ak-l18', targetMin: 30
};

/* ── персонажі (фото — у LESSON_CONFIG.PHOTOS) ── */
L.cast = {
  mia:  { name: 'Mia',  c: '#FF8FC7' },
  leo:  { name: 'Leo',  c: '#5AA9FF' },
  max:  { name: 'Max',  c: '#FFB054' },
  nora: { name: 'Nora', c: '#43E5A0' },
  anon: { name: 'Someone', c: '#9AA3BF' },
  emma: { name: 'Emma', c: '#FF9F7A' }, josh: { name: 'Josh', c: '#7FD1FF' },
  sofia:{ name: 'Sofia', c: '#FF8FC7' }, ben: { name: 'Ben', c: '#7FB2FF' }, liz: { name: 'Liz', c: '#C8A2FF' },
  dan:  { name: 'Dan',  c: '#5BE0C2' }, brown: { name: 'Mr Brown', c: '#E2C27A' }, tom: { name: 'Tom', c: '#FFD166' },
  nar:  { name: 'Story', c: '#39D8F6' },
  sys:  { name: 'Phone', c: '#FFD84D' }
};
L.avatars = ['🦊', '🐼', '🐙', '🦄', '🐯', '🐸', '🦉', '🐬', '🦁', '🐧', '🐨', '🦖'];

/* ── 16 виразів уроку 17 (лише повторення; усі відкриті) ── */
L.vocab = [
  { id: 'go-off', w: 'go off', d: 'Start making a sound (a phone or an alarm).', ua: 'задзвонити / спрацювати', ex: 'My phone went off in the middle of the test.', re: '(?:go|goes|went|gone|going) off' },
  { id: 'get-pinged', w: 'get pinged', d: 'Receive a notification.', ua: 'отримати сповіщення', ex: 'I get pinged every time someone writes in the class chat.', re: '(?:(?:get|gets|got|getting) )?pinged' },
  { id: 'pop-up', w: 'pop up', d: 'Suddenly appear on a screen.', ua: 'раптово з’явитися', ex: 'An ad popped up in the middle of my game.', re: '(?:pop|pops|popped|popping) up' },
  { id: 'stay-plugged-in', w: 'stay plugged in', d: 'Stay connected and know what is happening.', ua: 'постійно бути на зв’язку', ex: 'Leo likes to stay plugged in, so he checks the chat a lot.', re: '(?:stay|stays|stayed|staying) plugged in' },
  { id: 'zone-out', w: 'zone out', d: 'Stop paying attention to what is around you.', ua: 'відключитися, перестати звертати увагу', ex: 'Sorry, I zoned out. What did you say?', re: '(?:zone|zones|zoned|zoning) out' },
  { id: 'get-sucked-in', w: 'get sucked in', d: 'Become so interested that you forget about time.', ua: 'втягнутися', ex: 'I opened one video and got sucked in.', re: '(?:(?:get|gets|got|getting) )?sucked in(?:to)?' },
  { id: 'binge-watch', w: 'binge-watch', d: 'Watch many episodes one after another.', ua: 'дивитися серію за серією', ex: 'We binge-watched the whole season at the weekend.', re: 'binge-watch(?:es|ed|ing)?' },
  { id: 'scroll-guilt', w: 'scroll guilt', d: 'A bad feeling because you scrolled for too long.', ua: 'провина через довгий скролінг', ex: 'After two hours on TikTok, I had real scroll guilt.', re: 'scroll guilt' },
  { id: 'freak-out', w: 'freak out over likes', d: 'Become very worried about likes.', ua: 'дуже переживати через лайки', ex: 'Don’t freak out over likes — they’re just numbers.', re: '(?:freak|freaks|freaked|freaking) out(?: over(?: likes| them| it)?)?' },
  { id: 'get-inside-head', w: 'get inside your head', d: 'Strongly affect the way you think.', ua: 'засісти в голові', ex: 'Don’t let one mean comment get inside your head.', re: '(?:get|gets|got|getting) inside (?:your|my|his|her|our|their) heads?' },
  { id: 'turn-into-content', w: 'turn it into content', d: 'Make something into a post, photo or video.', ua: 'перетворити на контент', ex: 'She turns every meal into content.', re: '(?:turn|turns|turned|turning) (?:[\\w’\']+ ){1,3}into content' },
  { id: 'tune-out', w: 'tune it out', d: 'Stop paying attention to something (a sound, a person).', ua: 'не звертати уваги, ігнорувати', ex: 'The TV was loud, but I tuned it out.', re: '(?:tune|tunes|tuned|tuning) (?:it |them |him |her |that )?out' },
  { id: 'switch-off', w: 'switch off', d: 'Stop using screens and relax.', ua: 'відключитися, відпочити від гаджетів', ex: 'I switch off for an hour before bed.', re: '(?:switch|switches|switched|switching) off' },
  { id: 'switch-it-off', w: 'switch it off', d: 'Turn a device off.', ua: 'вимкнути (пристрій)', ex: 'My phone is too loud — switch it off!', re: '(?:switch|switches|switched|switching) (?:it|them|the phone|her phone|my phone|his phone) off' },
  { id: 'mute-ads', w: 'mute ads', d: 'Stop the sound from an ad.', ua: 'вимкнути звук реклами', ex: 'I always mute ads when I watch videos.', re: '(?:mute|mutes|muted|muting) (?:the )?ads?' },
  { id: 'plugged-it', w: 'plugged it', d: 'Promoted it — said good things about it so people watch or buy it.', ua: 'прорекламував(-ла) це', ex: 'The YouTuber loved the game and plugged it in his video.', re: 'plugged it' }
];

/* ── 7 reporting verbs ── */
L.verbs = [
  { v: 'said',      icon: '💬', c: '#9AB4FF', m: 'told us someone’s words', ua: 'сказав(-ла)', ex: 'Leo said that Mia wanted a break.' },
  { v: 'admitted',  icon: '😬', c: '#FFC14D', m: 'said that something uncomfortable was true', ua: 'визнав(-ла)', ex: 'Max admitted that he had shared the screenshot.' },
  { v: 'claimed',   icon: '🤔', c: '#C8A2FF', m: 'said something was true — but we are not sure', ua: 'стверджував(-ла)', ex: 'Nora claimed that everyone knew about it.' },
  { v: 'warned',    icon: '⚠️', c: '#FF8A5B', m: 'told someone about a possible problem or danger', ua: 'попередив(-ла)', ex: 'Mia warned them that rumours spread fast.' },
  { v: 'confessed', icon: '🤫', c: '#FF5470', m: 'admitted something secret or wrong', ua: 'зізнався(-лася)', ex: 'Max confessed that he had started the rumour.' },
  { v: 'insisted',  icon: '✊', c: '#39D8F6', m: 'said strongly that something was true', ua: 'наполягав(-ла)', ex: 'Leo insisted that he had never said it.' },
  { v: 'denied',    icon: '🙅', c: '#36E09B', m: 'said that something was NOT true', ua: 'заперечив(-ла)', ex: 'Mia denied that she wanted everyone to quit.' }
];

/* ── розділи (7 стадій справи) ── */
L.chapters = [
  { id: 'c0', n: 0, name: 'Teacher Setup' },
  { id: 'c1', n: 1, icon: '🚨', name: 'Rumour Detected', min: 2 },
  { id: 'c2', n: 2, icon: '🔎', name: 'Clues', min: 7 },
  { id: 'c3', n: 3, icon: '🧠', name: 'Decode', min: 6 },
  { id: 'c4', n: 4, icon: '🗂️', name: 'Evidence', min: 4 },
  { id: 'c5', n: 5, icon: '🗣️', name: 'Report', min: 4 },
  { id: 'c6', n: 6, icon: '👥', name: 'Investigation', min: 7 },
  { id: 'c7', n: 7, icon: '✅', name: 'Case Closed', min: 1 }
];

/* ── екрани: sec — орієнтовний час спільної частини (без індивідуальних ходів) ──
   lite — пропускається в пресеті Compact (і вручну в Tools) */
L.screens = [
  { id: 'setup',     ch: 'c0', t: 'Teacher Setup',                 img: 'cover',   sec: 0 },
  { id: 'opening',   ch: 'c1', t: '1 · Rumour Detected',           img: 'morning', sec: 100 },
  { id: 'vocab',     ch: 'c2', t: '2 · Vocabulary Flashback',      img: 'night',   sec: 25, stage: 'vocab' },
  { id: 'discover',  ch: 'c2', t: '2 · First Clue · What Changed?', img: 'morning', sec: 180 },
  { id: 'fix',       ch: 'c3', t: '3 · Fix the Report',            img: 'night',   sec: 20, stage: 'grammar' },
  { id: 'verbs',     ch: 'c3', t: '3 · Not Everyone Just “Said”',  img: 'night',   sec: 50 },
  { id: 'verbs-p',   ch: 'c3', t: '3 · What Did They Do?',         img: 'night',   sec: 10, stage: 'verbs' },
  { id: 'evidence',  ch: 'c4', t: '4 · The Evidence Chain',        img: 'morning', sec: 170 },
  { id: 'testimony', ch: 'c4', t: '4 · What They Said Later',      img: 'morning', sec: 55, lite: true },
  { id: 'speak',     ch: 'c5', t: '5 · Would You Trust It?',       img: 'friends', sec: 15, stage: 'speaking' },
  { id: 'mission',   ch: 'c6', t: '6 · Rumour Control Unit',       img: 'mission', sec: 330 },
  { id: 'reports',   ch: 'c6', t: '6 · Official Reports',          img: 'mission', sec: 35, perTeam: true },
  { id: 'final',     ch: 'c7', t: '7 · Case Closed',               img: 'ending',  sec: 45 },
  { id: 'summary',   ch: 'c7', t: '7 · Today You Unlocked',        img: 'ending',  sec: 30 },
  { id: 'zone',      ch: 'zone', t: 'Game Zone',                   img: 'zone',    sec: 0 }
];

/* ── 1 · RUMOUR DETECTED ── */
L.opening = {
  calm: 'Mia finally got her phone habits under control.',
  status: [
    { icon: '🔕', t: 'Notifications', v: 'MUTED' }, { icon: '📚', t: 'Study mode', v: 'ON' },
    { icon: '⏱️', t: 'Screen limit', v: '30 MIN' }, { icon: '▶️', t: 'Autoplay', v: 'OFF' }
  ],
  but: 'But this morning, she opened the class chat…',
  count: 17,
  chat: [
    { who: 'nora', t: 'Guys… is this true? 😳', tm: '07:41' },
    { who: 'max', t: 'I heard Mia said social media was ruining everyone’s life.', tm: '07:41' },
    { who: 'nora', t: 'Leo claimed she was going to delete all her accounts.', tm: '07:42' },
    { who: 'anon', t: 'I heard she told everyone to stop using TikTok. 💀', tm: '07:42' },
    { who: 'mia', t: 'WHAT?! I never said that. 😭', tm: '07:43' }
  ],
  q: 'What is the rumour about Mia?',
  qa: 'People say Mia wants to delete all her accounts and wants everyone to stop using social media.',
  qhint: 'People say that Mia… · I think the rumour is…',
  mission: 'Find out what Mia actually said.'
};

/* ── 2 · VOCABULARY FLASHBACK ── */
L.flash = {
  instruction: 'Read your situation. Which expression fits?',
  flashTitle: 'Flash Review',
  flashSub: 'The other expressions from Lesson 17. Say what it means — then tap to check.'
};

/* ── 2 · GRAMMAR DISCOVERY (перший доказ) ── */
L.discover = {
  original: { who: 'mia', to: 'Leo', when: 'Monday, at lunch', t: 'I want to spend less time online.' },
  reported: { who: 'leo', to: 'Max', when: 'Monday, after school', t: 'Mia said that {{she}} {{wanted}} to spend less time online.' },
  prompts: [
    { q: 'What happened to WANT?', a: 'It became WANTED — one step back into the past.' },
    { q: 'Who is “I” now?', a: '“I” became “she” — Leo is talking about Mia.' },
    { q: 'Are these Mia’s exact words?', a: 'No. Leo is telling Max what Mia said.' },
    { q: 'Are we talking about what she said before?', a: 'Yes — Mia said it earlier, at lunch.' }
  ],
  rule: {
    name: 'REPORTED SPEECH',
    def: 'We use reported speech to tell someone what another person said.',
    step: 'When we report something from the past, the tense often moves one step back.'
  },
  examples: [
    { d: 'I want a break.', who: 'mia', r: 'She said that she {{wanted}} a break.', ch: 'Present → Past' },
    { d: 'I will switch it off.', who: 'mia', r: 'She said that she {{would}} switch it off.', ch: 'will → would' },
    { d: 'I deleted the app.', who: 'mia', r: 'She said that she {{had deleted}} the app.', ch: 'Past → Past Perfect' },
    { d: 'I can ignore the notifications.', who: 'mia', r: 'She said that she {{could}} ignore the notifications.', ch: 'can → could' }
  ],
  compact: [['Present', 'Past'], ['Past', 'Past Perfect'], ['will', 'would'], ['can', 'could']]
};

/* ── QUICK HINT (завжди під рукою під час практики) ── */
L.hint = {
  people: [['I', 'he / she'], ['my', 'his / her'], ['we', 'they']],
  time: [['today', 'that day'], ['tomorrow', 'the next day'], ['yesterday', 'the day before'], ['now', 'then']],
  place: [['here', 'there']]
};

/* ── 3 · FIX THE REPORT / REPORTING VERBS ── */
L.fix = { instruction: 'Read the original. The report has a mistake. Say the correct report.' };
L.verbIntro = {
  title: 'Not everyone just “said” something',
  sub: 'Read the verb. Guess what it means. Tap to check.'
};
L.verbPractice = { instruction: 'Read the message. What did they do? Choose the reporting verb.' };

/* ── 4 · EVIDENCE CHAIN ── */
L.evidence = {
  intro: 'Open one piece of evidence at a time. Read it. Answer the question.',
  cards: [
    { n: 1, from: 'mia', to: 'Leo', where: 'At lunch', t: 'I want to spend less time online. I’m not deleting anything — I just want more control.',
      q: 'What did Mia REALLY mean?', a: 'She wants to use her phone less. She is NOT quitting social media.', stage: 'ORIGINAL STATEMENT', col: '#36E09B', fs: 1 },
    { n: 2, from: 'leo', to: 'Max', where: 'After school', t: 'Mia said that she wanted to spend less time online.',
      q: 'Has the meaning changed yet?', a: 'No. Leo reported it correctly — only the grammar changed.', stage: 'SMALL CHANGE', col: '#9AB4FF', fs: 1.04 },
    { n: 3, from: 'max', to: 'Nora', where: 'In the evening', t: 'Maybe Mia wants to delete some apps.',
      q: 'What new idea appeared?', a: 'Deleting apps. Mia never said that — Max misunderstood.', stage: 'MISUNDERSTANDING', col: '#FFC14D', fs: 1.1 },
    { n: 4, from: 'nora', to: 'group chat', where: 'Late at night', t: 'I heard Mia is quitting social media.',
      q: 'Is this still the same message?', a: 'No. “Some apps” became “all social media” — an exaggeration.', stage: 'EXAGGERATION', col: '#FF8A5B', fs: 1.18 },
    { n: 5, from: 'anon', to: 'everyone', where: 'This morning · shared ×100', t: 'MIA WANTS EVERYONE TO DELETE SOCIAL MEDIA.',
      q: 'How different is this from the original?', a: 'Completely different: Mia talked only about herself, and she never said “delete”.', stage: 'RUMOUR', col: '#FF5470', fs: 1.3, rumour: true }
  ],
  flow: ['ORIGINAL STATEMENT', 'SMALL CHANGE', 'MISUNDERSTANDING', 'EXAGGERATION', 'RUMOUR'],
  moral: 'A message can change every time someone reports it.'
};
L.testimony = {
  intro: 'Later, everyone explained what happened.',
  lines: [
    { who: 'max', t: 'Max {{admitted}} that he had misunderstood Leo.', v: 'admitted' },
    { who: 'leo', t: 'Leo {{insisted}} that he had never said Mia was deleting all her accounts.', v: 'insisted' },
    { who: 'mia', t: 'Mia {{denied}} saying that everyone should stop using social media.', v: 'denied' },
    { who: 'nora', t: 'Nora {{claimed}} that she had only repeated what she had heard.', v: 'claimed' }
  ],
  qs: [
    { q: 'Which reporting verb tells us that someone accepted something uncomfortable?', a: 'admitted' },
    { q: 'Which verb tells us that someone strongly said something was true?', a: 'insisted' },
    { q: 'Which verb tells us that someone said something was NOT true?', a: 'denied' },
    { q: 'Which verb tells us that someone said something was true — but we are not sure?', a: 'claimed' }
  ]
};

/* ── 5 · SPEAKING ── */
L.speaking = {
  instruction: 'Answer your question. Give a reason.',
  followups: [
    { k: 'why', l: 'WHY?', t: 'Why do you think so?' },
    { k: 'ex', l: 'GIVE AN EXAMPLE', t: 'Can you give an example?' },
    { k: 'do', l: 'WHAT WOULD YOU DO?', t: 'What would you do in this situation?' },
    { k: 'more', l: 'TELL US MORE', t: 'Tell us more.' },
    { k: 'agree', l: 'DO YOU AGREE?', t: 'Do you agree with {peer}?' }
  ],
  peer: ['Do you agree with {peer}?', 'Would you do the same?', 'Can you give another reason?'],
  starters: ['I think…', 'I would… because…', 'In my opinion…', 'For example, once…']
};

/* ── 6 · BREAKOUT · RUMOUR CONTROL UNIT ── */
L.mission = {
  title: 'Rumour Control Unit',
  story: 'Another rumour has appeared in the school group chat. Your team works for the Rumour Control Unit. You have the original messages. Your job: tell the class what REALLY happened.',
  steps: ['Read your case.', 'Decide what REALLY happened.', 'Prepare 3 reported sentences.', 'Use at least 2 reporting verbs.', 'Choose one speaker.', 'Present your report in about 30 seconds.'],
  icq: [
    { q: 'How many reported sentences?', a: '3' },
    { q: 'How many reporting verbs?', a: 'At least 2' },
    { q: 'Do you need to write a long text?', a: 'No — talk. Tiny notes are OK.' },
    { q: 'How long is the final report?', a: 'About 30 seconds' }
  ],
  checks: ['What really happened?', '3 reported sentences', 'At least 2 reporting verbs', 'Short and clear'],
  start: 'Our official report:',
  prep: 300, prepLite: 240, talk: 30,
  cases: [
    { id: 'A', icon: '🎉', t: 'The Cancelled Party', rumour: 'Emma is angry with us!',
      msgs: [['emma', 'I can’t come to the party tonight.'], ['emma', 'I’m exhausted after this school week.'], ['josh', 'Emma is probably angry with us.'], ['emma', 'No! I’m not angry at anyone.']],
      real: 'Emma is simply tired after a hard week.',
      sample: ['Emma said that she couldn’t come to the party that night.', 'She said that she was exhausted after the school week.', 'Josh claimed that Emma was angry with them.', 'Emma denied that she was angry with anyone.'] },
    { id: 'B', icon: '📱', t: 'The Deleted Post', rumour: 'Someone made Sofia delete her post!',
      msgs: [['sofia', 'I deleted the photo because I didn’t like it.'], ['ben', 'Sofia deleted her post.'], ['liz', 'Someone told Sofia to delete it.'], ['sofia', 'Nobody told me to delete anything!']],
      real: 'Sofia deleted the post herself — she didn’t like the photo.',
      sample: ['Sofia said that she had deleted the photo because she didn’t like it.', 'Liz claimed that someone had told Sofia to delete it.', 'Sofia denied that anyone had told her to delete it.'] },
    { id: 'C', icon: '📚', t: 'The Missing Homework', rumour: 'Dan didn’t do his homework again!',
      msgs: [['dan', 'I sent my homework last night.'], ['brown', 'I can’t open the file.'], ['dan', 'Oh! I sent the wrong file.'], ['tom', 'I thought Dan hadn’t done the homework.']],
      real: 'Dan did the homework, but he uploaded the wrong file.',
      sample: ['Dan said that he had sent his homework the night before.', 'Mr Brown said that he couldn’t open the file.', 'Dan admitted that he had sent the wrong file.', 'Tom admitted that he had thought Dan hadn’t done it.'] },
    { id: 'D', icon: '🎮', t: 'The Gaming Drama', rumour: 'Leo got angry and rage quit!',
      msgs: [['leo', 'My internet stopped working.'], ['max', 'Leo suddenly left our team.'], ['nora', 'I heard Leo got angry and rage quit.'], ['leo', 'I didn’t rage quit!']],
      real: 'Leo just lost his internet connection.', gloss: 'rage quit = leave a game because you are angry',
      sample: ['Leo said that his internet had stopped working.', 'Max said that Leo had suddenly left their team.', 'Nora claimed that Leo had got angry and rage quit.', 'Leo denied that he had rage quit.'] }
  ]
};

/* ── 7 · CASE CLOSED ── */
L.final = {
  lines: [
    { who: 'mia', t: 'So I didn’t say social media was destroying everyone’s life?' },
    { who: 'leo', t: 'Nope.' },
    { who: 'mia', t: 'And I didn’t tell everyone to delete TikTok?' },
    { who: 'leo', t: 'Definitely nope. 😂' },
    { who: 'mia', t: 'Good.' },
    { who: 'leo', t: 'It’s scary how much one message can change.' },
    { who: 'mia', t: 'Maybe we should check what someone actually said before we repeat it.' }
  ],
  closed: ['One message.', 'Different people.', 'Different versions.'],
  message: ['Words can change when we pass them on.', 'Report them carefully.']
};
L.summary = {
  rs: { d: 'I feel tired.', r: 'She said that she felt tired.' },
  backshift: [['Present', 'Past'], ['Past', 'Past Perfect'], ['will', 'would'], ['can', 'could']]
};

/* ── GAME ZONE ── */
L.quiz = [
  { q: '“I want a break.” → She said that she ___ a break.', o: ['want', 'wanted', 'wants', 'will want'], c: 1 },
  { q: '“I will switch it off.” → He said that he ___ switch it off.', o: ['will', 'is', 'would', 'can'], c: 2 },
  { q: '“I deleted the app.” → She said that she ___ the app.', o: ['deletes', 'has deleted', 'deleting', 'had deleted'], c: 3 },
  { q: '“I can ignore the notifications.” → He said that he ___ ignore them.', o: ['could', 'can', 'would', 'had'], c: 0 },
  { q: '“I’ll post it tomorrow.” → She said she would post it ___.', o: ['tomorrow', 'the next day', 'yesterday', 'the day before'], c: 1 },
  { q: 'Mia: “My phone is off.” → Mia said that ___ phone was off.', o: ['my', 'your', 'her', 'our'], c: 2 },
  { q: '“No! I didn’t write that!” — She ___ writing it.', o: ['admitted', 'denied', 'warned', 'confessed'], c: 1 },
  { q: '“Okay… it was me. I started it.” — He ___ that he had started it.', o: ['claimed', 'denied', 'confessed', 'warned'], c: 2 },
  { q: '“Don’t repost it!” — She ___ them not to repost it.', o: ['warned', 'denied', 'claimed', 'insisted'], c: 0 },
  { q: 'Your phone suddenly makes a sound. It…', o: ['zones out', 'goes off', 'tunes out', 'pops up'], c: 1 }
];
L.alias = [
  { w: 'go off', d: 'start making a sound (a phone or an alarm)' },
  { w: 'binge-watch', d: 'watch many episodes one after another' },
  { w: 'zone out', d: 'stop paying attention to what is around you' },
  { w: 'pop up', d: 'suddenly appear on a screen' },
  { w: 'get sucked in', d: 'become so interested that you forget about time' },
  { w: 'switch off', d: 'stop using screens and relax' },
  { w: 'scroll guilt', d: 'a bad feeling after scrolling for too long' },
  { w: 'freak out over likes', d: 'become very worried about likes' },
  { w: 'admit', d: 'say that something uncomfortable is true' },
  { w: 'claim', d: 'say that something is true (we are not sure)' },
  { w: 'warn', d: 'tell someone about a possible problem or danger' },
  { w: 'confess', d: 'admit something secret or wrong' },
  { w: 'insist', d: 'say strongly that something is true' },
  { w: 'deny', d: 'say that something is not true' }
];
L.telephone = {
  title: 'Rumour Telephone',
  how: ['Send the secret sentence to Student 1 in a private Zoom message.', 'Student 1 sends it to Student 2 in REPORTED SPEECH: “Mia said that…”.', 'Everyone passes it on privately — one student after another.', 'The last student says it aloud. Compare it with the original!'],
  lines: [
    'I will buy a new phone next week.',
    'I can’t come to training today because I’m tired.',
    'I saw a funny video about a cat and a robot yesterday.',
    'My brother is binge-watching a series about dragons.',
    'We are going to the cinema on Saturday.',
    'I have finished my homework, but I lost my charger.'
  ]
};

return L;
})();
