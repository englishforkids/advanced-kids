/* ════════════════════════════════════════════════════════════════════
   LESSON 36 · БАНКИ ЗАВДАНЬ для Smart Task Distribution 2.0
   pin — обов’язкові завдання за замовчуванням (ідуть першими)
   d — складність 1–3, sec — орієнтовний час відповіді
   f: open (відкрита відповідь, підтверджує вчитель) · mcq · gap · fix · transform · tf
   Граматика: k = F / S / T / M (тип умовного речення)
   ════════════════════════════════════════════════════════════════════ */
(function (L) {
const W = (id, q, a, o) => Object.assign({ id, f: 'open', q, a, d: 1, sec: 20, tag: 'w' }, o || {});
L.banks = {};

/* ── WARM-UP (20) ── */
L.banks.warmup = [
  W('W01', 'What would your gamer tag be?', 'My gamer tag would be ShadowWolf.', { pin: 1, starter: 'My gamer tag would be...' }),
  W('W02', 'What everyday activity should give you XP?', 'Doing homework should give me XP.', { pin: 2, starter: '... should give me XP.' }),
  W('W03', 'What special ability would you choose?', 'I’d choose teleportation.', { pin: 3, starter: 'I’d choose...' }),
  W('W04', 'What would be your first real-life quest?', 'I’d try to finish all my homework.', { pin: 4, starter: 'My first quest would be...' }),
  W('W05', 'Would you enjoy living in a video game? Why?', 'Yes, because life would be more exciting.', { pin: 5, d: 2, sec: 25, starter: 'Yes / No, because life would...' }),
  W('W06', 'What activity should give you bonus points?', 'Helping my family should give me bonus points.', { starter: '... should give me bonus points.' }),
  W('W07', 'What would be the easiest way to level up?', 'The easiest way would be to sleep eight hours.', { starter: 'The easiest way would be...' }),
  W('W08', 'What would be the funniest achievement to unlock?', '“Woke up before the alarm” would be the funniest achievement.', { d: 2, starter: 'The funniest achievement would be...' }),
  W('W09', 'Would you prefer to play alone or team up with your friends?', 'I’d prefer to team up with my friends.', { starter: 'I’d prefer to...' }),
  W('W10', 'What would your first unlocked skill be?', 'My first unlocked skill would be speed reading.', { starter: 'My first unlocked skill would be...' }),
  W('W11', 'Which boring everyday task would you turn into a quest?', 'I’d turn washing the dishes into a quest.', { d: 2, starter: 'I’d turn... into a quest.' }),
  W('W12', 'What would your character look like?', 'My character would wear a black hoodie and glowing sneakers.', { d: 2, sec: 25, starter: 'My character would...' }),
  W('W13', 'What would your favourite reward be?', 'My favourite reward would be a day without homework.', { starter: 'My favourite reward would be...' }),
  W('W14', 'What kind of quest would you never accept?', 'I would never accept a quest to clean the whole school.', { d: 2, starter: 'I would never accept a quest to...' }),
  W('W15', 'What would be the hardest level in everyday life?', 'Getting up on Monday morning would be the hardest level.', { d: 2, starter: '... would be the hardest level.' }),
  W('W16', 'Which real-life skill would you level up first?', 'I would level up my cooking skills first.', { starter: 'I would level up... first.' }),
  W('W17', 'What would you do if you lost all your XP?', 'I would start again and try harder.', { d: 2, starter: 'If I lost all my XP, I would...' }),
  W('W18', 'Who would you team up with first in real-life Game Mode? Why?', 'I would team up with my best friend because we work well together.', { d: 2, sec: 25, starter: 'I would team up with...' }),
  W('W19', 'What item would you always keep in your inventory?', 'I would always keep a phone charger in my inventory.', { starter: 'I would always keep...' }),
  W('W20', 'What would make you want to rage quit real life for a minute?', 'Slow Wi-Fi would make me want to rage quit.', { d: 2, starter: '... would make me want to rage quit.' })
];

/* ── VOCABULARY (36): 5 головних питань (pin) + 15 follow-up + 16 Word Challenges ── */
const V = (id, ev, q, a, o) => Object.assign({ id, ev, f: 'open', q, a, d: 1, sec: 30, tag: 'ev' + ev }, o || {});
L.banks.vocab = [
  V('V01', 1, 'Why did the passenger give up?', 'The bus kept freezing because of lag, and the passenger got angry.', { pin: 1, main: true, words: ['lag', 'glitch', 'rage-quit'] }),
  V('V02', 2, 'Why hasn’t the new player given up?', 'He has perseverance. He keeps trying even when things are difficult.', { pin: 2, main: true, words: ['perseverance', 'noob'] }),
  V('V03', 3, 'What is causing the chaos?', 'People don’t want to take turns.', { pin: 3, main: true, words: ['take-turns', 'mayhem'] }),
  V('V04', 4, 'How are some players trying to trick the others?', 'They bluff about the cards they have.', { pin: 4, main: true, words: ['bluff', 'deck'] }),
  V('V05', 5, 'Why is the team having problems?', 'One player is a sore loser and refuses to help the team.', { pin: 5, main: true, words: ['sore-loser', 'team-up'] }),
  /* follow-ups */
  V('V06', 1, 'What would you do if your bus kept freezing?', 'I would get off and walk to school.', { d: 2, starter: 'If my bus kept freezing, I would...' }),
  V('V07', 1, 'What is the difference between lag and a glitch?', 'Lag is a delay; a glitch is an error — something goes wrong.', { d: 3, sec: 35, words: ['lag', 'glitch'] }),
  V('V08', 1, 'Why do some gamers rage quit?', 'Because they get angry when they lose or when the game is unfair.', { d: 2, words: ['rage-quit'] }),
  V('V09', 2, 'How could you help a noob?', 'I could explain the rules and team up with him.', { d: 2, starter: 'I could...' }),
  V('V10', 2, 'What does his gamer tag tell us about him?', 'His gamer tag UltimateHero shows he wants to be a hero, but he isn’t very good yet.', { d: 2, words: ['gamer-tag'] }),
  V('V11', 2, 'Why is perseverance important?', 'Because you can’t win if you give up after the first mistake.', { d: 2, words: ['perseverance'] }),
  V('V12', 3, 'Would shopping be fun if you had to roll the dice?', 'It would be fun once, but it would be annoying every day.', { d: 2, starter: 'Shopping would be...' }),
  V('V13', 3, 'What should customers do before paying?', 'They should draw a card.', { words: ['draw-a-card'] }),
  V('V14', 3, 'How could people stop the mayhem?', 'They could take turns and wait in the queue.', { d: 2, words: ['mayhem', 'take-turns'] }),
  V('V15', 4, 'Is bluffing always a bad thing in a game?', 'No. In card games, bluffing is part of the game and it can be fun.', { d: 3, sec: 35, words: ['bluff'] }),
  V('V16', 4, 'What character would you roleplay as?', 'I would roleplay as a detective.', { starter: 'I would roleplay as...' }),
  V('V17', 4, 'What would you put in your deck?', 'I would put power-up cards and a few surprise cards in my deck.', { d: 2, starter: 'I would put... in my deck.' }),
  V('V18', 5, 'Would you help a teammate who refused to help you?', 'Yes, I would revive him, because we are a team.', { d: 2, starter: 'Yes / No, I would...' }),
  V('V19', 5, 'Why is it important to team up?', 'Because a team can complete challenges that one player can’t.', { d: 2, words: ['team-up'] }),
  V('V20', 5, 'What does it mean to revive a character?', 'To bring an eliminated character back into the game.', { words: ['revive'] })
];
/* Word Challenges — по одному на кожне слово, прив’язані до події, де слово з’являється */
L.vocab.forEach((v, i) => {
  L.banks.vocab.push(V('X' + String(i + 1).padStart(2, '0'), v.ev,
    'Word challenge: explain “' + v.w + '” in your own words and give your own example.',
    v.d + ' Example: ' + v.ex, { d: 2, sec: 30, words: [v.id], wc: v.id }));
});

/* ── LISTENING (25): 5 головних + 10 додаткових + 10 true/false ── */
const Q = (id, q, a, o) => Object.assign({ id, f: 'open', q, a, d: 1, sec: 15, tag: 'l' }, o || {});
const TF = (id, q, ans, why) => ({ id, f: 'tf', q, ans, a: (ans ? 'True. ' : 'False. ') + why, d: 1, sec: 12, tag: 'tf' });
L.banks.listening = [
  Q('L01', 'What could people do when Game Mode first started?', 'They could earn XP, complete quests and unlock new abilities.', { pin: 1, d: 2, sec: 18 }),
  Q('L02', 'What two problems are making life difficult?', 'People refuse to take turns, and glitches cause problems.', { pin: 2, d: 2, sec: 18 }),
  Q('L03', 'What should Leo have done earlier?', 'He should have read the instructions.', { pin: 3 }),
  Q('L04', 'What would the world be like now if the controller hadn’t been activated?', 'The world would still be normal.', { pin: 4, d: 2 }),
  Q('L05', 'What two things must players do to restore reality?', 'Repair the system and complete the final team challenge.', { pin: 5, d: 2, sec: 18 }),
  Q('L06', 'Who is speaking?', 'The Game Master.'),
  Q('L07', 'What changed after Game Mode started?', 'Everyday life became a game.'),
  Q('L08', 'Does the Game Master want players to panic?', 'No.'),
  Q('L09', 'Can the players restore reality?', 'Yes.'),
  Q('L10', 'Should players work together?', 'Yes.'),
  Q('L11', 'Do players have to collect coins to win?', 'No.'),
  Q('L12', 'Who makes the final decision?', 'The players.'),
  Q('L13', 'What two possible outcomes does the Game Master mention?', 'Returning to normal life or keeping some game features.', { d: 2, sec: 18 }),
  Q('L14', 'What does the Game Master want players to be ready for?', 'Impossible or unexpected situations.', { d: 2 }),
  Q('L15', 'What does the Game Master say at the end?', 'Good luck, players.'),
  TF('L16', 'At first, Game Mode seemed fun.', true, 'Everything seemed fun at first.'),
  TF('L17', 'People are happy to take turns.', false, 'People are refusing to take turns.'),
  TF('L18', 'Leo read the instructions carefully.', false, 'If he had read them, he might have avoided the problems.'),
  TF('L19', 'The world is still normal now.', false, 'It would be normal only if the controller hadn’t been activated.'),
  TF('L20', 'The players can restore reality.', true, 'You can restore reality, provided that...'),
  TF('L21', 'The Game Master tells the players to panic.', false, 'He says: “Don’t panic.”'),
  TF('L22', 'To restore reality, players must repair the system.', true, 'Repair the system and complete the final team challenge.'),
  TF('L23', 'The final challenge is for one player only.', false, 'It is a team challenge.'),
  TF('L24', 'The Game Master decides how the story ends.', false, '“The choice is yours.”'),
  TF('L25', 'In Game Mode, people could earn XP for everyday activities.', true, 'You could earn XP for everyday activities.')
];

/* ── GRAMMAR (32) — модулі ремонту ── */
const G = (id, k, f, o) => Object.assign({ id, k, f, d: 2, sec: 30, tag: k }, o);
L.banks.grammar = [
  G('G01', 'F', 'mcq', { pin: 1, mod: 'Time Limit', q: 'As long as players ___ their quests before midnight, they will earn bonus XP.', o: ['complete', 'will complete', 'would complete'], c: 0,
    why: 'Use the present simple for a real future condition.', d: 1 }),
  G('G02', 'S', 'fix', { pin: 2, mod: 'Extra Lives', q: 'Find and correct the mistake.', s: 'Even if I had three lives, I will still be careful.',
    a: 'Even if I had three lives, I would still be careful.', accept: ['even if i had three lives, i would still be careful', 'even if i had three lives, i\'d still be careful'],
    why: 'This is an imaginary situation, so we use would + base verb.', hint: 'Which word is wrong? A) had  B) will  C) careful → change it to “would”.' }),
  G('G03', 'T', 'mcq', { pin: 3, mod: 'Undo the Mistake', q: 'Supposing Leo had read the instructions, he ___ the problem.', o: ['could avoid', 'can avoid', 'could have avoided'], c: 2,
    why: 'The condition and result are both in the imaginary past.' }),
  G('G04', 'M', 'mcq', { pin: 4, mod: 'Normal Reality', q: 'If the controller hadn’t been activated, people ___ normal lives now.', o: ['would have lived', 'would be living', 'will be living'], c: 1,
    why: 'The imagined condition is in the past, but the result is now.', d: 3, sec: 35 }),
  G('G05', 'F', 'transform', { pin: 5, mod: 'Multiplayer Access', q: 'Rewrite using “on condition that”.', s: 'You can unlock multiplayer mode only if you agree to help other players.',
    a: 'You can unlock multiplayer mode on condition that you agree to help other players.', accept: ['you can unlock multiplayer mode on condition that you agree to help other players'],
    why: '“On condition that” introduces a necessary condition.', hint: 'Replace “only if” with “on condition that”. Keep the present simple.' }),
  G('G06', 'F', 'gap', { q: 'Provided that everyone ___ the rules, life will be fair.', v: 'follow', a: 'follows', accept: ['follows'], why: 'Real future condition → present simple (everyone + follows).', d: 1 }),
  G('G07', 'S', 'gap', { q: 'Suppose you ___ teleport anywhere. Where would you go?', v: 'can', a: 'could', accept: ['could'], why: 'Imaginary situation → past form of can = could.' }),
  G('G08', 'T', 'gap', { q: 'What if Leo had never found the controller? How ___ his evening have been different?', a: 'would / could / might', accept: ['would', 'could', 'might'], why: 'Imaginary past → would / could / might + have been.' }),
  G('G09', 'T', 'gap', { q: 'Even if we had collected more XP, we ___ the glitch.', v: 'not stop', a: 'wouldn’t have stopped', accept: ['wouldn\'t have stopped', 'would not have stopped', 'couldn\'t have stopped', 'could not have stopped'],
    why: 'Imaginary past + even if: the result would not change → wouldn’t have + V3.', d: 3, sec: 35 }),
  G('G10', 'M', 'gap', { q: 'Supposing Leo had asked for help earlier, he ___ less worried now.', v: 'be', a: 'would be', accept: ['would be', 'might be', 'could be', '\'d be'], why: 'Past condition (had asked), result now → would + verb.' }),
  G('G11', 'F', 'transform', { q: 'Rewrite using “as long as”.', s: 'You can revive your teammate only if you have enough energy.',
    a: 'You can revive your teammate as long as you have enough energy.', accept: ['you can revive your teammate as long as you have enough energy', 'as long as you have enough energy, you can revive your teammate'],
    why: '“As long as” = only if this is true. Keep the present simple in the condition.' }),
  G('G12', 'F', 'fix', { q: 'Find and correct the mistake.', s: 'Provided that Mia will repair the system, we can leave.', a: 'Provided that Mia repairs the system, we can leave.',
    accept: ['provided that mia repairs the system, we can leave'], why: 'After “provided that” we use the present simple, not will.', hint: 'Look at the verb after “provided that”.' }),
  G('G13', 'S', 'open', { q: 'Answer with a full sentence: What if everyone had the same gamer tag?', a: 'It would be difficult to identify people.', why: 'Imaginary situation → would / could / might + verb.', d: 2 }),
  G('G14', 'S', 'gap', { q: 'Even if I lost all my XP, I ___ playing.', v: 'continue', a: 'would continue', accept: ['would continue', '\'d continue'], why: 'Imaginary situation (lost) → would + base verb.', d: 1 }),
  G('G15', 'M', 'gap', { q: 'If we hadn’t discovered that glitch yesterday, we ___ about it now.', v: 'not know', a: 'wouldn’t know', accept: ['wouldn\'t know', 'would not know'], why: 'Past condition (yesterday), result now → would + verb.', d: 3, sec: 35 }),
  G('G16', 'F', 'open', { q: 'Answer with a full sentence: Suppose the system crashes tomorrow. What will you do?', a: 'I’ll ask the Game Master for help.', why: 'A real possibility in the future → will + verb. Suppose can introduce a real situation too.', d: 2 }),
  G('G17', 'T', 'gap', { q: 'If our team had taken turns yesterday, we ___ the quest.', v: 'complete', a: 'could have completed / might have completed / would have completed',
    accept: ['could have completed', 'might have completed', 'would have completed'], why: 'Imaginary past → would / could / might have + V3.' }),
  G('G18', 'F', 'gap', { q: 'You can draw a card on condition that you ___ the rules.', v: 'follow', a: 'follow', accept: ['follow'], why: 'Necessary condition for a real situation → present simple.', d: 1 }),
  G('G19', 'S', 'open', { q: 'Answer with a full sentence: What if you had perfect memory?', a: 'I would learn new languages much faster.', why: 'Imaginary situation → would + verb.', d: 2 }),
  G('G20', 'M', 'gap', { q: 'If we had saved our XP yesterday, we ___ more abilities now.', v: 'have', a: 'would have', accept: ['would have', 'could have', 'might have', '\'d have'], why: 'Past condition, result now → would + verb (have).', d: 3, sec: 35 }),
  G('G21', 'F', 'mcq', { q: 'Provided that you ___ your password, nobody can steal your gamer tag.', o: ['don’t share', 'won’t share', 'wouldn’t share'], c: 0, why: 'Real future condition → present simple after “provided that”.', d: 1 }),
  G('G22', 'S', 'mcq', { q: 'What if you ___ invisible for a day? What would you do?', o: ['were', 'are', 'will be'], c: 0, why: 'Imaginary situation → past simple (were) + would.', d: 1 }),
  G('G23', 'T', 'mcq', { q: 'If Mia hadn’t warned Leo, he ___ into even more trouble yesterday.', o: ['would have got', 'would get', 'will get'], c: 0, why: 'Imaginary past (yesterday) → would have + V3.' }),
  G('G24', 'M', 'mcq', { q: 'If Leo had listened to Mia, they ___ in a video game world now.', o: ['wouldn’t be', 'wouldn’t have been', 'won’t be'], c: 0, why: 'Past condition, result now → wouldn’t + verb.' }),
  G('G25', 'F', 'mcq', { q: 'Suppose the bus ___ again tomorrow. How will you get to school?', o: ['freezes', 'froze', 'had frozen'], c: 0, why: 'A real possibility (“will”) → suppose + present simple.', d: 3, sec: 35 }),
  G('G26', 'S', 'mcq', { q: 'Even if the game ___ easier, I wouldn’t play it every day.', o: ['were', 'will be', 'has been'], c: 0, why: 'Imaginary situation → past simple (were) + wouldn’t.' }),
  G('G27', 'T', 'fix', { q: 'Find and correct the mistake.', s: 'If we had teamed up, we would win the match yesterday.', a: 'If we had teamed up, we would have won the match yesterday.',
    accept: ['if we had teamed up, we would have won the match yesterday', 'if we had teamed up, we could have won the match yesterday', 'if we had teamed up, we might have won the match yesterday'],
    why: 'The result is in the past too → would have + V3.', hint: '“Yesterday” — the result is in the past.' }),
  G('G28', 'S', 'fix', { q: 'Find and correct the mistake.', s: 'Supposing I had more time, I will learn to code.', a: 'Supposing I had more time, I would learn to code.',
    accept: ['supposing i had more time, i would learn to code', 'supposing i had more time, i could learn to code', 'supposing i had more time, i might learn to code', 'supposing i had more time, i\'d learn to code'],
    why: 'Imaginary situation → would + verb, not will.', hint: 'Is this real or imaginary?' }),
  G('G29', 'F', 'gap', { q: 'As long as we ___ turns, the game will be fair.', v: 'take', a: 'take', accept: ['take'], why: 'Real future condition → present simple.', d: 1 }),
  G('G30', 'M', 'gap', { q: 'If the controller hadn’t started Game Mode, Mia ___ so worried now.', v: 'not / be', a: 'wouldn’t be', accept: ['wouldn\'t be', 'would not be'], why: 'Past condition, result now → wouldn’t + be.' }),
  G('G31', 'F', 'transform', { q: 'Rewrite using “provided that”.', s: 'We will finish the quest only if everyone helps.', a: 'We will finish the quest provided that everyone helps.',
    accept: ['we will finish the quest provided that everyone helps', 'we will finish the quest provided everyone helps', 'we\'ll finish the quest provided that everyone helps', 'provided that everyone helps, we will finish the quest'],
    why: '“Provided that” = only if. Present simple in the condition.' }),
  G('G32', 'S', 'gap', { q: 'Supposing you ___ a magic controller tomorrow, would you press the button?', v: 'find', a: 'found', accept: ['found'], why: 'Imaginary future situation + would → past simple (found).' })
];

/* ── SPEAKING (20): функції світу для голосування ── */
const F = (id, name, icon, desc, q, starter, keep, remove, peer, o) => Object.assign({ id, f: 'feature', name, icon, desc, q, starter, keep, remove, peer, d: 2, sec: 45, tag: 'sp' }, o || {});
L.banks.speaking = [
  F('SP01', 'XP for Everything', '⭐', 'You can earn XP for studying, cleaning and helping people.', 'Would people be more motivated if they earned XP for everyday tasks?',
    'If people earned XP for everyday tasks, ...', 'If people earned XP for studying, they would be more motivated.', 'Even if people earned XP, they might still dislike boring tasks.', 'Would people help others just to earn points?', { pin: 1 }),
  F('SP02', 'One Daily Reset', '🔄', 'Once a day, you can restart a small, harmless event that didn’t go as planned.', 'What if you could restart one moment every day?',
    'Suppose I could restart one moment. I would ...', 'I would fix an embarrassing mistake.', 'Even if I could restart a moment, I would prefer to learn from my mistakes.', 'Would people become less responsible?', { pin: 2 }),
  F('SP03', 'Dice Decide', '🎲', 'When people can’t choose between two harmless options, they can roll the dice to decide.', 'Would life be more fun if we used dice to make small decisions?',
    'If we rolled the dice to make decisions, ...', 'Life might become more exciting.', 'If we relied on dice too much, we could make bad choices.', 'Which decisions should never be random?', { pin: 3 }),
  F('SP04', 'Co-op Bonuses', '🤝', 'People get extra rewards when they complete quests together.', 'What would happen if teamwork gave everyone bonus rewards?',
    'As long as people work together, ...', 'As long as people work together, they can earn extra rewards.', 'If every task required teamwork, some people might feel uncomfortable.', 'Should people still be able to complete quests alone?', { pin: 4 }),
  F('SP05', 'Mystery Cards', '🃏', 'Everyone can draw one card per day to unlock a harmless surprise or temporary special ability.', 'Would you enjoy getting a random ability every day?',
    'Even if I drew a bad card, ...', 'Even if I drew a bad card, I would enjoy the surprise.', 'Even if the cards were fun, I would prefer to choose my own abilities.', 'What would be the best card to draw?', { pin: 5 }),
  F('SP06', 'Fast Travel', '⚡', 'You can teleport to school once a day.', 'Supposing you could teleport to school, how would your mornings change?',
    'Supposing I could teleport to school, ...', 'Supposing I could teleport to school, I would sleep longer.', 'If everyone teleported, we wouldn’t get any exercise.', 'Where else would you teleport?'),
  F('SP07', 'Daily Quests', '📜', 'Every morning you get three small quests for the day.', 'Would your life be more organised if you had daily quests?',
    'If I had daily quests, ...', 'If I had daily quests, I would never forget my homework.', 'Even if I had daily quests, I might ignore them.', 'What quest would you give your best friend?'),
  F('SP08', 'Magic Inventory', '🎒', 'You can carry all your belongings in an invisible magical inventory.', 'What if you could carry all your belongings in a magical inventory?',
    'If I had a magical inventory, ...', 'If I had a magical inventory, I would never lose my keys.', 'If everyone had one, people might hide dangerous things.', 'What would you keep in your inventory?'),
  F('SP09', 'Skill Tree', '🌳', 'You can unlock one new skill every month.', 'If you could unlock one new skill every month, what would you choose?',
    'If I could unlock one new skill, I would choose ...', 'If I could unlock one new skill, I would choose playing the guitar.', 'If skills were so easy, nobody would need perseverance.', 'Which skill would you unlock first?'),
  F('SP10', 'Hint System', '💡', 'You can get a hint whenever you have a problem.', 'Would life be easier if you could get a hint whenever you had a problem?',
    'If I could get a hint, ...', 'If I could get a hint during tests, I would feel less stressed.', 'If we always had hints, we wouldn’t learn to think for ourselves.', 'When should hints never be allowed?'),
  F('SP11', 'Achievement Badges', '🏅', 'You receive a badge every time you help someone.', 'What if you received a badge every time you helped someone?',
    'If people got badges for helping, ...', 'If people got badges for helping, they would help more often.', 'Even if people got badges, some would help only for the badge.', 'Is helping for a badge still real helping?'),
  F('SP12', 'Extra Energy', '🔋', 'Once a day, you can instantly restore your energy.', 'Suppose you could instantly restore your energy once a day. When would you use it?',
    'Suppose I could restore my energy. I would use it ...', 'I would use it before football practice.', 'If people never felt tired, they might stop sleeping enough.', 'Would you use it in the morning or in the evening?'),
  F('SP13', 'Practice Mode', '🎯', 'You can practise anything without anyone seeing or judging you.', 'Would you try more new activities if you could practise without being judged?',
    'If I could practise without being judged, ...', 'If I could practise without being judged, I would try dancing.', 'Even if nobody judged me, I would still feel nervous.', 'What would you practise first?'),
  F('SP14', 'Team Challenges', '🧩', 'Some rewards can be unlocked only by helping your friends.', 'What if you could unlock rewards only by helping your friends?',
    'If rewards came only from helping friends, ...', 'If rewards came only from helping friends, people would team up more.', 'If every reward needed friends, people who prefer working alone might feel left out.', 'Would this make friendships stronger?'),
  F('SP15', 'Personal Soundtrack', '🎵', 'Every important moment in your life has its own soundtrack.', 'What if every important moment in your life had its own soundtrack?',
    'If my life had a soundtrack, ...', 'If my life had a soundtrack, tests would feel like epic battles.', 'If music played all the time, it would be distracting.', 'What song would play when you walk into school?'),
  F('SP16', 'Save Point', '💾', 'Once a week, you can save your progress and come back to that moment later.', 'Would you use a save point before a difficult day?',
    'If I had a save point, I would ...', 'If I had a save point, I would save before every exam.', 'Even if I had a save point, I would try to get things right the first time.', 'Would a save point make people take more risks?'),
  F('SP17', 'Mini-Map', '🗺️', 'A small map shows where your friends are right now.', 'Would a mini-map make life safer or less private?',
    'As long as friends agree, a mini-map ...', 'As long as friends agree, a mini-map could be useful.', 'If everyone could see where I was, I would have no privacy.', 'Who should be able to see your location?'),
  F('SP18', 'Pause Button', '⏸️', 'You can pause the world for one minute every day.', 'What would you do if you could pause the world for one minute?',
    'If I could pause the world, I would ...', 'If I could pause the world, I would finish my answer before the bell.', 'Even if I could pause the world, one minute wouldn’t change much.', 'When would you use the pause button?'),
  F('SP19', 'Level-Up Party', '🎉', 'When someone levels up, everybody around celebrates.', 'Would you enjoy a celebration every time you levelled up?',
    'If people celebrated my level-up, ...', 'If people celebrated my level-up, I would feel proud.', 'If people celebrated all the time, the celebrations would stop being special.', 'What achievement deserves a real celebration?'),
  F('SP20', 'Friendly NPCs', '🤖', 'Friendly robot helpers in the street give directions and advice.', 'Supposing robot helpers gave advice in the street, would you trust them?',
    'Supposing robot helpers gave advice, I would ...', 'Supposing robot helpers gave advice, I would ask them for directions.', 'If robots gave all the advice, people might stop talking to each other.', 'What advice would you never take from a robot?')
];
})(window.L36);
