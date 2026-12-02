/**
 * Jùgo social playbook: channels, feed cycle, cadence and template index.
 * The /social-media page renders from this file. Templates live in
 * app/components/social/ (SocialPost, SocialStory, SocialPoster).
 */

export const DRINKS = [
  {name: 'Pulp Fiction', recipe: '100% orange'},
  {name: 'Pop Off', recipe: 'orange · soda'},
  {name: 'Kulture Club', recipe: 'orange · yakult'},
  {name: 'Sweet Spot', recipe: 'orange · rose syrup'},
];

export const CHANNELS = [
  {
    key: 'instagram',
    name: 'Instagram',
    handle: '@jugo.my',
    role: 'The shop window.',
    line: 'Where people decide if Jùgo looks worth the trip. Everything here follows the brand book: templates, grid rhythm, real photos.',
    formats: [
      {name: 'Feed posts', note: '3 a week. Carousels over single images: they get swiped, saved and shared.'},
      {name: 'Reels', note: '1–2 a week. 7–15 s: the press, the pour, the queue. Reach to new people comes from here.'},
      {name: 'Stories', note: 'Every day you trade. Location, today’s drinks, polls, reposts of customers.'},
    ],
  },
  {
    key: 'threads',
    name: 'Threads',
    handle: '@jugo.my',
    role: 'The voice.',
    line: 'Text first, low effort, very human. Three friends running a juice stand, talking like themselves. No templates, no polish.',
    formats: [
      {name: 'One-liners', note: 'Cheeky shower thoughts about oranges, mornings, Putrajaya traffic.'},
      {name: 'Polls', note: 'Let the crew decide: the next fruit, the next drink name, where to pop up.'},
      {name: 'Behind the juicer', note: 'Build in public: prep at 6am, sold out at 11, what went wrong.'},
    ],
  },
];

/**
 * The 9-post cycle. Post in this order and repeat; every row of three on the
 * profile grid ends up as one green, one cream, one photo or pattern.
 * `template` points at a template code below.
 */
export const CYCLE = [
  {n: 1, what: 'Product hero', why: 'What we sell, shot in the street style.', template: 'P01'},
  {n: 2, what: 'Photo dump', why: 'Carousel of the week: people, queue, mess. Most saves.', template: 'P03'},
  {n: 3, what: 'Statement', why: 'One cheeky line. The voice, in big type.', template: 'P02'},
  {n: 4, what: 'Event poster', why: 'Where we’ll be next. Repost of the A-stand.', template: 'E01'},
  {n: 5, what: 'Lineup', why: 'The four drinks. Doubles as the menu.', template: 'P04'},
  {n: 6, what: 'Real people', why: 'A customer or the crew, mid-sip. Photo only, no template.', template: 'photo'},
  {n: 7, what: 'Statement', why: 'Another line. Keeps green in the grid.', template: 'P02'},
  {n: 8, what: 'Product hero', why: 'Next drink in the lineup.', template: 'P01'},
  {n: 9, what: 'Crew / merch', why: 'Morning Club or a merch drop. The community.', template: 'P05'},
];

export const PINNED = [
  {what: 'The lineup', why: 'New visitors see the menu first.'},
  {what: 'Where to find us', why: 'Next pop-up or the regular spot.'},
  {what: 'Event packages', why: 'Weddings and office orders pay the bills.'},
];

export const WEEK = [
  {day: 'Mon', ig: 'Story: where we are this week', threads: 'Poll'},
  {day: 'Tue', ig: 'Post (cycle)', threads: 'One-liner'},
  {day: 'Wed', ig: 'Reel', threads: '—'},
  {day: 'Thu', ig: 'Post (cycle) + story countdown', threads: 'Behind the juicer'},
  {day: 'Fri', ig: 'Stories: today, open, come by', threads: 'One-liner'},
  {day: 'Sat', ig: 'Stories all day + reposts', threads: 'Reply to everyone'},
  {day: 'Sun', ig: 'Post (cycle), often the dump', threads: '—'},
];

export const THREADS_EXAMPLES = [
  'oranges are just sunlight you can squeeze. anyway we open at 8',
  'next fruit after orange. you pick:\nwatermelon\nmango\npineapple',
  'sold out by 11 again. we are three guys with one juicer. bring us your patience and we bring you pulp',
];

export const CAPTION = {
  formula: ['One line in the brand voice.', 'One useful fact: where, when, what.', 'One nudge: come by, save this, tag your kaki.'],
  example: 'Kulture Club is back.\nSat 8am–12pm, [venue].\nTag the one who still owes you a drink.',
  rules: ['Max 3 hashtags, at the end, only real ones (#putrajaya #pressedjuice).', 'No emoji walls. One, if it earns it.', 'Malay and English mixed the way you talk.'],
};

export const TEMPLATES = {
  posts: [
    {code: 'P01', name: 'Product hero', use: 'A drink, in the U-frame, with its price.'},
    {code: 'P02', name: 'Statement', use: 'One line in big type. Green.'},
    {code: 'P03', name: 'Photo dump cover', use: 'First slide of a carousel.'},
    {code: 'P04', name: 'Lineup', use: 'The menu. Pin it.'},
    {code: 'P05', name: 'Crew drop', use: 'Merch and Morning Club. Zebra.'},
  ],
  stories: [
    {code: 'S01', name: 'Open today', use: 'Where and until when. Add a location sticker.'},
    {code: 'S02', name: 'Pick one', use: 'Poll or quiz sticker over the four drinks.'},
    {code: 'S03', name: 'Countdown', use: 'Before an event. Add the countdown sticker.'},
    {code: 'S04', name: 'Spotted', use: 'Repost a customer’s photo. Tag them.'},
    {code: 'S05', name: 'Drink spotlight', use: 'One drink, full screen, with a link sticker.'},
  ],
  posters: [
    {code: 'E01', name: 'Popping up', use: 'Event and pop-up announcement. Post it too.'},
    {code: 'E02', name: 'Morning Club', use: 'The run/walk + juice meet-up.'},
    {code: 'E03', name: 'Menu board', use: 'On the A-stand at the stall.'},
    {code: 'E04', name: 'This way', use: 'Wayfinding at markets: arrow to the stall.'},
    {code: 'E05', name: 'Event packages', use: 'Weddings, parties, office days.'},
  ],
};
