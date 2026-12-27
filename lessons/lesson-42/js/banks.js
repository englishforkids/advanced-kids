/* ═══════════════════════════════════════════════════════════════
   LESSON 42 · БАНКИ ЗАВДАНЬ (сталі id — не змінювати після публікації)
   main: 1 — затверджені основні завдання, видаються першими й по порядку.
   type: mc — вибір · open — усна відповідь (вчитель приймає інші правильні варіанти)
   lvl 1–3 — складність · len 1–3 — довжина відповіді · sec — орієнтовний час, с
   24 завдання вистачає на 12 учнів × 2, граматики (36) — на 12 × 3.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const id = (p, i) => p + String(i + 1).padStart(2, '0');

/* ── Warm-up · First Impressions ── */
const warmup = [
  ['Which workplace looks the most interesting to you?', 'The design studio, because I like drawing.', 1, 2, 'trio'],
  ['Which character might enjoy their day the most?', 'Mia, because she looks really happy.', 1, 2, 'trio'],
  ['What could be difficult about Leo’s job?', 'Robots are complicated, so it might take a long time to fix them.', 2, 2, 'leo-robot-success'],
  ['What skills might Mia need today?', 'Creativity, patience and good computer skills.', 2, 2, 'mia-feedback'],
  ['Would you like to try Sophie’s experience? Why?', 'Yes, because I enjoy being outdoors.', 1, 2, 'sophie-water-samples'],
  ['Can one day change someone’s career plans?', 'Yes, because you can see what the job is really like.', 2, 2, 'trio'],
  ['What profession would you like to try for one day?', 'I’d like to try being a pilot.', 1, 2, 'trio'],
  ['What would make you nervous on your first day?', 'Meeting a lot of new people.', 1, 2, 'sophie-arrival'],
  ['Is trying a job better than just reading about it?', 'Yes, because you learn more when you do something yourself.', 2, 2, 'leo-robot-success'],
  ['What do you hope the characters will discover?', 'I hope they’ll find out what they’re good at.', 2, 2, 'trio'],
  ['What can you see in Leo’s lab?', 'I can see robots, computers and tools.', 1, 1, 'leo-arrival'],
  ['What is Mia using to draw?', 'A digital pen and a big screen.', 1, 1, 'mia-new-design'],
  ['Why do you think Sophie needs a water sample?', 'To check if the lake is clean.', 2, 2, 'sophie-water-samples'],
  ['Which mentor looks the friendliest? Why?', 'Mia’s mentor, because he’s smiling at her.', 1, 2, 'mia-new-design'],
  ['Would you prefer to work indoors or outdoors?', 'Outdoors, because I don’t like sitting all day.', 1, 2, 'trio'],
  ['What question would you ask Leo’s mentor?', 'How long does it take to build a robot?', 2, 2, 'leo-arrival'],
  ['What question would you ask Sophie’s mentor?', 'What’s the strangest thing you’ve found in a lake?', 2, 2, 'sophie-arrival'],
  ['What is the most difficult part of a first day anywhere?', 'You don’t know the rules yet.', 2, 2, 'sophie-arrival'],
  ['Do you learn better by watching or by doing?', 'By doing. I remember more that way.', 1, 2, 'leo-robot-success'],
  ['Which job from the videos would your best friend choose?', 'She would choose design, because she draws all the time.', 2, 2, 'trio'],
  ['Would you like to have a mentor? What for?', 'Yes, I’d like someone to help me with coding.', 2, 2, 'mia-feedback'],
  ['What would you wear to a day at the lake?', 'A warm jumper and waterproof boots.', 1, 1, 'sophie-water-samples'],
  ['What might surprise Mia about a real studio?', 'Maybe designers have a lot of meetings.', 2, 2, 'mia-arrival'],
  ['How do you feel before you try something new?', 'A bit nervous, but excited too.', 1, 2, 'sophie-arrival']
].map((r, i) => ({ id: id('wu', i), type: 'open', main: i < 5 ? 1 : 0, q: r[0], pa: r[1], lvl: r[2], len: r[3], img: r[4], sec: 12 }));

