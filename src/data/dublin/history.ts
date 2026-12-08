import { Event, GraphEdge, Person, Place, Trail, Work } from '../../core/graph/types';

export interface TrailCuriosity {
  id: string;
  trail_id: string;
  title: string;
  subtitle: string;
  era: string;
  story_note: string;
  hero_image: string;
  lat: number;
  lng: number;
  radius_m: number;
}

export const HISTORY_CURIOSITIES: TrailCuriosity[] = [
  {
    id: 'curiosity_st_annes_holy_well',
    trail_id: 'trail_guinness_st_annes',
    title: "St. Anne's Holy Well",
    subtitle: 'The Ancient Spring That Named the Estate',
    era: 'Medieval – 1835',
    story_note:
      'Long before Sir Benjamin Lee Guinness bought Thornhill in 1835, local pilgrims visited this shaded woodland spring dedicated to St. Anne—inspiring the name of the entire demesne.',
    hero_image:
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=80',
    lat: 53.37025,
    lng: -6.17605,
    radius_m: 30,
  },
  {
    id: 'curiosity_shell_grotto',
    trail_id: 'trail_guinness_st_annes',
    title: "Lady Ardilaun's Shell Grotto",
    subtitle: 'Sea-Shell Mosaic Alcove Beside the Naniken',
    era: 'c. 1878',
    story_note:
      'Inspired by 18th-century Italian garden grottoes, Lady Olive had thousands of Dublin Bay scallop, cockle, and mussel shells hand-set into this secluded woodland alcove.',
    hero_image:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
    lat: 53.37195,
    lng: -6.17625,
    radius_m: 30,
  },
  {
    id: 'curiosity_ornamental_ponds',
    trail_id: 'trail_guinness_st_annes',
    title: 'The Ardilaun Ornamental Ponds & Stone Bridge',
    subtitle: 'Sculpted Waterfowl Sanctuary Along the Stream',
    era: '1875 – 1890',
    story_note:
      'Lord Ardilaun dammed sections of the Naniken stream with rustic limestone bridges and islands to shelter rare ornamental waterfowl collected from abroad.',
    hero_image:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80',
    lat: 53.37485,
    lng: -6.17645,
    radius_m: 32,
  },
];

