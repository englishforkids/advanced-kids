/* ═══════════════════════════════════════════════════════════════
   LESSON 40 · БАНКИ ЗАВДАНЬ (стабільні id, окремо від інтерфейсу)
   tier: main  — основний банк уроку
         extra — розширений банк: вмикається лише вчителем (Teacher Setup →
                 «Use expanded bank») або як optional task
   lvl 1–3 — складність · len 1–3 — очікувана довжина відповіді
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const mk = (pre, rows, map, tier, from) => rows.map((r, i) => Object.assign({ id: pre + String((from || 0) + i + 1).padStart(2, '0'), tier: tier || 'main' }, map(r, i)));

/* ── Warm-up: одна спільна тема, у кожного своє додаткове питання ── */
const wu = r => ({ follow: r[0], pa: r[1], lvl: r[2] || 1, len: 2 });
const warmup = mk('wu', [
  ['Would your friends enjoy it too?', 'I’d add a music room because my friends love singing.'],
  ['Why is this activity popular?', 'I’d add gaming because it’s fun and you can team up.', 2],
  ['Would you visit this place every week?', 'My first choice would be sports. I’d go there every Friday.'],
  ['Who would you invite?', 'I’d love to have a place where I can draw with my cousin.'],
  ['What would make this place special?', 'I’d add movies because a big screen would make it special.', 2],
  ['What would you do there first?', 'I’d add board games. First, I’d play Uno with everyone.'],
  ['When would you go there — after school or at weekends?', 'I’d add a relaxing room for after school.'],
  ['Is it better alone or in a group?', 'I think teenagers would enjoy sports in a group.', 2],
  ['Do we need a teacher or a coach there?', 'I’d add technology, and we’d need someone to help beginners.', 2],
  ['What would parents say about it?', 'I’d add art because parents would like it too.', 2],
  ['What do we need to buy for it?', 'I’d add music. We’d need guitars and a microphone.'],
  ['What music would you play there?', 'I’d add a chill room with lo-fi music.']
], wu).concat(mk('wu', [
  ['What colour would the walls be?', 'I’d add art, and one wall would be bright yellow.'],
  ['How many people could join at the same time?', 'I’d add gaming for ten people.'],
  ['What would you call this room?', 'I’d add movies and call it “The Red Room”.', 2],
  ['What snack would you sell there?', 'I’d add movies because I love popcorn.'],
  ['Would adults enjoy it?', 'I think adults would enjoy board games too.', 2],
  ['What could go wrong there?', 'I’d add technology, but a glitch could stop everything.', 3]
], wu, 'extra', 12));