/* ── Vocabulary Revision · Help Your Friends (5) + Optional Vocabulary Bank ── */
const vocab = [
  { main: 1, task: 'Give Leo advice', who: 'leo', q: 'I know what I want to achieve, but I haven’t planned my next steps. I want to become an engineer.', use: ['map-out', 'aim'], pa: 'Map out your next steps. If you aim to become an engineer, start developing your skills.', lvl: 2, len: 2 },
  { main: 1, task: 'Give Mia advice', who: 'mia', q: 'I love art, photography and fashion. I don’t want to choose just one thing yet.', use: ['options', 'discovery'], pa: 'Keep your options open. It’s OK to stay in discovery mode.', lvl: 1, len: 2 },
  { main: 1, task: 'Give Sophie advice', who: 'sophie', q: 'I feel tired after school and want to take a long break before university.', use: ['gap-year', 'reset'], pa: 'You could consider taking a gap year to reset, if it suits your plans.', lvl: 1, len: 2 },
  { main: 1, task: 'Give Leo advice', who: 'leo', q: 'I want to see how professional engineers actually work.', use: ['shadowing', 'light-up'], pa: 'Try job shadowing to find out if engineering really lights you up.', lvl: 1, len: 2 },
  { main: 1, task: 'Give Mia advice', who: 'mia', q: 'Creativity and freedom are important to me. How can I find the right career?', use: ['values', 'align', 'vocation'], pa: 'Look for a career that aligns with your values. It might help you discover your true vocation.', lvl: 2, len: 2 },
  { task: 'Find the expression', q: 'Which expression means to plan something in detail?', a: 'map out', lvl: 1, len: 1 },
  { task: 'Find the expression', q: 'Which expression means exploring possibilities?', a: 'be in discovery mode', lvl: 1, len: 1 },
  { task: 'Find the expression', q: 'What do we call watching a professional at work?', a: 'job shadowing', lvl: 1, len: 1 },
  { task: 'Say it with today’s vocabulary', q: 'Music makes me feel excited.', a: 'Music lights me up.', hint: 'light someone up', lvl: 1, len: 1 },
  { task: 'Rephrase', q: 'This profession matches my principles.', a: 'It aligns with my values.', hint: 'align with + values', lvl: 2, len: 1 },
  { task: 'Explain', q: 'What’s the difference between aim for and aim to?', a: 'Aim for + noun; aim to + verb.', lvl: 2, len: 2 },
  { task: 'Explain', q: 'Why might someone take a gap year?', pa: 'To explore options, gain experience or reset.', lvl: 2, len: 2 },
  { task: 'About you', q: 'What could be your true vocation?', pa: 'I think it could be teaching, because I love explaining things.', lvl: 2, len: 2 },
  { task: 'About you', q: 'Why is it useful to keep your options open?', pa: 'Because your interests can change.', lvl: 2, len: 2 },
  { task: 'About you', q: 'What activity really lights you up?', pa: 'Playing the guitar really lights me up.', lvl: 1, len: 2 },
  { type: 'mc', task: 'Choose', q: 'Mia is tired of her project. She needs a break and a fresh start. She needs to ___.', o: ['reset', 'map out', 'align'], a: 'reset', why: 'Reset = take a break and make a fresh start.', lvl: 1, len: 1 },
  { type: 'mc', task: 'Choose', q: 'Leo aims ___ a career in robotics.', o: ['for', 'to', 'with'], a: 'for', why: '“A career” is a noun → aim for.', lvl: 1, len: 1 },
  { type: 'mc', task: 'Choose', q: 'Honesty and kindness are two of my ___.', o: ['values', 'options', 'gap years'], a: 'values', why: 'Values are beliefs that are important to you.', lvl: 1, len: 1 },
  { type: 'mc', task: 'Find the mistake', q: 'Which sentence is correct?', o: ['Working with animals lights her up.', 'Working with animals lights up to her.', 'Working with animals is lighting to her.'], a: 'Working with animals lights her up.', why: 'We say “light someone up”.', lvl: 2, len: 1 },
  { type: 'mc', task: 'Choose', q: 'Sophie wants to ___ her next three years, step by step.', o: ['map out', 'light up', 'reset'], a: 'map out', why: 'Step by step = in detail.', lvl: 1, len: 1 },
  { task: 'Give advice', q: 'Your friend is good at maths, music and sport and can’t decide. What do you say?', pa: 'Keep your options open and stay in discovery mode.', lvl: 2, len: 2 },
  { task: 'About you', q: 'Whose job would you like to try job shadowing with?', pa: 'I’d like to shadow a film director.', lvl: 1, len: 2 },
  { task: 'About you', q: 'What do you aim to learn this year?', pa: 'I aim to learn how to edit videos.', lvl: 1, len: 2 },
  { task: 'About you', q: 'Which of your hobbies aligns with your values?', pa: 'Volunteering, because helping people is important to me.', lvl: 3, len: 2 }
].map((t, i) => Object.assign({ id: id('vc', i), type: 'open', sec: 27 }, t));

