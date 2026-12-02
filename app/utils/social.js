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
    {code: 'S06', name: 'This week', use: 'Every stop this week. Pin to the “Where” highlight.'},
  ],
  // Light & photo set: cream, sand, pulp and melon lead; green only as an accent.
  storiesLight: [
    {code: 'S07', variant: 7, name: 'Editorial', use: 'Full-bleed photo, one giant line. The magazine-cover story.', photo: '/media/moodboard/oranges-stripe-shadow.jpg'},
    {code: 'S08', variant: 8, name: 'Sand U-frame', use: 'A product or process photo inside the U. Explains one thing.', photo: '/media/moodboard/oranges-on-branch.jpg'},
    {code: 'S09', variant: 9, name: 'Pulp polaroid', use: 'Today’s real photo, pinned on orange. Fast to make on the day.', photo: '/media/moodboard/cups-cheers.jpg'},
    {code: 'S10', variant: 10, name: 'Next fruit', use: 'Teaser for a new flavour. Melon is for watermelon only.', photo: '/media/moodboard/watermelon-sky.jpg'},
  ],
  posters: [
    {code: 'E01', name: 'Popping up', use: 'Event and pop-up announcement. Post it too.'},
    {code: 'E02', name: 'Morning Club', use: 'The run/walk + juice meet-up.'},
    {code: 'E03', name: 'Menu board', use: 'On the A-stand at the stall.'},
    {code: 'E04', name: 'This way', use: 'Wayfinding at markets: arrow to the stall.'},
    {code: 'E05', name: 'Event packages', use: 'Weddings, parties, office days.'},
  ],
};

/**
 * Event tiers: how loud an event gets on Instagram.
 * Small = stories only, saved to the "Where" highlight. Big = feed poster too.
 */
export const EVENT_TIERS = [
  {
    tier: 'Small',
    examples: 'Car boot sales, flea markets, bazaars, regular spots.',
    where: 'Stories only, saved to the “Where” highlight.',
    steps: ['This-week story (S06) early in the week', 'Countdown (S03) the day before', 'Find us (S01) on the day, then repost customers (S04)'],
    clean: 'Remove from the highlight once the event is over.',
  },
  {
    tier: 'Big',
    examples: 'Morning Club, a morning rave, launches, collabs, your own events.',
    where: 'Feed poster (E01 / E02) + stories, pinned until it’s over.',
    steps: ['Feed poster a week before, pin it', 'Countdown (S03) the last 3 days', 'Find us (S01) on the day, photo dump (P03) after'],
    clean: 'Unpin after; the dump post stays.',
  },
];

/**
 * This week's events. Add a line per event; the /social-media page builds
 * the stories from these. `tone`: 'night' (green) or 'day' (cream).
 */
export const EVENTS = [
  {key: 'cbs-cyberjaya', tier: 'Small', name: 'CBS Cyberjaya', short: 'CBS Cyberjaya', place: 'Cyberjaya', day: 'Fri', date: '4 Dec', time: '6:30pm till late', tone: 'night', countdown: 'Tomorrow.', today: 'Tonight.', countdownOn: 'Thu 3 Dec', todayOn: 'Fri 4 Dec, 6pm'},
  {key: 'car-boot-ukmsc', tier: 'Small', name: 'Car Boot Fiesta UKMSC', short: 'Car Boot Fiesta', place: 'Parking Umbi, HCTM', day: 'Sat & Sun', date: '5–6 Dec', time: '8am–1pm', tone: 'day', countdown: 'Tomorrow.', today: 'Today.', countdownOn: 'Fri 4 Dec, morning', todayOn: 'Sat 5 & Sun 6 Dec, 8am'},
];

export const HIGHLIGHTS = [
  {key: 'menu', name: 'Menu', icon: 'cup'},
  {key: 'where', name: 'Where', icon: 'pin'},
  {key: 'events', name: 'Events', icon: 'drops'},
  {key: 'crew', name: 'Crew', icon: 'orange'},
];

/**
 * Shoot list: reference photos (Unsplash, free licence) in public/media/moodboard.
 * They show the look to copy, not photos to post as ours. Reshoot each one with
 * our own cups, stall and people, then swap the file into the template.
 */