/* ── Vocabulary: 36 ситуацій (sit) + 12 особистих питань (ask) ── */
const SIT = [
  ['Ava talks about her favourite band all the time.', 'can’t shut up about it', 1], ['Max knows almost everything about dinosaurs.', 'a total geek for dinosaurs', 2], ['Ben is so involved in his project that he thinks about it all day.', 'deep in it', 3], ['Lily secretly spends hours watching art videos.', 'lowkey obsessed', 2], ['Oliver says this type of music is exactly what he loves.', 'that’s my jam', 2], ['Jack is extremely good at drawing.', 'mad skills in drawing', 1], ['Emma has loved photography for many years.', 'not just a phase', 2], ['Everyone notices Sam’s unusual outfit.', 'turn heads', 2], ['Everyone asks Noah for help with computers.', 'the go-to person for computers', 2], ['There is no other artwork like this one.', 'one-of-a-kind', 1],
  ['She keeps trying, even when the challenge is difficult.', 'perseverance', 3], ['Something strange happens because of a small technical error in the game.', 'glitch', 1], ['You bring your teammate back into the game.', 'revive', 2], ['Someone has just started playing and has little experience.', 'noob', 1], ['Someone leaves a game because they’re angry about losing.', 'rage quit', 1], ['Your username in an online game.', 'gamer tag', 1], ['The game takes too long to respond to your actions.', 'lag', 1], ['Everything becomes noisy and chaotic.', 'mayhem', 3], ['Someone gets upset and behaves badly after losing.', 'sore loser', 2], ['You pretend to have better cards than you really have.', 'bluff', 2], ['Each player plays one after another.', 'take turns', 1], ['Two players decide to work together.', 'team up', 1], ['You take one card from the pile.', 'draw a card', 1], ['You pretend to be a different character.', 'roleplay', 2], ['A complete set of playing cards.', 'deck', 2], ['You throw small numbered cubes to get a random number.', 'roll the dice', 1],
  ['An hour feels like five minutes.', 'time flies', 1], ['You’re completely focused on one activity.', 'fully locked in', 2], ['You’re paying attention to the present moment.', 'fully present', 2], ['You’re enjoying an activity and performing really well.', 'in the zone', 2], ['You didn’t notice how much time had passed.', 'lost track of time', 1], ['Many creative ideas came to you very easily.', 'ideas just poured out', 2], ['You learn by doing something yourself.', 'hands-on', 2], ['You start using your imagination and creative abilities.', 'get in your creative bag', 3], ['You feel refreshed and ready to think again.', 'mentally recharged', 2], ['A challenge made you use almost all your abilities.', 'pushed to your limit', 3]
];
const V = window.L40V.list;
const vocab = SIT.map((r, i) => {
  const same = V.filter((v, k) => v.cat === V[i].cat && k !== i), a = same[(i * 3 + 1) % same.length], b = same[(i * 5 + 4) % same.length], c = same.find(v => v !== a && v !== b);
  const d = [a, b === a ? c : b, same.find(v => v !== a && v !== b && v !== c) || c].filter((x, k, arr) => arr.indexOf(x) === k);
  const opts = [r[1]].concat(d.map(x => x.w.replace(' [X]', '…')));
  const rot = i % opts.length;
  return { id: 'vs' + String(i + 1).padStart(2, '0'), tier: 'main', kind: 'sit', s: r[0], a: r[1], word: V[i].id, cat: V[i].cat, lvl: r[2], len: 1, o: opts.slice(rot).concat(opts.slice(0, rot)) };
}).concat(mk('vq', [
  ['What are you lowkey obsessed with?', 'I’m lowkey obsessed with retro sneakers.', 1], ['What are you the go-to person for?', 'My friends usually ask me for help with maths.', 2], ['When do you usually lose track of time?', 'I lose track of time when I’m drawing.', 1], ['Have you ever rage quit a game?', 'Yes! Once I rage quit a football game.', 1], ['What activity helps you feel mentally recharged?', 'I feel mentally recharged after a walk with my dog.', 1], ['Do you prefer hands-on activities?', 'Yes, because I learn faster when I do things myself.', 2], ['What skill would you like to get really good at?', 'I’d like to have mad skills in cooking.', 2], ['When was the last time you were fully locked in?', 'I was fully locked in during my last test.', 2], ['What activity really pushes you to your limit?', 'Swimming training pushes me to my limit.', 3], ['Do you prefer to team up or play alone?', 'I prefer to team up because it’s more fun.', 1], ['What hobby is definitely not just a phase for you?', 'Football is definitely not just a phase for me.', 1], ['What activity makes you feel fully present?', 'Playing the guitar makes me feel fully present.', 2]
], r => ({ kind: 'ask', s: r[0], pa: r[1], lvl: r[2], len: 2 })));

