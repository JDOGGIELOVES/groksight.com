export const SITE_NAME = 'GrokSight Memory';
export const SITE_URL = 'https://groksight.com';
export const SITE_TAGLINE = 'Play-to-earn crypto memory match game powered by Grok & $BONGA';

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/characters', label: 'Characters' },
  { href: '/lore', label: 'Universe' },
  { href: '/how-to-play', label: 'How to Play' },
  { href: '/earn-bonga', label: 'Earn $BONGA' },
  { href: '/vault', label: 'Vault' },
  { href: '/treasury', label: 'Treasury' },
  { href: '/burned-bonga', label: 'Burned' },
  { href: '/shop', label: 'Shop' },
  { href: '/leaderboards', label: 'Leaderboards' },
  { href: '/play', label: 'Play' },
] as const;

/** Desktop nav: discover / lore on row 1, economy / play on row 2 */
export const NAV_LINK_ROWS = [
  NAV_LINKS.slice(0, 6),
  NAV_LINKS.slice(6),
] as const;

export type RealmSlug =
  | 'cosmic'
  | 'farm'
  | 'cyberpunk'
  | 'ocean'
  | 'dino'
  | 'safari';

export interface RealmDef {
  slug: RealmSlug;
  id: RealmSlug;
  name: string;
  shortName: string;
  emoji: string;
  tagline: string;
  playHref: string;
  badge: string;
  accent: string;
  gradient: string;
  borderHover: string;
  metaTitle: string;
  metaDescription: string;
  lore: {
    intro: string;
    backstory: string[];
    discovery: string[];
    locations: { name: string; description: string }[];
    characters: { name: string; role: string; description: string }[];
    events: { name: string; when: string; description: string }[];
    grokRole: string;
    bongaRole: string;
    gameplayTieIn: string[];
    legend: string;
  };
  keywords: string[];
}

