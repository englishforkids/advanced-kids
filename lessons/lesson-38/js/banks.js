/* ═══════════════════════════════════════════════════════════════
   LESSON 38 · БАНКИ ЗАВДАНЬ (Smart Task Distribution 2.0)
   Порядок у банку = пріоритет: спершу основні (PRIMARY) завдання, далі додаткові.
   Розміри розраховано на 10 учнів × множник 4 (40 завдань на етап).
   ═══════════════════════════════════════════════════════════════ */
(function () {
const B = window.L38_BANKS = {};

/* ── WARM-UP · Your Theory (supermarket photo) ── */
B.warmup = [
  ['Why is this guy playing the guitar in a supermarket?', 'Чому цей хлопець грає на гітарі в супермаркеті?'],
  ['What do you think happened five minutes earlier?', 'Що, на вашу думку, сталося п’ять хвилин тому?'],
  ['How would you react if you saw this?', 'Як би ви відреагували, якби це побачили?'],
  ['What is the supermarket worker thinking?', 'Про що думає працівник супермаркету?'],
  ['What do you think will happen next?', 'Що, на вашу думку, станеться далі?'],
  ['Would you stop and listen? Why?'], ['Would you record this and post it online?'], ['What song do you think he is playing?'],
  ['What’s the strangest place to have a concert?'], ['Have you ever seen something unexpected in public?'],
  ['Who do you think organised this performance?'], ['Why is the girl recording the performance?'], ['Do you think the customers are enjoying it?'],
  ['Could this be a surprise for someone?'], ['What would you call this photograph?'], ['What is the funniest detail in this photo?'],
  ['What would you do if you worked in this supermarket?'], ['What do you think the guitarist is feeling?'], ['What might happen if more people join him?'],
  ['Would you like to perform in a public place?'],
  ['What do you think the worker will do after the song?'], ['Why are the customers smiling?'], ['Do you think the guitarist is nervous? Why?'],
  ['What would the supermarket manager say?'], ['How many people do you think will see the video later?'], ['What is the girl going to do with the video?'],
  ['Is this a planned event or a surprise? Why do you think so?'], ['What could the people in the photo be celebrating?'],
  ['If this photo had sound, what would you hear?'], ['Which person in the photo looks the happiest?'], ['What comment would you write under this video?'],
  ['Would you dance like the supermarket worker? Why or why not?'], ['Do you think the guitarist knows the worker? How?'],
  ['What do you think happened when the song finished?'], ['Is a supermarket a good place for a concert? Why?'], ['What would make this moment even better?'],
  ['What instrument would you play in a supermarket?'], ['Would your family do something like this? Why?'],
  ['What will the customers tell their friends at home?'], ['What is the most surprising thing in this photo?']
].map((x, i) => ({ id: 'w' + (i + 1), q: x[0], ua: x[1] || '', primary: i < 5 }));

/* ── VOCABULARY · Creative Moments (Lesson 37 revision) ──
   o[0] — правильна відповідь (позиції перемішуються в уроці) */
const V = (id, f, tag, s, o, expl, follow, img, extra) => Object.assign({ id, f, tag, s, o, expl, follow, img }, extra || {});
B.vocab = [
  V('v1', 'choose', 'lost track of time', 'Mia started painting at 4 p.m. Suddenly, she looked at the clock. It was already midnight!\nShe completely __________.', ['lost track of time', 'stopped being creative'], 'She didn’t notice how much time had passed.', 'When did you last lose track of time?', 'l37-mia-painting'),
  V('v2', 'choose', 'fully locked in', 'Leo was concentrating so hard on his game that he didn’t hear anyone talking to him.\nHe was __________.', ['fully locked in', 'mentally recharged'], 'He was concentrating completely.', 'What activity makes you feel fully locked in?', 'l37-leo-gaming'),
  V('v3', 'choose', 'ideas just poured out', 'Mia opened her sketchbook and immediately thought of twenty different designs.\nHer __________.', ['ideas just poured out', 'ideas disappeared'], 'She had many ideas very quickly.', 'Do you usually have ideas quickly or slowly?', 'mia-room'),
  V('v4', 'choose', 'mentally recharged', 'After a stressful week, Leo spent an hour playing the guitar. Afterwards, he felt fresh and relaxed.\nHe felt __________.', ['mentally recharged', 'pushed to his limit'], 'His mind felt rested and ready again.', 'What helps you feel mentally recharged?', 'l37-leo-guitar'),
  V('v5', 'choose', 'hands-on', 'The students didn’t just watch a video about photography. They took cameras and practised outside.\nIt was a __________ activity.', ['hands-on', 'theory-only'], 'They learned by doing something themselves.', 'Do you enjoy hands-on activities?', 'l37-photography'),
  V('v6', 'choose', 'time flies', 'We started playing at 5 p.m. It’s already 8 p.m.!\nWhich expression fits?', ['Time flies.', 'Time stands still.'], 'Three hours passed very quickly.', 'When does time fly for you?'),
  V('v7', 'choose', 'fully present', 'Maya put her phone away and focused on every moment of the concert.\nShe was __________.', ['fully present', 'completely distracted'], 'She paid attention to what was happening right now.', 'When is it hard for you to be fully present?'),
  V('v8', 'choose', 'in the zone', 'Everything felt easy during the basketball match. Ethan was playing better than ever.\nHe was __________.', ['in the zone', 'out of ideas'], 'He was doing it really well with complete focus.', 'When are you in the zone?'),
  V('v9', 'choose', 'get in your creative bag', 'We need an original idea for this photography competition.\nLet’s __________.', ['get in our creative bag', 'stop using our imagination'], 'Let’s start using our creativity (informal).', 'What do you do when you need a creative idea?'),
  V('v10', 'choose', 'pushed to your limit', 'The final level was extremely difficult. I used every skill I had to complete it.\nI was __________.', ['pushed to my limit', 'mentally recharged'], 'I was challenged as much as I could handle.', 'When were you pushed to your limit?'),
  /* додаткові варіації — по три на кожен вираз */
  V('v11', 'complete', 'time flies', 'We played board games all evening. When Mum said “Bedtime!”, we were shocked.\n__________ when you’re having fun!', ['Time flies', 'Time stands still'], 'The evening passed very quickly.', 'What activity makes time fly for you?'),
  V('v12', 'match', 'time flies', 'The summer holidays felt so short this year. It feels like they started yesterday!', ['Time flies.', 'I was pushed to my limit.', 'I felt mentally recharged.'], 'The holidays passed very quickly.', 'Which holiday went by too fast?'),
  V('v13', 'explain', 'time flies', 'Explain “time flies” in your own words. When does time fly for you?', ['Time passes very quickly — usually when you enjoy something.'], 'Accept any clear explanation + example.', null),
  V('v14', 'complete', 'fully locked in', 'Zoe was solving a very hard puzzle. She didn’t even hear the doorbell.\nShe was __________.', ['fully locked in', 'mentally recharged'], 'She was completely focused.', 'Can you study with music, or do you lose focus?'),
  V('v15', 'match', 'fully locked in', 'In the last minute of the match, the goalkeeper didn’t look at the crowd at all — only at the ball.', ['He was fully locked in.', 'He got in his creative bag.', 'Time flies.'], 'He was completely focused on the ball.', 'What distracts you most when you need to focus?'),
  V('v16', 'personal', 'fully locked in', 'Tell us about a time you were fully locked in. What were you doing?', ['I was fully locked in when I…'], 'Any true personal example is great.', null),
  V('v17', 'complete', 'fully present', 'At Grandma’s birthday dinner, Leo left his phone in his bag. He wanted to be __________.', ['fully present', 'pushed to his limit'], 'He wanted to give all his attention to the moment.', 'Where would you like to be fully present?'),
  V('v18', 'match', 'fully present', 'Mia sat by the sea, listened to the waves and didn’t think about homework at all.', ['She was fully present.', 'She was pushed to her limit.', 'It was hands-on.'], 'She enjoyed the moment right now.', 'What helps you forget about worries?'),
  V('v19', 'explain', 'fully present', 'What’s the difference between “fully present” and “fully locked in”?', ['Fully present = attention on the moment and the people around you. Fully locked in = completely focused on one task.'], 'Both are about attention; “locked in” is about a task.', null),
  V('v20', 'complete', 'in the zone', 'Ethan scored five baskets in a row. Every shot felt easy.\nHe was __________.', ['in the zone', 'out of ideas'], 'He was doing it very well with total focus.', 'What were you doing the last time you were in the zone?'),
  V('v21', 'match', 'in the zone', 'The guitarist closed his eyes and played his best solo ever. Everything felt natural.', ['He was in the zone.', 'Time stands still.', 'He felt mentally recharged.'], 'He played perfectly with complete focus.', 'Can you get in the zone when people are watching?'),
  V('v22', 'personal', 'in the zone', 'When are you in the zone? Give a personal example.', ['I’m in the zone when I…'], 'Any true personal example is great.', null),
  V('v23', 'complete', 'lost track of time', 'Leo was building a cardboard city. When he looked outside, it was already dark!\nHe __________.', ['lost track of time', 'felt mentally recharged'], 'He didn’t notice how much time had passed.', 'What makes you lose track of time?'),
  V('v24', 'match', 'lost track of time', 'Daniel was practising his song and forgot about dinner. He didn’t notice that two hours had passed.', ['He lost track of time.', 'He was fully present.', 'It was hands-on.'], 'He didn’t notice the time passing.', 'Is losing track of time good or bad? Why?'),
  V('v25', 'personal', 'lost track of time', 'When did you last lose track of time? What were you doing?', ['I lost track of time when I…'], 'Any true personal example is great.', null),
  V('v26', 'complete', 'ideas just poured out', 'Leo sat down to write a song. In ten minutes he had a chorus and two verses.\nThe __________.', ['ideas just poured out', 'words got stuck'], 'Lots of ideas came quickly and easily.', 'Where do you get your best ideas?'),
  V('v27', 'match', 'ideas just poured out', 'Mia put on some music and suddenly she had plans for ten new T-shirt designs.', ['Her ideas just poured out.', 'She was pushed to her limit.', 'She was fully present.'], 'Many ideas came very quickly.', 'What helps your ideas pour out?'),
  V('v28', 'explain', 'ideas just poured out', 'Explain “ideas just poured out”. Why do you think we use the verb “pour”?', ['Many ideas came quickly and easily — like water pouring from a bottle.'], 'Look for the picture of water flowing fast.', null),
  V('v29', 'complete', 'hands-on', 'In science, we didn’t just read about volcanoes — we built one and made it erupt!\nIt was a very __________ lesson.', ['hands-on', 'boring'], 'They learned by doing it themselves.', 'Which school subject should be more hands-on?'),
  V('v30', 'match', 'hands-on', 'At the cooking workshop, everyone made their own pizza dough. Which expression describes the workshop?', ['It was hands-on.', 'It was in the zone.', 'Time stands still.'], 'Everyone practised and did it themselves.', 'What would you like to learn in a hands-on way?'),
  V('v31', 'personal', 'hands-on', 'What’s the best hands-on activity you’ve ever done?', ['The best hands-on activity was…'], 'Any true personal example is great.', null),
  V('v32', 'complete', 'get in your creative bag', 'The school needs a poster for the photo competition by tomorrow. Mia says, “OK, team — let’s __________!”', ['get in our creative bag', 'lose track of time'], 'Let’s use our creativity now (informal).', 'What creative project would you like to do?'),
  V('v33', 'match', 'get in your creative bag', 'Leo has an empty box, some tape and markers. He wants to make something cool for his little sister. He decides to…', ['get in his creative bag.', 'be pushed to his limit.', 'be fully present.'], 'He starts using his imagination (informal).', 'What can you make from a cardboard box?'),
  V('v34', 'explain', 'get in your creative bag', '“Get in your creative bag” is informal. Would you use it with friends or in a formal email? Why?', ['With friends — it’s informal slang, not for formal writing.'], 'Informal expressions are for friends and chats.', null),
  V('v35', 'complete', 'mentally recharged', 'After a long exam week, Maya spent Sunday in the park with her dog. On Monday she felt __________.', ['mentally recharged', 'pushed to her limit'], 'She felt fresh and ready again.', 'How do you recharge after exams?'),
  V('v36', 'match', 'mentally recharged', 'Ethan slept well, listened to his favourite music and went for a walk. Now his head feels clear again.', ['He feels mentally recharged.', 'He lost track of time.', 'His ideas just poured out.'], 'His mind is rested and ready.', 'What music recharges you?'),
  V('v37', 'personal', 'mentally recharged', 'What helps you feel mentally recharged after school?', ['I feel mentally recharged when I…'], 'Any true personal example is great.', null),
  V('v38', 'complete', 'pushed to your limit', 'The mountain hike was ten hours long and very steep. By the end, we were all __________.', ['pushed to our limits', 'fully present'], 'It was as hard as we could handle. (we → pushed to our limits)', 'What’s the hardest physical thing you’ve done?'),
  V('v39', 'match', 'pushed to your limit', 'The photo competition had a 24-hour deadline. Mia worked all day and all night to finish her project.', ['She was pushed to her limit.', 'She felt mentally recharged.', 'Time stands still.'], 'She was challenged as much as she could handle.', 'Do you work better with a deadline?'),
  V('v40', 'explain', 'pushed to your limit', 'Is being pushed to your limit always a bad thing? Explain your answer.', ['Not always — a challenge can help you grow, but you also need rest.'], 'Any reasoned answer is good.', null)
];
B.vocab.forEach((t, i) => { t.primary = i < 5; });

/* ── READING · A Concert in Aisle Seven ──
   src — номер речення тексту, де є відповідь (для розподілу читання) */
B.reading = [
  ['Who is the boy playing the guitar?', 'Emma’s younger brother, Daniel.', 0],
  ['Why did they organise the concert?', 'It was their grandfather’s seventieth birthday.', 3],
  ['Who wrote the song?', 'Daniel wrote it.', 5],
  ['Who is the man dancing near the fruit?', 'Their grandfather.', 9],
  ['What was Daniel’s favourite moment?', 'Seeing his grandfather smile.', 12],
  ['How old is Daniel?', 'Sixteen.', 1],
  ['Where does his grandfather work?', 'At the supermarket.', 4],
  ['How long has Grandpa worked there?', 'Twenty years.', 4],
  ['How long did Daniel spend writing the song?', 'Two weeks.', 6],
  ['Who recorded the performance?', 'Lucy.', 8],
  ['How is Lucy related to Daniel?', 'She is his cousin.', 8],
  ['How popular did the video become?', 'It received thousands of views overnight.', 11],
  ['What happened when Daniel got in the zone?', 'His ideas just poured out.', 7],
  ['Why did Grandpa forget he was at work?', 'He was very happy.', 10],
  ['What does “fully present” mean in this story?', 'Everyone was focused on the special moment.', 13],
  ['Was Daniel more excited about the views or his grandfather’s reaction?', 'His grandfather’s reaction.', 12],
  ['What was the birthday present?', 'A song written by Daniel.', 5],
  ['Which detail shows that Daniel loves music?', 'He forgets about everything when he plays.', 2],
  ['True or false? Daniel is Emma’s older brother.', 'False — he is her younger brother.', 0, 'tf'],
  ['True or false? Grandpa was celebrating his seventieth birthday.', 'True.', 3, 'tf'],
  ['True or false? Daniel wrote the song in one evening.', 'False — he spent two weeks on it.', 6, 'tf'],
  ['True or false? Lucy is Daniel’s sister.', 'False — she is his cousin.', 8, 'tf'],
  ['True or false? The video got only a few views.', 'False — thousands of views overnight.', 11, 'tf'],
  ['True or false? Grandpa remembered he was at work the whole time.', 'False — he completely forgot.', 10, 'tf'],
  ['True or false? The concert happened last Saturday.', 'True.', 3, 'tf'],
  ['True or false? Daniel’s favourite part was the number of views.', 'False — it was Grandpa’s smile.', 12, 'tf'],
  ['In “he often forgets about everything”, who is “he”?', 'Daniel.', 2, 'ref'],
  ['“Our grandfather has worked at this supermarket.” Whose grandfather is it?', 'Emma and Daniel’s (their family’s).', 4, 'ref'],
  ['“He spent two weeks working on it.” What is “it”?', 'The song — the birthday present.', 6, 'ref'],
  ['Why do you think the concert was in the supermarket, not at home?', 'Because Grandpa works there — it was a surprise at his work.', 4, 'inf'],
  ['How do you think Grandpa felt during the song?', 'Very happy and surprised.', 10, 'inf'],
  ['Who knew about the surprise before it happened?', 'Daniel and his friends (they organised it), and probably Lucy.', 3, 'inf'],
  ['Which Lesson 37 expressions can you find in the story?', 'time flies, in the zone, ideas just poured out, fully present.', 7, 'vocab'],
  ['What does “time flies” tell us about Daniel when he plays?', 'He enjoys it so much that time passes quickly.', 2, 'vocab'],
  ['Who is Emma Brooks?', 'The photographer — Daniel’s older sister.', 0, 'inf'],
  ['Where exactly did Grandpa dance?', 'Next to the fruit section.', 9],
  ['What did Daniel and his friends decide to organise?', 'A surprise for their grandfather.', 3],
  ['How many years older than Daniel is Grandpa?', '54 years (70 − 16).', 1, 'inf'],
  ['Which sentence shows that the moment was special for everyone?', '“For those few minutes, everyone was fully present.”', 13],
  ['Do you think Daniel will write another song? Why?', 'Open answer — any reasoned idea.', 12, 'inf'],
  ['True or false? Emma took the photo.', 'True — she is the photographer.', 0, 'tf']
].map((x, i) => ({ id: 'r' + (i + 1), q: x[0], a: x[1], src: x[2], f: x[3] || 'q', primary: i < 5 }));

/* ── GRAMMAR · The Caption Challenge ──
   cut   — Sentence Cutter (Round 1): rm — слова, які треба прибрати; main — головне дієслово (його видаляти не можна)
   fix   — Fix the Caption (Round 2): o[0] — правильна форма
   error — Find the Mistake: wrong — індекс неправильного слова */
const words = s => s.split(' ');
const cut = (id, s, kind, main, img, primary) => {
  const w = words(s); const i = w.findIndex(x => /^(who|which|that)$/i.test(x));
  return { id, f: 'cut', kind, w, rm: [i, i + 1], main: w.lastIndexOf(main), img, primary: !!primary,
    ans: w.filter((_, k) => k !== i && k !== i + 1).join(' ') };
};
const fix = (id, q, o, kind, expl, img, primary) => ({ id, f: 'fix', q, o, kind, expl, img, primary: !!primary });
const err = (id, s, wrong, fixW, kind, img) => { const w = words(s); const full = w.map((x, k) => k === wrong ? fixW : x).join(' ');
  return { id, f: 'fix', sub: 'error', w, wrong, fix: fixW, full, kind, img, expl: kind === 'active' ? 'The person does the action → -ING.' : 'Someone did the action to it → V3.' }; };

B.grammar = [
  /* ROUND 1 — PRIMARY (порядок відповідає таблиці розподілу для 5 учнів) */
  cut('gc1', 'The girl who is painting the cat is my sister.', 'active', 'is', 'cat-model', 1),
  cut('gc2', 'The portrait that was painted by the girl looks amazing.', 'passive', 'looks', 'cat-model', 1),
  cut('gc3', 'The teenagers who are building the castle are best friends.', 'active', 'are', 'cardboard-castle', 1),
  cut('gc4', 'The crown that was made from cardboard looks surprisingly good.', 'passive', 'looks', 'cardboard-castle', 1),
  cut('gc5', 'The girl who is riding the bicycle is an artist.', 'active', 'is', 'bicycle-art', 1),
  /* ROUND 2 — PRIMARY */
  fix('gf1', 'The picture ___ by the girl is beautiful.', ['painted', 'painting'], 'passive', 'The girl painted the picture. The picture receives the action.', 'cat-model', 1),
  fix('gf2', 'The cat ___ a red bow tie looks bored.', ['wearing', 'worn'], 'active', 'The cat is wearing the bow tie.', 'cat-model', 1),
  fix('gf3', 'The castle ___ from cardboard is huge.', ['built', 'building'], 'passive', 'The teenagers built the castle.', 'cardboard-castle', 1),
  fix('gf4', 'The boy ___ a cardboard crown is the king.', ['wearing', 'worn'], 'active', 'The boy wears the crown himself.', 'cardboard-castle', 1),
  fix('gf5', 'The colourful lines ___ by the bicycle wheels look incredible.', ['created', 'creating'], 'passive', 'The bicycle wheels created the lines.', 'bicycle-art', 1),
  /* ADDITIONAL — Active transformations */
  cut('gc6', 'The boy who is holding the camera is Leo.', 'active', 'is', 'cast-leo'),
  cut('gc7', 'The girl who is recording the concert is Lucy.', 'active', 'is', 'supermarket'),
  cut('gc8', 'The people who are watching the performance are smiling.', 'active', 'are', 'supermarket'),
  cut('gc9', 'The man who is dancing near the fruit is Grandpa.', 'active', 'is', 'supermarket'),
  cut('gc10', 'The students who are designing T-shirts look excited.', 'active', 'look'),
  cut('gc11', 'The artist who is working near the window is Mia.', 'active', 'is', 'cast-mia'),
  cut('gc12', 'The teenagers who were carrying the boxes looked tired.', 'active', 'looked', 'cardboard-castle'),
  cut('gc13', 'The girl who is mixing the colours is very creative.', 'active', 'is', 'bicycle-art'),
  cut('gc14', 'The photographer who is standing near the door is ready.', 'active', 'is'),
  cut('gc15', 'The boy who is playing music looks confident.', 'active', 'looks', 'supermarket'),
  /* ADDITIONAL — Passive transformations */
  cut('gc16', 'The photo that was taken by Leo went viral.', 'passive', 'went', 'cast-leo'),
  cut('gc17', 'The song that was recorded yesterday sounds amazing.', 'passive', 'sounds', 'supermarket'),
  cut('gc18', 'The T-shirt that was designed by Mia is colourful.', 'passive', 'is', 'cast-mia'),
  cut('gc19', 'The video that was filmed by Lucy became popular.', 'passive', 'became', 'supermarket'),
  cut('gc20', 'The pictures that were drawn by the students are beautiful.', 'passive', 'are'),
  cut('gc21', 'The castle that was built by the teenagers is impressive.', 'passive', 'is', 'cardboard-castle'),
  cut('gc22', 'The ideas that were shared in class were interesting.', 'passive', 'were'),
  cut('gc23', 'The microphone that was used during the concert was expensive.', 'passive', 'was'),
  cut('gc24', 'The painting that was created with a bicycle is unusual.', 'passive', 'is', 'bicycle-art'),
  cut('gc25', 'The crown that was worn by the boy was made of cardboard.', 'passive', 'was', 'cardboard-castle'),
  /* ADDITIONAL — Find the mistake */
  err('ge1', 'The girl painted a portrait is my friend.', 2, 'painting', 'active', 'cat-model'),
  err('ge2', 'The song writing by Daniel is beautiful.', 2, 'written', 'passive', 'supermarket'),
  err('ge3', 'The boy worn a crown is laughing.', 2, 'wearing', 'active', 'cardboard-castle'),
  err('ge4', 'The picture creating by Mia looks amazing.', 2, 'created', 'passive', 'cast-mia'),
  err('ge5', 'The teenagers built a castle are my classmates.', 2, 'building', 'active', 'cardboard-castle'),
  /* ADDITIONAL — Fix the caption (photos from this lesson) */
  fix('gf6', 'The guests ___ the ceremony from their chairs look calm.', ['enjoying', 'enjoyed'], 'active', 'The guests are enjoying the ceremony — they do the action.', 'wedding-dinosaur'),
  fix('gf7', 'The dog ___ in the pool looks very happy.', ['swimming', 'swum'], 'active', 'The dog is swimming — it does the action.', 'pool-party'),
  fix('gf8', 'The customers ___ the concert started clapping.', ['watching', 'watched'], 'active', 'The customers are watching — they do the action.', 'supermarket'),
  fix('gf9', 'The woman ___ a newspaper doesn’t look surprised.', ['reading', 'read'], 'active', 'Grandma is reading the newspaper herself.', 'pool-party'),
  fix('gf10', 'The boy ___ the guitar on the flamingo is laughing.', ['playing', 'played'], 'active', 'The boy is playing the guitar — he does the action.', 'pool-party'),
  fix('gf11', 'The photographer ___ a dinosaur costume is very professional.', ['wearing', 'worn'], 'active', 'The photographer is wearing the costume.', 'wedding-dinosaur'),
  fix('gf12', 'The flowers ___ around the arch are white roses.', ['arranged', 'arranging'], 'passive', 'Someone arranged the flowers — they receive the action.', 'wedding-dinosaur'),
  fix('gf13', 'The presents ___ into the pool are getting wet.', ['thrown', 'throwing'], 'passive', 'Someone threw the presents into the pool.', 'pool-party'),
  fix('gf14', 'The cake ___ by the girl looks delicious.', ['held', 'holding'], 'passive', 'The girl holds the cake — the cake receives the action.', 'pool-party'),
  fix('gf15', 'The video ___ in the supermarket went viral.', ['filmed', 'filming'], 'passive', 'Lucy filmed the video.', 'supermarket'),
  fix('gf16', 'The photos ___ by the dinosaur are amazing.', ['taken', 'taking'], 'passive', 'The dinosaur took the photos.', 'wedding-dinosaur'),
  fix('gf17', 'The bow tie ___ by the cat is red.', ['worn', 'wearing'], 'passive', 'The cat wears the bow tie — the bow tie receives the action.', 'cat-model')
];

/* ── SPEAKING · Everyone Has a Theory (wedding dinosaur) ── */
B.speaking = [
  ['Who is the person wearing the dinosaur costume?', 'Хто ця людина в костюмі динозавра?'],
  ['Why is the photographer wearing this costume?', 'Чому фотограф у цьому костюмі?'],
  ['Why aren’t the guests surprised?', 'Чому гості не здивовані?'],
  ['What happened before this photo was taken?', 'Що сталося до того, як зробили це фото?'],
  ['What will happen after the wedding?', 'Що станеться після весілля?'],
  ['Who do you think chose the costume?'], ['Would you hire a photographer like this?'], ['What are the guests thinking?'],
  ['What might the photographs taken by this photographer look like?'], ['How would you react if you were the groom?'],
  ['What could be the story behind this wedding?'], ['What is the funniest detail in the photo?'], ['What might the photographer say to the couple?'],
  ['Would this photograph become popular online?'], ['What would be a good title for this picture?'], ['What do you think the bride is thinking?'],
  ['What other costume would make this scene funny?'], ['What might happen if the photographer starts dancing?'],
  ['What do you think the bride said when she saw the dinosaur?'], ['Is the person in the costume a real photographer? Why do you think so?'],
  ['How long do you think the photographer will wear the costume?'], ['What music do you think is playing at this wedding?'],
  ['Would you like a funny photo like this at your own celebration? Why?'], ['What would the wedding photo album look like?'],
  ['Who are the people sitting behind the couple?'], ['What will the couple tell their children about this day?'],
  ['Why do you think the couple is smiling, not angry?'], ['What would happen if it started raining?'], ['Could this be a bet or a promise? Explain.'],
  ['What should the dinosaur photographer do next?'], ['Describe the person standing next to the bride.'], ['Which detail in the photo do you notice first?'],
  ['Which animal costume would be even funnier? Why?'], ['What do you think the guests posted online?'], ['If you were a guest, what would you ask the dinosaur?'],
  ['What makes a wedding photo special?'], ['Is this photographer creative or crazy? Why?'], ['What might the photographer’s business card say?'],
  ['How do you think the photographer got the job?'], ['What will the wedding cake look like at this wedding?']
].map((x, i) => ({ id: 's' + (i + 1), q: x[0], ua: x[1] || '', primary: i < 5 }));
})();
