/* ═══════════════════════════════════════════════════════════════
   LESSON 41 · БАНКИ ЗАВДАНЬ (стабільні id — не змінювати після публікації)
   type: mc — варіанти · gap — пропуск · fix — виправити помилку · tf — True/False
         open — усна відповідь (ніколи не оцінюється автоматично)
   lvl 1–3 — складність · len 1–3 — орієнтовна довжина відповіді
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const id = (p, i) => p + String(i + 1).padStart(2, '0');

/* ── Warm-up: 10 (wu01 і wu02 — питання після відео) ── */
const warmup = [
  ['What do Leo and Mia enjoy doing?', 'Leo enjoys making games, and Mia loves art.', 1, 2, 1],
  ['Who seems to have a plan, and who enjoys exploring?', 'Maya has a plan, while Sam likes exploring.', 2, 2, 2],
  ['Which character are you most similar to?', 'I’m similar to Leo.', 1, 2],
  ['Do you like making plans?', 'Yes, they help me stay organised.', 1, 2],
  ['Is it okay not to know your future job yet?', 'Yes, we can discover new interests.', 2, 2],
  ['What would you like to try in the future?', 'I’d like to try photography.', 1, 2],
  ['Do you prefer having one hobby or many?', 'I prefer having many hobbies.', 1, 2],
  ['What are you good at?', 'I’m good at solving problems.', 1, 2],
  ['Have your interests changed recently?', 'Yes, I started enjoying basketball.', 2, 2],
  ['What’s one thing you would like to learn?', 'I’d like to learn how to code.', 1, 2]
].map((r, i) => ({ id: id('wu', i), type: 'open', q: r[0], pa: r[1], lvl: r[2], len: r[3], vid: r[4] || 0 }));

/* ── Vocabulary Practice: 20 ── */
const vocab = [
  { type: 'mc', task: 'Complete', who: 'mia', say: 'I love painting, but I also enjoy photography. I don’t want to choose between them yet.', q: 'Mia wants to ___.', o: ['map out everything', 'keep her options open', 'reset'], a: 'keep her options open', why: 'She doesn’t want to make a final choice yet.', word: 'options', lvl: 1, len: 1 },
  { type: 'mc', task: 'Choose', who: 'leo', say: 'I want to spend a day watching a professional game developer at work.', q: 'What is Leo describing?', o: ['A gap year', 'Job shadowing', 'A reset'], a: 'Job shadowing', why: 'He wants to observe a professional and learn about the job.', word: 'shadowing', lvl: 1, len: 1 },
  { type: 'fix', task: 'Find the mistake', q: 'I aim for become a successful designer.', a: 'I aim to become a successful designer.', why: 'Use “aim to” before a verb.', word: 'aim', lvl: 2, len: 2 },
  { type: 'open', task: 'Explain', who: 'sam', say: 'Freedom and helping other people are really important to me.', q: 'What is Sam talking about?', a: 'His values.', why: 'Values are your beliefs about what is important in life.', word: 'values', lvl: 1, len: 1 },
  { type: 'gap', task: 'Complete and explain', q: 'Creativity really ___ Mia ___.', a: ['lights', 'up'], full: 'Creativity really lights Mia up.', why: 'It makes her excited and happy.', word: 'light-up', lvl: 2, len: 2 },
  { type: 'gap', task: 'Complete', q: 'I need to ___ my future in detail.', a: ['map out'], why: '“In detail” tells us it is a careful plan.', word: 'map-out', lvl: 1, len: 1 },
  { type: 'mc', task: 'Choose', q: 'I’m trying new activities to discover what I enjoy. Am I in discovery mode or taking a gap year?', o: ['In discovery mode', 'Taking a gap year'], a: 'In discovery mode', why: 'You are exploring and trying new things.', word: 'discovery', lvl: 1, len: 2 },
  { type: 'open', task: 'Explain', q: 'Someone spends a year volunteering after finishing school and before university. What is this?', a: 'A gap year.', why: 'It is a year away from formal education.', word: 'gap-year', lvl: 1, len: 2 },
  { type: 'gap', task: 'Complete', q: 'My old plan isn’t working anymore. I need to ___.', a: ['reset'], why: 'You take a pause, rethink things and start again.', word: 'reset', lvl: 1, len: 1 },
  { type: 'gap', task: 'Complete', q: 'My job matches what’s important to me. It ___ my values.', a: ['aligns with'], why: '“Align with” means “match”.', word: 'align', lvl: 2, len: 1 },
  { type: 'open', task: 'Explain', q: 'Someone finds work that gives them a real sense of purpose. What might they have discovered?', a: 'Their true vocation.', why: 'It is work that feels like a real calling.', word: 'vocation', lvl: 2, len: 2 },
  { type: 'fix', task: 'Find the mistake', q: 'I aim to a higher level of English.', a: 'I aim for a higher level of English.', why: 'Use “aim for” before a noun.', word: 'aim', lvl: 2, len: 2 },
  { type: 'gap', task: 'Complete', q: 'Leo doesn’t want to make a final decision. He wants to keep his ___.', a: ['options open'], why: 'He can choose later.', word: 'options', lvl: 1, len: 1 },
  { type: 'open', task: 'Give advice', open: 1, q: 'Maya has three career ideas but doesn’t know much about them. What could she try?', a: 'She could try job shadowing.', word: 'shadowing', lvl: 2, len: 2 },
  { type: 'open', task: 'Explain', open: 1, q: 'What’s the difference between mapping out your future and being in discovery mode?', a: 'Planning gives you direction, while discovery mode helps you explore.', word: 'discovery', lvl: 3, len: 3 },
  { type: 'open', task: 'Personalise', open: 1, q: 'Name one activity that lights you up.', a: 'Playing basketball really lights me up.', word: 'light-up', lvl: 1, len: 2 },
  { type: 'gap', task: 'Complete', q: 'I aim ___ learn something new this year.', a: ['to'], why: '“Learn” is a verb → aim to.', word: 'aim', lvl: 1, len: 1 },
  { type: 'mc', task: 'Choose', q: 'You’re tired and want a short fresh start. Do you need a reset or a gap year?', o: ['A reset', 'A gap year'], a: 'A reset', why: 'A gap year is much longer — a whole year.', word: 'reset', lvl: 1, len: 1 },
  { type: 'gap', task: 'Complete', q: 'I want a future that aligns ___ my values.', a: ['with'], why: 'We say “align with something”.', word: 'align', lvl: 1, len: 1 },
  { type: 'open', task: 'Give advice', open: 1, q: 'Your friend feels pressure to choose a career. Give them advice using today’s vocabulary.', a: 'They could keep their options open and explore new interests.', word: 'options', lvl: 3, len: 3 }
].map((t, i) => Object.assign({ id: id('vp', i) }, t));

