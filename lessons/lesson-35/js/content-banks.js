/* ════════════════════════════════════════════════════════════════════
   LESSON 35 · Частина 2 — БАНКИ ЗАВДАНЬ (Smart Task Distribution 2.0)
   Кожне завдання має метадані:
     id · stage · f (формат) · d (складність 1–3) · sec (секунд на відповідь)
     tag (тема/слово) · k (тип умовного: F S T M або масив) · m (місія)
     log (для читання) · pin (обов’язкове сюжетне завдання, порядок)
     q · відповідь (a / gaps / accept / fixed / sample) · why · hint · fol
   Формати: open · mcq · gap · fix · rewrite · match · explain · order
   Нові завдання дописуйте в кінець відповідного банку з унікальним id.
   ════════════════════════════════════════════════════════════════════ */
window.L35 = window.L35 || {};
(function (L) {
'use strict';

/* ───────────────────── WARM-UP · 40 ───────────────────── */
const W = [
  ['What if video games became real?', 'If video games became real, I would...', 'If video games became real, I would explore a dragon castle every weekend.'],
  ['What if you had unlimited lives?', 'If I had unlimited lives, I would...', 'If I had unlimited lives, I would try every extreme sport.'],
  ['What if you could pause time?', 'If I could pause time, I would...', 'If I could pause time, I would sleep for an extra hour every morning.'],
  ['What if you could restart any day of your life?', 'If I could restart a day, I would...', 'If I could restart any day, I would restart my last birthday because it was amazing.'],
  ['What if you could enter your favourite video game?', 'If I could enter my favourite game, I would...', 'If I could enter Minecraft, I would build a huge castle with my friends.'],
  ['What if you could teleport anywhere?', 'If I could teleport, I would go to...', 'If I could teleport anywhere, I would have breakfast in Paris and lunch in Tokyo.'],
  ['What if you could fly?', 'If I could fly, I would...', 'If I could fly, I would never be late for school.'],
  ['What if you could speak every language?', 'If I could speak every language, I would...', 'If I could speak every language, I would travel and make friends everywhere.'],
  ['What if robots did all your homework?', 'If robots did my homework, I would...', 'If robots did all my homework, I would have more time for sport, but I wouldn’t learn much.'],
  ['What if you could control the weather?', 'If I could control the weather, I would...', 'If I could control the weather, I would make it snow on New Year’s Eve.'],
  ['What if you could become invisible?', 'If I could become invisible, I would...', 'If I could become invisible, I would sneak into a concert backstage.'],
  ['What if you had your own spaceship?', 'If I had my own spaceship, I would...', 'If I had my own spaceship, I would fly to Mars with my best friend.'],
  ['What if school started at midnight?', 'If school started at midnight, I would...', 'If school started at midnight, I would sleep all day and be very tired.'],
  ['What if animals could talk?', 'If animals could talk, I would ask...', 'If animals could talk, I would ask my cat why she wakes me up at 5 a.m.'],
  ['What if you could live underwater?', 'If I could live underwater, I would...', 'If I could live underwater, I would swim with dolphins every day.'],
  ['What if you had a robot best friend?', 'If I had a robot best friend, it would...', 'If I had a robot best friend, it would help me with maths and play games with me.'],
  ['What if you could design your own city?', 'If I designed my own city, there would be...', 'If I could design my own city, there would be parks and skate parks everywhere.'],
  ['What if you could visit another planet?', 'If I could visit another planet, I would...', 'If I could visit another planet, I would choose Saturn because of its rings.'],
  ['What if you could meet your favourite fictional character?', 'If I met ..., I would ask...', 'If I met Spider-Man, I would ask him how he balances school and saving the city.'],
  ['What if you could change one school rule?', 'If I could change one rule, I would...', 'If I could change one school rule, I would allow phones during breaks.'],
  ['What if you never needed to sleep?', 'If I never needed to sleep, I would...', 'If I never needed to sleep, I would learn to play the guitar at night.'],
  ['What if your phone could predict the future?', 'If my phone could predict the future, I would...', 'If my phone could predict the future, I would check tomorrow’s weather and test questions.'],
  ['What if you could remember everything?', 'If I could remember everything, I would...', 'If I could remember everything, I would never need to study for tests.'],
  ['What if money grew on trees?', 'If money grew on trees, ...', 'If money grew on trees, money wouldn’t be valuable any more.'],
  ['What if your favourite game disappeared?', 'If my favourite game disappeared, I would...', 'If my favourite game disappeared, I would be sad, but I would find a new one.'],
  ['What if you could travel into the future?', 'If I could travel into the future, I would...', 'If I could travel into the future, I would see what my job is in 2040.'],
  ['What if you could choose a new superpower every day?', 'If I could choose a new superpower every day, I would...', 'If I could choose a new superpower every day, I would start with super speed on Monday.'],
  ['What if you became a famous gamer?', 'If I became a famous gamer, I would...', 'If I became a famous gamer, I would stream every weekend and help new players.'],
  ['What if you could build anything instantly?', 'If I could build anything instantly, I would build...', 'If I could build anything instantly, I would build a games room in my house.'],
  ['What if everyone had the same gamer tag?', 'If everyone had the same gamer tag, ...', 'If everyone had the same gamer tag, nobody would know who won the match.'],
  ['What if your pet could play video games?', 'If my pet could play video games, it would...', 'If my dog could play video games, he would choose a football game.'],
  ['What if every day had 30 hours?', 'If every day had 30 hours, I would...', 'If every day had 30 hours, I would use the extra time for sport and friends.'],
  ['What if you could breathe in space?', 'If I could breathe in space, I would...', 'If I could breathe in space, I would float around the Moon.'],
  ['What if your dreams became real?', 'If my dreams became real, ...', 'If my dreams became real, I would be scared of some of them!'],
  ['What if you could visit any historical period?', 'If I could visit any historical period, I would go to...', 'If I could visit any historical period, I would go to ancient Egypt to see the pyramids being built.'],
  ['What if you woke up in a different country?', 'If I woke up in a different country, I would...', 'If I woke up in Japan, I would try real ramen first.'],
  ['What if you could learn any skill in one minute?', 'If I could learn any skill in one minute, I would learn...', 'If I could learn any skill in one minute, I would learn to play the piano.'],
  ['What if your life had a save button?', 'If my life had a save button, I would...', 'If my life had a save button, I would save before every test.'],
  ['What if you could create a new holiday?', 'If I could create a new holiday, it would be...', 'If I could create a new holiday, it would be Gaming Day, with no homework.'],
  ['What if the world had no internet for a week?', 'If the world had no internet for a week, ...', 'If the world had no internet for a week, people would talk to each other more.']
];
const W_FOL = ['Why?', 'Would that be fun or dangerous?', 'Would anyone choose something different?', 'What would happen next?'];
L.warmup = W.map((x, i) => ({
  id: 'W' + String(i + 1).padStart(2, '0'), stage: 'warmup', f: 'open', d: i < 5 ? 1 : (i % 3 === 0 ? 2 : 1), sec: 15,
  tag: 'what-if', k: 'S', q: x[0], starter: x[1], sample: x[2], fol: W_FOL[i % 4], pin: i < 5 ? i + 1 : 0,
  why: 'Imaginary situation → would / could + verb.', hint: 'Start with “If I could...” or “If I had...”, then “I would...”.'
}));

/* ───────────────────── VOCABULARY · 40 ───────────────────── */
const V = [];
const vadd = o => V.push(Object.assign({ stage: 'vocab', sec: 15, d: 1 }, o));
/* 5 тематичних карток інвентарю (сюжетні) */
vadd({ id: 'V01', f: 'match', pin: 1, sec: 35, d: 1, tag: 'technical', card: 1, q: 'Card 1 — Technical Problems. Match the words to the clues.',
  pairs: [['glitch', 'A small error in a game.'], ['lag', 'A delay between your action and the game’s reaction.'], ['mayhem', 'A situation full of chaos and confusion.']],
  fol: 'Which is more annoying: lag or a glitch?', why: 'glitch = error · lag = delay · mayhem = chaos.', hint: 'Which word means “delay”?' });
vadd({ id: 'V02', f: 'match', pin: 2, sec: 35, d: 1, tag: 'identity', card: 2, q: 'Card 2 — Player Identity. Match the words to the clues.',
  pairs: [['gamer tag', 'Your username in a game.'], ['noob', 'A new or inexperienced player.'], ['roleplay', 'Acting as a different character.']],
  fol: 'What gamer tag would you choose?', why: 'gamer tag = username · noob = new player · roleplay = act as a character.', hint: 'Which word is a name?' });
vadd({ id: 'V03', f: 'match', pin: 3, sec: 35, d: 2, tag: 'mindset', card: 3, q: 'Card 3 — Player Mindset. Match the words to the clues.',
  pairs: [['perseverance', 'Not giving up when something is difficult.'], ['rage quit', 'Leaving a game because you are angry.'], ['sore loser', 'Someone who gets upset when they lose.']],
  fol: 'What makes someone a good player?', why: 'perseverance = don’t give up · rage quit = leave angrily · sore loser = can’t accept losing.', hint: 'Which one is a positive quality?' });
vadd({ id: 'V04', f: 'match', pin: 4, sec: 35, d: 1, tag: 'team', card: 4, q: 'Card 4 — Team Strategy. Match the words to the clues.',
  pairs: [['team up', 'Work together as a team.'], ['take turns', 'Do something one person at a time.'], ['revive', 'Bring a defeated player back into the game.']],
  fol: 'Why is it important to team up?', why: 'team up = together · take turns = one at a time · revive = bring back.', hint: 'Which one is “one person at a time”?' });
vadd({ id: 'V05', f: 'match', pin: 5, sec: 40, d: 2, tag: 'tabletop', card: 5, q: 'Card 5 — Tabletop Mechanics. Match the words to the clues.',
  pairs: [['deck', 'A set of playing cards.'], ['draw a card', 'Take a card from a pile.'], ['roll the dice', 'Throw dice to get a random number.'], ['bluff', 'Pretend something is true to trick another player.']],
  fol: 'In which games can players bluff?', why: 'deck = set of cards · draw = take one · roll = throw dice · bluff = trick.', hint: 'Which one is a set, not an action?' });

const VW = ['glitch', 'lag', 'mayhem', 'noob', 'rage quit', 'sore loser', 'perseverance', 'revive', 'team up', 'take turns', 'gamer tag', 'roleplay', 'draw a card', 'roll the dice', 'bluff', 'deck'];
const opts = (ans, a, b, c) => [ans, a, b, c];
/* V06–V21 — ситуація → слово (вибір) */
[
  ['V06', 'The game character suddenly walks through a wall. What is this?', opts('glitch', 'lag', 'deck', 'bluff'), 'A glitch is an error: the game does something wrong.'],
  ['V07', 'The game responds two seconds after you press a button. What is this?', opts('lag', 'glitch', 'mayhem', 'revive'), 'Lag is a delay.'],
  ['V08', 'Everyone is running around, shouting and making mistakes. What is this?', opts('mayhem', 'lag', 'perseverance', 'deck'), 'Mayhem = a lot of chaos and confusion.'],
  ['V09', 'A player has just downloaded the game and doesn’t know the controls. What is this player?', opts('a noob', 'a sore loser', 'a gamer tag', 'a deck'), 'A noob is a new or inexperienced player.'],
  ['V10', 'A player loses and immediately leaves because they are angry. What did they do?', opts('rage quit', 'team up', 'take turns', 'revive'), 'Rage quit = leave a game because you are angry.'],
  ['V11', 'A player refuses to accept that another player won. What are they?', opts('a sore loser', 'a noob', 'a team', 'a deck'), 'A sore loser can’t accept losing.'],
  ['V12', 'You keep practising although the game is difficult. What do you show?', opts('perseverance', 'mayhem', 'lag', 'bluff'), 'Perseverance = not giving up.'],
  ['V13', 'Your friend has been defeated. You bring them back into the game. What do you do?', opts('revive', 'bluff', 'rage quit', 'roll the dice'), 'Revive = bring a defeated player back.'],
  ['V14', 'Two players decide to work together. What do they do?', opts('team up', 'take turns', 'rage quit', 'bluff'), 'Team up = work together.'],
  ['V15', 'Only one player can act at a time. What must the players do?', opts('take turns', 'team up', 'revive', 'draw a card'), 'Take turns = one person at a time.'],
  ['V16', 'Your online username is DragonMaster99. What is it called?', opts('a gamer tag', 'a deck', 'a glitch', 'a noob'), 'A gamer tag is your username.'],
  ['V17', 'You pretend to be a wizard during a game. What are you doing?', opts('roleplay', 'bluff', 'lag', 'revive'), 'Roleplay = act as a different character.'],
  ['V18', 'You take one card from the pile. What do you do?', opts('draw a card', 'roll the dice', 'take turns', 'bluff'), 'Draw a card = take a card from a pile.'],
  ['V19', 'You throw two dice before moving. What do you do?', opts('roll the dice', 'draw a card', 'team up', 'revive'), 'Roll the dice = throw dice to get a number.'],
  ['V20', 'A player pretends to have a stronger hand than they really have. What are they doing?', opts('bluffing', 'roleplaying', 'reviving', 'lagging'), 'Bluff = pretend something is true to trick someone.'],
  ['V21', 'What do we call a complete set of playing cards?', opts('a deck', 'a dice', 'a gamer tag', 'a glitch'), 'A deck is a set of playing cards.']
].forEach((x, i) => vadd({ id: x[0], f: 'mcq', d: i % 4 === 3 ? 2 : 1, sec: 12, tag: x[2][0].replace(/^(a |an )/, '').replace('bluffing', 'bluff').replace('roleplaying', 'roleplay'),
  q: x[1], o: x[2], a: 0, why: x[3], hint: 'Read the situation again. What exactly is happening?' }));
/* V22–V33 — закінчіть речення (введіть слово) */
[
  ['V22', 'The game was slow because of the ___.', ['lag'], 'lag'],
  ['V23', 'Don’t give up! You need ___.', ['perseverance'], 'perseverance'],
  ['V24', 'Let’s ___ and defeat the boss together.', ['team up'], 'team up'],
  ['V25', 'Please ___ me! My character has been defeated.', ['revive'], 'revive'],
  ['V26', 'Shuffle the ___ before the game starts.', ['deck', 'cards'], 'deck'],
  ['V27', 'Everyone should ___ so the game is fair.', ['take turns'], 'take turns'],
  ['V28', 'I use the ___ NightWolf online.', ['gamer tag'], 'gamer tag'],
  ['V29', 'We can ___ as different historical characters.', ['roleplay'], 'roleplay'],
  ['V30', 'The unexpected glitch caused total ___.', ['mayhem', 'chaos'], 'mayhem'],
  ['V31', 'Don’t be a ___ just because you lost.', ['sore loser'], 'sore loser'],
  ['V32', '___ from the deck to discover your mission.', ['draw a card'], 'draw a card'],
  ['V33', '___ to find out how far you can move.', ['roll the dice'], 'roll the dice']
].forEach((x, i) => vadd({ id: x[0], f: 'gap', d: i % 3 === 2 ? 2 : 1, sec: 15, tag: x[3], q: 'Complete: ' + x[1], gaps: [x[2]],
  full: x[1].replace('___', x[3]).replace(/^draw/, 'Draw').replace(/^roll/, 'Roll'), bank: true,
  why: 'The answer is “' + x[3] + '”.', hint: 'Use one of the 16 game words. First letter: “' + x[3][0] + '”.' }));
/* V34–V40 — пояснення, порівняння, порядок */
vadd({ id: 'V34', f: 'explain', d: 2, sec: 25, tag: 'glitch', q: 'Explain the difference between a glitch and lag.', a: 'A glitch is an error; lag is a delay.',
  why: 'Glitch: the game does something wrong. Lag: the game reacts late.', hint: 'One is an error, one is a delay.' });
vadd({ id: 'V35', f: 'explain', d: 2, sec: 25, tag: 'noob', q: 'Explain the difference between a noob and a sore loser.', a: 'A noob is inexperienced; a sore loser reacts badly to losing.',
  why: 'Noob = new player. Sore loser = can’t accept losing (any level).', hint: 'One is about experience, one is about behaviour.' });
vadd({ id: 'V36', f: 'explain', d: 2, sec: 25, tag: 'team up', q: 'Explain the difference between teaming up and taking turns.', a: 'Teaming up = working together; taking turns = acting one at a time.',
  why: 'You can team up and still take turns!', hint: 'Together vs one at a time.' });
vadd({ id: 'V37', f: 'mcq', d: 1, sec: 12, tag: 'perseverance', q: 'Which word describes continuing after several failures?', o: ['perseverance', 'mayhem', 'lag', 'bluff'], a: 0,
  why: 'Perseverance = not giving up.', hint: 'It’s a positive quality.' });
vadd({ id: 'V38', f: 'mcq', d: 2, sec: 15, tag: 'bluff', q: 'Is bluffing the same as telling another player your real strategy?', o: ['Yes', 'No'], a: 1,
  why: 'Bluffing means pretending — you hide the truth.', hint: 'Bluff = trick.' });
vadd({ id: 'V39', f: 'explain', d: 2, sec: 20, tag: 'rage quit', q: 'What is the opposite of rage quitting in a difficult game?', a: 'Showing perseverance / continuing to play.',
  why: 'Rage quit = stop angrily. The opposite: keep going.', hint: 'Look at Card 3.' });
vadd({ id: 'V40', f: 'order', d: 2, sec: 20, tag: 'deck', q: 'Put the steps in order.', items: ['draw a card', 'shuffle the deck', 'read the card'], a: ['shuffle the deck', 'draw a card', 'read the card'],
  why: 'Shuffle → draw → read.', hint: 'What do you do with the cards before the game starts?' });
L.vocabBank = V;

/* ───────────────────── READING · 40 (8 на кожен лог) ───────────────────── */
const R = [];
const radd = (log, n, o) => R.push(Object.assign({ id: 'R' + log.slice(1) + '-' + n, stage: 'reading', log, sec: 15, d: 1, f: 'explain', pin: n === 1 ? Number(log.slice(1)) : 0 }, o));
/* LOG 01 */
radd('L1', 1, { q: 'What must the players do to reach the final save point?', a: 'They must complete all four missions and work together.', ev: ['as long as you complete all four missions', 'Provided that you work together'], tag: 'detail', d: 2, sec: 20 });
radd('L1', 2, { q: 'How many missions must the players complete?', a: 'Four.', ev: ['all four missions'], tag: 'detail' });
radd('L1', 3, { q: 'What will the system give them access to?', a: 'The final save point.', ev: ['access to the final save point'], tag: 'detail' });
radd('L1', 4, { f: 'mcq', q: 'Is restoring reality possible?', o: ['Yes', 'No'], a: 0, ev: ['You can restore reality'], tag: 'detail' });
radd('L1', 5, { f: 'mcq', q: 'Does the system want the players to work alone?', o: ['Yes', 'No — they should work together'], a: 1, ev: ['Provided that you work together'], tag: 'inference' });
radd('L1', 6, { f: 'mcq', q: 'What does “as long as” introduce?', o: ['A condition', 'A reason', 'A time in the past'], a: 0, ev: ['as long as'], tag: 'grammar', d: 2 });
radd('L1', 7, { f: 'mcq', q: 'Is access to the final save point guaranteed without completing the missions?', o: ['Yes', 'No'], a: 1, ev: ['as long as you complete all four missions'], tag: 'inference', d: 2 });
radd('L1', 8, { q: 'Which word shows that the situation is not hopeless?', a: 'Hope.', ev: ['hope'], tag: 'vocabulary' });
/* LOG 02 */
radd('L2', 1, { q: 'Why might living inside a video game be exciting?', a: 'Because people could revive and start again after losing.', ev: ['We could revive after every mistake', 'we could start again'], tag: 'detail', d: 2, sec: 20 });
radd('L2', 2, { q: 'What looks different?', a: 'Everything outside.', ev: ['Everything outside looks different'], tag: 'detail' });
radd('L2', 3, { q: 'What could people do after every mistake?', a: 'Revive.', ev: ['revive after every mistake'], tag: 'detail' });
radd('L2', 4, { q: 'What could happen after losing a battle?', a: 'They could start again.', ev: ['Even if we lost a battle, we could start again'], tag: 'detail' });
radd('L2', 5, { f: 'mcq', q: 'Does Mia want to live this way forever?', o: ['Yes', 'No'], a: 1, ev: ['I don’t want to live like this forever'], tag: 'detail' });
radd('L2', 6, { f: 'mcq', q: 'Is Mia imagining a different situation?', o: ['Yes', 'No'], a: 0, ev: ['What if we lived inside a video game?'], tag: 'grammar', d: 2 });
radd('L2', 7, { f: 'mcq', q: 'Does losing a battle change the possibility of starting again?', o: ['Yes', 'No'], a: 1, ev: ['Even if we lost a battle'], tag: 'grammar', d: 3, why: '“Even if” = the result does not change.' });
radd('L2', 8, { q: 'How does Mia feel about the new reality?', a: 'She finds it exciting but does not want it permanently.', ev: ['It sounds exciting', 'I don’t want to live like this forever'], tag: 'inference', d: 3, sec: 20 });
/* LOG 03 */
radd('L3', 1, { q: 'What mistake did Leo make?', a: 'He ignored the warning and activated the simulator.', ev: ['I saw the warning, but I ignored it'], tag: 'detail', d: 1, sec: 18 });
radd('L3', 2, { f: 'mcq', q: 'Did Leo see the warning?', o: ['Yes', 'No'], a: 0, ev: ['I saw the warning'], tag: 'detail' });
radd('L3', 3, { f: 'mcq', q: 'Did he read and follow the instructions?', o: ['Yes', 'No'], a: 1, ev: ['Supposing I had read the instructions'], tag: 'inference', d: 2 });
radd('L3', 4, { q: 'What could he have avoided?', a: 'The glitch.', ev: ['avoided the glitch'], tag: 'detail' });
radd('L3', 5, { q: 'Why did Leo think he didn’t need the instructions?', a: 'He thought he knew everything.', ev: ['I thought I knew everything'], tag: 'detail', d: 2 });
radd('L3', 6, { f: 'mcq', q: 'Does Leo admit his mistake?', o: ['Yes', 'No'], a: 0, ev: ['I need to own up to something', 'I was wrong'], tag: 'inference', d: 2, why: '“Own up” = admit.' });
radd('L3', 7, { f: 'mcq', q: 'Does “Supposing I had read the instructions” describe what really happened?', o: ['Yes', 'No — it imagines a different past'], a: 1, ev: ['Supposing I had read the instructions'], tag: 'grammar', d: 3 });
radd('L3', 8, { q: 'What lesson could Leo learn?', a: 'He should read instructions and listen to advice.', ev: ['I thought I knew everything. I was wrong.'], tag: 'inference', d: 2, sec: 20 });
/* LOG 04 */
radd('L4', 1, { q: 'How has Leo’s decision affected the present?', a: 'Several realities are now connected, and reality is no longer normal.', ev: ['several realities are now connected', 'One past decision has changed the present'], tag: 'detail', d: 2, sec: 20 });
radd('L4', 2, { q: 'What did Leo activate?', a: 'An unstable simulator.', ev: ['an unstable simulator'], tag: 'detail' });
radd('L4', 3, { f: 'mcq', q: 'When did Leo activate it?', o: ['In the past', 'Now', 'Tomorrow'], a: 0, ev: ['Leo activated'], tag: 'grammar' });
radd('L4', 4, { f: 'mcq', q: 'Are the realities connected now?', o: ['Yes', 'No'], a: 0, ev: ['are now connected'], tag: 'detail' });
radd('L4', 5, { f: 'mcq', q: 'Is reality normal now?', o: ['Yes', 'No'], a: 1, ev: ['reality would be normal now'], tag: 'inference', d: 2 });
radd('L4', 6, { q: 'Which word tells us that the result is in the present?', a: 'Now.', ev: ['now'], tag: 'grammar', d: 2 });
radd('L4', 7, { q: 'What would reality be like if Leo hadn’t activated the simulator?', a: 'It would be normal.', ev: ['If Leo hadn’t activated the simulator, reality would be normal now'], tag: 'grammar', d: 2 });
radd('L4', 8, { q: 'What is the main idea of the message?', a: 'A past decision can affect the present.', ev: ['One past decision has changed the present'], tag: 'gist', d: 3, sec: 20 });
/* LOG 05 */
radd('L5', 1, { q: 'What two choices will the players have at the end?', a: 'They can restore the original world or create a new reality.', ev: ['restore your original world or create a completely new reality'], tag: 'detail', d: 2, sec: 20 });
radd('L5', 2, { q: 'How many final save points are available?', a: 'One.', ev: ['There is one final save point'], tag: 'detail' });
radd('L5', 3, { q: 'What must the players restore?', a: 'All four timelines.', ev: ['restore all four timelines'], tag: 'detail' });
radd('L5', 4, { f: 'mcq', q: 'Can they access the save point immediately?', o: ['Yes', 'No — not before completing the condition'], a: 1, ev: ['on condition that you restore all four timelines'], tag: 'inference', d: 2 });
radd('L5', 5, { f: 'mcq', q: 'What does “on condition that” introduce?', o: ['A specific requirement', 'A result', 'A question'], a: 0, ev: ['on condition that'], tag: 'grammar', d: 2 });
radd('L5', 6, { f: 'mcq', q: 'Do the players have to return to the original world?', o: ['Yes', 'No'], a: 1, ev: ['or create a completely new reality'], tag: 'inference', d: 2 });
radd('L5', 7, { f: 'mcq', q: 'Can the simulator create a new reality?', o: ['Yes', 'No'], a: 0, ev: ['create a completely new reality'], tag: 'detail' });
radd('L5', 8, { q: 'What must the players do after restoring the timelines?', a: 'Make a final decision.', ev: ['You will have to make one final decision'], tag: 'detail', d: 2 });
R.forEach(t => { if (!t.why) t.why = 'Find the evidence in the log.'; if (!t.hint) t.hint = 'Look for: “' + t.ev[0] + '”.'; });
L.readingBank = R;

/* ───────────────────── GRAMMAR · 44 (10 F · 10 S · 10 T · 10 M · ключ · 3 порівняння) ───────────────────── */
const G = [];
const gadd = o => G.push(Object.assign({ stage: 'grammar', sec: 20, d: 2 }, o));
const hF = 'Real future possibility → Present Simple after the conjunction, will/can in the result.';
const hS = 'Imaginary now → Past Simple (or could) → would / could + verb.';
const hT = 'Imaginary past → had + V3 → would / could / might have + V3.';
const hM = 'Past condition (had + V3) → result NOW (would + verb).';
/* First */
gadd({ id: 'F01', k: 'F', m: 1, pin: 1, f: 'gap', d: 1, tag: 'as long as', q: 'As long as we ___ (team up), we ___ (unlock) the portal.', gaps: [['team up'], ['will unlock', 'can unlock', 'are going to unlock']],
  full: 'As long as we team up, we will unlock the portal.', why: 'This is a real possibility in the future. Present Simple after “as long as”; will in the result.', hint: hF });
gadd({ id: 'F02', k: 'F', m: 1, f: 'gap', d: 1, tag: 'provided that', q: 'Provided that we fix the glitch, the game ___ (work) again. Use will.', gaps: [['will work']],
  full: 'Provided that we fix the glitch, the game will work again.', why: 'Real future result → will + verb.', hint: hF });
gadd({ id: 'F03', k: 'F', m: 1, f: 'gap', d: 1, tag: 'on condition that', q: 'On condition that you ___ (take) turns, you can use the simulator.', gaps: [['take']],
  full: 'On condition that you take turns, you can use the simulator.', why: 'Present Simple after “on condition that”.', hint: hF });
gadd({ id: 'F04', k: 'F', m: 1, f: 'fix', d: 2, tag: 'as long as', q: 'Find the mistake:', s: 'As long as we will practise, we’ll improve.', wrong: ['will'],
  fixed: 'As long as we practise, we’ll improve.', why: 'No “will” after “as long as” — use Present Simple.', hint: 'Check the verb after the conjunction.' });
gadd({ id: 'F05', k: 'F', m: 1, f: 'gap', d: 2, tag: 'suppose', q: 'Suppose the game ___ (crash) again. What will we do?', gaps: [['crashes']],
  full: 'Suppose the game crashes again. What will we do?', why: 'A real future possibility → Present Simple (crashes).', hint: 'Third person: the game → -es.' });
gadd({ id: 'F06', k: 'F', m: 1, f: 'rewrite', d: 2, sec: 25, tag: 'provided that', q: 'Rewrite using “provided that”: If you complete the mission, you can continue.',
  accept: ['Provided that you complete the mission, you can continue.', 'You can continue provided that you complete the mission.', 'Provided you complete the mission, you can continue.'],
  full: 'Provided that you complete the mission, you can continue.', why: '“Provided that” replaces “if” — the tenses stay the same.', hint: 'Just replace “If”.' });
gadd({ id: 'F07', k: 'F', m: 1, f: 'gap', d: 2, tag: 'even if', q: 'Even if we ___ (lose) tomorrow, we won’t rage quit.', gaps: [['lose']],
  full: 'Even if we lose tomorrow, we won’t rage quit.', why: 'Real future → Present Simple after “even if”. The result doesn’t change.', hint: 'Tomorrow, but no “will” after “even if”.' });
gadd({ id: 'F08', k: 'F', m: 1, f: 'mcq', d: 1, sec: 12, tag: 'as long as', q: 'You can join our team ___ you agree to follow the rules.', o: ['as long as', 'because'], a: 0,
  why: 'Joining depends on a condition → “as long as”. “Because” gives a reason.', hint: 'Condition or reason?' });
gadd({ id: 'F09', k: 'F', m: 1, f: 'match', d: 1, sec: 25, tag: 'provided that', q: 'Match the beginnings and the endings.',
  pairs: [['Provided that everyone helps,', 'we will finish the mission.'], ['As long as you don’t rage quit,', 'you can finish the level.'], ['On condition that you take turns,', 'you can use the simulator.']],
  why: 'All three: condition in Present Simple → will / can in the result.', hint: 'Look for the logical result.' });
gadd({ id: 'F10', k: 'F', m: 1, f: 'rewrite', d: 2, sec: 25, tag: 'on condition that', q: 'Rewrite using “on condition that”: You can access the save point if you give up your powers.',
  accept: ['You can access the save point on condition that you give up your powers.', 'On condition that you give up your powers, you can access the save point.'],
  full: 'You can access the save point on condition that you give up your powers.', why: '“On condition that” = only if; same tense as “if”.', hint: 'Replace “if”.' });
/* Second */
gadd({ id: 'S01', k: 'S', m: 2, pin: 2, f: 'gap', d: 1, tag: 'supposing', q: 'Supposing you ___ (have) a superpower, what ___ you ___ (choose)?', gaps: [['had'], ['would'], ['choose']],
  full: 'Supposing you had a superpower, what would you choose?', why: 'Imaginary present → Past Simple (had) → would + verb.', hint: hS });
gadd({ id: 'S02', k: 'S', m: 2, f: 'gap', d: 2, tag: 'even if', q: 'Even if I lost every match, I ___ (not give up). Use would.', gaps: [['wouldn’t give up', 'would not give up']],
  full: 'Even if I lost every match, I wouldn’t give up.', why: 'Imaginary situation → would not + verb.', hint: hS });
gadd({ id: 'S03', k: 'S', m: 2, f: 'gap', d: 1, tag: 'what if', q: 'What if we ___ (live) inside a video game?', gaps: [['lived']],
  full: 'What if we lived inside a video game?', why: 'Imaginary situation → Past Simple after “What if”.', hint: 'Imaginary now → Past Simple.' });
gadd({ id: 'S04', k: 'S', m: 2, f: 'gap', d: 1, tag: 'supposing', q: 'Supposing I could teleport, I ___ (visit) Japan. Use would.', gaps: [['would visit']],
  full: 'Supposing I could teleport, I would visit Japan.', why: 'would + base verb.', hint: hS });
gadd({ id: 'S05', k: 'S', m: 2, f: 'fix', d: 2, tag: 'if', q: 'Find the mistake:', s: 'If I had unlimited lives, I will explore every level.', wrong: ['will'],
  fixed: 'If I had unlimited lives, I would explore every level.', why: 'Imaginary → would, not will.', hint: 'Is this real or imaginary?' });
gadd({ id: 'S06', k: 'S', m: 2, f: 'gap', d: 2, tag: 'even if', q: 'Even if I ___ (be) famous, I wouldn’t become arrogant.', gaps: [['were', 'was']],
  full: 'Even if I were famous, I wouldn’t become arrogant.', why: '“Were” is the preferred form in imaginary sentences; “was” is common in informal English.', hint: 'Imaginary: I ___ (be) → were.' });
gadd({ id: 'S07', k: 'S', m: 2, f: 'open', d: 2, sec: 25, tag: 'suppose', q: 'Suppose you could pause time. What would you do? Answer using would.', starter: 'If I could pause time, I would...',
  sample: 'If I could pause time, I would finish all my homework in one minute.', why: 'Any correct sentence with would + verb.', hint: 'I would + verb.' });
gadd({ id: 'S08', k: 'S', m: 2, f: 'rewrite', d: 2, sec: 25, tag: 'supposing', q: 'Rewrite using “supposing”: If we had a better computer, we could play this game.',
  accept: ['Supposing we had a better computer, we could play this game.', 'We could play this game supposing we had a better computer.'],
  full: 'Supposing we had a better computer, we could play this game.', why: '“Supposing” replaces “if”.', hint: 'Replace “If”.' });
gadd({ id: 'S09', k: 'S', m: 2, f: 'mcq', d: 2, sec: 15, tag: 'even if', q: 'Identify the type: Even if we lost, we wouldn’t blame our teammates.', o: ['First', 'Second', 'Third', 'Mixed'], a: 1,
  why: 'Past Simple + would → imaginary situation → Second Conditional.', hint: 'lost + wouldn’t blame.' });
gadd({ id: 'S10', k: 'S', m: 2, f: 'mcq', d: 1, sec: 12, tag: 'if', q: 'If our game character had special abilities, it ___ fly.', o: ['can', 'could'], a: 1,
  why: 'Imaginary → could.', hint: 'Imaginary → would / could / might.' });
/* Third */
gadd({ id: 'T01', k: 'T', m: 3, pin: 3, f: 'fix', d: 2, tag: 'if', q: 'Find the mistake:', s: 'If Leo had revived his teammate, they would win yesterday’s battle.', wrong: ['win'],
  fixed: 'If Leo had revived his teammate, they would have won yesterday’s battle.', why: 'We imagine a different result in the past → would have + V3.', hint: 'Yesterday → the result is also in the past.' });
gadd({ id: 'T02', k: 'T', m: 3, f: 'gap', d: 1, tag: 'supposing', q: 'Supposing Leo ___ (read) the warning, he could have avoided the glitch.', gaps: [['had read']],
  full: 'Supposing Leo had read the warning, he could have avoided the glitch.', why: 'Past Perfect in the condition.', hint: hT });
gadd({ id: 'T03', k: 'T', m: 3, f: 'gap', d: 1, sec: 12, tag: 'if', q: 'If we had teamed up, we could ___ won.', gaps: [['have']],
  full: 'If we had teamed up, we could have won.', why: 'could + have + V3.', hint: 'could ___ won.' });
gadd({ id: 'T04', k: 'T', m: 3, f: 'gap', d: 2, tag: 'what if', q: 'What if Leo ___ (not click) the button?', gaps: [['hadn’t clicked', 'had not clicked']],
  full: 'What if Leo hadn’t clicked the button?', why: 'Imaginary past → Past Perfect.', hint: 'had + not + V3.' });
gadd({ id: 'T05', k: 'T', m: 3, f: 'fix', d: 2, tag: 'if', q: 'Find the mistake:', s: 'If I had practised more, I would have win the tournament.', wrong: ['win'],
  fixed: 'If I had practised more, I would have won the tournament.', why: 'would have + past participle (won).', hint: 'win → won.' });
gadd({ id: 'T06', k: 'T', m: 3, f: 'gap', d: 3, sec: 25, tag: 'even if', q: 'Even if Leo had restarted the computer, the glitch ___ (still happen). Use would.', gaps: [['would still have happened', 'would have still happened']],
  full: 'Even if Leo had restarted the computer, the glitch would still have happened.', why: 'Even if = the result doesn’t change. would still have + V3.', hint: 'would + still + have + V3.' });
gadd({ id: 'T07', k: 'T', m: 3, f: 'gap', d: 2, tag: 'if', q: 'If she ___ (draw) a different card, she might have won.', gaps: [['had drawn']],
  full: 'If she had drawn a different card, she might have won.', why: 'Past Perfect: had drawn (draw – drew – drawn).', hint: 'draw – drew – drawn.' });
gadd({ id: 'T08', k: 'T', m: 3, f: 'rewrite', d: 3, sec: 30, tag: 'if', q: 'Rewrite: Leo ignored the warning and caused a glitch. Begin: If Leo hadn’t...',
  accept: ['If Leo hadn’t ignored the warning, he might not have caused the glitch.', 'If Leo hadn’t ignored the warning, he wouldn’t have caused the glitch.', 'If Leo hadn’t ignored the warning, he wouldn’t have caused a glitch.', 'If Leo hadn’t ignored the warning, he might not have caused a glitch.', 'If Leo hadn’t ignored the warning, he would not have caused the glitch.'],
  full: 'If Leo hadn’t ignored the warning, he might not have caused the glitch.', why: 'Both parts are about the past → had + V3 → might/would not have + V3.', hint: hT });
gadd({ id: 'T09', k: 'T', m: 3, f: 'mcq', d: 1, sec: 12, tag: 'supposing', q: 'Identify the type: Supposing we had played better, we could have won.', o: ['First', 'Second', 'Third', 'Mixed'], a: 2,
  why: 'had played + could have won → Third Conditional.', hint: 'Both parts are in the past.' });
gadd({ id: 'T10', k: 'T', m: 3, f: 'gap', d: 2, tag: 'if', q: 'If they hadn’t rage quit, they ___ (finish) the match. Use could.', gaps: [['could have finished']],
  full: 'If they hadn’t rage quit, they could have finished the match.', why: 'could have + V3.', hint: hT });
/* Mixed */
gadd({ id: 'M01', k: 'M', m: 4, pin: 4, f: 'gap', d: 2, tag: 'if', q: 'If Leo ___ (not activate) the simulator, reality ___ (be) normal now.', gaps: [['hadn’t activated', 'had not activated'], ['would be']],
  full: 'If Leo hadn’t activated the simulator, reality would be normal now.', why: 'The condition is in the past, but the result is in the present.', hint: hM });
gadd({ id: 'M02', k: 'M', m: 4, f: 'gap', d: 1, tag: 'if', q: 'If I had practised more, I ___ (be) a better player now.', gaps: [['would be']],
  full: 'If I had practised more, I would be a better player now.', why: '“now” → would + verb.', hint: 'Look at “now”.' });
gadd({ id: 'M03', k: 'M', m: 4, f: 'mcq', d: 1, sec: 12, tag: 'supposing', q: 'Supposing she had learned Japanese, she ___ speak it now.', o: ['can', 'could'], a: 1,
  why: 'Imaginary present result → could.', hint: 'Imaginary → could.' });
gadd({ id: 'M04', k: 'M', m: 4, f: 'gap', d: 2, tag: 'if', q: 'If our team hadn’t lost yesterday, we ___ (be) in the final tomorrow.', gaps: [['would be']],
  full: 'If our team hadn’t lost yesterday, we would be in the final tomorrow.', why: 'Past condition → future result → would + verb.', hint: 'tomorrow → would + verb.' });
gadd({ id: 'M05', k: 'M', m: 4, f: 'rewrite', d: 3, sec: 30, tag: 'if', q: 'Correct this sentence. Keep the past condition and make the result present: If I had bought a better computer, I would have less lag yesterday.',
  accept: ['If I had bought a better computer, I would have less lag now.', 'If I had bought a better computer, I would have less lag today.'],
  full: 'If I had bought a better computer, I would have less lag now.', why: 'Present result → would + verb + now (not “yesterday”).', hint: 'Change the time word.' });
gadd({ id: 'M06', k: 'M', m: 4, f: 'gap', d: 2, tag: 'if', q: 'If Leo had listened to Mia, they ___ (not have) this problem now.', gaps: [['wouldn’t have', 'would not have']],
  full: 'If Leo had listened to Mia, they wouldn’t have this problem now.', why: 'Present result → would not + have (here “have” is the main verb).', hint: 'now → would + verb.' });
gadd({ id: 'M07', k: 'M', m: 4, f: 'mcq', d: 2, sec: 15, tag: 'if', q: 'Identify the type: If I had chosen another character, I would have different abilities now.', o: ['First', 'Second', 'Third', 'Mixed'], a: 3,
  why: 'had chosen (past) + would have … now (present) → Mixed.', hint: 'Look at “now”.' });
gadd({ id: 'M08', k: 'M', m: 4, f: 'rewrite', d: 3, sec: 30, tag: 'if', q: 'Rewrite as one sentence: I didn’t learn coding. I can’t create my own games now.',
  accept: ['If I had learned coding, I could create my own games now.', 'If I had learnt coding, I could create my own games now.', 'If I had learned coding, I would be able to create my own games now.'],
  full: 'If I had learned coding, I could create my own games now.', why: 'Opposite of reality: didn’t learn → had learned; can’t → could.', hint: hM });
gadd({ id: 'M09', k: ['T', 'M'], m: 4, cmp: true, f: 'mcq', d: 3, sec: 25, tag: 'compare', q: 'Compare: If we had practised, ... (A) we would have won yesterday. (B) we would be champions now. Which is which?',
  o: ['A = Third, B = Mixed', 'A = Mixed, B = Third'], a: 0, why: 'A: past result → Third. B: present result → Mixed.', hint: 'yesterday vs now.' });
gadd({ id: 'M10', k: 'M', m: 4, f: 'gap', d: 2, tag: 'if', q: 'If we ___ (save) the game earlier, we wouldn’t be stuck now.', gaps: [['had saved']],
  full: 'If we had saved the game earlier, we wouldn’t be stuck now.', why: 'Past condition → Past Perfect.', hint: 'earlier → had + V3.' });
/* Final Access Key (місія 5) */
gadd({ id: 'X01', k: 'F', m: 5, pin: 5, f: 'mcq', d: 1, sec: 15, tag: 'provided that', q: '___ you give up your virtual special powers, the system will unlock the final save point.', o: ['Provided that', 'What if', 'Because'], a: 0,
  why: '“Provided that” introduces a specific condition that must be met.', hint: 'Which one introduces a condition?' });
/* Порівняльні завдання — коли завдань менше, ніж типів */
gadd({ id: 'C01', k: ['F', 'S'], m: 2, cmp: true, f: 'mcq', d: 2, sec: 25, tag: 'compare', q: 'Which sentence is a REAL possibility? (A) As long as we team up, we’ll win. (B) Supposing we had wings, we would fly.',
  o: ['A — First Conditional (real)', 'B — Second Conditional (real)'], a: 0, why: 'A is real and possible (First). B is imaginary (Second).', hint: 'Do we have wings?' });
gadd({ id: 'C02', k: ['F', 'S', 'T', 'M'], m: 4, cmp: true, f: 'match', d: 3, sec: 40, tag: 'compare', q: 'Timeline scan: match each sentence to its timeline.',
  pairs: [['As long as we work together, we’ll win.', 'The Future · First'], ['Supposing we had unlimited lives, we could try anything.', 'Another Reality · Second'],
          ['If Leo had read the warning, he could have avoided the glitch.', 'The Broken Past · Third'], ['If Leo hadn’t clicked the button, reality would be normal now.', 'The Butterfly Effect · Mixed']],
  why: 'Look at the verb forms: present → will; past → would; had + V3 → would have; had + V3 → would … now.', hint: 'Find “now” first.' });
gadd({ id: 'C03', k: ['S', 'T'], m: 3, cmp: true, f: 'mcq', d: 2, sec: 20, tag: 'compare', q: 'Which sentence is about the PAST? (A) Even if I lost, I wouldn’t rage quit. (B) Even if I had lost, I wouldn’t have rage quit.',
  o: ['A', 'B'], a: 1, why: 'B uses had + V3 / wouldn’t have + V3 → imaginary past (Third). A is imaginary present (Second).', hint: 'had lost = past.' });
L.grammarBank = G;

/* ───────────────────── SPEAKING · 45 ───────────────────── */
const SP = [];
const sadd = o => SP.push(Object.assign({ stage: 'speaking', f: 'open', sec: 30, d: 2 }, o));
const sF = [
  ['What other rule should our team follow?', 'We can win as long as... / Provided that everyone..., we will...', 'We can win as long as everyone helps. Provided that we communicate, we will complete the mission.'],
  ['Under what condition will you join a gaming tournament?', 'I’ll join as long as...', 'I’ll join a tournament as long as my friends are in my team.'],
  ['What will you do if the simulator crashes again?', 'If it crashes again, I will...', 'If the simulator crashes again, I will read the instructions first!'],
  ['What rules should players follow to use special powers?', 'Players can use powers on condition that...', 'Players can use special powers on condition that they help others.'],
  ['Under what condition will you lend your gaming equipment to a friend?', 'I’ll lend it provided that...', 'I’ll lend my headset provided that my friend gives it back tomorrow.'],
  ['How can your team win the next match?', 'We’ll win as long as...', 'We’ll win the next match as long as we take turns and communicate.'],
  ['Complete: I’ll try a new game as long as...', 'I’ll try a new game as long as...', 'I’ll try a new game as long as it isn’t too expensive.'],
  ['Complete: Provided that we have enough time, we’ll...', 'Provided that we have enough time, we’ll...', 'Provided that we have enough time, we’ll play one more round.'],
  ['What condition would you set before letting someone use your computer?', 'You can use it on condition that...', 'You can use my computer on condition that you don’t change my settings.'],
  ['What will you do even if your team loses the next match?', 'Even if we lose, I will...', 'Even if we lose, I won’t rage quit — I’ll congratulate the winners.']
];
const sS = [
  ['Supposing you had a superpower, what would you choose?', 'Supposing I had a superpower, I would choose...', 'Supposing I had a superpower, I would choose teleportation.'],
  ['What if video games became real?', 'If video games became real, I would...', 'If video games became real, I would be a little scared of the monsters!'],
  ['What if you could control time?', 'If I could control time, I would...', 'If I could control time, I would make weekends longer.'],
  ['Supposing you had unlimited money for gaming, what would you buy?', 'Supposing I had unlimited money, I would buy...', 'Supposing I had unlimited money for gaming, I would buy a VR headset.'],
  ['Even if you became famous, what would you never do?', 'Even if I became famous, I would never...', 'Even if I became famous, I would never forget my old friends.'],
  ['What if everyone could read minds?', 'If everyone could read minds, people would...', 'If everyone could read minds, nobody could bluff in card games.'],
  ['Supposing you lived in a futuristic city, what would your day look like?', 'Supposing I lived in a futuristic city, I would...', 'Supposing I lived in a futuristic city, I would go to school in a flying car.'],
  ['What if you could create a game with no technical limitations?', 'If I could create any game, it would...', 'If I could create any game, it would be an open world where you can visit any planet.'],
  ['What if you became the leader of a professional gaming team?', 'If I became the leader, I would...', 'If I became the leader of a pro team, I would make everyone practise together every day.'],
  ['What if students could create their own school rules?', 'If students created the rules, ...', 'If students could create their own school rules, lessons might start at ten.']
];
const sT = [
  ['What else could Leo have done differently?', 'Supposing Leo had..., he could have...', 'Supposing Leo had communicated with his teammates, they could have played better.'],
  ['How could Leo have avoided the glitch?', 'If Leo had..., he could have...', 'If Leo had read the instructions, he could have avoided the glitch.'],
  ['What might have happened if Mia had stopped Leo?', 'If Mia had stopped Leo, ...might have...', 'If Mia had stopped Leo, nothing strange might have happened.'],
  ['What could the team have done differently in yesterday’s match?', 'The team could have...', 'The team could have teamed up instead of fighting alone.'],
  ['What if Leo had revived his teammate?', 'If Leo had revived his teammate, they would have...', 'If Leo had revived his teammate, they would have won the battle.'],
  ['What would have happened if the players had saved the game earlier?', 'If they had saved earlier, they would have...', 'If the players had saved the game earlier, they wouldn’t have lost their progress.'],
  ['What could have happened if the simulator had never been activated?', 'If it had never been activated, ...could have...', 'If the simulator had never been activated, Leo and Mia could have played a normal game.'],
  ['Supposing the team had practised together, how might the match have ended?', 'Supposing they had practised, the match might have...', 'Supposing the team had practised together, the match might have ended with a win.'],
  ['Even if Leo had checked the internet connection, could the glitch still have happened? Why?', 'Even if Leo had checked..., the glitch would still have...', 'Yes. Even if Leo had checked the connection, the glitch would still have happened, because the simulator was unstable.'],
  ['Imagine a fictional character made a bad decision. What could they have done differently?', '..., could have...', 'Harry Potter could have told a teacher about his problems earlier.']
];
const sM = [
  ['How would reality be different now if Leo hadn’t activated the simulator?', 'If Leo hadn’t activated it, reality would... now.', 'If Leo hadn’t activated the simulator, reality would be normal now.'],
  ['How would your gaming skills be different now if you had started practising earlier?', 'If I had started earlier, I would... now.', 'If I had started practising earlier, I would be much better now.'],
  ['What could you do now if you had learned another language?', 'If I had learned..., I could... now.', 'If I had learned Spanish, I could talk to Spanish gamers now.'],
  ['What would your school be like now if it had introduced robots five years ago?', 'If my school had introduced robots, ... would... now.', 'If my school had introduced robots five years ago, robots would clean the classrooms now.'],
  ['How would people travel now if teleportation had been invented earlier?', 'If teleportation had been invented earlier, people would... now.', 'If teleportation had been invented earlier, people wouldn’t need planes now.'],
  ['What would your team be doing today if it hadn’t lost yesterday?', 'If we hadn’t lost yesterday, we would be... today.', 'If our team hadn’t lost yesterday, we would be playing in the final today.'],
  ['If you had learned coding earlier, what could you create now?', 'If I had learned coding earlier, I could... now.', 'If I had learned coding earlier, I could create my own mobile game now.'],
  ['If humans had discovered another habitable planet, how might life be different now?', 'If humans had discovered..., life might... now.', 'If humans had discovered another habitable planet, some people might live there now.'],
  ['If video games had never been invented, what would teenagers do for entertainment now?', 'If video games had never been invented, teenagers would... now.', 'If video games had never been invented, teenagers would play more board games now.'],
  ['If the players had chosen another reality, where would they be now?', 'If they had chosen..., they would be... now.', 'If the players had chosen the Game World, they would be on a quest now.']
];
sF.forEach((x, i) => sadd({ id: 'SF' + String(i + 1).padStart(2, '0'), k: 'F', m: 1, pin: i === 0 ? 1 : 0, d: i < 3 ? 1 : 2, tag: 'first', q: x[0], starter: x[1], sample: x[2],
  peer: i === 0 ? 'Do you agree with this rule? Why?' : 'Would you choose the same condition?', why: 'Condition in Present Simple → will / can.', hint: 'Use as long as, provided that, on condition that or even if.' }));
sS.forEach((x, i) => sadd({ id: 'SS' + String(i + 1).padStart(2, '0'), k: 'S', m: 2, pin: i === 0 ? 2 : 0, d: i < 3 ? 1 : 2, tag: 'second', q: x[0], starter: x[1], sample: x[2],
  peer: i === 0 ? 'Would you choose the same ability? Why?' : 'Would that be good or bad? Why?', why: 'Imaginary → would / could / might + verb.', hint: 'Use would, could or might.' }));
sT.forEach((x, i) => sadd({ id: 'ST' + String(i + 1).padStart(2, '0'), k: 'T', m: 3, pin: i === 0 ? 3 : 0, d: i < 2 ? 2 : (i > 7 ? 3 : 2), tag: 'third', q: x[0], starter: x[1], sample: x[2],
  peer: i === 0 ? 'What is more important in gaming: individual skills or teamwork?' : 'Do you agree? What else could have happened?', why: 'Imaginary past → would / could / might have + V3.', hint: 'Use would have, could have or might have.' }));
sadd({ id: 'SM00', k: 'M', m: 4, pin: 4, d: 2, tag: 'mixed', q: 'Choose one past event and imagine a different present.', starter: 'If I had..., I could / would... now.',
  table: [['You didn’t practise gaming.', 'You aren’t a professional gamer.'], ['You didn’t learn Japanese.', 'You can’t speak it now.'], ['Your team lost yesterday.', 'You aren’t in the final today.']],
  sample: 'If I had practised gaming more, I could be a professional gamer now. / If I had learned Japanese, I could speak it now. / If our team hadn’t lost yesterday, we would be in the final today.',
  peer: 'Can one small decision change your whole life?', why: 'Past condition (had + V3) → present result (would / could + verb + now).', hint: 'Choose one row from the table.' });
sM.forEach((x, i) => sadd({ id: 'SM' + String(i + 1).padStart(2, '0'), k: 'M', m: 4, d: i < 3 ? 2 : 3, tag: 'mixed', q: x[0], starter: x[1], sample: x[2],
  peer: 'Would that be better or worse? Why?', why: 'Past condition → present result.', hint: 'had + V3 … would + verb … now.' }));
sadd({ id: 'SX01', k: 'F', m: 5, pin: 5, d: 2, sec: 35, tag: 'deal', q: 'The system asks the players to give up their virtual powers. Accept the deal or negotiate a different one.',
  starter: 'I will accept as long as... / We can give up our powers on condition that... / Even if we lose our powers,...',
  sample: 'I will accept as long as everyone can return home safely. / We can give up our powers on condition that we can keep our memories. / Even if we lose our powers, we’ll still have our friends.',
  peer: 'Is the deal fair? Why?', why: 'Real future condition → as long as / on condition that + Present Simple.', hint: 'Choose ACCEPT or REFUSE first.' });
/* Порівняльні (кілька таймлайнів в одній картці) */
sadd({ id: 'SC01', k: ['F', 'S', 'T', 'M'], m: 4, cmp: true, d: 3, sec: 50, tag: 'compare', q: 'Timeline tour: say one gaming sentence for each timeline — Future, Another Reality, Broken Past, Butterfly Effect.',
  starter: 'As long as... / Supposing I could... / If I had..., I would have... / If I had..., I would... now.',
  sample: 'As long as I practise, I’ll get better. Supposing I could fly, I would play outside more. If I had saved the game, I wouldn’t have lost. If I had saved the game, I wouldn’t be angry now.',
  peer: 'Which timeline was the hardest?', why: 'Four different time frames.', hint: 'Look at the Cheat Sheet.' });
sadd({ id: 'SC02', k: ['F', 'S'], m: 2, cmp: true, d: 2, sec: 40, tag: 'compare', q: 'Two questions: What will you do this evening as long as you finish your homework? And what would you do if you had no homework at all?',
  starter: 'As long as I finish my homework, I will... / If I had no homework, I would...', sample: 'As long as I finish my homework, I’ll play with my friends. If I had no homework, I would learn to skateboard.',
  peer: 'Which answer was real, and which was imaginary?', why: 'Real future vs imaginary present.', hint: 'will vs would.' });
sadd({ id: 'SC03', k: ['T', 'M'], m: 4, cmp: true, d: 3, sec: 40, tag: 'compare', q: 'Think of one thing you didn’t do last year. Say what could have happened then AND how your life would be different now.',
  starter: 'If I had..., I could have... / If I had..., I would... now.', sample: 'If I had joined the football club, I could have played in the tournament. If I had joined the club, I would be fitter now.',
  peer: 'Which sentence was about the past, and which was about now?', why: 'Third (past result) vs Mixed (present result).', hint: 'Same past event, two results.' });
L.speakingBank = SP;

/* Зручний доступ: стадія → банк */
L.banks = { warmup: L.warmup, vocab: L.vocabBank, reading: L.readingBank, grammar: L.grammarBank, speaking: L.speakingBank };

})(window.L35);
