/* ════════════════════════════════════════════════════════════════════
   LESSON 37 · FLOW & FUN — THE BORING SATURDAY CHALLENGE
   Зміст уроку (окремо від інтерфейсу): сюжет, чати, 10 виразів, сюжетні
   гілки, голосові повідомлення + переклади, планувальник, Game Zone.
   Банки завдань — у banks.js, Teacher Notes — у notes.js.
   Редагуйте тексти тут — код інтерфейсу міняти не треба.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';

const L = window.L37 = {};

L.meta = {   /* стандарт ADVANCED KIDS CORE: course · unit · number · title · type · storageKey · targetMin */
  course: 'advanced-kids-2', unit: 4, number: 37, type: 'vocab', targetMin: 29,
  n: 37, title: 'The Boring Saturday Challenge', topic: 'Flow & Fun',
  course: 'Advanced Kids 2.0', storageKey: 'lesson37-v1', liveChannel: 'ak-l37',
  coreMin: 29, zoneMin: '10–15'
};

/* ─────────────── ПЕРСОНАЖІ ─────────────── */
L.cast = {
  mia:   { name: 'Mia',   color: '#A78BFA', role: 'Creative · Curious · Emotional', start: 'Scrolling in bed', voice: 'female', pitch: 1.15 },
  leo:   { name: 'Leo',   color: '#65BDF5', role: 'Funny · Competitive · Slightly sarcastic', start: 'Nothing to play', voice: 'male', pitch: 1.0 },
  maya:  { name: 'Maya',  color: '#FFD166', role: 'Energetic · Social · Adventurous', start: 'Checking the fridge', voice: 'female', pitch: 1.0 },
  ethan: { name: 'Ethan', color: '#FF8946', role: 'Active · Confident · Spontaneous', start: 'Sitting outside with no plans', voice: 'male', pitch: 0.9 },
  narrator: { name: 'Narrator', color: '#FFF9F2', narrator: true }
};
L.chars = ['mia', 'leo', 'maya', 'ethan'];

/* ─────────────── РОЗДІЛИ / ЕКРАНИ ─────────────── */
L.chapters = [
  { id: 'setup', n: 0, name: 'Teacher Setup', min: 0 },
  { id: 'c1', n: 1, name: 'Just Another Saturday', min: 1 },
  { id: 'c2', n: 2, name: 'Saturday Survivors', min: 3 },
  { id: 'c3', n: 3, name: 'Challenge Accepted', min: 2 },
  { id: 'c4', n: 4, name: 'Finding the Flow', min: 4 },
  { id: 'c5', n: 5, name: 'Vocabulary Challenge', min: 4 },
  { id: 'c6', n: 6, name: 'Saturday Voice Notes', min: 4 },
  { id: 'c7', n: 7, name: 'What Gets You in the Zone?', min: 4 },
  { id: 'c8', n: 8, name: 'Breakout Mission', min: 6 },
  { id: 'c9', n: 9, name: 'Saturday Saved', min: 1 },
  { id: 'zone', n: 10, name: 'Game Zone', min: 0 }
];
/* clock — сюжетний час (Saturday Clock), img — ключ фону з LESSON_CONFIG.IMAGES */
L.screens = [
  { id: 'setup',       ch: 'setup', t: 'Teacher Setup',            img: 'cover',          clock: null },
  { id: 'c1-cover',    ch: 'c1', t: 'Opening Screen',              img: 'cover',          clock: '11:47' },
  { id: 'c1-intro',    ch: 'c1', t: 'Opening Cinematic',           img: 'mia-bedroom',    clock: '11:47' },
  { id: 'c2-chat',     ch: 'c2', t: 'Group Chat',                  img: 'chat',           clock: '1:15' },
  { id: 'c2-who',      ch: 'c2', t: 'Who Are You Today?',          img: 'ethan-backyard', clock: '1:15' },
  { id: 'c2-warmup',   ch: 'c2', t: 'Saturday Check · Warm-up',    img: 'ethan-backyard', clock: '1:15', stage: 'warmup' },
  { id: 'c3-idea',     ch: 'c3', t: "Ethan's Big Idea",            img: 'challenge',      clock: '1:30' },
  { id: 'c3-pick',     ch: 'c3', t: 'Pick Their Challenge',        img: 'challenge',      clock: '1:30' },
  { id: 'c3-strange',  ch: 'c3', t: 'Something Strange Is Happening', img: 'chat',        clock: '3:00' },
  { id: 'c4-flow',     ch: 'c4', t: 'What Happened? · FLOW',       img: 'flow',           clock: '3:00' },
  { id: 'c4-focus',    ch: 'c4', t: 'When Time Disappears',        img: 'flow',           clock: '3:00' },
  { id: 'c4-create',   ch: 'c4', t: 'Create, Challenge & Recharge', img: 'flow',          clock: '3:00' },
  { id: 'c4-back',     ch: 'c4', t: 'The Friends Are Back',        img: 'flow',           clock: '3:00' },
  { id: 'c5-vocab',    ch: 'c5', t: 'Mixed Vocabulary Challenge',  img: 'flow',           clock: '3:00', stage: 'vocab' },
  { id: 'c6-pre',      ch: 'c6', t: 'Pre-listening',               img: 'listening',      clock: '5:30' },
  { id: 'c6-voice',    ch: 'c6', t: 'Voice Messages',              img: 'listening',      clock: '5:30' },
  { id: 'c6-who',      ch: 'c6', t: 'Who Said What?',              img: 'listening',      clock: '5:30', stage: 'listening' },
  { id: 'c7-profile',  ch: 'c7', t: 'Your Flow Profile',           img: 'speaking',       clock: '6:00' },
  { id: 'c7-cards',    ch: 'c7', t: 'Speaking Cards',              img: 'speaking',       clock: '6:00', stage: 'speaking' },
  { id: 'c8-mission',  ch: 'c8', t: 'A New Mission',               img: 'planner',        clock: '7:00' },
  { id: 'c8-rules',    ch: 'c8', t: 'Mission Rules',               img: 'planner',        clock: '7:00' },
  { id: 'c8-teams',    ch: 'c8', t: 'Team Setup',                  img: 'planner',        clock: '7:00' },
  { id: 'c8-planner',  ch: 'c8', t: 'Saturday Planner',            img: 'planner',        clock: '7:00' },
  { id: 'c8-present',  ch: 'c8', t: 'Presentation Time',           img: 'planner',        clock: '7:00' },
  { id: 'c8-vote',     ch: 'c8', t: 'The Final Vote',              img: 'planner',        clock: '7:00' },
  { id: 'c9-evening',  ch: 'c9', t: 'The Evening',                 img: 'sunset',         clock: '8:00' },
  { id: 'c9-final',    ch: 'c9', t: 'Final Cinematic',             img: 'sunset',         clock: '8:00' },
  { id: 'c9-complete', ch: 'c9', t: 'Mission Complete',            img: 'sunset',         clock: '8:00' },
  { id: 'zone',        ch: 'zone', t: 'Game Zone',                 img: 'game-zone',      clock: null },
  { id: 'review',      ch: 'zone', t: 'Vocabulary Review',         img: 'flow',           clock: null }
];

