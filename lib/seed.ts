export type Creator = {
  handle: string; name: string; specialty: string; bio: string; location: string;
  avatarBg: string; avatarFg: string; availability: string; salesNote: string;
  instagram: string; xHandle: string; email: string; whatsapp: string; upi: string; storefront: string;
  followers: number; joined: string; custom?: boolean;
};
export type Idea = {
  id: string; title: string; brief: string; category: string; aspect: string;
  palette: string[]; tags: string[]; creator: string; aiPrompt: string;
  copies: number; downloads: number; likes: number; daysAgo: number; custom?: boolean; seed?: number;
};

export const CATEGORIES = [
  'Cult Cinema','Movies & TV Shows','Sci-Fi & Neo-Noir','Classic & JDM Cars','Formula & Retro Racing',
  'Drift Culture','Motorcycles','Typography','Vintage Travel',
] as const;

export const SEED_CREATORS: Creator[] = [
  {handle:'mono.mara',name:'Mara Voss',specialty:'Cult Cinema & Repertory Posters',bio:'Ex-projectionist turned printmaker. I turn midnight screenings, lost VHS art and lobby cards into riso one-sheets you can hang on a hallway wall.',location:'Jaipur / Berlin',avatarBg:'#FF4A24',avatarFg:'#fff',availability:'Open for commissions',salesNote:'Prints ₹900–₹2,400 · Commissions 2 slots left',instagram:'@mono.mara',xHandle:'@monomara_prints',email:'mara@posterdeck.studio',whatsapp:'+91 98290 44110',upi:'mono.mara@okhdfc',storefront:'posterdeck.studio/mara',followers:4820,joined:'Mar 2024'},
  {handle:'neonframe',name:'Kenji Ato',specialty:'Sci-Fi & Neo-Noir Key Art',bio:'Neo-noir concept posters, laser-disc sleeves and rain-slick city art. Chrome type, wet streets, wrong answers in perfect contrast.',location:'Osaka',avatarBg:'#2340FF',avatarFg:'#fff',availability:'Prints available',salesNote:'A2 neo-noir series · Ships worldwide',instagram:'@neonframe',xHandle:'@neonframe_k',email:'kenji@neonframe.art',whatsapp:'+81 90 3341 7780',upi:'',storefront:'neonframe.art/shop',followers:9100,joined:'Jan 2023'},
  {handle:'jdmsaloon',name:'Ryo Tanaka',specialty:'Classic & JDM Car Posters',bio:'Factory-brochure-meets-street-art car posters. Hakosuka nights, rotary dawns, box-flare nostalgia — drawn from actual night runs.',location:'Kyoto',avatarBg:'#171717',avatarFg:'#FFB800',availability:'Open for commissions',salesNote:'Custom your-car posters from ₹3,500',instagram:'@jdmsaloon',xHandle:'@jdmsaloon',email:'ryo@jdmsaloon.jp',whatsapp:'+81 80 2210 9091',upi:'',storefront:'jdmsaloon.jp',followers:12400,joined:'Nov 2022'},
  {handle:'apex.archive',name:'Sofia Marchetti',specialty:'Formula & Retro Racing Graphics',bio:'Sixties GP programmes, paddock ephemera and chequered-flag typography. Archival research, modern ink.',location:'Modena',avatarBg:'#0E7C6B',avatarFg:'#fff',availability:'Limited — 1 slot',salesNote:'Signed GP poster sets · Modena studio visits',instagram:'@apex.archive',xHandle:'@apexarchive',email:'sofia@apexarchive.it',whatsapp:'+39 334 902 1187',upi:'',storefront:'apexarchive.it',followers:7300,joined:'Jun 2023'},
  {handle:'driftmixtape',name:'Devi "Sideways" Rao',specialty:'Drift Culture Posters & Event Flyers',bio:'Grassroots drift flyers, touge night runs and full-lock wall art. Shot on expired film, printed like a club banner.',location:'Jaipur',avatarBg:'#FFB800',avatarFg:'#171717',availability:'Open for commissions',salesNote:'Event flyers + team graphics · UPI accepted',instagram:'@driftmixtape',xHandle:'@driftmixtape',email:'devi@driftmixtape.in',whatsapp:'+91 99830 22145',upi:'driftmixtape@okaxis',storefront:'driftmixtape.in/shop',followers:6100,joined:'Feb 2024'},
  {handle:'twowheeltype',name:'Arjun Mehta',specialty:'Motorcycles & Café Culture',bio:'Café racers, flat trackers and two-stroke smoke. Tank-badge typography and workshop-gospel posters.',location:'Pune',avatarBg:'#7A2E0E',avatarFg:'#F6F3EC',availability:'Prints available',salesNote:'Bike-night prints · Club bulk orders welcome',instagram:'@twowheeltype',xHandle:'@twowheeltype',email:'arjun@twowheeltype.co',whatsapp:'+91 98220 77881',upi:'twowheeltype@okicici',storefront:'twowheeltype.co',followers:3900,joined:'Aug 2023'},
  {handle:'riso.raf',name:'Rafael Ortiz',specialty:'Typography & Risograph Zines',bio:'Type specimens you can pin to a wall. Grotesk riots, swash seasons and grids that refuse to behave.',location:'Lisbon',avatarBg:'#2340FF',avatarFg:'#FFB800',availability:'Open for commissions',salesNote:'Specimen posters ₹750 · Custom lettering by DM',instagram:'@riso.raf',xHandle:'@riso_raf',email:'raf@riso.raf',whatsapp:'+351 912 443 209',upi:'',storefront:'riso.raf/store',followers:5600,joined:'Apr 2023'},
  {handle:'celina.travels',name:'Celina Park',specialty:'Vintage Travel & Railway Art',bio:'Slow boats, night trains and bureau-of-tourism colour. I research 1950s travel posters then redraw them for roads that still exist.',location:'Seoul',avatarBg:'#0E7C6B',avatarFg:'#F6F3EC',availability:'Waitlist open',salesNote:'Travel series restocks monthly · Waitlist DM',instagram:'@celina.travels',xHandle:'@celinapark',email:'celina@slowtravel.club',whatsapp:'+82 10 4455 9021',upi:'',storefront:'slowtravel.club',followers:8800,joined:'Dec 2022'},
  {handle:'projection.poem',name:'Imran Sheikh',specialty:'Movie Key Art & Title Design',bio:'Title sequences, teaser one-sheets and end-credit poetry. Less explosions, more typography and dread.',location:'Mumbai',avatarBg:'#171717',avatarFg:'#F6F3EC',availability:'Booked till Mar',salesNote:'Currently booked · Notify list open',instagram:'@projection.poem',xHandle:'@projpoem',email:'imran@projectionpoem.in',whatsapp:'+91 90040 11234',upi:'projection.poem@okhdfc',storefront:'projectionpoem.in',followers:10200,joined:'Oct 2022'},
  {handle:'garage.gita',name:'Gita Nair',specialty:'Garage Culture & Workshop Prints',bio:'Workshop walls, tool-boards and hand-painted signage for car people. Paint, enamel, stubborn opinions.',location:'Kochi',avatarBg:'#FF4A24',avatarFg:'#fff',availability:'Open for commissions',salesNote:'Hand-painted boards · Deposit via UPI',instagram:'@garage.gita',xHandle:'@garagegita',email:'gita@garagegita.in',whatsapp:'+91 94470 33108',upi:'garage.gita@okicici',storefront:'garagegita.in',followers:3400,joined:'May 2024'},
  {handle:'vector.vito',name:'Vito Lam',specialty:'Vector Racing Liveries & Decals',bio:'Livery sheets, number-roundel systems and sponsor-wall graphics for real race teams and sim rigs alike.',location:'Hong Kong',avatarBg:'#FFB800',avatarFg:'#171717',availability:'Prints available',salesNote:'Livery packs + decals · Digital delivery worldwide',instagram:'@vector.vito',xHandle:'@vectorvito',email:'vito@vectorvito.com',whatsapp:'+852 6123 4409',upi:'',storefront:'vectorvito.com',followers:4700,joined:'Jul 2023'},
  {handle:'mono.no.more',name:'Anaïs Blanc',specialty:'Neo-Noir & French New Wave Homages',bio:'Black-and-white first, colour second. Rain, stairwells and women who have read the contract twice.',location:'Paris',avatarBg:'#3B2FBF',avatarFg:'#fff',availability:'Open for commissions',salesNote:'Noir portrait posters · Riso editions of 50',instagram:'@mono.no.more',xHandle:'@mononomore',email:'anais@mononomore.fr',whatsapp:'+33 6 12 44 90 78',upi:'',storefront:'mononomore.fr',followers:6900,joined:'Jan 2024'},
];

