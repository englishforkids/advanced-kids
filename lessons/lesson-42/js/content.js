/* ═══════════════════════════════════════════════════════════════
   LESSON 42 · ЗМІСТ: слова, історія, граматика, читання, місія, квіз
   (індивідуальні завдання — у banks.js)
   Розмітка граматики в тексті: [[ing:…]] · [[v3:…]] · [[hav:…]]
   Для Grammar Hunt: [[ing.reason:…]] · [[ing.neg:…]] · [[ing.same:…]]
   ═══════════════════════════════════════════════════════════════ */
window.L42 = {
  title: 'A Day in My Future', official: 'Participle Clauses (Past and Present)',
  tagline: 'Sometimes, one day is enough to change the way you see your future.',
  cast: {
    leo:    { name: 'Leo',    face: 'leo-face',    img: 'leo',    color: '#315B7D', job: 'Engineering & Robotics', bg: 'lab' },
    mia:    { name: 'Mia',    face: 'mia-face',    img: 'mia',    color: '#A2674F', job: 'Art & Graphic Design', bg: 'studio' },
    sophie: { name: 'Sophie', face: 'sophie-face', img: 'sophie', color: '#457659', job: 'Environmental Science', bg: 'lake' }
  },

  /* ── 11 виразів уроку 41 ── */
  words: [
    { id: 'map-out', w: 'map out', def: 'plan something in detail', ua: 'детально спланувати', ex: 'I need to map out my next steps.' },
    { id: 'discovery', w: 'be in discovery mode', def: 'explore different possibilities', ua: 'перебувати в пошуку', ex: 'I’m still in discovery mode.' },
    { id: 'options', w: 'keep options open', def: 'avoid making a final decision too early', ua: 'залишати різні варіанти відкритими', ex: 'Keep your options open.' },
    { id: 'aim', w: 'aim for / aim to', def: 'try to achieve something / try to do something', ua: 'прагнути до / прагнути зробити', ex: 'I aim to develop my skills and aim for a creative career.' },
    { id: 'gap-year', w: 'gap year', def: 'a year off, often before university', ua: 'рік перерви в навчанні', ex: 'She wants to take a gap year.' },
    { id: 'reset', w: 'reset', def: 'take a break and make a fresh start', ua: 'перезавантажитися', ex: 'Sometimes you need a break to reset.' },
    { id: 'light-up', w: 'light someone up', def: 'make someone feel excited and happy', ua: 'захоплювати, запалювати когось', ex: 'Working with animals really lights her up.' },
    { id: 'shadowing', w: 'job shadowing', def: 'watching a professional at work to learn about their job', ua: 'спостереження за роботою фахівця', ex: 'Job shadowing can help you understand a profession.' },
    { id: 'values', w: 'values', def: 'beliefs that are important to you', ua: 'життєві цінності', ex: 'Helping people is one of my main values.' },
    { id: 'align', w: 'align with', def: 'match something', ua: 'відповідати, узгоджуватися з', ex: 'This career aligns with my interests.' },
    { id: 'vocation', w: 'true vocation', def: 'work you feel truly suited to do', ua: 'справжнє покликання', ex: 'Teaching might be his true vocation.' }
  ],

  /* ── Chapter 1 ── */
  invite: {
    from: 'Future Experience Programme', t: 'Congratulations!',
    p: ['You’ve been invited to join A Day in My Future.', 'Spend one day with a professional, try a real task and discover something new about yourself.', 'You don’t need to know what you want to become. You just need to be curious.', 'Are you ready?'],
    q: [{ q: 'What is the programme about?', a: 'They can experience a real profession for one day.' }, { q: 'Do the participants need to know what they want to become?', a: 'No. They just need to be curious.' }]
  },
  chat1: [
    { who: 'leo', at: '08:01', t: 'Guys! I got into the programme! I’m spending the day at a robotics lab. This is going to be amazing!' },
    { who: 'mia', at: '08:02', t: 'Same here! I’m going to a design studio. Finally, I can do something creative!' },
    { who: 'sophie', at: '08:03', t: 'I’m trying environmental science today. No idea what to expect, but let’s see!' }
  ],
  chat2: [
    { who: 'leo', at: '09:00', t: '[[hav:Having tried engineering]], I know there’s a lot more to discover.' },
    { who: 'mia', at: '09:01', t: '[[ing:Not wanting to limit myself]], I’m going to explore more creative careers.' },
    { who: 'sophie', at: '09:02', t: '[[v3:Inspired by yesterday’s experience]], I’ve found a new interest!' }
  ],
  video: {
    v1: { t: 'Two New Worlds', look: 'Watch Leo and Mia. How do they feel about their first tasks?' },
    v2: { t: 'Into the Unknown', look: 'Watch Sophie’s face at the beginning and at the end. What changes?' }
  },

  /* ── переходи між розділами ── */
  bridges: {
    'c1-go': { still: 'leo-arrival', t: 'Everyone is ready for the big day. But first, let’s remember some useful advice about choosing a career.' },
    'c2-go': { still: 'mia-arrival', t: 'The friends have arrived at their workplaces. Let’s open their first messages and see what they’re doing.' },
    'c3-go': { still: 'leo-robot-failed', t: 'The first few hours seemed exciting. But now the characters are facing their first real challenges.' },
    'c4-go': { still: 'mia-new-design', t: 'All three friends have learned something important. Now they need to prepare their final programme reports.' },
    'c5-go': { still: 'friends-cafe', t: 'The reports are ready! After a long day, the friends finally meet to share their experiences.' },
    'c6-go': { still: 'ending', t: 'The friends have shared their stories. Now it’s YOUR turn to take part in A Day in My Future!' }
  },

  /* ── Chapter 3: повідомлення → порівняння → правило → практика ── */
  gram: {
    ing: {
      who: 'leo', at: '09:15', still: 'leo-arrival', form: 'V-ing', name: 'Present Participle Clauses', task: 'dc01', practice: 'dc02',
      msg: ['[[ing:Walking around the lab]], I noticed dozens of robots.', '[[ing:Feeling a little nervous]], I asked my mentor where to start.'],
      a: '~~I was~~ walking around the lab, ~~and~~ I noticed dozens of robots.', b: '[[ing:Walking around the lab]], I noticed dozens of robots.',
      guide: [{ q: 'Who was walking around the lab?', a: 'Leo.' }, { q: 'Who noticed the robots?', a: 'Leo.' }, { q: 'Did these actions happen at the same time?', a: 'Yes.' }, { q: 'Which sentence is shorter?', a: 'Version B.' }],
      rule: 'We use a present participle clause to show that two actions happen at the same time, or that one action or feeling explains another.',
      uses: [
        { k: 'same', t: 'Same time', s: '[[ing:Walking around the lab]], Leo noticed a robot.', full: 'While Leo was walking around the lab, he noticed a robot.' },
        { k: 'reason', t: 'Reason', s: '[[ing:Feeling nervous]], Leo asked for help.', full: 'Because Leo felt nervous, he asked for help.' },
        { k: 'neg', t: 'Negative: Not + V-ing', s: '[[ing:Not knowing what to do]], Leo asked his mentor.', full: 'Because Leo didn’t know what to do, he asked his mentor.' }
      ],
      ccq: [{ q: 'Can V-ing describe two actions happening at the same time?', a: 'Yes.' }, { q: 'Can V-ing explain a reason?', a: 'Yes.' }, { q: 'What is the negative form?', a: 'Not + V-ing.' }, { q: 'Do we need “because” or “while” in these examples?', a: 'No.' }]
    },
    v3: {
      who: 'mia', at: '10:20', still: 'mia-arrival', form: 'V3', name: 'Past Participle Clauses', practice: 'dc03',
      msg: ['[[v3:Inspired by my mentor]], I decided to try something different.', '[[v3:Excited by the challenge]], I started working on a new design.'],
      a: '~~My mentor~~ inspired ~~me, so~~ I decided to try something different.', b: '[[v3:Inspired by my mentor]], I decided to try something different.',
      guide: [{ q: 'Who inspired Mia?', a: 'Her mentor.' }, { q: 'Is Mia doing the inspiring?', a: 'No.' }, { q: 'Is Mia affected by her mentor?', a: 'Yes.' }, { q: 'What form of the verb do we use?', a: 'V3.' }],
      rule: 'We use a past participle clause to describe a state or show that someone is affected by something or someone.',
      uses: [
        { k: 'inspired', t: 'Inspired', s: '[[v3:Inspired by her mentor]], Mia tried a new idea.', full: 'Because Mia was inspired by her mentor, she tried a new idea.', flow: ['Her mentor', 'inspired', 'Mia', 'tried a new idea'], who: 'mia' },
        { k: 'encouraged', t: 'Encouraged', s: '[[v3:Encouraged by the team]], Leo tried again.', full: 'Because Leo was encouraged by the team, he tried again.', flow: ['The team', 'encouraged', 'Leo', 'tried again'], who: 'leo' },
        { k: 'exhausted', t: 'Exhausted', s: '[[v3:Exhausted after a long day]], Sophie went home.', full: 'Because Sophie was exhausted, she went home.', flow: ['A long day', 'exhausted', 'Sophie', 'went home'], who: 'sophie' }
      ],
      ccq: [{ q: 'Does Mia receive inspiration?', a: 'Yes.' }, { q: 'Which verb form do we use?', a: 'V3.' }, { q: 'Can this structure describe a person’s state?', a: 'Yes.' }, { q: 'Does V3 always mean the action happened earlier?', a: 'No.' }]
    },
    hav: {
      who: 'sophie', at: '11:40', still: 'sophie-water-samples', still0: 'sophie-arrival', form: 'Having + V3', name: 'Perfect Participle Clauses', practice: 'dc04',
      msg: ['[[hav:Having collected three water samples]], I started analysing them.', '[[hav:Having asked my mentor several questions]], I finally understood the experiment.'],
      order: { q: 'What happened first?', o: ['Started analysing the samples', 'Collected three water samples'], right: 1, b: '[[hav:Having collected three water samples]], I started analysing them.' },
      guide: [{ q: 'Had Sophie finished collecting the samples before she started analysing them?', a: 'Yes.' }, { q: 'Did the two actions happen at the same time?', a: 'No.' }, { q: 'Which structure shows the earlier completed action?', a: 'Having + V3.' }],
      rule: 'We use a perfect participle clause when we want to show that one action was completed before another action.',
      uses: [
        { k: 'finished', t: 'Mia', s: '[[hav:Having finished her design]], Mia sent it to her mentor.', full: 'After Mia had finished her design, she sent it to her mentor.', two: ['finished her design', 'sent it to her mentor'] },
        { k: 'tested', t: 'Leo', s: '[[hav:Having tested the robot]], Leo fixed the problem.', full: 'After Leo had tested the robot, he fixed the problem.', two: ['tested the robot', 'fixed the problem'] },
        { k: 'explored', t: 'Sophie', s: '[[hav:Having explored different options]], Sophie chose a new programme.', full: 'After Sophie had explored different options, she chose a new programme.', two: ['explored different options', 'chose a new programme'] }
      ],
      ccq: [{ q: 'Which action happened first?', a: 'The action in the participle clause.' }, { q: 'Was it complete before the other action?', a: 'Yes.' }, { q: 'Do we use Having + V-ing?', a: 'No.' }, { q: 'Which form comes after Having?', a: 'V3.' }]
    }
  },
  subject: {
    at: '11:55', wrong: 'Walking around the laboratory, the robots caught my attention.', right: '[[ing:Walking around the laboratory]], I noticed the robots.', q: 'Who was actually walking?', o: ['The robots', 'Leo'], task: 'dc05',
    guide: [{ q: 'Who was walking around the laboratory?', a: 'Leo.' }, { q: 'What is the subject of the main clause?', a: 'The robots.' }, { q: 'Were the robots walking, or was Leo walking?', a: 'Leo was walking.' }],
    rule: 'The understood subject of the participle clause must match the subject of the main clause in the structures we are practising.',
    easy: 'Ask “Who?” about both parts. The answer must be the same person.',
    ex: { c: 'Feeling nervous', m: 'Mia asked for help', who: 'Mia' }
  },
  sheet: [
    { g: 'ing', f: 'V-ing', m: 'Simultaneous actions or reason', ex: '[[ing:Feeling nervous]], Leo asked for help.', x: 'Negative: Not + V-ing' },
    { g: 'v3', f: 'V3', m: 'Passive meaning or state', ex: '[[v3:Inspired by her mentor]], Mia tried again.', x: 'It doesn’t automatically mean “earlier”.' },
    { g: 'hav', f: 'Having + V3', m: 'Earlier completed action', ex: '[[hav:Having collected the samples]], Sophie analysed them.', x: 'First one action, then the other.' }
  ],

  /* ── Chapter 4: читання ── */
  reading: {
    r1: { who: 'leo', still: 'leo-robot-failed', head: 'The Robot That Wouldn’t Move', part: 'Expectations', task: 'rd01',
      t: ['[[hav:Having mapped out his career goals]], Leo was excited about working in robotics. He imagined building amazing machines and solving difficult problems.', 'However, [[ing.same:testing his first robot]], he discovered that even a simple task could be challenging.'],
      vocab: [['imagine', 'see something in your mind', 'уявляти'], ['even', 'used for something surprising', 'навіть'], ['challenging', 'difficult but interesting', 'складний, але цікавий']] },
    r2: { who: 'leo', still: 'leo-robot-success', head: 'The Robot That Wouldn’t Move', part: 'The Turning Point', task: 'rd02',
      t: ['[[v3:Frustrated by several failed attempts]], Leo almost gave up. His mentor encouraged him to find the problem himself.', '[[hav:Having checked the connections again]], Leo finally made the robot move. [[ing.same:Solving the problem]], he discovered how much he enjoyed figuring things out.'],
      vocab: [['frustrated', 'annoyed because something doesn’t work', 'роздратований невдачею'], ['attempt', 'when you try to do something', 'спроба'], ['figure out', 'find the answer by thinking', 'з’ясувати, розібратися']] },
    r3: { who: 'mia', still: 'mia-feedback', head: 'Creativity Has Rules', part: 'Expectations', task: 'rd03',
      t: ['[[ing.reason:Thinking that design was all about creativity]], Mia expected complete freedom.', 'However, [[hav:having received her first brief]], she realised that she needed to follow several rules. The client wanted specific colours, shapes and a simple style.'],
      vocab: [['brief', 'instructions for a design project', 'бриф, технічне завдання'], ['client', 'a person who pays for your work', 'клієнт'], ['specific', 'exact, not just any', 'конкретний']] },
    r4: { who: 'mia', still: 'mia-new-design', head: 'Creativity Has Rules', part: 'The Turning Point', task: 'rd04',
      t: ['[[v3:Disappointed by the feedback]], Mia felt less excited about the project. [[ing.neg:Not wanting to give up]], she created two new versions.', '[[v3:Encouraged by her mentor]], she found a way to include her own ideas while respecting the client’s wishes.'],
      vocab: [['disappointed', 'sad because something isn’t as good as you hoped', 'розчарований'], ['feedback', 'comments about your work', 'відгук'], ['respect someone’s wishes', 'do what someone asks for', 'поважати чиїсь побажання']] },
    r5: { who: 'sophie', still: 'sophie-discovery', head: 'An Unexpected Passion', part: 'A New Discovery', task: 'rd05',
      t: ['[[ing.neg:Not knowing what to expect]], Sophie arrived at the research site feeling unsure. [[hav:Having collected and analysed water samples]], she began to understand how pollution affects nature.', '[[v3:Inspired by the experience]], she realised that environmental science could align with her values. She was still in discovery mode, but her options were clearer.'],
      vocab: [['research site', 'a place where scientists collect information', 'місце дослідження'], ['pollution', 'dirty or dangerous things in air, water or land', 'забруднення'], ['affect', 'change or influence something', 'впливати на']] }
  },
  predict: {
    p1: { who: 'leo', still: 'leo-robot-failed', q: 'What should Leo do after his robot fails?', best: 'C',
      o: [['A', 'Give up and try a different profession', 'He could, but one difficult first experience doesn’t mean that Leo is bad at engineering.'], ['B', 'Let the mentor do everything', 'The robot might work, but Leo wouldn’t learn how to fix it himself.'], ['C', 'Ask for advice and try again', 'Good thinking. Asking for advice and trying again is what engineers do every day.']] },
    p2: { who: 'mia', still: 'mia-feedback', q: 'What should Mia do when the client doesn’t like her design?', best: 'C',
      o: [['A', 'Ignore the client’s feedback', 'Then the client still has a design that doesn’t work for them, and the project stops.'], ['B', 'Give up on design completely', 'Every designer hears “no” sometimes. One “no” isn’t a reason to leave.'], ['C', 'Discuss the feedback and adapt her idea', 'Good thinking. Designers listen, ask questions and improve their ideas.']] }
  },
  group4: { q: 'Who had the most unexpected experience today — Leo, Mia or Sophie? Why?', a: 'I think Sophie had the most unexpected experience because she wasn’t sure about science at first, but she discovered a new interest.' },
  hunt: [
    { t: 'V-ing showing a reason', g: 'ing', sub: 'reason', r: 'r3' },
    { t: 'A negative V-ing clause', g: 'ing', sub: 'neg', r: 'r5' },
    { t: 'V3', g: 'v3', r: 'r2' },
    { t: 'Having + V3', g: 'hav', r: 'r5' },
    { t: 'V-ing showing simultaneous actions', g: 'ing', sub: 'same', r: 'r1' }
  ],

  /* ── Chapter 5: необов’язкові екрани ── */
  whoDid: [
    { pic: 'laptop', x: 'Feeling nervous, the laptop was opened.', a: '[[ing:Feeling nervous]], Mia opened her laptop.', w: 'A nervous laptop?' },
    { pic: 'portfolio', x: 'Walking into the studio, the portfolio fell on the floor.', a: '[[ing:Walking into the studio]], Mia dropped her portfolio.', w: 'A walking portfolio?' },
    { pic: 'results', x: 'Having finished the experiment, the results were surprising.', a: '[[hav:Having finished the experiment]], Sophie was surprised by the results.', w: 'Did the results do the experiment?' },
    { pic: 'manual', x: 'Not knowing what to do, the instructions were confusing.', a: '[[ing:Not knowing what to do]], Leo found the instructions confusing.', w: 'Confused instructions?' },
    { pic: 'project', x: 'Inspired by her mentor, the project became more interesting.', a: '[[v3:Inspired by her mentor]], Mia became more interested in the project.', w: 'An inspired project?' }
  ],
  timeline: { ev: [['13:00', 'Received feedback'], ['14:00', 'Finished new design'], ['16:00', 'Showed it to the client']], q: 'Use Having + V3 to combine the last two events.', a: '[[hav:Having finished her new design]], Mia showed it to the client.' },

  /* ── Chapter 6 ── */
  cafe: [
    { who: 'leo', still: 'friends-cafe', t: '[[hav:Having solved a real problem]], I feel more confident about engineering. But there’s still a lot to learn.' },
    { who: 'mia', still: 'friends-cafe', t: '[[hav:Having tried professional design]], I know I love creating things. I’m just not sure about working with clients every day.' },
    { who: 'sophie', still: 'friends-cafe', t: '[[v3:Inspired by today’s experience]], I want to learn more about environmental science. I’m keeping my options open, though.' }
  ],
  decide: [
    { who: 'leo', still: 'leo-robot-success', q: 'What should Leo do next?', st: '[[hav:Having solved his first problem]], Leo should…',
      o: [['A', 'Focus only on engineering', 'Leo gets really good at engineering, but he has less time to find out what else he enjoys.'], ['B', 'Explore engineering further while keeping other options open', 'Leo joins a robotics club and still has time for his other interests.'], ['C', 'Try a different profession', 'Leo learns about another job. He can always come back to robots later.']] },
    { who: 'mia', still: 'mia-new-design', q: 'What should Mia do next?', st: '[[hav:Having experienced professional design]], Mia could…',
      o: [['A', 'Try another creative role', 'Mia tries photography or illustration and compares it with design.'], ['B', 'Give up creative careers', 'Mia looks at other jobs. Drawing can still be her favourite hobby.'], ['C', 'Keep exploring professional design', 'Mia works with more clients and finds out what kind of design suits her.']] },
    { who: 'sophie', still: 'sophie-discovery', q: 'What should Sophie do next?', st: '[[v3:Inspired by today’s experience]], Sophie should…',
      o: [['A', 'Immediately choose environmental science', 'Sophie has a clear goal early. She’ll see later if it’s the right one.'], ['B', 'Learn more about environmental science', 'Sophie joins another research day and learns more before she decides.'], ['C', 'Explore a different profession', 'Sophie compares two very different days and sees which one she prefers.']] }
  ],
  peer: ['Why do you think so?', 'Can you give an example?', 'Do you agree with that?', 'What would you do differently?', 'Would you recommend this experience to me?'],

  /* ── Chapter 7: Breakout Mission ── */
  mission: {
    title: 'A Day in Our Future', sub: 'Imagine spending one day in a real profession. What happens? What do you discover? Would you like to continue?',
    steps: ['Read your character’s story.', 'Combine the morning events using V-ing.', 'Combine the afternoon events using V3.', 'Combine the evening events using Having + V3.', 'Decide whether the career suits your character.', 'Present your story to the class.'],
    icq: [{ q: 'Do you need to invent an entire story?', a: 'No.' }, { q: 'Will you receive the main events?', a: 'Yes.' }, { q: 'How many grammar structures should you use?', a: 'Three.' }, { q: 'Do you have to make slides?', a: 'No.' }, { q: 'Should everyone contribute?', a: 'Yes.' }],
    parts: [{ k: 'm', t: 'Morning', g: 'ing', f: 'V-ing' }, { k: 'a', t: 'Afternoon', g: 'v3', f: 'V3' }, { k: 'e', t: 'Evening', g: 'hav', f: 'Having + V3' }],
    decision: ['Continue exploring this career.', 'Keep other options open.', 'Try a different profession.'],
    roles: [['Storyteller', 'presents the V-ing sentence'], ['Grammar Expert', 'presents the V3 sentence and checks the subjects'], ['Decision Maker', 'presents the Having + V3 sentence and the final decision'], ['Speaker', 'presents the final decision or answers an audience question']],
    peer: ['What surprised your character the most?', 'What was the most difficult part of the day?', 'Would you choose this profession yourself?', 'What skills would your character need?', 'Does this career align with your character’s values?', 'What should your character do next?'],
    check: ['We used V-ing correctly.', 'We used V3 correctly.', 'We used Having + V3 correctly.', 'Our subjects matched correctly.', 'We explained our final decision.', 'Everyone contributed.'],
    cards: [
      { id: 'game', l: 'A', job: 'Game Developer', img: 'breakout-game-developer', n: 'Alex', age: 16, he: 'he', intro: 'Alex loves video games and wants to discover how they are made.',
        m: ['He tested a new game.', 'He noticed several bugs.'], a: ['His mentor encouraged him.', 'He created his own game level.'], e: ['He completed his first level.', 'He showed it to the team.'],
        q: 'Does Alex enjoy creating games as much as playing them?', v: ['aim', 'vocation', 'light-up'],
        ex: ['[[ing:Testing a new game]], Alex noticed several bugs. [[v3:Encouraged by his mentor]], he created his own game level. [[hav:Having completed his first level]], he showed it to the team.', 'We think game development could be a good career for him because he enjoys technology and creativity.'] },
      { id: 'photo', l: 'B', job: 'Photographer', img: 'breakout-photographer', n: 'Emma', age: 15, he: 'she', intro: 'Emma enjoys taking photos, but she has never worked with professional equipment.',
        m: ['She explored the studio.', 'She discovered different types of cameras.'], a: ['Her mentor’s photos inspired her.', 'She tried a new photography style.'], e: ['She finished her first photoshoot.', 'She edited the pictures.'],
        q: 'Should Emma turn photography into a career?', v: ['options', 'shadowing', 'vocation'],
        ex: ['[[ing:Exploring the studio]], Emma discovered different types of cameras. [[v3:Inspired by her mentor’s photos]], she tried a new photography style. [[hav:Having finished her first photoshoot]], she edited the pictures.', 'We think she should keep her options open while developing her photography skills.'] },
      { id: 'architect', l: 'C', job: 'Architect', img: 'breakout-architect', n: 'Daniel', age: 17, he: 'he', intro: 'Daniel loves drawing buildings and is interested in how cities are designed.',
        m: ['He studied different building designs.', 'He discovered how complex architecture was.'], a: ['A professional architect motivated him.', 'He started designing a small house.'], e: ['He completed his model.', 'He presented it to his mentor.'],
        q: 'Is architecture a good combination of creativity and problem-solving for Daniel?', v: ['map-out', 'aim', 'align'],
        ex: ['[[ing:Studying different building designs]], Daniel discovered how complex architecture was. [[v3:Motivated by a professional architect]], he started designing a small house. [[hav:Having completed his model]], he presented it to his mentor.', 'We believe architecture aligns with his interests.'] },
      { id: 'coach', l: 'D', job: 'Sports Coach', img: 'breakout-sports-coach', n: 'Olivia', age: 16, he: 'she', intro: 'Olivia loves sport, but she isn’t sure whether she would enjoy coaching other people.',
        m: ['She watched the team practise.', 'She noticed that every athlete needed different support.'], a: ['The coach encouraged her.', 'She led a short warm-up session.'], e: ['She completed her first training session.', 'She asked the players for feedback.'],
        q: 'Does Olivia enjoy helping others improve as much as playing sport herself?', v: ['values', 'light-up', 'discovery'],
        ex: ['[[ing:Watching the team practise]], Olivia noticed that every athlete needed different support. [[v3:Encouraged by the coach]], she led a short warm-up session. [[hav:Having completed the training session]], she asked the players for feedback.', 'We think she should explore coaching further.'] },
      { id: 'chef', l: 'E', job: 'Chef', img: 'breakout-chef', n: 'Ben', age: 16, he: 'he', intro: 'Ben enjoys cooking for his family and wants to experience a real restaurant kitchen.',
        m: ['He prepared ingredients.', 'He realised how important organisation was.'], a: ['The busy kitchen overwhelmed him.', 'He asked his mentor for advice.'], e: ['He completed his first dish.', 'He served it to the chef.'],
        q: 'Would Ben enjoy working under pressure every day?', v: ['reset', 'options', 'aim'],
        ex: ['[[ing:Preparing ingredients]], Ben realised how important organisation was. [[v3:Overwhelmed by the busy kitchen]], he asked his mentor for advice. [[hav:Having completed his first dish]], he served it to the chef.', 'We think he should explore the profession further before making a final decision.'] },
      { id: 'vet', l: 'F', job: 'Veterinarian', img: 'breakout-vet', n: 'Chloe', age: 15, he: 'she', intro: 'Chloe loves animals and dreams of helping them.',
        m: ['She watched the vet examine a dog.', 'She learned how vets communicate with animals and their owners.'], a: ['The vet’s kindness inspired her.', 'She helped comfort a nervous animal.'], e: ['She completed her experience at the clinic.', 'She decided to learn more about veterinary science.'],
        q: 'Does Chloe’s career choice align with her values?', v: ['vocation', 'align', 'values'],
        ex: ['[[ing:Watching the vet examine a dog]], Chloe learned about communication with animals and their owners. [[v3:Inspired by the vet’s kindness]], she helped comfort a nervous animal. [[hav:Having completed her experience]], she decided to learn more about veterinary science.', 'We think this profession aligns with her values.'] }
    ]
  },

  /* ── Chapter 8 ── */
  reflect: [
    ['[[hav:Having learned about participle clauses]], I can now', 'make my sentences more natural.'],
    ['[[v3:Inspired by today’s story]], I would like to', 'try job shadowing.'],
    ['[[ing:Thinking about my future]], I realise that', 'I don’t need to decide everything right now.'],
    ['[[ing:Not knowing exactly what I want to become]], I can still', 'explore my interests.']
  ],
  ending: { t: 'Your future isn’t already written.', s: 'Keep exploring. Keep learning. Keep your options open.' },

  /* ── Game Zone: 15 питань [питання, правильна, [3 неправильні]] — питання ≤ 95, відповіді ≤ 60 символів (ліміти Kahoot) ── */
  quiz: [
    ['Which expression means “plan something in detail”?', 'map out', ['reset', 'aim for', 'align with']],
    ['“I’m exploring different possibilities.” Which expression fits?', 'I’m in discovery mode', ['I’m taking a gap year', 'I’m job shadowing', 'I’m aiming for success']],
    ['What do we call watching a professional at work to learn about their job?', 'job shadowing', ['a gap year', 'values', 'a true vocation']],
    ['This career ___ my values. It’s a perfect match!', 'aligns with', ['maps out', 'lights up', 'aims for']],
    ['I aim ___ become a vet.', 'to', ['for', 'with', 'at']],
    ['___ around the lab, Leo noticed a robot.', 'Walking', ['Walked', 'Having walk', 'He walking']],
    ['___ by her mentor, Mia tried a new idea.', 'Inspired', ['Inspiring', 'Having inspire', 'To inspire']],
    ['___ the samples, Sophie analysed them.', 'Having collected', ['Having collect', 'Having collecting', 'Been collected']],
    ['___ what to do, Leo asked for help.', 'Not knowing', ['Not known', 'No knowing', 'Not know']],
    ['“Having tested the robot, Leo fixed it.” What happened first?', 'He tested the robot', ['He fixed the robot', 'Both at the same time', 'We can’t know']],
    ['Which sentence has the correct subject?', 'Walking home, Mia saw a café.', ['Walking home, the café was open.', 'Walking home, the rain started.', 'Walking home, her phone rang.']],
    ['Feeling nervous, ___.', 'Leo asked for help', ['the laptop was opened', 'the robot stopped', 'it was a long day']],
    ['Because Sophie felt tired, she went home. Make it shorter.', 'Feeling tired, Sophie went home.', ['Felt tired, Sophie went home.', 'Having feel tired, Sophie went home.', 'Feeling tired, the bus took Sophie home.']],
    ['The feedback disappointed Mia. She took a break. Combine.', 'Disappointed by the feedback, Mia took a break.', ['Disappointing by the feedback, Mia took a break.', 'Having disappoint by the feedback, Mia took a break.', 'Disappointed by Mia, the feedback took a break.']],
    ['Leo finished his robot. Then he showed it to the team. Combine.', 'Having finished his robot, Leo showed it to the team.', ['Having finish his robot, Leo showed it to the team.', 'Being finished his robot, Leo showed it to the team.', 'Having finished his robot, the team saw it.']]
  ]
};
