/* ═══════════════════════════════════════════════════════════════
   LESSON 19 · БАНКИ ЗАВДАНЬ (стабільні id — не змінювати після публікації)
   type: open — усна відповідь із прикладом (не оцінюється автоматично)
         guess — усна відповідь з правильною відповіддю (Reveal Answer)
         mc — варіанти · tf — True / False · gap — пропуск (кілька варіантів через |)
         fix — знайти помилку (bad — номер слова) · rw — переказати речення (кілька правильних варіантів)
   lvl 1–3 — складність · len 1–3 — орієнтовна довжина відповіді
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const id = (p, i) => p + String(i + 1).padStart(2, '0');

/* ── Warm-up · 12 питань (приклад + follow-up) ── */
const warmup = [
  ['What’s the first thing you do on Saturday morning?', 'I usually check my messages and watch a few funny videos.', 'Is that a good habit? Why?'],
  ['How often do you check your phone before breakfast?', 'I check it once or twice — mostly the weather and messages.', 'What do you check first?'],
  ['Which app takes most of your time?', 'Probably YouTube. I watch a lot of gaming videos.', 'Do you think you spend too much time on it?'],
  ['Have you ever forgotten something because of your phone?', 'Yes, once I forgot my homework because I was chatting with friends.', 'What happened next?'],
  ['What usually makes you lose track of time?', 'Short videos. One video becomes twenty very quickly.', 'How do you stop?'],
  ['Do you watch short videos every day?', 'Yes, but only in the evening after my homework.', 'Which videos do you like most?'],
  ['What do you usually do with your friends at weekends?', 'We play football or go to the shopping centre.', 'Do you use your phones when you are together?'],
  ['Do you prefer staying at home or going outside?', 'I prefer going outside when the weather is nice.', 'What is your favourite place to go?'],
  ['When do you usually put your phone away?', 'I put it away when I go to bed — or at least I try!', 'Is it easy or difficult for you?'],
  ['What makes a perfect Saturday for you?', 'Sleeping late, meeting friends and watching a good film.', 'Do you need your phone for a perfect Saturday?'],
  ['How often do you watch more videos than you planned?', 'Quite often. I plan five minutes and watch for an hour.', 'How do you feel after that?'],
  ['What would you do on a Saturday without the Internet?', 'I would ride my bike and play board games with my family.', 'Would it be a good day or a boring day?']
].map((r, i) => ({ id: id('wu', i), type: 'open', q: r[0], pa: r[1], fu: r[2], lvl: i % 3 === 2 ? 2 : 1, len: 2 }));