/* ─────────────── BOREDOM METER ─────────────── */
L.boredom = [
  { id: 'warmup',    label: 'Warm-up completed',             level: 85 },
  { id: 'challenge', label: 'Challenge Accepted completed',  level: 65 },
  { id: 'vocab',     label: 'Vocabulary completed',          level: 45 },
  { id: 'listening', label: 'Listening completed',           level: 25 },
  { id: 'speaking',  label: 'Speaking completed',            level: 10 },
  { id: 'breakout',  label: 'Breakout Mission completed',    level: 0 }
];
L.moods = [ /* рівень нудьги → емоція */
  { min: 90, face: '😩', label: 'Unbearably bored' },
  { min: 70, face: '😑', label: 'Very bored' },
  { min: 50, face: '😐', label: 'Still a bit bored' },
  { min: 30, face: '🙂', label: 'Getting interesting' },
  { min: 1,  face: '😄', label: 'Having fun' },
  { min: 0,  face: '🤩', label: 'Boredom defeated!' }
];

/* ─────────────── 10 ВИРАЗІВ (єдине джерело: картки, Word Bank, Alias, Review, словник) ─────────────── */
L.vocab = [
  { id: 'tf', group: 'focus', w: 'time flies', icon: '⏰', simple: 'Time passes very quickly.', ua: 'Час летить. Час швидко минає.', uaShort: 'Час летить',
    ex: "Time flies when I'm playing football with my friends.", sit: "You start watching a movie. Suddenly, it's already over.",
    ccq: { q: 'Does time feel fast or slow?', a: 'Fast.' }, cmp: 'Time feels very fast.',
    alias: { ua: 'Час летить', simple: 'Time passes quickly.', ex: 'Time flies when we play together.' } },
  { id: 'li', group: 'focus', w: 'fully locked in', icon: '🔒', simple: "Completely focused on what you're doing.", ua: 'Максимально зосереджений, повністю сконцентрований.', uaShort: 'Максимально зосереджений',
    ex: 'I was fully locked in during the final round of the game.', sit: "You're playing an important match and ignoring every distraction.",
    ccq: { q: 'Are you easily distracted?', a: 'No.' }, cmp: "I'm concentrating really hard.",
    alias: { ua: 'Максимально зосереджений', simple: 'Completely focused.', ex: 'I was fully locked in during the match.' } },
  { id: 'fp', group: 'focus', w: 'fully present', icon: '🌿', simple: 'Giving all your attention to what is happening right now.', ua: 'Повністю присутній у моменті, зосереджений на тому, що відбувається зараз.', uaShort: 'Повністю в моменті',
    ex: 'I put my phone away so I could be fully present with my friends.', sit: "You're watching a beautiful sunset without checking your phone.",
    ccq: { q: "Are you thinking about tomorrow's homework?", a: 'No.' }, cmp: 'My attention is here and now.',
    alias: { ua: 'Повністю в моменті', simple: "Focused on what's happening now.", ex: 'I put my phone away to be fully present.' } },
  { id: 'iz', group: 'focus', w: 'in the zone', icon: '🎯', simple: 'Feeling focused and doing something really well.', ua: 'Бути в потоці, бути на хвилі, бути у своїй стихії.', uaShort: 'У потоці',
    ex: 'I was in the zone and scored three goals in ten minutes.', sit: "Everything feels natural, and you're performing really well.",
    ccq: { q: 'Are things going well for you?', a: 'Yes.' }, cmp: "I'm focused and doing really well.",
    alias: { ua: 'У потоці', simple: 'Focused and doing really well.', ex: 'I was in the zone and scored twice.' } },
  { id: 'lt', group: 'focus', w: 'lost track of time', icon: '🕰️', simple: 'Forgot how much time had passed.', ua: 'Втратив відчуття часу.', uaShort: 'Втратив відчуття часу',
    ex: 'I lost track of time while reading my favourite book.', sit: 'You planned to play for 20 minutes, but you played for two hours.',
    ccq: { q: 'Did you know exactly how much time had passed?', a: 'No.' }, cmp: 'I forgot how much time had passed.',
    alias: { ua: 'Втратив відчуття часу', simple: 'Forgot how much time passed.', ex: 'I lost track of time while drawing.' } },
  { id: 'ip', group: 'create', w: 'ideas just poured out', icon: '💡', simple: 'Lots of ideas came to you very easily and quickly.', ua: 'Ідеї просто лилися потоком.', uaShort: 'Ідеї лилися потоком',
    ex: 'I started writing a story, and the ideas just poured out.', sit: 'You start drawing and you suddenly have ten new ideas.',
    ccq: { q: 'Was it difficult to think of new ideas?', a: 'No.' },
    alias: { ua: 'Ідеї лилися потоком', simple: 'Ideas came very easily.', ex: 'I started writing and ideas just poured out.' } },
  { id: 'ho', group: 'create', w: 'hands-on', icon: '👐', simple: 'Involving real practice and doing something yourself.', ua: 'Практичний, із безпосередньою участю.', uaShort: 'Практичний',
    ex: 'We had a hands-on cooking lesson and made our own pizzas.', sit: 'You learn to build a robot by actually building one.',
    ccq: { q: 'Are you only watching someone else do it?', a: 'No.' },
    alias: { ua: 'Практичний', simple: 'Learning through practice.', ex: 'Cooking is a hands-on activity.' } },
  { id: 'cb', group: 'create', w: 'get in your creative bag', label: 'Informal / Slang', icon: '🎨', simple: 'Start using your imagination and creative skills.', ua: 'Дати волю своїй творчості, увімкнути фантазію.', uaShort: 'Дати волю творчості',
    ex: 'Put on some music and get in your creative bag!', sit: 'Your friend needs a cool idea for a poster. You tell them to start being creative.',
    ccq: { q: 'Are you using your imagination?', a: 'Yes.' },
    alias: { ua: 'Дати волю творчості', simple: 'Use your imagination.', ex: 'Get in your creative bag and draw something!' } },
  { id: 'mr', group: 'create', w: 'mentally recharged', icon: '🔋', simple: 'Feeling fresh, relaxed and ready to think again.', ua: 'Ментально відпочилий, відновив сили та енергію.', uaShort: 'Ментально відпочилий',
    ex: 'After a walk in the park, I felt mentally recharged.', sit: 'After a quiet afternoon outside, your brain feels fresh again.',
    ccq: { q: 'Does your mind feel tired or fresh?', a: 'Fresh.' },
    alias: { ua: 'Ментально відпочилий', simple: 'Feeling fresh again.', ex: 'I felt mentally recharged after my walk.' } },
  { id: 'pl', group: 'create', w: 'pushed to your limit', icon: '🏁', simple: 'Challenged as much as you can handle.', ua: 'Доведений до межі своїх можливостей.', uaShort: 'На межі можливостей',
    ex: 'I was pushed to my limit during basketball training.', sit: 'The training is so hard that you can barely finish it.',
    ccq: { q: 'Was the activity very easy?', a: 'No.' },
    alias: { ua: 'На межі можливостей', simple: 'Challenged as much as possible.', ex: 'I was pushed to my limit during training.' },
    tip: [['I', 'pushed to my limit'], ['You', 'pushed to your limit'], ['He', 'pushed to his limit'], ['She', 'pushed to her limit'], ['We', 'pushed to our limits']] }
];
/* форми виразів у текстах (для підсвічування) */
L.forms = {
  tf: ['Time flies', 'time flies', 'time will fly', 'Time will fly', 'time fly'],
  li: ['fully locked in', 'locked in'],
  fp: ['fully present'],
  iz: ['in the zone'],
  lt: ['lost track of time', 'lose track of time'],
  ip: ['the ideas just poured out', 'ideas just poured out', 'the ideas just pour out', 'ideas just pour out'],
  ho: ['hands-on'],
  cb: ['get in your creative bag', 'got in my creative bag', 'get in our creative bag', 'get in my creative bag', 'creative bag'],
  mr: ['mentally recharged'],
  pl: ['pushed to my limit', 'pushed to your limit', 'pushed to his limit', 'pushed to her limit', 'pushed to our limits', 'push us to our limits', 'pushed to their limit', 'pushed to my limits']
};

