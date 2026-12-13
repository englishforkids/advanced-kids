/* ═══════════════════════════════════════════════════════════════
   LESSON 38 · ДАНІ МІСІЇ (спільні для уроку і для mission.html)
   Тут НЕМАЄ офіційних історій, нотаток і відповідей — цей файл
   безпечно відкривати учням у breakout-кімнатах.
   ═══════════════════════════════════════════════════════════════ */
window.L38M = {
  vocab: [
    { w: 'time flies', ua: 'час летить', en: 'Time passes very quickly.', ex: 'Time flies when we play together.' },
    { w: 'fully locked in', ua: 'повністю зосереджений', en: 'Completely focused on something.', ex: 'I was fully locked in during the game.' },
    { w: 'fully present', ua: 'повністю зосереджений на теперішньому моменті', en: 'Paying attention to what is happening right now.', ex: 'I felt fully present during the concert.' },
    { w: 'in the zone', ua: 'у стані потоку', en: 'Doing something well with complete focus.', ex: 'Mia was in the zone while painting.' },
    { w: 'lost track of time', ua: 'втратив відчуття часу', en: 'Didn’t notice how much time had passed.', ex: 'We lost track of time at the party.' },
    { w: 'ideas just poured out', ua: 'ідеї полилися потоком', en: 'Many ideas came very quickly.', ex: 'I started writing and ideas just poured out.' },
    { w: 'hands-on', ua: 'практичний, з активною участю', en: 'Learning or doing something through practice.', ex: 'We had a hands-on photography lesson.' },
    { w: 'get in your creative bag', ua: 'увімкнути свою креативність', en: 'Start using your creativity.', ex: 'Let’s get in our creative bag and design something!', informal: true },
    { w: 'mentally recharged', ua: 'ментально відновлений', en: 'Feeling fresh and ready again.', ex: 'Music makes me feel mentally recharged.' },
    { w: 'pushed to your limit', ua: 'на межі своїх можливостей', en: 'Challenged as much as you can handle.', ex: 'The competition pushed me to my limit.' }
  ]
  ,
  /* фото для breakout-місій (лише id, файл і опис для учнів) */
  photos: [
    { id: 'pool-party', main: true },
    { id: 'breakout-supermarket' }, { id: 'breakout-dog-birthday' }, { id: 'breakout-pizza' },
    { id: 'breakout-graduation' }, { id: 'breakout-beach-office' }
  ],
  title: 'WHAT’S GOING ON?', subtitle: 'One Picture. Many Stories.',
  lead: ['LOOK AT THE PHOTO.', 'CREATE A STORY TOGETHER.'],
  leadUa: 'Подивіться на фото. Разом створіть історію.',
  steps: [
    { t: 'WHO ARE THESE PEOPLE?', q: ['Who are they?', 'Are they friends or family?'], ua: 'Хто ці люди? Друзі чи родина?' },
    { t: 'WHAT ARE THEY DOING?', q: ['Describe the people and objects in the photo.'], ua: 'Опишіть людей і предмети на фото.' },
    { t: 'WHY ARE THEY DOING IT?', q: ['What happened before this moment?'], ua: 'Що сталося перед цим моментом?' },
    { t: 'WHAT HAPPENS NEXT?', q: ['Give your story an interesting ending.'], ua: 'Придумайте цікаву кінцівку.' }
  ],
  final: 'Give your story a title!', finalUa: 'Дайте своїй історії назву!',
  note: 'You don’t need to write a complete story. Discuss your ideas and decide who will present each part.',
  noteUa: 'Не треба писати всю історію. Обговоріть ідеї усно й вирішіть, хто яку частину розповідає.',
  req: [
    { c: 'blue', t: 'One -ING clause', ex: 'The boy standing in the pool…', ua: 'Одна конструкція з -ING' },
    { c: 'orange', t: 'One V3 clause', ex: 'The cake made by his sister…', ua: 'Одна конструкція з V3' },
    { c: 'green', t: 'One expression from Lesson 37', ex: 'They completely lost track of time.', ua: 'Один вираз з уроку 37' }
  ],
  reqNote: 'These requirements are for the whole team. Everyone speaks during the presentation.',
  reqNoteUa: 'Ці вимоги — для всієї команди. Під час презентації говорить кожен.',
  describe: ['The boy wearing…', 'The girl holding…', 'The person sitting…', 'The dog swimming…', 'The presents floating…', 'The cake made by…', 'The decorations prepared by…'],
  describeAlt: ['The person wearing…', 'The people holding…', 'The person sitting…', 'The people standing…', 'The things made by…', 'The decorations prepared by…'],
  story: ['It all started when…', 'Suddenly…', 'A few minutes earlier…', 'The problem was that…', 'Nobody expected…', 'In the end…'],
  hints: ['Maybe someone lost a bet.', 'Maybe it was a surprise party.', 'Maybe the dog caused everything.', 'Maybe they were filming a music video.', 'Maybe someone misunderstood the invitation.', 'Maybe it was part of a competition.'],
  hintsAlt: ['Maybe someone lost a bet.', 'Maybe it was a surprise.', 'Maybe they were filming something.', 'Maybe someone misunderstood the instructions.', 'Maybe it was part of a competition.', 'Maybe it was a strange tradition.'],
  roles: {
    1: ['Tell the whole story: who, what, why and what happens next.'],
    2: ['Introduce the people and describe the photo.', 'Explain what happened and finish the story.'],
    3: ['Introduce the people.', 'Describe the situation and explain why it happened.', 'Explain what happens next.'],
    4: ['Introduce the people.', 'Describe what they are doing.', 'Explain why it happened.', 'Explain what happens next.']
  },
  prepMin: 3, presentMin: 1
};
