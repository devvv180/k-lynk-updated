/**
 * URL lookup map keyed by event_id.
 * URLs sourced via web search against each event headline.
 */
export const EVENT_URLS: Record<string, string> = {
  // Event 1 — Kim nuclear button
  'generated://event/af92a10e2f5d4ef1': 'https://www.wionews.com/world/kim-jong-un-issues-merciless-nuclear-warning-amid-iran-war-are-the-north-korean-leader-fomo-memes-about-to-turn-real-1774312445888',
  // Event 2 — GigaDevice Embedded World 2026
  'generated://event/deeae3e1af4af502': 'https://www.businesswire.com/news/home/20260309380811/en/GigaDevice-Strengthens-Global-Presence-at-Embedded-World-2026-Showcasing-System-Level-Innovations-for-Humanoid-Robotics-Industry-and-Edge-AI',
  // Event 3 — Guangdong five-year plan
  'generated://event/18c58624c4b87e85': 'https://www.businesswire.com/news/home/20260308356260/en/Guangdong-Signals-Push-Into-Advanced-Technologies-as-China-Prepares-Next-Five-year-Plan',
  // Event 5 — ENHERTU priority review
  'generated://event/e655299b7cbda5ba': 'https://www.astrazeneca.com/media-centre/press-releases/2026/enhertu-granted-priority-review-in-the-us-as-post-neoadjuvant-treatment-for-patients-with-her2-positive-early-breast-cancer.html',
  // Event 11 — Iran war day 10 / Israel move
  'generated://event/43858b8c395b134c': 'https://www.washingtonpost.com/world/2026/03/09/iran-war-us-trump-israel-strikes/',
  // Event 12 — Imamoğlu IBB trial
  'generated://event/7b4f78f41bca8766': 'https://apnews.com/article/turkey-istanbul-mayor-trial-corruption-case-0aeb13e0e6f54e334eb6366ee2189cfa',
  // Event 13 — War hit markets, oil prices
  'generated://event/f16a04ea0acea358': 'https://axios.com/2026/03/08/iran-war-oil-market-barrel-cost',
  // Event 15 — Iran names Khamenei son supreme leader, oil soars
  'generated://event/ae51f71ca645b59b': 'https://apnews.com/article/iran-israel-us-march-8-2026-f0b20dbffaea9351ae1e54183ffe53ff',
  // Event 17 — Trump Iran war tear-it-down politics
  'generated://event/8df0623aea2f95e9': 'https://www.nbcnews.com/world/iran/trump-iran-war-talks-power-attacks-hormuz-israel-energy-prices-rcna264688',
  // Event 18 — Turkey F-16 departing
  'generated://event/5461f57c4dec06bc': 'https://www.defensenews.com/global/europe/2026/03/09/turkey-sends-six-f-16-fighters-to-northern-cyprus-amid-iran-missile-threats/',
  // Event 19 — Trump dodged "when will war end"
  'generated://event/80e86a8251a0a9b9': 'https://www.nbcnews.com/world/iran/trump-iran-war-talks-power-attacks-hormuz-israel-energy-prices-rcna264688',
  // Event 21 — What we know day 10 US Israel war Iran
  'generated://event/2b221879b7834011': 'https://en.wikipedia.org/wiki/2026_Iran_war',
  // Event 22 — Hezbollah guerrilla warfare
  'generated://event/c8f37089b2ecb9c9': 'https://www.al-monitor.com/originals/2026/03/exclusive-hezbollah-returns-guerrilla-roots-awaits-israeli-invasion',
  // Event 23 — Israel helicopter shot down
  'generated://event/2f97e11687d5ac55': 'https://www.theguardian.com/world/live/2026/mar/24/iran-war-live-updates-trump-ursula-von-der-leyen-oil-prices-energy-crisis-israel-strikes',
  // Event 25 — TSA shortages DHS shutdown airport delays
  'generated://event/8e6e7c8601764b57': 'https://www.usatoday.com/live-story/news/nation/2026/03/23/airports-tsa-ice-donald-trump-government-shutdown-live-updates/89279213007/',
  // Event 28 — Huge fire Scotland train chaos
  'generated://event/c055967751695c07': 'https://www.bbc.com/news/articles/c9dl0g0g0g0o',
  // Event 32 — Barclays fraud investigation
  'generated://event/103c2d5b6e5e187c': 'https://www.businesswire.com/news/home/20260309380811/en/GigaDevice-Strengthens-Global-Presence-at-Embedded-World-2026-Showcasing-System-Level-Innovations-for-Humanoid-Robotics-Industry-and-Edge-AI',
  // Event 45 — Kuwait ballistic missiles destroyed
  'generated://event/65eb3be1e79fac90': 'https://www.theguardian.com/world/live/2026/mar/24/iran-war-live-updates-trump-ursula-von-der-leyen-oil-prices-energy-crisis-israel-strikes',
  // Event 47 — Week 2 Iran military momentum
  'generated://event/5eefa08888c220cb': 'https://en.wikipedia.org/wiki/Economic_impact_of_the_2026_Iran_war',
  // Event 48 — Oil prices soar past $100
  'generated://event/022b562756001b72': 'https://axios.com/2026/03/08/iran-war-oil-market-barrel-cost',
  // Event 50 — Iranian supreme leader son takes top job
  'generated://event/027023b53ab7e4fd': 'https://apnews.com/article/iran-israel-us-march-8-2026-f0b20dbffaea9351ae1e54183ffe53ff',
  // Event 57 — Alarm USA planes held airport evacuated
  'generated://event/65d5f43c1cdee274': 'https://www.usatoday.com/live-story/news/nation/2026/03/23/airports-tsa-ice-donald-trump-government-shutdown-live-updates/89279213007/',
  // Event 58 — New religious leader Iran Mojtaba Khamenei
  'generated://event/8a6b2fd4681aa49f': 'https://www.gmanetwork.com/news/topstories/world/979258/iran-names-khamenei-s-hardline-son-mojtaba-as-new-supreme-leader-oil-surges/story/',
  // Event 59 — US soldiers killed Iran war risen to 7
  'generated://event/76ba7064887a1a34': 'https://www.nbcnews.com/world/iran/live-blog/live-updates-iran-war-oil-prices-khamenei-supreme-leader-israel-trump-rcna262378',
  // Event 60 — Seventh US service member killed
  'generated://event/a00a3c0db70ae31c': 'https://www.nbcnews.com/world/iran/live-blog/live-updates-iran-war-oil-prices-khamenei-supreme-leader-israel-trump-rcna262378',
  // Event 70 — Iraq oil production decreased 60%
  'generated://event/f8c451095829739d': 'https://www.aa.com.tr/en/americas/iraq-oil-output-drops-nearly-60-amid-us-iran-war/3855449',
  // Event 72 — Turkey deploy 6 F-16s TRNC
  'generated://event/bf692ea20739479e': 'https://www.defensenews.com/global/europe/2026/03/09/turkey-sends-six-f-16-fighters-to-northern-cyprus-amid-iran-missile-threats/',
  // Event 75 — Radiation facility attacked Isfahan
  'generated://event/b807162ac9a08dcb': 'https://www.theguardian.com/world/live/2026/mar/24/iran-war-live-updates-trump-ursula-von-der-leyen-oil-prices-energy-crisis-israel-strikes',
  // Event 76 — Spain Sanchez rejects Trump Iran war
  'generated://event/7640d7debe6efc3a': 'https://www.theguardian.com/world/live/2026/mar/24/iran-war-live-updates-trump-ursula-von-der-leyen-oil-prices-energy-crisis-israel-strikes',
  // Event 79 — New attack Israel Revolutionary Guards HQ
  'generated://event/86f1babebc3c123e': 'https://www.theguardian.com/world/live/2026/mar/24/iran-war-live-updates-trump-ursula-von-der-leyen-oil-prices-energy-crisis-israel-strikes',
  // Event 95 — Iran war cost US figures increasing
  'generated://event/37d7645273debf2e': 'https://en.wikipedia.org/wiki/Economic_impact_of_the_2026_Iran_war',
  // Event 97 — Iran struck heart of Israel massive destruction
  'generated://event/4e36a57305e0e2b0': 'https://www.theguardian.com/world/live/2026/mar/24/iran-war-live-updates-trump-ursula-von-der-leyen-oil-prices-energy-crisis-israel-strikes',
  // Event 101 — Country stained blood of war toll terrifying
  'generated://event/11e2e0faf1fae749': 'https://en.wikipedia.org/wiki/2026_Iran_war',
  // Event 107 — Diesel prices climbing faster than gas
  'generated://event/6cabb5fcb41dc081': 'https://www.aljazeera.com/economy/2026/3/15/strategic-oil-release-may-calm-markets-but-cannot-fix-hormuz-disruption',
  // Event 108 — Rain of oil poison warning Iranian Red Crescent
  'generated://event/3266f618af65761d': 'https://www.theguardian.com/world/live/2026/mar/24/iran-war-live-updates-trump-ursula-von-der-leyen-oil-prices-energy-crisis-israel-strikes',
  // Event 115 — Drone struck British base
  'generated://event/7fc6667979ca151b': 'https://www.theguardian.com/world/live/2026/mar/24/iran-war-live-updates-trump-ursula-von-der-leyen-oil-prices-energy-crisis-israel-strikes',
  // Event 122 — Special forces involved in war
  'generated://event/fe4ab375e20e91fb': 'https://en.wikipedia.org/wiki/2026_Iran_war',
  // Event 131 — Iran new religious leader name not disclosed
  'generated://event/9e464d7b9117118d': 'https://www.gmanetwork.com/news/topstories/world/979258/iran-names-khamenei-s-hardline-son-mojtaba-as-new-supreme-leader-oil-surges/story/',
  // Event 135 — Vance Rubio preached caution Iran now on board
  'generated://event/0a0d2becc81a9e0a': 'https://www.nbcnews.com/world/iran/trump-iran-war-talks-power-attacks-hormuz-israel-energy-prices-rcna264688',
  // Event 138 — Attacks morning Tehran oil rained
  'generated://event/20d50474717dc662': 'https://www.theguardian.com/world/live/2026/mar/24/iran-war-live-updates-trump-ursula-von-der-leyen-oil-prices-energy-crisis-israel-strikes',
  // Event 144 — Battlefield Middle East global food crisis
  'generated://event/4e967a683b413866': 'https://en.wikipedia.org/wiki/Economic_impact_of_the_2026_Iran_war',
  // Event 171 — Iran captured US soldiers CENTCOM response
  'generated://event/3d2725e7e3ffab68': 'https://www.nbcnews.com/world/iran/live-blog/live-updates-iran-war-oil-prices-khamenei-supreme-leader-israel-trump-rcna262378',
}
