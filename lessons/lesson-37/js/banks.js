/* ════════════════════════════════════════════════════════════════════
   LESSON 37 · БАНКИ ЗАВДАНЬ (Smart Task Distribution 2.0)
   Поля: id · f (формат) · k (тип) · tag (вираз/тема) · d (складність 1–3)
         sec (≈ секунд на відповідь) · pin (порядок «головних» завдань з брифу)
         grp (схожі за змістом — не даються одночасно) · br (сюжетна гілка)
   Додавайте завдання в кінець масивів — рушій підхопить їх сам.
   ════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const L = window.L37;
L.banks = {};

/* ─────────────── WARM-UP · Saturday Check ─────────────── */
L.banks.warmup = [
  "What's the first thing you usually do on Saturday morning?",
  'What does your perfect lazy Saturday look like?',
  'What activity makes time go really fast for you?',
  'What do you usually do when you’re bored?',
  'Would you rather spend Saturday alone or with friends? Why?',
  'What’s something new you’d like to try this weekend?',
  'Could you spend a whole Saturday without social media?',
  'What’s the most boring activity in the world for you?',
  'When was the last time you had a really exciting weekend?',
  'Would you rather have a relaxing Saturday or an adventurous one?',
  'What could you do for three hours without getting bored?',
  'Do you prefer making plans or being spontaneous?',
  'What’s one thing you never want to do at the weekend?',
  'What’s your favourite thing to do with your friends?',
  'What’s something you enjoy doing completely alone?',
  /* додаткові (для великих груп і Intensive) */
  'What’s a hobby you’d like to be really good at?',
  'What do you do on Saturday when the weather is bad?',
  'Do you ever get bored on holidays? What do you do then?',
  'What’s the best way to spend a Saturday evening?',
  'Which app do you open first on Saturday — and why?'
].map((q, i) => ({ id: 'w' + (i + 1), f: 'q', q, d: [1, 2, 1, 1, 2, 2, 2, 1, 2, 2, 2, 2, 1, 1, 2, 2, 1, 2, 1, 2][i], sec: 20, pin: i < 15 ? i + 1 : 0, tag: 'w' + (i % 5) }));

/* ─────────────── VOCABULARY · Mixed Vocabulary Challenge ───────────────
   k: 'choose' — Round 1 (розпізнавання), 'complete' — Round 2 (використання), 'fix' — Round 3 (Intensive) */