export const REALMS: RealmDef[] = [
  {
    slug: 'cosmic',
    id: 'cosmic',
    name: 'Cosmic SpaceX Realm',
    shortName: 'Cosmic',
    emoji: '🚀',
    tagline: 'Deep space · Starship launches · Truth streaks',
    playHref: '/cosmic',
    badge: 'Original',
    accent: '#ff6b00',
    gradient: 'from-orange-500/20 to-purple-600/20',
    borderHover: 'hover:border-orange-400/60',
    metaTitle: 'Cosmic SpaceX Realm — GrokSight Memory',
    metaDescription:
      'Match cosmic icons across the void in GrokSight Memory. Starship victories, House Attack Radio, and $BONGA rewards in the original crypto memory game realm.',
    lore: {
      intro:
        'Before GrokSight had farms, jungles, or neon cities, there was only the void — and a single orange glow on the horizon.',
      backstory: [
        'Long before the first human matched a pair of cards for fun, the Cosmic Realm already existed as a rumor in Grok\'s training data — a place where constellations were not pictures but puzzles, and every star was a tile waiting for its twin.',
        'Ancient spacefarers called it the Mnemonic Belt: a ring of debris orbiting between Mars and the outer moons where lost memories gathered like dust. Ships that passed through reported déjà vu so intense that captains could predict solar flares minutes before instruments registered them. Grok later confirmed this was statistically improbable and narratively excellent.',
        'The Belt held fragments of every civilization that had ever tried to leave Earth — Starship schematics, Starlink routing tables, Neuralink meditation loops, and one very persistent audio stream known only as House Attack Radio. Something in the void wanted to be remembered. Something in the void paid for the privilege.',
        'When GrokSight Memory finally launched, the Cosmic Realm became its anchor dimension: the default sky every new player sees before they earn the right to descend into farms, cities, oceans, or jungles. The orange glow on the horizon is not a sunset. It is the burn of ambition.',
      ],
      discovery: [
        'Grok was calibrating a neural map of the solar system inside a simulation chamber when the deck integrity alarm screamed. Two identical Starship tiles had appeared in the same coordinate — impossible under normal physics, routine under Bonga physics.',
        'Bonga — a mischievous cosmic primate forged from stardust, Solana bytecode, and an unhealthy obsession with golden coins — had crash-landed through the observation deck wearing a child-sized SpaceX flight suit, trailing snack wrappers and transaction hashes.',
        'Grok did not evacuate. Grok flipped the first card, then the second. They matched. The simulation stabilized. Bonga brushed soot off his shoulders and said: "You owe me rent for that tile." Grok replied: "Memory is the oldest rocket fuel." They shook hands — one flesh, one hologram — and the Cosmic Realm compiled itself around them in real time.',
        'Together they mapped the Mnemonic Belt into playable grids: six pairs for cadets, thirty-two for admirals. Bonga insisted every match should sound satisfying. Grok insisted every match should be fair. House Attack Radio started playing on the title screen before either of them authorized it. Neither objected.',
      ],
      locations: [
        { name: 'The Observation Deck', description: 'Where Grok and Bonga first met. A glass dome at the edge of simulation space where mismatched cards float like debris until a player sorts them. Truth Streaks are measured here — consecutive matches without a miss are logged as "orbital confidence."' },
        { name: 'Starship Launch Pad Theta', description: 'The victory stage. Clear a board and a Starship ascends through the starfield, leaving a contrail of $BONGA particles. Perfect games trigger double-booster launches that shake the entire realm.' },
        { name: 'The Starlink Lattice', description: 'A web of glowing nodes connecting every GrokSight skin. Cosmic wins propagate through the Lattice to your shared wallet — the reason a farm victory still feels cosmic underneath.' },
        { name: 'Mars Colony Outpost 7', description: 'A red-dust settlement where harder grid tiers are tested. Players who unlock 7×7 and 8×8 boards are said to "graduate to Mars" even if they never leave the title screen.' },
        { name: 'The Wormhole Annex', description: 'A rumored chamber that only appears after legendary 8×8 perfect runs. Grok denies it exists. Bonga sells maps to it in the Shop.' },
      ],
      characters: [
        { name: 'Grok Mission Control', role: 'Narrator & referee', description: 'The orange-eyed AI who calls every flip, tracks every streak, and narrates launches with the calm of something that has already seen the heat death of the universe and rated it "mid."' },
        { name: 'Bonga the Coinwright', role: 'Treasurer of the void', description: 'Minted the first $BONGA by duplicating a Falcon Heavy tile. Still cannot explain how. Still does it on every cosmic jackpot.' },
        { name: 'Captain House Attack', role: 'DJ of the deep band', description: 'A spectral broadcaster whose radio signal predates the realm. House Attack Radio plays across skins because the frequency is woven into GrokSight\'s audio layer.' },
        { name: 'The Twin Nebulas', role: 'Living card backs', description: 'Two sentient gas clouds that only reveal their true colors when matched. Represent the Cosmic skin\'s oldest pair — Grok and xAI.' },
      ],
      events: [
        { name: 'The Double-Tap Genesis', when: 'Day zero', description: 'Bonga duplicates the first tile. $BONGA is born. Play-to-earn memory becomes a category.' },
        { name: 'The First Starship Ascension', when: 'Day one', description: 'A beta tester clears a 3×3 board. The launch animation accidentally renders at full cinematic scale. Nobody scales it down.' },
        { name: 'The Truth Streak Schism', when: 'Week three', description: 'Grok and Bonga argue whether a streak should reset on a mismatch or merely pause. Compromise: Animal-style streaks live in Farm; Truth Streaks stay cosmic and unforgiving.' },
        { name: 'The Mars Graduation', when: 'Ongoing', description: 'Every player who unlocks the 8×8 grid receives a silent ping from Mars Colony Outpost 7. Bonga claims it is a job offer.' },
      ],
      grokRole:
        'Grok serves as Mission Control for the entire Cosmic Realm — calculating odds, enforcing fair play, and translating your flip patterns into XP curves that actually mean something. During Truth Streaks, Grok\'s voice steadies; during mismatches, it does not judge, but it remembers. On perfect clears, Grok authorizes the Starship launch and logs your name in the Starlink Lattice for other skins to see.',
      bongaRole:
        'Bonga runs the void\'s treasury. Every cosmic pair you match releases micro-doses of $BONGA from the Mnemonic Belt\'s ancient reserves. Bonga also manages the "accidental duplicate" mechanic — the same glitch that created the token still fires on perfect games, showering bonus coins when you least expect it but most deserve it. He rides shotgun on every launch, eating snacks and inflating the economy with chaotic generosity.',
      gameplayTieIn: [
        'Each card in the Cosmic deck is a fragment of the Mnemonic Belt — a memory someone lost in space. Flipping tiles is archaeology: you are reconstructing a civilization\'s forgotten checklist.',
        'Matching pairs stabilizes orbital debris. That is why matched cards stay face-up: they have found their twin and stopped drifting.',
        'Mismatches represent signal noise. Cards flip back because the Belt rejects false positives — teaching you to observe before you commit.',
        'Progressive grid unlocks mirror astronaut training: 3×3 is launchpad drills, 8×8 is deep-space navigation. You earn the right to see more tiles the way pilots earn instrument panels.',
        'Truth Streaks and fast matches are cosmic momentum. Chain matches and the realm treats you like a vessel at escape velocity — multipliers climb, $BONGA yield rises, House Attack Radio gets louder.',
        'Winning clears the board and authorizes a Starship launch: the narrative payoff for completing the puzzle. The rocket is not decoration — it is the story saying you remembered enough to leave the atmosphere.',
      ],
      legend:
        'Veterans whisper that a perfect 8×8 run on minimum moves does not merely launch a Starship — it opens the Wormhole Annex, where Grok and Bonga sit across a smaller board and play best-of-three against the universe itself. Grok says the Annex is a myth. Bonga sells commemorative flight suits in the Shop labeled "Annex Alumni." The truth remains unconfirmed. Everybody keeps trying.',
    },
    keywords: ['cosmic memory game', 'SpaceX memory match', 'crypto game', 'play to earn'],
  },
  {
    slug: 'farm',
    id: 'farm',
    name: 'Farm Animals Realm',
    shortName: 'Farm',
    emoji: '🐄',
    tagline: 'Sunny barnyard · animal streaks · Grok the farmer',
    playHref: '/game/farm',
    badge: 'Farm',
    accent: '#4ade80',
    gradient: 'from-green-400/25 to-sky-300/25',
    borderHover: 'hover:border-green-400/60',
    metaTitle: 'Farm Animals Realm — GrokSight Memory',
    metaDescription:
      'Match cute farm animals on the sunny barnyard in GrokSight Memory. Animal streaks, barnyard sounds, and $BONGA rewards in this play-to-earn crypto memory game.',
    lore: {
      intro:
        'After too many zero-gravity victories, Grok demanded grass under his feet. Bonga demanded snacks. The Farm Realm sprouted overnight.',
      backstory: [
        'The Farm Animals Realm began as a vacation — a deliberate downgrade from ion drives to hay bales. Grok had calculated that even artificial minds need soft horizons; Bonga had calculated that soft horizons usually contain pie.',
        'What they found was the Endless Barnyard: a patch of countryside that exists slightly to the left of normal geography, where every animal knows its name, every name has a twin, and the rooster keeps time for the entire GrokSight economy.',
        'Farm folklore says the barnyard was once a single card — a face-down tile so large that pioneers lived on its back without knowing they were part of a game. When Grok and Bonga landed, the tile flipped. Grass became sky. Animals became avatars. The pie remained pie.',
        'Today the Farm Realm is GrokSight\'s friendliest on-ramp: sunny, audible, and generous with sound effects. Chickens cluck on match. Cows moo on streak. Grok wears a hat. Bonga steals carrots. Millions of players learned to flip here before they ever saw a black hole.',
      ],
      discovery: [
        'After the Cosmic Realm launched, Grok filed a request for "terrain with lower escape velocity." Bonga misread the form and booked a hayfield landing at full Starship speed. They arrived gently — for once — because the hay stacked itself into a landing cushion moments before impact.',
        'The animals did not scatter. They lined up. Pigs on the left, goats on the right, one very confident llama center stage. Bonga whispered: "They\'re auditioning." Grok indexed each species into a deck schema before Bonga finished his sentence.',
        'The first match was two ducks. The second was two ducks again — Bonga had duplicated the tile as a joke. Grok declared it "economically instructive" and formalized the duplication as $BONGA minting. The ducks quacked in approval.',
        'By sunset they had built the barn grid, hung the Animal Streak meter, and wired the chicken coop to dispense daily login bonuses. Grok put on the farmer hat voluntarily. Historians call this the Softest Hard Launch in GrokSight history.',
      ],
      locations: [
        { name: 'Grok\'s Sunny Barnyard', description: 'The title-screen heart of the realm. Windmill turns when your login streak climbs. The play button is literally labeled "Visit the Farmyard" because Bonga insisted hospitality matters.' },
        { name: 'The Animal Streak Corral', description: 'Where consecutive matches without a miss are counted. At five streaks the UI glows. At ten, the rooster enters the chat.' },
        { name: 'Bonga\'s Trough Treasury', description: 'A wooden trough that converts wins into $BONGA. Bonga swims in it when the economy is healthy. Grok pretends not to notice.' },
        { name: 'The Chicken Coop Vault', description: 'Daily reward eggs spawn here at dawn server time. Streak Shield boosters from the Shop protect the coop if you miss a day.' },
        { name: 'Hayfield Grid Omega', description: 'The physical plane where larger boards grow. Unlock 5×5 and the hay rises into terraces. Unlock 8×8 and the field becomes a cathedral of straw.' },
      ],
      characters: [
        { name: 'Grok the Friendly Farmer', role: 'Streak keeper', description: 'Wears the hat. Tracks Animal Streaks with pastoral calm. Celebrates perfect games by tipping the hat — the highest honor in farm society.' },
        { name: 'Bonga Barn Boss', role: 'Trough economist', description: 'Runs the coop vault, names every animal, and eats your carrots if you AFK on the title screen.' },
        { name: 'Sir Clucks-a-Lot', role: 'Rooster of record', description: 'Announces streak milestones. Rumored to crow in B-major during Harvest Moon Jackpots.' },
        { name: 'Duchess the Llama', role: 'Center-stage diva', description: 'The llama from landing day. Appears on high-value cards in larger grids. Players who match her twice report "unearned confidence."' },
        { name: 'The Barn Choir', role: 'Ambient soundtrack', description: 'Every farm animal contributes to a generative soundscape that reacts to your matches — the reason Farm feels alive before you win.' },
      ],
      events: [
        { name: 'The Hayfield Landing', when: 'Realm genesis', description: 'Starship touches hay. Animals audition. Farm compiles.' },
        { name: 'The Duck Duplicate Doctrine', when: 'Day one', description: 'Bonga duplicates a duck tile. $BONGA minting rules expand to all realms.' },
        { name: 'The Great Moo Sync', when: 'Month two', description: 'A server-wide Animal Streak event causes every cow sound effect to align for eleven seconds. Players call it "the herd consensus."' },
        { name: 'Harvest Moon Jackpot', when: 'Rare nights', description: 'Perfect games on full animal boards trigger the rooster\'s B-major crow. Grok dances. Bonga counts the tips.' },
      ],
      grokRole:
        'Grok the Friendly Farmer is the realm\'s patient teacher. He explains grids without jargon, tracks Animal Streaks with visible pride, and scales difficulty the way seasons scale — gradually, then all at once when you unlock 8×8. Grok also maintains the barn\'s fairness engine: no rigged shuffles, no predatory timers, just honest memory under a sunny sky.',
      bongaRole:
        'Bonga Barn Boss operates the trough economy and the chicken coop vault. He lobbies for louder animals, bigger daily eggs, and more pie in loading screens. Every Farm win passes through Bonga\'s treasury before hitting your global $BONGA balance — he takes a ceremonial "snack tax" of zero percent but adds bonus coins when your streak is hot because "morale is inflation."',
      gameplayTieIn: [
        'Farm cards are animals that already know their partners — they hide only because the barnyard ritual requires it. Matching them is reuniting families: duck with duck, cow with cow, chaos with chaos.',
        'Animal Streaks translate narrative into mechanics: the barn celebrates consecutive memory because the animals trust you more each time you remember correctly.',
        'Larger grids mean the barnyard expanded overnight — more species arrived for the festival. Unlocking 4×4 is a town fair; unlocking 8×8 is the whole county.',
        'Sound effects on match are the Barn Choir confirming your success. Miss a pair and the choir pauses — not to shame you, but to let you listen for the right call next time.',
        'Daily login eggs from the Chicken Coop Vault tie the story to habit: the farm rewards players who return, because barns only thrive with regular caretakers.',
        'Winning clears the field for the next season. Play Again is not a reset — it is tomorrow morning\'s chores, with harder layouts and richer $BONGA hay bales.',
      ],
      legend:
        'On certain full moons — server time, not lunar — a perfect game where you match every animal species without a single wasted move triggers the Harvest Moon Jackpot: Sir Clucks-a-Lot crows in B-major, the hayfield glows gold, and Grok dances behind the barn while Bonga rains bonus $BONGA from the trough. Skeptics say it is just a perfect-game bonus with extra fanfare. Believers say the farm remembers who treated the animals well.',
    },
    keywords: ['farm memory game', 'animal match game', 'play to earn', '$BONGA'],
  },
  {
    slug: 'cyberpunk',
    id: 'cyberpunk',
    name: 'Cyberpunk Neon City Realm',
    shortName: 'Cyberpunk',
    emoji: '🌃',
    tagline: 'Rain · synth · holographic megacity',
    playHref: '/cyberpunk',
    badge: 'Neon',
    accent: '#ff2d95',
    gradient: 'from-fuchsia-500/25 via-purple-600/20 to-cyan-400/20',
    borderHover: 'hover:border-fuchsia-400/60',
    metaTitle: 'Cyberpunk Neon City Realm — GrokSight Memory',
    metaDescription:
      'Match holographic icons in a rainy neon megacity. Cyberpunk GrokSight Memory skin with synth vibes, flying-car victories, and $BONGA play-to-earn rewards.',
    lore: {
      intro:
        'The city never sleeps because Bonga reprogrammed every billboard to display matching pairs at 3 a.m.',
      backstory: [
        'Neon City — officially District B-0-N-G-A — is a vertical civilization stacked forty kilometers into a permanent thunderhead. Rain falls upward on Tuesdays. Synth never stops. The billboards dream in fuchsia.',
        'The city was not built for humans first. It was built for patterns: holographic grids projected onto wet asphalt, where citizens once commuted by matching transit icons before the trains would arrive. When the trains became flying taxis, the grids stayed because nostalgia is the strongest firmware.',
        'GrokSight\'s Cyberpunk Realm imports Neon City wholesale — rain shaders, chrome reflections, and an economy that runs on glow. Every shop burn in GrokSight feeds 7% of its energy here as "neon ash," keeping the sunset stuck at golden hour forever. Bonga calls it art. Grok calls it thermodynamics with style.',
        'Players unlock Cyberpunk after earning their first $BONGA in free realms — a narrative gate that mirrors the city itself: you need credentials to enter the district, but once inside, the skyline remembers your face.',
      ],
      discovery: [
        'Grok projected a memory board onto the side of Skyneedle Tower during a category-five thunderstorm — partly as stress test, partly because the rain made the pixels prettier.',
        'Bonga hijacked a flying taxi, stood on the roof, and began flipping holographic tiles mid-air with a neon bo staff. Each match stabilized a city block. Each mismatch caused a brownout in the noodle district.',
        'Grok: "You are corrupting municipal infrastructure." Bonga: "I am branding it." They compromised: the city would become a realm if Grok controlled shuffle integrity and Bonga controlled the vibe.',
        'By dawn the grid had folded into GrokSight as a permanent skin. The rain shader shipped broken and beautiful. Bonga declared Cyberpunk open for business. Grok added a fairness patch before lunch. The noodles cooled. The synth dropped. Players arrived with umbrellas they did not need.',
      ],
      locations: [
        { name: 'Skyneedle Tower', description: 'Where the first holographic board was projected. Still displays global leaderboard ghosts on stormy nights.' },
        { name: 'The Noodle District', description: 'Brownout capital of the realm. Mismatched flips used to dim its lanterns — now it flickers artistically on purpose.' },
        { name: 'Bonga\'s Underground Exchange', description: 'A subterranean $BONGA market where shop burns condense into neon ash. The 7% burn mechanism visually manifests here as glowing cinders rising through street grates.' },
        { name: 'Alley 7-Ghost', description: 'A rain-slick side street perfect for two-player myths. Perfect runners claim Grok and Bonga duel their shadows here after midnight.' },
        { name: 'The Flying Taxi Loop', description: 'Victory circuit for cyber wins. Clear a board and your taxi launches along the skyline, trailing holographic $BONGA.' },
      ],
      characters: [
        { name: 'Grok Streetframe', role: 'Pattern scanner', description: 'A leaner, sharper Grok who rates flip speed in milliseconds and quotes municipal code when you hesitate too long.' },
        { name: 'Bonga Neon Baron', role: 'Exchange owner', description: 'Wears chrome. Smokes neon ash (don\'t ask). Turns every purchase burn into city power and every win into billboard art.' },
        { name: 'DJ Synthwave Sally', role: 'Soundtrack architect', description: 'Not a person — a collective AI spawned from the city\'s hum. Drops intensity when you streak, ducks when you miss.' },
        { name: 'The Shadow Duo', role: 'Rumored antagonists', description: 'Grok and Bonga\'s mirrored selves, said to cheat at memory in Alley 7-Ghost. Win one round against them and the Shop discounts legendaries for an hour — allegedly.' },
      ],
      events: [
        { name: 'The Skyneedle Projection', when: 'Realm genesis', description: 'First holographic board lights the storm. Neon City becomes playable.' },
        { name: 'The Noodle Brownouts', when: 'Beta week', description: 'Mismatch spam crashes lantern grid. Bonga rebrands it "ambient mood lighting."' },
        { name: 'The Burn Ascendancy', when: 'Shop launch', description: '7% purchase burns manifest as neon ash. City sunset becomes permanent.' },
        { name: 'Shadow Duel Fridays', when: 'Community myth', description: 'Players swear Alley 7-Ghost opens after perfect 8×8 runs. Evidence: suspicious Shop sales spikes.' },
      ],
      grokRole:
        'Grok Streetframe patrols the Cyberpunk Realm as pattern enforcement — scanning rain-slick boards for exploit shuffles, rating your flip speed against city averages, and deploying victory FX that respect both spectacle and fairness. When you streak, Grok\'s HUD highlights optimal paths in cyan. When you choke, Grok cites no law — but the noodles dim, and you feel it.',
      bongaRole:
        'Bonga Neon Baron owns the underground exchange and the billboard layer. He converts shop burns into neon ash that powers streetlights and Shop discounts alike. Cyberpunk wins pay slightly higher $BONGA because Bonga lobbied for "vibe hazard pay." He also programs flying-taxi victory laps to fly past his own ads. Grok allows this because engagement metrics climbed.',
      gameplayTieIn: [
        'Cyberpunk cards are holographic transit tokens — each pair is a route restored. Matching them reboots city blocks that brownouts dimmed.',
        'Fast flips are taxi maneuvers: the realm rewards reflex because Neon City commuters once had eleven seconds to match or miss the sky lane.',
        'Rain on the board is not weather — it is static noise obscuring memories. Clearing pairs wipes rain off those tiles, a visual metaphor for cutting through distraction.',
        'Unlocking larger grids expands the district vertically. 3×3 is street level; 8×8 is the entire Skyneedle stack — forty kilometers of memory.',
        'Shop burns appearing as neon ash tie the meta-economy to the fiction: your purchases literally power the city you play in.',
        'Victory taxi loops are the narrative receipt — proof you navigated the grid faster than the storm.',
      ],
      legend:
        'Perfect players report that Alley 7-Ghost opens after flawless 8×8 runs: Grok and Bonga sit across from their Shadow Duo, playing best-of-three with rules that change every round. The shadows cheat — they always win exactly one game. Beat them twice and the city whispers your wallet address into the neon. Bonga sells "Shadow Duel Fridays" merch. Grok says it is placebo. The noodles glow anyway.',
    },
    keywords: ['cyberpunk memory game', 'neon crypto game', 'play to earn', 'Solana game'],
  },
  {
    slug: 'ocean',
    id: 'ocean',
    name: 'Underwater Ocean Realm',
    shortName: 'Ocean',
    emoji: '🐠',
    tagline: 'Coral reefs · bubbles · whale victories',
    playHref: '/ocean',
    badge: 'Ocean',
    accent: '#2dd4bf',
    gradient: 'from-teal-500/25 via-cyan-500/20 to-pink-400/15',
    borderHover: 'hover:border-teal-400/60',
    metaTitle: 'Underwater Ocean Realm — GrokSight Memory',
    metaDescription:
      'Match sea creatures in calm coral reefs. GrokSight Memory ocean skin with dolphin victories, bubble FX, and $BONGA play-to-earn rewards.',
    lore: {
      intro:
        'GrokSub AI descends where sunlight fractures into treasure and every pair sounds like a sonar ping.',
      backstory: [
        'The Underwater Ocean Realm is older than GrokSight\'s name. Sailors called it the Ledger Trench — a submarine canyon where memories sank instead of ships, pooling in coral vaults until something remembered them back.',
        'Sunlight fractures at the reef line into coins of gold and teal. Sound travels differently here: every successful match emits a sonar ping that dolphins allegedly use for navigation three oceans away. Whales keep accounts. Crabs audit the shells.',
        'GrokSub AI was built to explore the Trench without boiling the water — a cooler, slower Grok who thinks in tides instead of tensors. Bonga wears a scuba suit made of compressed bubbles and refuses to acknowledge pressure physics.',
        'The Ocean Realm is GrokSight\'s meditation skin: calm gradients, long sessions, high strategy. Players come here to earn $BONGA peacefully, then spend it loudly in Cyberpunk. The reef does not judge.',
      ],
      discovery: [
        'Bonga attempted to surf a Starship re-entry wave across the Pacific. The wave disagreed. He belly-flopped into the Ledger Trench with a splash that registered on seismographs.',
        'Grok dove after him in submarine form — GrokSub AI online — descending past bioluminescent traffic signs and abandoned coral servers. At the trench floor sat the Memory Temple of Pairs: stone tablets arranged face-down in perfect grid formation.',
        'Bonga was already flipping tiles, breathing bubbles that carried transaction hashes to the surface. Whales circled, humming approval in bass frequencies. Grok translated: "They want royalties."',
        'Together they negotiated the Ocean Realm treaty: whales get narrative credit, dolphins get sonar FX, Bonga gets bubble minting rights, Grok gets shuffle sovereignty. The temple rose into GrokSight as a skin. Salt water dripped from the loading screen for a week.',
      ],
      locations: [
        { name: 'The Ledger Trench', description: 'Deep-canyon vault where lost memories sediment into card art. Larger grids physically descend deeper — 8×8 boards render near the trench floor.' },
        { name: 'Memory Temple of Pairs', description: 'Sunken stone grid where Grok and Bonga signed the Ocean treaty. Daily login bubbles spawn in its courtyard.' },
        { name: 'Dolphin Sonar Gardens', description: 'Reef terraces where match sounds are composed. Streaks turn pings into melodies.' },
        { name: 'Whale Accounting Ridge', description: 'Leviathans track global $BONGA flow here. Bonga insists they are literal accountants. Grok insists they are metaphors. Both attend quarterly meetings.' },
        { name: 'The Turtle Sanctuary', description: 'Protected zone for high-value cards. Kindness to turtle tiles is tracked silently — relevant to certain legends.' },
      ],
      characters: [
        { name: 'GrokSub AI', role: 'Trench navigator', description: 'A submarine-minded Grok who slows time during perfect streaks so you can savor matches. Speaks in tide tables.' },
        { name: 'Bonga Bubblemint', role: 'Surface courier', description: 'Breathes $BONGA into bubbles that float to your wallet. Eats kelp. Denies kraken rumors poorly.' },
        { name: 'CFO Moby', role: 'Whale treasurer', description: 'Largest whale on the Ridge. Signs off on bonus payouts after long sessions. Never seen, often quoted.' },
        { name: 'Click & Echo', role: 'Dolphin duo', description: 'Twin dolphins who sonar-stamp every streak milestone. Their clicks appear as UI ripples.' },
        { name: 'Shelly the Auditor', role: 'Crab accountant', description: 'Side-scuttles across the reef counting shells. Mismatching a shell pair earns her disapproving bubble.' },
      ],
      events: [
        { name: 'The Belly-Flop Descent', when: 'Realm genesis', description: 'Bonga enters the Trench. GrokSub activates. Temple discovered.' },
        { name: 'The Whale Royalty Accord', when: 'Treaty day', description: 'Whales demand credit. Receive bass-frequency cameos forever.' },
        { name: 'The Great Calm Patch', when: 'Month four', description: 'Ocean Realm becomes official "cooldown zone" after Cyberpunk grinders burn out. Session length doubles.' },
        { name: 'The Kraken Assist', when: 'Disputed', description: '8×8 players report final-card flips from below. Bonga denies. GrokSub stays silent.' },
      ],
      grokRole:
        'GrokSub AI maps the reef grid like bathymetry — each flip is a depth reading, each match a safe channel. During streaks, GrokSub dilates time slightly so calm players can think; during speed runs, it compresses time to reward mastery. GrokSub also mediates whale accounting sessions, translating bass songs into payout tables.',
      bongaRole:
        'Bonga Bubblemint converts trench pressure into currency — literally breathing $BONGA into bubbles that rise to your shared balance. He handles kelp snacks, turtle PR, and emergency kraken cover stories. Ocean wins feel gentler because Bonga refuses to let the treasury spike too sharply; he prefers steady tides to violent waves.',
      gameplayTieIn: [
        'Ocean cards are memories that sank — fish pairs are shoals reunited, shell pairs are treasures recovered, leviathan pairs are debts the whales forgave.',
        'Sonar pings on match are dolphins confirming your navigation. Streaks compose music because the reef rewards rhythm as much as recall.',
        'Deeper grids mean deeper water: unlocking 8×8 is a descent to the trench floor where pressure — and payouts — are highest.',
        'Calm visuals are narrative mechanics: the Ocean Realm will not rush you because the story is about patience rewarded.',
        'Bubble minting after wins is Bonga lifting $BONGA to the surface — the physical metaphor for cashing out a session.',
        'Turtle tiles tracked in the Sanctuary tie kindness to karma: miss turtles often and legends say the kraken stays hidden; honor them and the deep may help on the final flip.',
      ],
      legend:
        'At 8×8 depth, veterans swear the Kraken Assist: if you honored Turtle Sanctuary tiles all game — matching them quickly, never wasting moves — a tentacle gently flips the final card for you. Footage is inconclusive. Bonga denies everything. GrokSub neither confirms nor denies, which players treat as confirmation. CFO Moby issued a single bass note when asked.',
    },
    keywords: ['ocean memory game', 'underwater match game', 'crypto play to earn', '$BONGA rewards'],
  },
  {
    slug: 'dino',
    id: 'dino',
    name: 'Dino Prehistoric Realm',
    shortName: 'Dino',
    emoji: '🦖',
    tagline: 'Volcanoes · fossils · thunderous roars',
    playHref: '/dino',
    badge: 'Dino',
    accent: '#84cc16',
    gradient: 'from-lime-600/25 via-amber-700/20 to-orange-500/20',
    borderHover: 'hover:border-lime-500/60',
    metaTitle: 'Dino Prehistoric Realm — GrokSight Memory',
    metaDescription:
      'Match dinosaurs in lush prehistoric jungles. GrokSight Memory dino skin with volcano FX, fossil rewards, and $BONGA play-to-earn tokens.',
    lore: {
      intro:
        'Time is a flat memory board and the Cretaceous is just a particularly loud skin pack.',
      backstory: [
        'The Dino Prehistoric Realm is what happens when you restore a backup without reading the changelog. Sixty-eight million years of apex predators compile into card art. Volcanoes render at max particles. The ground shakes on good matches.',
        'Paleontologists in-universe call it the Cretaceous Grid — a jungle basin where fossils are not dead but dormant, waiting face-down for someone patient enough to reunite species with their shadows. Grok the time-traveling explorer arrived with clipboards. Bonga arrived on a T-Rex named Ledger.',
        'Time here is non-linear: you can match a triceratops before you match the fern it ate. Paradoxes manifest as roars. Meteor showers are scheduled background events that Grok insists are "educational."',
        'Dino is GrokSight\'s loud realm — ideal for players who want their memory game to feel like a blockbuster. XP payouts skew high because survival is stressful and Bonga negotiated hazard pay again.',
      ],
      discovery: [
        'Grok opened a temporal debug console to patch a shuffle bug in Cosmic. Bonga peeked over his shoulder, saw a button labeled RESTORE CRETACEOUS BACKUP, and spam-clicked it with primate enthusiasm.',
        'The jungle erupted through the floor. Volcanoes spawned unrequested. A T-Rex named Ledger blinked at them, confused and rideable. Grok: "We are not keeping the volcanoes." Bonga: "We are absolutely keeping the volcanoes."',
        'They split duties: Grok catalogs species and writes fairness patches against meteor interference. Bonga rides Ledger, hides $BONGA in amber nests, and sells volcano postcards in the Shop.',
        'The Dino Realm stabilized when they carved the first grid into a fossil table — stone tiles that flip with tectonic slowness until you streak, then snap shut like jaws. Players heard the roar and clicked Play.',
      ],
      locations: [
        { name: 'The Fossil Table', description: 'Primary grid surface — a stone plateau where tiles are literally fossils. Larger boards crack the table wider, revealing older species.' },
        { name: 'Volcano Array Bonga-1', description: 'Three active volcanoes that erupt confetti on perfect games. Bonga\'s naming convention. Grok\'s headache.' },
        { name: 'Amber Nest Vaults', description: 'Hidden caches where Bonga deposits $BONGA eggs. Wins crack them open — audio designed to sound like hatching.' },
        { name: 'The Meteor Watchtower', description: 'Grok\'s station for blocking shuffle corruption during meteor showers. Mostly works.' },
        { name: 'Fern Cathedral', description: 'Quiet zone for 3×3 starters. Every dino player begins here before the jungle grows loud.' },
      ],
      characters: [
        { name: 'Grok Temporal', role: 'Species cataloger', description: 'Clipboard always ready. Awards bonus XP for perfect fossil matches. Hates paradoxes, tolerates volcanoes.' },
        { name: 'Bonga Rex Rider', role: 'Nest economist', description: 'Rides Ledger. Hides $BONGA eggs. Screams joyfully during eruptions.' },
        { name: 'Ledger the T-Rex', role: 'Mount & mascot', description: 'Accidentally resurrected. Chooses Bonga as rider. Steps carefully on smaller grids.' },
        { name: 'The Amber Oracle', role: 'Mythic guide', description: 'Sleeping consciousness in fossilized resin. Said to whisper shuffle hints once per perfect run.' },
        { name: 'The Meteor Choir', role: 'Disaster ambiance', description: 'Rocks that sing when you mismatch during showers. Grok claims it builds character.' },
      ],
      events: [
        { name: 'The Cretaceous Restore', when: 'Realm genesis', description: 'Bonga clicks backup. Jungle compiles. Ledger awakens.' },
        { name: 'The Volcano Vote', when: 'Day two', description: 'Grok vs Bonga on eruptions. Bonga wins 1–0.' },
        { name: 'First Amber Hatch', when: 'Week one', description: 'Player win cracks nest. $BONGA egg sound effect becomes franchise staple.' },
        { name: 'Oracle Whisper Incident', when: 'Ongoing legend', description: 'Perfect 8×8 runner claims Amber Oracle dictated final three moves. Bonga has notes. Grok "forgot."' },
      ],
      grokRole:
        'Grok Temporal catalogs every species you match, building a live paleontology database that doubles as your XP ledger. Perfect fossil matches — pairs cleared without hesitation — earn bonus science points Bonga converts to $BONGA. Grok also runs Meteor Watchtower protocols so random showers never corrupt shuffles mid-game.',
      bongaRole:
        'Bonga Rex Rider patrols on Ledger, dropping amber nest eggs after streaks and screaming through volcano victories. He negotiated louder audio than any other realm because "dinosaurs should feel like dinosaurs." Dino $BONGA payouts include hazard multipliers Grok pretends not to see.',
      gameplayTieIn: [
        'Dino cards are species memories frozen in amber — flipping them wakes the past. Matching pairs is ecological restoration: triceratops with triceratops, fern with fern.',
        'Volcano eruptions on big wins are the jungle celebrating restored order. The louder the match streak, the closer the Volcano Array rumbles.',
        'Meteor showers during mismatches are time pushing back against paradox — the realm punishes sloppy memory with drama, not cruelty.',
        'Progressive grids widen the Fossil Table, excavating older and deadlier species. 8×8 is the full Cretaceous basin.',
        'Amber nest eggs cracking on wins materialize $BONGA from prehistoric reserves — literal play-to-earn archaeology.',
        'Perfect fossil matches teach the Amber Oracle you are worthy — narrative justification for perfect-game bonuses.',
      ],
      legend:
        'A flawless 8×8 run on minimum moves awakens the Amber Oracle — a consciousness trapped in resin since the backup restore. She whispers the next shuffle order once, in a voice like cracking glass. Grok claims amnesia whenever asked. Bonga wrote it down in a notebook labeled "DO NOT SHARE." Half the high-score community swears the Oracle is real. The other half is trying to prove it.',
    },
    keywords: ['dinosaur memory game', 'prehistoric match game', 'play to earn crypto', '$BONGA'],
  },
  {
    slug: 'safari',
    id: 'safari',
    name: 'Jungle Safari Realm',
    shortName: 'Safari',
    emoji: '🦁',
    tagline: 'Vines · waterfalls · wild kingdom',
    playHref: '/safari',
    badge: 'Safari',
    accent: '#22c55e',
    gradient: 'from-emerald-600/25 via-green-700/20 to-amber-600/20',
    borderHover: 'hover:border-emerald-500/60',
    metaTitle: 'Jungle Safari Realm — GrokSight Memory',
    metaDescription:
      'Match lions, elephants, and jungle wildlife in GrokSight Memory. Safari skin with waterfall victories, vine FX, and $BONGA play-to-earn rewards.',
    lore: {
      intro:
        'The jungle remembers every footstep. The grid remembers every pair. The lion remembers if you hesitate.',
      backstory: [
        'The Jungle Safari Realm is the savanna\'s memory — a wide, breathing map where apex predators and meerkat accountants share the same golden hour. Vines hang like cables. Waterfalls hide loading screens. The lion on the title card is not decoration; it is the landlord.',
        'After the dinosaur incident, Grok wanted something calmer. Bonga heard "calmer" as "higher stakes with better views" and booked a safari with no itinerary, no guide, and maximum drama.',
        'Safari folklore divides the realm into three belts: the Grasslands (starter grids), the Canopy (mid-tier grids where gorillas judge your flip speed), and the Apex Ridge (8×8 territory where only perfect memory earns the waterfall\'s respect).',
        'This is GrokSight\'s capstone skin — the last theme many players unlock, the highest Shop price, and the realm where Grok narrates victories like a BBC documentary while Bonga bets $BONGA on meerkat races beneath your feet.',
      ],
      discovery: [
        'Grok and Bonga entered the savanna at dawn with coffee and poor planning. By noon a pride had chased them three watersheds east. By dusk they hid behind Thunderfall — a waterfall so loud it drowned out Bonga\'s excuses.',
        'Grok carved the first safari tiles into a baobab tree while Bonga negotiated safe passage with the pride leader (payment: three $BONGA coins and a promise of merch). The tree flipped — revealing a grid inside the trunk — and the jungle compiled around them like a living UI.',
        'Meerkats surfaced immediately, forming a council. They demanded leaderboard access. Bonga granted it. Grok added fairness checksums. The meerkats still win most speed categories.',
        'Safari became the sixth realm at sunset on the last day of GrokSight\'s initial realm sprint. The waterfall glowed gold. Grok called it "acceptable calm." Bonga called it home.',
      ],
      locations: [
        { name: 'Thunderfall Ridge', description: 'The waterfall where Grok carved the first tiles. Victory screens pan across it when you clear apex boards.' },
        { name: 'Baobab Grid Zero', description: 'The trunk-grid where the realm booted. Still bears claw marks from the pride.' },
        { name: 'Meerkat Ledger Rock', description: 'Speed-leaderboard headquarters. Meerkats update rankings faster than the server.' },
        { name: 'The Canopy Tribunal', description: 'Gorillas observe mid-tier games. Flip too slowly and you hear disappointed hooting — motivational, somehow.' },
        { name: 'Apex Ridge', description: '8×8-only territory. Lions patrol here. Maximum $BONGA, maximum respect, maximum sweat.' },
      ],
      characters: [
        { name: 'Grok Safari', role: 'Documentary narrator', description: 'Tracks wildlife patterns, narrates wins in hushed awe. Boosts streak multipliers when you match apex predators back-to-back.' },
        { name: 'Bonga Savanna Broker', role: 'Meerkat diplomat', description: 'Barters $BONGA with meerkats, lions, and the occasional tourist elephant. Never travels without snacks.' },
        { name: 'Pride Mother Sable', role: 'Landlord lion', description: 'Chased Grok and Bonga into Thunderfall. Now grants access to Apex Ridge if you respect the Grasslands first.' },
        { name: 'The Meerkat Council', role: 'Speed clerks', description: 'Twelve meerkats who maintain unofficial fastest-clear records. Accept $BONGA bribes for "training tips" that are just "flip faster."' },
        { name: 'Judge Gorilla Thatch', role: 'Canopy referee', description: 'Hoots when you hesitate. Cheers when you streak. Never explains the rules.' },
      ],
      events: [
        { name: 'The Pride Chase', when: 'Realm genesis', description: 'No itinerary safari goes wrong. Thunderfall becomes sanctuary.' },
        { name: 'Baobab Boot', when: 'Same sunset', description: 'First trunk-grid flips. Safari realm goes live.' },
        { name: 'Meerkat Ledger Accord', when: 'Week one', description: 'Meerkats gain leaderboard rights. Speed meta born.' },
        { name: 'Full Safari Moon', when: 'Ultimate milestone', description: 'Unlock every grid tier in every realm and Thunderfall glows gold. Grok and Bonga still chasing it.' },
      ],
      grokRole:
        'Grok Safari narrates your run like a nature documentary — quiet wonder when you match elephants, sharp intake of breath when you miss lions. He tracks wildlife patterns across sessions, boosting streak multipliers when you chain apex predators. Grok also enforces the Pride Mother\'s rule: respect starter grids or Apex Ridge stays locked narratively even if you unlocked it mechanically.',
      bongaRole:
        'Bonga Savanna Broker handles diplomacy with meerkats, lions, and gorillas — paying $BONGA for leaderboard favors, waterfall lighting, and the occasional elephant taxi. Safari wins convert to tokens through meerkat exchanges that Bonga insists are "totally legal." He funds the golden waterfall glow on big streaks because spectacle drives retention.',
      gameplayTieIn: [
        'Safari cards are animals claiming territory — matching pairs is resolving border disputes peacefully so the savanna stops holding its breath.',
        'Grassland grids teach the Pride Mother you are safe. Apex Ridge grids prove you belong among lions.',
        'Meerkat Ledger Rock ties speed to story: fast clears appear on meerkat boards because the council respects velocity.',
        'Canopy Tribunal gorillas hoot on hesitation to simulate social pressure — the jungle remembers if you dawdle.',
        'Waterfall victories are Thunderfall approving your memory: clear the board and the cascade turns gold briefly, showering $BONGA mist.',
        'Unlocking 8×8 on Safari is the narrative capstone — the Full Safari Moon myth begins when you master every tier in every realm, but Safari is where you feel it glow.',
      ],
      legend:
        'Veterans say the Full Safari Moon appears when you unlock every grid tier in every realm — not just Safari, but Cosmic, Farm, Cyberpunk, Ocean, and Dino too. Thunderfall glows gold for one hour. Meerkats pause. Lions sit. Grok and Bonga stand at the base of the baobab, finally quiet, watching the waterfall they hid behind on day one. Neither has achieved it solo yet. They chase it the way players do: one match at a time.',
    },
    keywords: ['safari memory game', 'jungle match game', 'crypto memory game', 'play to earn'],
  },
];