/* ── Digital Habits · 25 карток (Complete · Guess · Choose · Explain · Give Advice · Find the Mistake) ── */
const vocab = [
  { type: 'gap', task: 'Complete', q: 'Leo opened one video and couldn’t stop watching. He got ___.', a: ['sucked in'], word: 'sucked', why: '“Get sucked in” — you can’t stop doing something.', lvl: 1, len: 1 },
  { type: 'guess', task: 'Guess', q: 'Leo feels bad after wasting two hours online. What does he have?', a: 'scroll guilt', word: 'guilt', why: 'The bad feeling after too much scrolling.', lvl: 1, len: 1 },
  { type: 'mc', task: 'Choose', q: 'New notifications keep appearing on Leo’s screen. They ___.', o: ['pop up', 'zone out', 'binge-watch'], a: 'pop up', word: 'popup', why: 'Something that suddenly appears on a screen pops up.', lvl: 1, len: 1 },
  { type: 'guess', task: 'Explain', q: 'Leo watched seven episodes of his favourite series in one day. What did he do?', a: 'He binge-watched a series.', word: 'binge', why: 'Many episodes one after another = binge-watching.', lvl: 1, len: 2 },
  { type: 'open', task: 'Give Advice', q: 'Leo’s phone is distracting him. Give him advice. Use “switch”.', pa: 'He should switch it off.', word: 'switch', lvl: 1, len: 2 },
  { type: 'gap', task: 'Complete', q: 'Leo’s alarm started ringing. It went ___.', a: ['off'], word: 'gooff', why: 'Phones and alarms “go off”.', lvl: 1, len: 1 },
  { type: 'guess', task: 'Guess', q: 'Leo gets a new notification every few minutes. What happens to him?', a: 'He keeps getting pinged.', word: 'pinged', lvl: 2, len: 2 },
  { type: 'guess', task: 'Guess', q: 'Leo is looking at the screen, but he isn’t paying attention. What is he doing?', a: 'He is zoning out.', word: 'zone', lvl: 1, len: 2 },
  { type: 'mc', task: 'Choose', q: 'Leo wants to film everything and post it online. He wants to ___.', o: ['turn it into content', 'tune it out', 'mute ads'], a: 'turn it into content', word: 'content', lvl: 2, len: 1 },
  { type: 'gap', task: 'Complete', q: 'Leo turned off the sound of the ad. He ___ the ad.', a: ['muted'], word: 'mute', lvl: 1, len: 1 },
  { type: 'guess', task: 'Explain', q: 'Leo wants to stay connected to his phone and the internet all day. Which expression describes this?', a: 'He wants to stay plugged in.', word: 'plugged', lvl: 2, len: 2 },
  { type: 'open', task: 'Give Advice', q: 'Leo’s post got only three likes. He is very upset. Give him advice.', pa: 'He shouldn’t freak out over likes.', word: 'freak', lvl: 2, len: 2 },
  { type: 'guess', task: 'Guess', q: 'A YouTuber talked about a product in her video so that people would buy it. What did she do?', a: 'The YouTuber plugged it.', word: 'plug', lvl: 2, len: 2 },
  { type: 'gap', task: 'Complete', q: 'Leo can’t stop thinking about a negative comment. It got inside his ___.', a: ['head'], word: 'head', lvl: 1, len: 1 },
  { type: 'guess', task: 'Guess', q: 'An annoying ad is playing, but Leo ignores it. What does he do?', a: 'He tunes it out.', word: 'tune', lvl: 2, len: 2 },
  { type: 'open', task: 'Give Advice', q: 'Leo has been online all day and needs a break. Give him advice.', pa: 'He should switch off for a while.', word: 'switchoff', lvl: 2, len: 2 },
  { type: 'fix', task: 'Find the Mistake', q: 'Leo got sucked on by a funny video.', bad: 3, a: 'Leo got sucked in by a funny video.', word: 'sucked', lvl: 2, len: 2 },
  { type: 'fix', task: 'Find the Mistake', q: 'My phone went out in the middle of the lesson.', bad: 3, a: 'My phone went off in the middle of the lesson.', word: 'gooff', lvl: 2, len: 2 },
  { type: 'open', task: 'Explain', q: 'What is the difference between “switch it off” and “switch off”?', pa: '“Switch it off” = turn off a device. “Switch off” = relax and stop thinking about work or screens.', word: 'switchoff', lvl: 3, len: 3 },
  { type: 'mc', task: 'Choose', q: 'Mia ___ the group chat, so she could study in peace.', o: ['muted', 'plugged', 'binge-watched'], a: 'muted', word: 'mute', lvl: 1, len: 1 },
  { type: 'open', task: 'Give Advice', q: 'Your friend gets pinged every two minutes while doing homework. Give advice.', pa: 'You should mute the group chat and switch off notifications until you finish.', word: 'pinged', lvl: 2, len: 3 },
  { type: 'fix', task: 'Find the Mistake', q: 'I binge-watched one episode last night.', bad: 2, a: 'I binge-watched five episodes last night.', why: 'You can’t binge-watch only one episode!', word: 'binge', lvl: 3, len: 2 },
  { type: 'gap', task: 'Complete', q: 'When the teacher was explaining the rule, I ___ out and missed everything.', a: ['zoned'], word: 'zone', lvl: 2, len: 1 },
  { type: 'guess', task: 'Guess', q: 'Every time something funny happens, Sam films it and posts it. What does he do?', a: 'He turns it into content.', word: 'content', lvl: 2, len: 2 },
  { type: 'fix', task: 'Find the Mistake', q: 'A strange window popped on my screen.', bad: 3, a: 'A strange window popped up on my screen.', word: 'popup', lvl: 2, len: 2 }
].map((t, i) => Object.assign({ id: id('vc', i) }, t));