const C = (id, tag, q, o, a, ex, extra) => Object.assign({ id, f: 'mcq', k: 'choose', tag, q, o, a, ex, d: 1, sec: 20 }, extra || {});
const G = (id, tag, q, a, who, extra) => Object.assign({ id, f: 'gap', k: 'complete', tag, q, a, who, d: 2, sec: 25 }, extra || {});
const F = (id, tag, q, a, extra) => Object.assign({ id, f: 'fix', k: 'fix', tag, q, a, d: 2, sec: 25 }, extra || {});
L.banks.vocab = [
  /* ROUND 1 — головні (бриф: завдання 1–5) */
  C('v1', 'lt', 'You start playing a game at 4 p.m. Suddenly, it’s 7 p.m. You had no idea!', ['Mentally recharged', 'Lost track of time', 'Hands-on'], 1, 'You forgot how much time had passed.', { pin: 1 }),
  C('v2', 'li', 'You’re playing an important match. You’re concentrating on every move and ignoring all distractions.', ['Fully locked in', 'Time flies', 'Mentally recharged'], 0, 'You’re completely focused.', { pin: 2 }),
  C('v3', 'ho', 'You learn how to cook by making a meal yourself.', ['In the zone', 'Fully present', 'Hands-on'], 2, 'You’re learning through practice.', { pin: 3 }),
  C('v4', 'mr', 'After a relaxing walk, your brain feels fresh again.', ['Mentally recharged', 'Pushed to your limit', 'Lost track of time'], 0, 'You’ve recovered some mental energy.', { pin: 4 }),
  C('v5', 'pl', 'Your coach gives you the hardest training session you’ve ever had. You can barely finish it.', ['Get in your creative bag', 'Pushed to your limit', 'Ideas just poured out'], 1, 'The activity challenged you as much as you could handle.', { pin: 5, d: 2 }),
  /* ROUND 2 — головні (бриф: завдання 6–10) */
  G('v6', 'ip', 'I started writing a story, and suddenly the __________.', 'ideas just poured out', 'mia', { pin: 6 }),
  G('v7', 'tf', 'Wow! It’s already evening! __________ when you’re having fun!', 'Time flies', 'leo', { pin: 7, d: 1 }),
  G('v8', 'fp', 'Put your phone away and enjoy this moment. Try to be __________.', 'fully present', 'maya', { pin: 8 }),
  G('v9', 'iz', 'I scored five baskets in a row. Everything felt easy. I was really __________.', 'in the zone', 'ethan', { pin: 9 }),
  G('v10', 'cb', 'Grab some coloured pencils, put on your favourite music and __________!', 'get in your creative bag', 'mia', { pin: 10, d: 3 }),
  /* ДОДАТКОВИЙ БАНК — Round 1 (бриф: 11–15 + варіації) */
  C('v11', 'tf', 'You’re enjoying a party and the evening seems incredibly short.', ['Time flies', 'Hands-on', 'Pushed to your limit'], 0, 'Time passes very quickly when you’re having fun.'),
  C('v12', 'fp', 'You’re listening carefully to a friend without checking your phone.', ['Lost track of time', 'Fully present', 'In the zone'], 1, 'All your attention is here and now.'),
  C('v13', 'ip', 'You start designing a poster and immediately think of twenty different designs.', ['Mentally recharged', 'Fully locked in', 'Ideas just poured out'], 2, 'Lots of ideas came very easily.'),
  C('v14', 'cb', 'Your friend needs inspiration to create a new character. What can you tell them?', ['Get in your creative bag!', 'Lost track of time!', 'Mentally recharged!'], 0, 'You tell them to use their imagination.', { d: 2 }),
  C('v15', 'iz', 'You’re playing brilliantly and everything feels natural.', ['Hands-on', 'In the zone', 'Fully present'], 1, 'You’re focused and doing really well.'),
  C('v21', 'ho', 'You spent the morning building a model robot with your own hands.', ['Hands-on', 'Time flies', 'Fully present'], 0, 'You learned by doing it yourself.'),
  C('v22', 'pl', 'You’re on the climbing wall. The last few metres are so hard that every muscle is shaking.', ['In the zone', 'Mentally recharged', 'Pushed to your limit'], 2, 'It’s as much as you can handle.', { d: 2 }),
  C('v23', 'lt', 'You open a puzzle at 2 p.m. The next time you look outside, it’s dark!', ['Lost track of time', 'Fully present', 'Hands-on'], 0, 'You didn’t notice how much time had passed.'),
  C('v24', 'li', 'It’s the chess final. You don’t hear anyone around you — just the board and your next move.', ['Get in your creative bag', 'Fully locked in', 'Time flies'], 1, 'You’re concentrating really hard.', { d: 2 }),
  C('v25', 'mr', 'After a quiet hour of reading in the park, your head feels clear and full of energy.', ['Pushed to your limit', 'Lost track of time', 'Mentally recharged'], 2, 'Your mind feels fresh again.'),
  C('v26', 'tf', 'Your summer holiday is over. It felt like it lasted three days!', ['Fully locked in', 'Time flies', 'Hands-on'], 1, 'Time felt very fast.'),
  /* ДОДАТКОВИЙ БАНК — Round 2 (бриф: 16–20 + варіації) */
  G('v16', 'mr', 'After a weekend in the mountains, I felt mentally ________.', 'recharged', 'maya', { d: 1 }),
  G('v17', 'lt', 'I was so interested in my book that I lost ________.', 'track of time', 'mia', { d: 1 }),
  G('v18', 'li', 'During the exam, I was fully ________ and ignored the noise.', 'locked in', 'leo', { d: 1 }),
  G('v19', 'ho', 'Building a robot was a great ________ experience.', 'hands-on', 'leo', { d: 1 }),
  G('v20', 'pl', 'The difficult race pushed me to my ________.', 'limit', 'ethan', { d: 1 }),
  G('v27', 'tf', 'We danced all night with our friends. __________ when you’re dancing!', 'Time flies', 'maya'),
  G('v28', 'iz', 'When I play the piano, I forget everything else. I’m completely __________.', 'in the zone', 'mia'),
  G('v29', 'ip', 'I opened my sketchbook, and the ideas just __________ out.', 'poured', 'mia', { d: 1 }),
  G('v30', 'fp', 'No phones at dinner, please. Let’s be __________.', 'fully present', 'maya'),
  G('v31', 'cb', 'Stuck on your project? Put on some music and get in your creative __________!', 'bag', 'ethan', { d: 1 }),
  G('v32', 'ho', 'Our science lesson was really __________ — we did real experiments.', 'hands-on', 'leo'),
  G('v33', 'pl', 'The mountain bike trail was so steep. It really pushed me to my __________.', 'limit', 'ethan', { d: 1 }),
  /* ROUND 3 — Find the Mistake (Optional Round + Intensive) */
  F('v41', 'tf', 'Time fly when you’re having fun.', 'Time flies when you’re having fun.', { pin: 41 }),
  F('v42', 'lt', 'I lost track from time.', 'I lost track of time.', { pin: 42 }),
  F('v43', 'iz', 'I was on the zone.', 'I was in the zone.', { pin: 43 }),
  F('v44', 'mr', 'I felt mentally recharge.', 'I felt mentally recharged.', { pin: 44 }),
  F('v45', 'pl', 'I was pushed to your limit yesterday.', 'I was pushed to my limit yesterday.', { pin: 45 }),
  F('v46', 'ip', 'When I started drawing, the ideas just pour out yesterday.', 'When I started drawing yesterday, the ideas just poured out.'),
  F('v47', 'li', 'He was fully lock in during the game.', 'He was fully locked in during the game.'),
  F('v48', 'ho', 'It was a hand-on lesson.', 'It was a hands-on lesson.'),
  F('v49', 'cb', 'Get in you creative bag!', 'Get in your creative bag!'),
  F('v50', 'fp', 'I want to be full present with my friends.', 'I want to be fully present with my friends.')
];
/* Optional Round (окремо від обов’язкових) — ті самі 5 речень з брифу */
L.banks.mistakes = L.banks.vocab.filter(t => t.f === 'fix' && t.pin);