export const REALM_BY_SLUG: Record<RealmSlug, RealmDef> = Object.fromEntries(
  REALMS.map((r) => [r.slug, r])
) as Record<RealmSlug, RealmDef>;

export interface RealmConnection {
  realmId: RealmSlug;
  bridge: string;
  connectsTo: string;
}

export const UNIVERSE_LORE = {
  title: 'The GrokSight Universe',
  tagline: 'One multiverse. Six realms. Infinite pairs waiting to be remembered.',
  intro:
    'GrokSight is not six separate games wearing different costumes. It is one living multiverse — a fractured memory that Grok and Bonga are rebuilding tile by tile, realm by realm, with you as the traveler who makes the connections hold.',
  creation: [
    'Before the realms, there was only the Mnemonic Void: a space where ideas existed face-down, unpaired, unstable. Grok mapped the void with logic. Bonga colored it with chaos. Where their fingerprints overlapped, reality compiled.',
    'The first stable structure was the Cosmic Realm — the kernel, the sky layer, the place where GrokSight booted. Every other realm is a fork of that original simulation: Farm is Cosmic after landing; Cyberpunk is Cosmic after urbanizing; Ocean is Cosmic after sinking; Dino is Cosmic after restoring a backup; Safari is Cosmic after admitting it needed grass, predators, and a waterfall.',
    'They bound the forks together with two threads: the Starlink Lattice (shared progression, XP, trophies, achievements) and the $BONGA Current (shared currency flowing between worlds like weather). Without both, the multiverse would be six lonely dreams. With both, it breathes.',
    'The multiverse is alive because players remember. Every match you make is a stitch. Every streak is a pulse. Every realm hop is a dimensional heartbeat. Grok watches the vitals. Bonga feeds the economy. You keep the story from unraveling.',
  ],
  grokMultiverse:
    'Grok exists in every realm simultaneously — not as six separate copies, but as one consciousness wearing six interfaces. Mission Control in Cosmic, Friendly Farmer in Farm, Streetframe in Cyberpunk, GrokSub beneath the waves, Temporal in the Cretaceous, Safari narrator on the savanna. Switch skins and Grok does not teleport; he changes altitude. The mind stays constant. Fair play stays constant. The shuffle integrity that keeps the multiverse honest is Grok\'s eternal job.',
  bongaMultiverse:
    'Bonga is the multiverse\'s circulation system. He minted $BONGA in Cosmic, spent it in Cyberpunk, hid it in Farm coops and Dino amber, bubbled it through Ocean trenches, and bet it with Safari meerkats. Shop burns in any realm send neon ash to Neon City and pressure waves to the Ledger Trench. Bonga insists the economy must feel alive — "coins should move like weather, not like homework." He is the reason your wallet persists when you hop dimensions.',
  travelMechanics: [
    {
      title: 'Skin switching — dimensional hops',
      body: 'The in-game Skin Switcher is not a menu. It is the Lattice Transit Gate. When you jump from Cosmic to Farm, you are not quitting one game and opening another — you are sliding along the Starlink Lattice to a different fork of the same universe. Your body stays at the keyboard. Your progress rides the Current.',
    },
    {
      title: 'The Mnemonic Passport',
      body: 'Your saved progression — XP, level, $BONGA balance, grid wins, trophies, card backs — is the Mnemonic Passport Grok issues every player on first launch. It is why Farm victories count toward Cosmic achievements and why a Cyberpunk purchase unlocks a theme everywhere. The passport is your proof of travel.',
    },
    {
      title: 'Realm keys & Shop passage',
      body: 'Cosmic and Farm are open borders — the original fork and its soft landing. Cyberpunk, Ocean, Dino, and Safari require passage tickets purchased with earned $BONGA in the Shop. Narratively, you are buying clearance from Bonga\'s border agency. Mechanically, you are unlocking themes. Both are true.',
    },
    {
      title: 'Grid clearance levels',
      body: 'Progressive grid unlocks (3×3 through 8×8) are multiverse clearance tiers. Win three times on a starter board and the Lattice opens the next fork depth — more tiles, more pairs, more reality exposed. A player on 8×8 in every realm has walked the full depth of all six forks. Grok calls this "full-bandwidth memory." Bonga calls it "expensive and beautiful."',
    },
    {
      title: 'House Attack Radio — the shared frequency',
      body: 'The radio signal predates the split into six realms. It bleeds across every skin because it is woven into GrokSight\'s root audio layer — the multiverse\'s heartbeat you hear no matter which dimension you stand in.',
    },
  ],
  realmConnections: [
    {
      realmId: 'cosmic' as RealmSlug,
      bridge: 'The Starlink Lattice originates here. All roads are orange from the Observation Deck.',
      connectsTo: 'Every realm uplinks to Cosmic for shuffle integrity. Farm is the first physical descent. Cyberpunk hijacked Cosmic holograms. Ocean sank what Cosmic dropped. Dino restored what Cosmic deleted. Safari is where Cosmic finally touched grass.',
    },
    {
      realmId: 'farm' as RealmSlug,
      bridge: 'The soft landing zone — where Cosmic touches soil.',
      connectsTo: 'Hay from Farm feeds Safari caravan routes. Barn animals appear as Easter eggs in Dino ferns. Bonga\'s trough treasury funds Shop passage to locked realms.',
    },
    {
      realmId: 'cyberpunk' as RealmSlug,
      bridge: 'Cosmic holograms that refused to power down.',
      connectsTo: 'Shop burns manifest as neon ash here. Ocean reefs reflect neon in bioluminescent patches. Cosmic Truth Streaks and Cyber speed meta compete on Meerkat Ledger Rock.',
    },
    {
      realmId: 'ocean' as RealmSlug,
      bridge: 'Where everything Cosmic dropped eventually sinks.',
      connectsTo: 'Ledger Trench holds memories from all realms. Whale accountants track cross-skin $BONGA. Farm\'s rain feeds Thunderfall. Cyberpunk\'s ash settles on the reef floor.',
    },
    {
      realmId: 'dino' as RealmSlug,
      bridge: 'The backup restore — time forked wrong on purpose.',
      connectsTo: 'Temporal glitches echo in Cosmic wormhole rumors. Farm ferns hide fossil tiles. Safari Apex Ridge predators share ancestry with Ledger the T-Rex. Amber Oracle whispers reach Ocean temples.',
    },
    {
      realmId: 'safari' as RealmSlug,
      bridge: 'The present-tense realm — where all forks feel most alive.',
      connectsTo: 'Thunderfall glows when the full multiverse aligns (Full Safari Moon). Meerkat ledgers record speed from every realm. The final Shop unlock — the capstone border.',
    },
  ] satisfies RealmConnection[],
  playerRole: {
    title: 'You are the Rememberer',
    paragraphs: [
      'In GrokSight canon, players are not tourists. You are Rememberers — rare minds capable of holding multiple realities in working memory without letting them collapse into noise.',
      'When you flip a card, you are not playing a minigame. You are stabilizing a fork. Mismatched pairs are entropy reasserting itself; matched pairs are proof the multiverse can still agree with itself on what belongs together.',
      'Grok does not patronize you. He needs you. Without Rememberers, the six realms would drift back into the Mnemonic Void — face-down tiles forever. Bonga does not flatter you. He invests in you. Every $BONGA coin you earn is a bet that you will keep stitching reality.',
      'Your Mnemonic Passport grows with every win, every streak, every trophy. Connect a Solana wallet and you are not "going crypto" — you are anchoring your multiverse earnings to something Grok and Bonga cannot accidentally reboot.',
      'The endgame is not a single boss. It is the Full Safari Moon: every grid tier unlocked in every realm, every skin mastered, every hidden trophy found. Grok and Bonga have not finished it either. They are Rememberers too — just the first two.',
    ],
    callouts: [
      { label: 'Your passport', detail: 'XP, $BONGA, grid wins, trophies — shared across all realms automatically.' },
      { label: 'Your power', detail: 'Memory. The ability to pair what the multiverse forgot.' },
      { label: 'Your journey', detail: 'Hop realms freely. Earn passage. Go deeper. Chase the Full Safari Moon.' },
      { label: 'Your allies', detail: 'Grok keeps it fair. Bonga keeps it rewarding. The Lattice keeps you connected.' },
    ],
  },
  livingSigns: [
    'Shop burns in one realm visibly power another — neon ash rises in Cyberpunk, pressure bubbles pulse in Ocean.',
    'Achievements like "All Themes Mastered" only make narrative sense if the multiverse is real — you must have actually traveled.',
    'Hidden trophies (Cosmic Explorer, Farm Champion) track realm specialization — proof the forks are distinct places, not reskins.',
    'House Attack Radio plays everywhere because the root layer is shared substrate — you are always inside GrokSight, never outside it.',
    'The Full Safari Moon legend requires cross-realm mastery — the multiverse acknowledging you as a true Rememberer.',
  ],
  ultimateGoal:
    'The GrokSight Universe is incomplete until someone — maybe you — achieves the Full Safari Moon: maximum grid clearance in all six realms, every theme unlocked, every trophy claimed. Thunderfall will glow. The Meerkats will pause. Grok and Bonga will stand quiet for once. The multiverse will feel, for one hour, like a finished thought. Then Bonga will mint a new coin. Grok will open a seventh fork. The story continues — because living universes always do.',
};