export const HISTORY_PLACES: Place[] = [
  // --- Stop 1: Seaside Clock Tower ---
  {
    id: 'place_st_annes_clock_tower',
    name: "St. Anne's Seaside Clock Tower",
    city: 'Dublin',
    address: 'James Larkin Road & Mount Prospect Avenue, Clontarf / Raheny, Dublin 5',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'The Guinness Coastal Lodge & Seafront Gatehouse', start_year: 1882 },
    ],
    access_hours: '24/7 (Coastal Roadway Landmark)',
    lighting_sensitivity: 'coastal_stone',
    spatial_anchors: {
      gps: {
        lat: 53.37095,
        lng: -6.16845,
        alt: 5.4,
        geofence_radius_m: 30,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1590089415225-401ed6f9db8e?auto=format&fit=crop&w=1200&q=80',
  },

  // --- Stop 2: The Red Stables Courtyard ---
  {
    id: 'place_st_annes_red_stables',
    name: 'The Red Stables Courtyard',
    city: 'Dublin',
    address: "Mount Prospect Avenue, St. Anne's Park, Raheny, Dublin 5",
    extant_status: 'standing',
    historical_aliases: [
      { alias: "Lord Ardilaun's Model Carriage & Thoroughbred Stables", start_year: 1885 },
    ],
    access_hours: 'Mon-Sun 08:00 - Dusk (Red Stables Cafe 09:00 - 17:00)',
    lighting_sensitivity: 'parkland_canopy',
    spatial_anchors: {
      gps: {
        lat: 53.36945,
        lng: -6.17665,
        alt: 12.0,
        geofence_radius_m: 30,
      },
      fallback_image_target: 'targets/red_stables_arch.jpg',
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80',
  },

  // --- Stop 3: Site of St. Anne's Mansion (Separated) ---
  {
    id: 'place_st_annes_mansion_site',
    name: "Site of St. Anne's Mansion (The Lost Palazzo)",
    city: 'Dublin',
    address: "Main Lawn South of Red Stables, St. Anne's Park, Dublin 5",
    extant_status: 'demolished',
    historical_aliases: [
      { alias: "Thornhill / St. Anne's Demesne (Ardilaun Residence)", start_year: 1835 },
    ],
    access_hours: 'Mon-Sun 08:00 - Dusk',
    lighting_sensitivity: 'parkland_canopy',
    spatial_anchors: {
      gps: {
        lat: 53.36885,
        lng: -6.17745,
        alt: 13.0,
        geofence_radius_m: 35,
      },
    },
    hero_image_url: require('../../../assets/images/dublin/st_annes_mansion_1900.jpg'),
  },

  // --- Stop 4: St. Anne's International Rose Garden ---
  {
    id: 'place_st_annes_rose_garden',
    name: "St. Anne's International Rose Garden",
    city: 'Dublin',
    address: "St. Anne's Park, Sybil Hill / Raheny, Dublin 5",
    extant_status: 'standing',
    historical_aliases: [
      { alias: "Lady Ardilaun's Sunken Walled Parterre", start_year: 1880 },
    ],
    access_hours: 'Mon-Sun 08:00 - Dusk',
    lighting_sensitivity: 'botanical_daylight',
    spatial_anchors: {
      gps: {
        lat: 53.37165,
        lng: -6.17825,
        alt: 11.5,
        geofence_radius_m: 35,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80',
  },

  // --- Stop 5: Herculaneum & Roman Tower Follies ---
  {
    id: 'place_st_annes_follies',
    name: 'Herculaneum & Roman Tower Follies (The Naniken River)',
    city: 'Dublin',
    address: "Naniken Stream Walk, St. Anne's Park, Dublin 5",
    extant_status: 'standing',
    historical_aliases: [
      { alias: "Lady Ardilaun's Grand Tour Follies", start_year: 1875 },
    ],
    access_hours: '24/7 (Open Parkland)',
    lighting_sensitivity: 'dappled_woodland',
    spatial_anchors: {
      gps: {
        lat: 53.37225,
        lng: -6.17435,
        alt: 10.2,
        geofence_radius_m: 30,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
  },

  // --- Stop 6: All Saints' Church & Raheny Village Cottages ---
  {
    id: 'place_all_saints_raheny',
    name: "All Saints' Church & Raheny Village Cottages",
    city: 'Dublin',
    address: 'Howth Road, Raheny, Dublin 5',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Lord Ardilaun’s Raheny Model Village', start_year: 1889 },
    ],
    access_hours: 'Mon-Sun 09:00 - 17:00',
    lighting_sensitivity: 'gothic_stone',
    spatial_anchors: {
      gps: {
        lat: 53.37882,
        lng: -6.17985,
        alt: 16.0,
        geofence_radius_m: 30,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80',
  },
];

export const HISTORY_PEOPLE: Person[] = [
  {
    id: 'person_guinness_ardilaun',
    name: 'Arthur & Olive Guinness (Lord & Lady Ardilaun)',
    category_id: 'cat_history',
    disciplines: ['Philanthropists', 'Botanists', 'Civic Patrons'],
    portrait_image_url:
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    bio_summary:
      'Arthur Edward Guinness (1840–1915)—eldest son of Sir Benjamin Lee Guinness and central figure in the real-life dynasty dramatized in Netflix’s House of Guinness—inherited St. Anne’s in 1868 and, alongside Lady Olive, turned the Raheny estate into a 500-acre horticultural showpiece.',
    trailer_video_url: null,
    external_ids: {
      wikidata: 'Q4798574',
    },
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain Worldwide',
      is_publishable: true,
    },
  },
];

export const HISTORY_WORKS: Work[] = [
  {
    id: 'work_st_annes_demesne',
    title: "St. Anne's Park & The Ardilaun Gardens",
    release_year: 1873,
    medium: 'Landscape Architecture & Civic Parkland',
    media_links: [],
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
  },
];

export const HISTORY_EVENTS: Event[] = [
  // --- Stop 1: The Seaside Clock Tower ---
  {
    id: 'event_guinness_clock_tower',
    title: 'The Seaside Gatehouse & Clock Tower on Dublin Bay',
    place_id: 'place_st_annes_clock_tower',
    hero_image:
      'https://images.unsplash.com/photo-1590089415225-401ed6f9db8e?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Begin at the red-brick chimney and gabled clock tower guarding the coastal entrance to St. Anne’s across from Bull Island.',
    story_body:
      'Standing sentinel where Mount Prospect Avenue meets the coast road overlooking North Bull Island, this picturesque brick lodge and clock tower marked the grand seaside entrance to the Guinness estate.\n\nFrom the upstairs windows of St. Anne’s, Lord Ardilaun watched the shifting sandbars of Bull Island—an ecological sanctuary he helped protect from commercial development, ensuring Dublin Bay’s birdlife and dunes survived untouched.',
    quote:
      '“Where the oak avenues meet the salt tide of Dublin Bay, the clock tower still keeps Guinness time.”',
    fuzzy_date: {
      start: '1882',
      end: '1915',
      precision: 'era',
      display: '1882 – 1915',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Guarding the seafront gate opposite Bull Island, the red-brick Clock Tower welcomed carriages arriving from Dublin city.',
    script_outline:
      'The Seaside Clock Tower marked the coastal gatehouse of St. Anne’s overlooking Bull Island.',
    script_text:
      'Standing sentinel where Mount Prospect Avenue meets the coast road overlooking North Bull Island, this picturesque brick lodge and clock tower marked the grand seaside entrance.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Stop 2: The Red Stables Courtyard ---
  {
    id: 'event_guinness_red_stables',
    title: 'The Red Stables: Lord Ardilaun’s Model Courtyard',
    place_id: 'place_st_annes_red_stables',
    hero_image:
      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Follow the main avenue inland from the coast gate to the Tudor-revival Red Stables, built in 1885 for Lord Ardilaun’s prize horses and carriages.',
    story_body:
      'Erected in 1885 in striking Portmarnock red brick with terracotta detailing, steep slate roofs, and a central clock cupola, the Red Stables formed the working equestrian heart of the St. Anne’s estate.\n\nLord Ardilaun spared no expense on his horses and coach houses: inside these arched bays stood mahogany-panelled stalls, gleaming landau carriages, and quarters for grooms and farriers. Unlike the main mansion a short walk southwest across the lawn, the Red Stables survived the catastrophic fire of 1943 completely unscathed.',
    quote:
      '“Built like a country manor for thoroughbreds, the Red Stables outlived the grand mansion they were built to serve.”',
    fuzzy_date: {
      start: '1885',
      end: '1939',
      precision: 'era',
      display: '1885 (Ardilaun Estate Stables)',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Built in 1885 in ornate red brick and terracotta, the Red Stables survived the 1943 fire that destroyed the mansion next door.',
    script_outline:
      'Lord Ardilaun built the Red Stables in 1885 to house his carriages and thoroughbreds.',
    script_text:
      'Erected in 1885 in striking Portmarnock red brick with terracotta detailing, the Red Stables formed the equestrian heart of St. Anne’s.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Stop 3: Site of St. Anne's Mansion (Separated) ---
  {
    id: 'event_guinness_mansion_site',
    title: 'The Lost Italianate Palazzo of St. Anne’s',
    place_id: 'place_st_annes_mansion_site',
    hero_image: require('../../../assets/images/dublin/st_annes_mansion_1900.jpg'),
    walking_hook:
      'Walk out onto the open lawn southwest of the Red Stables—you are standing on the exact footprint of the palatial Guinness mansion that burned down in 1943.',
    story_body:
      'In 1835, Sir Benjamin Lee Guinness—the brewing titan whose 1868 death sets off the fierce family inheritance drama portrayed in Netflix’s House of Guinness—purchased the coastal estate of Thornhill in Raheny, renaming it St. Anne’s after a local holy well. When his eldest son Arthur Edward Guinness (later Lord Ardilaun) inherited the estate alongside his younger brother Edward, Arthur and Lady Olive expanded St. Anne’s to 500 acres and transformed the house into a grand Italianate palazzo complete with a winter garden, marble colonnades, and private ballrooms.\n\nTragically, in December 1943—just four years after Dublin Corporation acquired the estate for the public—a devastating fire gutted the empty mansion. Its scorched stone shell stood until 1968, leaving only the terraced grass lawn beneath your feet today.',
    quote:
      '“Look across the open grass: until December 1943, the grand colonnaded facade and glass winter garden of St. Anne’s Mansion rose right here.”',
    fuzzy_date: {
      start: '1835',
      end: '1943',
      precision: 'era',
      display: '1835 – 1943 (The Lost Mansion)',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Stand on the open lawn where Sir Benjamin Lee Guinness and Lord Ardilaun’s Italianate palazzo stood until the fire of December 1943.',
    script_outline:
      'Benjamin Lee Guinness bought St. Anne’s in 1835; his son Arthur remodeled the Italianate mansion, which burned down in 1943.',
    script_text:
      'In 1835, Sir Benjamin Lee Guinness purchased Thornhill in Raheny, renaming it St. Anne’s.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Stop 4: St. Anne's Rose Garden ---
  {
    id: 'event_guinness_rose_garden',
    title: 'Lady Olive’s Botanical Sanctuary & Rose Garden',
    place_id: 'place_st_annes_rose_garden',
    hero_image:
      'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Continue west along the parkland avenue into the fragrant geometric beds of St. Anne’s Rose Garden, rooted in Lady Olive Guinness’s botanical collection.',
    story_body:
      'Lady Olive Guinness—daughter of the Earl of Bantry—was one of Victorian Ireland’s most accomplished horticulturists. Working alongside head gardeners trained at Kew, she laid out formal parterres, sunken rose walks, and rockeries stocked with exotic plants shipped from across the globe.\n\nIn 1939, Dublin Corporation purchased St. Anne’s from the Guinness family so the public could enjoy its avenues forever. Opened in 1975 on the footprint of Lady Ardilaun’s private gardens, the International Rose Garden now showcases over 20,000 rose bushes in full summer bloom.',
    quote:
      '“Just as Lord Ardilaun gave St. Stephen’s Green to the heart of Dublin, St. Anne’s became his family’s living green gift to the northside.”',
    fuzzy_date: {
      start: '1880',
      end: '1939',
      precision: 'era',
      display: '1880 – 1939',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Born from Lady Olive Guinness’s Victorian parterres, St. Anne’s Rose Garden now blooms with over 20,000 roses.',
    script_outline:
      'Lady Olive Guinness curated rare botanical gardens at St. Anne’s, which Dublin Corporation preserved as a public rose garden.',
    script_text:
      'Lady Olive Guinness—daughter of the Earl of Bantry—was one of Victorian Ireland’s most accomplished horticulturists.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Stop 5: Herculaneum & Roman Tower Follies [HIDDEN GEM] ---
  {
    id: 'event_guinness_follies',
    title: 'Grand Tour Follies Along the Naniken River',
    place_id: 'place_st_annes_follies',
    hero_image:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Follow the wooded paths northeast toward the Naniken stream to uncover the classical Herculaneum Temple, Roman Tower, and shell grottoes.',
    story_body:
      'Returning from their aristocratic Grand Tours of Italy and Greece in the 1870s, Lord and Lady Ardilaun sculpted the winding valley of the Naniken River into a romantic landscape of architectural "follies." Hidden beneath towering holm oaks and Monterey pines stand the columned Herculaneum Temple, a rustic Hermitage, a medieval-style Roman Tower, and a shell-encrusted grotto.\n\nWhile Arthur’s brother Edward ran the St. James’s Gate brewery—a rivalry at the heart of Netflix’s House of Guinness—Arthur poured the Guinness fortune into transforming St. Anne’s into an Italian classical Arcadia where every bend in the path staged a new architectural surprise.',
    quote:
      '“Every bend of the Naniken walk was staged like a curtain rising on antiquity.” — Raheny Heritage Archive',
    fuzzy_date: {
      start: '1873',
      end: '1895',
      precision: 'era',
      display: '1873 – 1895 (Lady Ardilaun’s Follies)',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: true,
    content_status: 'published',
    hook_line:
      'Tucked along the Naniken stream, Lord and Lady Ardilaun built the classical Herculaneum Temple and Roman Tower inspired by their Italian Grand Tour.',
    script_outline:
      'The Ardilauns transformed the Naniken stream into a romantic valley of classical follies, grottoes, and towers.',
    script_text:
      'Returning from their aristocratic Grand Tours of Italy and Greece in the 1870s, Lord and Lady Ardilaun sculpted the winding valley of the Naniken River.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Stop 6: All Saints' Church & Raheny Village Cottages [HIDDEN GEM] ---
  {
    id: 'event_guinness_raheny_village',
    title: 'All Saints’ Church & The Model Cottages of Raheny',
    place_id: 'place_all_saints_raheny',
    hero_image:
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Exit the northern parkland into historic Raheny village to see the Gothic spire and slate-roofed estate cottages funded by Lord Ardilaun.',
    story_body:
      'Lord Ardilaun’s philanthropy reshaped Raheny from a sleepy rural crossroads into an architectural model village. In 1889, he commissioned Dublin architect George Coppinger Ashlin to build All Saints’ Church in striking local limestone and red sandstone, complete with a soaring spire visible across the bay.\n\nJust beside the church, Ardilaun erected rows of Arts-and-Crafts estate cottages, a village schoolhouse, and a dispensary for his workers—establishing a standard of social housing that mirrored the Guinness Trust tenements in Dublin’s Liberties.',
    quote:
      '“In stone, slate, and parkland, the Ardilauns etched their signature into every corner of Raheny.”',
    fuzzy_date: {
      start: '1889',
      end: '1915',
      precision: 'era',
      display: '1889 – 1915 (Raheny Model Village)',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: true,
    content_status: 'published',
    hook_line:
      'In 1889, Lord Ardilaun funded All Saints’ Church and Raheny’s Arts-and-Crafts estate cottages for his workers.',
    script_outline:
      'Lord Ardilaun commissioned All Saints’ Church and Raheny’s model cottages in 1889.',
    script_text:
      'Lord Ardilaun’s philanthropy reshaped Raheny from a sleepy rural crossroads into an architectural model village.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },
];

export const HISTORY_TRAILS: Trail[] = [
  {
    id: 'trail_guinness_st_annes',
    title: "The Guinness Legacy at St. Anne's",
    category_id: 'cat_history',
    featured_person_id: 'person_guinness_ardilaun',
    theme: 'Coastal Gatehouse, Lost Mansion, Follies & Rose Gardens',
    hero_image_url:
      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80',
    estimated_duration_min: 105,
    distance_km: 4.5,
    content_status: 'published',
    wayfinder_theme: 'folklore_wisp',
    narrator_profiles: [
      {
        id: 'narrator_guinness_default',
        name: 'The Dublin Chronicler',
        role: 'Civic & Botanical Historian',
      },
    ],
    stops: [
      {
        event_id: 'event_guinness_clock_tower',
        sequence_order: 1,
        estimated_stop_duration_min: 15,
      },
      {
        event_id: 'event_guinness_red_stables',
        sequence_order: 2,
        estimated_stop_duration_min: 15,
      },
      {
        event_id: 'event_guinness_mansion_site',
        sequence_order: 3,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_guinness_rose_garden',
        sequence_order: 4,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_guinness_follies',
        sequence_order: 5,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_guinness_raheny_village',
        sequence_order: 6,
        estimated_stop_duration_min: 15,
      },
    ],
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
  },
];

export const HISTORY_EDGES: GraphEdge[] = [
  {
    id: 'edge_ardilaun_built_st_annes',
    from_node_id: 'person_guinness_ardilaun',
    from_node_type: 'person',
    to_node_id: 'work_st_annes_demesne',
    to_node_type: 'work',
    relation: 'CREATED',
    connection_weight: 100,
    hook_line:
      'Lord & Lady Ardilaun transformed St. Anne’s into a 500-acre botanical estate in Raheny.',
    rights: { status: 'public_domain', is_publishable: true },
  },
];