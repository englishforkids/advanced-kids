/* ═══════════════════════════════════════════════════════════════
   LESSON 39 · THE FLOW MAGAZINE — ЗМІСТ УРОКУ (окремо від інтерфейсу)
   Розмітка в текстах: {{…}} — вираз уроку 37 · [[a:…]] — активне
   скорочення (-ing) · [[p:…]] — пасивне скорочення (V3).
   ═══════════════════════════════════════════════════════════════ */
window.L39 = {
  meta: { course: 'advanced-kids-2', unit: 4, number: 39, title: 'The Flow Magazine', type: 'revision', reviews: [37, 38],
    storageKey: 'lesson39-v1', targetMin: 28, official: 'Revision (37–38)' },

  cast: {
    mia:   { name: 'Mia',   role: 'Editor-in-chief',    img: 'mia-editor',   avatar: 'cast-mia',   color: '#a3e635' },
    leo:   { name: 'Leo',   role: 'Features editor',    img: 'leo-editor',   avatar: 'cast-leo',   color: '#f59e0b' },
    maya:  { name: 'Maya',  role: 'Photo editor',       img: 'maya-editor',  avatar: 'cast-maya',  color: '#7dd3fc' },
    ethan: { name: 'Ethan', role: 'Interviews editor',  img: 'ethan-editor', avatar: 'cast-ethan', color: '#f0abfc' }
  },

  missions: [
    { n: 1, title: 'Complete the magazine articles', short: 'Articles',   done: 'Vocabulary restored',        who: 'leo',   icon: 'pen' },
    { n: 2, title: 'Fix the photo captions',         short: 'Captions',   done: 'Photo captions edited',      who: 'maya',  icon: 'scissors' },
    { n: 3, title: 'Check the exclusive interview',  short: 'Interview',  done: 'Interview approved',         who: 'ethan', icon: 'mic' },
    { n: 4, title: 'Share your opinions',            short: 'Opinions',   done: 'Readers’ opinions collected', who: 'mia',   icon: 'msg' },
    { n: 5, title: 'Create your own 60-second article', short: 'Your articles', done: 'Original articles created', who: 'leo', icon: 'sparkle' }
  ],

  /* ── 10 виразів уроку 37 ── */
  vocab: window.L39M.vocab,

  /* ── Stage 1 ── */
  cover: {
    kicker: 'ADVANCED KIDS 2.0', lesson: 'LESSON 39 — REVISION (37–38)', title: 'FLOW', sub: 'MAGAZINE', tagline: 'Find your passion. Find your flow.',
    lines: ['10 phrases to find your flow', 'Shorter captions, same meaning', 'Exclusive: the story behind the mural', 'Your 60-second article']
  },
  warmupIntro: 'Look at the scene. Answer the questions and share your ideas with the team.',
  warmupOptional: ['Have you ever created something together with friends?', 'Do you prefer working alone or in a team?', 'What makes a magazine interesting to read?'],

  messages: {
    mia1: { who: 'mia', img: 'mia-editor', paras: ['Hey, everyone! I’ve got some exciting news!',
      'We’re launching FLOW Magazine, a new magazine about creativity, hobbies and the things that make us lose track of time.',
      'But our first issue isn’t ready yet. Some articles are incomplete, the photo captions need editing, and we’re missing a few final stories.',
      'Can you join our editorial team and help us finish everything?'],
      ua: 'Привіт усім! У мене класні новини! Ми запускаємо FLOW Magazine — новий журнал про творчість, хобі й те, через що ми втрачаємо відчуття часу. Але перший випуск ще не готовий: деякі статті не завершені, підписи до фото треба відредагувати, і нам бракує кількох фінальних історій. Можете приєднатися до нашої редакції й допомогти все закінчити?',
      ccq: [{ q: 'Is the magazine ready?', a: 'No.' }, { q: 'What is the magazine about?', a: 'Creativity and hobbies.' }, { q: 'What is our mission?', a: 'To help finish the first issue.' }] },
    leo1: { who: 'leo', img: 'leo-editor', paras: ['I’ve finished five short articles, but some important phrases are missing!', 'Can you complete them before we publish the magazine?'],
      ua: 'Я закінчив п’ять коротких статей, але в них бракує важливих фраз! Можете їх доповнити, поки ми не опублікували журнал?',
      ccq: [{ q: 'How many articles has Leo written?', a: 'Five.' }, { q: 'What is missing?', a: 'Some important phrases.' }] },
    leo2: { who: 'leo', img: 'leo-editor', paras: ['Brilliant! The articles are ready.', 'Now we just need to fix the captions under the photos. Some of them are much too long!'],
      ua: 'Блискуче! Статті готові. Тепер треба лише виправити підписи під фото. Деякі з них занадто довгі!' },
    maya1: { who: 'maya', img: 'maya-editor', paras: ['I’ve selected some amazing photos for the magazine. But the captions are too long, and there’s not enough space on the page.', 'Let’s make them shorter without changing their meaning!'],
      ua: 'Я вибрала для журналу кілька чудових фото. Але підписи задовгі, і на сторінці бракує місця. Давайте скоротимо їх, не змінюючи змісту!',
      ccq: [{ q: 'What is the problem with the captions?', a: 'They are too long.' }, { q: 'Can we change the meaning?', a: 'No — only make them shorter.' }] },
    maya2: { who: 'maya', img: 'maya-editor', paras: ['Perfect! The captions are much shorter and easier to read now.', 'There’s only one problem: we’ve received an interview, but nobody has checked it yet.'],
      ua: 'Ідеально! Підписи тепер значно коротші й легші для читання. Залишилась одна проблема: ми отримали інтерв’ю, але ніхто його ще не перевірив.' },
    ethan1: { who: 'ethan', img: 'ethan-editor', paras: ['This is Sophie, a young artist whose work will appear in our magazine.', 'She recorded a short interview about her newest project. Let’s listen and find out what happened!'],
      ua: 'Це Софі, молода художниця, чия робота з’явиться в нашому журналі. Вона записала коротке інтерв’ю про свій новий проєкт. Послухаймо, що сталося!' },
    ethan2: { who: 'ethan', img: 'ethan-editor', paras: ['Great job! Sophie’s interview is ready for the magazine.', 'But before we publish it, Mia wants to know what our readers really think about creativity and flow.'],
      ua: 'Чудова робота! Інтерв’ю Софі готове для журналу. Але перед публікацією Мія хоче знати, що наші читачі насправді думають про творчість і стан потоку.' },
    mia2: { who: 'mia', img: 'mia-editor', paras: ['Our magazine is about real people and their passions.', 'Let’s talk about our own experiences. What helps us feel creative, focused and full of energy?'],
      ua: 'Наш журнал — про реальних людей і їхні захоплення. Поговорімо про власний досвід. Що допомагає нам почуватися творчими, зосередженими й енергійними?' },
    mia3: { who: 'mia', img: 'mia-editor', paras: ['These are exactly the kinds of stories our readers want to hear!', 'Now it’s your turn to become writers. We need a few final articles to complete the issue.'],
      ua: 'Саме такі історії хочуть почути наші читачі! Тепер ваша черга стати авторами. Нам потрібно кілька фінальних статей, щоб завершити випуск.' },
    final1: [{ who: 'leo', paras: ['Every great magazine needs interesting stories. You’ve helped us improve our articles, captions and interviews.', 'Now we want to publish something created by you!'],
      ua: 'Кожному чудовому журналу потрібні цікаві історії. Ви допомогли покращити статті, підписи й інтерв’ю. Тепер ми хочемо опублікувати щось, створене вами!' },
      { who: 'mia', paras: ['Each team will receive a photo. Imagine the story behind it, prepare a short article and present it to the rest of the editorial team.'],
      ua: 'Кожна команда отримає фото. Уявіть історію за ним, підготуйте коротку статтю й представте її решті редакції.' }],
    mia4: { who: 'mia', img: 'mia-editor', paras: ['Amazing work! Your stories are exactly what our magazine needed.', 'Everything is ready now. There’s only one thing left to do…'],
      ua: 'Неймовірна робота! Ваші історії — саме те, чого бракувало журналу. Тепер усе готово. Залишилося зробити лише одне…' },
    miaFinal: { who: 'mia', img: 'mia-editor', paras: ['Thank you, team! Our first issue is finally ready.', 'You didn’t just finish a magazine — you created stories that can inspire other people to find their flow!'],
      ua: 'Дякую, командо! Наш перший випуск нарешті готовий. Ви не просто завершили журнал — ви створили історії, які можуть надихнути інших знайти свій потік!' }
  },

  /* ── Stage 3 · граматика ── */
  rule: {
    simple: 'We can shorten some relative clauses by removing who, which or that and the form of BE.',
    ua: 'Деякі підрядні означальні речення можна скоротити, прибравши who, which або that і форму дієслова BE.',
    note: 'This works when the clause has who / which / that + a form of BE. It is not a rule for every relative clause.',
    active:  { label: 'ACTIVE', full: 'The girl [[x:who is]] [[a:painting]] the picture.', short: 'The girl [[a:painting]] the picture.', meaning: 'She is doing the action.', use: 'Use -ing.', img: 'grammar-girl-painting' },
    passive: { label: 'PASSIVE', full: 'The picture [[x:that was]] [[p:painted]] yesterday.', short: 'The picture [[p:painted]] yesterday.', meaning: 'Someone painted the picture.', use: 'Use V3.', img: 'grammar-picture-painted' },
    examples: [['who is playing', 'playing', 'a'], ['who were working', 'working', 'a'], ['that was recorded', 'recorded', 'p'], ['that were shared', 'shared', 'p']],
    ccq: [
      { q: 'If a person is doing the action, do we use -ing or V3?', a: '-ing.' },
      { q: 'If something receives the action, do we use -ing or V3?', a: 'V3.' },
      { q: 'Does the shorter sentence have the same meaning?', a: 'Yes, in these examples.' }
    ]
  },

  /* ── Stage 4 · Listening ── */
  interview: {
    title: 'The Story Behind the Photo',
    lines: [
      { who: 'Interviewer', t: 'Sophie, tell us about the mural [[p:painted]] for the magazine.' },
      { who: 'Sophie', t: 'I started painting on Saturday morning. At first, I didn’t know what to create, but after a few minutes, my {{ideas just poured out}}.' },
      { who: 'Sophie', t: 'I was {{fully locked in}} and completely {{lost track of time}}. When I finally checked my phone, four hours had passed!' },
      { who: 'Sophie', t: 'The people [[a:working]] in the studio were surprised because I hadn’t taken a proper break.' },
      { who: 'Sophie', t: 'It was a {{hands-on}} project that really {{pushed me to my limit}}. I was tired, but I also felt {{mentally recharged}}.' },
      { who: 'Interviewer', t: 'What did you learn from the experience?' },
      { who: 'Sophie', t: 'When you find something you truly enjoy, {{time really flies}}.' }
    ],
    predict: ['How long do you think Sophie spent working on the mural?', 'How do you think she felt while painting it?']
  },

  /* ── Stage 5 · Speaking ── */
  peerQuestions: ['Why?', 'Can you give an example?', 'How did you feel?', 'Would you do it again?', 'Do you have any advice for someone who wants to try it?'],

  /* ── Stage 6 · Breakout ── */
  breakout: Object.assign({}, window.L39M.mission, {
    icq: [
      { q: 'Do you need to create a picture or presentation?', a: 'No.' },
      { q: 'How many vocabulary phrases should you use?', a: 'At least three.' },
      { q: 'How many reduced relative clauses should you use?', a: 'At least two.' },
      { q: 'Should everyone speak?', a: 'Yes.' },
      { q: 'How much time do you have to prepare?', a: 'Three minutes.' }
    ],
    checklist: ['An interesting and clear story', 'At least three vocabulary phrases', 'One active reduced relative clause', 'One passive reduced relative clause', 'Everyone participated'],
    samples: {
      inventor:        { title: 'Six Hours, One Robot', t: 'The boy [[a:building]] the robot is a young inventor called Alex. He loves {{hands-on}} activities. Last Saturday, he was {{fully locked in}} and completely {{lost track of time}}. The robot [[p:created]] from old electronic parts was his biggest project. Although he was {{pushed to his limit}}, he felt proud and {{mentally recharged}}.' },
      'street-artist': { title: 'A Wall Full of Ideas', t: 'The girl [[a:painting]] the wall is a young street artist. At first, she didn’t know what to paint, but then her {{ideas just poured out}}. She was completely {{in the zone}}. The mural [[p:painted]] in just one afternoon became her favourite creation. She didn’t notice how quickly {{time flew}}.' },
      musician:        { title: 'My First Original Song', t: 'The boy [[a:playing]] the guitar dreams of becoming a musician. One evening, he decided to {{get in his creative bag}} and write his first song. He was {{fully locked in}} and {{lost track of time}}. The song [[p:recorded]] in his bedroom was his first original track. He felt {{mentally recharged}} afterwards.' },
      skateboarder:    { title: 'One More Try', t: 'The boy [[a:practising]] the trick wanted to become a better skateboarder. Learning it {{pushed him to his limit}}. After several attempts, he was completely {{in the zone}}. The video [[p:recorded]] by his friend showed his first successful attempt. He was surprised by how quickly {{time had flown}}.' },
      photographer:    { title: 'The Perfect Shot', t: 'The girl [[a:holding]] the camera enjoys wildlife photography. She spent the whole day waiting for a rare bird. She was {{fully present}} and {{lost track of time}}. The photograph [[p:taken]] just before sunset was amazing. Spending time in nature helped her feel {{mentally recharged}}.' },
      baker:           { title: 'A Cake Like No Other', t: 'The teenager [[a:decorating]] the cake loves {{hands-on}} activities. While planning the design, their {{ideas just poured out}}. They became {{fully locked in}} while working on it. The cake [[p:created]] for a family celebration looked completely unique. It was a difficult but enjoyable project.' }
    }
  }),

  /* ── Stage 7–8 ── */
  publish: { title: 'FLOW MAGAZINE', issue: 'Issue #01', theme: 'Find Your Flow', sub: 'Find your passion. Find your flow.' },
  summary: {
    revised: [
      { k: 'Vocabulary', v: '10 expressions about creativity, concentration and flow.' },
      { k: 'Grammar', v: 'Reduced Relative Clauses — active and passive.' },
      { k: 'Listening', v: 'An exclusive interview with a young artist.' },
      { k: 'Speaking', v: 'Personal experiences, creativity and original stories.' },
      { k: 'Breakout', v: 'The 60-Second Article.' }
    ],
    exit: [
      { q: 'Which vocabulary phrase do you remember best?' },
      { q: 'How do we shorten an active relative clause?', a: 'Remove who / which / that + BE and keep the -ing form: the girl who is painting → the girl painting.' },
      { q: 'How do we shorten a passive relative clause?', a: 'Remove who / which / that + BE and keep V3: the song that was recorded → the song recorded.' },
      { q: 'Which activity did you enjoy most?' },
      { q: 'What helps you get in the zone?' }
    ],
    reflect: ['I’m fully locked in!', 'I feel much more confident.', 'I understand most things.', 'I need a little more practice.']
  },

  /* ── Stage 9 · Game Zone ── */
  kahoot: [
    { q: 'What does “lost track of time” mean?', o: ['Forgot what day it was.', 'Didn’t notice how much time had passed.', 'Lost a watch.', 'Arrived late.'], a: 1 },
    { q: 'Which phrase means that time seems to pass very quickly?', o: ['Time flies.', 'Hands-on.', 'Fully present.', 'Mentally recharged.'], a: 0 },
    { q: 'Which activity is hands-on?', o: ['Watching a documentary.', 'Listening to a podcast.', 'Making a clay sculpture.', 'Reading an article.'], a: 2 },
    { q: 'What does “fully present” mean?', o: ['Being physically tired.', 'Paying attention to the current moment.', 'Being late.', 'Thinking only about the future.'], a: 1 },
    { q: 'Complete: After a relaxing walk, I felt mentally ______.', o: ['recorded', 'pushed', 'shared', 'recharged'], a: 3 },
    { q: 'Which sentence uses an active reduced relative clause?', o: ['The picture painted yesterday.', 'The boy playing the guitar is my friend.', 'The song recorded by Leo.', 'The cake made by Mia.'], a: 1 },
    { q: 'The photo ______ by Maya is amazing.', o: ['taking', 'took', 'taken', 'takes'], a: 2 },
    { q: 'Shorten: The girl who is dancing looks happy.', o: ['The girl danced looks happy.', 'The girl dancing looks happy.', 'The girl dance looks happy.', 'The girl who dancing looks happy.'], a: 1 },
    { q: 'What is the correct caption?', o: ['The robot building by Ethan.', 'The robot builded by Ethan.', 'The robot built by Ethan.', 'The robot was building by Ethan.'], a: 2 },
    { q: 'Which phrase means that many ideas came easily?', o: ['Ideas just poured out.', 'Time stood still.', 'Fully locked out.', 'Mentally exhausted.'], a: 0 },
    { q: 'Complete: The students ______ in the studio were fully locked in.', o: ['worked', 'working', 'work', 'were work'], a: 1 },
    { q: 'Which phrase describes an experience that challenges your abilities?', o: ['Fully present.', 'Time flies.', 'Lost track of time.', 'Pushed to your limit.'], a: 3 }
  ],

  /* Listening Data — формат стандарту платформи (для майбутньої самостійної практики) */
  listeningData: [{ id: 'l39-1', audio: 'audio/sophie-interview.mp3', tasks: [
    { t: 'mc', q: 'When did Sophie start painting?', options: ['Friday evening.', 'Saturday morning.', 'Sunday afternoon.'], a: 1 },
    { t: 'gap', q: 'When Sophie started painting, her ___.', a: ['ideas just poured out'] },
    { t: 'tf', q: 'Sophie spent four hours painting without taking a proper break.', a: true },
    { t: 'mc', q: 'How did Sophie feel after finishing the mural?', options: ['Bored and disappointed.', 'Tired but mentally recharged.', 'Angry because it was difficult.'], a: 1 }
  ] }]
};
