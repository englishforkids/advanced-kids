/* ═══════════════════════════════════════════════════════════════
   LESSON 41 · ЗМІСТ: слова, історія, розгалуження, аудіо, місія, ігри
   (індивідуальні завдання — у banks.js)
   ═══════════════════════════════════════════════════════════════ */
window.L41 = {
  title: 'Choose Your Future', official: 'What’s the Plan?', tagline: 'Every Choice Opens a New Door',
  cast: {
    leo:  { name: 'Leo',  face: 'leo-face',  img: 'leo',  still: 'leo-smile',   color: '#93c5fd' },
    mia:  { name: 'Mia',  face: 'mia-face',  img: 'mia',  still: 'mia-proud',   color: '#f9a8d4' },
    maya: { name: 'Maya', face: 'maya-face', img: 'maya', still: 'maya-window', color: '#fcd34d' },
    sam:  { name: 'Sam',  face: 'sam-face',  img: 'sam',  still: 'sam-smile',   color: '#5eead4' }
  },

  /* ── 11 виразів. ua/def/ex — картка; rua/rdef/rex — довідкова таблиця ── */
  words: [
    { id: 'map-out', w: 'map out', img: 'vocab-map-out', ua: 'Детально спланувати; розробити план.', def: 'To plan something in detail.', ex: ['Maya has already {{mapped out}} her plans for the next three years.'],
      ccq: ['Is it a detailed plan or a quick decision?', 'A detailed plan.'], qp: ['What could you map out for your next holiday?', 'I could map out my travel plans.'],
      rua: 'детально спланувати', rdef: 'Make a detailed plan.', rex: 'Let’s map out our project.' },
    { id: 'discovery', w: 'be in discovery mode', img: 'vocab-discovery-mode', ua: 'Бути в режимі пошуку та дослідження.', def: 'To explore and try new things to discover what you like.', ex: ['Leo is still {{in discovery mode}}. He wants to try different activities.'],
      ccq: ['Have you made your final decision yet?', 'No.'], qp: ['Are you in discovery mode when it comes to your hobbies?', 'Yes, I’m still trying different activities.'],
      rua: 'бути в режимі пошуку', rdef: 'Explore and try new things.', rex: 'I’m still in discovery mode.' },
    { id: 'options', w: 'keep options open', img: 'vocab-keep-options-open', ua: 'Залишати різні можливості відкритими.', def: 'To avoid making a final choice too early.', ex: ['Sam wants to {{keep his options open}} instead of choosing one career now.'],
      ccq: ['Can you choose a different option later?', 'Yes.'], qp: ['Why might someone want to keep their options open?', 'Because they might discover new interests.'],
      rua: 'залишати можливості відкритими', rdef: 'Don’t make your final choice yet.', rex: 'I’d like to keep my options open.' },
    { id: 'aim', w: 'aim for / aim to', img: 'vocab-aim', ua: 'Прагнути досягти чогось; мати на меті.', def: 'To try to achieve a goal or do something.', ex: ['Mia is {{aiming for}} a higher level of artistic skill.', 'She {{aims to}} improve her drawing skills.'],
      tip: [['aim for', 'noun', 'aim for success'], ['aim to', 'verb', 'aim to succeed']],
      ccq: ['Is it something you want to achieve?', 'Yes.'], qp: ['What do you aim to achieve this year?', 'I aim to improve my English.'],
      rua: 'прагнути; мати на меті', rdef: 'Try to achieve a goal.', rex: 'I aim to improve my English.' },
    { id: 'gap-year', w: 'gap year', img: 'vocab-gap-year', ua: 'Річна перерва в навчанні.', def: 'A year away from formal education, often after school, to work, travel or explore.', ex: ['After finishing school, Sam might take a {{gap year}} to explore different opportunities.'],
      ccq: ['Does a gap year mean that you must stop learning completely?', 'No.'], qp: ['What could someone do during a gap year?', 'They could travel, volunteer or learn a new skill.'],
      rua: 'річна перерва в навчанні', rdef: 'A year away from formal education.', rex: 'He might take a gap year.' },
    { id: 'reset', w: 'reset', img: 'vocab-reset', ua: 'Перезавантажитися; почати заново.', def: 'To take a pause, rethink things and start again.', ex: ['Leo felt confused about his future, so he decided to {{reset}} and explore something new.'],
      ccq: ['Do you have to continue in exactly the same way?', 'No.'], qp: ['What helps you reset after a difficult week?', 'Going for a walk helps me reset.'],
      rua: 'перезавантажитися', rdef: 'Take a pause and start again.', rex: 'I need some time to reset.' },
    { id: 'light-up', w: 'light someone up', img: 'vocab-light-up', ua: 'Надихати; запалювати; викликати захоплення.', def: 'To make someone feel excited, happy or full of energy.', ex: ['Creating art always {{lights Mia up}}.'],
      ccq: ['Does it make you feel bored or excited?', 'Excited.'], qp: ['What really lights you up?', 'Playing football with my friends really lights me up.'],
      rua: 'надихати; запалювати', rdef: 'Make someone excited and happy.', rex: 'Music really lights her up.' },
    { id: 'shadowing', w: 'job shadowing', img: 'vocab-job-shadowing', ua: 'Спостереження за роботою фахівця.', def: 'Watching a professional at work to learn what their job is like.', ex: ['Leo could try {{job shadowing}} at a game development studio.'],
      ccq: ['Are you mainly watching and learning?', 'Yes.'], qp: ['Whose job would you like to observe for a day?', 'I’d like to observe a professional game developer.'],
      rua: 'спостереження за роботою фахівця', rdef: 'Watch a professional at work.', rex: 'She tried job shadowing.' },
    { id: 'values', w: 'values', img: 'vocab-values', ua: 'Життєві цінності.', def: 'Your beliefs about what is important in life.', ex: ['Freedom, creativity and helping others are important {{values}} for Sam.'],
      ccq: ['Are values things that are important to you?', 'Yes.'], qp: ['What is one important value for you?', 'Honesty is important to me.'],
      rua: 'життєві цінності', rdef: 'Beliefs about what matters in life.', rex: 'Honesty is one of my values.' },
    { id: 'align', w: 'align with', img: 'vocab-align-with', ua: 'Відповідати; узгоджуватися з чимось.', def: 'To match or agree with something.', ex: ['Mia wants a career that {{aligns with}} her values.'],
      ccq: ['Do these things match or conflict?', 'They match.'], qp: ['What activities align with your interests?', 'Learning to code aligns with my interest in technology.'],
      rua: 'відповідати; узгоджуватися', rdef: 'Match or agree with something.', rex: 'It aligns with my values.' },
    { id: 'vocation', w: 'true vocation', img: 'vocab-true-vocation', ua: 'Справжнє покликання.', def: 'Work that feels like your real calling and gives you a sense of purpose.', ex: ['Some people discover their {{true vocation}} after trying several different jobs.'],
      ccq: ['Does everyone have to discover their true vocation at a young age?', 'No.'], qp: ['How can someone discover their true vocation?', 'By exploring different interests and trying new things.'],
      rua: 'справжнє покликання', rdef: 'Work that feels like your real calling.', rex: 'He found his true vocation.' }
  ],

  /* ── Chapter 1 ── */
  intro: ['Some people know exactly what they want to do in the future. Others have no idea. And some change their minds many times.', 'Today, four friends are about to discover that the future doesn’t always follow a plan.'],
  video: {
    intro1: { title: 'Different Passions', q: 'What do Leo and Mia enjoy doing?', a: 'Leo enjoys making games, and Mia enjoys creating art.', task: 'wu01' },
    intro2: { title: 'Different Approaches', q: 'Who seems to have a plan, and who seems to enjoy exploring?', a: 'Maya seems to have a plan, while Sam enjoys exploring.', task: 'wu02' }
  },
  news: { t: 'Future Week: What’s Your Plan?', p: ['Next Friday, you will give a short presentation about your future.', 'Tell us about your interests, your goals and the things you would like to explore.', 'Don’t worry if you haven’t found all the answers yet.', 'This is your chance to discover new possibilities!'] },
  chat: [
    { who: 'leo', t: 'Guys, we have to talk about our future next Friday! I don’t even know what to do next weekend! 😅' },
    { who: 'mia', t: 'I know what I love doing, but I’m not sure if it could become my job.' },
    { who: 'maya', t: 'I’ve already made a plan. I’m just not sure it’s the right one.' },
    { who: 'sam', t: 'Why do we need to decide everything now? There are so many things to explore!' }
  ],
  /* ── сюжетні сцени: still — кадр, who — хто говорить ── */
  scenes: {
    'c1-bridge': [{ who: 'leo', still: 'leo-smile', t: 'Maybe I don’t need a perfect plan. I just need to understand my options. Where should I start?' }],
    'c2-bridge': [{ who: 'leo', still: 'leo-game', t: 'That’s actually useful! Maybe I can stay in discovery mode while I map out a few short-term goals.' }],
    'c3-bridge': [{ who: 'maya', still: 'maya-window', t: 'Before you go, Leo, there’s something I want you to listen to.' }],
    'c4-react': [{ who: 'leo', still: 'leo-mia', t: 'Wow! Alex didn’t follow her original plan, but that helped her discover something she loved. Maybe changing your mind isn’t such a bad thing!' }, { who: 'sam', still: 'sam-camera', t: 'Exactly! Let’s see what happens when you try something new.' }],
    'c5-bridge': [{ who: 'leo', still: 'leo-mia', t: 'Finding the right direction isn’t only about choosing a job. It’s also about knowing what matters to you.' }, { who: 'mia', still: 'mia-proud', t: 'Exactly! Let’s help each other create some realistic plans.' }],
    'c6-bridge': [{ who: 'leo', still: 'friends-rooftop', t: 'Thanks, everyone! I feel much better now. I don’t have all the answers, but I know what I can do next.' }]
  },
  buttons: { 'c1-bridge': 'Open the Future Toolkit', 'c2-bridge': 'Make the First Decision', 'c3-bridge': 'Listen to Alex’s Story', 'c4-react': 'Continue Leo’s Journey', 'c5-bridge': 'Start the Breakout Mission', 'c6-bridge': 'See Leo’s Final Plan' },

  /* ── Chapter 3: Decision #1 і #2 (id стабільні — вони зберігаються) ── */
  dec1: {
    say: 'Should I make a detailed plan, or should I try different things first?', q: 'What should Leo do first?',
    o: [
      { id: 'plan', img: 'vocab-map-out', t: 'Map out a detailed plan', short: 'Detailed plan', c: 'Leo creates a clear plan. He feels more organised, but he still has a lot to discover.', q: 'What should Leo do if his interests change?', a: 'He could reset and change his original plan.' },
      { id: 'discovery', img: 'vocab-discovery-mode', t: 'Stay in discovery mode', short: 'Discovery mode', c: 'Leo tries different activities and discovers new interests. However, he doesn’t have a clear direction yet.', q: 'How could Leo organise his time?', a: 'He could set a few short-term goals.' },
      { id: 'flexible', img: 'vocab-keep-options-open', t: 'Make a flexible plan', short: 'Flexible plan', c: 'Leo sets a few short-term goals while keeping his options open.', q: 'What could one of his short-term goals be?', a: 'He could aim to learn a new skill.' }
    ]
  },
  dec2: {
    say: 'I’ve found three interesting places where I could learn about different jobs. But I only have time to visit one. Which should I choose?', q: 'Which workplace should Leo visit for job shadowing?',
    starters: ['I think Leo should choose …', 'It could help him discover …', 'This opportunity aligns with …', 'He aims to learn more about …'],
    o: [
      { id: 'game', img: 'game-studio', t: 'Game Studio', short: 'Game Studio', d: 'Technology, creativity and teamwork.', a: 'Leo should visit the Game Studio because he loves technology.',
        scene: 'I thought making games was mainly about playing them! I’ve discovered that it involves programming, creativity, teamwork and lots of testing.', final: 'I want to learn more about game development.', at: 'a game studio', topic: 'game development' },
      { id: 'photo', img: 'photo-studio', t: 'Photo Studio', short: 'Photo Studio', d: 'Photography and visual storytelling.', a: 'The Photo Studio could help him explore visual storytelling.',
        scene: 'I love taking photos, but I’ve discovered that professional photography also involves planning, editing and working with clients.', final: 'I’d like to explore photography and visual storytelling.', at: 'a photo studio', topic: 'photography and visual storytelling' },
      { id: 'tech', img: 'tech-lab', t: 'Tech Lab', short: 'Tech Lab', d: 'Science, invention and problem-solving.', a: 'The Tech Lab could help him discover new skills and interests.',
        scene: 'I really enjoyed solving problems and testing new ideas. But I didn’t expect it to require so much patience!', final: 'I want to try more technology and science projects.', at: 'a tech lab', topic: 'technology and science projects' }
    ]
  },

  /* ── Chapter 4 ── */
  pre: { say: ['Hey, Leo! I’ve just listened to an interesting interview with a young designer.', 'She had no idea what she wanted to do when she was our age. Maybe her story could help us!'], q: 'Do you think most adults have always known what they wanted to do?', o: ['Yes', 'No', 'Not sure'] },
  listen: {
    title: 'Finding My Own Path', guest: 'Alex, 24, a young designer', task: 'Listen to Alex’s story. Find out what her original plan was, what changed and what helped her find a new direction.',
    /* транскрипт: репліки → речення; cues — секунди в alex-interview.mp3 */
    lines: [
      ['Host', ['Alex, did you always know that you wanted to become a designer?']],
      ['Alex', ['Not at all!', 'When I was seventeen, I thought I had to map out my entire future.', 'I aimed to become an engineer, but something didn’t feel right.']],
      ['Host', ['What did you do?']],
      ['Alex', ['After finishing school, I took a gap year.', 'I wanted to reset and keep my options open.', 'I was completely in discovery mode.', 'I tried photography, volunteered and did some job shadowing at a design studio.']],
      ['Host', ['And that’s when things changed?']],
      ['Alex', ['Exactly!', 'Creating visual stories really lit me up.', 'I also realised that creativity, freedom and helping others were important values for me.', 'Design seemed to align with those values.']],
      ['Host', ['Do you think you’ve found your true vocation?']],
      ['Alex', ['Maybe!', 'But I’m still learning.', 'You don’t need to have everything figured out.', 'Just keep exploring and take your next step.']]
    ],
    cues: [[0.35,4.48],[5.38,6.44],[6.96,11.77],[12.29,16.61],[17.51,18.84],[19.74,22.83],[23.35,26.8],[27.32,30.04],[30.56,37.19],[38.09,40.01],[40.91,41.96],[42.48,45.69],[46.21,53.4],[53.92,56.89],[57.79,60.28],[61.18,62.03],[62.55,64.05],[64.57,67.15],[67.67,70.54]],
    peaks: [48,63,28,99,52,35,41,29,45,3,0,69,43,13,64,81,47,19,55,63,53,48,43,40,19,27,78,44,53,48,6,66,69,41,31,0,4,77,47,6,0,52,60,49,44,52,56,27,0,81,54,28,53,55,45,44,5,72,52,41,47,55,37,0,58,46,48,13,54,75,40,71,65,53,57,45,52,38,0,0,82,47,47,14,0,11,77,25,0,60,72,50,32,44,67,37,0,74,66,41,32,62,25,6,85,55,41,58,50,58,54,29,0,82,48,48,59,46,46,14,0,43,52,73,54,52,12,0,58,46,1,64,57,51,7,53,77,43,49,43,29,0,67,46,58,52,50,42,0,0]
  },
  discuss: { q: 'Is changing your mind a sign of failure?', a: 'No. Changing your mind can help you understand your interests and discover new opportunities.' },

  /* ── Chapter 5 ── */
  exp: { d1: { plan: 'This wasn’t in my detailed plan, but I’m glad I came!', discovery: 'Discovery mode really works!', flexible: 'It’s good that my plan is flexible!' }, common: { who: 'leo', still: 'leo-mia', t: 'I’ve learned something new, but now I have even more questions about my future!' }, mia: { who: 'mia', still: 'mia-proud', t: 'That’s normal! Life doesn’t always follow our plans.' } },
  useful: [
    ['Giving opinions', ['Personally, I think …', 'I would probably …', 'It depends on …']],
    ['Giving advice', ['You could try …', 'I think you should …', 'If I were you, I would …']],
    ['Explaining choices', ['The main reason is …', 'It could help me …', 'It aligns with my values because …']]
  ],
  peer5: ['Would you do the same?', 'What would you choose?', 'Why do you think so?', 'What would you do first?', 'What other options do you have?', 'Could you change your mind later?', 'How does this align with your values?'],
  values: { q: 'Choose your top three values.', then: 'What activities could align with these values?', a: 'Creativity, freedom and learning are important values for me. Design and photography could align with these values.',
    o: [['creativity', 'Creativity', 'brush'], ['freedom', 'Freedom', 'bird'], ['helping', 'Helping others', 'heart'], ['stability', 'Stability', 'home'], ['learning', 'Learning', 'book'], ['adventure', 'Adventure', 'mountain'], ['teamwork', 'Teamwork', 'users'], ['achievement', 'Achievement', 'award']] },

  /* ── Chapter 6 ── */
  mission: {
    title: 'Your character needs your help!', steps: ['Read your character’s profile.', 'Discuss their interests and values.', 'Choose a possible main direction — Plan A.', 'Suggest another possibility — Plan B.', 'Decide what they could do next.', 'Present your ideas to the class.'],
    challenge: 'Use at least three new vocabulary expressions.', note: 'Writing is optional. You don’t need slides.',
    icq: [{ q: 'How many possible plans do you need?', a: 'Two.' }, { q: 'Do you need to create slides?', a: 'No.' }, { q: 'Do you need to write a long text?', a: 'No.' }, { q: 'How many new expressions should you use?', a: 'At least three.' }, { q: 'How much time do you have to prepare?', a: 'Four minutes.' }],
    plan: [
      { k: 'a', t: 'Plan A', s: 'Main direction', q: 'What could be their main goal?', st: 'Our character could aim to …' },
      { k: 'b', t: 'Plan B', s: 'Another possibility', q: 'What other option could they explore?', st: 'Another possibility could be …' },
      { k: 'n', t: 'Next Step', s: 'Something realistic', q: 'What could they do in the near future?', st: 'Their next step should be …' }
    ],
    template: ['Our character is …', 'They enjoy …', 'Their important values are …', 'Our Plan A is …', 'Our Plan B is …', 'We think their next step should be …'],
    peer: ['Why did you choose this plan?', 'How does it align with your character’s values?', 'What if their interests change?', 'Which option should they try first?', 'Would you choose the same plan for yourself?'],
    chars: [
      { id: 'leo', t: 'The Curious Gamer', i: ['gaming', 'technology', 'video production'], v: ['creativity', 'learning', 'freedom'], p: 'Leo enjoys many different activities, but he doesn’t know which one to focus on.', m: 'Help Leo explore his opportunities without choosing too early.',
        model: 'Leo loves gaming and technology. He values creativity and learning. Our Plan A is to explore game development. Our Plan B is to try video production. We think Leo should keep his options open and try job shadowing at a game studio.' },
      { id: 'mia', t: 'The Creative Soul', i: ['drawing', 'painting', 'fashion', 'photography'], v: ['creativity', 'independence', 'self-expression'], p: 'Mia loves art, but she isn’t sure whether it could become her future career.', m: 'Help Mia discover different ways to use her creative skills.',
        model: 'Art really lights Mia up. She values creativity and independence. Our Plan A is to explore graphic design. Our Plan B is to try photography. Her next step could be watching a professional designer at work.' },
      { id: 'maya', t: 'The Careful Planner', i: ['science', 'writing', 'helping others'], v: ['stability', 'learning', 'helping people'], p: 'Maya has already mapped out her future, but she isn’t sure her plan aligns with her values.', m: 'Help Maya rethink her original plan and find other possibilities.',
        model: 'Maya has already mapped out her future, but she isn’t completely happy with her plan. Our Plan A is to explore science-related careers. Our Plan B is to try activities that involve helping people. She should find out which option aligns with her values.' },
      { id: 'sam', t: 'The Explorer', i: ['travelling', 'nature', 'photography', 'languages'], v: ['freedom', 'adventure', 'helping others'], p: 'Sam is in discovery mode and might take a gap year after finishing school.', m: 'Help Sam explore his interests in a useful and realistic way.',
        model: 'Sam is still in discovery mode. Our Plan A is to explore nature and photography. Our Plan B is to learn more about languages and volunteering. After finishing school, he could consider a gap year, but first he should explore different opportunities.' }
    ]
  },

  /* ── Chapter 7 ── */
  final: ['A week ago, I thought I needed to map out my entire future.', 'But now I know that it’s okay to be in discovery mode. I can keep my options open, explore my interests and discover what really lights me up.', 'I don’t know if I’ve found my true vocation yet.', 'But I know what my next step is.'],
  ending: ['Your future isn’t fixed.', 'Stay curious. Explore your options.', 'Take one step at a time.'],

  /* ── Game Zone ── */
  wheel: ['What really lights you up?', 'What do you aim to achieve?', 'Would you take a gap year after school?', 'What are your top three values?', 'Whose job would you like to observe?', 'What’s a good way to reset?', 'Do you prefer making plans or exploring?', 'What new skill would you like to learn?', 'What makes a job interesting?', 'Can a hobby become a career?', 'Is it okay to change your plans?', 'What is your next step?'],
  /* [питання, правильна, [три неправильні]] */
  quiz: [
    ['What does “map out” mean?', 'Plan something in detail', ['Draw a map of your city', 'Forget about a plan', 'Make a quick guess']],
    ['What does it mean to be in discovery mode?', 'Explore and try new things', ['Follow one plan for ten years', 'Stay at home and rest', 'Look for a lost phone']],
    ['Which expression means watching a professional at work?', 'Job shadowing', ['Gap year', 'True vocation', 'Reset']],
    ['I aim ___ improve my English.', 'to', ['for', 'at', 'with']],
    ['I’m aiming ___ better results.', 'for', ['to', 'up', 'with']],
    ['What is a gap year?', 'A year away from formal education', ['The first year at university', 'A year with no holidays', 'A very short school break']],
    ['You need a fresh start. You need to …', 'reset', ['aim for', 'align with', 'map out']],
    ['Creating art makes Mia excited. It …', 'lights her up', ['maps her out', 'keeps her open', 'resets her']],
    ['Beliefs about what’s important in life are called …', 'values', ['options', 'goals', 'jobs']],
    ['A job that matches your values …', 'aligns with them', ['lights them up', 'maps them out', 'keeps them open']],
    ['Work that feels like your real calling is your …', 'true vocation', ['gap year', 'discovery mode', 'job shadowing']],
    ['You don’t want to make a final decision yet. You want to …', 'keep your options open', ['find your true vocation', 'map out every detail', 'choose one job now']],
    ['What did Alex originally want to become?', 'An engineer', ['A designer', 'A photographer', 'A teacher']],
    ['Where did Alex try job shadowing?', 'At a design studio', ['At a hospital', 'At a game studio', 'At a school']],
    ['What’s the main message of today’s lesson?', 'Keep exploring and take your next step', ['Choose your career as early as possible', 'Never change your first plan', 'Only follow your parents’ plan']]
  ]
};
/* ── підсумок маршруту: 3 × 3 = 9 варіантів, завжди за реальним вибором групи ── */
window.L41.journey = function (d1, d2) {
  const L = window.L41, a = L.dec1.o.find(o => o.id === d1), b = L.dec2.o.find(o => o.id === d2);
  const one = { plan: 'Leo decided to map out a detailed plan.', discovery: 'Leo decided to stay in discovery mode.', flexible: 'Leo decided to make a flexible plan.' }[d1];
  const next = !b ? null : { plan: `Now he wants to add ${b.topic} to his plan — and change the plan if his interests change.`, discovery: `Now he wants to explore ${b.topic} and set his first short-term goals.`, flexible: `Now he wants to explore ${b.topic} while keeping his options open.` }[d1] || `Now he wants to explore ${b.topic}.`;
  return [
    { t: 'The First Decision', k: a ? a.short : null, img: a && a.img, s: a ? one : null },
    { t: 'A New Opportunity', k: b ? b.short : null, img: b && b.img, s: b ? `He tried job shadowing at ${b.at}.` : null },
    { t: 'An Important Lesson', k: 'Alex’s story', img: 'podcast-studio', s: 'He learned that changing his mind can be a good thing.' },
    { t: 'The Next Step', k: b ? b.topic[0].toUpperCase() + b.topic.slice(1) : null, img: 'leo-game', s: next }
  ];
};
