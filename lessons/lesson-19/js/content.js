/* ═══════════════════════════════════════════════════════════════
   LESSON 19 · TWO TIMELINES: ONE SATURDAY — ЗМІСТ
   історія · слова · таймлайни · щоденники · граматика · місії · ігри
   (індивідуальні завдання — у banks.js)
   ═══════════════════════════════════════════════════════════════ */
window.L19 = {
  meta: { course: 'advanced-kids-2', unit: 2, number: 19, title: 'Two Timelines: One Saturday', type: 'revision', storageKey: 'lesson19-v2', targetMin: 28 },
  official: 'Revision 17–18 · Screen-time words & reported speech',
  title: 'Two Timelines: One Saturday',
  tagline: 'One notification. Two possible Saturdays. Your choices.',

  cast: {
    leo:  { name: 'Leo', color: '#60a5fa', face: 'leo' },
    mia:  { name: 'Mia', color: '#f0abfc', face: 'mia' },
    app:  { name: 'Saturday Replay', color: '#fbbf24', face: null },
    narr: { name: 'Narrator', color: '#cbd5e1', face: null }
  },

  /* ───────── Scene 1 · Just Five Minutes ───────── */
  intro: 'It’s Saturday morning. Leo has big plans for today. He wants to finish his homework, meet his friends and watch his favourite series. Everything seems perfect. But then his phone goes off…',
  chat: [
    { who: 'mia', t: 'Morning! ☀️ We’re meeting at the park at twelve. Don’t be late!', time: '09:01' },
    { who: 'leo', t: 'Relax! I’ve got three hours. Plenty of time! 😎', time: '09:02' },
    { notif: true, t: '10 Funniest Videos You’ll See Today!', app: 'ClipStream', time: '09:04' },
    { who: 'leo', t: 'Okay… just five minutes.', time: '09:05' }
  ],
  vote1: { q: 'Will Leo arrive on time?', o: [
    { id: 'a', k: 'A', t: 'Yes, definitely!' },
    { id: 'b', k: 'B', t: 'No chance!' },
    { id: 'c', k: 'C', t: 'Maybe. It depends on his next decision.' }
  ] },

  /* ───────── Vocabulary Bank: 16 виразів (уроки 17–18) ───────── */
  words: [
    { id: 'sucked', w: 'get sucked in', ipa: '/ɡet ˌsʌkt ˈɪn/', ua: 'затягнути (кудись)', def: 'to become so involved in something that you can’t stop', ex: 'I opened YouTube for one video and got sucked in for two hours.' },
    { id: 'guilt', w: 'scroll guilt', ipa: '/ˈskrəʊl ɡɪlt/', ua: 'провина через «залипання» в телефоні', def: 'feeling bad because you spent too much time scrolling', ex: 'After three hours on TikTok, the scroll guilt hit me.' },
    { id: 'popup', w: 'pop up', ipa: '/ˌpɒp ˈʌp/', ua: 'вискакувати; з’являтися', def: 'to appear suddenly on your screen', ex: 'A notification popped up in the middle of my revision.' },
    { id: 'binge', w: 'binge-watch', ipa: '/ˈbɪndʒ wɒtʃ/', ua: 'дивитися серіал запоєм', def: 'to watch many episodes of a series one after another', ex: 'We binge-watched the whole season in one weekend.' },
    { id: 'switch', w: 'switch it off', ipa: '/ˌswɪtʃ ɪt ˈɒf/', ua: 'вимкнути', def: 'to turn a device off', ex: 'If you can’t focus, just switch it off.' },
    { id: 'gooff', w: 'go off', ipa: '/ˌɡəʊ ˈɒf/', ua: 'спрацювати; задзвонити', def: 'when a phone or alarm suddenly makes a noise', ex: 'My phone went off in the middle of class.' },
    { id: 'pinged', w: 'get pinged', ipa: '/ɡet ˈpɪŋd/', ua: 'отримати сповіщення', def: 'to get a notification or a message', ex: 'I get pinged every five minutes by the class group chat.' },
    { id: 'zone', w: 'zone out', ipa: '/ˌzəʊn ˈaʊt/', ua: 'відключитися; «залипнути»', def: 'to stop paying attention and start daydreaming', ex: 'I zoned out during the video and missed the main point.' },
    { id: 'content', w: 'turn it into content', ipa: '/ˌtɜːn ɪt ˌɪntə ˈkɒntent/', ua: 'зробити з цього контент', def: 'to use a real moment to make a post or video', ex: 'He fell off his skateboard and immediately turned it into content.' },
    { id: 'mute', w: 'mute (ads)', ipa: '/mjuːt/', ua: 'вимкнути звук (реклами)', def: 'to turn off the sound of something, for example adverts', ex: 'I always mute ads when I’m watching videos.' },
    { id: 'plugged', w: 'stay plugged in', ipa: '/ˌsteɪ ˌplʌɡd ˈɪn/', ua: 'постійно бути онлайн', def: 'to stay connected to your phone and the internet all the time', ex: 'She feels she has to stay plugged in or she’ll miss something.' },
    { id: 'freak', w: 'freak out over likes', ipa: '/ˌfriːk ˈaʊt ˌəʊvə ˈlaɪks/', ua: 'панікувати через лайки', def: 'to get very worried about how many likes you get', ex: 'Don’t freak out over likes — they don’t measure your worth.' },
    { id: 'plug', w: 'plug (a product)', ipa: '/plʌɡ/', ua: 'рекламувати, «піарити»', def: 'to talk about a product so that people buy it', ex: 'The YouTuber plugged a new pair of headphones in every video.' },
    { id: 'head', w: 'get inside your head', ipa: '/ɡet ɪnˌsaɪd jə ˈhed/', ua: '«залізти в голову»', def: 'when something keeps affecting your thoughts and feelings', ex: 'Don’t let mean comments get inside your head.' },
    { id: 'tune', w: 'tune it out', ipa: '/ˌtjuːn ɪt ˈaʊt/', ua: 'не звертати уваги', def: 'to stop listening to or noticing something', ex: 'My phone kept buzzing, so I just tuned it out.' },
    { id: 'switchoff', w: 'switch off (for a while)', ipa: '/ˌswɪtʃ ˈɒf/', ua: 'відпочити, «перезавантажитися»', def: 'to stop thinking about work or screens and relax', ex: 'After a busy week, I need to switch off for a while.' }
  ],

  /* ───────── Scene 2 → 3 перехід ───────── */
  s2bridge: [
    { who: 'leo', t: 'Why is it so difficult to stop watching these videos?', still: 'room-morning' },
    { who: 'app', t: 'What if you could see your future before making a decision?', still: 'room-morning' }
  ],

  /* ───────── Scene 3 · The Timeline Split ───────── */
  timelines: {
    a: { k: 'A', title: 'Just One More Video', sub: 'Leo keeps watching videos and ignores the time.', bg: 'room-timeline-a',
      events: [['09:05', 'Leo opens a funny video.'], ['09:20', 'He starts checking the comments.'], ['10:15', 'Another video pops up.'], ['12:00', null], ['19:00', 'Voice diary available.']],
      say: { who: 'leo', t: 'Wait… what time is it?!' } },
    b: { k: 'B', title: 'Take Back Control', sub: 'Leo sets a limit and puts his phone away.', bg: 'room-morning',
      events: [['09:05', 'Leo watches a short video.'], ['09:20', 'He switches off unnecessary notifications.'], ['10:15', 'He starts his homework.'], ['12:00', null], ['19:00', 'Voice diary available.']],
      say: { who: 'mia', t: 'Well, that was an interesting Saturday!' } }
  },
  predict: { q: 'What do you think happened at twelve in each timeline?', starters: ['I think Leo…', 'Maybe Mia…', 'In Timeline A, …', 'In Timeline B, …'] },

  /* ───────── Scene 4 · Two Future Diaries ───────── */
  listen: {
    task: 'Listen to both diaries. Find out what happened at noon and how Leo felt.',
    icq: [{ q: 'Are we listening about one Saturday or two?', a: 'Two possible Saturdays.' }, { q: 'Do you need to remember every word?', a: 'No — only the important information.' }],
    diaries: {
      a: { k: 'A', title: 'Timeline A · Voice diary', time: '07:00 PM', img: 'room-timeline-a', audio: 'a', lines: [
        ['leo', ['I spent almost three hours scrolling today.', 'My phone kept pinging, and I lost track of time.', 'I’m disappointed because I’ve missed our meeting at noon.', 'I thought I’d watch just one video.', 'Now I’ve got scroll guilt.']],
        ['mia', ['I was worried when Leo didn’t arrive.', 'I can meet him tomorrow.', 'We can still have fun.', 'I just hope he’s okay.']] ] },
      b: { k: 'B', title: 'Timeline B · Voice diary', time: '07:00 PM', img: 'room-evening', audio: 'b', lines: [
        ['leo', ['I’ve switched off most notifications today.', 'I met Mia at the park at noon.', 'We played basketball, and later I watched two episodes at home.', 'I feel relaxed.', 'I used my phone, but I didn’t lose the whole day.']],
        ['mia', ['We had a great time!', 'I’ll invite Leo again next weekend.', 'You don’t have to switch off your phone forever to enjoy life.']] ] }
    }
  },
  reveal: {
    a: { t: 'Missed Meeting', d: 'Leo was still at home. Mia was waiting for him.' },
    b: { t: 'A Great Afternoon', d: 'Leo met Mia and played basketball with his friends.' },
    say: { who: 'mia', t: 'Now we know what happened. But can you tell someone else what we said?' }
  },

  /* ───────── Scene 5 · What Did They Say? ───────── */
  grammar: {
    discover: { from: 'I am disappointed.', to: 'Leo said that he was disappointed.', marks: [['I', 'he'], ['am', 'was']] },
    ccq: [
      { q: 'Are we repeating Leo’s exact words?', a: 'No.' },
      { q: 'Why does “I” become “he”?', a: 'Because we are talking about Leo.' },
      { q: 'Why does “am” become “was”?', a: 'Because Leo said it before — we move one step back in time.' },
      { q: 'Do we always need to make this change?', a: 'No. It is typical, but not always necessary (for example, when something is still true).' }
    ],
    table: [
      ['I am tired.', 'He said he was tired.', 'am / is → was'],
      ['I feel relaxed.', 'He said he felt relaxed.', 'present simple → past simple'],
      ['I am watching videos.', 'He said he was watching videos.', 'am watching → was watching'],
      ['I have missed the meeting.', 'He said he had missed the meeting.', 'have done → had done'],
      ['I watched a film.', 'He said he had watched a film.', 'past simple → past perfect'],
      ['I will call you.', 'He said he would call me.', 'will → would'],
      ['I can help.', 'He said he could help.', 'can → could']
    ],
    time: [['today', 'that day'], ['yesterday', 'the day before'], ['tomorrow', 'the next day'], ['next weekend', 'the following weekend'], ['now', 'then'], ['here', 'there']],
    note: 'These changes are typical, but not always obligatory. If something is still true now, the tense can stay the same.',
    tips: ['“that” is optional: He said (that) he was tired.', 'say → said; tell + person → told me / told Mia (not “said me”).']
  },
  peerCheck: ['Which word changed?', 'Why did “I” become “he” or “she”?', 'Is the time word correct?', 'Can you say it in a different way?'],
  /* необов’язковий челендж: reporting verbs (урок 18) */
  verbs: [
    { v: 'admitted', d: '“I spent too much time online.”', r: 'Leo admitted that he had spent too much time online.' },
    { v: 'denied', d: '“I didn’t ignore Mia on purpose!”', r: 'Leo denied ignoring Mia on purpose. / Leo denied that he had ignored Mia on purpose.' },
    { v: 'warned', d: '“Don’t be late, Leo!”', r: 'Mia warned Leo not to be late.' },
    { v: 'claimed', d: '“I can stop any time I want.”', r: 'Leo claimed that he could stop any time he wanted.' },
    { v: 'insisted', d: '“I really am fine.”', r: 'Leo insisted that he was fine.' },
    { v: 'confessed', d: '“I watched videos all morning.”', r: 'Leo confessed that he had watched videos all morning.' }
  ],

  /* ───────── Scene 6 · Your Screen, Your Rules ───────── */
  side: { task: 'Choose one option. Explain why.', starters: ['I’d choose…', 'I would prefer…', 'I think it’s better because…', 'For me, the best option is…', 'It depends on…'] },
  s6bridge: [
    { who: 'leo', t: 'So… I don’t have to choose between my phone and my friends?', still: 'park' },
    { who: 'mia', t: 'Of course not! Why don’t we create a better Saturday together?', still: 'park' }
  ],

  /* ───────── Scene 7 · Save the Saturday! ───────── */
  mission: {
    title: 'Save the Saturday!',
    brief: 'Saturday Replay has discovered new problems in Leo’s possible Saturdays. Your team must help him make a better decision!',
    steps: ['Read your situation.', 'Discuss what Leo should do.', 'Prepare two pieces of advice.', 'Report one thing Leo or Mia said.', 'Present your solution.'],
    icq: [
      { q: 'Do we need to write a long text?', a: 'No.' },
      { q: 'How many pieces of advice do we need?', a: 'Two.' },
      { q: 'Do we need to use Reported Speech?', a: 'Yes — report one thing Leo or Mia said.' },
      { q: 'How much time do we have?', a: 'About four minutes.' }
    ],
    useful: ['Leo should…', 'He shouldn’t…', 'He could…', 'The best solution is…', 'We think that…', 'Leo said that…', 'Mia said that…'],
    example: 'Our problem was Running Late. Leo should message Mia and explain that he’ll be late. He should switch off the video and leave immediately. Mia said she had been worried when Leo didn’t arrive.',
    roles: [['Reader', 'reads the situation aloud'], ['Idea Maker', 'suggests the first idea'], ['Reporter', 'reports what Leo or Mia said'], ['Timekeeper', 'watches the time']],
    template: ['Our problem was…', 'We think Leo should…', 'He should also…', 'Leo / Mia said that…'],
    cards: [
      { id: 'late', icon: 'clock', t: 'Running Late', s: 'It’s 11:45. Leo is still watching videos. He needs 20 minutes to get to the park.', q: 'What should Leo do right now?', say: ['leo', 'I’ll be there in five minutes!'], model: 'Leo should message Mia and say that he’ll be late. He should switch off the video and leave immediately.' },
      { id: 'battery', icon: 'flame', t: 'The Dead Battery', s: 'Leo’s phone has only 2% battery. He doesn’t know which bus to take to the park.', q: 'How can Leo still get there on time?', say: ['mia', 'Text me if you get lost!'], model: 'He should send Mia one quick message now. He could ask someone at the bus stop instead of using maps.' },
      { id: 'episode', icon: 'film', t: 'The New Episode', s: 'A new episode of Leo’s favourite series comes out at 11:30. He really wants to watch it right now.', q: 'Should Leo watch it before the meeting?', say: ['leo', 'I can’t wait until tonight!'], model: 'He shouldn’t watch it now. He could watch it in the evening as a reward after basketball.' },
      { id: 'chat', icon: 'msg', t: 'The Group Chat', s: 'The class group chat has 87 new messages. Leo’s phone keeps pinging while he is doing homework.', q: 'How can Leo finish his homework?', say: ['leo', 'I don’t want to miss anything.'], model: 'He should mute the group chat for an hour. He could check the messages when his homework is finished.' },
      { id: 'contentp', icon: 'camera', t: 'The Content Problem', s: 'At the park, Leo wants to film everything for his followers. His friends want to play basketball.', q: 'What should Leo do?', say: ['mia', 'Can you put the phone down and play?'], model: 'He should play first and enjoy the game. He could film one short clip at the end, not the whole match.' },
      { id: 'comment', icon: 'heart', t: 'The Negative Comment', s: 'Someone wrote a mean comment under Leo’s video. He keeps reading it again and again.', q: 'How can Leo stop it getting inside his head?', say: ['leo', 'Why did they write that?'], model: 'He shouldn’t answer the comment. He should switch off his phone for a while and talk to a friend.' },
      { id: 'scroll', icon: 'list', t: 'The Endless Scroll', s: 'Leo opened the app “just to check one thing”. Forty minutes later he is still scrolling.', q: 'How can Leo stop the endless scroll next time?', say: ['leo', 'Just one more video…'], model: 'He should set a five-minute timer. He could move the app off his home screen.' },
      { id: 'gaming', icon: 'gamepad', t: 'The Gaming Invitation', s: 'An online friend invites Leo to play a game “for ten minutes” at 11:00.', q: 'Should Leo accept the invitation?', say: ['leo', 'Ten minutes is nothing, right?'], model: 'He should say no politely and suggest playing tonight. He could set an alarm if he decides to play.' }
    ]
  },

  /* ───────── Scene 8 · Share Your Timeline ───────── */
  share: { vote: [['yes', '👍', 'Definitely!'], ['maybe', '🤔', 'Maybe.'], ['idea', '💡', 'I have another idea.']],
    follow: ['Which advice is the most useful?', 'Would you do the same as Leo?', 'What would you add?', 'Is this solution easy or difficult? Why?'] },

  /* ───────── Scene 9 · Back to Saturday ───────── */
  rewind: ['19:00', '15:00', '12:00', '10:00', '09:00'],
  appLine: 'Simulation complete. Your real Saturday starts now.',
  first: { q: 'What should Leo do first?', o: [
    { id: 'a', k: 'A', t: 'Set a time limit', r: 'I’ll set a five-minute timer. This time, five minutes means five minutes!' },
    { id: 'b', k: 'B', t: 'Switch off unnecessary notifications', r: 'I’ll switch off unnecessary notifications. I don’t need to check everything.' },
    { id: 'c', k: 'C', t: 'Confirm his plans with Mia', r: 'I’ll message Mia first. I don’t want to forget our plans.' }
  ] },
  park: [
    { who: 'mia', t: 'Hey! You made it!', still: 'park' },
    { who: 'leo', t: 'Of course! I wasn’t going to miss this!', still: 'park' },
    { who: 'mia', t: 'So, what happened to those five minutes?', still: 'park' },
    { who: 'leo', t: 'They actually lasted five minutes this time! 😂', still: 'park' }
  ],
  achievements: [
    { id: 'vocab', t: 'Digital vocabulary revised' },
    { id: 'grammar', t: 'Reported Speech practised' },
    { id: 'futures', t: 'Two possible futures explored' },
    { id: 'speaking', t: 'Speaking challenge completed' },
    { id: 'timeline', t: 'A new timeline created' }
  ],
  ending: ['Your time.', 'Your choices.', 'Your story.'],

  /* ───────── Game Zone ───────── */
  /* Kahoot-банк: [питання, правильна, [3 неправильні], пояснення, секунди] */
  quiz: [
    ['Leo opened one video and couldn’t stop. He got…', 'sucked in', ['zoned out', 'plugged in', 'pinged'], '“Get sucked in” = you become so involved that you can’t stop.', 20],
    ['You feel bad after scrolling for hours. This is…', 'scroll guilt', ['screen time', 'a pop-up', 'binge-watching'], '“Scroll guilt” is the bad feeling after too much scrolling.', 20],
    ['Notifications keep appearing on your screen. They…', 'pop up', ['go off', 'tune out', 'switch off'], 'Things that suddenly appear on a screen “pop up”.', 20],
    ['Watching seven episodes in a row means you…', 'binge-watched', ['muted', 'plugged', 'zoned out'], 'To “binge-watch” = to watch many episodes one after another.', 20],
    ['The YouTuber talked about new headphones so that people buy them. He…', 'plugged them', ['muted them', 'tuned them out', 'popped them up'], 'To “plug” a product = to promote it.', 20],
    ['An annoying ad is on, but you ignore it. You…', 'tune it out', ['turn it into content', 'go off', 'get pinged'], 'To “tune something out” = to stop noticing it.', 20],
    ['Leo is looking at the screen but not paying attention. He is…', 'zoning out', ['freaking out', 'staying plugged in', 'switching it off'], 'To “zone out” = to stop paying attention.', 20],
    ['“I am tired.” → Leo said he ___ tired.', 'was', ['is', 'has been', 'were'], 'Present “am” moves one step back to “was”.', 20],
    ['“I will call you.” → Mia said she ___ call me.', 'would', ['will', 'can', 'did'], '“will” becomes “would”.', 20],
    ['“I can help.” → Leo said he ___ help.', 'could', ['can', 'would can', 'had can'], '“can” becomes “could”.', 20],
    ['“I have missed the meeting.” → He said he ___ the meeting.', 'had missed', ['has missed', 'missed have', 'was missed'], '“have missed” becomes “had missed”.', 25],
    ['Which sentence is correct?', 'Leo told Mia that he was late.', ['Leo said Mia that he was late.', 'Leo told that he was late.', 'Leo said to that he was late.'], 'tell + person: told Mia. Say without a person: said that…', 25],
    ['“next weekend” in reported speech usually becomes…', 'the following weekend', ['the last weekend', 'this weekend', 'next weekend ago'], 'next weekend → the following weekend.', 20],
    ['In Timeline A, what happened at noon?', 'Leo missed the meeting.', ['Leo played basketball.', 'Mia didn’t come.', 'Leo met Mia early.'], 'Leo was still at home and Mia was waiting for him.', 20],
    ['In Timeline B, how did Leo feel in the evening?', 'Relaxed', ['Disappointed', 'Guilty', 'Angry'], 'Leo said: “I feel relaxed.”', 20]
  ],
  alias: ['get sucked in', 'scroll guilt', 'pop up', 'binge-watch', 'switch it off', 'go off', 'get pinged', 'zone out', 'turn it into content', 'mute', 'stay plugged in', 'freak out over likes', 'plug', 'get inside your head', 'tune it out', 'switch off',
    'notification', 'screen time', 'social media', 'advertisement', 'follower', 'comment', 'password', 'battery', 'online', 'offline', 'distraction', 'video', 'group chat', 'smartphone', 'Wi-Fi', 'time limit'],
  telephone: [
    'I accidentally liked my teacher’s photo from 2017.', 'My cat has more followers than I do.', 'I will never watch another video at 3 AM.', 'I can survive without Wi-Fi for ten minutes.',
    'Yesterday, I watched a video about how to stop watching videos.', 'I have forgotten my own password again.', 'I am watching five different series at the moment.', 'My phone is smarter than my alarm clock.',
    'I will become famous for doing absolutely nothing.', 'I spent my entire Saturday looking for something to watch.', 'I have watched the same funny video twenty times.', 'I can explain everything, but I need more Wi-Fi.'
  ],
  telephoneR: [
    'She said (that) she had accidentally liked her teacher’s photo from 2017.', 'He said (that) his cat had more followers than he did.', 'She said (that) she would never watch another video at 3 AM.', 'He said (that) he could survive without Wi-Fi for ten minutes.',
    'She said (that) she had watched a video about how to stop watching videos the day before.', 'He said (that) he had forgotten his own password again.', 'She said (that) she was watching five different series at that moment.', 'He said (that) his phone was smarter than his alarm clock.',
    'She said (that) she would become famous for doing absolutely nothing.', 'He said (that) he had spent his entire Saturday looking for something to watch.', 'She said (that) she had watched the same funny video twenty times.', 'He said (that) he could explain everything, but he needed more Wi-Fi.'
  ],
  telephoneEx: 'Student 1 said they had spent four hours watching videos the day before.'
};