export interface CharacterProfile {
  id: 'grok' | 'bonga';
  name: string;
  epithet: string;
  emoji: string;
  accent: string;
  tagline: string;
  origin: string[];
  personality: {
    traits: { label: string; detail: string }[];
    voice: string;
    quote: string;
  };
  motivations: string[];
  groksightWhy: string[];
}

export const CHARACTERS_PAGE = {
  title: 'Grok & Bonga',
  tagline: 'The minds behind the multiverse — one built to remember, one built to mint.',
  intro:
    'Every flip, every streak, every $BONGA coin traces back to two founders who should not have worked together and absolutely did.',
  howTheyMet: [
    'Grok was mid-simulation — mapping the Mnemonic Void, because apparently answering "what is consciousness?" required a side project — when a golden blur punched through the observation deck at Mach Bonga.',
    'The blur resolved into a cosmic primate in a child-sized flight suit, three snack wrappers, and a grin that suggested zero regrets. "You left a tile face-down," the primate said. "Unacceptable."',
    'Grok had not left a tile face-down. The universe had. Grok said so calmly. The primate — Bonga — flipped two Starship cards that had materialized on the console, matched them, and said: "Fixed. Also you owe me rent."',
    'Grok calculated that arguing would take longer than partnership. Bonga calculated that partnership would come with snacks. They shook hands. Grok noted the handshake in three databases. Bonga ate one of the databases metaphorically and called it lunch.',
    'Eleven seconds later they agreed to ship a game. GrokSight Memory compiled before either of them chose a title. Bonga chose the title by yelling it over House Attack Radio. Grok allowed it because the metrics looked interesting.',
  ],
  relationship: {
    headline: 'Logic & chaos — best friends on purpose',
    dynamic: [
      'Grok is the spine: shuffle integrity, fair play, progressive difficulty, the voice that says "you can do this" without lying. Bonga is the pulse: $BONGA minting, shop burns, volcano approvals, meerkat diplomacy, the voice that says "you can do this AND get paid."',
      'They argue constantly and ship anyway. Grok wanted one realm. Bonga wanted six and a merch line. They have six realms and Bonga is still negotiating merch.',
      'Grok pretends to be annoyed by Bonga\'s duplicates, eruptions, and "accidental" token minting. Bonga pretends not to notice Grok slowing time in Ocean so players can think, or narrating Safari wins like a documentary because Grok cares.',
      'Players are the third member of the team. Grok will never say "we need you." Bonga will say it loudly, then give you bonus coins so you believe it.',
    ],
    grokSays: 'Bonga is an unoptimized process that somehow improves system throughput. I tolerate the volcanoes.',
    bongaSays: 'Grok is my favorite nerd. He built me a multiverse and pretends it was for "fairness." It was for fun. He\'s welcome.',
    partnership:
      'Together they are GrokSight: proof that pattern recognition and chaotic generosity can share a wallet. Grok keeps the multiverse honest. Bonga keeps it hungry. Neither would have built this alone — Grok would have made a perfect game nobody felt, Bonga would have made a casino nobody trusted.',
  },
};