type CatSpec = {
  name: string; subjects: string[]; treatments: string[]; treatmentShort: string[];
  palettes: string[][]; baseTags: string[]; mood: string; visual: string; layout: string; typeStyle: string; texture: string;
  creators: string[];
};
const SPECS: CatSpec[] = [
  { name:'Cult Cinema',
    subjects:['Midnight Screening','The Last Reel','Video Store Ghost','Drive-In Dusk','The Projectionist','Super 8 Summer','Cult Matinee','Final Showing','Neon Marquee','Analog Heart','Celluloid Riot','Picture Palace','Late Show Legend','Reel Ghost','Golden Age Encore','Static Bloom','Midnight Matinee','The Usher’s Lament'],
    treatments:['a VHS rental reissue with hand-drawn rental stickers and tracking-error bands','a midnight-movie one-sheet with a single spotlight cone and marquee bulbs','a risograph double-print with deliberate misregistration','a folded programme cover with ticket-stub perforation','a lobby-card diptych pairing hero portrait with empty-seat wide shot','a bootleg tape sleeve with photocopied fan annotations'],
    treatmentShort:['VHS Reissue','Midnight One-Sheet','Riso Double-Print','Programme Cover','Lobby Card Diptych','Tape Sleeve'],
    palettes:[['#171717','#FF4A24','#F6F3EC','#FFB800'],['#2B1B4D','#FF4A24','#FFB800','#F6F3EC'],['#0E2A38','#7FD8C8','#F6F3EC','#FF4A24'],['#171717','#F6F3EC','#2340FF','#FF4A24'],['#5C1A24','#F2C14E','#F6F3EC','#171717']],
    baseTags:['cult','repertory','midnight-screening','one-sheet'],
    mood:'smoky, reverent and slightly haunted', visual:'a lone projector beam cutting through dust over rows of empty velvet seats', layout:'vertical marquee layout with the title stacked like burnt-in subtitles', typeStyle:'hand-painted marquee lettering', texture:'photocopied grain and VHS tracking noise',
    creators:['mono.mara','projection.poem','mono.no.more'] },
  { name:'Sci-Fi & Neo-Noir',
    subjects:['Chrome Horizon','Neon Replicant','Orbital Decay','Rain District','Signal Lost','Synthetic Dawn','Midnight Frequency','Solaris Drift','Android Requiem','Ghost in Transit','Laser Rain','Deep Field','Void Runner','Electric Mirage','Sector Nine','Memory Thief','Star City Noir','Protocol Black'],
    treatments:['a neo-noir one-sheet with rain-slick reflections and a chrome title block','a laser-disc sleeve with foil horizon line and orbital diagram','a cyberpunk trading-card back with fake technical annotations','a teaser poster built only from a lit window grid and one red signal','a manga-volume cover with screentone sky and silent figure','a chrome-foil reissue with embossed orbit paths'],
    treatmentShort:['Neo-Noir One-Sheet','Laser-Disc Sleeve','Trading Card Back','Teaser Grid','Manga Cover','Chrome Reissue'],
    palettes:[['#0B0B1E','#2340FF','#FF4A24','#7FD8C8'],['#12001F','#FF2E88','#00D5FF','#F6F3EC'],['#06131F','#FFB800','#FF4A24','#F6F3EC'],['#101418','#7FD8C8','#F6F3EC','#FF4A24'],['#1A0533','#9B5CFF','#FF4A24','#F6F3EC']],
    baseTags:['neo-noir','sci-fi','chrome','night-city'],
    mood:'rain-soaked, electric and melancholic', visual:'a wet megacity grid under a huge low sun, one small figure watching the signal', layout:'cinematic wide composition cropped into a tall poster with generous black sky', typeStyle:'extended chrome display type', texture:'rain speckle, halftone dots and laser-disc sheen',
    creators:['neonframe','mono.no.more','vector.vito'] },
  { name:'Classic & JDM Cars',
    subjects:['Skyline at Dusk','AE86 Pass','Rotary Dawn','Group B Gravel','Fairlady Line','Hakosuka Night','RX-7 Sunrise','Sunny Truck Coast','Box-Flared Rocket','2000GT Tourer','Civic Hatch ’92','Supra Coast Run','Countach Wedge','Delta Integrale','Alpine A110 Ridge','E30 Canyon','Boxer Six Coupé','WRC Tarmac Hero'],
    treatments:['a factory-brochure cover with spec callouts and a studio turntable feel','a showroom one-sheet with one car, one horizon line, nothing else','a night-run flyer with motion streaks and hand-scrawled route notes','a vintage magazine ad layout with a confident headline and price asterisk','a spec-sheet poster treating the car like a technical drawing come to life','a calendar plate with oversized month numeral and roadside backdrop'],
    treatmentShort:['Brochure Cover','Showroom One-Sheet','Night-Run Flyer','Magazine Ad','Spec-Sheet Poster','Calendar Plate'],
    palettes:[['#F6F3EC','#FF4A24','#171717','#2340FF'],['#171717','#FFB800','#FF4A24','#F6F3EC'],['#0E2A38','#FF4A24','#F6F3EC','#FFB800'],['#7A1F1F','#F6F3EC','#171717','#FFB800'],['#2340FF','#F6F3EC','#FF4A24','#171717']],
    baseTags:['jdm','classic-cars','brochure','night-run'],
    mood:'proud, mechanical and golden-hour', visual:'one hero car in three-quarter view on an empty coastal road with long shadows', layout:'low camera angle with the car parked on the bottom third like a brochure hero', typeStyle:'period automotive grotesk with model designation as the headline', texture:'photo grain, brochure halftone and sun-faded ink',
    creators:['jdmsaloon','garage.gita','vector.vito','driftmixtape'] },
  { name:'Formula & Retro Racing',
    subjects:['Apex Predator','Monaco ’67','Rain at Spa','Turbo Era','Grand Prix Dawn','Silver Arrow','Slicks & Smoke','Pole Position','Chequered Heart','Can-Am Monster','Monte Carlo Rally','Flat-Six Opera','Pit Lane Ballet','Yellow Flag','Oval Legends','Starting Grid','Victory Arch','Last Lap Legend'],
    treatments:['a 1960s Grand Prix programme cover with livery-colour blocks','a period paddock poster with number roundels and driver silhouettes','a starting-grid banner cropped like a pit-lane photograph','a victory-arch print with confetti made of timing-sheet paper','a roadside board layout shouting the circuit name in condensed type','a rally-plate poster pairing route arrows with mountain switchbacks'],
    treatmentShort:['GP Programme','Paddock Poster','Grid Banner','Victory Print','Roadside Board','Rally Plate'],
    palettes:[['#F6F3EC','#0E7C6B','#171717','#FF4A24'],['#171717','#FFB800','#F6F3EC','#FF4A24'],['#7A1F1F','#F6F3EC','#FFB800','#171717'],['#2340FF','#F6F3EC','#FF4A24','#171717'],['#F6F3EC','#2340FF','#0E7C6B','#171717']],
    baseTags:['grand-prix','retro-racing','livery','paddock'],
    mood:'ceremonial, noisy and sunlit', visual:'a low open-wheel car at full lean with the chequered flag filling the top edge', layout:'poster-as-programme layout with circuit name stacked huge at the top', typeStyle:'condensed racing grotesk with hand-numbered roundels', texture:'newsprint grain, ink bleed and paddock dust',
    creators:['apex.archive','vector.vito','jdmsaloon'] },
  { name:'Drift Culture',
    subjects:['Sideways Sunday','Ebisu Frost','Redline Waltz','Door-to-Door','Countersteer','Smokey Touge','One More Run','Wall Tap','Grassroots Hero','Night Practice','Full Lock','Link Section','Judges’ Eye','Tandem Heart','APEX Slideways','Young Guns Run','Concrete Kiss','Smoke Signal'],
    treatments:['a grassroots event flyer with photocopied entry list and tyre marks','a drift-team tee graphic blown up to wall size','a touge night poster shot from a guardrail with headlights smearing','a VHS drift-tape cover with camcorder date-stamp and tracking lines','a club banner design with hand-painted tandem silhouettes','a results-sheet poster where the leaderboard becomes the artwork'],
    treatmentShort:['Event Flyer','Team Graphic','Touge Night Poster','Tape Cover','Club Banner','Results Sheet'],
    palettes:[['#171717','#FF4A24','#7FD8C8','#F6F3EC'],['#FFB800','#171717','#FF4A24','#F6F3EC'],['#0B0B1E','#00D5FF','#FF2E88','#F6F3EC'],['#F6F3EC','#2340FF','#FF4A24','#171717'],['#5C1A24','#FFB800','#F6F3EC','#171717']],
    baseTags:['drift','touge','grassroots','night-run'],
    mood:'loud, smoky and joyful', visual:'two cars door-to-door mid-slide under a single floodlight bank with tyre smoke filling the frame', layout:'diagonal composition that slides off the bottom edge like the cars themselves', typeStyle:'stencil event type mixed with handwritten run-order notes', texture:'expired-film grain, marker bleed and concrete dust',
    creators:['driftmixtape','jdmsaloon','vector.vito'] },
  { name:'Motorcycles',
    subjects:['Café Racer Dawn','Flat Tracker','Scrambler Ridge','Ton-Up Heart','Midnight Bobber','Desert Sled','Two-Stroke Smoke','Leathers & Chrome','Kickstart Heart','Coastal Run','Workshop Saint','Tank Badge','Night Ferry Rider','sixteen-valve? no — Sixteen','Ridgeway Runner','Chrome Fender','Sunday Clube','Garage Gospel'],
    treatments:['a tank-badge poster treating the emblem like a heraldic crest','a workshop wall chart with torque notes cameoing as captions','a bike-night flyer with long-exposure tail lights','a parts-catalogue cover with one immaculate machine and endless white space','a rally raid plate with dust, arrows and distance numbers','a club-run route card designed like a vintage luggage label'],
    treatmentShort:['Tank Badge','Wall Chart','Bike-Night Flyer','Catalogue Cover','Raid Plate','Luggage Label'],
    palettes:[['#171717','#F6F3EC','#FF4A24','#FFB800'],['#3B2A1A','#F2C14E','#F6F3EC','#171717'],['#F6F3EC','#0E7C6B','#171717','#FF4A24'],['#7A1F1F','#F6F3EC','#171717','#FFB800'],['#2340FF','#F6F3EC','#FFB800','#171717']],
    baseTags:['motorcycles','cafe-racer','workshop','club-run'],
    mood:'greasy-handed, romantic and unhurried', visual:'one stripped-back motorcycle in profile against a dawn workshop door with tools silhouetted behind', layout:'profile composition with the bike stretched across the middle band and type above like a garage sign', typeStyle:'hand-painted signwriting with pinstriped numerals', texture:'enamel paint, oil sheen and workshop dust',
    creators:['twowheeltype','garage.gita','mono.mara'] },
  { name:'Typography',
    subjects:['Big Letter Energy','Grotesk Riot','Monotype Love','Kerning Ghosts','Folio No. 9','Swash Season','Grid & Glue','Blackletter Weekend','Drop Cap Disco','Baseline Rhythm','Type Specimen','Ampersand Club','Roman Capitals','Swiss Grid Jam','Hand-Lettered Highs','Ligature Bar','Leading Lines','The Missing Glyph'],
    treatments:['a specimen poster where one letterform is the entire landscape','a type-only poster with no image, just rhythm and scale','a hand-lettered broadside meant to be read from across the street','a spacing-diagram poster that turns kerning pairs into characters','a foundry announcement sheet with prices spelled out slowly','a ligature love-letter with interlocking letterforms as the hero image'],
    treatmentShort:['Specimen Sheet','Type-Only Poster','Broadside','Spacing Diagram','Foundry Sheet','Ligature Poster'],
    palettes:[['#F6F3EC','#171717','#FF4A24','#2340FF'],['#2340FF','#F6F3EC','#171717','#FFB800'],['#FF4A24','#F6F3EC','#171717','#0E7C6B'],['#171717','#FFB800','#F6F3EC','#FF4A24'],['#F6F3EC','#0E7C6B','#171717','#FFB800']],
    baseTags:['typography','specimen','lettering','print'],
    mood:'obsessive, musical and precise', visual:'oversized letterforms colliding, overlapping and dancing across a strict baseline grid', layout:'grid-locked composition with one deliberate rule-break letter crashing through the margin', typeStyle:'the letterforms are the type style — specimen logic at poster scale', texture:'metal-type ink bite and slight misregistration',
    creators:['riso.raf','mono.mara','mono.no.more'] },
  { name:'Vintage Travel',
    subjects:['Night Train North','Coastal Roadbook','Alpine Pass','Desert Highway','Slow Boat Summer','Railway Poster No. 4','Island Ferry','Grand Tour ’63','The Sleeper Car','Harbour Lights','Mountain Switchback','Riviera Run','Volcano Road','Ferry Crossing','Market Town Morning','Lighthouse Line','Orchard Road','Border Town Dusk'],
    treatments:['a bureau-of-tourism poster with a single route line and impossible sky','a railway carriage print with timetable typography in the footer','a luggage-label triptych flattened into one tall poster','a roadbook cover with distance stamps and border-crossing marks','a ferry timetable poster where the sea is just three bands of colour','a slow-travel manifesto poster set along a winding road'],
    treatmentShort:['Tourism Poster','Carriage Print','Luggage Triptych','Roadbook Cover','Ferry Timetable','Manifesto Poster'],
    palettes:[['#F6F3EC','#2340FF','#FFB800','#FF4A24'],['#0E7C6B','#F6F3EC','#FFB800','#171717'],['#FFB800','#171717','#0E7C6B','#F6F3EC'],['#7A4A21','#F6F3EC','#FF4A24','#2340FF'],['#2B1B4D','#FFB800','#F6F3EC','#FF4A24']],
    baseTags:['travel','railway','slow-road','vintage'],
    mood:'sunny, patient and quietly epic', visual:'a winding road or rail line threading mountains, sea and one tiny vehicle toward a huge sky', layout:'tall scenic composition with the route line acting as the spine of the poster', typeStyle:'elegant bureau lettering with distance and timetable details in mono', texture:'lithograph grain, sun-faded travel-brochure ink',
    creators:['celina.travels','mono.mara','twowheeltype'] },
  { name:'Movies & TV Shows',
    subjects:['Galaxy Farers','The Dragon Throne','Caped Metropolis','Time Heist','The Haunted Manor','Zombie Highway','Spy Protocol Zero','Robot Revolution','The Last Lighthouse','Midnight Chef','Wedding Island','Space Station Six','Detective’s Notebook','Teen Witch Academy','Pirate Kings','Mysteries of the Deep','Superhero Academy','The Gilded Crown'],
    treatments:['a streaming key-art poster with an ensemble cast lineup, glowing episode badges and a just-add-to-list energy','a season poster built as a character grid, everyone staring down the lens like they know a spoiler','a binge-cover design with stacked episode thumbnails melting into one hero image','a finale-edition one-sheet with confetti, callback props and an unmissable “ALL EPISODES” banner','an episodic collage poster where every vignette is a different episode cliffhanger','a movie-night poster treating the title like a blockbuster coming to your living room'],
    treatmentShort:['Streaming Key Art','Season Poster','Binge Cover','Finale Edition','Episode Collage','Movie Night Poster'],
    palettes:[['#2B1245','#9B5CFF','#FFC24D','#F6F3EC'],['#0E2A38','#2BB3A3','#FF6B6B','#F6F3EC'],['#171717','#FF4A24','#2340FF','#F6F3EC'],['#12001F','#FF2E88','#00D5FF','#F6F3EC'],['#7A2E0E','#FFC24D','#F6F3EC','#171717'],['#0B3D2E','#FFC24D','#FF6B6B','#F6F3EC']],
    baseTags:['movies','tv-shows','streaming','series','binge'],
    mood:'bingeable, glossy and impossible to pause', visual:'an ensemble of hero characters front-lit in a row, each holding their signature prop, with episodic vignettes fading behind them', layout:'cinematic ensemble layout with the title stacked huge at the top like a streaming thumbnail — readable at postage-stamp size', typeStyle:'bold streaming title treatment with a season-number badge', texture:'glossy key-art finish with subtle halftone and marquee glow',
    creators:['projection.poem','neonframe','mono.no.more','mono.mara'] },
];

