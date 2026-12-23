/* ═══════════════════════════════════════════════════════════════
   LESSON 40 · THE ULTIMATE TEEN HANGOUT — сюжет, пояснення, діалоги
   (банки завдань — banks.js, слова — vocabulary.js, зони й місія — zones.js)
   ═══════════════════════════════════════════════════════════════ */
window.L40 = {
  title: 'The Ultimate Teen Hangout', official: 'Unit 4 Revision (31–39)', tagline: 'Turn an empty building into the coolest place in town.',
  cast: {
    leo: { name: 'Leo', color: '#2dd4bf', avatar: 'cast-leo', cut: 'cut-leo-look' },
    mia: { name: 'Mia', color: '#a78bfa', avatar: 'cast-mia', cut: 'cut-mia-smile' }
  },
  /* 9 віх проєкту */
  milestones: [
    { k: 'building',  t: 'Discover the Building', short: 'Building' },
    { k: 'community', t: 'Meet the Community',    short: 'Community' },
    { k: 'survey',    t: 'Read the Survey',       short: 'Survey' },
    { k: 'proposal',  t: 'Prepare the Proposal',  short: 'Proposal' },
    { k: 'rules',     t: 'Create the Rules',      short: 'Rules' },
    { k: 'visitors',  t: 'Meet the Visitors',     short: 'Visitors' },
    { k: 'builder',   t: 'Build Your Hangout',    short: 'Three zones' },
    { k: 'teams',     t: 'Team Projects',         short: 'Team projects' },
    { k: 'opening',   t: 'Grand Opening',         short: 'Opening' }
  ],
  chat: [
    { who: 'leo', t: 'Guys, look at this place! It’s been empty for months. Imagine turning it into the coolest hangout in town!' },
    { who: 'mia', t: 'The good news? We have a budget of $10,000. The bad news? We have to present our plan today!' },
    { who: 'leo', t: 'We need your ideas. Let’s build a place where every teenager can find something they love.' }
  ],
  missionText: 'Turn this empty building into the ultimate teen hangout.',
  idea: {
    q: 'What would you put in the ultimate teen hangout?',
    cards: [['Gaming', 'gamepad'], ['Art', 'brush'], ['Music', 'guitar'], ['Sports', 'ball'], ['Board Games', 'dice'], ['Movies', 'film'], ['Technology', 'robot'], ['Relaxing', 'sofa']],
    support: ['I’d add … because…', 'I think teenagers would enjoy…', 'My first choice would be…', 'I’d love to have a place where…']
  },
  bridges: {
    idea:     { who: 'mia', t: 'Before we start planning, we need to understand what our future visitors are interested in.' },
    who:      { who: 'leo', t: 'Now we know what our team enjoys. But what do other teenagers in town want?' },
    predict:  { who: 'mia', t: 'I asked some local teenagers what they wanted from our new hangout. Let’s see what they said!' },
    decide:   { who: 'mia', t: 'We’ve collected the suggestions. It’s time to prepare our official proposal!' },
    proposal: { who: 'mia', t: 'Great! Our proposal is ready. Now we need to make sure our visitors behave responsibly.' },
    rules:    { who: 'leo', t: 'Perfect! Our hangout will be fun, fair and welcoming. Let’s meet the people who might visit us.' },
    visitors: { who: 'mia', t: 'Amazing! We’ve got our proposal, our rules and our visitor descriptions. Now comes the most important part — choosing what’s actually going inside!' },
    plan:     { who: 'leo', t: 'We’ve chosen our zones! But we still need to decide what happens inside them. Let’s split into teams and make these places amazing.' },
    present:  { who: 'mia', t: 'All our plans are ready! It’s finally time to open the doors.' }
  },
  whoStarters: ['I’m lowkey obsessed with…', 'My friends usually ask me for help with…', 'I lose track of time when…', 'I feel mentally recharged after…', 'I prefer to team up because…'],
  predict: { q: 'What do you think teenagers want most?', o: [['A place to play games', 'gamepad'], ['A place to be creative', 'brush'], ['A place to relax', 'sofa'], ['A place to meet new people', 'users']] },
  /* [[n:]] nominalisation · [[c:]] conditional · [[r:]] reduced relative clause */
  reading: {
    title: 'More Than Just a Gaming Room',
    paras: [
      { who: null, t: 'We asked local teenagers what they wanted from a new hangout. Their [[n:suggestions]] were more interesting than we expected.' },
      { who: 'alex', name: 'Alex', t: 'Alex, a teenager [[r:playing in local gaming tournaments]], wants a gaming area where people can team up, practise their mad skills and have fun without taking every game too seriously. His main [[n:concern]] is that sore losers might ruin the atmosphere.' },
      { who: 'sophie', name: 'Sophie', t: 'Sophie, an artist [[r:working on her first mural]], says she often loses track of time when she paints. She wants a hands-on creative studio with materials [[r:provided by the centre]]. She believes that everyone can get in their creative bag, [[c:even if]] they’ve never tried painting before.' },
      { who: 'daniel', name: 'Daniel', t: 'Daniel prefers a quiet space. After a busy day at school, he wants somewhere to feel mentally recharged. He would also enjoy board games, [[c:provided that]] everyone takes turns fairly.' },
      { who: null, t: 'Our final [[n:decision]] is simple: the centre should offer different experiences. [[c:As long as]] visitors respect each other, everyone should feel welcome.' }
    ],
    personal: ['Which teenager do you relate to most? Why?', 'Which suggestion is the most interesting?', 'What other suggestion would you add?']
  },
  decide: { q: 'Should our hangout focus on one activity or offer different experiences? Why?', o: ['Focus on one activity', 'Offer different experiences'] },
  nominal: {
    simple: 'Nominalisation means changing a verb or an adjective into a noun.',
    ua: 'Номіналізація — це коли ми перетворюємо дієслово або прикметник на іменник.',
    pairs: [['decide', 'decision'], ['improve', 'improvement'], ['suggest', 'suggestion'], ['create', 'creation'], ['develop', 'development'], ['creative', 'creativity'], ['active', 'activity'], ['participate', 'participation'], ['communicate', 'communication'], ['successful', 'success']],
    ex: ['We decided to open a gaming room.', 'Our decision was to open a gaming room.'],
    ccq: [{ q: 'Is decision a verb or a noun?', a: 'A noun.' }]
  },
  cond: {
    rows: [
      { k: 'Suppose', m: 'Imagine this situation.', ex: 'Suppose the computers stop working. What could we do?' },
      { k: 'What if', m: 'What will or would happen in this situation?', ex: 'What if someone gets angry after losing?' },
      { k: 'As long as', m: 'Only if this condition is met.', ex: 'You can use the Gaming Arena as long as you respect other players.' },
      { k: 'Provided that', m: 'Only if this condition is met.', ex: 'You can use the materials provided that you clean up afterwards.' },
      { k: 'Even if', m: 'The result stays the same despite this condition.', ex: 'Everyone can join, even if they’re a noob.' }
    ],
    ua: 'suppose — уяви, що… · what if — а що, як…? · as long as / provided that — лише за умови, що… · even if — навіть якщо…',
    ccq: [{ q: '“Everyone can join, even if they’re a noob.” Can a beginner join?', a: 'Yes.' }]
  },
  rules: ['Respect other visitors.', 'Welcome beginners.', 'Take turns fairly.', 'Keep the centre clean.', 'Enjoy the activities without ruining the experience for other people.'],
  rel: {
    simple: 'We can make some relative clauses shorter.',
    ua: 'Якщо людина або предмет сам виконує дію — V-ing. Якщо дію виконують над ним — V3.',
    active:  { img: 'girl-painting',  full: 'The girl [[x:who is]] [[a:painting]] a picture.', rule: 'If the person or thing is doing the action, we can often use V-ing.' },
    passive: { img: 'mural-finished', full: 'The mural [[x:which was]] [[p:painted]] by Sophie.', rule: 'If the person or thing receives the action, we can often use V3.' },
    ccq: [{ q: 'Who is doing the action in the first example?', a: 'The girl.' }, { q: 'Is the mural doing the action?', a: 'No.' }, { q: 'Which form do we use for passive clauses?', a: 'V3.' }]
  },
  builder: {
    instruction: 'Choose three zones. You have $10,000. Discuss your choices before making the final decision.',
    icq: [{ q: 'How many zones can we choose?', a: 'Three.' }, { q: 'Can we spend more than $10,000?', a: 'No.' }, { q: 'Do we choose individually or together?', a: 'Together.' }],
    language: ['My first choice is…', 'I think we should invest in…', 'This zone would be perfect for people interested in…', 'What if we choose … instead?', 'I agree, as long as…', 'Even if it’s expensive, I think it’s worth it.', 'Our final decision is…']
  },
  breakout: {
    icq: [{ q: 'Do you need to make a presentation file?', a: 'No.' }, { q: 'How many activities should you suggest?', a: 'Three.' }, { q: 'How many rules should you create?', a: 'Two.' }, { q: 'Are you working alone or together?', a: 'Together, unless Solo Mode is selected.' }],
    example: { t: 'The Creative Lab', paras: [
      'Welcome to our Creative Lab!',
      'Our main goal is the [[n:development]] of creative skills. Visitors can paint, take photos and design T-shirts.',
      'Our zone is perfect for teenagers [[r:interested in art]]. Everyone can join, [[c:even if]] they have no experience.',
      'You can use our materials [[c:as long as]] you clean up afterwards.',
      'We want people to {{get in their creative bag}}, get {{in the zone}} and feel {{mentally recharged}}.',
      'Our special feature is a giant wall that everyone can paint together!'] },
    peer: ['Can beginners join?', 'What if someone breaks the rules?', 'What makes your zone special?', 'Would we have to pay to use it?', 'Can we bring our friends?', 'What would you do if the zone became too popular?', 'How would you help a new visitor?', 'What activity would you recommend first?'],
    votes: ['Most Creative Idea', 'Most Exciting Activity', 'Best Team Idea']
  },
  finale: {
    checklist: [['survey', 'Community survey completed'], ['proposal', 'Official proposal prepared'], ['rules', 'House rules created'], ['builder', 'Three zones selected'], ['teams', 'Team projects presented']],
    leo: 'We did it! Our empty building is finally a place where teenagers can meet, play, create and discover new passions.',
    mia: 'And the best part? It was designed by you! This place is truly one-of-a-kind.'
  },
  exit: ['My favourite part of the hangout is…', 'I’d definitely visit this place because…', 'The most important thing we learned today was…', 'If I could add one more thing, I’d add…', 'I’m proud of our team because…', 'The activity that helps me get in the zone is…', 'Our best decision was…'],
  challenges: ['Explain one Unit 4 word without saying it.', 'Say a rule for our hangout with “as long as”.', 'Name three nouns you can make from verbs.', 'Describe someone in the room with V-ing: “The person sitting…”', 'Finish: “Even if I lose, …”', 'Advertise one zone in ten seconds.', 'Ask the person before you a “What if…?” question.', 'Use “in the zone” in a true sentence about you.'],
  quiz: [
    ['What does “rage quit” mean?', 'Leave a game because you’re angry.', ['Win quickly.', 'Restart a game.', 'Join a team.']],
    ['What is the noun form of “decide”?', 'decision', ['decisive', 'deciding', 'decided']],
    ['A delay in an online game is called…', 'lag', ['deck', 'bluff', 'revival']],
    ['You can join ___ you follow the rules.', 'as long as', ['even', 'suppose', 'what if']],
    ['The girl who is painting the mural…', 'The girl painting the mural…', ['The girl painted the mural…', 'The girl paints the mural…', 'The girl paint the mural…']],
    ['Someone who behaves badly after losing is…', 'a sore loser', ['a teammate', 'a gamer tag', 'a deck']],
    ['What is the noun form of “creative”?', 'creativity', ['creationist', 'creatively', 'create']],
    ['Everyone is welcome, ___ they are beginners.', 'even if', ['what if', 'suppose', 'even']],
    ['The equipment which was donated by volunteers…', 'The equipment donated by volunteers…', ['The equipment donating by volunteers…', 'The equipment donate by volunteers…', 'The equipment donates by volunteers…']],
    ['What does “mentally recharged” mean?', 'Feeling refreshed mentally.', ['Feeling angry.', 'Feeling confused.', 'Feeling competitive.']],
    ['You take one card from a pile.', 'Draw a card.', ['Roll the dice.', 'Bluff.', 'Team up.']],
    ['What is the noun form of “improve”?', 'improvement', ['improving', 'improved', 'improve']],
    ['___ we don’t have enough computers?', 'What if', ['As long as', 'Even if', 'Provided that']],
    ['What does “one-of-a-kind” mean?', 'Unique.', ['Ordinary.', 'Boring.', 'Temporary.']],
    ['The students who are working on the project…', 'The students working on the project…', ['The students worked on the project…', 'The students work on the project…', 'The students works on the project…']]
  ]
};
