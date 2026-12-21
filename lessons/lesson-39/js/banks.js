/* ═══════════════════════════════════════════════════════════════
   LESSON 39 · БАНКИ ЗАВДАНЬ (Smart Task Distribution 2.0)
   tier: 'main'    — затверджені завдання сценарію (використовуються першими)
         'reserve' — резервний банк сценарію (лише коли завдань не вистачає)
         'extra'   — додаткові оригінальні завдання (той самий рівень,
                     ті самі вирази й граматика), коли не вистачає й резерву
   Кожне завдання має відповідь (a) або можливу відповідь (pa).
   ═══════════════════════════════════════════════════════════════ */
window.L39_BANKS = {

  /* ───────── WARM-UP · What’s Going On? ───────── */
  warmup: [
    { id: 'w1', tier: 'main', q: 'What are the teenagers working on?', pa: 'They’re probably creating a magazine.', ua: 'Над чим працюють підлітки?' },
    { id: 'w2', tier: 'main', q: 'Why do they look so busy?', pa: 'They have a lot of work to finish.', ua: 'Чому вони такі зайняті?' },
    { id: 'w3', tier: 'main', q: 'What different jobs can you see?', pa: 'Writing, editing and choosing photos.', ua: 'Які різні види роботи ви бачите?' },
    { id: 'w4', tier: 'main', q: 'Which job would you enjoy most? Why?', pa: 'I’d enjoy taking photos because I’m creative.', ua: 'Яка робота сподобалася б вам найбільше? Чому?' },
    { id: 'w5', tier: 'main', q: 'What might be difficult about working on a magazine?', pa: 'Finishing everything on time might be difficult.', ua: 'Що може бути складним у роботі над журналом?' },
    { id: 'w6', tier: 'reserve', q: 'Have you ever created something together with friends?', pa: 'Yes, we made a short video for a school project.', ua: 'Ви колись створювали щось разом із друзями?' },
    { id: 'w7', tier: 'reserve', q: 'Do you prefer working alone or in a team?', pa: 'I prefer working in a team because we share ideas.', ua: 'Вам більше подобається працювати самостійно чи в команді?' },
    { id: 'w8', tier: 'reserve', q: 'What makes a magazine interesting to read?', pa: 'Real stories, great photos and short articles.', ua: 'Що робить журнал цікавим для читання?' },
    { id: 'w9', tier: 'extra', q: 'What would you put on the cover of a magazine about hobbies?', pa: 'A big photo of someone skateboarding at sunset.', ua: 'Що б ви розмістили на обкладинці журналу про хобі?' },
    { id: 'w10', tier: 'extra', q: 'How do you think the team feels right now?', pa: 'Excited, but a little stressed because of the deadline.', ua: 'Як, на вашу думку, зараз почувається команда?' },
    { id: 'w11', tier: 'extra', q: 'What should they do first to finish on time?', pa: 'They should divide the jobs and make a plan.', ua: 'Що їм варто зробити спочатку, щоб устигнути вчасно?' },
    { id: 'w12', tier: 'extra', q: 'Which hobby would you write an article about?', pa: 'I’d write about street photography.', ua: 'Про яке хобі ви написали б статтю?' },
    { id: 'w13', tier: 'extra', q: 'Do you read magazines or blogs? Which ones?', pa: 'I read a gaming blog and some sports news online.', ua: 'Ви читаєте журнали чи блоги? Які саме?' },
    { id: 'w14', tier: 'extra', q: 'Would you like to work in a real editorial office? Why or why not?', pa: 'Yes, because it looks creative and fun.', ua: 'Чи хотіли б ви працювати в справжній редакції? Чому?' }
  ],

  /* ───────── VOCABULARY · Complete the Articles ───────── */
  vocab: [
    { id: 'a1', tier: 'main', type: 'article', title: 'Just One More Level', img: 'article-gamer',
      text: 'Ethan started playing at 5 p.m. When he finally looked at the clock, it was already 8 p.m. He had completely {1}. When you’re having fun, {2}!',
      bank: ['mentally recharged', 'time flies', 'lost track of time'], ans: ['lost track of time', 'time flies'],
      why: 'Ethan was enjoying the game so much that he didn’t notice how much time had passed.', follow: 'What activity makes time fly for you?' },
    { id: 'a2', tier: 'main', type: 'article', title: 'The Basketball Moment', img: 'article-basketball',
      text: 'During basketball practice, Ethan was {1} and didn’t pay attention to any distractions. Soon, he was {2}, and every movement felt natural.',
      bank: ['fully locked in', 'mentally recharged', 'in the zone'], ans: ['fully locked in', 'in the zone'],
      why: 'He was completely focused, and playing basketball started to feel natural.', follow: 'Is it easy for you to concentrate during sports?' },
    { id: 'a3', tier: 'main', type: 'article', title: 'A Burst of Creativity', img: 'article-mia-drawing',
      text: 'Mia wanted to design something original. She told herself, “It’s time to {1}!” Once she started drawing, {2}.',
      bank: ['ideas just poured out', 'get in your creative bag', 'lost track of time'], ans: ['get in your creative bag', 'ideas just poured out'],
      why: 'Mia started using her creativity, and many ideas came to her easily.', follow: 'When do you usually get your best ideas?' },
    { id: 'a4', tier: 'main', type: 'article', title: 'A Moment Away from Screens', img: 'article-pottery',
      text: 'Maya joined a pottery workshop. It was a {1} activity because she made everything herself. She was {2}, enjoying every moment without thinking about her phone or homework.',
      bank: ['fully present', 'hands-on', 'in the zone'], ans: ['hands-on', 'fully present'],
      why: 'Maya was doing a practical activity herself and paying attention to the current moment.', follow: 'What hands-on activity would you like to try?' },
    { id: 'a5', tier: 'main', type: 'article', title: 'The Difficult Challenge', img: 'article-climbing',
      text: 'Leo tried rock climbing for the first time. His instructor said, “Sometimes you need to be {1} to discover what you can do.” Afterwards, Leo was physically tired but felt {2}.',
      bank: ['mentally recharged', 'pushed to your limit', 'fully locked in'], ans: ['pushed to your limit', 'mentally recharged'],
      why: 'The activity challenged Leo, but afterwards his mind felt refreshed.', follow: 'Do you enjoy activities that challenge you?' },
    /* резерв сценарію */
    { id: 'v6', tier: 'reserve', type: 'qa', q: 'I was enjoying the concert so much that I forgot to check the time. Which phrase describes this?', a: 'Lost track of time.' },
    { id: 'v7', tier: 'reserve', type: 'qa', q: 'Explain the difference between “fully present” and “mentally recharged”.', a: 'Fully present means paying attention to the current moment. Mentally recharged means feeling mentally refreshed.' },
    { id: 'v8', tier: 'reserve', type: 'qa', q: 'Name a hands-on hobby and explain why it is hands-on.', pa: 'Pottery, because you make objects using your hands.' },
    { id: 'v9', tier: 'reserve', type: 'qa', q: 'Complete: “I finally started writing my story, and suddenly…”', a: 'Ideas just poured out.' },
    { id: 'v10', tier: 'reserve', type: 'qa', q: 'Describe a situation in which someone is in the zone.', pa: 'A musician playing a song with complete focus.' },
    /* додаткові оригінальні статті */
    { id: 'x1', tier: 'extra', type: 'article', title: 'Concert Night', img: null,
      text: 'Maya put her phone in her bag at the concert. She wanted to be {1}. The music was so good that she completely {2}.',
      bank: ['fully present', 'pushed to your limit', 'lost track of time'], ans: ['fully present', 'lost track of time'],
      why: 'Maya paid full attention to the moment and didn’t notice how much time had passed.', follow: 'When is it hard for you to put your phone away?' },
    { id: 'x2', tier: 'extra', type: 'article', title: 'The Science Fair', img: null,
      text: 'Ethan’s science project was completely {1}: he built a small bridge with his own hands. He was so focused that he was {2} the whole afternoon.',
      bank: ['hands-on', 'mentally recharged', 'in the zone'], ans: ['hands-on', 'in the zone'],
      why: 'Ethan did practical work himself, and his strong focus made the work feel natural.', follow: 'Do you prefer hands-on projects or written projects?' },
    { id: 'x3', tier: 'extra', type: 'article', title: 'A Rainy Sunday', img: null,
      text: 'Leo felt bored on Sunday, so Mia told him: “Stop scrolling and {1}!” He opened his notebook and wrote three pages. When he looked up, he said: “Wow, {2}!”',
      bank: ['get in your creative bag', 'fully present', 'time flies'], ans: ['get in your creative bag', 'time flies'],
      why: 'Leo started using his creativity, and the time passed very quickly.', follow: 'What do you do when you feel bored?' },
    { id: 'x4', tier: 'extra', type: 'article', title: 'A Walk in the Park', img: null,
      text: 'After a stressful week of tests, Mia went for a long walk in the park. She didn’t check her phone once — she was {1}. When she got home, she felt {2}.',
      bank: ['fully present', 'ideas just poured out', 'mentally recharged'], ans: ['fully present', 'mentally recharged'],
      why: 'Mia paid attention to the moment, and afterwards she felt refreshed.', follow: 'What helps you relax after a stressful week?' },
    { id: 'x5', tier: 'extra', type: 'qa', q: 'Which two phrases mean “completely focused”?', a: 'Fully locked in and in the zone.' },
    { id: 'x6', tier: 'extra', type: 'qa', q: 'Finish the sentence: “The marathon was so hard that it…”', a: '…pushed me to my limit.' }
  ],

  /* ───────── GRAMMAR · The Caption Editor ───────── */
  grammar: [
    { id: 'g1', tier: 'main', type: 'cut', kind: 'active', label: 'Shorten the Caption', img: 'caption-guitar', ins: 'Make the sentence shorter.',
      s: 'The boy [[who is]] playing the guitar is fully locked in.', a: 'The boy playing the guitar is fully locked in.', why: 'The boy is doing the action. We use -ing.' },
    { id: 'g2', tier: 'main', type: 'choose', kind: 'passive', label: 'Choose the Correct Caption', img: 'caption-mountain', ins: 'Choose the correct word.',
      s: 'The photo ______ by Maya shows a beautiful mountain landscape.', o: ['taking', 'taken', 'took'], c: 1, a: 'The photo taken by Maya shows a beautiful mountain landscape.', why: 'Someone took the photo. We use V3.' },
    { id: 'g3', tier: 'main', type: 'fix', kind: 'active', label: 'Find the Mistake', img: 'caption-sculpture', ins: 'Find and correct the mistake.',
      s: 'The girl created the sculpture is enjoying a hands-on activity.', wrong: 'created', fix: 'creating', a: 'The girl creating the sculpture is enjoying a hands-on activity.', why: 'The girl is doing the action, so we need -ing.' },
    { id: 'g4', tier: 'main', type: 'cut', kind: 'passive', label: 'Rewrite the Sentence', img: 'caption-necklace', ins: 'Remove the unnecessary words.',
      s: 'The necklace [[that was]] made by Mia is completely unique.', a: 'The necklace made by Mia is completely unique.', why: 'Someone made the necklace. We keep the past participle made.' },
    { id: 'g5', tier: 'main', type: 'create', kind: 'both', label: 'Create Your Own Caption', img: 'caption-robot',
      ins: 'Look at the photo. Create one sentence using a reduced relative clause and one vocabulary expression.', starters: ['The boy building…', 'The robot created…'],
      pa: ['The boy building the robot is fully locked in.', 'The robot created by the boy is the result of a challenging hands-on project.'], why: 'Accept other grammatically correct and relevant answers.' },
    /* резерв сценарію */
    { id: 'gr1', tier: 'reserve', type: 'cut', kind: 'active', label: 'Rewrite', ins: 'Make the sentence shorter.', s: 'The students [[who were]] working late finished their project.', a: 'The students working late finished their project.', why: 'The students were doing the action → -ing.' },
    { id: 'gr2', tier: 'reserve', type: 'cut', kind: 'passive', label: 'Rewrite', ins: 'Make the sentence shorter.', s: 'The song [[that was]] recorded yesterday sounds amazing.', a: 'The song recorded yesterday sounds amazing.', why: 'Someone recorded the song → V3.' },
    { id: 'gr3', tier: 'reserve', type: 'fix', kind: 'active', label: 'Correct the Mistake', ins: 'Find and correct the mistake.', s: 'The people painted the wall are in the zone.', wrong: 'painted', fix: 'painting', a: 'The people painting the wall are in the zone.', why: 'The people are doing the action → -ing.' },
    { id: 'gr4', tier: 'reserve', type: 'fix', kind: 'passive', label: 'Correct the Mistake', ins: 'Find and correct the mistake.', s: 'The video creating by Leo went viral.', wrong: 'creating', fix: 'created', a: 'The video created by Leo went viral.', why: 'Leo created the video — the video receives the action → V3.' },
    { id: 'gr5', tier: 'reserve', type: 'create', kind: 'passive', label: 'Create a Sentence', ins: 'Create a sentence beginning with: “The photo taken…”', starters: ['The photo taken…'], pa: ['The photo taken during our trip looks incredible.'], why: 'Passive meaning: someone took the photo → V3.' },
    /* додаткові оригінальні завдання */
    { id: 'gx1', tier: 'extra', type: 'choose', kind: 'active', label: 'Choose the Correct Caption', ins: 'Choose the correct word.', s: 'The boy ______ basketball every evening is always in the zone.', o: ['played', 'playing', 'plays'], c: 1, a: 'The boy playing basketball every evening is always in the zone.', why: 'The boy is doing the action → -ing.' },
    { id: 'gx2', tier: 'extra', type: 'choose', kind: 'passive', label: 'Choose the Correct Caption', ins: 'Choose the correct word.', s: 'The cake ______ by Leo was delicious.', o: ['baking', 'baked', 'bakes'], c: 1, a: 'The cake baked by Leo was delicious.', why: 'Leo baked the cake — the cake receives the action → V3.' },
    { id: 'gx3', tier: 'extra', type: 'cut', kind: 'active', label: 'Shorten the Caption', ins: 'Make the sentence shorter.', s: 'The girl [[who is]] sitting by the window is fully present.', a: 'The girl sitting by the window is fully present.', why: 'The girl is doing the action → -ing.' },
    { id: 'gx4', tier: 'extra', type: 'cut', kind: 'passive', label: 'Shorten the Caption', ins: 'Make the sentence shorter.', s: 'The ideas [[that were]] shared in class were brilliant.', a: 'The ideas shared in class were brilliant.', why: 'Someone shared the ideas → V3.' },
    { id: 'gx5', tier: 'extra', type: 'fix', kind: 'passive', label: 'Find the Mistake', ins: 'Find and correct the mistake.', s: 'The book writing by Sophie is full of hands-on projects.', wrong: 'writing', fix: 'written', a: 'The book written by Sophie is full of hands-on projects.', why: 'Sophie wrote the book — the book receives the action → V3.' },
    { id: 'gx6', tier: 'extra', type: 'choose', kind: 'active', label: 'Choose the Correct Caption', ins: 'Choose the correct word.', s: 'The teenagers ______ the mural lost track of time.', o: ['painting', 'painted', 'paint'], c: 0, a: 'The teenagers painting the mural lost track of time.', why: 'The teenagers are doing the action → -ing.' }
  ],

  /* ───────── LISTENING · The Story Behind the Photo ───────── */
  listening: [
    { id: 'l1', tier: 'main', type: 'mc', label: 'Choose', q: 'When did Sophie start painting?', o: ['Friday evening.', 'Saturday morning.', 'Sunday afternoon.'], c: 1, a: 'B. Saturday morning.', line: 1 },
    { id: 'l2', tier: 'main', type: 'gap', label: 'Complete', q: 'When Sophie started painting, her ______.', a: 'ideas just poured out.', line: 1 },
    { id: 'l3', tier: 'main', type: 'tf', label: 'True or False', q: 'Sophie spent four hours painting without taking a proper break.', c: true, a: 'True.', line: 2 },
    { id: 'l4', tier: 'main', type: 'open', label: 'Explain', q: 'Why were the other people in the studio surprised?', a: 'Because Sophie hadn’t taken a proper break for four hours.', line: 3 },
    { id: 'l5', tier: 'main', type: 'mc', label: 'Choose', q: 'How did Sophie feel after finishing the mural?', o: ['Bored and disappointed.', 'Tired but mentally recharged.', 'Angry because it was difficult.'], c: 1, a: 'B. Tired but mentally recharged.', line: 4 },
    { id: 'lr1', tier: 'reserve', type: 'open', label: 'Answer', q: 'Was it easy for Sophie to get ideas at the beginning?', a: 'No.', line: 1 },
    { id: 'lr2', tier: 'reserve', type: 'open', label: 'Answer', q: 'Which phrase means that Sophie was completely focused?', a: 'Fully locked in.', line: 2 },
    { id: 'lr3', tier: 'reserve', type: 'gap', label: 'Complete', q: 'The people ______ in the studio were surprised.', a: 'working.', line: 3 },
    { id: 'lr4', tier: 'reserve', type: 'open', label: 'Think', q: 'What advice can we learn from Sophie?', pa: 'Find an activity you truly enjoy.', line: 6 },
    { id: 'lr5', tier: 'reserve', type: 'open', label: 'Your opinion', q: 'Would you enjoy creating a mural? Why or why not?', pa: 'Personal answer.' },
    { id: 'lx1', tier: 'extra', type: 'mc', label: 'Choose', q: 'How long did Sophie paint without a proper break?', o: ['Two hours.', 'Four hours.', 'All day.'], c: 1, a: 'B. Four hours.', line: 2 },
    { id: 'lx2', tier: 'extra', type: 'tf', label: 'True or False', q: 'Sophie knew exactly what to paint from the very first minute.', c: false, a: 'False — at first, she didn’t know what to create.', line: 1 },
    { id: 'lx3', tier: 'extra', type: 'gap', label: 'Complete', q: 'It was a ______ project that really pushed me to my limit.', a: 'hands-on', line: 4 },
    { id: 'lx4', tier: 'extra', type: 'gap', label: 'Complete', q: 'When you find something you truly enjoy, ______.', a: 'time really flies.', line: 6 }
  ],

  /* ───────── SPEAKING · Five Readers, Five Stories ───────── */
  speaking: [
    { id: 's1', tier: 'main', title: 'When Time Flies', img: 'article-gamer', q: 'What activity usually makes you lose track of time? Why?',
      ua: 'Під час якого заняття ти зазвичай втрачаєш відчуття часу? Чому?', follow: ['How often do you do it?', 'What’s the longest time you’ve spent doing it?'],
      pa: 'I usually lose track of time when I’m playing video games with my friends. I’m fully locked in, and I don’t notice how quickly time flies.', help: ['lost track of time', 'time flies', 'fully locked in'] },
    { id: 's2', tier: 'main', title: 'Find Your Flow', img: 'editorial-office', q: 'What helps you get in the zone?',
      ua: 'Що допомагає тобі увійти в стан потоку?', follow: ['Do you need a quiet place?', 'Does music help you concentrate?'],
      pa: 'I get in the zone when I’m listening to music and working on something interesting. I turn off my notifications so that I can stay focused.', help: ['in the zone', 'fully locked in', 'fully present'] },
    { id: 's3', tier: 'main', title: 'Creative or Digital?', img: 'grammar-picture-painted', q: 'Do you prefer hands-on activities or digital activities? Why?',
      ua: 'Ти надаєш перевагу практичним чи цифровим заняттям? Чому?', follow: ['Which activity would you like to learn?', 'What have you created recently?'],
      pa: 'I prefer hands-on activities because I enjoy making things myself. I would love to try pottery and create something original.', help: ['hands-on', 'get in your creative bag', 'ideas just poured out'] },
    { id: 's4', tier: 'main', title: 'Your Mental Reset', img: 'breakout-photographer', q: 'What activity helps you feel mentally recharged after a difficult day?',
      ua: 'Яке заняття допомагає тобі психологічно відновитися після важкого дня?', follow: ['How do you feel before and after doing it?', 'Do you prefer doing it alone or with friends?'],
      pa: 'Going for a walk helps me feel mentally recharged. I can forget about school for a while and enjoy the moment.', help: ['mentally recharged', 'fully present', 'time flies'] },
    { id: 's5', tier: 'main', title: 'Beyond Your Comfort Zone', img: 'breakout-skateboarder', q: 'Tell us about an activity that pushed you to your limit.',
      ua: 'Розкажи про заняття, яке випробувало межі твоїх можливостей.', follow: ['What was the hardest part?', 'Did you feel proud afterwards?'],
      pa: 'Learning to skateboard pushed me to my limit. It was difficult at first, but I kept practising. I felt really proud when I finally managed to do a new trick.', help: ['pushed to your limit', 'in the zone', 'mentally recharged'] },
    /* резерв сценарію (з короткими прикладами відповідей) */
    { id: 'sr1', tier: 'reserve', title: 'Idea Time', img: 'article-mia-drawing', q: 'When do your ideas just pour out?', ua: 'Коли в тебе ідеї просто ллються потоком?', follow: ['Do you write your ideas down?'], pa: 'My ideas just pour out late in the evening when everything is quiet.', help: ['ideas just poured out', 'get in your creative bag'] },
    { id: 'sr2', tier: 'reserve', title: 'Phones and Focus', img: 'editorial-office', q: 'Is it difficult for teenagers to be fully present nowadays?', ua: 'Чи складно підліткам сьогодні бути повністю присутніми в моменті?', follow: ['What distracts you most?'], pa: 'Yes, because our phones always distract us. It’s hard to be fully present.', help: ['fully present', 'fully locked in'] },
    { id: 'sr3', tier: 'reserve', title: 'Level Up', img: 'breakout-musician', q: 'Which hobby would you like to get better at?', ua: 'У якому хобі ти хотів би / хотіла б стати кращим(-ою)?', follow: ['What will you do to improve?'], pa: 'I’d like to get better at playing the guitar. I want to practise every day.', help: ['pushed to your limit', 'in the zone'] },
    { id: 'sr4', tier: 'reserve', title: 'School Flow', img: 'flow-cover', q: 'Can someone get in the zone while doing schoolwork?', ua: 'Чи можна увійти в стан потоку, виконуючи шкільні завдання?', follow: ['Which subject is the easiest for you to focus on?'], pa: 'Yes, if the task is interesting. I sometimes get in the zone when I’m solving maths problems.', help: ['in the zone', 'lost track of time'] },
    { id: 'sr5', tier: 'reserve', title: 'Dream Job', img: 'breakout-photographer', q: 'Would you rather be a photographer, a musician or an artist? Why?', ua: 'Ким би ти радше був / була: фотографом, музикантом чи художником? Чому?', follow: ['What would your first project be?'], pa: 'I’d rather be a photographer because I love capturing special moments.', help: ['get in your creative bag', 'hands-on'] },
    { id: 'sx1', tier: 'extra', title: 'Made by Me', img: 'grammar-picture-painted', q: 'What is something hands-on you have made with your own hands?', ua: 'Що практичне ти зробив / зробила власними руками?', follow: ['How long did it take?'], pa: 'I made a birdhouse with my dad. It was a hands-on project, and I lost track of time.', help: ['hands-on', 'lost track of time'] },
    { id: 'sx2', tier: 'extra', title: 'Here and Now', img: 'team-celebrates', q: 'Tell us about a moment when you were fully present.', ua: 'Розкажи про момент, коли ти був / була повністю присутнім(-ьою).', follow: ['Where were you?'], pa: 'At my cousin’s birthday I left my phone at home, so I was fully present with my family.', help: ['fully present', 'time flies'] },
    { id: 'sx3', tier: 'extra', title: 'Join the Team', img: 'editorial-office', q: 'Which job at FLOW Magazine would suit you best? Why?', ua: 'Яка робота в FLOW Magazine підійшла б тобі найкраще? Чому?', follow: ['What would your first article be about?'], pa: 'Photo editor, because I’m good at choosing pictures and I get in the zone when I edit photos.', help: ['in the zone', 'get in your creative bag'] }
  ]
};