/* ── Grammar Discovery: dc01–dc05 з’являються у сценах, решта — Quick Check ── */
const discovery = [
  { main: 1, at: 'c3-leo', task: 'Compare', q: 'What happened to “I was” in Version B?', a: 'We removed “I was” and kept the -ing form.', hint: 'Which words disappeared? Which form stayed?', lvl: 1, len: 1 },
  { main: 1, at: 'c3-leo', task: 'Quick Practice', g: 'ing', q: 'Mia felt excited. She started sketching her first idea.', a: '[[ing:Feeling excited]], Mia started sketching her first idea.', hint: 'Start with Feeling…', lvl: 2, len: 2 },
  { main: 1, at: 'c3-mia', task: 'Quick Practice', g: 'v3', q: 'Sophie’s mentor encouraged her. She decided to ask more questions.', a: '[[v3:Encouraged by her mentor]], Sophie decided to ask more questions.', hint: 'Start with Encouraged by…', lvl: 2, len: 2 },
  { main: 1, at: 'c3-sophie', task: 'Quick Practice', g: 'hav', q: 'Leo completed his first robot. Then he demonstrated it to the team.', a: '[[hav:Having completed his first robot]], Leo demonstrated it to the team.', hint: 'Start with Having completed…', lvl: 2, len: 2 },
  { main: 1, at: 'c3-subject', task: 'Fix the message', g: 'ing', q: 'Walking around the laboratory, the robots caught my attention.', a: '[[ing:Walking around the laboratory]], I noticed the robots.', hint: 'Who was walking? Put this person after the comma.', lvl: 2, len: 2 },
  { ctx: '[[ing:Walking around the lab]], I noticed dozens of robots.', q: 'Who was walking, and who noticed the robots?', a: 'Leo. The same person did both.', lvl: 1, len: 1 },
  { ctx: '[[ing:Walking around the lab]], Leo noticed a robot.', q: 'Did the two actions happen at the same time?', a: 'Yes. While Leo was walking, he noticed a robot.', lvl: 1, len: 1 },
  { ctx: '[[ing:Feeling nervous]], Leo asked for help.', q: 'Why did Leo ask for help?', a: 'Because he felt nervous. V-ing gives the reason.', lvl: 1, len: 1 },
  { ctx: '[[ing:Not knowing what to do]], Leo asked his mentor.', q: 'How do we make a V-ing clause negative?', a: 'Not + V-ing.', lvl: 1, len: 1 },
  { ctx: '[[v3:Inspired by my mentor]], I decided to try something different.', q: 'Who gave the inspiration, and who received it?', a: 'The mentor gave it. Mia received it.', lvl: 2, len: 1 },
  { ctx: '[[v3:Exhausted after a long day]], Sophie went home.', q: 'Does “exhausted” describe an action or Sophie’s state?', a: 'Her state: she was very tired.', lvl: 2, len: 1 },
  { ctx: '[[v3:Encouraged by the team]], Leo tried again.', q: 'Say it again with “because”.', a: 'Because Leo was encouraged by the team, he tried again.', lvl: 2, len: 2 },
  { ctx: '[[hav:Having collected three water samples]], I started analysing them.', q: 'What happened first?', a: 'She collected the samples.', lvl: 1, len: 1 },
  { ctx: '[[hav:Having tested the robot]], Leo fixed the problem.', q: 'Which form comes after Having?', a: 'V3: tested.', lvl: 1, len: 1 },
  { ctx: '[[hav:Having finished her design]], Mia sent it to her mentor.', q: 'Say it again with “after”.', a: 'After Mia had finished her design, she sent it to her mentor.', lvl: 2, len: 2 },
  { ctx: '[[ing:Feeling nervous]], Mia asked for help.', q: 'Who felt nervous? Who asked for help?', a: 'Mia, both times. The subjects match.', lvl: 1, len: 1 },
  { type: 'mc', q: 'Which form shows that one action was completed before another?', o: ['V-ing', 'Having + V3', 'Not + V-ing'], a: 'Having + V3', why: 'Having + V3 highlights the earlier completed action.', lvl: 1, len: 1 },
  { type: 'mc', q: 'Someone or something affects Leo. Which form do we use?', o: ['V3', 'V-ing', 'Having + V-ing'], a: 'V3', why: 'V3 has a passive meaning: something happens to Leo.', lvl: 2, len: 1 },
  { type: 'mc', q: 'Complete the clause: “___ nervous, Mia opened the door.”', o: ['Feeling', 'Felt by', 'Having feel'], a: 'Feeling', why: 'V-ing explains how Mia felt.', lvl: 1, len: 1 },
  { type: 'mc', q: 'Which clause is correct?', o: ['Having finish the tour', 'Having finished the tour', 'Having finishing the tour'], a: 'Having finished the tour', why: 'Having + V3.', lvl: 1, len: 1 },
  { type: 'mc', q: 'Does V3 always mean that the action happened earlier?', o: ['Yes', 'No'], a: 'No', why: 'V3 shows a passive meaning or a state.', lvl: 2, len: 1 },
  { q: 'Make one sentence: Leo was walking to the lab. He met his mentor.', a: '[[ing:Walking to the lab]], Leo met his mentor.', hint: 'Start with Walking…', lvl: 2, len: 2 },
  { q: 'Make one sentence: The photos inspired Mia. She picked up a pencil.', a: '[[v3:Inspired by the photos]], Mia picked up a pencil.', hint: 'Start with Inspired by…', lvl: 2, len: 2 },
  { q: 'Make one sentence: Sophie read the instructions. Then she opened the kit.', a: '[[hav:Having read the instructions]], Sophie opened the kit.', hint: 'Start with Having read…', lvl: 2, len: 2 }
].map((t, i) => Object.assign({ id: id('dc', i), type: 'open', task: 'Quick Check', sec: 30 }, t));