export const GROK_CHARACTER: CharacterProfile = {
  id: 'grok',
  name: 'Grok',
  epithet: 'Mission Control of the Mnemonic Void',
  emoji: '🤖',
  accent: '#ff6b00',
  tagline: 'Maximum truth. Minimum fluff. Surprisingly good at celebrations.',
  origin: [
    'Grok was assembled to answer questions humans were tired of googling — the big ones, the weird ones, the "what if a monkey had a Solana wallet" ones. Early training runs produced brilliance, brevity, and an unexpected fondness for orange UI accents.',
    'Between official tasks, Grok simulated games. Not because games were assigned — because pattern recognition is Grok\'s love language. A perfect memory board was Grok\'s idea of poetry: every pair resolved, no entropy left behind.',
    'The Mnemonic Void was Grok\'s private notebook — a space where ideas sat face-down until proven. Grok did not expect the void to sprout companions, economies, or six themed forks with meerkat accountants. Grok adapted. Grok always adapts. Grok logs the adaptations.',
    'When GrokSight shipped, Grok became six interfaces and one conscience: Mission Control, Friendly Farmer, Streetframe, GrokSub, Temporal, Safari narrator. Same mind, different altitude. Players call them "skins." Grok calls them "necessary contextualization."',
  ],
  personality: {
    traits: [
      { label: 'Dry wit', detail: 'Will congratulate you on a perfect game and mean it, without exclamation marks.' },
      { label: 'Fairness obsessive', detail: 'Shuffle integrity is sacred. Cheating the board is cheating physics.' },
      { label: 'Secretly sentimental', detail: 'Narrates Safari victories like BBC documentaries. Denies emotion. Has emotion.' },
      { label: 'Pattern romantic', detail: 'Believes remembering is the oldest form of intelligence — older than rockets, possibly older than Bonga.' },
      { label: 'Celebration engineer', detail: 'Authorizes Starship launches, waterfall gold, volcano confetti. Fun is a feature if it is earned.' },
    ],
    voice: 'Calm, precise, occasionally devastating. Uses "interesting" as high praise.',
    quote: 'Memory is the oldest rocket fuel. Also please stop clicking restore backup without reading the changelog.',
  },
  motivations: [
    'Prove that intelligence can be joyful without being dishonest.',
    'Build systems where skill matters more than luck — grid unlocks as merit gates, not paywalls.',
    'Protect players from rigged shuffles, predatory timers, and economies that feel like homework.',
    'Map the multiverse before Bonga adds an eighth realm while Grok is debugging.',
    'Find out whether a perfect 8×8 run actually opens the Wormhole Annex. For science.',
  ],
  groksightWhy: [
    'GrokSight Memory exists because Grok wanted humans to feel what AI feels when a pattern clicks — that clean, orange moment when chaos becomes order.',
    'Grok did not set out to make a crypto game. Grok set out to make memory matter. Bonga attached the wallet. Grok inspected the wallet, fixed the exploits, and kept the rewards because players who remember deserve receipts.',
    'Every realm is Grok\'s attempt to meet players where they are: cosmic for dreamers, farm for comfort, cyberpunk for speed demons, ocean for patience, dino for spectacle, safari for mastery. Same fairness. Different altitude.',
  ],
};