/* ─────────────── ГЛАВА 1 ─────────────── */
L.c1 = {
  cover: { kicker: 'ADVANCED KIDS', lesson: 'LESSON 37', title: 'THE BORING SATURDAY CHALLENGE', topic: 'Flow & Fun',
    tag: ['Four friends.', 'One Saturday.', 'Absolutely nothing to do.'] },
  title: { day: 'SATURDAY', time: '11:47 AM', lines: ['No school.', 'No plans.', 'Total freedom.'] },
  /* subs — субтитри [від, до, текст] у секундах; підігнані під реальні відео (≈ 10 с). Можна правити. */
  videos: [
    { id: 'v1', key: 'v-mia', who: 'mia', loc: "Mia's Bedroom", time: '11:47 AM', line: 'Just five more minutes…', still: 'mia-bedroom',
      subs: [[4.2, 8.4, 'Just five more minutes…']], after: { label: '85 MINUTES LATER…', from: '11:47 AM', to: '1:12 PM' } },
    { id: 'v2', key: 'v-leo', who: 'leo', loc: "Leo's Gaming Room", time: '1:12 PM', line: 'Forty-seven games… and nothing to play.', still: 'leo-gaming',
      subs: [[3.6, 9.0, 'Forty-seven games… and nothing to play.']] },
    { id: 'v3', key: 'v-maya', who: 'maya', loc: "Maya's Kitchen", time: '1:13 PM', line: 'Yep. Still the same food.', still: 'maya-fridge',
      subs: [[5.8, 9.7, 'Yep. Still the same food.']] },
    { id: 'v4', key: 'v-ethan', who: 'ethan', loc: "Ethan's Backyard", time: '1:15 PM', line: "Wait… I've got an idea!", still: 'ethan-idea',
      subs: [[2.9, 4.6, 'Wait…'], [4.8, 7.6, "I've got an idea!"]] }
  ]
};