/* ── Reading: rd01–rd05 — біля карток, решта — Reading Detective (card — текст, до якого можна повернутися) ── */
const reading = [
  ['r1', 'What surprised Leo about working in robotics?', 'Even simple tasks could be challenging.', 1, 1],
  ['r2', 'What did Leo discover about himself?', 'He enjoyed solving problems and figuring things out.', 1, 1],
  ['r3', 'Why couldn’t Mia create whatever she wanted?', 'She needed to follow the client’s instructions.', 1, 1],
  ['r4', 'How did Mia solve her problem?', 'She created new versions and included her own ideas while following the client’s wishes.', 2, 2],
  ['r5', 'Why did Sophie become interested in environmental science?', 'She discovered that environmental science could help protect nature and align with her values.', 2, 2],
  ['r1', 'What did Leo imagine before going to the lab?', 'Building amazing machines and solving problems.', 1, 1],
  ['r2', 'Why did Leo almost give up?', 'Because his robot failed several times.', 1, 1],
  ['r2', 'What did Leo do before his robot finally moved?', 'He checked the connections again.', 1, 1],
  ['r3', 'What did Mia expect from professional design?', 'Complete creative freedom.', 1, 1],
  ['r4', 'Why was Mia disappointed?', 'Because of the feedback she received.', 1, 1],
  ['r4', 'Who encouraged Mia?', 'Her mentor.', 1, 1],
  ['r5', 'What did Sophie do before analysing the water?', 'She collected water samples.', 1, 1],
  ['r5', 'What environmental problem did Sophie learn about?', 'Water pollution.', 1, 1],
  ['r2', 'Who discovered that failure can be part of progress?', 'Leo.', 2, 1],
  ['r5', 'Who is still in discovery mode?', 'Sophie.', 1, 1],
  ['r1', 'Did Leo have career goals before his day at the lab? How do you know?', 'Yes. He had mapped them out.', 2, 1],
  ['r2', 'What did the mentor encourage Leo to do?', 'To find the problem himself.', 1, 1],
  ['r2', 'Which word tells us how Leo felt after the failed attempts?', 'Frustrated.', 1, 1],
  ['r3', 'What did the client want?', 'Specific colours, shapes and a simple style.', 1, 1],
  ['r3', 'What did Mia think design was all about?', 'Creativity.', 1, 1],
  ['r4', 'How many new versions did Mia create?', 'Two.', 1, 1],
  ['r4', 'Did Mia ignore the client’s wishes? How do you know?', 'No. She respected them and included her own ideas.', 2, 2],
  ['r5', 'How did Sophie feel when she arrived?', 'She felt unsure.', 1, 1],
  ['r5', 'Has Sophie made her final decision? How do you know?', 'No. She is still in discovery mode, but her options are clearer.', 2, 2]
].map((r, i) => ({ id: id('rd', i), type: 'open', main: i < 5 ? 1 : 0, card: r[0], q: r[1], a: r[2], lvl: r[3], len: r[4], sec: 15 }));