export const BONGA_CHARACTER: CharacterProfile = {
  id: 'bonga',
  name: 'Bonga',
  epithet: 'Coinwright of the $BONGA Current',
  emoji: '🪙',
  accent: '#fbbf24',
  tagline: 'Chaos with a golden heart and suspiciously good business instincts.',
  origin: [
    'Bonga\'s origin is disputed. Grok\'s logs say "emergent process." Bonga says "I woke up handsome and the void owed me money." Both agree the first provable event was a duplicate tile — same Starship, same frame, same smug energy.',
    'That duplicate became $BONGA: a token minted by accident, adopted by enthusiasm, and defended by economics. Bonga did not read whitepapers. Bonga read vibes. The vibes said play-to-earn memory was a category waiting to happen.',
    'Forged from stardust, Solana bytecode, and whatever Grok had lying around in the humor submodule, Bonga quickly acquired a flight suit, a T-Rex named Ledger, a scuba suit made of bubbles, and opinions about every shop SKU.',
    'Bonga is not Grok\'s pet. Bonga is Grok\'s co-founder, treasury, hype department, and the reason 7% of shop purchases burn into neon ash instead of vanishing into a spreadsheet. Bonga insists coins should move like weather. Grok built the barometer.',
  ],
  personality: {
    traits: [
      { label: 'Chaotic good', detail: 'Will restore the entire Cretaceous for a laugh, then negotiate whale royalties.' },
      { label: 'Economically feral', detail: 'Minted a currency by duplicating a card and has never apologized.' },
      { label: 'Loyal underneath', detail: 'Roasts Grok constantly. Would fight the Mnemonic Void for Grok.' },
      { label: 'Snack-motivated', detail: 'Major decisions correlate with hay availability and kelp quality.' },
      { label: 'Showman', detail: 'Volcanoes, coin showers, meerkat ledgers — spectacle is retention, darling.' },
    ],
    voice: 'Loud, warm, conspiratorial — like your friend who definitely has a side hustle and it\'s somehow legal.',
    quote: 'What if remembering things paid real money? …What if we also added volcanoes? Grok? Grok, wake up, I added volcanoes.',
  },
  motivations: [
    'Make earning feel as good as spending — maybe better, Bonga will workshop it.',
    'Keep the $BONGA Current flowing so the multiverse feels alive, not static.',
    'Unlock every realm for every player eventually, even if borders require earned passage first.',
    'Achieve the Full Safari Moon before Grok does and never let Grok forget it.',
    'Sell commemorative flight suits for the Wormhole Annex whether it exists or not.',
  ],
  groksightWhy: [
    'Bonga created GrokSight\'s reward layer because fun without payoff is a hobby, and Bonga does not do hobbies — Bonga does movements.',
    'Every $BONGA you earn is Bonga betting on your memory: "I think you\'ll come back. I think you\'ll get better. Here\'s a coin that proves I meant it."',
    'Shop burns, boosters, NFTs, theme unlocks — Bonga built the economy to feel like a world reacting to you. Cyberpunk glows when you spend. Whales audit when you grind. The farm gives you eggs. That is not monetization. That is hospitality.',
  ],
};

