/* ═══════════════════════════════════════════════════════════════
   LESSON 38 · THE PHOTO CHALLENGE — СЮЖЕТ І ЗМІСТ (без інтерфейсу)
   Розмітка в реченнях:
     [[a:…]] — активна скорочена конструкція (синя)
     [[p:…]] — пасивна скорочена конструкція (помаранчева)
     {{…}}   — вираз з уроку 37 (зелений)
   ═══════════════════════════════════════════════════════════════ */
window.L38 = {
  meta: { course: 'advanced-kids-2', unit: 4, number: 38, title: 'The Photo Challenge', subtitle: 'One Picture, Many Stories',
    type: 'grammar', storageKey: 'lesson38-v1', targetMin: 28,
    tagline: 'Every photo tells a story. But what if we get the story completely wrong?',
    taglineUa: 'Кожне фото розповідає історію. А що, як ми зрозуміємо її зовсім неправильно?' },

  cast: {
    mia:  { name: 'Mia',  img: 'cast-mia', color: '#AD8BFF' },
    leo:  { name: 'Leo',  img: 'cast-leo', color: '#4DA3FF' },
    host: { name: 'Competition Host', short: 'HOST', color: '#FFD54A' },
    emma: { name: 'Emma Brooks', role: 'Photographer | The Photo Challenge', color: '#45D6A0' }
  },

  /* ── SCREEN 1 ── */
  chat1: [
    { who: 'leo', t: 'Mia? Are you alive? 😂', ua: 'Міє? Ти жива? 😂' },
    { who: 'mia', t: 'Yeah! Why?', ua: 'Так! А що?' },
    { who: 'leo', t: 'You haven’t answered my messages for three hours!', ua: 'Ти не відповідаєш на мої повідомлення вже три години!' },
    { who: 'mia', t: 'THREE HOURS?! 😳', ua: 'ТРИ ГОДИНИ?! 😳' },
    { who: 'mia', t: 'I started painting like twenty minutes ago!', ua: 'Я почала малювати хвилин двадцять тому!' },
    { who: 'leo', t: 'Looks like someone was in the zone again.', ua: 'Схоже, хтось знову був «у потоці».' },
    { who: 'mia', t: 'Okay, okay. What happened?', ua: 'Гаразд, гаразд. Що сталося?' },
    { who: 'leo', t: 'I found something you’re going to LOVE.', ua: 'Я знайшов дещо, що тобі ДУЖЕ сподобається.' },
    { who: 'mia', t: 'Please tell me it’s not another gaming challenge.', ua: 'Тільки не кажи, що це ще один ігровий челендж.' },
    { who: 'leo', t: 'Even better. Look at this!', ua: 'Ще краще. Подивись!' },
    { who: 'leo', link: true }
  ],
  site: { title: 'WELCOME TO THE PHOTO CHALLENGE!', lines: ['Strange photos.', 'Crazy stories.', 'Endless possibilities.'],
    q: 'Can you figure out what’s really happening?',
    ua: 'Ласкаво просимо до Photo Challenge! Дивні фото. Божевільні історії. Безліч можливостей. Чи зможете ви зрозуміти, що насправді відбувається?' },
  chat1b: [
    { who: 'mia', t: 'Okay… I’m interested.', ua: 'Гаразд… Мені цікаво.' },
    { who: 'leo', t: 'But we’ll need some help.', ua: 'Але нам знадобиться допомога.' },
    { who: 'mia', t: 'Guys, are you in?', ua: 'Друзі, ви з нами?' }
  ],
  choice: [
    { k: 'A', t: 'Absolutely!', ua: 'Звісно!', reply: 'That’s what I like to hear!', replyUa: 'Оце я люблю чути!' },
    { k: 'B', t: 'Let’s see the photos first.', ua: 'Спершу покажіть фото.', reply: 'Fair enough. Prepare to be confused.', replyUa: 'Справедливо. Готуйтеся заплутатися.' },
    { k: 'C', t: 'We’re going to win this!', ua: 'Ми це виграємо!', reply: 'Finally! Someone with confidence!', replyUa: 'Нарешті! Хтось упевнений у собі!' }
  ],
  bonusQ: { q: 'Which expression from our last lesson describes Mia?', ua: 'Який вираз з минулого уроку описує Мію?',
    a: ['She was fully locked in.', 'She was in the zone.', 'She lost track of time.'] },

  /* ── SCREEN 2 ── */
  warmupStarters: ['I think he is…', 'Maybe he wants to…', 'He might be…', 'It looks like…', 'My theory is that…', 'Perhaps they are…', 'He could be…'],
  s2end: [
    { who: 'leo', t: 'I’m pretty sure he forgot where the concert was.', ua: 'Я майже впевнений, що він забув, де був концерт.' },
    { who: 'mia', t: 'Or maybe he’s trying to get free bananas. 🍌', ua: 'Або, може, він хоче отримати безкоштовні банани. 🍌' },
    { who: 'host', t: 'Interesting theories! But before we reveal the real story, let’s see how creative you can be.', ua: 'Цікаві теорії! Але перш ніж розкрити справжню історію, подивімося, наскільки ви креативні.' }
  ],
  supermarketDetails: [
    { x: 0.19, y: 0.12, t: 'The boy playing the guitar', k: 'a' },
    { x: 0.53, y: 0.20, t: 'The man dancing near the fruit', k: 'a' },
    { x: 0.90, y: 0.22, t: 'The girl recording the performance', k: 'a' },
    { x: 0.73, y: 0.28, t: 'The customers watching the show', k: 'a' },
    { x: 0.40, y: 0.60, t: 'Fruit displayed in wooden boxes', k: 'p' }
  ],

  /* ── SCREEN 3 ── */
  vocabIntro: { t: 'CREATIVE MOMENTS', i: 'Read the situation. Choose the expression that fits best. Explain your choice.',
    ua: 'Прочитай ситуацію. Обери вираз, який підходить найкраще. Поясни свій вибір.' },
  vocab: window.L38M.vocab,   /* єдині дані словника — js/mission-data.js */
  s3end: [
    { who: 'mia', t: 'Okay, we’re ready to get in our creative bag!', ua: 'Гаразд, ми готові ввімкнути креативність!' },
    { who: 'leo', t: 'But I still need to know what happened in that supermarket.', ua: 'Але я досі хочу знати, що сталося в тому супермаркеті.' }
  ],

  /* ── SCREEN 4 ── */
  emmaMsg: { t: 'You probably have some interesting theories about this photo. Let me tell you what actually happened.',
    ua: 'Мабуть, у вас є цікаві теорії про це фото. Дозвольте розповісти, що сталося насправді.' },
  reading: {
    title: 'A CONCERT IN AISLE SEVEN',
    paras: [[0, 1, 2], [3, 4], [5, 6, 7], [8, 9, 10], [11, 12, 13]],
    s: [
      { t: '[[a:The boy playing the guitar]] is my younger brother, Daniel.', ua: 'Хлопець, який грає на гітарі, — мій молодший брат Деніел.' },
      { t: 'He’s sixteen and absolutely loves music.', ua: 'Йому шістнадцять, і він дуже любить музику.' },
      { t: 'Whenever he starts playing, {{time flies}}, and he often forgets about everything around him.', ua: 'Щойно він починає грати, час летить, і він часто забуває про все навколо.' },
      { t: 'Last Saturday, Daniel and his friends decided to organise a surprise for our grandfather, who was celebrating his seventieth birthday.', ua: 'Минулої суботи Деніел і його друзі вирішили влаштувати сюрприз для нашого дідуся, який святкував сімдесятий день народження.' },
      { t: 'Our grandfather has worked at this supermarket for twenty years.', ua: 'Наш дідусь працює в цьому супермаркеті вже двадцять років.' },
      { t: '[[p:The song written by Daniel]] was a special birthday present.', ua: 'Пісня, яку написав Деніел, була особливим подарунком на день народження.' },
      { t: 'He spent two weeks working on it.', ua: 'Він працював над нею два тижні.' },
      { t: 'Once he got {{in the zone}}, his {{ideas just poured out}}.', ua: 'Щойно він увійшов у потік, ідеї просто полилися.' },
      { t: '[[a:The girl recording the performance]] is our cousin, Lucy.', ua: 'Дівчина, яка знімає виступ, — наша двоюрідна сестра Люсі.' },
      { t: '[[a:The man dancing next to the fruit section]] is our grandfather.', ua: 'Чоловік, який танцює біля фруктового відділу, — наш дідусь.' },
      { t: 'He was so happy that he completely forgot he was at work!', ua: 'Він був такий щасливий, що зовсім забув, що він на роботі!' },
      { t: '[[p:The video filmed by Lucy]] received thousands of views overnight.', ua: 'Відео, яке зняла Люсі, за ніч набрало тисячі переглядів.' },
      { t: 'But Daniel says his favourite part was seeing Grandpa’s smile.', ua: 'Але Деніел каже, що найкращим для нього було бачити усмішку дідуся.' },
      { t: 'For those few minutes, everyone was {{fully present}}.', ua: 'На ці кілька хвилин усі були повністю в моменті.' }
    ]
  },
  discussion: [
    { q: 'Was anyone close to the real story?', ua: 'Чи хтось був близький до справжньої історії?' },
    { q: 'Was the real story better than our theories?', ua: 'Справжня історія краща за наші теорії?' },
    { q: 'Would you organise a surprise like this?', ua: 'Ви б влаштували такий сюрприз?' }
  ],
  s4end: [
    { who: 'mia', t: 'Wait… Why does it say “the boy playing the guitar”?', ua: 'Стривай… Чому тут написано «the boy playing the guitar»?' },
    { who: 'leo', t: 'Shouldn’t it be “the boy who is playing the guitar”?', ua: 'Хіба не має бути «the boy who is playing the guitar»?' },
    { who: 'host', t: 'Excellent question! Great photographers know how to tell stories with fewer words. Let’s learn their secret.', ua: 'Чудове питання! Хороші фотографи вміють розповідати історії меншою кількістю слів. Дізнаймося їхній секрет.' }
  ],

  /* ── SCREEN 5 ── */
  g51: { a: 'The boy who is playing the guitar is Daniel.', b: 'The boy playing the guitar is Daniel.',
    qs: [
      { q: 'Do these sentences have the same meaning?', a: 'Yes.', ua: 'Ці речення мають однакове значення?' },
      { q: 'Which sentence is shorter?', a: 'Sentence B.', ua: 'Яке речення коротше?' },
      { q: 'Which two words disappeared?', a: 'who is', ua: 'Які два слова зникли?' },
      { q: 'Who is doing the action?', a: 'The boy / Daniel.', ua: 'Хто виконує дію?' }
    ] },
  g52: { title: 'ACTIVE — The person does the action.', en: 'The person or thing does the action. We use the -ING form.',
    ua: 'Людина або предмет самі виконують дію. Використовуємо дієслово із закінченням -ing.',
    ex: [
      { full: ['The boy', 'who is', 'playing', 'the guitar'], key: 2 },
      { full: ['The girl', 'who is', 'taking', 'photos'], key: 2 },
      { full: ['The students', 'who were', 'working', 'late'], key: 2 }
    ],
    rule: ['Remove who / which / that + is / are / was / were.', 'Keep the -ING form.'],
    ruleUa: 'Прибираємо who / which / that + is / are / was / were. Залишаємо форму -ING.',
    ccq: { s: 'The girl taking photos is Lucy.', qs: [
      { q: 'Is Lucy taking photos?', a: 'Yes.' },
      { q: 'Is someone taking photos of Lucy?', a: 'We don’t know.' },
      { q: 'Is Lucy doing the action?', a: 'Yes.' } ] } },
  g53: { title: 'PASSIVE — Someone or something receives the action.', en: 'Someone does something to the person or thing. We use the past participle, V3.',
    ua: 'Дію виконують над людиною або предметом. Використовуємо третю форму дієслова.',
    ex: [
      { full: ['The song', 'that was', 'written', 'by Daniel'], key: 2 },
      { full: ['The photos', 'that were', 'taken', 'by Lucy'], key: 2 },
      { full: ['The picture', 'which was', 'painted', 'by Mia'], key: 2 }
    ],
    rule: ['Remove who / which / that + is / are / was / were.', 'Keep the past participle, V3.'],
    ruleUa: 'Прибираємо who / which / that + is / are / was / were. Залишаємо третю форму дієслова (V3).',
    ccq: { s: 'The song written by Daniel is beautiful.', qs: [
      { q: 'Did the song write something?', a: 'No.' },
      { q: 'Did Daniel write the song?', a: 'Yes.' },
      { q: 'Do we use writing or written?', a: 'Written.' } ] } },
  v3: [['make', 'made', 'made'], ['write', 'wrote', 'written'], ['take', 'took', 'taken'], ['build', 'built', 'built'], ['wear', 'wore', 'worn'],
    ['draw', 'drew', 'drawn'], ['create', 'created', 'created'], ['paint', 'painted', 'painted'], ['record', 'recorded', 'recorded'], ['design', 'designed', 'designed']],
  golden: { left: { s: 'The girl painting a picture.', who: 'She does the action.', tag: '-ING' },
    right: { s: 'The picture painted by the girl.', who: 'It receives the action.', tag: 'V3' },
    q: 'WHO IS DOING THE ACTION?', ua: 'ХТО ВИКОНУЄ ДІЮ? Якщо сам предмет/людина → -ING. Якщо дію виконують над ним → V3.' },

  /* ── SCREEN 6 ── */
  s6host: { t: 'Your next challenge is simple. Create short captions for our unusual photos. Can you describe more using fewer words?',
    ua: 'Наступне завдання просте. Створіть короткі підписи до наших незвичних фото. Чи зможете ви описати більше меншою кількістю слів?' },
  s6photos: [
    { id: 'cat-model', n: '02', t: 'THE CAT MODEL' },
    { id: 'cardboard-castle', n: '03', t: 'THE CARDBOARD KINGDOM' },
    { id: 'bicycle-art', n: '04', t: 'THE BICYCLE ARTIST' }
  ],
  round1: { t: 'MAKE IT SHORTER', i: 'Read the caption. Remove the unnecessary words. Say the shorter sentence.', ua: 'Прочитай підпис. Прибери зайві слова. Скажи коротше речення.' },
  round2: { t: 'FIX THE CAPTION', i: 'Choose the correct form. Explain who does or receives the action.', ua: 'Обери правильну форму. Поясни, хто виконує дію, а над ким її виконують.' },
  roundErr: { t: 'FIND THE MISTAKE', i: 'One word is wrong. Click it and say the correct sentence.', ua: 'Одне слово неправильне. Натисни на нього й скажи правильне речення.' },
  s6end: [
    { who: 'leo', t: 'So we can describe strange photos now?', ua: 'Тож тепер ми вміємо описувати дивні фото?' },
    { who: 'mia', t: 'Yes. But can we explain them?', ua: 'Так. А от чи зможемо ми їх пояснити?' }
  ],
  extraMistakes: [
    { w: 'The girl painted a portrait is my friend.', r: 'The girl painting a portrait is my friend.' },
    { w: 'The song writing by Daniel is beautiful.', r: 'The song written by Daniel is beautiful.' },
    { w: 'The boy worn a crown is laughing.', r: 'The boy wearing a crown is laughing.' },
    { w: 'The picture creating by Mia looks amazing.', r: 'The picture created by Mia looks amazing.' },
    { w: 'The teenagers built a castle are my classmates.', r: 'The teenagers building a castle are my classmates.' }
  ],

  /* ── SCREEN 7 ── */
  dinoStarters: ['The person wearing…', 'The couple standing…', 'The photos taken by…', 'The costume worn by…', 'The guests sitting…', 'I think the photographer…', 'Maybe the couple wanted…', 'My theory is…', 'The picture taken at this wedding…'],
  peerQs: ['Why do you think so?', 'What makes you think that?', 'Do you have another theory?', 'Do you agree with that explanation?', 'What would you do?'],
  dinoStory: [
    { t: '[[a:The photographer wearing the dinosaur costume]] is the bride’s older brother.', ua: 'Фотограф у костюмі динозавра — старший брат нареченої.' },
    { t: 'When they were children, he promised to dress as a dinosaur at her wedding if she ever got married.', ua: 'Коли вони були дітьми, він пообіцяв одягнутися динозавром на її весілля, якщо вона колись вийде заміж.' },
    { t: 'Fifteen years later, she reminded him of his promise.', ua: 'Через п’ятнадцять років вона нагадала йому про обіцянку.' },
    { t: 'He decided to keep it.', ua: 'І він вирішив її дотримати.' },
    { t: '[[p:The photos taken that day]] became everyone’s favourite wedding photos.', ua: 'Фото, зроблені того дня, стали улюбленими весільними фото для всіх.' }
  ],
  s7end: [
    { who: 'leo', t: 'That’s it. I’m never making promises to my sister.', ua: 'Усе. Я ніколи не даватиму обіцянок своїй сестрі.' },
    { who: 'mia', t: 'Too late. I’ve already taken a screenshot. 😂', ua: 'Запізно. Я вже зробила скриншот. 😂' }
  ],

  /* ── SCREEN 8–9 (вчительська частина: офіційні історії — тільки тут, НЕ в mission-data.js) ── */
  hostFinal: { t: 'Congratulations! You’ve reached the final round. Nobody knows what happened in this photo. Your mission is to create the most interesting story you can. Be creative. Be funny. Surprise us!',
    ua: 'Вітаємо! Ви у фінальному раунді. Ніхто не знає, що сталося на цьому фото. Ваша місія — створити найцікавішу історію. Будьте креативними. Будьте смішними. Здивуйте нас!' },
  icqs: [
    { q: 'Do you need to write everything?', a: 'No.' },
    { q: 'Can you invent your own story?', a: 'Yes.' },
    { q: 'Does everyone have to speak?', a: 'Yes.' },
    { q: 'How much preparation time do you have?', a: 'Three minutes.' },
    { q: 'How long is your presentation?', a: 'About one minute.' }
  ],
  official: {
    'pool-party': { title: 'THE POOL PARTY DISASTER', video: '05-pool-party',
      story: [
        { t: '[[a:The boy standing in the pool]] was preparing a funny birthday photo for his best friend.', ua: 'Хлопець, який стоїть у басейні, готував смішне фото на день народження для свого найкращого друга.' },
        { t: '[[p:The presents floating in the water]] were actually empty boxes.', ua: 'Подарунки, що плавали у воді, насправді були порожніми коробками.' },
        { t: '[[p:The cake held by his sister]] was made of cardboard.', ua: 'Торт, який тримала його сестра, був з картону.' },
        { t: 'Everything was planned.', ua: 'Усе було сплановано.' },
        { t: 'Except for the dog.', ua: 'Окрім собаки.' },
        { t: 'Nobody invited the dog into the pool. 😂', ua: 'Ніхто не запрошував собаку в басейн. 😂' }
      ],
      example: { title: 'The Birthday Bet', s: [
        '[[a:The boy standing in the swimming pool]] is Jake. It’s his sixteenth birthday.',
        'His friends organised a surprise party for him.',
        '[[p:The cake made by his sister]] was supposed to be the biggest surprise.',
        'However, Jake was {{fully locked in}} while playing a game on his phone.',
        'He didn’t notice the swimming pool and fell into it!',
        'His dog immediately jumped in to save him.',
        '[[a:The boy sitting on the flamingo]] decided to play a birthday song.',
        'In the end, everyone jumped into the pool, including Grandma!' ] } },
    'breakout-supermarket': { title: 'THE SUPERMARKET RACE', story: [
      { t: 'The supermarket was filming a funny advertisement for a charity event.', ua: 'Супермаркет знімав смішну рекламу для благодійної події.' },
      { t: '[[a:The people wearing costumes]] were employees.', ua: 'Люди в костюмах були працівниками.' },
      { t: '[[p:The shopping carts decorated with balloons]] were part of a staged competition.', ua: 'Візки, прикрашені кульками, були частиною постановочного змагання.' } ] },
    'breakout-dog-birthday': { title: 'THE DOG’S BIRTHDAY', story: [
      { t: 'An animal photographer was creating a calendar for a local dog shelter.', ua: 'Фотограф тварин створював календар для місцевого притулку для собак.' },
      { t: '[[p:The decorations prepared by volunteers]] made the scene look like a real birthday party.', ua: 'Прикраси, які підготували волонтери, зробили сцену схожою на справжню вечірку.' } ] },
    'breakout-pizza': { title: 'THE PIZZA EMERGENCY', story: [
      { t: 'A local restaurant was celebrating its anniversary.', ua: 'Місцевий ресторан святкував річницю.' },
      { t: '[[p:The giant pizza made by the chefs]] was being delivered to a public celebration.', ua: 'Велетенську піцу, яку зробили кухарі, несли на міське свято.' } ] },
    'breakout-graduation': { title: 'THE STRANGE GRADUATION', story: [
      { t: 'Their class had used a rubber duck as a lucky mascot for several years.', ua: 'Їхній клас кілька років мав гумову качку за талісман.' },
      { t: '[[p:The ducks given to the students]] were a surprise graduation present.', ua: 'Качки, які подарували учням, були несподіваним подарунком на випускний.' } ] },
    'breakout-beach-office': { title: 'THE OFFICE ON THE BEACH', story: [
      { t: 'A group of photographers was creating a funny campaign about working from anywhere.', ua: 'Група фотографів створювала смішну кампанію про роботу будь-де.' },
      { t: '[[p:The office furniture placed on the beach]] was part of a temporary photography set.', ua: 'Офісні меблі, поставлені на пляжі, були частиною тимчасової фотостудії.' } ] }
  },
  /* для одного учня / однієї команди — альтернативна історія Мії та Лео */
  miaLeoStory: { title: 'The Wrong Dress Code', s: [
    '[[a:The boy wearing a suit]] is Max. The invitation said “Pool party — dress to impress!”, and Max took it very seriously.',
    '[[p:The cake held by his sister]] was for the birthday boy… but nobody could find him.',
    'Then they saw him: [[a:the boy sitting on the flamingo]]! He was hiding because he had forgotten the song he promised to play.',
    '[[a:The dog swimming in the pool]] was trying to rescue the presents.',
    'And Grandma? She was {{fully locked in}} — on her newspaper.' ] },
  s9same: [
    { who: 'mia', t: 'Wait a second…', ua: 'Стривай…' },
    { who: 'leo', t: 'Did both teams get the SAME photo?!', ua: 'Обидві команди отримали ОДНЕ Й ТЕ САМЕ фото?!' },
    { who: 'mia', t: 'And they created completely different stories!', ua: 'І придумали зовсім різні історії!' },
    { who: 'leo', t: 'That’s actually amazing.', ua: 'Це справді неймовірно.' }
  ],
  s9diff: [
    { who: 'mia', t: 'Two completely different photos!', ua: 'Два зовсім різні фото!' },
    { who: 'leo', t: 'And two stories I definitely didn’t expect!', ua: 'І дві історії, яких я точно не очікував!' }
  ],
  s9solo: [
    { who: 'mia', t: 'What a story! Leo and I made one too…', ua: 'Яка історія! Ми з Лео теж вигадали свою…' },
    { who: 'leo', t: 'Let’s compare. Who told it better?', ua: 'Порівняймо. Хто розповів краще?' }
  ],
  awards: [
    { id: 'funny', t: 'Funniest Story', ua: 'Найсмішніша історія' },
    { id: 'creative', t: 'Most Creative Idea', ua: 'Найкреативніша ідея' },
    { id: 'ending', t: 'Best Ending', ua: 'Найкраща кінцівка' }
  ],
  finalDialogue: [
    { who: 'mia', t: 'Wait… So everything was planned?', ua: 'Стривай… Тобто все було сплановано?' },
    { who: 'leo', t: 'Everything except the dog!', ua: 'Усе, крім собаки!' },
    { who: 'mia', t: 'What about Grandma?', ua: 'А бабуся?' },
    { who: 'leo', t: 'She’s clearly in the zone. Nothing can distract her.', ua: 'Вона явно «в потоці». Її ніщо не відволіче.' }
  ],
  reflection: ['The person wearing…', 'The picture created by…', 'The boy standing…', 'The song written by…'],
  finalChat: [
    { who: 'mia', t: 'I think our stories were much better.', ua: 'Думаю, наші історії були набагато кращі.' },
    { who: 'leo', t: 'Definitely. But next time, I’m bringing a camera.', ua: 'Однозначно. Але наступного разу я візьму камеру.' },
    { who: 'mia', t: 'Why?', ua: 'Навіщо?' },
    { who: 'leo', t: 'Because you never know when something ridiculous might happen.', ua: 'Бо ніколи не знаєш, коли станеться щось кумедне.' }
  ],
  finalMsg: ['Every picture has a story.', 'Sometimes, more than one.'],

  /* ── GAME ZONE ── */
  quiz: [
    { q: 'What does “time flies” mean?', o: ['Time passes quickly.', 'Time stops.', 'You feel tired.', 'You can travel through time.'], a: 0, why: '“Time flies” = time passes very quickly.' },
    { q: 'You forget to check the clock because you are enjoying something. What happened?', o: ['You felt bored.', 'You lost track of time.', 'You stopped concentrating.', 'You went outside.'], a: 1, why: 'You didn’t notice how much time had passed.' },
    { q: 'What is a hands-on activity?', o: ['Watching someone work.', 'Reading about a skill.', 'Learning through practice.', 'Listening to a long explanation.'], a: 2, why: 'Hands-on = you learn by doing it yourself.' },
    { q: 'After a relaxing weekend, I feel fresh again. I feel…', o: ['mentally recharged.', 'pushed to my limit.', 'completely confused.', 'distracted.'], a: 0, why: 'Fresh and ready again = mentally recharged.' },
    { q: 'The boy ___ the guitar is Daniel.', o: ['played', 'playing', 'plays', 'play'], a: 1, why: 'The boy does the action → -ING.' },
    { q: 'The girl who is taking photos is Lucy. Choose the correct shorter sentence.', o: ['The girl taken photos is Lucy.', 'The girl take photos is Lucy.', 'The girl taking photos is Lucy.', 'The girl takes photos is Lucy.'], a: 2, why: 'Remove “who is”, keep -ING.' },
    { q: 'The students ___ the castle are excited.', o: ['building', 'built', 'build', 'builds'], a: 0, why: 'The students do the action → -ING.' },
    { q: 'The man dancing near the fruit is Grandpa. Who is doing the action?', o: ['The fruit.', 'Daniel.', 'Nobody.', 'Grandpa.'], a: 3, why: 'Grandpa is dancing.' },
    { q: 'The song ___ by Daniel is amazing.', o: ['writing', 'written', 'wrote', 'writes'], a: 1, why: 'The song receives the action → V3.' },
    { q: 'The photos that were taken by Lucy went viral. Choose the correct reduced sentence.', o: ['The photos taking by Lucy went viral.', 'The photos took by Lucy went viral.', 'The photos taken by Lucy went viral.', 'The photos take by Lucy went viral.'], a: 2, why: 'Remove “that were”, keep V3.' },
    { q: 'The crown ___ from cardboard looks funny.', o: ['made', 'making', 'makes', 'make'], a: 0, why: 'Someone made the crown → V3.' },
    { q: 'Which sentence is correct?', o: ['The cake making by Mia looks delicious.', 'The cake made by Mia looks delicious.', 'The cake makes by Mia looks delicious.', 'The cake make by Mia looks delicious.'], a: 1, why: 'Mia made the cake → V3.' }
  ],
  wheel: {
    activepassive: ['The boy ___ (play) the guitar', 'The song ___ (write) by Daniel', 'The girl ___ (record) the concert', 'The video ___ (film) by Lucy', 'The cat ___ (wear) a bow tie', 'The castle ___ (build) from boxes', 'The dog ___ (swim) in the pool', 'The cake ___ (hold) by the girl', 'The man ___ (dance) near the fruit', 'The photos ___ (take) at the wedding'],
    challenges: ['Describe the classroom with one -ING clause', 'Describe your favourite photo with one V3 clause', 'Invent a title for a strange photo', 'Explain a photo in 3 sentences', 'Give a caption with “wearing”', 'Give a caption with “made by”', 'Use “in the zone” in a story', 'Describe a friend using “sitting” or “standing”']
  },
  wrongPrompts: [
    { img: 'cat-model', q: 'Why is this cat so serious?', ex: ['The cat wearing a bow tie is our new English teacher.', 'The portrait painted by the girl is his passport photo.', 'He’s planning to become a professional model.'] },
    { img: 'supermarket', q: 'Why is the boy playing the guitar in a supermarket?' },
    { img: 'wedding-dinosaur', q: 'Why is the dinosaur taking wedding photos?' },
    { img: 'cardboard-castle', q: 'Why are teenagers building a cardboard castle?' },
    { img: 'bicycle-art', q: 'Why is the girl riding a bicycle through paint?' },
    { img: 'pool-party', q: 'Why is the boy wearing a suit in a swimming pool?' },
    { img: 'pool-party', q: 'Why is Grandma ignoring everyone?' }
  ],
  guess: { steps: ['Choose a person.', 'Don’t tell anyone who it is.', 'Give three clues.', 'Let your classmates guess.'],
    ex: ['I’m thinking of a person wearing a green jacket.', 'He’s standing next to a woman holding a coffee cup.', 'He’s carrying a bag decorated with stickers.'] },

  /* ── FEEDBACK ── */
  praise: ['Exactly!', 'Nice observation!', 'You’ve got it!', 'Great explanation!', 'Perfect caption!'],
  support: { active: 'Almost! Look at who does the action.', passive: 'Try again. Does the picture paint something?', diff: 'Think about the difference between doing and receiving.', v3: 'Check the third form of the verb.' }
};