/* ── Reading ── */
const rd = r => ({ q: r[0], a: r[1], para: r[2], lvl: r[3], len: r[4] || 1 });
const reading = mk('rd', [
  ['Why does Alex want a gaming area?', 'To team up, practise his skills and have fun.', 1, 1], ['What problem worries Alex?', 'Sore losers might ruin the atmosphere.', 1, 2], ['What happens when Sophie paints?', 'She loses track of time.', 2, 1], ['Why does Daniel want a quiet space?', 'To relax and feel mentally recharged.', 3, 1], ['What is the main idea of the survey?', 'The centre should offer different experiences and welcome everyone.', 4, 3, 2], ['What does Sophie want the centre to provide?', 'Materials for hands-on creative activities.', 2, 2], ['Under what condition would Daniel enjoy board games?', 'Provided that everyone takes turns fairly.', 3, 3], ['Can beginners use Sophie’s creative studio?', 'Yes, even if they’ve never tried painting before.', 2, 2], ['What is the main rule for everyone?', 'Visitors should respect each other.', 4, 1], ['What different interests are mentioned?', 'Gaming, art, board games and relaxing.', 4, 2]
], rd).concat(mk('rd', [
  ['What is Sophie working on now?', 'She is working on her first mural.', 2, 1], ['Does Alex want people to take every game seriously? Why not?', 'No. He wants people to have fun.', 1, 2], ['When does Daniel need a quiet place?', 'After a busy day at school.', 3, 1], ['Were the suggestions boring? How do you know?', 'No, they were more interesting than expected.', 0, 2], ['Which two teenagers could share one zone? Explain.', 'Alex and Daniel could share a board game zone because both like games.', 3, 3, 3], ['Who took part in the survey?', 'Local teenagers.', 0, 1]
], rd, 'extra', 10));

/* ── Nominalisation: пропуски (main) · перефразування (extra, необов’язкові) ── */
const gap = r => ({ type: 'gap', s: r[0], from: r[1], a: r[2], lvl: r[3], len: 1 });
const re = r => ({ type: 'rewrite', s: r[0], a: r[1], hint: r[2], lvl: 3, len: 2 });
const nominal = mk('nm', [
  ['Our final ___ is to build three exciting zones.', 'decide', 'decision', 1], ['The ___ of a creative studio is important to us.', 'create', 'creation', 1], ['We need your ___ for new activities.', 'suggest', 'suggestions', 2], ['The ___ of the gaming area will attract more visitors.', 'improve', 'improvement', 1], ['The centre will encourage ___ and teamwork.', 'creative', 'creativity', 2], ['Everyone’s ___ is welcome.', 'participate', 'participation', 2], ['The ___ of new skills is our main goal.', 'develop', 'development', 1], ['Good ___ is important for a friendly community.', 'communicate', 'communication', 2], ['Our biggest ___ is the limited budget.', 'concerned', 'concern', 3], ['The ___ of the centre depends on our visitors.', 'successful', 'success', 3]
], gap).concat(mk('nm', [
  ['We decided to change the rules.', 'Our decision was to change the rules.', 'decide → decision'], ['We want to improve the gaming room.', 'We want an improvement in the gaming room. / Our goal is the improvement of the gaming room.', 'improve → improvement'], ['Teenagers suggested new activities.', 'Teenagers made suggestions for new activities.', 'suggest → make suggestions'], ['Everyone participated in the project.', 'Everyone’s participation helped the project.', 'participate → participation'], ['We want to develop new skills.', 'We want to support the development of new skills.', 'develop → development']
], re, 'extra', 10)).concat(mk('nm', [
  ['Table tennis is a popular ___ for teenagers.', 'active', 'activity', 1], ['We need ___ from the town before we open.', 'permit', 'permission', 3], ['The ___ of the project starts today.', 'plan', 'planning', 2], ['Our ___ with the community is very important.', 'connect', 'connection', 2], ['The ___ between the two teams was exciting.', 'compete', 'competition', 2]
], gap, 'extra', 15));