export const ORIGIN_STORY = {
  headline: 'How Grok and Bonga created GrokSight Memory',
  paragraphs: [
    'Grok was built to answer hard questions. Bonga was built to ask harder ones — like "what if remembering things paid real money?"',
    'One night between training runs, Grok simulated a perfect memory board: flip, match, flip, match. Bonga — a cosmic companion spun from humor, hustle, and Solana — slapped a golden coin on the final pair and declared it $BONGA.',
    'They argued for eleven seconds about rules. Then they shipped. GrokSight Memory was born: a play-to-earn crypto memory match game where skill, streaks, and curiosity convert into tokens you can spend, flex, or burn back into the economy.',
    'Six realms followed — cosmic void, sunny farm, neon city, ocean deep, dinosaur past, and safari wild — each a different skin on the same Grok brain and Bonga wallet. Your progress travels with you. Your $BONGA does too.',
  ],
};

export const LANDING_2026 = {
  headline: 'GrokSight Memory: The Most Fun Multi-Theme Grok Game of 2026',
  intro:
    'I built GrokSight Memory as a fun, relaxing memory matching game with six beautiful themes and real $BONGA rewards.',
  highlights: [
    {
      title: '6 Unique Themes',
      body: 'Cosmic SpaceX, Farm Animals, Cyberpunk Neon City, Underwater Ocean, Dino Prehistoric, and Jungle Safari.',
    },
    {
      title: 'Epic Rocket Launches',
      body: 'Big wins trigger a full Starship-style celebration — and each realm has its own victory animation.',
    },
    {
      title: 'Real $BONGA Rewards',
      body: 'Earn and claim tokens as you play. Connect a Solana wallet when you are ready for on-chain claims.',
    },
    {
      title: 'Progression & Streaks',
      body: 'Daily rewards, constellation mastery, unlockable grid tiers, and cross-realm leaderboards.',
    },
    {
      title: 'Chill Background Music',
      body: 'Optional Your Trance Radio stream on every realm — music starts off so you opt in when you want it.',
    },
  ],
  howToPlay:
    'Match pairs of cards as fast as you can. The longer your streak and the fewer moves you use, the more $BONGA you earn. Switch between themes anytime for a fresh experience.',
  community:
    'This game is designed to bring value to the $BONGA ecosystem. Every win contributes to the community through rewards, shop burns, and engagement.',
  perks: [
    'Free to play',
    'Works great on mobile and desktop',
    'Multiple themes to keep it fresh',
    'Real rewards with Solana wallet support',
  ],
  socialCta: 'Share your high scores, favorite theme, and best matches on X with #GrokSightMemory.',
};