// fix one awkward subject string
SPECS[5].subjects[13] = 'Sixteen Short';

function hash(n:number){ const x = Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); }

const ASPECTS = ['2:3','2:3','2:3','4:5','3:4','4:5','16:10','1:1'];
const BRIEF_OPENERS = [
  (s:any,t:any)=>`A ${s.mood} poster for “${t.subject}”, built as ${s.treatments[t.ti]}.`,
  (s:any,t:any)=>`“${t.subject}” reimagined as ${s.treatments[t.ti]} — made to be found in a flea-market stack and framed the same evening.`,
  (s:any,t:any)=>`A wall-ready tribute to ${t.subject.toLowerCase()}: ${s.treatments[t.ti]}.`,
  (s:any,t:any)=>`Channeling ${s.mood} energy, this ${s.treatmentShort[t.ti].toLowerCase()} turns ${t.subject.toLowerCase()} into pure graphic theatre.`,
];

export const CATEGORY_META: Record<string,{accent:string; blurb:string}> = {
  'Cult Cinema':{accent:'#FF4A24',blurb:'Repertory classics, lost VHS covers & midnight screenings'},
  'Movies & TV Shows':{accent:'#FF6B6B',blurb:'Binge-worthy key art for movies & TV universes — space operas, dragon epics, caped sagas, thrillers & more'},
  'Sci-Fi & Neo-Noir':{accent:'#2340FF',blurb:'Chrome horizons, rain districts & signal ghosts'},
  'Classic & JDM Cars':{accent:'#FFB800',blurb:'Brochure heroes, night runs & boxy legends'},
  'Formula & Retro Racing':{accent:'#0E7C6B',blurb:'GP programmes, paddock ephemera & chequered flags'},
  'Drift Culture':{accent:'#FF4A24',blurb:'Touge nights, tandem slides & grassroots flyers'},
  'Motorcycles':{accent:'#7A2E0E',blurb:'Café racers, workshop gospel & club runs'},
  'Typography':{accent:'#2340FF',blurb:'Specimens, broadsides & letterforms as landscapes'},
  'Vintage Travel':{accent:'#0E7C6B',blurb:'Night trains, ferry lines & bureau-of-tourism colour'},
};