/* ── Two Future Diaries · 24 питання (d — щоденник, s — номер речення для підказки «Listen again») ── */
const listening = [
  { type: 'guess', q: 'How long was Leo scrolling in Timeline A?', a: 'Almost three hours.', d: 'a', s: 0, hint: 'Listen to the start of Leo’s diary.', lvl: 1, len: 1 },
  { type: 'tf', q: 'In Timeline A, Mia was angry and refused to meet Leo again.', a: 'False', why: 'She was worried and offered to meet him the next day.', d: 'a', s: 5, lvl: 1, len: 1 },
  { type: 'guess', q: 'What did Leo do with his notifications in Timeline B?', a: 'He switched off most of them.', d: 'b', s: 0, lvl: 1, len: 1 },
  { type: 'guess', q: 'Name two activities Leo did in Timeline B.', a: 'He played basketball and later watched two episodes at home.', d: 'b', s: 2, lvl: 2, len: 2 },
  { type: 'guess', q: 'When will Mia invite Leo again?', a: 'Next weekend (the following weekend).', d: 'b', s: 6, lvl: 1, len: 1 },
  { type: 'guess', q: 'How did Leo feel after missing the meeting?', a: 'Disappointed — and guilty about scrolling (scroll guilt).', d: 'a', s: 2, lvl: 2, len: 2 },
  { type: 'guess', q: 'What made Leo lose track of time?', a: 'Scrolling and constant notifications — his phone kept pinging.', d: 'a', s: 1, lvl: 2, len: 2 },
  { type: 'guess', q: 'What did Leo originally plan to watch?', a: 'Just one video.', d: 'a', s: 3, lvl: 1, len: 1 },
  { type: 'guess', q: 'Where did Leo meet Mia in Timeline B?', a: 'At the park.', d: 'b', s: 1, lvl: 1, len: 1 },
  { type: 'guess', q: 'How did Leo feel in Timeline B?', a: 'Relaxed.', d: 'b', s: 3, lvl: 1, len: 1 },
  { type: 'tf', q: 'In Timeline B, Leo completely stopped using his phone.', a: 'False', why: 'He used his phone, but he didn’t lose the whole day.', d: 'b', s: 4, lvl: 2, len: 1 },
  { type: 'guess', q: 'What is Mia’s main message in Timeline B?', a: 'You don’t have to stop using your phone completely to enjoy life.', d: 'b', s: 7, lvl: 3, len: 2 },
  { type: 'guess', q: 'What time did Leo and Mia plan to meet?', a: 'At noon — twelve o’clock.', d: 'a', s: 2, lvl: 1, len: 1 },
  { type: 'tf', q: 'In Timeline A, Mia hopes Leo is okay.', a: 'True', why: 'She said: “I just hope he’s okay.”', d: 'a', s: 8, lvl: 1, len: 1 },
  { type: 'guess', q: 'In Timeline A, when does Mia want to meet Leo?', a: 'Tomorrow.', d: 'a', s: 6, lvl: 1, len: 1 },
  { type: 'mc', q: 'Which word describes Mia in Timeline A?', o: ['worried', 'bored', 'angry'], a: 'worried', d: 'a', s: 5, lvl: 1, len: 1 },
  { type: 'tf', q: 'In Timeline B, Leo watched the episodes before he met Mia.', a: 'False', why: 'He watched two episodes later, at home.', d: 'b', s: 2, lvl: 2, len: 1 },
  { type: 'guess', q: 'How many episodes did Leo watch in Timeline B?', a: 'Two.', d: 'b', s: 2, lvl: 1, len: 1 },
  { type: 'guess', q: 'Who said “We can still have fun”? In which timeline?', a: 'Mia, in Timeline A.', d: 'a', s: 7, lvl: 2, len: 1 },
  { type: 'guess', q: 'Who said “I feel relaxed”? In which timeline?', a: 'Leo, in Timeline B.', d: 'b', s: 3, lvl: 1, len: 1 },
  { type: 'mc', q: 'What did Leo and Mia play in Timeline B?', o: ['basketball', 'football', 'tennis'], a: 'basketball', d: 'b', s: 2, lvl: 1, len: 1 },
  { type: 'open', q: 'What does Leo mean when he says “I didn’t lose the whole day”?', pa: 'He used his phone, but he still had time for his friends, basketball and his series.', d: 'b', s: 4, lvl: 3, len: 3 },
  { type: 'guess', q: 'What time are both voice diaries recorded?', a: 'At seven o’clock in the evening (7 PM).', hint: 'Look at the clock on the diary cards.', lvl: 1, len: 1 },
  { type: 'open', q: 'Which timeline was better for Leo? Why?', pa: 'Timeline B, because he met his friends and still watched his series.', lvl: 2, len: 3 }
].map((t, i) => Object.assign({ id: id('ls', i) }, t));

