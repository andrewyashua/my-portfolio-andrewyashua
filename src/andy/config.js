/**
 * Central configuration and feature flags for Comic Andy's personality layer.
 */

export const FEATURES = {
  speechBubble: true,
  cueSystem: true,
  devLab: true,
  laneCard: true,
  nameWelcome: true,
  cursorStare: true,
  cursorDodge: true,
  cursorDrag: true,
  fiveClickGrump: true,
  projectCues: true,
  linkCues: true,
  socialProps: true,
  footerWave: true,
  footerRappel: false, // Skipped per spec option (standard arc/web-swing used)
  spotifyDance: true,
  readAlong: true,
  idleVariety: true,
  impatient: true,
  slowScrollAmble: true,
  tabReturn: true,
  timeOfDay: true,
  seasons: true,
  loadingBusy: true,
  quips: true,
  konami: true,
  ambientSound: true,
  mobileLongPress: true,
  tilt: false, // Skipped: iOS requires DeviceOrientationEvent.requestPermission()
};

export const TIMINGS = {
  coverScale: 0.72,
  coverExtraTopMargin: 64,
  sitAfter: 7.5,
  impatientWatch: 10,
  impatientTap: 13,
  hangStart: 14,
  hangEnd: 22,
  sleepAfter: 25,
  nightSleepAfter: 18,
  laneSleepAfter: 40,
  actMinGap: 3.2,
  actMaxGap: 8.0,
  chatterMinGapMs: 8000,
  chatterMaxPerMin: 4,
  stareRestMs: 1200,
  starePokeMs: 3000,
  stareCooldownMs: 25000,
  dodgeCooldownMs: 4000,
  dodgeSpeedThreshold: 1.8, // px/ms
  dodgeRadius: 220,
  dragHoldMs: 250,
  fiveClickWindowMs: 2500,
  projectHoverIntentMs: 250,
  laneHoverIntentMs: 150,
  linkCooldownMs: 6000,
  linkGlobalCooldownMs: 2000,
  tabLookUpMinMs: 5000,
  tabSleepMinMs: 30000,
  tabReturnCooldownMs: 20000,
  busyShowMs: 1500,
  busyBubbleMs: 3000,
  konamiCooldownMs: 15000,
  longPressMs: 500,
};

export const CUE_PRIORITY = {
  AMBIENT: 0,
  GAZE: 20,
  HOVER: 30,
  TAP: 40,
  SCENE: 50,
  FORCED: 60,
};

// Exact case-insensitive match on cleaned name (max 6 entries)
export const NAME_EASTER_EGGS = {
  andy: 'Ha, we share a name!',
  andrew: 'Ha, we share a name!',
  claude: 'Fancy meeting you here.',
  mum: 'Hi Mum! 👋',
  mom: 'Hi Mum! 👋',
  mummy: 'Hi Mum! 👋',
};

export const LANE_RESPONSES = {
  hiring: {
    bubble: "Let's talk shop.",
    followUp: 'Resume and contact are down there.',
  },
  collaborate: {
    bubble: "Let's build something.",
    followUp: 'Projects and contact are right down there.',
  },
  looking: {
    bubble: 'Take your time.',
    followUp: '',
  },
  skip: {
    bubble: 'No worries!',
    followUp: '',
  },
};

export const SOCIAL_HOST_MAP = [
  { hosts: ['instagram.com', 'instagr.am'], prop: 'camera', act: 'point' },
  { hosts: ['x.com', 'twitter.com'], prop: 'megaphone', act: 'point' },
  { hosts: ['github.com'], prop: 'miniLaptop', act: 'point' },
  { hosts: ['linkedin.com'], prop: '', act: 'handshakeOffer' },
  { hosts: ['substack.com', 'medium.com', 'wikipedia.org', 'en.wikipedia.org'], prop: 'book', act: 'write' },
  { hosts: ['open.spotify.com', 'spotify.com'], prop: 'headphones', act: 'headphonesBob' },
];

export const SEASONS = [
  { from: '12-10', to: '01-02', prop: 'santaHat', id: 'christmas' },
  { from: '10-25', to: '10-31', prop: 'witchHat', id: 'halloween' },
  { from: '10-01', to: '10-01', prop: 'greenWhiteGreenHeadband', id: 'independence' },
];

// Set to { from: 'MM-DD', to: 'MM-DD' } or 'MM-DD' when ready
export const BIRTHDAY = null;

export const QUIPS = [
  'Still here?',
  'Nice scroll.',
  'Built from scratch in Abuja.',
  'Mind the torn paper.',
  'Try tapping a word!',
  'Web-swinging is good cardio.',
  'Coffee check?',
  'Every pixel hand-rigged.',
  'Tap me if you dare.',
  'Scrolling smoothly.',
];

export const IDLE_ACT_WEIGHTS = [
  { act: 'lookAround', weight: 25 },
  { act: 'yawnStretch', weight: 14 },
  { act: 'checkWatch', weight: 16 },
  { act: 'juggle', weight: 10 },
  { act: 'tieShoe', weight: 10 },
  { act: 'headScratch', weight: 18 },
  { act: 'swingLegs', weight: 20, sitOnly: true },
  { act: 'backflip', weight: 4 },
];