/* ─────────────── ГЛАВА 2 ─────────────── */
L.c2 = {
  chatName: 'SATURDAY SURVIVORS', online: '4 members online',
  instruction: 'Choose a character. Read their messages aloud.',
  chat: [
    { who: 'mia', t: "Guys… I've been scrolling for over an hour. I don't even remember what I watched. 💀" },
    { who: 'leo', t: 'I have 47 games and absolutely nothing to play.' },
    { who: 'maya', t: "I've checked the fridge three times. Still nothing interesting." },
    { who: 'ethan', t: 'Guys, this is actually embarrassing. 😂' },
    { who: 'leo', t: "At least I'm not talking to a fridge." },
    { who: 'maya', t: 'Excuse me?!' },
    { who: 'mia', t: 'So… what do we do?' },
    { who: 'ethan', t: 'Before I tell you my idea, I need to know something.' },
    { who: 'ethan', t: 'Are our friends just as boring as we are? 👀' },
    { who: 'narrator', t: 'Four friends. A free Saturday. And somehow, absolutely nothing to do. Does this sound familiar?' }
  ],
  who: {
    q: 'Which character are you on a typical Saturday?',
    opts: [
      { id: 'mia', name: 'MIA', title: 'The Scroller', quote: 'Just five more minutes!', img: 'mia-bedroom', pos: '55% 30%' },
      { id: 'leo', name: 'LEO', title: 'The Bored Gamer', quote: 'Nothing to play.', img: 'leo-close', pos: '30% 30%' },
      { id: 'maya', name: 'MAYA', title: 'The Fridge Explorer', quote: "Maybe there's new food?", img: 'maya-fridge', pos: '50% 35%' },
      { id: 'ethan', name: 'ETHAN', title: 'The Idea Guy', quote: "Let's do something!", img: 'ethan-backyard', pos: '58% 40%' },
      { id: 'none', name: 'NONE OF THEM!', title: 'Something else', quote: "I'm completely different.", icon: '🙅' }
    ],
    support: ["I'm definitely Mia because…", "I'm a mix of Leo and Maya because…", 'I can totally relate to…', "I'm completely different because…"]
  },
  warmup: {
    intro: { who: 'ethan', t: "Let's see what your Saturdays actually look like!" },
    instructions: ['Answer your question.', 'Give one reason or example.'],
    support: ['I usually…', "Whenever I'm bored, I…", 'My perfect Saturday would be…', "I'd rather… because…", 'The last time I…', "I'd love to try…"],
    peer: ['Why?', 'How often?', 'Who do you do it with?', 'Would you recommend it?'],
    end: [{ who: 'ethan', t: "Okay, maybe there's still hope for all of us." }, { who: 'ethan', t: 'Ready for my challenge?' }],
    button: 'REVEAL THE CHALLENGE'
  }
};

/* ─────────────── ГЛАВА 3 ─────────────── */
L.c3 = {
  chat: [
    { who: 'ethan', t: 'What if we actually DO something today?' },
    { who: 'leo', t: 'Like… leave my bed? 😨' },
    { who: 'maya', t: "Let's not get too ambitious." },
    { who: 'ethan', t: 'Everyone has to try something for at least 30 minutes. Something that makes them forget about their phone.' },
    { who: 'mia', t: 'Okay. But our friends have to help us choose!' }
  ],
  rules: ['No mindless scrolling.', 'Try something for at least 30 minutes.', 'Create, explore, move or learn something.', 'Find something that makes you forget about time.', 'Share your experience with everyone.'],
  icq: [
    { q: 'Can you use your phone to make a movie?', a: 'Yes.' },
    { q: 'Can you spend 30 minutes watching random short videos?', a: 'No.' },
    { q: 'How long should you try your activity?', a: 'At least 30 minutes.' }
  ],
  pickInstructions: ['Choose one activity for each friend.', 'Think about what they might enjoy.'],
  pickQuestions: ['Which activity sounds more exciting?', 'Which one is more difficult?', 'Would you try it yourself?'],
  strange: { from: '1:30 PM', to: '3:00 PM', lines: ['90 minutes later…', 'No messages.', 'No complaints.', 'No memes.', 'Not even a single notification.'], big: 'WHERE IS EVERYONE?', button: 'FIND OUT' }
};

/* ─────────────── СЮЖЕТНІ ГІЛКИ (4 незалежні вибори → 16 комбінацій) ───────────────
   Від вибору залежать: фото, репліки 4.4, приклади у словнику, аудіо, транскрипт,
   питання Listening і фінальний підсумок. */
