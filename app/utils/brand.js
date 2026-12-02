/**
 * Jùgo brand system: the one place every design decision lives.
 *
 * The /branding page renders from this file, and the hex values mirror the
 * @theme colours in app/assets/css/tailwind.css (bg-forest, text-cream…).
 * Change a colour in both places, never just one.
 */

export const COLORS = {
  forest: '#2B402F',
  cream: '#FFF9EF',
  sage: '#4B6A4F',
  sand: '#EBDDC5',
  kraft: '#C9A27A',
  bark: '#5A3E2B',
  pulp: '#F28A2E',
  melon: '#EF5B6A',
};

export const PALETTE = [
  {
    group: 'Core',
    note: 'Ninety percent of everything. If you only remember two colours, these are them.',
    swatches: [
      {key: 'forest', name: 'Jùgo Green', hex: COLORS.forest, rgb: '43 64 47', share: '60%', role: 'Logo, headlines, dark grounds. The brand’s voice.', on: 'cream'},
      {key: 'cream', name: 'Pulp Cream', hex: COLORS.cream, rgb: '255 249 239', share: '30%', role: 'Light grounds, text on green. Never pure white.', on: 'forest'},
    ],
  },
  {
    group: 'Earth',
    note: 'Beige and brown warm the green up. Together they never take more than 10% of a piece.',
    swatches: [
      {key: 'sage', name: 'Sage', hex: COLORS.sage, rgb: '75 106 79', share: 'pattern', role: 'Tone-on-tone patterns on green. Large text only on cream.', on: 'cream'},
      {key: 'sand', name: 'Sand', hex: COLORS.sand, rgb: '235 221 197', share: '≤10%', role: 'Beige. Paper, cards, the second light ground.', on: 'forest'},
      {key: 'kraft', name: 'Kraft', hex: COLORS.kraft, rgb: '201 162 122', share: 'detail', role: 'Bags, sleeves, stamps. Surface only, never text.', on: 'forest'},
      {key: 'bark', name: 'Bark', hex: COLORS.bark, rgb: '90 62 43', share: '≤10%', role: 'Brown. Merch and the earthy dark ground.', on: 'cream'},
    ],
  },
];

/**
 * One accent per fruit. An accent appears only on pieces about that fruit,
 * never as general decoration, and takes at most 10% of the layout.
 * Fill an open slot by giving it a hex, a product name and status 'live'.
 */
export const ACCENTS = [
  {key: 'pulp', name: 'Pulp Orange', fruit: 'Orange', hex: COLORS.pulp, status: 'live', product: 'Pulp Fiction · Pop Off · Kulture Club · Sweet Spot', on: 'forest'},
  {key: 'melon', name: 'Melon Pink', fruit: 'Watermelon', hex: COLORS.melon, status: 'reserved', product: 'Next drop', on: 'forest'},
  {key: 'slot-3', name: 'Open slot', fruit: 'Mango? Lime?', hex: null, status: 'open'},
  {key: 'slot-4', name: 'Open slot', fruit: 'Pineapple? Guava?', hex: null, status: 'open'},
];

/** Text/ground pairs that pass contrast. Anything not listed: don't. */
export const PAIRINGS = [
  {bg: 'cream', fg: 'forest', ratio: '10.7', use: 'Everything'},
  {bg: 'forest', fg: 'cream', ratio: '10.7', use: 'Everything'},
  {bg: 'sand', fg: 'forest', ratio: '8.4', use: 'Everything'},
  {bg: 'bark', fg: 'cream', ratio: '9.3', use: 'Everything'},
  {bg: 'cream', fg: 'sage', ratio: '5.8', use: 'Body and up'},
  {bg: 'pulp', fg: 'forest', ratio: '4.5', use: 'Headlines, labels'},
  {bg: 'kraft', fg: 'forest', ratio: '4.8', use: 'Headlines, labels'},
  {bg: 'melon', fg: 'forest', ratio: '3.4', use: 'Headlines only'},
];