/* ── Listening Detective: 15 (at — фрагмент аудіо для підказки, секунди) ── */
const listening = [
  { type: 'mc', q: 'What did Alex originally aim to become?', o: ['A designer', 'An engineer', 'A photographer'], a: 'An engineer', at: [6.8, 16.8], lvl: 1, len: 1 },
  { type: 'mc', q: 'What did Alex do after finishing school?', o: ['She took a gap year', 'She opened a company', 'She started university immediately'], a: 'She took a gap year', at: [17.4, 27], lvl: 1, len: 1 },
  { type: 'mc', q: 'Where did Alex try job shadowing?', o: ['At a school', 'At a hospital', 'At a design studio'], a: 'At a design studio', at: [30.4, 37.4], lvl: 1, len: 1 },
  { type: 'mc', q: 'What were Alex’s important values?', o: ['Creativity, freedom and helping others', 'Money, competition and fame', 'Sport, travelling and popularity'], a: 'Creativity, freedom and helping others', at: [46, 57], lvl: 2, len: 2 },
  { type: 'mc', q: 'What is Alex’s main advice?', o: ['Choose your career as early as possible', 'Keep exploring and take your next step', 'Never change your original plan'], a: 'Keep exploring and take your next step', at: [61, 70.8], lvl: 2, len: 2 },
  { type: 'tf', q: 'Alex knew exactly what she wanted to do at seventeen.', a: 'False', at: [5.2, 16.8], lvl: 1, len: 1 },
  { type: 'gap', q: 'Alex wanted to reset and keep her ___ open.', a: ['options'], at: [23.2, 27], lvl: 1, len: 1 },
  { type: 'open', q: 'Name one activity Alex tried during her gap year.', a: 'Photography, volunteering or job shadowing.', at: [30.4, 37.4], lvl: 1, len: 1 },
  { type: 'gap', q: 'Creating visual stories really ___ her up.', a: ['lit'], at: [40.7, 45.9], lvl: 2, len: 1 },
  { type: 'tf', q: 'Alex believes everybody must find their true vocation early.', a: 'False', at: [57.6, 70.8], lvl: 2, len: 1 },
  { type: 'open', q: 'How old was Alex when she thought she had to plan her entire future?', a: 'Seventeen.', at: [6.8, 12], lvl: 1, len: 1 },
  { type: 'open', task: 'Explain', q: 'Why did design seem like a good choice for Alex?', a: 'It aligned with her values.', at: [46, 57], lvl: 3, len: 2 },
  { type: 'mc', q: 'Was Alex in discovery mode before or after finishing school?', o: ['Before finishing school', 'After finishing school'], a: 'After finishing school', at: [19.6, 30.2], lvl: 2, len: 1 },
  { type: 'tf', q: 'Alex has stopped learning and exploring.', a: 'False', at: [61, 67.3], lvl: 1, len: 1 },
  { type: 'open', q: 'What kind of creative activity lit Alex up?', a: 'Creating visual stories.', at: [42.3, 45.9], lvl: 2, len: 1 }
].map((t, i) => Object.assign({ id: id('ls', i) }, t));

