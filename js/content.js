// Everything the site says: the places, the five celebrations and where replies go.
// Edit the wording here; the page is built from it.

const RSVP_URL = 'https://script.google.com/macros/s/AKfycbw3h-hzdMCt8taNeVjqE6zaC06MLC0zxIhUUK-m_PxWtL0G7vfNq36p2Zjeoc7FRUxi/exec';
const REPLY_BY = 'February 1, 2027';
// the shared Google Drive folder guests add their photos to (set its sharing to "Anyone with the link: Editor")
// guests can upload photos from when the first celebration starts (vandj.fyi/?photos=open opens it early, for testing)
const PHOTOS_OPEN = '2027-07-06T17:00:00-06:00';
// the two hotels holding rooms at a group rate for our guests (shown on the thank-you note after a reply)
const HOTELS = [
  { name: 'Hampton by Hilton', url: 'https://www.hilton.com/en/attend-my-event/yycaphx-vnj-7bbb380f-ce01-4fa6-b483-729a901f6ed0/' },
  { name: 'Homewood Suites by Hilton', url: 'https://www.hilton.com/en/attend-my-event/yychwhw-vnj-b8fd425c-1f63-410f-b059-1411fe09c6d8/' },
];
const PHOTOS_URL = 'https://drive.google.com/drive/folders/1lzv2aita0vLEqfwGmLuj5_H0zek2ifAR';

// priv: the address is shared with guests privately, so there's no map link
const PLACES = {
  'Dhaliwal House': { address: 'Rocky View County, AB', priv: true },
  'Venice Banquet Hall': { address: '4310 104 Ave NE #2202, Calgary' },
  'Empire Estate': { address: '284065 Township Rd 245A, Rocky View County, AB' },
  'Empire Banquet Hall': { address: '4826 11 St NE, Calgary, AB' },
};