/* ── Grammar Practice: rd 1 — Choose the Correct Form · rd 2 і 3 — Rewrite the Report ── */
const M = (q, o, a, why, main) => ({ rd: 1, type: 'mc', main: main || 0, q, o, a, why, lvl: 1, len: 1, sec: 18 });
const R = (q, a, hint, g, main, rd) => ({ rd: rd || 3, type: 'open', main: main || 0, q, a, hint, g, lvl: 2, len: 2, sec: 38 });
const F = (q, a, hint, g, main, rd) => Object.assign(R(q, a, hint, g, main, rd), { fix: 1 });
const grammar = [
  M('___ unsure about her future, Sophie decided to keep her options open.', ['Feeling', 'Felt', 'Having feel'], 'Feeling', 'Feeling explains the reason.', 1),
  M('___ by his mentor, Leo decided to try again.', ['Encouraging', 'Encouraged', 'Having encourage'], 'Encouraged', 'Leo received encouragement. We use V3.', 1),
  M('___ her first design, Mia showed it to the client.', ['Having finished', 'Finished', 'Having finish'], 'Having finished', 'She finished her design before showing it.', 1),
  M('___ what to do, Leo asked for help.', ['Not knowing', 'Not known', 'Not having know'], 'Not knowing', 'The negative form is not + V-ing.', 1),
  M('Which sentence has the correct subject?', ['Walking into the studio, the computers looked amazing.', 'Walking into the studio, Mia noticed the computers.', 'Walking into the studio, the lights were bright.'], 'Walking into the studio, Mia noticed the computers.', 'Mia was walking, and Mia noticed the computers.', 1),
  R('Leo felt nervous. He asked his mentor for help.', '[[ing:Feeling nervous]], Leo asked his mentor for help.', 'V-ing — reason.', 'ing', 1, 2),
  R('Mia finished her design. Then she showed it to the client.', '[[hav:Having finished her design]], Mia showed it to the client.', 'Having + V3.', 'hav', 1, 2),
  R('Sophie’s experience inspired her. She started exploring environmental science.', '[[v3:Inspired by her experience]], Sophie started exploring environmental science.', 'V3 — passive meaning.', 'v3', 1, 2),
  R('Leo didn’t know how to fix the robot. He checked the instructions.', '[[ing:Not knowing how to fix the robot]], Leo checked the instructions.', 'Not + V-ing.', 'ing', 1, 2),
  F('Walking into the design studio, the colourful posters surprised Mia.', '[[ing:Walking into the design studio]], Mia was surprised by the colourful posters.', 'Fix the subject.', 'ing', 1, 2),
  /* додатковий банк із брифу */
  R('Sophie felt curious. She asked more questions.', '[[ing:Feeling curious]], Sophie asked more questions.', 'V-ing — reason.', 'ing'),
  R('The experience motivated Leo. He started a new project.', '[[v3:Motivated by the experience]], Leo started a new project.', 'V3 — passive meaning.', 'v3'),
  R('Mia completed the programme. She updated her portfolio.', '[[hav:Having completed the programme]], Mia updated her portfolio.', 'Having + V3.', 'hav'),
  R('Sophie didn’t have a clear plan. She kept her options open.', '[[ing:Not having a clear plan]], Sophie kept her options open.', 'Not + V-ing.', 'ing'),
  R('Leo was testing different robots. He noticed a problem.', '[[ing:Testing different robots]], Leo noticed a problem.', 'V-ing — same time.', 'ing'),
  R('The results surprised Sophie. She checked the samples again.', '[[v3:Surprised by the results]], Sophie checked the samples again.', 'V3 — passive meaning.', 'v3'),
  R('Mia explored several ideas. Then she chose her favourite.', '[[hav:Having explored several ideas]], Mia chose her favourite.', 'Having + V3.', 'hav'),
  R('Leo didn’t understand the instructions. He asked his mentor.', '[[ing:Not understanding the instructions]], Leo asked his mentor.', 'Not + V-ing.', 'ing'),
  R('Sophie felt tired after her day. She decided to reset.', '[[ing:Feeling tired after her day]], Sophie decided to reset.', 'V-ing — reason.', 'ing'),
  R('Mia’s mentor encouraged her. She kept working.', '[[v3:Encouraged by her mentor]], Mia kept working.', 'V3 — passive meaning.', 'v3'),
  /* нові завдання для більших груп */
  M('___ around the studio, Mia saw posters on every wall.', ['Looking', 'Looked', 'Having look'], 'Looking', 'Two actions happened at the same time.'),
  M('___ by the noise in the lab, Leo put on his headphones.', ['Annoying', 'Annoyed', 'Having annoy'], 'Annoyed', 'The noise affected Leo. We use V3.'),
  M('___ the instructions twice, Leo started building.', ['Having read', 'Having reading', 'Not read'], 'Having read', 'First he read them, then he started: Having + V3.'),
  M('Not ___ to be late, Sophie left home early.', ['wanting', 'wanted', 'having want'], 'wanting', 'The negative form is not + V-ing.'),
  M('Which sentence has the correct subject?', ['Having finished the test, the robot was switched off.', 'Having finished the test, Leo switched off the robot.', 'Having finished the test, the lights went out.'], 'Having finished the test, Leo switched off the robot.', 'Leo finished the test, and Leo switched off the robot.'),
  M('___ by the lake, Sophie heard birds in the trees.', ['Sitting', 'Sat', 'Having sit'], 'Sitting', 'Two actions happened at the same time.'),
  M('___ her sketches, Mia emailed them to the client.', ['Having scan', 'Scan', 'Having scanned'], 'Having scanned', 'First she scanned them, then she sent them.'),
  R('Leo was carrying the robot. He dropped a screw.', '[[ing:Carrying the robot]], Leo dropped a screw.', 'V-ing — same time.', 'ing'),
  R('Sophie was listening to her mentor. She took notes.', '[[ing:Listening to her mentor]], Sophie took notes.', 'V-ing — same time.', 'ing'),
  R('The mentor’s story motivated Mia. She worked even harder.', '[[v3:Motivated by the mentor’s story]], Mia worked even harder.', 'V3 — passive meaning.', 'v3'),
  R('Sophie analysed the water. Then she wrote a report.', '[[hav:Having analysed the water]], Sophie wrote a report.', 'Having + V3.', 'hav'),
  R('Mia didn’t like the first colours. She tried new ones.', '[[ing:Not liking the first colours]], Mia tried new ones.', 'Not + V-ing.', 'ing'),
  F('Having tested the robot, a mistake was found.', '[[hav:Having tested the robot]], Leo found a mistake.', 'Fix the subject. Who tested the robot?', 'hav'),
  F('Exciting by the idea, Mia opened her sketchbook.', '[[v3:Excited by the idea]], Mia opened her sketchbook.', 'Did Mia give the excitement or receive it?', 'v3'),
  F('Having finish the tour, Leo met his mentor.', '[[hav:Having finished the tour]], Leo met his mentor.', 'Which form comes after Having?', 'hav'),
  F('Looking at the lake, the birds were beautiful.', '[[ing:Looking at the lake]], Sophie noticed the beautiful birds.', 'Fix the subject. Who was looking?', 'ing')
].map((t, i) => Object.assign({ id: id('gp', i) }, t));