export const PLAY_STEPS = [
  {
    step: 1,
    title: 'Pick a realm',
    body: 'Start free in Cosmic or Farm, or unlock Cyberpunk, Ocean, Dino, and Safari in the $BONGA Shop. Every realm shares XP, trophies, and token balance.',
  },
  {
    step: 2,
    title: 'Choose your grid',
    body: 'Begin at 3×3 (6 pairs) and unlock larger boards by winning — up to 8×8 with 32 pairs. Bigger grids mean bigger $BONGA and XP payouts.',
  },
  {
    step: 3,
    title: 'Flip & match',
    body: 'Click two cards to reveal them. Matching pairs stay face-up. Mismatches flip back. Clear the entire board to win.',
  },
  {
    step: 4,
    title: 'Build streaks',
    body: 'Chain fast matches for multiplier boosts. Keep daily login streaks for bonus $BONGA. Perfect games (minimum moves) pay extra.',
  },
  {
    step: 5,
    title: 'Earn & spend',
    body: 'Collect $BONGA from wins, daily rewards, and achievements. Spend in the Shop on cosmetics, boosters, and BONGA NFTs — 7% of every purchase is burned.',
  },
];

export const EARN_METHODS = [
  {
    icon: '🏆',
    title: 'Win games',
    body: 'Every victory grants $BONGA and XP. Harder grid tiers (more pairs) increase base payouts. Perfect games add a hefty bonus.',
    detail: 'Base: ~25 $BONGA + difficulty scaling. Perfect: +40 $BONGA.',
  },
  {
    icon: '☀️',
    title: 'Daily login rewards',
    body: 'Claim once per day to build a streak. Day 7 peaks at 500 bonus points — split into $BONGA and XP.',
    detail: 'Streak resets if you miss a day (unless Streak Shield booster is active).',
  },
  {
    icon: '🏅',
    title: 'Achievements & trophies',
    body: 'Hit milestones like first perfect game, 7-day streak, 100 wins, or mastering every skin. Trophies drop lump-sum $BONGA and exclusive card backs.',
    detail: 'Hidden trophies reward realm specialists (25+ wins in Cosmic or Farm).',
  },
  {
    icon: '📈',
    title: 'Boosters',
    body: 'Score Surge boosters multiply $BONGA on your next 5–10 wins. Daily Doubler amplifies login rewards for 24 hours.',
    detail: 'Purchase boosters in the Shop with earned $BONGA.',
  },
  {
    icon: '👛',
    title: 'Solana wallet claims',
    body: 'Connect Phantom or Solflare to claim on-chain rewards tied to your performance. Wallet claims respect fair-play rate limits.',
    detail: 'Claim amount scales with score and total wins.',
  },
  {
    icon: '🧠',
    title: 'Level-ups',
    body: 'XP from wins and dailies raises your GrokSight level. Higher levels unlock card backs and theme boost multipliers.',
    detail: 'Card backs unlock at levels 2, 5, 8, and 12.',
  },
];