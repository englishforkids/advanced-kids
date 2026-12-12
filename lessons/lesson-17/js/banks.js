/* ════════════════════════════════════════════════════════════════════
   LESSON 17 · БАНКИ ЗАВДАНЬ для Smart Task Distribution 2.0
   Учнів N, множник R → призначається N × R завдань етапу.
   pin — головні завдання з брифу (ідуть першими); tag — вираз (для балансу);
   d — складність 1–3; sec — орієнтовний час відповіді.
   Формати: open (пояснення / відповідь учня, вчитель натискає Done),
            mcq (o — варіанти, c — правильний), tf (ans — true/false).
   [[…]] — підсвічена фраза в тексті.
   ════════════════════════════════════════════════════════════════════ */
(function () {
const L = window.L17;
const B = L.banks = {};

/* ── Quick Recall · Old Posts: одне повідомлення на учня, пояснити підсвічене ── */
const R = (id, who, t, tag, a, ua, pin) => ({ id, f: 'open', who, msg: t, q: t, tag, a, ua, pin, d: 1, sec: 20, recall: true });
B.recall = [
  R('R01', 'leo', '[[Check out]] this creator. His videos are so funny!', 'check-out', 'Look at it — it’s interesting.', 'переглянь, глянь', 1),
  R('R02', 'mia', 'I’m really [[into]] video editing right now.', 'be-into', 'I really like it. I’m very interested in it.', 'дуже захоплююся', 2),
  R('R03', 'mia', 'Everyone talked about that series, but it didn’t [[live up to the hype]].', 'live-up', 'It wasn’t as good as people said.', 'не виправдав очікувань', 3),
  R('R04', 'mia', 'I’m trying to [[get over]] that mean comment.', 'get-over', 'I’m trying to stop feeling upset about it.', 'намагаюся пережити, забути', 4),
  R('R05', 'mia', 'Okay, notifications. [[Back off]]! 😭', 'back-off', 'Go away! Stop bothering me!', 'відчепіться!', 5),
  R('R06', 'leo', 'You have to [[check out]] the new update. It’s amazing.', 'check-out', 'Have a look at it.', 'подивися'),
  R('R07', 'mia', 'Leo is so [[into]] retro games. He talks about them all day.', 'be-into', 'He really likes them.', 'дуже захоплюється'),
  R('R08', 'leo', 'The new phone was really expensive, and it didn’t [[live up to the hype]].', 'live-up', 'It wasn’t as good as everyone said.', 'не виправдав очікувань'),
  R('R09', 'leo', 'You lost the match, but you’ll [[get over it]]. It’s just a game.', 'get-over', 'You will stop feeling sad about it.', 'переживеш, забудеш'),
  R('R10', 'mia', 'My little brother keeps reading my messages. [[Back off]]!', 'back-off', 'Stop it! Leave me alone!', 'відчепися!'),
  R('R11', 'mia', '[[Check out]] my new profile picture! What do you think?', 'check-out', 'Look at it.', 'подивися'),
  R('R12', 'leo', 'Are you [[into]] podcasts? I found a great one.', 'be-into', 'Do you like podcasts?', 'тобі подобаються'),
  R('R13', 'mia', 'The new game really [[lived up to the hype]]. It was even better than the trailer!', 'live-up', 'It was as good as people said (even better).', 'виправдала очікування'),
  R('R14', 'leo', 'She’s still sad that her team lost. She can’t [[get over it]].', 'get-over', 'She can’t stop feeling upset about it.', 'не може пережити'),
  R('R15', 'leo', 'When I’m angry, I just need people to [[back off]] for a bit.', 'back-off', 'To give me space and stop pushing me.', 'відступити, не чіпати')
];

/* ── Practice 1 · Choose the phrase. Explain why. ── */
const P1 = ['go off', 'pop up', 'get pinged', 'stay plugged in'];
const P = (id, q, c, a, why, pin, d) => ({ id, f: 'mcq', q, o: P1, c, a, why, tag: ['go-off', 'pop-up', 'get-pinged', 'stay-plugged-in'][c], pin, d: d || 1, sec: 25, explain: true });
B.v1 = [
  P('P01', 'Your phone suddenly makes a sound during class.', 0, 'It goes off.', 'go off = start making a sound', 1),
  P('P02', 'A message suddenly appears on your screen.', 1, 'It pops up.', 'pop up = suddenly appear on a screen', 2),
  P('P03', 'You receive a notification from a friend.', 2, 'You get pinged.', 'get pinged = receive a notification', 3),
  P('P04', 'Leo checks the group chat every few minutes. He wants to know everything.', 3, 'He likes to stay plugged in.', 'stay plugged in = stay connected and know what is happening', 4),
  P('P05', 'Mia’s alarm starts ringing at 7 a.m.', 0, 'Her alarm goes off.', 'An alarm makes a sound → it goes off.', 0, 1),
  P('P06', 'In the middle of your game, an ad appears on the screen.', 1, 'An ad pops up.', 'It suddenly appears → it pops up.', 0, 1),
  P('P07', 'Ten friends write to you in the class chat, one after another.', 2, 'You get pinged ten times.', 'Each message = a notification → you get pinged.', 0, 2),
  P('P08', 'On holiday, Mia still reads every message and every post.', 3, 'She stays plugged in.', 'She stays connected all the time.', 0, 2),
  P('P09', 'During the test, someone’s phone starts ringing.', 0, 'Someone’s phone goes off.', 'It starts making a sound.', 0, 1),
  P('P10', 'A small window with a sale suddenly appears on the website.', 1, 'A sale window pops up.', 'It suddenly appears.', 0, 1),
  P('P11', 'Your teacher sends a message to the whole class, and your phone shows it.', 2, 'You get pinged by your teacher.', 'You receive a notification.', 0, 2),
  P('P12', 'Leo never turns off his phone. He wants to know what’s happening all the time.', 3, 'He likes to stay plugged in.', 'He wants to stay connected.', 0, 1),
  P('P13', 'The fire alarm at school starts making a loud noise.', 0, 'The fire alarm goes off.', 'An alarm starts making a sound.', 0, 1),
  P('P14', 'A “Your battery is low” warning suddenly appears.', 1, 'A warning pops up.', 'It suddenly appears on the screen.', 0, 1),
  P('P15', 'Your friend tags you in a photo, and your phone tells you.', 2, 'You get pinged.', 'You receive a notification about it.', 0, 2),
  P('P16', 'Mia keeps her phone next to her bed so she doesn’t miss any news.', 3, 'She wants to stay plugged in.', 'She wants to know what is happening.', 0, 2),
  P('P17', 'Your phone starts buzzing in your pocket on the bus.', 0, 'It goes off.', 'It starts making a sound / buzzing.', 0, 2),
  P('P18', 'A new chat bubble suddenly appears in the corner of the screen.', 1, 'A chat bubble pops up.', 'It suddenly appears.', 0, 1),
  P('P19', 'Someone mentions you in a comment, so your phone shows a notification.', 2, 'You get pinged.', 'You receive a notification.', 0, 2),
  P('P20', 'Even at the cinema, Leo quickly checks his messages. He hates missing news.', 3, 'He likes to stay plugged in.', 'He always wants to be connected.', 0, 2)
];

/* ── Practice 2 · Explain the situation (open; учень пояснює своїми словами) ── */
const STARTER2 = { 'get-sucked-in': 'You got sucked in because…', 'binge-watch': 'You binge-watched…', 'zone-out': 'You zoned out because…', 'scroll-guilt': 'You feel scroll guilt because…' };
const X = (id, q, tag, a, pin, d) => ({ id, f: 'open', q, tag, a, starter: STARTER2[tag], pin, d: d || 2, sec: 30, explain: true });
B.v2 = [
  X('E01', '“I opened YouTube for five minutes. An hour disappeared.”', 'get-sucked-in', 'You got sucked in — you forgot about time.', 1),
  X('E02', '“I watched six episodes last night.”', 'binge-watch', 'You binge-watched the show — many episodes one after another.', 2),
  X('E03', '“My teacher asked me a question, but I didn’t hear it. I was thinking about something else.”', 'zone-out', 'You zoned out — you stopped paying attention.', 3),
  X('E04', '“I scrolled for two hours, and now I feel really bad about it.”', 'scroll-guilt', 'You feel scroll guilt — you feel bad because you scrolled too long.', 4),
  X('E05', '“I started one video, then another, then another… and I forgot about my homework.”', 'get-sucked-in', 'You got sucked in — you forgot about your homework.', 0, 2),
  X('E06', '“We watched the whole season in one weekend.”', 'binge-watch', 'You binge-watched the whole season.', 0, 1),
  X('E07', '“Leo was looking at the wall and didn’t notice that the bus came.”', 'zone-out', 'He zoned out — he didn’t notice what was around him.', 0, 2),
  X('E08', '“I wasted my whole evening on TikTok. Now I feel terrible.”', 'scroll-guilt', 'You feel scroll guilt.', 0, 1),
  X('E09', '“I only wanted to check one post, but forty minutes passed.”', 'get-sucked-in', 'You got sucked in — the feed took your time.', 0, 2),
  X('E10', '“On Saturday, Mia watched ten episodes of her favourite show, one after another.”', 'binge-watch', 'She binge-watched her favourite show.', 0, 1),
  X('E11', '“During the long lesson, Mia stopped listening and looked out of the window.”', 'zone-out', 'She zoned out.', 0, 1),
  X('E12', '“I didn’t do my homework because I was scrolling. I feel bad about it.”', 'scroll-guilt', 'You feel scroll guilt because you scrolled instead of doing homework.', 0, 2),
  X('E13', '“This game is so interesting that I forgot to eat dinner.”', 'get-sucked-in', 'You got sucked into the game.', 0, 2),
  X('E14', '“My brother watched a whole series in one night and didn’t sleep.”', 'binge-watch', 'He binge-watched a whole series.', 0, 2),
  X('E15', '“Sorry, what did you say? My mind was somewhere else.”', 'zone-out', 'You zoned out for a moment.', 0, 1),
  X('E16', '“Every night I promise myself ‘only ten minutes’, and every morning I feel bad.”', 'scroll-guilt', 'You feel scroll guilt every morning.', 0, 3),
  X('E17', '“The videos never stop, so I can’t stop either.”', 'get-sucked-in', 'You get sucked in because the videos never stop.', 0, 3),
  X('E18', '“Tomorrow we’re going to watch all the films of the series — one after another!”', 'binge-watch', 'You’re going to binge-watch the films.', 0, 2),
  X('E19', '“In the car, Leo listened to music and stopped noticing everything around him.”', 'zone-out', 'He zoned out in the car.', 0, 2),
  X('E20', '“I looked at my screen time — five hours! — and I felt guilty.”', 'scroll-guilt', 'You felt scroll guilt.', 0, 2)
];

/* ── Practice 3 · Who said it? What does it mean? (mcq Mia / Leo + пояснення вголос) ── */
const W = (id, who, q, tag, a, pin, d) => ({ id, f: 'mcq', q, o: ['Mia', 'Leo'], c: who === 'mia' ? 0 : 1, a, why: (who === 'mia' ? 'Mia said it — she worries about the feed.' : 'Leo said it — he gives calm advice.'), tag, pin, d: d || 2, sec: 30, whoSaid: true, keepOrder: true });
B.v3 = [
  W('W01', 'mia', 'I keep checking my post. I’m [[freaking out over likes]] again.', 'freak-out', 'She is very worried about the number of likes.', 1),
  W('W02', 'leo', 'Don’t let those comments [[get inside your head]].', 'get-inside-head', 'Don’t let them strongly affect how you think or feel.', 2),
  W('W03', 'mia', 'My cousin films every meal. She [[turns everything into content]]!', 'turn-into-content', 'She makes everything into posts or videos.', 3),
  W('W04', 'leo', 'The notifications are annoying, but I just [[tune them out]].', 'tune-out', 'He stops paying attention to them.', 4),
  W('W05', 'leo', 'Mia, it’s just a number. Stop [[freaking out over likes]].', 'freak-out', 'Stop worrying so much about likes.', 0, 1),
  W('W06', 'mia', 'That post about perfect rooms really [[got inside my head]].', 'get-inside-head', 'It strongly affected what she thinks.', 0, 2),
  W('W07', 'leo', 'We’re at a concert — please don’t [[turn it into content]]. Just enjoy it!', 'turn-into-content', 'Don’t make it into a post or video.', 0, 2),
  W('W08', 'mia', 'My brother is playing loud music, so I’m trying to [[tune it out]].', 'tune-out', 'She tries not to pay attention to the music.', 0, 2),
  W('W09', 'mia', 'I posted a photo an hour ago, and I’m already [[freaking out over likes]].', 'freak-out', 'She is very worried about likes.', 0, 1),
  W('W10', 'leo', 'Sometimes the feed [[gets inside people’s heads]], and they compare their lives.', 'get-inside-head', 'The feed strongly affects how people think.', 0, 3),
  W('W11', 'mia', 'Why does my friend [[turn every trip into content]]? I just want to swim!', 'turn-into-content', 'Her friend makes every trip into posts and videos.', 0, 2),
  W('W12', 'leo', 'When I study, I put my phone away and [[tune out]] the noise.', 'tune-out', 'He stops paying attention to the noise.', 0, 2),
  W('W13', 'mia', 'Ugh, 18 likes. Why do numbers [[get inside my head]] so much?', 'get-inside-head', 'Numbers strongly affect how she feels.', 0, 2),
  W('W14', 'leo', 'Not every moment needs to be a post. You don’t have to [[turn it into content]].', 'turn-into-content', 'You don’t have to post everything.', 0, 2),
  W('W15', 'leo', 'Calm down. [[Freaking out over likes]] won’t give you more likes.', 'freak-out', 'Worrying about likes doesn’t help.', 0, 2),
  W('W16', 'mia', 'I can’t [[tune out]] the notifications. My phone keeps buzzing!', 'tune-out', 'She can’t stop paying attention to them.', 0, 2),
  W('W17', 'leo', 'Don’t let one bad comment [[get inside your head]].', 'get-inside-head', 'Don’t let it change how you think about yourself.', 0, 1),
  W('W18', 'mia', 'Is it weird that I want to [[turn my breakfast into content]]? 😅', 'turn-into-content', 'She wants to make a post or video of her breakfast.', 0, 2),
  W('W19', 'leo', 'Likes don’t show who you are. Don’t [[freak out over them]].', 'freak-out', 'Don’t worry so much about likes.', 0, 2),
  W('W20', 'mia', 'When Leo talks about his game for an hour, I just [[tune him out]]. 😂', 'tune-out', 'She stops listening to him.', 0, 2)
];

/* ── Listening practice · True or False? If false, correct it ── */
const T = (id, q, ans, a, pin, d) => ({ id, f: 'tf', q, ans, a, pin, d: d || 1, sec: 20, tag: id });
B.listening = [
  T('L01', 'Leo checked his phone because he imagined notifications.', true, 'True — he thought he was getting pinged, but nothing was there.', 1),
  T('L02', 'He got sucked into fewer random videos.', true, 'True — he didn’t get sucked into random videos.', 2),
  T('L03', 'He finished his homework faster.', true, 'True — he finished his homework faster too.', 3),
  T('L04', 'He missed many important messages.', false, 'False — he didn’t miss anything important. Everything was still there.', 4),
  T('L05', 'He decided to delete social media.', false, 'False — he still likes staying plugged in. He wants to choose when to check his phone.', 5),
  T('L06', 'Leo switched off most of his notifications for the whole day.', true, 'True — most of them, for the whole day.', 0, 1),
  T('L07', 'Leo switched off his notifications for one week.', false, 'False — only for one day.', 0, 1),
  T('L08', 'At first, the experiment was easy for Leo.', false, 'False — at first he kept checking his phone.', 0, 2),
  T('L09', 'After a while, Leo zoned out more than usual.', false, 'False — he wasn’t zoning out as much.', 0, 2),
  T('L10', 'When Leo checked his messages later, everything was still there.', true, 'True — everything was still there.', 0, 1),
  T('L11', 'Leo wants his phone to choose when he checks it.', false, 'False — he wants to choose, not his phone.', 0, 2),
  T('L12', 'Leo doesn’t like staying plugged in anymore.', false, 'False — he still likes staying plugged in.', 0, 2)
];

/* ── Speaking · You vs the Feed (картка на учня + follow-up однокласнику) ── */
const SP = (id, q, starter, a, pin, d) => ({ id, f: 'open', q, starter, a, pin, d: d || 2, sec: 40, speak: true });
B.speaking = [
  SP('S01', 'What usually makes you check your phone?', 'I usually check my phone when…', 'I usually check my phone when I get pinged by my friends.', 1),
  SP('S02', 'Which app is easiest to get sucked into?', 'I think ___ is easy to get sucked into because…', 'I think TikTok is easy to get sucked into because the videos never stop.', 2),
  SP('S03', 'Do likes ever get inside people’s heads?', 'I think likes can… because…', 'Yes. Some people freak out over likes and compare themselves with others.', 3),
  SP('S04', 'When should people switch off notifications?', 'People should switch off notifications when…', 'When they study, sleep, or spend time with family.', 4),
  SP('S05', 'What helps you stay focused?', 'When I study, I…', 'I put my phone in another room and tune out the noise.', 5),
  SP('S06', 'Have you ever binge-watched a series? Which one?', 'Yes, I once binge-watched…', 'Yes, I binge-watched a whole season in two days.', 0, 1),
  SP('S07', 'Is it a good idea to stay plugged in all the time? Why or why not?', 'I think it’s… because…', 'Not really. You can’t relax if you check everything all the time.', 0, 3),
  SP('S08', 'When do you usually zone out?', 'I usually zone out when…', 'I usually zone out on the bus or in long lessons.', 0, 1),
  SP('S09', 'Do you ever feel scroll guilt? When?', 'Sometimes I feel scroll guilt when…', 'Sometimes, when I scroll instead of doing homework.', 0, 2),
  SP('S10', 'Why do some people turn everything into content?', 'Maybe they want…', 'Maybe they want likes or they want to remember everything.', 0, 3),
  SP('S11', 'Which notifications can you easily tune out?', 'I can easily tune out…', 'I can easily tune out game notifications and ads.', 0, 2),
  SP('S12', 'Could you switch off your phone for a whole day? Why or why not?', 'I could / couldn’t… because…', 'I could do it at the weekend, but not on a school day.', 0, 3),
  SP('S13', 'Which pop-ups or ads annoy you the most?', 'The most annoying pop-ups are…', 'Ads that pop up in the middle of a video.', 0, 1),
  SP('S14', 'What advice would you give a friend who freaks out over likes?', 'I would tell them…', 'I would tell them that likes don’t show who they are.', 0, 3)
];
})();