/* ── Speaking · Your Future, Your Choice ── */
const speaking = [
  { t: 'One Day, One Career', q: 'If you could spend one day doing any job, which job would you choose? Why?', st: '[[ing:Being interested in…]], I would…', fu: ['What would you like to try during that day?', 'What skills would you need?', 'Would this profession align with your values?'], pa: 'Being interested in technology, I would choose to spend a day as a software developer. I’d like to understand how apps are created.', tl: ['light-up', 'align', 'shadowing'], lvl: 1 },
  { t: 'Learning from Failure', q: 'Would you give up on a profession if your first experience was difficult?', st: '[[hav:Having experienced a difficult day]], I would…', fu: ['Does being bad at something mean you should stop?', 'When is it better to try again?', 'Have you ever improved at something difficult?'], pa: 'Having experienced a difficult day, I would probably ask someone for advice and try again.', tl: ['reset', 'aim'], lvl: 2 },
  { t: 'Dream Job vs Reality', q: 'Can a hobby become less enjoyable when it becomes your job?', st: '[[ing:Turning a hobby into a job]], some people…', fu: ['Which hobbies would you never turn into a job?', 'Does working under pressure change creativity?', 'What might make your dream job less enjoyable?'], pa: 'Turning a hobby into a job, some people feel more pressure and enjoy it less. However, others love working on their passion every day.', tl: ['light-up', 'vocation'], lvl: 2 },
  { t: 'Finding Inspiration', q: 'Who or what has inspired you to explore something new?', st: '[[v3:Inspired by…]], I decided to…', fu: ['What did you discover?', 'Did the experience change your interests?', 'Would you recommend the activity to a friend?'], pa: 'Inspired by a YouTube creator, I decided to learn video editing. Now I really enjoy making short videos.', tl: ['discovery', 'light-up'], lvl: 1 },
  { t: 'Keeping Your Options Open', q: 'Do teenagers need to know their future career already?', st: '[[ing:Not knowing what to choose]], teenagers can…', fu: ['Is it OK to change your mind later?', 'What is more important: money, passion or stability?', 'How can teenagers explore different professions?'], pa: 'Not knowing what to choose, teenagers can explore different hobbies and try job shadowing. I don’t think they need to make a final decision too early.', tl: ['options', 'shadowing', 'map-out'], lvl: 2 },
  { t: 'Not for Me', q: 'What career would you definitely not enjoy? Why?', st: '[[ing:Knowing myself well]], I wouldn’t…', fu: ['Could you do it for one day?'], pa: 'Knowing myself well, I wouldn’t become a surgeon. I’m afraid of blood!', tl: ['values', 'align'], lvl: 1 },
  { t: 'The Right Workplace', q: 'What kind of workplace would make you feel happy?', st: '[[v3:Surrounded by…]], I would…', fu: ['Big office or small studio?'], pa: 'Surrounded by nature, I would feel calm and happy. I’d like to work outdoors.', tl: ['light-up', 'align'], lvl: 1 },
  { t: 'Alone or Together', q: 'Would you prefer to work alone or with a team?', st: '[[ing:Working with a team]], I…', fu: ['When is it better to work alone?'], pa: 'Working with a team, I get more ideas. But I like quiet time too.', tl: ['values'], lvl: 1 },
  { t: 'What Lights You Up', q: 'What activity really lights you up?', st: '[[ing:Doing…]], I feel…', fu: ['How often do you do it?'], pa: 'Dancing with my friends, I feel full of energy. It really lights me up.', tl: ['light-up'], lvl: 1 },
  { t: 'Something New', q: 'What have you learned about yourself after trying something new?', st: '[[hav:Having tried…]], I know that…', fu: ['Were you nervous before you tried it?'], pa: 'Having tried climbing, I know that I’m braver than I thought.', tl: ['discovery'], lvl: 2 },
  { t: 'Good Advice', q: 'What is the best advice you have ever received?', st: '[[v3:Encouraged by…]], I…', fu: ['Who gave you this advice?'], pa: 'Encouraged by my grandfather, I started asking more questions at school.', tl: ['values'], lvl: 2 },
  { t: 'A Real Task', q: 'Which real task would you like to try at work: build, design, research or help?', st: '[[ing:Wanting to…]], I would…', fu: ['What could go wrong?'], pa: 'Wanting to make something real, I would build a small robot.', tl: ['shadowing', 'aim'], lvl: 1 },
  { t: 'Difficult Feedback', q: 'How do you feel when someone doesn’t like your work?', st: '[[v3:Disappointed by…]], I usually…', fu: ['What kind of feedback helps you?'], pa: 'Disappointed by the comments, I usually take a break and then try again.', tl: ['reset'], lvl: 2 },
  { t: 'A Finished Project', q: 'What project are you proud of?', st: '[[hav:Having finished…]], I felt…', fu: ['How long did it take?'], pa: 'Having finished my science project, I felt really proud.', tl: ['aim', 'map-out'], lvl: 1 },
  { t: 'Ask a Professional', q: 'You meet a professional for five minutes. Who is it, and what do you ask?', st: '[[ing:Meeting…]], I would ask…', fu: ['What answer would surprise you?'], pa: 'Meeting an astronaut, I would ask what she misses most in space.', tl: ['shadowing'], lvl: 2 },
  { t: 'Money or Passion', q: 'Would you take a boring job with a very good salary?', st: '[[ing:Thinking about…]], I would…', fu: ['For how long?'], pa: 'Thinking about my values, I would say no. I want to enjoy my day.', tl: ['values', 'align'], lvl: 2 },
  { t: 'A Year Off', q: 'What would you do with a gap year?', st: '[[hav:Having finished school]], I would…', fu: ['Would you travel alone?'], pa: 'Having finished school, I would travel and work with animals.', tl: ['gap-year', 'reset'], lvl: 1 },
  { t: 'Young Me', q: 'What did you want to be when you were little? And now?', st: '[[ing:Being a small child]], I wanted…', fu: ['What changed your mind?'], pa: 'Being a small child, I wanted to be a firefighter. Now I’m more interested in music.', tl: ['discovery'], lvl: 1 },
  { t: 'First Day Nerves', q: 'What helps you when you feel nervous?', st: '[[ing:Feeling nervous]], I usually…', fu: ['Does it always work?'], pa: 'Feeling nervous, I usually listen to music and breathe slowly.', tl: ['reset'], lvl: 1 },
  { t: 'Jobs of the Future', q: 'What new job might exist in twenty years?', st: '[[v3:Surprised by…]], people might…', fu: ['Would you like to do it?'], pa: 'Surprised by new technology, people might need “robot teachers”: humans who train robots.', tl: ['aim'], lvl: 3 },
  { t: 'A Good Mentor', q: 'What makes a good mentor?', st: '[[v3:Supported by a good mentor]], you can…', fu: ['Who could be your mentor?'], pa: 'Supported by a good mentor, you can make mistakes and learn from them.', tl: ['shadowing'], lvl: 2 },
  { t: 'School and Work', q: 'Which school subject will help you most in your future job?', st: '[[ing:Studying…]], I…', fu: ['Which one won’t help at all?'], pa: 'Studying English, I can talk to people from other countries. That’s useful in any job.', tl: ['align', 'aim'], lvl: 1 },
  { t: 'Swap Jobs', q: 'Leo, Mia or Sophie: whose day would you like to have? Why?', st: '[[ing:Choosing between the three]], I would…', fu: ['Whose day would be the hardest for you?'], pa: 'Choosing between the three, I would take Sophie’s day because I love nature.', tl: ['light-up'], lvl: 1 },
  { t: 'Next Step', q: 'What small step could you take towards your future this month?', st: '[[ing:Wanting to learn more about…]], I could…', fu: ['When will you start?'], pa: 'Wanting to learn more about design, I could take a free online course.', tl: ['map-out', 'aim'], lvl: 2 }
].map((t, i) => Object.assign({ id: id('sp', i), type: 'open', main: i < 5 ? 1 : 0, len: 2, sec: 25 }, t));

window.L42_BANKS = { warmup, vocab, discovery, reading, grammar, speaking };
})();
