/* LESSON 40 · VOCABULARY BANK — 36 виразів Unit 4 (уроки 31, 34, 37).
   Єдине джерело для Vocabulary Sprint, довідника Words, Alias, Random Wheel і сторінки місії. */
(function () {
'use strict';
const CATS = {
  passions:   { t: 'Passions & Talents',     color: '#a78bfa', letter: 'A' },
  gaming:     { t: 'Gaming & Board Games',   color: '#2dd4bf', letter: 'B' },
  creativity: { t: 'Creativity & Flow',      color: '#fbbf24', letter: 'C' }
};
const RAW = {
  passions: [
    ['can’t shut up about it', 'не може перестати про це говорити', 'Talk about something all the time.', 'Leo loves gaming and can’t shut up about it.'],
    ['total geek for [X]', 'справжній фанат чогось', 'Someone who knows and loves a lot about something.', 'I’m a total geek for astronomy.'],
    ['deep in it', 'повністю занурений у щось', 'Very involved in an activity or interest.', 'She’s deep in it right now.'],
    ['lowkey obsessed', 'трохи одержимий чимось, хоча не афішує цього', 'Really interested in something without making it obvious.', 'I’m lowkey obsessed with photography.'],
    ['that’s my jam', 'це саме те, що мені подобається', 'Something you really enjoy.', 'Creative activities? That’s my jam!'],
    ['mad skills in [X]', 'надзвичайні навички в чомусь', 'Being extremely good at something.', 'Mia has mad skills in painting.'],
    ['not just a phase', 'це не просто тимчасове захоплення', 'An interest that will probably last.', 'Music is not just a phase for him.'],
    ['turn heads', 'привертати увагу', 'Make people notice you or something.', 'Her amazing artwork turns heads.'],
    ['the go-to person for [X]', 'людина, до якої звертаються по допомогу', 'The person everyone asks for help with something.', 'Leo is our go-to person for gaming.'],
    ['one-of-a-kind', 'унікальний, єдиний у своєму роді', 'Completely unique or special.', 'Our hangout is one-of-a-kind.']
  ],
  gaming: [
    ['perseverance', 'наполегливість', 'Continuing to try even when something is difficult.', 'Winning takes perseverance.'],
    ['glitch', 'технічний збій', 'A small technical error.', 'A glitch stopped the game.'],
    ['revive', 'оживити, повернути до гри', 'Bring someone back into the game.', 'Can you revive your teammate?'],
    ['noob', 'новачок', 'Someone who is new to a game.', 'Everyone was a noob once.'],
    ['rage quit', 'покинути гру через злість', 'Stop playing because you are angry.', 'He rage quit after losing.'],
    ['gamer tag', 'ігровий нікнейм', 'Your username in an online game.', 'What’s your gamer tag?'],
    ['lag', 'затримка в грі або з’єднанні', 'A delay between an action and the game’s response.', 'The lag made it difficult to play.'],
    ['mayhem', 'хаос, безлад', 'A situation full of noise and confusion.', 'The final round was complete mayhem.'],
    ['sore loser', 'людина, яка не вміє програвати', 'Someone who behaves badly after losing.', 'Don’t be a sore loser.'],
    ['bluff', 'блефувати', 'Pretend to have something or know something you don’t.', 'Sometimes you need to bluff to win.'],
    ['take turns', 'робити щось по черзі', 'Let each person do something one after another.', 'Everyone must take turns.'],
    ['team up', 'об’єднатися в команду', 'Work together with someone.', 'Let’s team up for the next round.'],
    ['draw a card', 'витягнути картку', 'Take a card from a pile.', 'Draw a card and read the challenge.'],
    ['roleplay', 'грати певну роль', 'Pretend to be a character or another person.', 'We can roleplay different characters.'],
    ['deck', 'колода карт', 'A set of playing cards.', 'Shuffle the deck before playing.'],
    ['roll the dice', 'кидати гральні кубики', 'Throw the dice to get a random number.', 'Roll the dice to start your turn.']
  ],
  creativity: [
    ['time flies', 'час летить', 'Time seems to pass very quickly.', 'Time flies when you’re having fun.'],
    ['fully locked in', 'повністю зосереджений', 'Completely focused on an activity.', 'He was fully locked in during the game.'],
    ['fully present', 'повністю присутній у теперішньому моменті', 'Paying attention to what is happening right now.', 'Music helps me stay fully present.'],
    ['in the zone', 'у стані потоку', 'Focused, enjoying something and performing well.', 'She was in the zone while painting.'],
    ['lost track of time', 'втратив відчуття часу', 'Didn’t notice how much time had passed.', 'We lost track of time while playing.'],
    ['ideas just poured out', 'ідеї просто лилися потоком', 'Creative ideas came easily and quickly.', 'Once we started, ideas just poured out.'],
    ['hands-on', 'практичний, із безпосередньою участю', 'Learning or working by doing something yourself.', 'I love hands-on activities.'],
    ['get in your creative bag', 'увімкнути свою креативність', 'Start using your imagination and creative skills.', 'It’s time to get in your creative bag.'],
    ['mentally recharged', 'розумово відновлений', 'Feeling refreshed and ready to think again.', 'I feel mentally recharged after drawing.'],
    ['pushed to your limit', 'випробуваний на межі можливостей', 'Challenged to use almost all your abilities.', 'This challenge pushed us to our limit.']
  ]
};
const list = [];
Object.keys(RAW).forEach(c => RAW[c].forEach(r => list.push({ id: 'w' + String(list.length + 1).padStart(2, '0'), w: r[0], cat: c, ua: r[1], def: r[2], ex: r[3] })));
window.L40V = { CATS, list, byWord: w => list.find(v => v.w === w) };
})();