/* ── Unexpected Event Cards: 20 ── */
const speaking = [
  { t: 'A New Passion', img: 'event-new-passion', s: 'You’ve discovered something new that really lights you up. But it doesn’t fit your original plan.', q: 'Would you change your plan or try both activities?', tl: ['discovery', 'options'], hint: 'I would try … because …', a: 'I’d try both activities for a while. I’m still in discovery mode, so I want to keep my options open.', lvl: 2, len: 3 },
  { t: 'Something Feels Wrong', img: 'event-something-wrong', s: 'You used to love an activity, but now it feels boring and stressful.', q: 'Would you continue or take a break?', tl: ['reset', 'vocation'], hint: 'I think it’s better to …', a: 'I would take a break to reset. Maybe this activity is no longer right for me.', lvl: 2, len: 2 },
  { t: 'Different Expectations', img: 'event-expectations', s: 'Your family thinks you should choose a different future career.', q: 'How would you talk to them about your interests?', tl: ['values', 'align'], hint: 'I would explain that …', a: 'I would explain my interests and values. I want a future that aligns with what’s important to me.', lvl: 3, len: 3 },
  { t: 'An Exciting Offer', img: 'event-exciting-offer', s: 'You can spend a day watching someone do a job you’re interested in.', q: 'Would you accept? What would you like to learn?', tl: ['shadowing', 'aim'], hint: 'I would like to find out …', a: 'Yes, I would. I aim to learn more about this career, and job shadowing could help me.', lvl: 2, len: 2 },
  { t: 'Too Many Interests', img: 'event-too-many-interests', s: 'You love technology, art and sport. You can’t choose just one.', q: 'Do you really need to choose right now?', tl: ['map-out', 'options'], hint: 'I don’t think I need to …', a: 'No. I don’t need to map out my entire future right now. I can keep my options open.', lvl: 2, len: 2 },
  { t: 'The Gap Year Idea', img: 'vocab-gap-year', s: 'You have just finished school.', q: 'Would you prefer to continue studying or take a gap year? Why?', tl: ['gap-year', 'discovery'], hint: 'I’d prefer to … because …', a: 'I’d take a gap year because I’m still in discovery mode. I could travel and volunteer.', lvl: 2, len: 2 },
  { t: 'The Perfect Job?', img: 'vocab-align-with', s: 'You find a job that sounds exciting, but the working hours are difficult.', q: 'Would it align with your values?', tl: ['values', 'align'], hint: 'It depends on …', a: 'It depends. Free time is one of my values, so this job doesn’t really align with them.', lvl: 3, len: 2 },
  { t: 'The New Goal', img: 'vocab-aim', s: 'A new year is a good time for a new goal.', q: 'What do you aim to learn this year?', tl: ['aim'], hint: 'This year, I aim to …', a: 'This year, I aim to learn how to edit videos.', lvl: 1, len: 2 },
  { t: 'Plan B', img: 'vocab-reset', s: 'Your original plan doesn’t work out.', q: 'What is your next move?', tl: ['reset', 'options'], hint: 'First, I would …', a: 'First, I would reset. Then I’d look for a new idea and keep my options open.', lvl: 2, len: 2 },
  { t: 'Your Dream Workplace', img: 'photo-studio', s: 'You can choose one workplace for job shadowing.', q: 'Which would you choose?', tl: ['shadowing'], hint: 'I’d choose … because …', a: 'I’d try job shadowing at an airport because I want to see how pilots work.', lvl: 1, len: 2 },
  { t: 'Helping Others', img: 'vocab-values', s: 'You discover that helping people makes you happy.', q: 'What career could you explore?', tl: ['light-up', 'values'], hint: 'I could explore …', a: 'Helping people lights me up, so I could explore medicine or teaching.', lvl: 2, len: 2 },
  { t: 'The Big Decision', img: 'vocab-keep-options-open', s: 'Your friend wants to know exactly what they will do in ten years.', q: 'What advice would you give them?', tl: ['map-out', 'options'], hint: 'If I were you, I would …', a: 'You can’t map out ten years. If I were you, I would keep my options open.', lvl: 3, len: 2 },
  { t: 'Time to Reset', img: 'maya-window', s: 'You’re too busy with school and hobbies.', q: 'What could you change?', tl: ['reset'], hint: 'I could stop … and start …', a: 'I need to reset. I could keep one hobby and sleep more.', lvl: 1, len: 2 },
  { t: 'Passion or Stability?', img: 'tech-lab', s: 'One job is exciting. Another job is safe and predictable.', q: 'Would you prefer exciting or predictable work? Why?', tl: ['values', 'align'], hint: 'I’d prefer … because …', a: 'I’d prefer exciting work. It aligns with my values because I love adventure.', lvl: 2, len: 2 },
  { t: 'An Unexpected Talent', img: 'event-talent', s: 'Someone says you’re good at an activity you’ve never considered.', q: 'Would you explore it?', tl: ['discovery'], hint: 'Yes, because … / No, because …', a: 'Yes, why not? I’m in discovery mode, so I’d try it for a month.', lvl: 1, len: 2 },
  { t: 'Your Future Self', img: 'friends-ending', s: 'Your future self sends you a short message.', q: 'What advice would you like to receive?', tl: ['aim', 'options'], hint: 'My future self would say: “…”', a: '“Don’t worry! Keep your options open and aim to learn something new every month.”', lvl: 3, len: 2 },
  { t: 'A Flexible Plan', img: 'maya-writes', s: 'You are making a flexible plan for this year.', q: 'What three short-term goals would you include?', tl: ['map-out', 'aim'], hint: 'First, … Second, … Third, …', a: 'I’d map out three goals: read one book, learn to cook and aim for better marks.', lvl: 3, len: 3 },
  { t: 'Your Values', img: 'friends-talk', s: 'Four values: freedom, creativity, stability and helping others.', q: 'Which is more important to you?', tl: ['values'], hint: 'The most important value for me is …', a: 'Creativity is one of my main values because I love making things.', lvl: 1, len: 2 },
  { t: 'Finding Your Vocation', img: 'vocab-true-vocation', s: 'A friend has an idea for a career but isn’t sure about it.', q: 'How can someone find out if a career is right for them?', tl: ['vocation', 'shadowing'], hint: 'They could try …', a: 'They could try job shadowing. It’s a good way to find your true vocation.', lvl: 3, len: 2 },
  { t: 'Three Opportunities', img: 'vocab-discovery-mode', s: 'You can join a programming course, a photography club or a volunteer team.', q: 'Which would you choose? Why?', tl: ['discovery', 'align'], hint: 'I’d choose … because …', a: 'I’d choose volunteering because it aligns with my values.', lvl: 2, len: 2 }
].map((t, i) => Object.assign({ id: id('ev', i), type: 'open' }, t));

/* ── Final Reflection: 10 ── */
const reflection = [
  ['Something that really lights me up is …', 'playing basketball.'], ['This year, I aim to …', 'improve my English.'], ['One thing I’d like to explore is …', 'game development.'], ['An important value for me is …', 'freedom.'], ['My next step could be …', 'trying a new hobby.'],
  ['I’d like to try job shadowing with …', 'a professional photographer.'], ['I want to keep my options open because …', 'my interests may change.', 2], ['One thing I’ve learned today is …', 'that it’s okay to change your plans.', 2], ['I think it’s okay not to have a perfect plan because …', 'we can discover new things.', 2], ['One skill I’d like to develop is …', 'creative writing.']
].map((r, i) => ({ id: id('rf', i), type: 'open', q: r[0], pa: r[1], lvl: r[2] || 1, len: 1 }));

window.L41_BANKS = { warmup, vocab, listening, speaking, reflection };
})();