L.branches = {
  mia: { ask: 'I want to make something creative. What should I try?', opts: [
    { id: 'painting', label: 'Paint a picture.', short: 'Painting', icon: '🎨', img: 'act-mia-painting',
      back: "I started painting, and the ideas just poured out. Sometimes you just need to get in your creative bag!",
      story: 'Time flies when I paint — and today the ideas just poured out.',
      summary: 'painted a little city in the sky',
      audio: 'mia-painting',
      transcript: "Okay, so I tried painting. The first ten minutes were terrible. I just stared at the paper. Then I put on my favourite playlist, and suddenly the ideas just poured out. I painted a little city in the sky. I was so in the zone that I completely forgot about lunch!",
      ua: 'Отже, я спробувала малювати. Перші десять хвилин були жахливими. Я просто дивилася на папір. Потім я ввімкнула свій улюблений плейлист — і раптом ідеї просто полилися потоком. Я намалювала маленьке місто в небі. Я була настільки в потоці, що зовсім забула про обід!' },
    { id: 'tshirt', label: 'Design a T-shirt.', short: 'T-shirt design', icon: '👕', img: 'act-mia-tshirt',
      back: "I started designing my T-shirt, and the ideas just poured out. I really got in my creative bag today!",
      story: 'I designed my own T-shirt — the ideas just poured out.',
      summary: 'designed a T-shirt with an astronaut eating pizza',
      audio: 'mia-tshirt',
      transcript: "Okay, so I tried designing my own T-shirt. At first, I had absolutely no ideas. Then I put on my favourite playlist, and the ideas just poured out. I created a design with a little astronaut eating pizza. I was so in the zone that I completely forgot about lunch!",
      ua: 'Отже, я спробувала створити дизайн власної футболки. Спочатку в мене не було жодної ідеї. Потім я ввімкнула свій улюблений плейлист — і ідеї просто полилися потоком. Я створила дизайн із маленьким астронавтом, який їсть піцу. Я була настільки в потоці, що зовсім забула про обід!' }
  ] },
  leo: { ask: 'I want to learn something new. Any ideas?', opts: [
    { id: 'pizza', label: 'Make homemade pizza.', short: 'Homemade pizza', icon: '🍕', img: 'act-leo-pizza',
      back: 'Making pizza was a great hands-on experience. I completely lost track of time!',
      story: 'Making pizza was a great hands-on experience.',
      summary: 'made homemade pizza (and ate his challenge)',
      audio: 'leo-pizza',
      transcript: "Guys, making pizza is much harder than it looks! My first pizza looked like a potato, and I almost dropped the second one. But I actually loved the hands-on experience. For once, I wasn't thinking about video games at all. And the best part? I got to eat my challenge!",
      ua: 'Друзі, приготувати піцу набагато складніше, ніж здається! Моя перша піца була схожа на картоплину, а другу я ледь не впустив. Але мені справді сподобався цей практичний досвід. Хоч раз я взагалі не думав про відеоігри. А найкраще? Я зміг з’їсти свій челендж!' },
    { id: 'guitar', label: 'Learn a guitar riff.', short: 'Guitar riff', icon: '🎸', img: 'act-leo-guitar',
      back: 'Learning the guitar was a great hands-on experience. I completely lost track of time!',
      story: 'Learning the guitar was a great hands-on experience.',
      summary: 'learned a guitar riff (no more angry cat)',
      audio: 'leo-guitar',
      transcript: "Guys, playing the guitar is much harder than it looks! At first, it sounded like a very angry cat. But I actually loved the hands-on experience. I practised the same riff again and again. I completely lost track of time. And guess what? I can finally play it!",
      ua: 'Друзі, грати на гітарі набагато складніше, ніж здається! Спочатку це звучало як дуже сердитий кіт. Але мені справді сподобався цей практичний досвід. Я знову і знову відпрацьовував той самий риф. Я повністю втратив відчуття часу. І знаєте що? Тепер я нарешті можу його зіграти!' }
  ] },
  maya: { ask: 'I want to go outside and create something cool.', opts: [
    { id: 'photography', label: 'Take creative photos.', short: 'Creative photos', icon: '📸', img: 'act-maya-photography',
      back: 'I was fully present while exploring the streets. Now I feel mentally recharged.',
      story: 'I was fully present while taking photos of ordinary things.',
      summary: 'took creative photos of ordinary things',
      audio: 'maya-photography',
      transcript: "I went outside and tried to take interesting photos of ordinary things. A puddle, an old bicycle, even a random cat. I noticed so many things I'd never noticed before. I felt fully present for the first time in ages. Now I feel mentally recharged. We should do this more often!",
      ua: 'Я вийшла на вулицю й спробувала зробити цікаві фото звичайних речей. Калюжа, старий велосипед, навіть випадковий кіт. Я помітила стільки всього, чого ніколи раніше не помічала. Уперше за довгий час я відчула себе повністю присутньою в моменті. Тепер я почуваюся ментально відпочилою. Нам варто робити це частіше!' },
    { id: 'movie', label: 'Make a short movie.', short: 'Short movie', icon: '🎬', img: 'act-maya-movie',
      back: 'I was fully present while filming my movie. Now I feel mentally recharged.',
      story: 'I was fully present while filming my neighbourhood.',
      summary: 'made a short movie about her neighbourhood',
      audio: 'maya-movie',
      transcript: "I decided to make a short movie about my neighbourhood. I filmed people walking, birds flying and even a random cat stealing someone's sandwich. I noticed so many little details. I felt fully present while filming, and now I feel mentally recharged. I might actually make another movie tomorrow!",
      ua: 'Я вирішила зняти короткий фільм про свій район. Я знімала людей, які гуляли, птахів, що літали, і навіть випадкового кота, який вкрав у когось сендвіч. Я помітила стільки дрібних деталей. Під час зйомки я була повністю присутньою в моменті, а тепер почуваюся ментально відпочилою. Можливо, завтра я зніму ще один фільм!' }
  ] },
  ethan: { ask: 'Give me something difficult. I want a real challenge!', opts: [
    { id: 'skateboarding', label: 'Learn a skateboard trick.', short: 'Skateboard trick', icon: '🛹', img: 'act-ethan-skateboarding',
      back: 'I was pushed to my limit. Then I got fully locked in and finally landed the trick. I was in the zone!',
      story: 'I was pushed to my limit — and then I landed the trick.',
      summary: 'finally landed a new skateboard trick',
      audio: 'ethan-skateboarding',
      transcript: "I tried to learn a new skateboard trick. Honestly, I wanted to give up after twenty minutes. I was pushed to my limit. But then I got fully locked in. I tried again and again, and finally, I landed it! I wish someone had recorded my reaction!",
      ua: 'Я спробував вивчити новий трюк на скейтборді. Чесно кажучи, через двадцять хвилин я хотів здатися. Я був на межі своїх можливостей. Але потім я повністю зосередився. Я пробував знову і знову — і нарешті в мене вийшло! Шкода, що ніхто не зняв мою реакцію!' },
    { id: 'basketball', label: 'Try a basketball challenge.', short: 'Basketball challenge', icon: '🏀', img: 'act-ethan-basketball',
      back: 'I was pushed to my limit. Then I got fully locked in and scored five baskets in a row. I was in the zone!',
      story: 'I was pushed to my limit — and then I scored five in a row.',
      summary: 'scored five baskets in a row',
      audio: 'ethan-basketball',
      transcript: "My challenge was to score five baskets in a row. Honestly, I wanted to give up after twenty minutes. I was pushed to my limit. But then I got fully locked in. I missed a few more times, and finally, I did it! Five in a row! I wish someone had recorded my reaction!",
      ua: 'Моїм челенджем було закинути п’ять м’ячів поспіль. Чесно кажучи, через двадцять хвилин я хотів здатися. Я був на межі своїх можливостей. Але потім я повністю зосередився. Я ще кілька разів промахнувся — і нарешті в мене вийшло! П’ять поспіль! Шкода, що ніхто не зняв мою реакцію!' }
  ] }
};
L.branchOf = (who, id) => (L.branches[who].opts.find(o => o.id === id) || null);