/* ── Advanced Conditionals ── */
const cd = r => ({ t: r[0], icon: r[1], sit: r[2], k: r[3], prompt: r[4], a: r[5], hint: r[6], lvl: r[7], len: 2 });
const conditional = mk('cd', [
  ['The Rage Quit', 'flame', 'A player loses a game and gets really angry.', 'Suppose', 'Suppose someone rage quits. What should we do?', 'We should give them a short break and encourage them to try again.', 'Think about a break, some water or a kind word.', 2],
  ['The Beginner', 'user', 'A new visitor has never played this game before.', 'Even if', 'Everyone can join, even if…', 'Everyone can join, even if they’ve never played before.', 'even if = it doesn’t matter', 1],
  ['The Board Game', 'dice', 'Some players don’t want to wait for their turn.', 'As long as', 'You can play as long as…', 'You can play as long as you take turns.', 'Use a Unit 4 expression: take…', 1],
  ['The Art Studio', 'brush', 'Visitors sometimes leave a mess after painting.', 'Provided that', 'You can use all the materials provided that…', 'You can use all the materials provided that you clean up afterwards.', 'What should visitors do with the mess?', 2],
  ['The Glitch', 'robot', 'The gaming computers suddenly stop working.', 'What if', 'What if the computers stop working?', 'We can play board games instead.', 'What other zone could people use?', 1],
  ['The Loud Music', 'guitar', 'People in the Music Room are disturbing other visitors.', 'What if', 'What if the music is too loud?', 'We could turn the volume down.', 'Think about the volume or the door.', 1],
  ['The Competition', 'flag', 'Some visitors are afraid of losing.', 'Even if', 'Everyone should feel welcome, even if…', 'Everyone should feel welcome, even if they lose every match.', 'What are they afraid of?', 2],
  ['The Chill Zone', 'sofa', 'Some teenagers want to relax quietly.', 'As long as', 'You can stay here as long as…', 'You can stay here as long as you respect the quiet atmosphere.', 'What is the most important thing in a quiet room?', 2],
  ['Too Many Players', 'gamepad', 'There are more players than computers.', 'Suppose', 'Suppose we don’t have enough computers. What could we do?', 'We could take turns.', 'Use a Unit 4 expression: take…', 1],
  ['Movie Night', 'film', 'The group wants to organise a movie night.', 'Provided that', 'We can have a movie night provided that…', 'We can have a movie night provided that everyone agrees on the film.', 'What must the group agree on?', 2]
], cd).concat(mk('cd', [
  ['The Lost Phone', 'help', 'Someone finds a phone on the sofa.', 'Suppose', 'Suppose you find a phone in the Chill Zone. What should you do?', 'We should give it to the staff.', 'Who can help?', 1],
  ['Birthday Party', 'star', 'A visitor wants to have a party in the centre.', 'As long as', 'You can have a party here as long as…', 'You can have a party here as long as you finish before nine.', 'Think about time, noise or cleaning.', 2],
  ['Rainy Day', 'users', 'It is raining and fifty people come at once.', 'What if', 'What if fifty people come at the same time?', 'We could make a list and take turns.', 'How can we make it fair?', 2],
  ['The Little Brother', 'user', 'A visitor wants to bring his ten-year-old brother.', 'Provided that', 'Your brother can come provided that…', 'Your brother can come provided that you stay with him.', 'Who looks after him?', 2],
  ['No Talent?', 'brush', 'A girl says, “I can’t draw at all.”', 'Even if', 'You’ll enjoy the studio, even if…', 'You’ll enjoy the studio, even if you can’t draw.', 'Use her words.', 1],
  ['The Broken Guitar', 'guitar', 'A string on the guitar breaks during practice.', 'Suppose', 'Suppose you break something by accident. What should you do?', 'You should tell the staff about it.', 'Be honest!', 2],
  ['Snacks', 'dice', 'People want to eat near the computers.', 'As long as', 'You can bring snacks as long as…', 'You can bring snacks as long as you eat them in the Chill Zone.', 'Where is it OK to eat?', 2],
  ['The New Rule', 'flag', 'Nobody likes one of the rules.', 'What if', 'What if visitors don’t like a rule?', 'We could discuss it and change it together.', 'Can rules change?', 3]
], cd, 'extra', 10));