/* ── Report It! · 25 завдань (лише твердження — як в уроці 18) ── */
const grammar = [
  { type: 'gap', who: 'leo', say: 'I feel relaxed.', q: 'Leo said that he ___ relaxed.', a: ['felt'], why: 'feel → felt (one step back).', lvl: 1, len: 1 },
  { type: 'fix', task: 'Find the mistake', q: 'Mia said that she could met Leo the next day.', bad: 5, a: 'Mia said that she could meet Leo the next day.', why: 'After could we use the infinitive: could meet.', lvl: 2, len: 2 },
  { type: 'gap', who: 'leo', say: 'I’ve missed our meeting.', q: 'Leo said that he ___ their meeting.', a: ['had missed'], why: 'have missed → had missed.', lvl: 2, len: 1 },
  { type: 'mc', task: 'Choose the correct report', who: 'mia', say: 'I’ll invite Leo again next weekend.', q: 'Which report is correct?', o: ['Mia said she would invite Leo again the following weekend.', 'Mia said she will invite Leo again next weekend.', 'Mia said she would invited Leo the next weekend.'], a: 'Mia said she would invite Leo again the following weekend.', why: 'will → would · next weekend → the following weekend.', lvl: 2, len: 2 },
  { type: 'rw', task: 'Use “admitted”', who: 'leo', say: 'I spent too much time scrolling.', q: 'Leo admitted…', a: ['Leo admitted that he had spent too much time scrolling.', 'Leo admitted spending too much time scrolling.', 'Leo admitted having spent too much time scrolling.', 'Leo admitted that he spent too much time scrolling.'], why: 'admit + (that) + past perfect, or admit + -ing.', lvl: 3, len: 3 },
  { type: 'gap', who: 'mia', say: 'I am waiting at the park.', q: 'Mia said that she ___ at the park.', a: ['was waiting'], why: 'am waiting → was waiting.', lvl: 1, len: 1 },
  { type: 'gap', who: 'leo', say: 'I can finish my homework.', q: 'Leo said that he ___ finish his homework.', a: ['could'], why: 'can → could.', lvl: 1, len: 1 },
  { type: 'fix', task: 'Find the mistake', q: 'Leo said me that he was sorry.', bad: 2, a: 'Leo told me that he was sorry. / Leo said to me that he was sorry.', why: 'say + to + person, or tell + person (without “to”).', lvl: 2, len: 2 },
  { type: 'rw', task: 'Report it', who: 'leo', say: 'I watched a film yesterday.', q: 'Leo said that…', a: ['Leo said that he had watched a film the day before.', 'Leo said that he had watched a film the previous day.', 'Leo said that he watched a film the day before.'], why: 'watched → had watched · yesterday → the day before.', lvl: 3, len: 3 },
  { type: 'gap', who: 'mia', say: 'We had a great time!', q: 'Mia said that they ___ a great time.', a: ['had had|had'], why: 'had → had had (in speech, “had” is also accepted).', lvl: 2, len: 1 },
  { type: 'gap', who: 'leo', say: 'I am going to clean my room.', q: 'Leo said that he ___ going to clean his room.', a: ['was'], why: 'am going to → was going to.', lvl: 1, len: 1 },
  { type: 'fix', task: 'Find the mistake', q: 'Leo said that he would watched two episodes.', bad: 5, a: 'Leo said that he would watch two episodes.', why: 'After would we use the infinitive: would watch.', lvl: 2, len: 2 },
  { type: 'gap', who: 'mia', say: 'I’m worried about Leo.', q: 'Mia said that she ___ worried about Leo.', a: ['was'], lvl: 1, len: 1 },
  { type: 'rw', task: 'Report it', who: 'mia', say: 'I will call you tomorrow.', q: 'Mia said that…', a: ['Mia said that she would call me the next day.', 'Mia said that she would call me the following day.', 'Mia said she would call me the next day.'], why: 'will → would · tomorrow → the next day.', lvl: 3, len: 3 },
  { type: 'gap', who: 'leo', say: 'My phone keeps pinging.', q: 'Leo said that his phone ___ pinging.', a: ['kept'], why: 'keeps → kept.', lvl: 2, len: 1 },
  { type: 'mc', task: 'Choose the correct report', who: 'leo', say: 'I have switched off most notifications today.', q: 'Which report is correct?', o: ['Leo said he had switched off most notifications that day.', 'Leo said he has switched off most notifications today.', 'Leo said he had switch off most notifications that day.'], a: 'Leo said he had switched off most notifications that day.', why: 'have switched → had switched · today → that day.', lvl: 2, len: 2 },
  { type: 'gap', who: 'leo', say: 'I don’t want to miss the meeting.', q: 'Leo said that he ___ want to miss the meeting.', a: ['didn’t|did not'], why: 'don’t → didn’t.', lvl: 1, len: 1 },
  { type: 'fix', task: 'Find the mistake', q: 'Mia told that she was at the park.', bad: 1, a: 'Mia said that she was at the park. / Mia told Leo that she was at the park.', why: 'tell needs a person: told Leo.', lvl: 2, len: 2 },
  { type: 'gap', who: 'leo', say: 'I can’t find my keys.', q: 'Leo said that he ___ find his keys.', a: ['couldn’t|could not'], why: 'can’t → couldn’t.', lvl: 1, len: 1 },
  { type: 'rw', task: 'Report it', who: 'leo', say: 'I’m watching a new series.', q: 'Leo said that…', a: ['Leo said that he was watching a new series.'], why: 'am watching → was watching.', lvl: 2, len: 2 },
  { type: 'rw', task: 'Use “confessed”', who: 'leo', say: 'I ignored Mia’s messages.', q: 'Leo confessed…', a: ['Leo confessed that he had ignored Mia’s messages.', 'Leo confessed to ignoring Mia’s messages.', 'Leo confessed that he ignored Mia’s messages.'], why: 'confess + (that) + past perfect, or confess to + -ing.', lvl: 3, len: 3 },
  { type: 'mc', task: 'Choose the time word', who: 'mia', say: 'We are meeting here at twelve.', q: 'Mia said that they were meeting ___ at twelve.', o: ['there', 'here', 'where'], a: 'there', why: 'here → there.', lvl: 1, len: 1 },
  { type: 'gap', who: 'mia', say: 'I have never binge-watched a series.', q: 'Mia said that she ___ never binge-watched a series.', a: ['had'], why: 'have never → had never.', lvl: 2, len: 1 },
  { type: 'rw', task: 'Use “warned”', who: 'mia', say: 'You will be late!', q: 'Mia warned Leo…', a: ['Mia warned Leo that he would be late.'], why: 'warn + person + (that) + would.', lvl: 3, len: 2 },
  { type: 'gap', who: 'leo', say: 'I feel guilty now.', q: 'Leo said that he felt guilty ___.', a: ['then|at that moment'], why: 'now → then.', lvl: 2, len: 1 }
].map((t, i) => Object.assign({ id: id('gr', i) }, t));