/* ─────────────── LISTENING · Who Said What? ───────────────
   who — правильний персонаж (варіанти = фото персонажів), open — усна відповідь.
   br: 'mia:painting' — лише для цієї гілки. k — персонажі, яких стосується (для покриття). */
const W = (id, q, who, extra) => Object.assign({ id, f: 'who', q, a: who, k: [who], tag: who, d: 1, sec: 15 }, extra || {});
const O = (id, q, a, who, br, extra) => Object.assign({ id, f: 'open', q, a, k: [who, 'detail'], tag: who, br, d: 2, sec: 20 }, extra || {});
L.banks.listening = [
  W('l1', 'Who forgot about lunch?', 'mia', { pin: 1, grp: 'mia-lunch' }),
  W('l2', 'Who enjoyed a hands-on experience?', 'leo', { pin: 2 }),
  W('l3', 'Who noticed small details around them?', 'maya', { pin: 3, grp: 'maya-notice' }),
  W('l4', 'Who almost gave up after twenty minutes?', 'ethan', { pin: 4, grp: 'ethan-give-up' }),
  W('l5', 'Who felt mentally recharged afterwards?', 'maya', { grp: 'maya-feel' }),
  O('l6', 'What helped Mia become more creative?', 'Her favourite playlist.', 'mia', null, { k: ['mia'], grp: 'mia-playlist', d: 1 }),
  W('l7', 'Who said their activity was harder than it looked?', 'leo', { grp: 'leo-harder' }),
  W('l8', 'Who felt fully present?', 'maya', { grp: 'maya-feel' }),
  W('l9', 'Who was pushed to their limit?', 'ethan', { grp: 'ethan-limit' }),
  O('l10', 'What did Ethan wish someone had recorded?', 'His reaction.', 'ethan', null, { k: ['ethan'], grp: 'ethan-record', d: 1 }),
  W('l11', 'Who put on their favourite playlist?', 'mia', { grp: 'mia-playlist' }),
  W('l12', 'Who mentioned a random cat?', 'maya', { grp: 'maya-cat' }),
  W('l13', 'Who said they were “so in the zone”?', 'mia', { grp: 'mia-zone' }),
  W('l14', 'Who got fully locked in?', 'ethan', { grp: 'ethan-limit' }),
  /* динамічні — лише для обраної гілки */
  O('lm1', 'What did Mia paint?', 'A little city in the sky.', 'mia', 'mia:painting', { pin: 5 }),
  O('lm2', 'What did Mia do during the first ten minutes?', 'She stared at the paper.', 'mia', 'mia:painting', { grp: 'mia-start' }),
  O('lm3', 'How were Mia’s first ten minutes?', 'Terrible.', 'mia', 'mia:painting', { grp: 'mia-start', d: 1 }),
  O('lm4', 'Was Mia’s painting realistic or imaginative? Why?', 'Imaginative — a little city in the sky.', 'mia', 'mia:painting', { d: 3 }),
  O('lm5', 'What was on Mia’s T-shirt?', 'An astronaut eating pizza.', 'mia', 'mia:tshirt', { pin: 5, grp: 'mia-shirt' }),
  O('lm6', 'Did Mia have lots of ideas at the beginning?', 'No, she didn’t.', 'mia', 'mia:tshirt', { d: 1 }),
  O('lm7', 'What was the astronaut eating?', 'Pizza.', 'mia', 'mia:tshirt', { grp: 'mia-shirt', d: 1 }),
  O('lm8', 'What did Mia design?', 'Her own T-shirt.', 'mia', 'mia:tshirt', { d: 1 }),
  O('ll1', 'What did Leo’s first pizza look like?', 'A potato.', 'leo', 'leo:pizza', { pin: 6 }),
  O('ll2', 'What almost happened to Leo’s second pizza?', 'He almost dropped it.', 'leo', 'leo:pizza'),
  O('ll3', 'What wasn’t Leo thinking about for once?', 'Video games.', 'leo', 'leo:pizza'),
  O('ll4', 'What was the best part for Leo?', 'He got to eat his challenge.', 'leo', 'leo:pizza', { d: 1 }),
  O('ll5', 'What did Leo’s guitar sound like at first?', 'An angry cat.', 'leo', 'leo:guitar', { pin: 6 }),
  O('ll6', 'What did Leo practise again and again?', 'The same guitar riff.', 'leo', 'leo:guitar'),
  O('ll7', 'Can Leo play the riff now?', 'Yes — he can finally play it.', 'leo', 'leo:guitar', { d: 1 }),
  O('ll8', 'What did Leo completely lose track of?', 'Time.', 'leo', 'leo:guitar', { d: 1 }),
  O('ly1', 'Name two things Maya photographed.', 'A puddle, an old bicycle or a cat.', 'maya', 'maya:photography', { pin: 7, grp: 'maya-things' }),
  O('ly2', 'What kind of things did Maya photograph?', 'Ordinary things.', 'maya', 'maya:photography', { grp: 'maya-things' }),
  O('ly3', 'Where did Maya go to take her photos?', 'Outside — into the streets.', 'maya', 'maya:photography', { d: 1 }),
  O('ly4', 'What does Maya think the friends should do?', 'Do this more often.', 'maya', 'maya:photography'),
  O('ly5', 'What did the cat steal?', 'Someone’s sandwich.', 'maya', 'maya:movie', { pin: 7 }),
  O('ly6', 'What was Maya’s movie about?', 'Her neighbourhood.', 'maya', 'maya:movie'),
  O('ly7', 'Name two things Maya filmed.', 'People walking, birds flying, a cat.', 'maya', 'maya:movie'),
  O('ly8', 'What might Maya do tomorrow?', 'Make another movie.', 'maya', 'maya:movie', { d: 1 }),
  O('le1', 'Did Ethan finally land the trick?', 'Yes, he did.', 'ethan', 'ethan:skateboarding', { pin: 8, d: 1 }),
  O('le2', 'What was Ethan trying to learn?', 'A new skateboard trick.', 'ethan', 'ethan:skateboarding', { d: 1 }),
  O('le3', 'What did Ethan do after he got fully locked in?', 'He tried again and again.', 'ethan', 'ethan:skateboarding'),
  O('le4', 'How long did Ethan try before he wanted to give up?', 'About twenty minutes.', 'ethan', 'ethan:skateboarding', { grp: 'ethan-give-up' }),
  O('le5', 'How many baskets did Ethan score in a row?', 'Five.', 'ethan', 'ethan:basketball', { pin: 8, d: 1, grp: 'ethan-five' }),
  O('le6', 'Did Ethan succeed immediately?', 'No, he didn’t.', 'ethan', 'ethan:basketball', { d: 1 }),
  O('le7', 'What was Ethan’s challenge?', 'To score five baskets in a row.', 'ethan', 'ethan:basketball', { grp: 'ethan-five' }),
  O('le8', 'What happened after Ethan got locked in?', 'He missed a few more times, then did it.', 'ethan', 'ethan:basketball', { d: 3 })
];