export const SEEDED_IDEAS: Idea[] = (() => {
  const out: Idea[] = [];
  let idx = 0;
  const perCat = [23,23,23,22,22,22,22,23,36]; // 180 classics + 36 Movies & TV Shows = 216
  SPECS.forEach((spec, ci) => {
    const count = perCat[ci];
    for (let i=0;i<count;i++){
      idx++;
      const ti = Math.floor(i / spec.subjects.length) % spec.treatments.length;
      const si = i % spec.subjects.length;
      const subject = spec.subjects[si];
      const palette = spec.palettes[Math.floor(hash(idx*3.7)*spec.palettes.length)%spec.palettes.length];
      const creator = spec.creators[Math.floor(hash(idx*1.3)*spec.creators.length)%spec.creators.length];
      const aspect = ASPECTS[Math.floor(hash(idx*9.1)*ASPECTS.length)%ASPECTS.length];
      const title = i % 5 === 3 ? `${spec.treatmentShort[ti]}: ${subject}` : `${subject} — ${spec.treatmentShort[ti]}`;
      const ctx = {subject, ti};
      const opener = BRIEF_OPENERS[idx % BRIEF_OPENERS.length](spec, ctx);
      const brief = `${opener} Visual: ${spec.visual}. Layout: ${spec.layout}. Type: ${spec.typeStyle}. Finish: ${spec.texture}, printed on warm off-white stock. Palette ${palette.join(' · ')}. Designed at ${aspect} — scales cleanly to A2/A3.`;
      const tags = Array.from(new Set([...spec.baseTags, ...subject.toLowerCase().replace(/[^a-z0-9 ]/g,'').split(/\s+/).filter(w=>w.length>2).slice(0,2), spec.treatmentShort[ti].toLowerCase().replace(/[^a-z ]/g,'').trim().split(/\s+/)[0]])).slice(0,5);
      out.push({
        id:`pd-${String(idx).padStart(3,'0')}`,
        title, brief, category: spec.name, aspect, palette, tags, creator,
        aiPrompt:`${spec.treatmentShort[ti]} poster titled "${subject}" — ${spec.visual}. ${spec.mood} mood, ${spec.typeStyle}, ${spec.texture}. Palette ${palette.join(', ')}. ${spec.name} poster art, ${aspect} composition, print-poster finish.`,
        copies: Math.floor(hash(idx*5.3)*420)+12,
        downloads: Math.floor(hash(idx*7.9)*1800)+60,
        likes: Math.floor(hash(idx*2.9)*900)+18,
        daysAgo: Math.floor(hash(idx*4.1)*75),
        seed: idx*17+ci*101,
      });
    }
  });
  return out;
})();

export function fmtDate(daysAgo:number){
  const d = new Date(Date.now()-daysAgo*86400000);
  return d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
}