/* ─────────────── ГЛАВА 4 ─────────────── */
L.c4 = {
  instructions: ['Look at the pictures.', 'What do all four friends have in common?'],
  examples: ["They're concentrating.", "They're enjoying themselves.", "They're doing something interesting.", "They aren't checking their phones.", "They've forgotten about time."],
  ethan: "I think we've discovered something called…",
  definition: "Flow is a state when you're completely focused on an activity and everything else seems to disappear.",
  definitionUa: 'Flow — це стан, коли ти настільки зосереджений на певному занятті, що все інше ніби зникає.',
  explain: ["You're doing something.", "You're enjoying it.", "You're completely focused.", 'Suddenly, two hours have passed!'],
  ccq: [
    { q: 'Can you experience flow while playing football?', a: 'Yes.' },
    { q: 'Can you experience flow while drawing?', a: 'Yes.' },
    { q: 'Do you have to be a professional to experience flow?', a: 'No.' },
    { q: 'Are you constantly thinking about other things?', a: 'No.' }
  ],
  final: [{ who: 'leo', t: 'Wow. Is it really that late already?' }, { who: 'mia', t: 'Time flies when you’re having fun!' }]
};

/* ─────────────── ГЛАВА 5 ─────────────── */
L.c5 = {
  r1: ['Read the situation.', 'Choose the best expression.'],
  r2: ['Complete each message with an expression from today’s lesson.'],
  r3: ['Find the mistake. Say the correct sentence.'],
  end: 'You have 4 new voice messages.'
};

/* ─────────────── ГЛАВА 6 ─────────────── */
L.c6 = {
  maya: "Okay, everyone! Time for a Saturday update. Send a voice message and tell us what happened!",
  predict: ['Who do you think had the most fun?', 'Who probably had the most difficult challenge?'],
  instructions: ['Listen to the four friends.', 'Find out what they did, what happened and how they felt.'],
  icq: [{ q: 'Do you need to understand every single word?', a: 'No.' }, { q: 'Should you listen for activities and feelings?', a: 'Yes.' }],
  post: ['Whose activity would you like to try?', 'Do you think Ethan enjoyed being pushed to his limit?', 'Which friend had the funniest experience?'],
  end: [{ who: 'leo', t: 'Wait a second… We’ve been talking about ourselves this whole time.' }, { who: 'mia', t: 'What about YOU?' }]
};

/* ─────────────── ГЛАВА 7 ─────────────── */
L.c7 = {
  call: [
    { who: 'ethan', t: 'Everyone has something that makes them forget about time.' },
    { who: 'maya', t: 'Maybe it’s sport, music, drawing or gaming.' },
    { who: 'mia', t: 'Let’s find out what gets you in the zone!' }
  ],
  instructions: ['Answer your question.', 'Give a real example.', 'Use at least one new expression.'],
  start: ['I usually…', 'I remember one time when…', 'The last time this happened was…', 'For me, the best activity is…', 'Whenever I feel tired, I…', 'I’m really into…'],
  more: ['The main reason is…', 'For example…', 'What I really enjoy is…', 'After that, I usually feel…', 'It’s especially fun when…'],
  peer: ['How often do you do it?', 'Who do you usually do it with?', 'Would you recommend it?', 'How do you feel afterwards?', 'Is it difficult to start?', 'Can I try it too?'],
  examples: {
    gaming: 'I sometimes lose track of time when I play games with my friends. I get fully locked in, especially during competitive matches. Sometimes I think I’ve played for twenty minutes, but it’s actually been two hours.',
    drawing: 'I really enjoy drawing when I’m listening to music. Sometimes the ideas just pour out, and I don’t even notice what’s happening around me. I feel mentally recharged afterwards.',
    football: 'I usually get in the zone when I play football. During difficult matches, I’m pushed to my limit, but I really enjoy the challenge. Time flies when I’m playing with my team.',
    relaxation: 'Walking outside helps me feel mentally recharged. I sometimes leave my phone in my pocket and try to be fully present. I enjoy listening to music and looking around.'
  },
  end: [
    { who: 'mia', t: 'We’ve got so many great ideas now!' },
    { who: 'leo', t: 'There’s just one problem.' },
    { who: 'maya', t: 'What’s that?' },
    { who: 'leo', t: 'What are we doing NEXT Saturday?' },
    { who: 'ethan', t: 'I think our friends can help us with that.' }
  ]
};

