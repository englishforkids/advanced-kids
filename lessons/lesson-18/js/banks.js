/* ════════════════════════════════════════════════════════════════════
   LESSON 18 · БАНКИ ЗАВДАНЬ для Smart Task Distribution 2.0
   Учнів N, множник R → призначається N × R завдань етапу (типово N × 1).
   Невикористані завдання банку лишаються необов’язковими (Teacher → Notes).
   pin — головні приклади з брифу (ідуть першими); tag — тема (для балансу);
   d — складність 1–3 (кількість змін у реченні); sec — орієнтовний час.
   ════════════════════════════════════════════════════════════════════ */
(function () {
const L = window.L18;
const B = L.banks = {};

/* ── 2 · Vocabulary Flashback: ситуація → вираз (3 варіанти) ── */
const V = (id, q, o, a, tag, pin) => ({ id, f: 'mcq', q, o, c: 0, a, tag, pin, d: 1, sec: 18, vocab: true,
  why: (L.vocab.find(v => v.id === tag) || {}).d || '', ua: (L.vocab.find(v => v.id === tag) || {}).ua || '' });
B.vocab = [
  V('V01', 'Your phone suddenly makes a notification sound.', ['go off', 'pop up', 'zone out'], 'Your phone goes off.', 'go-off', 1),
  V('V02', 'You watch episode after episode without stopping.', ['binge-watch', 'switch off', 'get pinged'], 'You binge-watch.', 'binge-watch', 2),
  V('V03', 'You stop paying attention.', ['zone out', 'go off', 'mute ads'], 'You zone out.', 'zone-out', 3),
  V('V04', 'Something suddenly appears on your screen.', ['pop up', 'tune it out', 'stay plugged in'], 'It pops up.', 'pop-up', 4),
  V('V05', 'You worry too much about how many likes you get.', ['freak out over likes', 'turn it into content', 'binge-watch'], 'You freak out over likes.', 'freak-out', 5),
  V('V06', 'You receive a notification from a friend.', ['get pinged', 'go off', 'switch it off'], 'You get pinged.', 'get-pinged'),
  V('V07', 'You open one video… and forget about time.', ['get sucked in', 'mute ads', 'pop up'], 'You get sucked in.', 'get-sucked-in'),
  V('V08', 'Your phone is too loud in class. You turn it off.', ['switch it off', 'zone out', 'scroll guilt'], 'You switch it off.', 'switch-it-off'),
  V('V09', 'A loud ad starts playing, so you stop the sound.', ['mute ads', 'tune it out', 'get pinged'], 'You mute the ad.', 'mute-ads'),
  V('V10', 'Your little brother is noisy, but you stop listening to him.', ['tune it out', 'freak out over likes', 'go off'], 'You tune him out.', 'tune-out'),
  V('V11', 'You check the group chat every minute. You don’t want to miss anything.', ['stay plugged in', 'switch off', 'zone out'], 'You stay plugged in.', 'stay-plugged-in'),
  V('V12', 'You scrolled for two hours. Now you feel bad about it.', ['scroll guilt', 'plugged it', 'pop up'], 'You feel scroll guilt.', 'scroll-guilt'),
  V('V13', 'One mean comment stays in your mind all day.', ['get inside your head', 'get pinged', 'mute ads'], 'It gets inside your head.', 'get-inside-head'),
  V('V14', 'You film your lunch and post it.', ['turn it into content', 'tune it out', 'go off'], 'You turn it into content.', 'turn-into-content'),
  V('V15', 'A YouTuber loved a new game and told his fans to buy it. He…', ['plugged it', 'binge-watched it', 'zoned out'], 'He plugged it.', 'plugged-it'),
  V('V16', 'You put your phone away and relax for the evening.', ['switch off', 'get sucked in', 'stay plugged in'], 'You switch off.', 'switch-off')
];

/* ── 3 · FIX THE REPORT: пряма мова + неправильний звіт → учень виправляє усно ── */
const G = (id, who, d, wrong, a, why, tag, diff, pin) => {
  const accept = [a, a.replace(/ that /, ' ')];
  return { id, f: 'fix', who, dir: d, wrong, a, accept, why, tag, d: diff, pin, sec: 35, q: (L.cast[who] || {}).name + ': “' + d + '”' };
};
B.grammar = [
  G('G01', 'mia', 'I will post it tomorrow.', 'Mia said she will post it tomorrow.', 'Mia said that she would post it the next day.', ['will → would', 'tomorrow → the next day'], 'will', 2, 1),
  G('G02', 'leo', 'I want a break from the group chat.', 'Leo said that he wants a break from the group chat.', 'Leo said that he wanted a break from the group chat.', ['want → wanted (Present → Past)'], 'present', 1, 2),
  G('G03', 'nora', 'I deleted the screenshot.', 'Nora said that she deleted the screenshot.', 'Nora said that she had deleted the screenshot.', ['deleted → had deleted (Past → Past Perfect)'], 'past', 1, 3),
  G('G04', 'max', 'I can explain everything.', 'Max said that he can explain everything.', 'Max said that he could explain everything.', ['can → could'], 'can', 1, 4),
  G('G05', 'mia', 'My phone is on silent today.', 'Mia said that my phone was on silent today.', 'Mia said that her phone was on silent that day.', ['my → her', 'today → that day'], 'pron', 2, 5),
  G('G06', 'leo', 'I saw the post yesterday.', 'Leo said that he saw the post yesterday.', 'Leo said that he had seen the post the day before.', ['saw → had seen', 'yesterday → the day before'], 'past', 3),
  G('G07', 'mia', 'I am reading the messages now.', 'Mia said that she is reading the messages now.', 'Mia said that she was reading the messages then.', ['am reading → was reading', 'now → then'], 'present', 2),
  G('G08', 'nora', 'We are tired of the drama.', 'Nora said that we were tired of the drama.', 'Nora said that they were tired of the drama.', ['we → they'], 'pron', 1),
  G('G09', 'max', 'I have read all the messages.', 'Max said that he has read all the messages.', 'Max said that he had read all the messages.', ['have read → had read'], 'past', 1),
  G('G10', 'leo', 'I will talk to Max here.', 'Leo said that he would talk to Max here.', 'Leo said that he would talk to Max there.', ['here → there'], 'time', 1),
  G('G11', 'mia', 'I don’t want any drama.', 'Mia said that she doesn’t want any drama.', 'Mia said that she didn’t want any drama.', ['don’t → didn’t (Present → Past)'], 'present', 1),
  G('G12', 'nora', 'I can’t find the original message.', 'Nora said that she can’t find the original message.', 'Nora said that she couldn’t find the original message.', ['can’t → couldn’t'], 'can', 1)
];

/* ── 3 · WHAT DID THEY DO? репліка → reporting verb (3 варіанти) ── */
const W = (id, who, quote, o, why, rp, pin) => ({ id, f: 'mcq', who, q: quote, o, c: 0, a: o[0], why, rp, tag: o[0], pin, d: 1, sec: 22, verb: true });
B.verbs = [
  W('W01', 'max', 'Okay… I shared the screenshot.', ['admitted', 'warned', 'denied'], 'He said that something uncomfortable was true.', 'Max admitted that he had shared the screenshot.', 1),
  W('W02', 'nora', 'No! I didn’t write that message!', ['denied', 'confessed', 'claimed'], 'She said it was NOT true.', 'Nora denied that she had written that message.', 2),
  W('W03', 'mia', 'Don’t repost it. Someone could get hurt.', ['warned', 'insisted', 'admitted'], 'She told them about a possible problem.', 'Mia warned them not to repost it.', 3),
  W('W04', 'leo', 'I’m telling you — that’s exactly what happened.', ['insisted', 'denied', 'warned'], 'He said strongly that it was true.', 'Leo insisted that it was exactly what had happened.', 4),
  W('W05', 'max', 'It was me. I started the rumour.', ['confessed', 'claimed', 'said'], 'He admitted something wrong — a secret.', 'Max confessed that he had started the rumour.', 5),
  W('W06', 'anon', 'I heard that Mia was deleting the app.', ['claimed', 'confessed', 'warned'], 'They said it was true — but we are not sure.', 'Someone claimed that Mia was deleting the app.', 6),
  W('W07', 'leo', 'I’ll see you at lunch.', ['said', 'denied', 'confessed'], 'Just his words — nothing special.', 'Leo said that he would see me at lunch.'),
  W('W08', 'nora', 'Careful — screenshots never disappear.', ['warned', 'admitted', 'denied'], 'She told them about a possible problem.', 'Nora warned them that screenshots never disappeared.'),
  W('W09', 'mia', 'I never said that. Not one word!', ['denied', 'warned', 'admitted'], 'She said it was NOT true.', 'Mia denied that she had said that.'),
  W('W10', 'max', 'Everyone in the class already knows.', ['claimed', 'confessed', 'warned'], 'He said it was true — but we are not sure.', 'Max claimed that everyone in the class already knew.'),
  W('W11', 'nora', 'Fine… I didn’t check it before I posted.', ['admitted', 'insisted', 'claimed'], 'She accepted an uncomfortable truth.', 'Nora admitted that she hadn’t checked it before she posted.'),
  W('W12', 'leo', 'No, really — I never mentioned her accounts!', ['insisted', 'confessed', 'warned'], 'He said strongly that his version was true.', 'Leo insisted that he had never mentioned her accounts.')
];

/* ── 5 · SPEAKING: три сильні питання + реакції однокласників ──
   {peer} — ім’я учня, який відповідав на пов’язане питання (peerOf) */
const S = (id, q, theme, pin, peerOf, starter) => ({ id, f: 'open', q, tag: theme, pin, peerOf, starter, d: 2, sec: 35, speak: true });
B.speaking = [
  S('S01', 'Would you immediately believe a surprising story about your friend? Why / why not?', 'believe', 1, null, 'I would / wouldn’t believe it because…'),
  S('S02', 'Why do rumours spread so quickly online?', 'spread', 2, null, 'I think rumours spread quickly because…'),
  S('S03', 'Which is worse: changing someone’s words by accident or changing them on purpose? Why?', 'worse', 3, null, 'I think … is worse because…'),
  S('S04', 'Do you agree with {peer}? Would you do the same?', 'believe', 4, 'S01', 'I agree / don’t agree with … because…'),
  S('S05', 'Can you give another reason why rumours spread so fast?', 'spread', 5, 'S02', 'Another reason is that…'),
  S('S06', 'Do you agree with {peer}? Can you give an example?', 'worse', 6, 'S03', 'I agree, because once…'),
  S('S07', 'A friend sends you a screenshot about another student. What do you do first?', 'believe', 0, null, 'First, I would…'),
  S('S08', 'Have you ever seen a story change when people repeated it? What happened?', 'spread', 0, null, 'Once, I heard that… but really…'),
  S('S09', 'If someone changed your words, what would you do?', 'worse', 0, null, 'I would…'),
  S('S10', 'Would you repost a surprising screenshot? Why / why not?', 'spread', 0, null, 'I would / wouldn’t repost it because…'),
  S('S11', 'Who is more responsible for a rumour: the first person or the people who repeat it?', 'worse', 0, null, 'I think … is more responsible because…'),
  S('S12', 'How can you check if a story is true before you believe it?', 'believe', 0, null, 'You can ask… / You can check…')
];
})();