export const SHOOT_LIST = [
  {key: 'still', title: 'Still life in hard sun', why: 'Hard light and long shadows make a plain orange look like a poster.', shots: [
    {file: 'oranges-stripe-shadow.jpg', name: 'Shadow play', how: 'Oranges or a cup on striped fabric, low sun from the side, 8–10am or after 4pm. Shadows across the frame.', use: 'S07, P01', by: 'Nakul', handle: 'nakul_in', page: 'https://unsplash.com/photos/sa7NtJMLFKM'},
    {file: 'half-orange-colour-block.jpg', name: 'Colour block', how: 'Half an orange on an orange card, one lamp. Same trick on sand, green or melon paper.', use: 'S07, P02', by: 'Giorgio Trovato', handle: 'giorgiotrovato', page: 'https://unsplash.com/photos/YQVpD52cKpo'},
    {file: 'bottles-on-green.jpg', name: 'Product on green', how: 'Our cup or bottle in front of a hedge or green wall. Eye level, fill the frame.', use: 'P01, S05', by: 'ghassen dami', handle: 'gus66', page: 'https://unsplash.com/photos/AOBkFsiw8JI'},
    {file: 'pour-pitcher.jpg', name: 'The pour', how: 'Juice into a cup against a dark background. Burst mode, shoot 30, keep 1. Also the opening shot of a reel.', use: 'S05, Reels', by: 'Michael Navarro', handle: 'mitchnavar', page: 'https://unsplash.com/photos/2bqWnhje4Nk'},
  ]},
  {key: 'source', title: 'Where it comes from', why: 'The fruit tells the “fresh” story without saying it.', shots: [
    {file: 'oranges-on-branch.jpg', name: 'On the branch', how: 'Oranges with leaves still on: ask the supplier for a few with stems. Shoot up against the sky.', use: 'S08', by: 'Mary Borozdina', handle: 'mbacloud', page: 'https://unsplash.com/photos/maIK8u_GdrU'},
    {file: 'lone-orange-dusk.jpg', name: 'One orange, moody', how: 'A single fruit, dark background, light on one side. For quiet posts and Threads.', use: 'S07, P02', by: 'Emanuel Haas', handle: 'dermanuskript', page: 'https://unsplash.com/photos/U6fcs9aAe1k'},
    {file: 'market-crates.jpg', name: 'Crates at the stall', how: 'Top-down on our crates of oranges before opening. Messy is fine.', use: 'P03, S01', by: 'Annie Spratt', handle: 'anniespratt', page: 'https://unsplash.com/photos/lkU2PYstHM4'},
    {file: 'market-umbrella.jpg', name: 'The stall, wide', how: 'Step back across the road: canopy, crates, queue. One every event.', use: 'P03, S06', by: 'S O C I A L . C U T', handle: 'socialcut', page: 'https://unsplash.com/photos/3KvD6JFZWAU'},
  ]},
  {key: 'people', title: 'People holding cups', why: 'Faces and hands are what gets shared. Ask, then tag them.', shots: [
    {file: 'cups-cheers.jpg', name: 'Two cups, cheers', how: 'Two customers knock cups, background blurred. Phone portrait mode, cup in focus.', use: 'S09, S04', by: 'Artem Beliaikin', handle: 'belart84', page: 'https://unsplash.com/@belart84'},
    {file: 'cap-sip-flash.jpg', name: 'Flash sip', how: 'At night markets: phone flash on, close, mid-sip. Wear the Jùgo cap.', use: 'S04, P03', by: 'Leonardo Iribe', handle: 'leonardodbi', page: 'https://unsplash.com/photos/NvK7o6Ql498'},
    {file: 'picnic-cheers.jpg', name: 'From above', how: 'Group on the grass after Morning Club, shot from standing height, cups meeting in the middle.', use: 'P03, E02', by: 'S O C I A L . C U T', handle: 'socialcut', page: 'https://unsplash.com/photos/64So_utC26w'},
    {file: 'beach-run.jpg', name: 'Morning Club run', how: 'Shoot from the side and low as the group runs past. 7am light. Then the juice at the end.', use: 'E02, P05', by: 'Unsplash', handle: 'unsplash', page: 'https://unsplash.com/photos/c59hEeerAaI'},
    {file: 'watermelon-sky.jpg', name: 'Fruit to the sky', how: 'Hold the fruit or cup up against a clear sky. Works for every new flavour launch.', use: 'S10', by: '煜翔 肖', handle: 'edceee', page: 'https://unsplash.com/photos/G35D9jK1Bf0'},
  ]},
];

export const SHOOT_RULES = [
  'Natural light only. Morning or late afternoon; never the flat midday sun.',
  'One colour behind the subject: green leaves, sand wall, orange card, blue sky.',
  'Leave room at the top or bottom for the headline.',
  'Shoot vertical (9:16) first. Crop down to 4:5 for the feed later.',
  'Real hands, real cups, real stall. If it looks like stock, reshoot.',
];