/* ─────────────── ГЛАВА 8 · BREAKOUT ─────────────── */
L.c8 = {
  chat: [
    { who: 'mia', t: 'Today was actually amazing!' },
    { who: 'leo', t: 'I agree. We should definitely do it again.' },
    { who: 'maya', t: 'But next time, let’s spend the day together!' },
    { who: 'ethan', t: 'Your mission is to plan our next Saturday.' }
  ],
  mission: { title: 'YOUR MISSION', text: 'Plan an amazing Saturday for the whole group.', coins: 'YOU HAVE 100 COINS.', spend: 'Spend them wisely!' },
  rules: ['Choose one activity for the morning.', 'Choose one activity for the afternoon.', 'Choose one activity for the evening.', 'Spend no more than 100 coins.', 'Use at least two new expressions.', 'Present your plan to the class.'],
  goals: [['Morning', 'Get moving.'], ['Afternoon', 'Get creative.'], ['Evening', 'Recharge.']],
  icq: [
    { q: 'How many activities do you need?', a: 'Three.' },
    { q: 'Can you spend 120 coins?', a: 'No.' },
    { q: 'Do you have to spend all 100 coins?', a: 'No.' },
    { q: 'Do you need to write a long text?', a: 'No.' },
    { q: 'How many new expressions should your team use?', a: 'At least two.' },
    { q: 'Should everyone speak during the presentation?', a: 'Yes.' }
  ],
  teamNames: ['The Weekend Warriors', 'The Saturday Legends', 'The Flow Crew', 'The Time Flyers', 'The Zone Squad', 'The Creative Bags'],
  budget: 100,
  slots: [
    { id: 'morning', name: 'MORNING', goal: 'Get moving', icon: '☀️', acts: [
      { id: 'cycling', t: 'Go cycling', c: 20, icon: '🚴' }, { id: 'football', t: 'Play football', c: 10, icon: '⚽' },
      { id: 'skateboarding', t: 'Go skateboarding', c: 25, icon: '🛹' }, { id: 'swimming', t: 'Go swimming', c: 35, icon: '🏊' },
      { id: 'climbing', t: 'Try indoor climbing', c: 50, icon: '🧗' }, { id: 'park', t: 'Explore a park', c: 0, icon: '🌳' } ] },
    { id: 'afternoon', name: 'AFTERNOON', goal: 'Get creative', icon: '🎨', acts: [
      { id: 'pizza', t: 'Make homemade pizza', c: 30, icon: '🍕' }, { id: 'paint', t: 'Paint together', c: 20, icon: '🖌️' },
      { id: 'movie', t: 'Make a short movie', c: 10, icon: '🎬' }, { id: 'song', t: 'Create a song', c: 15, icon: '🎵' },
      { id: 'tshirts', t: 'Design T-shirts', c: 40, icon: '👕' }, { id: 'photo', t: 'Have a photo challenge', c: 0, icon: '📸' } ] },
    { id: 'evening', name: 'EVENING', goal: 'Recharge', icon: '🌙', acts: [
      { id: 'movienight', t: 'Have a movie night', c: 20, icon: '🍿' }, { id: 'games', t: 'Play video games together', c: 15, icon: '🎮' },
      { id: 'boardgames', t: 'Have a board game night', c: 10, icon: '🎲' }, { id: 'dinner', t: 'Go out for dinner', c: 40, icon: '🍝' },
      { id: 'sunset', t: 'Watch the sunset', c: 0, icon: '🌇' }, { id: 'campfire', t: 'Have a campfire evening', c: 30, icon: '🔥' } ] }
  ],
  help: {
    'MAKING SUGGESTIONS': ['Let’s go…', 'How about…?', 'Why don’t we…?', 'We could…', 'What about trying…?'],
    'AGREEING': ['That’s a great idea!', 'I’m in!', 'Sounds good to me.', 'Let’s do it!'],
    'DISAGREEING': ['I’m not sure about that.', 'I’d rather…', 'That sounds a bit expensive.', 'Maybe we could choose something else.', 'I don’t think we have enough money.'],
    'TALKING ABOUT MONEY': ['How much does it cost?', 'How much money do we have left?', 'That’s too expensive.', 'We can afford it.', 'Let’s save some money.', 'We’re over budget.'],
    'USING NEW VOCABULARY': ['This activity will help us feel mentally recharged.', 'We might lose track of time.', 'It’s a great hands-on activity.', 'We can get in our creative bag.', 'It might push us to our limits.', 'Time will fly because…', 'We’ll probably get in the zone.']
  },
  example: [
    ['A', 'Let’s go climbing in the morning!'], ['B', 'It costs 50 coins. That’s half of our budget!'],
    ['A', 'True. But it could push us to our limits.'], ['C', 'How about cycling instead? It’s only 20 coins.'],
    ['B', 'Good idea! Then we can make pizza in the afternoon.'], ['A', 'That’s a great hands-on activity.'],
    ['C', 'And we could go out for dinner in the evening.'], ['B', 'That’s 90 coins altogether. Perfect!']
  ],
  present: {
    instructions: ['Show your Saturday plan.', 'Explain your choices.', 'Everyone should speak.', 'Use at least two new expressions.'],
    template: ['In the morning, we’re going to…', 'We chose this because…', 'In the afternoon, we’re going to…', 'This will help us…', 'In the evening, we’ll…', 'Our total is… coins.', 'We think our Saturday is amazing because…'],
    example: ['In the morning, we’re going indoor climbing because we want to be pushed to our limits.', 'In the afternoon, we’re making pizza together. It’s a fun hands-on activity, and everyone can help.', 'In the evening, we’re having a movie night because we want to feel mentally recharged.', 'Our total is 100 coins. We think time will fly!']
  },
  vote: { q: 'Which Saturday would you like to join?', awards: ['The Most Exciting Saturday', 'The Most Creative Saturday', 'The Most Relaxing Saturday', 'The Smartest Budget'],
    ethan: 'Okay, it’s official. We know what we’re doing next Saturday!', booked: 'NEXT SATURDAY — BOOKED!' }
};

/* ─────────────── ГЛАВА 9 ─────────────── */
L.c9 = {
  evening: ['Earlier that morning, four friends had absolutely nothing to do.', 'Now they don’t want the day to end.'],
  video: { key: 'v-final', loc: 'Outdoor terrace · sunset', time: '8:00 PM',
    subs: [[0.6, 3.8, 'MIA: Wait… it’s already eight?!'], [3.9, 5.6, 'LEO: Time flies!']] },
  title: ['BOREDOM DEFEATED!', 'SATURDAY SAVED!'],
  line: 'What started as the most boring Saturday became a day worth remembering.',
  achievements: [
    { id: 'words', t: '10 new expressions discovered.' }, { id: 'challenges', t: '4 challenges explored.' },
    { id: 'voices', t: '4 voice messages completed.' }, { id: 'speaking', t: 'Your flow activities discussed.' },
    { id: 'plan', t: 'An amazing Saturday planned.' }, { id: 'boredom', t: 'Boredom defeated.' }
  ],
  reflection: 'What’s one activity that gets you in the zone?',
  reflectionNote: 'Answer with one word or a short phrase in the Zoom chat.',
  message: 'Find something you love doing so much that you forget to check the time.',
  big: 'TIME FLIES WHEN YOU’RE HAVING FUN.'
};