/* ── Bonus Bank: питання й прохання (в уроці 18 їх не вчили — лише за бажанням, не рахуються) ── */
const bonus = [
  { who: 'mia', say: 'Are you coming to the park?', a: 'Mia asked Leo if (whether) he was coming to the park.' },
  { who: 'mia', say: 'Where are you?', a: 'Mia asked Leo where he was.' },
  { who: 'mia', say: 'Don’t be late!', a: 'Mia told Leo not to be late.' },
  { who: 'leo', say: 'Can you wait for me?', a: 'Leo asked Mia if she could wait for him.' },
  { who: 'mia', say: 'Please put your phone away.', a: 'Mia asked Leo to put his phone away.' },
  { who: 'leo', say: 'What time is it?', a: 'Leo asked what time it was.' }
].map((t, i) => Object.assign({ id: id('bn', i) }, t));

/* ── Choose Your Side · 24 дилеми ── */
const speaking = [
  ['No social media for a week', 'Only 15 minutes a day for a month', 'Which is easier?', 'I’d choose 15 minutes a day because I could still talk to my friends.'],
  ['Watch a series alone', 'Play sports with friends', 'Which would you choose on a Saturday?', 'I’d choose sports with friends because I can watch a series in the evening.'],
  ['Switch off all notifications', 'Keep only messages from friends', 'Which is better for you?', 'I would prefer to keep only messages from friends. I don’t want to miss important plans.'],
  ['Take photos of everything', 'Enjoy the moment without photos', 'Which do you prefer?', 'For me, the best option is to enjoy the moment. I can take one or two photos at the end.'],
  ['A phone-free morning', 'A phone-free evening', 'Which would help you more?', 'I’d choose a phone-free evening because I sleep better without my phone.'],
  ['A day without Wi-Fi', 'A day without videos', 'Which is easier?', 'A day without videos is easier, because I can still message my friends.'],
  ['10,000 followers', 'Five close friends', 'What would you prefer?', 'I’d choose five close friends. Followers don’t help you when you have a problem.'],
  ['Play video games for two hours', 'Watch a film with friends', 'Which would you choose?', 'I would prefer a film with friends because we can talk and laugh together.'],
  ['Delete your favourite app for a week', 'Use it only five minutes a day', 'Which is easier?', 'I think it’s better to delete it, because five minutes always becomes an hour!'],
  ['Reply to messages immediately', 'Check messages a few times a day', 'Which is better?', 'It depends on the message, but I’d check a few times a day so I can focus.'],
  ['A weekend in the mountains with no signal', 'A weekend at home with unlimited Wi-Fi', 'Which would you choose?', 'I’d choose the mountains. It’s an adventure, and I can tell my friends about it later.'],
  ['Learn something new from YouTube', 'Learn it from a real person', 'Which is better?', 'I would prefer a real person because I can ask questions.'],
  ['Your phone in another room while you study', 'Your phone on your desk on silent', 'Which helps you more?', 'For me, another room is better. If it’s on my desk, I keep checking it.'],
  ['Watch one long film', 'Watch twenty short videos', 'Which would you choose?', 'I’d choose one long film because I remember it better.'],
  ['An app that counts your screen time', 'No tracking at all', 'Which do you prefer?', 'I think it’s better to count it. The numbers can surprise you.'],
  ['Post about your weekend', 'Keep your weekend private', 'Which would you choose?', 'I’d keep it private. My weekend is for me and my friends.'],
  ['A board game with your family', 'An online game with friends', 'Which would you choose tonight?', 'It depends on the day, but tonight I’d choose a board game with my family.'],
  ['Read a book on paper', 'Read it on a screen', 'Which do you prefer?', 'I would prefer paper because my eyes don’t get tired.'],
  ['Video call a friend for an hour', 'Meet them in person for twenty minutes', 'Which is better?', 'I’d choose to meet in person. Twenty minutes together is better than an hour on a screen.'],
  ['An app that blocks videos after 30 minutes', 'Your own decision every time', 'Which would work for you?', 'For me, the best option is the app. It’s difficult to stop by myself.'],
  ['Wake up with your phone alarm', 'Wake up with a normal alarm clock', 'Which is better?', 'I think a normal alarm clock is better, so I don’t start the day with messages.'],
  ['Be famous online', 'Be known and liked in your town', 'Which would you prefer?', 'I would prefer to be liked in my town because those people really know me.'],
  ['Your favourite apps for one hour a day', 'Unlimited internet but none of your favourite apps', 'Which would you choose?', 'I’d choose my favourite apps for one hour. That’s enough for me.'],
  ['Watch the new episode tonight alone', 'Wait and watch it with friends at the weekend', 'Which would you choose?', 'I’d wait for the weekend. It’s more fun to watch it together.']
].map((r, i) => ({ id: id('sp', i), type: 'side', a1: r[0], a2: r[1], q: r[2], pa: r[3], fu: ['Why?', 'Would your best friend choose the same?', 'Which option would Leo choose?', 'Is there a third option?'][i % 4], lvl: i % 3 === 2 ? 2 : 1, len: 3 }));

window.L19_BANKS = { warmup, vocab, listening, grammar, bonus, speaking };
})();
