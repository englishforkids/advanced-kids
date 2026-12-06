/* ════════════════════════════════════════════════════════════════════
   LESSON 35 · THE GLITCH IN REALITY: WHAT IF...?
   Частина 1 — СЮЖЕТ: персонажі, сцени, діалоги, логи, граматика, місії,
   breakout, фінали, Game Zone, нотатки вчителя.
   Банки завдань — у content-banks.js.
   Тексти для учнів — англійською. Українська — лише у Vocabulary Bank
   і в Teacher Notes.
   ════════════════════════════════════════════════════════════════════ */
window.L35 = window.L35 || {};
(function (L) {
'use strict';

L.meta = {
  n: 35,
  course: 'Advanced Kids 2.0',
  title: 'The Glitch in Reality',
  question: 'What if...?',
  subtitle: 'One game. Four timelines. One last chance to fix everything.',
  tagline: 'One decision can change everything.',
  topic: 'Advanced Conditionals',
  storageKey: 'ak2-lesson35-v1',
  liveChannel: 'lesson35',
  courseLink: '../../',
  grammarLink: '../../#grammar?topic=advanced-conditionals',
  wordsLink: '../../#words?lesson=34'
};

/* ─── Персонажі ─── */
L.cast = {
  leo:     { name: 'Leo',     role: 'Gamer · acts first, thinks later', photo: 'leo', color: '#60A5FA' },
  mia:     { name: 'Mia',     role: 'Gamer · thinks about consequences', photo: 'mia', color: '#C4B5FD' },
  system:  { name: 'SYSTEM',  role: 'Simulator AI', icon: '◈', color: '#5EEAD4' },
  unknown: { name: 'UNKNOWN', role: 'Mysterious operator', icon: '?', color: '#FCD34D' }
};

/* ─── Таймлайни (колір + підпис завжди разом) ─── */
L.timelines = {
  F: { key: 'F', id: 'future', name: 'The Future',          cond: 'First Conditional',  short: 'First',  color: '#398DDD', icon: '⟶', img: 'timeline-future',      missionImg: 'mission-locked-portal' },
  S: { key: 'S', id: 'alt',    name: 'Another Reality',     cond: 'Second Conditional', short: 'Second', color: '#A78BFA', icon: '◎', img: 'timeline-alternative', missionImg: 'mission-unlimited-power' },
  T: { key: 'T', id: 'past',   name: 'The Broken Past',     cond: 'Third Conditional',  short: 'Third',  color: '#D99538', icon: '⟲', img: 'timeline-past',        missionImg: 'mission-lost-battle' },
  M: { key: 'M', id: 'mixed',  name: 'The Butterfly Effect', cond: 'Mixed Conditional', short: 'Mixed',  color: '#299D7C', icon: '⧖', img: 'timeline-mixed',       missionImg: 'mission-broken-reality' }
};

/* ─── Етапи та тривалість (Compact, хвилини — орієнтир) ─── */
L.stages = [
  { id: 's0', no: 0, name: 'Welcome & Setup',        icon: '⚙',  min: 0.5 },
  { id: 's1', no: 1, name: 'The Unexpected Glitch',  icon: '⚡', min: 2 },
  { id: 's2', no: 2, name: 'Restore Your Inventory', icon: '🎒', min: 3 },
  { id: 's3', no: 3, name: 'The System Logs',        icon: '📂', min: 4 },
  { id: 's4', no: 4, name: 'The What If Simulator',  icon: '🌀', min: 5 },
  { id: 's5', no: 5, name: 'Fix the Timelines',      icon: '🛠', min: 6 },
  { id: 's6', no: 6, name: 'The Last Save Point',    icon: '💾', min: 0.5 },
  { id: 's7', no: 7, name: 'Rewrite Reality',        icon: '🌍', min: 7 },
  { id: 's8', no: 8, name: 'Reality Restored',       icon: '🏁', min: 1 },
  { id: 's9', no: 9, name: 'Game Zone',              icon: '🎮', min: 12, extra: true }
];

/* ─── Діалоги ─── */
L.dialogues = {
  newGame: [
    { who: 'leo', t: 'Mia, check this out! I’ve found a new game!' },
    { who: 'mia', t: 'What’s it called?' },
    { who: 'leo', t: 'WHAT IF...? It says we can explore different realities.' },
    { who: 'mia', t: 'Different realities? Like an alternative universe?' },
    { who: 'leo', t: 'Exactly! Look, there’s an experimental mode.' },
    { who: 'mia', t: 'Wait! Shouldn’t we read the instructions first?' },
    { who: 'leo', t: 'Relax! I’m not a noob.' },
    { who: 'mia', t: 'Leo, don’t—' }
  ],
  broken: [
    { who: 'mia', t: 'Leo! What’s happening?!' },
    { who: 'leo', t: 'I think there’s a glitch!' },
    { who: 'mia', t: 'Look outside! Everything is changing!' },
    { who: 'leo', t: 'Okay... this might be a problem.' },
    { who: 'system', t: 'Four timelines have been corrupted.' },
    { who: 'system', t: 'Emergency team required.' },
    { who: 'mia', t: 'We need help.' },
    { who: 'leo', t: 'Players, are you ready?' }
  ],
  toInventory: [
    { who: 'system', t: 'Before you can restore reality, you must recover your gaming inventory.' },
    { who: 'mia', t: 'Let’s see what we’ve lost.' }
  ],
  toLogs: [
    { who: 'system', t: 'Inventory restored.' },
    { who: 'leo', t: 'Great! We’ve got everything back.' },
    { who: 'mia', t: 'But we still don’t know how to fix reality.' },
    { who: 'system', t: 'Five system logs have been recovered.' }
  ],
  toSimulator: [
    { who: 'leo', t: 'I understand what happened now.' },
    { who: 'mia', t: 'Understanding the problem isn’t enough. We need to fix it.' },
    { who: 'system', t: 'What If Simulator unlocked.' }
  ],
  control: [
    { who: 'system', t: 'Each timeline follows different rules.' },
    { who: 'mia', t: 'So, we can’t use the same grammar everywhere?' },
    { who: 'system', t: 'Correct.' },
    { who: 'leo', t: 'Let’s learn the rules before we break something else.' }
  ],
  toRestoration: [
    { who: 'system', t: 'Timeline rules downloaded.' },
    { who: 'leo', t: 'Finally! I think I understand how this works.' },
    { who: 'mia', t: 'Good. Now let’s put that knowledge to the test.' },
    { who: 'system', t: 'Restoration missions available.' }
  ],
  savePoint: [
    { who: 'system', t: 'All timelines restored.' },
    { who: 'system', t: 'Final save point available.' },
    { who: 'leo', t: 'Great! Let’s go home!' },
    { who: 'mia', t: 'Wait. Look at the screen.' },
    { who: 'system', t: 'You can restore your original reality.' },
    { who: 'system', t: 'Alternatively, you can create a completely new world.' },
    { who: 'leo', t: 'A world with our own rules?' },
    { who: 'system', t: 'Correct.' },
    { who: 'mia', t: 'What if we created something even better than our original world?' },
    { who: 'system', t: 'New reality requires player approval.' }
  ],
  endingA: [
    { who: 'system', t: 'Original reality successfully restored.' },
    { who: 'leo', t: 'We’re back!' },
    { who: 'mia', t: 'Finally! No glitches, no mayhem, no alternative universes.' },
    { who: 'leo', t: 'If I had read the warning, none of this would have happened.' },
    { who: 'mia', t: 'True. But if you hadn’t clicked that button, we wouldn’t know so much about alternative realities now.' },
    { who: 'leo', t: 'So... another game?' },
    { who: 'mia', t: 'As long as you read the instructions first!' },
    { who: 'leo', t: 'Deal.' },
    { who: 'system', t: 'Mission complete.' }
  ],
  endingB: [
    { who: 'system', t: 'New reality successfully generated.' },
    { who: 'leo', t: 'Wow! Look at this place!' },
    { who: 'mia', t: 'We actually created our own world.' },
    { who: 'leo', t: 'Supposing we stayed here forever, what would happen?' },
    { who: 'mia', t: 'We’d have to follow our new rules, of course.' },
    { who: 'leo', t: 'Even if things went wrong, we could work together to fix them.' },
    { who: 'mia', t: 'If we hadn’t activated that simulator, we wouldn’t be here now.' },
    { who: 'leo', t: 'Best glitch ever!' },
    { who: 'system', t: 'New adventure unlocked.' }
  ],
  outro: [
    { who: 'mia', t: 'Great job, Timeline Controllers!' },
    { who: 'leo', t: 'Now, who’s ready for another game?' }
  ]
};

/* ─── Термінал симулятора ─── */
L.terminal = {
  title: 'WHAT IF SIMULATOR',
  mode: 'EXPERIMENTAL MODE',
  warning: 'Warning: This feature has not been fully tested.',
  button: 'ACTIVATE SIMULATOR',
  error: ['CRITICAL SYSTEM ERROR', 'REALITY CORRUPTED', 'Four timelines have become unstable.', 'Emergency restoration required.']
};

/* ─── 16 слів (Lesson 34 → практика в Lesson 35) ─── */
L.vocab = [
  { w: 'perseverance', d: 'Not giving up when something is hard.',            ua: 'наполегливість',               ex: 'It took real perseverance to finish the last level.', card: 3 },
  { w: 'glitch',       d: 'A small technical error.',                          ua: 'збій',                          ex: 'A glitch made my character walk through a wall.', card: 1 },
  { w: 'revive',       d: 'Bring a defeated player back into the game.',       ua: 'відродити',                     ex: 'Wait for me — I’ll revive you!', card: 4 },
  { w: 'noob',         d: 'A new or inexperienced player.',                    ua: 'новачок',                       ex: 'Everyone is a noob in a new game.', card: 2 },
  { w: 'rage quit',    d: 'Leave a game because you are angry.',               ua: 'вийти з гри через злість',      ex: 'He lost three times and rage quit.', card: 3 },
  { w: 'gamer tag',    d: 'Your username in a video game.',                    ua: 'ігровий нікнейм',               ex: 'My gamer tag is NightWolf.', card: 2 },
  { w: 'lag',          d: 'A delay in a game.',                                ua: 'затримка',                      ex: 'I lost the match because of the lag.', card: 1 },
  { w: 'mayhem',       d: 'A lot of chaos and confusion.',                     ua: 'хаос',                          ex: 'The glitch caused total mayhem.', card: 1 },
  { w: 'sore loser',   d: 'Someone who can’t accept losing.',                  ua: 'той, хто не вміє програвати',   ex: 'Don’t be a sore loser — it’s just a game.', card: 3 },
  { w: 'bluff',        d: 'Pretend something is true to trick someone.',       ua: 'блефувати',                     ex: 'She was bluffing — her cards were terrible.', card: 5 },
  { w: 'take turns',   d: 'Do something one person at a time.',                ua: 'робити по черзі',               ex: 'Let’s take turns with the controller.', card: 4 },
  { w: 'team up',      d: 'Work together as a team.',                          ua: 'об’єднатися',                   ex: 'Let’s team up and beat the boss.', card: 4 },
  { w: 'draw a card',  d: 'Take a card from a pile.',                          ua: 'витягнути картку',              ex: 'Draw a card to see your mission.', card: 5 },
  { w: 'roleplay',     d: 'Act as a different character.',                     ua: 'грати роль',                    ex: 'In this game, we roleplay as space pilots.', card: 2 },
  { w: 'deck',         d: 'A set of playing cards.',                           ua: 'колода',                        ex: 'Shuffle the deck before you play.', card: 5 },
  { w: 'roll the dice',d: 'Throw dice to get a random number.',                ua: 'кинути кубики',                 ex: 'Roll the dice to see how far you move.', card: 5 }
];

/* Модулі інвентарю = 5 тематичних карток (їхні завдання — V01–V05 у банку) */
L.modules = [
  { id: 1, name: 'Technical Problems', icon: '🛠', task: 'V01', color: '#60A5FA' },
  { id: 2, name: 'Player Identity',    icon: '🪪', task: 'V02', color: '#C4B5FD' },
  { id: 3, name: 'Player Mindset',     icon: '🧠', task: 'V03', color: '#F9A8D4' },
  { id: 4, name: 'Team Strategy',      icon: '🤝', task: 'V04', color: '#5EEAD4' },
  { id: 5, name: 'Tabletop Mechanics', icon: '🎲', task: 'V05', color: '#FCD34D' }
];

/* ─── П’ять системних логів (фіксовані тексти; змінюється лише кількість питань) ─── */
L.logs = [
  { id: 'L1', no: '01', title: 'The Emergency Protocol', from: 'system',
    seg: ['Emergency protocol activated.',
          'You can restore reality as long as you complete all four missions. Provided that you work together, the system will give you access to the final save point.',
          'There is still hope.'] },
  { id: 'L2', no: '02', title: 'A Different World', from: 'mia',
    seg: ['Everything outside looks different. What if we lived inside a video game? We could revive after every mistake.',
          'Even if we lost a battle, we could start again.',
          'It sounds exciting, but I don’t want to live like this forever.'] },
  { id: 'L3', no: '03', title: 'Leo’s Mistake', from: 'leo',
    seg: ['Okay, I need to own up to something. I saw the warning, but I ignored it.',
          'Supposing I had read the instructions, I could have avoided the glitch.',
          'I thought I knew everything. I was wrong.'] },
  { id: 'L4', no: '04', title: 'The Butterfly Effect', from: 'system',
    seg: ['Timeline analysis complete.',
          'Leo activated an unstable simulator. As a result, several realities are now connected.',
          'If Leo hadn’t activated the simulator, reality would be normal now.',
          'One past decision has changed the present.'] },
  { id: 'L5', no: '05', title: 'The Last Save Point', from: 'unknown',
    seg: ['There is one final save point.',
          'You can access it on condition that you restore all four timelines.',
          'But be careful. You will have to make one final decision: restore your original world or create a completely new reality.'] }
];

L.discovery = {
  lines: [
    { t: 'As long as you complete all four missions...', log: 'L1', mark: 'As long as' },
    { t: 'What if we lived inside a video game?', log: 'L2', mark: 'What if' },
    { t: 'Supposing I had read the instructions...', log: 'L3', mark: 'Supposing' },
    { t: 'If Leo hadn’t activated the simulator...', log: 'L4', mark: 'If' },
    { t: 'On condition that you restore all four timelines...', log: 'L5', mark: 'On condition that' }
  ],
  q: 'What do all these sentences have in common?',
  a: 'They talk about conditions, possible situations and different results.'
};

/* ─── Grammar Discovery: чотири таймлайни ─── */
L.grammar = {
  F: {
    example: 'As long as we work together, we’ll restore reality.',
    hl: ['As long as we work together', 'we’ll restore reality'],
    diagram: ['Present condition', 'Possible future result'],
    ccq: [['Are we talking about the past?', 'No.'], ['Is restoring reality possible?', 'Yes.'], ['What is the condition?', 'We must work together.']],
    rule: { name: 'FIRST CONDITIONAL', use: 'We use it to talk about a real condition and a possible future result.',
            cond: 'Conjunction + Present Simple', res: 'will / can / may + base verb' },
    expr: [
      { n: 'As long as', m: 'If this condition is met.', ua: 'За умови, що', ex: 'As long as you don’t rage quit, you can finish the mission.' },
      { n: 'Provided that', m: 'If a specific condition is met.', ua: 'За умови, що', ex: 'Provided that we fix the glitch, the game will work again.' },
      { n: 'On condition that', m: 'Only under this specific condition.', ua: 'За тієї умови, що', ex: 'You can access the next level on condition that you complete this mission.' },
      { n: 'Suppose / Supposing', m: 'Imagine this possible situation.', ua: 'Припустімо, що', ex: 'Suppose the game crashes again. What will we do?' }
    ],
    note: 'Suppose and supposing can introduce imagined possibilities in different time frames — real future, unreal present or unreal past.',
    check: { kind: 'mcq', q: 'Which sentence is correct?', o: ['As long as we will team up, we will win.', 'As long as we team up, we will win.'], a: 1,
             why: 'Use Present Simple in the condition clause in this future conditional.' }
  },
  S: {
    example: 'Supposing we had unlimited lives, we could try anything.',
    hl: ['Supposing we had unlimited lives', 'we could try anything'],
    diagram: ['Real present', 'Imaginary alternative reality'],
    ccq: [['Do we really have unlimited lives?', 'No.'], ['Are we imagining something?', 'Yes.'], ['Does Past Simple refer to the past in this example?', 'No.']],
    rule: { name: 'SECOND CONDITIONAL', use: 'We use it to imagine an unreal or unlikely situation now or in the future.',
            cond: 'Conjunction + Past Simple', res: 'would / could / might + base verb' },
    expr: [
      { n: 'Even if', m: 'The result would not change.', ua: 'Навіть якби', ex: 'Even if I had unlimited power, I wouldn’t cheat.' },
      { n: 'Suppose / Supposing', m: 'Let’s imagine a different situation.', ua: 'Припустімо, що', ex: 'Supposing I could revive anyone, I would help my teammates.' },
      { n: 'What if...?', m: 'Imagine this situation. What might happen?', ua: 'А що, якби...?', ex: 'What if you lived inside Minecraft?', reply: 'I would build an enormous castle.' }
    ],
    note: 'Past Simple here does NOT mean the past. It shows that the situation is imaginary.',
    check: { kind: 'gap', q: 'Even if I ___ (be) the best player in the world, I wouldn’t become arrogant.', accept: ['were', 'was'], best: 'were',
             why: 'We are imagining an unreal situation. “Were” is the preferred form; “was” is common in informal English.' }
  },
  T: {
    example: 'Supposing Leo had read the warning, he could have avoided the glitch.',
    hl: ['Supposing Leo had read the warning', 'he could have avoided the glitch'],
    diagram: ['Real past event', 'Imaginary alternative past result'],
    ccq: [['Did Leo read the warning?', 'No.'], ['Did the glitch happen?', 'Yes.'], ['Can we really change what happened in the past?', 'No.']],
    rule: { name: 'THIRD CONDITIONAL', use: 'We use it to imagine how the past could have been different. In reality, something different happened.',
            cond: 'Conjunction + Past Perfect', res: 'would / could / might have + past participle' },
    examples: ['Supposing we had teamed up, we could have won the match.',
               'Even if Leo had checked the internet connection, the glitch would still have happened.',
               'What if Leo hadn’t clicked the button?',
               'What would have happened if Leo had listened to Mia?'],
    note: 'Reality: Leo didn’t read the warning, so the glitch happened. The Third Conditional imagines the other path.',
    check: { kind: 'fix', q: 'Find the mistake:', s: 'Supposing we had played better, we would win yesterday’s match.', wrong: ['win'],
             fixed: 'Supposing we had played better, we would have won yesterday’s match.', why: 'The imagined result is also in the past.' }
  },
  M: {
    example: 'If Leo hadn’t activated the simulator, reality would be normal now.',
    hl: ['If Leo hadn’t activated the simulator', 'reality would be normal now'],
    diagram: ['Imaginary past condition', 'Imaginary present result'],
    ccq: [['When did Leo activate the simulator?', 'In the past.'], ['When is reality broken?', 'Now.'], ['Are the condition and result in different time periods?', 'Yes.']],
    rule: { name: 'MIXED CONDITIONAL', use: 'We use it when an imagined past situation has an imagined result in the present or future.',
            cond: 'If / Supposing + Past Perfect', res: 'would / could / might + base verb' },
    examples: ['If Leo had listened to Mia, they wouldn’t have this problem now.',
               'Supposing I had practised more, I would be a better player now.',
               'If we hadn’t lost yesterday, we would be in the final tomorrow.'],
    note: 'In this lesson we only use one kind of mixed conditional: past condition → present or future result.',
    check: { kind: 'mcq', q: 'If I had bought a better computer last year, I ___ less lag now.', o: ['would experience', 'would have experienced'], a: 0,
             why: 'The condition is in the past, but the result is now.' }
  }
};

L.cheat = {
  rows: [
    { k: 'F', cond: 'Present Simple', res: 'will / can / may + V1',              mean: 'Real future possibility',      ex: 'As long as we team up, we’ll win.' },
    { k: 'S', cond: 'Past Simple',    res: 'would / could / might + V1',         mean: 'Imaginary present or future',  ex: 'Supposing I could fly, I would visit Japan.' },
    { k: 'T', cond: 'Past Perfect',   res: 'would / could / might have + V3',    mean: 'Imaginary past',               ex: 'If Leo had read the warning, he could have avoided the glitch.' },
    { k: 'M', cond: 'Past Perfect',   res: 'would / could / might + V1',         mean: 'Past affects present or future', ex: 'If Leo hadn’t activated the simulator, reality would be normal now.' }
  ],
  expr: [
    ['As long as', 'a necessary condition'],
    ['Provided that', 'a specific condition'],
    ['On condition that', 'a specific requirement'],
    ['Even if', 'the result does not change'],
    ['Suppose / Supposing', 'imagine a situation'],
    ['What if...?', 'ask about a possible or imagined situation']
  ],
  accuracy: [
    { h: 'These expressions are not tied to one conditional type.', ex: ['Even if I lose, I won’t rage quit. (real future)', 'Even if I lost, I wouldn’t rage quit. (imaginary)', 'Even if I had lost, I wouldn’t have rage quit. (imaginary past)'] },
    { h: 'Suppose / supposing can introduce real possibilities and imagined situations.', ex: ['Suppose the game crashes again. What will we do?', 'Supposing we had unlimited lives, we could try anything.'] },
    { h: 'What if...? usually starts a question, not an ordinary statement.', ex: ['What if the game crashes again? — We’ll restart it.', 'What if the game became real? — I would explore every level.', 'What if Leo hadn’t clicked the button? — Everything would have stayed normal.'] },
    { h: 'Third Conditional: something different happened in reality.', ex: ['If Leo had read the warning, he could have avoided the glitch. → He didn’t read it. The glitch happened.'] }
  ]
};

/* ─── П’ять місій (сюжет фіксований; завдання беруться з банків) ─── */
L.missions = [
  { no: 1, k: 'F', title: 'The Locked Portal', img: 'mission-locked-portal', grammarPin: 'F01', speakPin: 'SF01',
    scene: 'Leo and Mia stand before a locked blue energy portal.',
    lines: [{ who: 'system', t: 'The first portal is locked.' }, { who: 'mia', t: 'We can’t open it alone.' }, { who: 'leo', t: 'Then let’s work together!' }],
    decision: { q: 'How will you open the portal?', key: 'portal', opts: [
      { id: 'A', t: 'Work together.', res: 'Teamwork mode activated. All players work together.' },
      { id: 'B', t: 'Let the best player lead.', res: 'Leader mode activated. One player leads and the others provide support.' },
      { id: 'C', t: 'Roll the dice and choose a leader.', res: 'Random leader mode activated.', dice: true }] },
    done: 'FUTURE TIMELINE RESTORED.' },
  { no: 2, k: 'S', title: 'Unlimited Power', img: 'mission-unlimited-power', grammarPin: 'S01', speakPin: 'SS01',
    scene: 'A purple holographic power-selection chamber.',
    lines: [{ who: 'system', t: 'You have discovered a new reality.' }, { who: 'system', t: 'In this simulation, every player can choose one special ability.' },
            { who: 'leo', t: 'Unlimited power? Now we’re talking!' }, { who: 'mia', t: 'Think carefully this time.' }],
    abilities: [
      { id: 'teleport', n: 'Teleportation', ic: '✦', starter: 'Supposing I could teleport, I would...' },
      { id: 'time', n: 'Time Control', ic: '⏳', starter: 'Supposing I could control time, I would...' },
      { id: 'lives', n: 'Unlimited Lives', ic: '♥', starter: 'Supposing I had unlimited lives, I would...' }],
    peer: 'Would you choose the same ability? Why?',
    done: 'ALTERNATIVE REALITY STABILISED.' },
  { no: 3, k: 'T', title: 'The Lost Battle', img: 'mission-lost-battle', grammarPin: 'T01', speakPin: 'ST01',
    scene: 'A replay of Leo’s previous gaming match.',
    story: 'Leo didn’t revive his teammate. He tried to fight alone, and his team lost.',
    lines: [{ who: 'leo', t: 'I thought I could win on my own.' }, { who: 'mia', t: 'Well, that didn’t work.' }],
    after: [{ who: 'system', t: 'Alternative past calculated.' }, { who: 'leo', t: 'So, I could have made better decisions.' },
            { who: 'mia', t: 'Exactly. You can’t change what happened, but you can learn from it.' }],
    done: 'PAST TIMELINE RESTORED.' },
  { no: 4, k: 'M', title: 'The Broken Reality', img: 'mission-broken-reality', grammarPin: 'M01', speakPin: 'SM00',
    scene: 'Two alternative versions of the same gaming room.',
    split: [{ h: 'Timeline A', t: 'Leo reads the warning. Everything is normal now.' }, { h: 'Timeline B', t: 'Leo ignores the warning. Reality is broken now.' }],
    after: [{ who: 'mia', t: 'Four timelines restored!' }, { who: 'leo', t: 'Does that mean we’re finished?' }],
    done: 'PAST AND PRESENT SUCCESSFULLY RECONNECTED.' },
  { no: 5, k: 'X', title: 'The Final Deal', img: 'mission-final-deal', grammarPin: 'X01', speakPin: 'SX01', key: true,
    scene: 'A golden save point terminal.',
    lines: [{ who: 'system', t: 'All four timelines have been repaired.' }, { who: 'system', t: 'However, the final save point is still locked.' },
            { who: 'unknown', t: 'I can give you access, but there is one condition.' }],
    after: [{ who: 'system', t: 'Access granted.' }, { who: 'system', t: 'Opening the last save point.' }, { who: 'mia', t: 'This is it.' }, { who: 'leo', t: 'Our last chance.' }],
    done: 'FINAL ACCESS KEY UNLOCKED.' }
];

/* ─── Breakout: Reality Builder ─── */
L.worlds = [
  { id: 'game',   n: 'Game World',     d: 'Everyone can explore, complete quests and unlock special abilities.', img: 'world-game',   ic: '🗡' },
  { id: 'future', n: 'Future World',   d: 'Technology makes everyday life easier.',                              img: 'world-future', ic: '🚀' },
  { id: 'school', n: 'Perfect School', d: 'Students can create their own school rules.',                         img: 'world-school', ic: '🏫' },
  { id: 'custom', n: 'Custom World',   d: 'Create any reality you can imagine.',                                 img: 'world-custom', ic: '✨' }
];
L.builder = [
  { id: 'rule',    k: 'F', h: 'Create a Rule',            q: 'What will people be allowed to do? Under what condition?', starter: 'Everyone can ... as long as ...',
    ex: 'Everyone can use special powers as long as they help others.', hint: 'Condition: Present Simple. Result: can / will.' , role: 'Rule Maker' },
  { id: 'ability', k: 'S', h: 'Imagine an Ability',       q: 'What special ability would make life better?', starter: 'Supposing we could ..., we would ...',
    ex: 'Supposing we could teleport, we would travel anywhere for free.', hint: 'Imaginary: could / Past Simple → would + verb.', role: 'World Designer' },
  { id: 'past',    k: 'T', h: 'Change a Past Event',      q: 'What could have happened differently in the past?', starter: 'If people had ..., they could have ...',
    ex: 'If people had invented teleportation in 2000, they could have travelled around the world much faster.', hint: 'had + V3 → could have + V3.', role: 'Time Traveller' },
  { id: 'present', k: 'M', h: 'Connect the Past and Present', q: 'How would that same past event affect life now?', starter: 'If people had ..., we would / wouldn’t ... now.',
    ex: 'If people had invented teleportation in 2000, we wouldn’t need cars now.', hint: 'Same past event as Step 3! had + V3 → would + verb + now.', role: 'Reality Analyst' }
];
L.wordBank = {
  Abilities: ['fly', 'teleport', 'revive', 'pause time', 'become invisible', 'read minds'],
  Technology: ['robots', 'time machine', 'virtual reality', 'flying cars', 'teleportation', 'artificial intelligence'],
  'Rules and Gaming': ['team up', 'take turns', 'special abilities', 'help others', 'perseverance', 'fair play']
};
L.roles = [
  { id: 'rule', n: 'Rule Maker', k: 'F' }, { id: 'ability', n: 'World Designer', k: 'S' },
  { id: 'past', n: 'Time Traveller', k: 'T' }, { id: 'present', n: 'Reality Analyst', k: 'M' }
];
/* кількість учнів → розміри груп */
L.defaultGroups = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [2, 3], 6: [3, 3], 7: [3, 4], 8: [4, 4] };
L.mission = {
  brief: ['The simulator can create one new reality.',
          'Work together and design a world where you would love to live.',
          'Create one rule, imagine one special ability and explore how changing the past could affect your world.',
          'Present your reality and convince the other players to choose it.'],
  steps: ['Choose one world.', 'Discuss four conditional ideas.', 'Make sure everyone has something to say.', 'Prepare a short presentation.', 'Convince the class to choose your reality.'],
  icq: [['How many conditional ideas do you need?', 'Four.'], ['Do you need to write everything?', 'No.'], ['Does everyone need to speak?', 'Yes.'], ['How much preparation time do you have?', 'Four minutes.']],
  template: ['Welcome to our world!', 'Our reality is called...', 'Everyone can... as long as...', 'Supposing we could..., we would...', 'If people had..., they could have...', 'If people had..., we would... now.', 'Choose our reality because...'],
  audience: ['Listen to the other team’s ideas.', 'Decide which idea you like most.', 'Prepare one quick question.'],
  peerQs: ['What if someone broke your rules?', 'Would everyone be happy in your world?', 'Even if your world had problems, would you still live there?', 'What would you change about their world?'],
  examples: [
    { h: 'Example A — Game World', lines: ['Welcome to our Game World!', 'Everyone can have special powers as long as they don’t hurt other players.', 'Supposing we had unlimited lives, we could explore without being afraid of losing.',
      'If people had invented teleportation earlier, they could have travelled around the world much faster.', 'If people had invented teleportation earlier, we wouldn’t need cars now.', 'Choose our world because life would be one big adventure!'] },
    { h: 'Example B — Perfect School', lines: ['Welcome to the best school in the world!', 'Students can choose their subjects provided that they study regularly.', 'Supposing we had robot teachers, we could learn at any time.',
      'If schools had introduced educational games earlier, students could have enjoyed their lessons more.', 'If schools had introduced educational games earlier, learning might be more exciting now.', 'Choose our school because learning should be fun!'] }
  ],
  schedule: [{ id: 'instr', n: 'Instructions', sec: 60 }, { id: 'prep', n: 'Preparation', sec: 240 }, { id: 'pres', n: 'Presentations & voting', sec: 120 }]
};

/* ─── Фінал ─── */
L.milestones = [
  { id: 'future', t: 'Future timeline restored.' },
  { id: 'alt',    t: 'Alternative reality stabilised.' },
  { id: 'past',   t: 'Past timeline repaired.' },
  { id: 'mixed',  t: 'Past and present reconnected.' },
  { id: 'final',  t: 'Final reality selected.' }
];
L.reflection = {
  qs: ['What will you do this weekend as long as you have enough free time?', 'What if you could enter any fictional world?',
       'What could Leo have done differently?', 'How would Leo’s life be different now if he hadn’t activated the simulator?'],
  can: ['Talk about real future possibilities.', 'Imagine different realities.', 'Talk about alternative past events.',
        'Connect past decisions with present results.', 'Use advanced conditional expressions.']
};

/* ─── Game Zone ─── */
L.quiz = [
  { q: 'As long as we ___ together, we’ll win.', o: ['work', 'worked', 'will work', 'had worked'], a: 0 },
  { q: 'Provided that we fix the glitch, the game ___ again.', o: ['worked', 'will work', 'would have worked', 'had worked'], a: 1 },
  { q: 'Supposing you had superpowers, what ___ you do?', o: ['will', 'did', 'would', 'have'], a: 2 },
  { q: 'Even if I lost, I ___ rage quit.', o: ['won’t', 'wouldn’t', 'didn’t', 'hadn’t'], a: 1 },
  { q: 'If we had teamed up, we could ___ won.', o: ['be', 'had', 'have', 'having'], a: 2 },
  { q: 'If Leo had read the warning, he ___ avoided the glitch.', o: ['will have', 'could have', 'would', 'can'], a: 1 },
  { q: 'If I had practised more, I ___ better at gaming now.', o: ['would be', 'would have been', 'had been', 'was'], a: 0 },
  { q: 'Which conditional connects an imaginary past condition with a present result?', o: ['First', 'Second', 'Third', 'Mixed'], a: 3 },
  { q: 'What does “even if” mean?', o: ['Only yesterday', 'The result stays the same', 'Before something', 'Because of'], a: 1 },
  { q: 'What does “provided that” mean?', o: ['Only if', 'After', 'Although', 'Never'], a: 0 },
  { q: 'Which phrase is correct in a future conditional?', o: ['As long as we will practise', 'As long as we practise', 'As long as we practising', 'As long as we will practising'], a: 1 },
  { q: '“What if we had unlimited lives?” describes...', o: ['A past fact', 'A command', 'An imaginary situation', 'A daily routine'], a: 2 }
];
L.wheel = [
  { q: 'What if you could pause time?', k: 'S', starter: 'If I could pause time, I would...' },
  { q: 'What might have happened if Leo hadn’t clicked the button?', k: 'T', starter: 'If Leo hadn’t clicked the button, he might have...' },
  { q: 'What if video games disappeared tomorrow?', k: 'S', starter: 'If video games disappeared, I would...' },
  { q: 'What will you do as long as you have enough free time this weekend?', k: 'F', starter: 'As long as I have enough free time, I will...' },
  { q: 'How would your life be different now if you had never used the internet?', k: 'M', starter: 'If I had never used the internet, I would... now.' },
  { q: 'What if you could speak every language?', k: 'S', starter: 'If I could speak every language, I would...' },
  { q: 'Supposing your team had practised more, what could have happened yesterday?', k: 'T', starter: 'Supposing we had practised more, we could have...' },
  { q: 'Even if you became famous, what would you never do?', k: 'S', starter: 'Even if I became famous, I would never...' }
];

/* ─── Відео (необов’язково). Немає файлу — немає плеєра. ─── */
L.videos = {
  activation: { n: 'The Activation', d: 'Leo clicks the simulator. Mia reacts. The room begins changing.' },
  timelines:  { n: 'Four Timelines', d: 'Four coloured portals appear around Leo and Mia.' },
  savepoint:  { n: 'The Last Save Point', d: 'A golden save point emerges from a dark digital chamber.' }
};

})(window.L35);