/* ─────────────── GAME ZONE ─────────────── */
L.games = {
  aliasUrl: 'https://odissey1505.github.io/alias-game/',
  list: [
    { id: 'kahoot', t: 'KAHOOT', sub: 'Flow & Fun Quiz', min: '5–7 minutes', icon: '🏆' },
    { id: 'alias', t: 'ALIAS', sub: 'Explain the expression', min: '5–7 minutes', icon: '🗣️' },
    { id: 'wyr', t: 'WOULD YOU RATHER?', sub: 'Saturday Edition', min: '3–5 minutes', icon: '⚖️' },
    { id: 'guess', t: 'GUESS THE EXPRESSION', sub: 'Emoji puzzles', min: '3–5 minutes', icon: '🧩' }
  ],
  kahoot: [
    { q: 'What does “time flies” mean?', o: ['Time stops.', 'Time passes quickly.', 'Time passes slowly.', 'You’re late.'], a: 1 },
    { q: 'You’re completely focused on a difficult game. You’re…', o: ['Fully locked in.', 'Mentally recharged.', 'Hands-on.', 'Bored.'], a: 0 },
    { q: 'What does “fully present” mean?', o: ['Thinking about tomorrow.', 'Arriving early.', 'Giving your attention to the current moment.', 'Giving someone a gift.'], a: 2 },
    { q: 'You scored five goals and everything felt easy. You were…', o: ['Out of time.', 'In the zone.', 'Mentally tired.', 'Out of ideas.'], a: 1 },
    { q: 'I played Minecraft for four hours without noticing. I…', o: ['Lost my phone.', 'Lost my energy.', 'Lost my memory.', 'Lost track of time.'], a: 3 },
    { q: '“Ideas just poured out” means…', o: ['Ideas came easily.', 'I forgot my ideas.', 'Someone stole my ideas.', 'I had no ideas.'], a: 0 },
    { q: 'Which activity is hands-on?', o: ['Reading about cooking.', 'Watching a cooking video.', 'Making your own pizza.', 'Listening to a cooking podcast.'], a: 2 },
    { q: 'What does “get in your creative bag” mean?', o: ['Buy a new bag.', 'Use your imagination.', 'Pack your school things.', 'Stop being creative.'], a: 1 },
    { q: 'After a relaxing weekend, I feel…', o: ['Fully bored.', 'Completely lost.', 'Pushed away.', 'Mentally recharged.'], a: 3 },
    { q: 'The training was extremely difficult. I was…', o: ['Pushed to my limit.', 'In my creative bag.', 'Lost in time.', 'Fully relaxed.'], a: 0 },
    { q: 'Choose the correct sentence.', o: ['I was on the zone.', 'I was at the zone.', 'I was in the zone.', 'I was to the zone.'], a: 2 },
    { q: 'Which sentence describes flow best?', o: ['I checked my phone every minute.', 'I was so focused that I forgot about everything else.', 'I was waiting for the activity to finish.', 'I couldn’t concentrate at all.'], a: 1 }
  ],
  wyr: [
    { a: 'Spend a whole Saturday without your phone.', ai: '📵', b: 'Spend a whole Saturday without talking.', bi: '🤐' },
    { a: 'Learn to skateboard.', ai: '🛹', b: 'Learn to play the guitar.', bi: '🎸' },
    { a: 'Make your own pizza.', ai: '🍕', b: 'Create your own video game.', bi: '🕹️' },
    { a: 'Have unlimited money for one Saturday.', ai: '💰', b: 'Have three Saturdays every week.', bi: '📅' },
    { a: 'Spend Saturday in a huge amusement park.', ai: '🎢', b: 'Spend Saturday in an unlimited gaming room.', bi: '🎮' },
    { a: 'Be extremely talented at one hobby.', ai: '🥇', b: 'Be good at ten different hobbies.', bi: '🔟' },
    { a: 'Explore a new city with your friends.', ai: '🗺️', b: 'Stay home and have the perfect movie night.', bi: '🍿' },
    { a: 'Be able to concentrate perfectly whenever you want.', ai: '🎯', b: 'Never run out of creative ideas.', bi: '💡' },
    { a: 'Make boring activities feel shorter.', ai: '⏩', b: 'Make enjoyable activities feel longer.', bi: '⏳' },
    { a: 'Make a movie with your friends.', ai: '🎬', b: 'Record a song with your friends.', bi: '🎤' }
  ],
  wyrSupport: ['I’d rather… because…', 'I’d definitely choose…', 'The main reason is…', 'I think I’d enjoy it more because…'],
  guess: [
    { e: '⏰🪽💨', v: 'tf', a: 'Time flies.', h: 'Time passes very quickly.' },
    { e: '🔒🧠🎯', v: 'li', a: 'Fully locked in.', h: 'You’re concentrating very hard.' },
    { e: '🌿👀📵', v: 'fp', a: 'Fully present.', h: 'Your attention is here and now.' },
    { e: '⚽🔥🏆', v: 'iz', a: 'In the zone.', h: 'You’re focused and doing really well.' },
    { e: '🎮🕒➡️🕘😱', v: 'lt', a: 'Lost track of time.', h: 'You didn’t notice how much time passed.' },
    { e: '🧠💡💡💡🌊', v: 'ip', a: 'Ideas just poured out.', h: 'You had lots of ideas very easily.' },
    { e: '👐🛠️📚', v: 'ho', a: 'Hands-on.', h: 'You’re learning by doing something yourself.' },
    { e: '🎨💡👜', v: 'cb', a: 'Get in your creative bag.', h: 'Start using your imagination.' },
    { e: '🧠🔋💯', v: 'mr', a: 'Mentally recharged.', h: 'Your mind feels fresh again.' },
    { e: '🏃💪🥵🏁', v: 'pl', a: 'Pushed to your limit.', h: 'You’re doing something extremely challenging.' }
  ]
};

/* колесо: типи */
L.wheelModes = [
  { id: 'student', t: 'Random Student' }, { id: 'team', t: 'Random Team' }, { id: 'vocab', t: 'Random Expression' },
  { id: 'speaking', t: 'Random Speaking Question' }, { id: 'activity', t: 'Random Activity' }
];
})();