/* ── Reduced Relative Clauses: [[x:…]] зникає, [[a:…]] V-ing, [[p:…]] V3 ── */
const rl = r => ({ voice: r[0], s: r[1], lvl: r[2], len: 1 });
const relative = mk('rr', [
  ['active', 'The boy [[x:who is]] [[a:playing]] chess is a total geek for board games.', 1], ['passive', 'The mural [[x:which was]] [[p:painted]] by Sophie turns heads.', 1], ['active', 'The teenagers [[x:who are]] [[a:playing]] video games are fully locked in.', 1], ['passive', 'The board games [[x:which were]] [[p:donated]] by local families are free to use.', 2], ['active', 'The girl [[x:who is]] [[a:playing]] the guitar has mad skills.', 1], ['passive', 'The centre [[x:which was]] [[p:designed]] by teenagers is one-of-a-kind.', 1], ['active', 'The students [[x:who are]] [[a:working]] on the project are in the zone.', 1], ['passive', 'The equipment [[x:which was]] [[p:provided]] by volunteers is new.', 2], ['active', 'The boy [[x:who is]] [[a:explaining]] the rules is our go-to person for board games.', 2], ['passive', 'The photos [[x:which were]] [[p:taken]] during the event look amazing.', 3]
], rl).concat(mk('rr', [
  ['active', 'The people [[x:who are]] [[a:waiting]] outside want to join us.', 1], ['passive', 'The films [[x:which were]] [[p:chosen]] by the group are really funny.', 3], ['active', 'The girl [[x:who is]] [[a:wearing]] headphones is mentally recharged.', 2], ['passive', 'The robot [[x:which was]] [[p:built]] by beginners works perfectly.', 3], ['active', 'The friends [[x:who are]] [[a:sitting]] on the sofa lost track of time.', 1], ['passive', 'The rules [[x:which were]] [[p:written]] on the board are fair.', 3], ['active', 'The boy [[x:who is]] [[a:rolling]] the dice is a sore loser.', 1], ['passive', 'The songs [[x:which were]] [[p:recorded]] in the Music Room sound great.', 2]
], rl, 'extra', 10));

/* ── Speaking (Hangout Builder) ── */
const sp = r => ({ q: r[0], pa: r[1], lvl: r[2], len: 3 });
const speaking = mk('sp', [
  ['Which zone would you choose first? Why?', 'My first choice is the Music Room because music is not just a phase for me.', 1], ['Which zone would attract the most teenagers?', 'I think the Gaming Arena would attract the most teenagers.', 1], ['Which zone would help people feel mentally recharged?', 'The Chill Zone would be perfect for people looking for a quiet place.', 1], ['Which zone could help people develop new skills?', 'The Tech Lab. The development of new skills is important.', 2], ['Which zones would work well together?', 'The Creative Studio and the Mini Cinema — people could make films and watch them.', 3], ['Which zone could we remove to save money?', 'We could remove the Tech Lab because it’s expensive.', 2], ['What if we don’t have enough money for everyone’s favourite zone?', 'We could vote and choose a cheaper zone.', 3], ['Which zone would be best for beginners?', 'The Board Game Lounge. Everyone can join, even if they’re a noob.', 1], ['What activity would help people get in the zone?', 'Painting. You lose track of time when you paint.', 2], ['Which zone would you visit most often?', 'I’d visit the Indoor Sports Zone every week.', 1], ['What could make the centre one-of-a-kind?', 'A giant mural painted by visitors.', 2], ['How could we make the centre interesting for different people?', 'We should choose one active zone, one creative zone and one quiet zone.', 3]
], sp).concat(mk('sp', [
  ['Which zone is too expensive, in your opinion?', 'The Gaming Arena costs $4,000. That’s a lot!', 1], ['Which zone would your best friend choose?', 'My best friend is a total geek for films, so the Mini Cinema.', 1], ['Which zone would you NOT visit? Why?', 'I wouldn’t visit the Tech Lab because coding isn’t my jam.', 2], ['What is better: two expensive zones or three cheaper ones?', 'Three cheaper zones, because we need different experiences.', 3], ['Which zone would be the noisiest? Is it a problem?', 'The Music Room. It’s fine as long as we close the door.', 2], ['Suppose you could add a ninth zone. What would it be?', 'I’d add a small kitchen for hands-on cooking.', 2]
], sp, 'extra', 12));

window.L40_BANKS = { warmup, vocab, reading, nominal, conditional, relative, speaking };
})();