/* ─────────────── SPEAKING · What Gets You in the Zone? ─────────────── */
const SP = (q, use, ex, img) => ({ q, use, ex, img });
L.banks.speaking = [
  SP('When was the last time you completely forgot about time?', ['lt', 'tf'], 'Last Sunday I started a new book after lunch. I completely lost track of time — when I looked up, it was dark! Time flies when the story is good.', '📚'),
  SP('What activity makes you concentrate the most?', ['li', 'iz'], 'Football makes me concentrate the most. In a match I’m fully locked in, and when I’m in the zone, I don’t hear anything else.', '⚽'),
  SP('What helps you relax after a difficult school day?', ['mr', 'fp'], 'I go for a walk with my dog. I leave my phone at home, so I can be fully present. After that, I feel mentally recharged.', '🐕'),
  SP('What’s something creative you enjoy doing?', ['ip', 'cb'], 'I love making short videos. When I get in my creative bag, the ideas just pour out and I can edit for hours.', '🎥'),
  SP('Have you ever done something extremely difficult but enjoyable?', ['pl', 'li'], 'Last summer I climbed a mountain with my dad. I was pushed to my limit, but I got fully locked in and reached the top. It felt amazing!', '⛰️'),
  SP('Do you prefer learning by watching or by doing? Why?', ['ho', 'fp'], 'I prefer learning by doing. Hands-on activities, like science experiments, help me remember things, and I’m fully present the whole time.', '🧪'),
  SP('What hobby could you spend three hours doing?', ['tf', 'iz'], 'I could play the guitar for three hours. When I’m in the zone, time flies and I don’t want to stop.', '🎸'),
  SP('Is it difficult for you to enjoy a moment without checking your phone?', ['fp', 'li'], 'Sometimes it is. But when I play board games with my family, I’m fully present and I don’t even think about my phone.', '📵'),
  SP('What new skill would you like to learn?', ['ho', 'pl'], 'I’d love to learn to cook properly. It’s a hands-on skill, and I think difficult recipes would push me to my limit — in a good way!', '🍳'),
  SP('Do video games help you relax or make you more tired?', ['mr', 'li'], 'It depends. Easy games make me feel mentally recharged, but competitive games make me tired because I’m fully locked in for hours.', '🎮'),
  SP('When do you usually have your best ideas?', ['ip', 'cb'], 'I usually have my best ideas late in the evening with music on. I get in my creative bag and the ideas just pour out.', '🌙'),
  SP('What activity makes you forget about your problems?', ['iz', 'mr'], 'Dancing makes me forget about my problems. When I’m in the zone, nothing else matters, and afterwards I feel mentally recharged.', '💃'),
  SP('Would you prefer an easy challenge or a difficult one?', ['pl', 'li'], 'I’d prefer a difficult one. I like being pushed to my limit, because then I get fully locked in and it feels great when I finish.', '🏋️'),
  SP('Can school lessons ever make you lose track of time?', ['tf', 'lt'], 'Yes! In art lessons I often lose track of time. Time flies when we make something with our hands.', '🏫'),
  SP('What would you do if you had a whole free day tomorrow?', ['fp', 'mr'], 'I’d go to the sea with my friends and leave our phones in the bag. We’d be fully present and come back mentally recharged.', '🌊'),
  /* додаткові */
  SP('What activity makes you feel mentally recharged?', ['mr', 'fp'], 'Swimming makes me feel mentally recharged. In the water I’m fully present — no notifications, just me and the pool.', '🏊'),
  SP('Tell us about a time you learned something hands-on.', ['ho', 'lt'], 'In a robotics club we built a small car. It was very hands-on, and I lost track of time completely.', '🤖'),
  SP('When did you last feel pushed to your limit?', ['pl', 'iz'], 'During our last basketball game. I was pushed to my limit, but in the last quarter I was in the zone and scored twice.', '🏀'),
  SP('Where do you get your creative ideas from?', ['cb', 'ip'], 'From music and walks. I put my headphones on, get in my creative bag, and the ideas just pour out.', '🎧'),
  SP('What makes time fly for you — at school or at home?', ['tf', 'li'], 'At home, time flies when I’m building with LEGO. I get fully locked in and forget to eat!', '🧱')
].map((t, i) => Object.assign({ id: 's' + (i + 1), f: 'speak', d: 2, sec: 40, pin: i < 15 ? i + 1 : 0, tag: t.use[0] }, t));
})();