// for: which guest lists see the event (v Vanya's side, j Jasneal's side, w wedding and reception only)
// art / cap: the event's painting and its description; wash: the card's background; ink: its accent colour
// fit: show the whole painting on the card rather than filling it; crop: where to anchor a painting that fills its card
// sw: the colours to wear
// day / time / ends: July 2027, Calgary time; ends is only used for the add-to-calendar buttons (12 am = midnight)
const EVENTS = [
  {
    for: 'vj', name: 'Mehndi', hindi: 'मेहंदी', day: 6, weekday: 'Tuesday', time: '5 pm', ends: '10 pm',
    at: 'Dhaliwal House',
    short: 'The henna ceremony',
    about: 'A mehndi for both families: henna for anyone who wants a design, with songs and food. It’s relaxed, so come for as long as you like.',
    meaning: 'Henna is a blessing for the bride. The deeper the colour, the saying goes, the deeper the love, and the groom’s name is often hidden somewhere in the design for him to find.',
    wear: 'Yellows and greens, festive Indian wear', wearShort: 'Yellows and greens, festive Indian wear', sw: ['#E9B824', '#F2D15C', '#7FA650'],
    art: 'p-humming', fit: true, cap: 'A hummingbird among pink blossoms', wash: '#E3ECD3', ink: '#2F5D45',
  },
  {
    for: 'vj', name: 'Sangeet & Jaggo', hindi: 'संगीत · जागो', day: 7, weekday: 'Wednesday', time: '6 pm', ends: '12 am',
    at: 'Venice Banquet Hall',
    short: 'Dancing and the jaggo',
    about: 'A night of music and dancing with both families. The Jaggo is the Punjabi tradition of parading with a decorated pot of lamps, singing to wake up the neighbourhood.',
    meaning: 'The Sangeet is a pre-wedding night of music and dancing, when both families come together to celebrate before the big day. Jaggo means “wake up”: the lamps are carried out to announce to everyone nearby that a wedding is coming.',
    wear: 'Jewel tones, festive Indian wear', wearShort: 'Jewel tones, festive Indian wear', sw: ['#14305E', '#7B1E4A', '#0F6B5C'],
    art: 'p-peacock', fit: true, cap: 'A peacock on a flowering branch', wash: '#DCE3F0', ink: '#14305E',
  },
  {
    for: 'vj', name: 'Haldi', hindi: 'हल्दी', day: 8, weekday: 'Thursday', time: '4 pm', ends: '7 pm',
    at: 'Dhaliwal House',
    short: 'Turmeric paste and blessing for the couple',
    about: 'Family and friends smear turmeric paste on the couple for luck and a glow before the wedding. It’s messy and very fun.',
    meaning: 'Turmeric is a blessing of purity. It is said to cleanse the couple before the wedding, and it leaves them glowing.',
    wear: 'Yellow, casual Indian wear', wearShort: 'Yellow, casual Indian wear', sw: ['#F2C230', '#E9A820', '#FFF0B8'],
    art: 'p-haldi', fit: true, cap: 'A brass bowl of marigolds with a marigold garland and fresh turmeric root', wash: '#FCF2C8', ink: '#A87A0C', // turmeric yellow is too pale for text, so a deeper gold
  },
  {
    for: 'vjw', name: 'Wedding', hindi: 'विवाह', day: 9, weekday: 'Friday', time: '8 am', ends: '2 pm',
    at: 'Empire Estate',
    short: 'The Anand Karaj and the pheras',
    about: 'The day starts with the baraat, the groom’s procession, and the milni, where the two families meet and garland each other, over tea. Then the Anand Karaj, the Sikh ceremony of four rounds around the Guru Granth Sahib, and the pheras, the Hindu ceremony around the sacred fire.',
    meaning: 'Anand Karaj means “blissful union”. Four hymns, the laavan, are sung, and at each one the couple walk around the Guru Granth Sahib. At the pheras they circle the sacred fire and make their vows to each other, with the fire as witness.',
    schedule: [['8:00 am', 'Baraat departs'], ['9:00 am', 'Milni and tea'], ['10:30 am', 'Anand Karaj'], ['12:30 pm', 'Pheras']],
    wear: 'Indian formal; please avoid white and red. Please cover your head for the Anand Karaj; scarves will be provided.', wearShort: 'Indian formal, no white or red', sw: ['#C95C7A', '#2F7D79', '#C9A35A'],
    art: 'p-arch-mango', fit: true, cap: 'A painted arch and pavilion with a bird of paradise', wash: '#F6EAD8', ink: '#8E1F3F',
  },
  {
    for: 'vjw', name: 'Reception', hindi: 'स्वागत', day: 10, weekday: 'Saturday', time: '6 pm', ends: '12 am',
    at: 'Empire Banquet Hall',
    short: 'The reception',
    about: 'Vanya and Jasneal’s grand entrance as a married couple, then dinner, speeches and dancing late into the night.',
    meaning: 'The reception is the couple’s first party as husband and wife.',
    wear: 'Evening formal, Indian or Western', wearShort: 'Evening formal, Indian or Western', sw: ['#1E2A44', '#6B2E3E', '#C9A35A'],
    art: 'recep-n', crop: '50% 30%', cap: 'Two parakeets on a glowing brass lantern under a crescent moon, with jasmine and roses', wash: '#EFE7DA', ink: '#4A2545',
  },
];

// Vanya's list: the Singhs' Cocktail Hour opens Sangeet night, on the same card
const VANYA_SANGEET = {
  schedule: [['TBA', 'The Singhs’ Cocktail Hour'], ['6:00 pm', 'Sangeet & Jaggo']],
  noFrom: true,
  about: 'The evening opens with the Singhs’ Cocktail Hour, hosted by Vanya’s family (time to come). Then a night of music and dancing with both families, and the Jaggo: the Punjabi tradition of parading with a decorated pot of lamps, singing to wake up the neighbourhood.',
};

// the guest list this page is for. vandj.fyi on its own is the wedding and reception; vandj.fyi/v and /j
// (v.html, j.html) open index.html?list=v or ?list=j, and the address bar is put back to /v or /j
const LIST = (/[?&]list=([vj])\b/.exec(location.search) || [])[1] || 'w';
const LIST_NAME = { v: 'Vanya', j: 'Jasneal', w: 'Wedding + reception' }[LIST];
if (LIST !== 'w') {
  const local = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname);   // the preview server has no /v, only v.html
  const rest = location.search.replace(/[?&]list=[vj]\b/, '').replace(/^&/, '?');   // anything else in the address stays (like ?photos=open)
  history.replaceState(null, '', './' + LIST + (local ? '.html' : '') + rest + location.hash);
}
const MY_EVENTS = EVENTS
  .filter(e => e.for.includes(LIST))
  .map(e => (LIST === 'v' && e.day === 7 ? { ...e, ...VANYA_SANGEET } : e));
