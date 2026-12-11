// Site settings. Environment variables (set on the Render service) override the defaults.

export const SITE = {
  name: 'Puzzle Rung',
  url: (process.env.SITE_URL || 'https://puzzle-rung.onrender.com').replace(/\/$/, ''),
  gscToken: process.env.GSC_TOKEN || '', // Google Search Console meta-tag verification
};

export const INDEXNOW_KEY = '61ff26b5c280017ee48331707e9399cb';

/** Day 1 of both puzzles (the studio's cryptic clue of the day also starts here). */
export const DAY1 = '2026-12-05';

/** Day D goes live once it is this hour (UTC) on D: 04:00 UTC = 23:00 US Eastern the night before. */
export const PUBLISH_HOUR_UTC = 4;

/** Days of future puzzles the page script carries, so "today" is right even if a rebuild is missed. */
export const UPCOMING_DAYS = 60;

/** App Store provider token for campaign links (App Store Connect → app → Analytics → Campaigns →
 *  Generate a Campaign Link; read 2026-12-11). Public: it appears in every campaign link. */
export const APPSTORE_PT = process.env.APPSTORE_PT || '118712129';

export const APPS = {
  logicgrids: {
    name: 'Logic Grids', sub: 'Crown Puzzles', play: 'com.idealai.logicgrids', ios: '6841566515', icon: '/assets/app-logicgrids.png',
    blurb: 'A new grid every day, a 300-level journey from 5×5 to 10×10, time attack and a weekly 9×9. Its hints explain every step, like ours.',
  },
  cryptic: {
    name: 'Cryptic Daily', sub: 'Crossword Coach', play: 'com.idealai.cryptic', ios: '6832075752', icon: '/assets/app-cryptic.png',
    blurb: 'A 5×5 cryptic mini every day and a coach that explains any clue step by step. Free to play, no ads.',
  },
  spellbee: {
    name: 'SpellBee', sub: 'Spelling Bee Tutor', play: 'com.idealai.spellbee', ios: '6768096917', icon: '/assets/app-spellbee.png',
    blurb: 'Spelling practice for kids: paste the school list, hear each word, practice the hard ones. No ads.',
  },
};

/** Google Play link with an install referrer (Play Console shows installs by UTM). */
export function playUrl(key, campaign) {
  const ref = encodeURIComponent(`utm_source=puzzlerung&utm_medium=web&utm_campaign=${campaign}`);
  return `https://play.google.com/store/apps/details?id=${APPS[key].play}&referrer=${ref}`;
}

/** App Store link with a campaign token (App Analytics → Campaigns). */
export function iosUrl(key, campaign) {
  const pt = APPSTORE_PT ? `pt=${APPSTORE_PT}&` : '';
  // Apple's campaign token allows at most 40 characters.
  const ct = encodeURIComponent(`puzzlerung-${campaign}`.slice(0, 40));
  return `https://apps.apple.com/app/apple-store/id${APPS[key].ios}?${pt}ct=${ct}&mt=8`;
}