export const PATTERNS = [
  {
    variant: 'check',
    name: 'Warp Check',
    tag: 'The hero pattern',
    mood: 'Loud, social, ours. The checkerboard grid on Instagram, bent like the street.',
    use: ['Event posters', 'Morning Club events', 'Pop-up banners', 'Instagram grid anchors'],
    rule: 'Full bleed, or inside one shape (U-frame, sticker, a band). Type sits on a solid plate, never straight on the checks.',
    ways: [['forest', 'cream'], ['forest', 'sage'], ['bark', 'sand']],
  },
  {
    variant: 'slice',
    name: 'Pulp Slice',
    tag: 'The product pattern',
    mood: 'The orange, cut open, on repeat. Says what’s inside the cup.',
    use: ['Menu boards', 'Product launches', 'Cup sleeves', 'Packaging tape'],
    rule: 'The only pattern that may carry the fruit accent. Orange slices for orange drinks, melon slices for melon.',
    ways: [['forest', 'cream'], ['cream', 'forest', 'pulp'], ['forest', 'forest', 'pulp']],
  },
  {
    variant: 'drops',
    name: 'Drop Dots',
    tag: 'The quiet pattern',
    mood: 'The two drops from the logo as fizz. Texture, not a statement.',
    use: ['Behind text', 'Website sections', 'Receipts and cards', 'Stories'],
    rule: 'Keep it low contrast (tone-on-tone) so text can sit on top. Always big drop + small drop, never singles.',
    ways: [['forest', 'sage'], ['cream', 'sand'], ['sand', 'kraft']],
  },
  {
    variant: 'pour',
    name: 'Pour Stripes',
    tag: 'The energy pattern',
    mood: 'Juice poured, a little too fast. Wavy, loose, a bit retro.',
    use: ['Event and pop-up announcements', 'Reels covers', 'Banners', 'Cap side panels'],
    rule: 'Vertical only, like a pour. Pairs with one big headline and nothing else.',
    ways: [['cream', 'forest'], ['forest', 'cream'], ['sand', 'bark']],
  },
  {
    variant: 'words',
    name: 'Word Stack',
    tag: 'The voice pattern',
    mood: 'The wordmark on repeat, like your launch posts. Say it until it sticks.',
    use: ['Announcements', 'Merch backs', 'Packaging tape', 'Loading screens'],
    rule: 'Only the real wordmark (or one brand word: JOM SIP, MORNING CLUB). Solid rows, or alternate solid and outline. Over a fruit photo, it may go cream.',
    ways: [['forest', 'cream'], ['pulp', 'forest'], ['forest', 'sage']],
  },
  {
    variant: 'zebra',
    seed: 8, // opening seed shown on /branding
    name: 'Zest Zebra',
    tag: 'The crew pattern',
    mood: 'A classic broken-stripe hide, like the zest on an orange peel, worn like streetwear. The pattern you wear, not the one you sell.',
    use: ['Tees, caps, totes', 'Morning Club kit', 'Stickers and patches', 'Merch drop posts'],
    rule: 'Merch and community only, never on product posts or menus (that is Pulp Slice). Two brand colours, no fruit accent. Never in the same piece as Warp Check.',
    ways: [['cream', 'forest'], ['forest', 'cream'], ['sand', 'bark']],
  },
];

export const TRAITS = [
  {name: 'Bold', line: 'Big type, flat colour, one message per frame. Not loud.'},
  {name: 'Cheeky', line: 'One wink per piece: a pun, a drop, a sticker. Never three.'},
  {name: 'Pure', line: '100% fruit, nothing hidden. The design is as honest as the juice.'},
  {name: 'Kaki', line: 'Built for the crew. Malay and English mixed the way we actually talk.'},
];

export const VOICE = {
  do: [
    'PULP FICTION. 100% oranges, that’s it.',
    'Jom sip. Morning Club, Saturday 8am.',
    'We bring the bar. You bring the people.',
    'Thanks mucho for stopping by.',
  ],
  dont: [
    'Detox your body with our AMAZING juice!!!',
    'Boost immunity and lose weight fast',
    '🍊🍊🍊 OMG best juice ever 🍊🍊🍊',
    'Premium artisanal cold-pressed elixir experience',
  ],
};

export const DEVICES = [
  {key: 'uframe', name: 'The U-frame', line: 'The Ù is a cup. Crop hero photos into it: flat top, round bottom, about 3 : 4. One per layout.'},
  {key: 'drops', name: 'The Drops', line: 'The two bubbles above the Ù. Always a pair, big then small. Bullets, fizz, or the full stop.'},
  {key: 'sticker', name: 'The Sticker Cut', line: 'A thick ring in the opposite colour, tilted up to 6°. Prices, flavour names, “NEW”. One per layout.'},
  {key: 'stop', name: 'The Full Stop', line: 'Every headline ends in one. Said. Done. In hero moments it becomes a drop. No exclamation marks.'},
  {key: 'receipt', name: 'The Receipt', line: 'From the cup sticker: a zig-zag torn edge, dotted rules, lowercase list. For menus, prices and line-ups.'},
];

/**
 * The playbook: pick the row, follow it. No other decisions needed.
 * ground / pattern / device / accent must come from the lists above.
 */
export const RECIPES = [
  {piece: 'Product post', ground: 'Cream', pattern: 'None (photo)', device: 'U-frame', accent: 'That fruit, ≤10%', headline: 'Drink name.'},
  {piece: 'Event / pop-up poster', ground: 'Green', pattern: 'Warp Check', device: 'Sticker (date)', accent: 'None', headline: 'Where + when.'},
  {piece: 'Morning Club', ground: 'Green or Bark', pattern: 'Warp Check', device: 'Drops', accent: 'None', headline: 'MORNING CLUB.'},
  {piece: 'Announcement', ground: 'Green', pattern: 'Word Stack or Pour', device: 'Full stop', accent: 'None', headline: '≤ 5 words.'},
  {piece: 'Menu / price list', ground: 'Cream', pattern: 'Pulp Slice (edge)', device: 'Receipt', accent: 'Orange', headline: 'THE LINEUP.'},
  {piece: 'Story (9:16)', ground: 'Alternate', pattern: 'Drop Dots', device: 'Sticker', accent: 'Optional', headline: 'One line.'},
  {piece: 'Merch', ground: 'Cream, Green, Bark', pattern: 'Zest Zebra or Word Stack', device: 'Drops', accent: 'None', headline: 'JÙGO. / JOM SIP.'},
  {piece: 'Thank-you post', ground: 'Photo', pattern: 'None', device: 'Sticker', accent: 'None', headline: 'TERIMA KASIH.'},
];

export const CHECKLIST = [
  'Two brand colours lead. Accent only if the fruit is in the piece.',
  'One pattern, max. One signature device, max. Zebra stays on merch.',
  'Headline in Archivo Black caps, ≤ 5 words, ends in a full stop.',
  'Three type sizes at most: headline, body, label.',
  'Text sits on a solid ground, never straight on a pattern.',
  'Logo from the master file, on a plain ground, with clear space.',
];
