import { Event, GraphEdge, Person, Place, Trail, Work } from '../../core/graph/types';
import { TrailCuriosity } from './history';

export const TEMPLE_BAR_CURIOSITIES: TrailCuriosity[] = [
  {
    id: 'curiosity_rory_gallagher_corner',
    trail_id: 'trail_temple_bar_bohemia',
    title: 'Rory Gallagher Corner',
    subtitle: "Bronze Tribute to Ireland's Blues-Rock Virtuoso",
    era: '1948 – 1995 (Unveiled 2006)',
    story_note:
      'Mounted high on the corner of Meeting House Square stands a life-size bronze replica of Rory Gallagher’s battered 1961 Fender Stratocaster—unveiled by The Edge in 2006 to honour Ireland’s pioneering rock guitarist.',
    hero_image:
      'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1000&q=80',
    lat: 53.34514,
    lng: -6.26548,
    radius_m: 28,
  },
  {
    id: 'curiosity_smock_alley_theatre',
    trail_id: 'trail_temple_bar_bohemia',
    title: 'Smock Alley Theatre (1662)',
    subtitle: "Europe's Oldest Purpose-Built Restoration Theatre",
    era: '1662 – Present',
    story_note:
      'Founded in 1662 on the banks of the Liffey, Smock Alley premiered works by Oliver Goldsmith and Peg Woffington before serving as a 19th-century Catholic church—its stained-glass rose window still crowns the restored stage.',
    hero_image:
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1000&q=80',
    lat: 53.34507,
    lng: -6.26955,
    radius_m: 30,
  },
  {
    id: 'curiosity_the_clarence_hotel',
    trail_id: 'trail_temple_bar_bohemia',
    title: "The Clarence & U2's Liffey Era",
    subtitle: '1852 Riverfront Landmark Revived by Bono & The Edge',
    era: '1852 / 1992',
    story_note:
      'Purchased and restored by U2’s Bono and The Edge in 1992, this Wellington Quay landmark hosted the band’s iconic rooftop performance of “Beautiful Day” overlooking the Liffey.',
    hero_image:
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1000&q=80',
    lat: 53.34532,
    lng: -6.26678,
    radius_m: 30,
  },
  {
    id: 'curiosity_barnardo_square',
    trail_id: 'trail_temple_bar_bohemia',
    title: 'Barnardo Square & City Hall',
    subtitle: 'Neoclassical Civic Gateway Above the Old City Wall',
    era: '1769 – 1779',
    story_note:
      'Originally built as the Royal Exchange for Dublin’s merchants, City Hall’s rotunda stands directly beside the medieval eastern gate of Viking and Norman Dublin.',
    hero_image:
      'https://images.unsplash.com/photo-1590089415225-401ed6f9db8e?auto=format&fit=crop&w=1000&q=80',
    lat: 53.34412,
    lng: -6.26718,
    radius_m: 30,
  },
];

export const TEMPLE_BAR_PLACES: Place[] = [
  // --- Stop 1: The Ha'penny Bridge ---
  {
    id: 'place_tb_hapenny_bridge',
    name: "The Ha'penny Bridge (Liffey Bridge)",
    city: 'Dublin',
    address: 'Wellington Quay & Bachelors Walk, River Liffey, Dublin 2',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Wellington Bridge / The Iron Toll Footbridge', start_year: 1816 },
    ],
    access_hours: '24/7 (Pedestrian Footbridge)',
    lighting_sensitivity: 'riverfront_ironwork',
    spatial_anchors: {
      gps: {
        lat: 53.34618,
        lng: -6.26305,
        alt: 6.0,
        geofence_radius_m: 28,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80',
  },

  // --- Stop 2: Merchants' Arch & The Icon Walk ---
  {
    id: 'place_tb_merchants_arch',
    name: "Merchants' Arch & The Icon Walk",
    city: 'Dublin',
    address: 'Wellington Quay / Crown Alley, Temple Bar, Dublin 2',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Guild of Merchants Hall Archway', start_year: 1821 },
    ],
    access_hours: '24/7 (Laneway Gallery)',
    lighting_sensitivity: 'alleyway_laneway',
    spatial_anchors: {
      gps: {
        lat: 53.34597,
        lng: -6.26285,
        alt: 5.5,
        geofence_radius_m: 25,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
  },

  // --- Stop 3: Temple Bar Square ---
  {
    id: 'place_tb_square',
    name: 'Temple Bar Square & Crown Alley',
    city: 'Dublin',
    address: 'Temple Bar Square, Dublin 2',
    extant_status: 'standing',
    historical_aliases: [
      { alias: "Sir William Temple's Riverside Walk (The Bar)", start_year: 1609 },
    ],
    access_hours: '24/7 (Public Square)',
    lighting_sensitivity: 'cobbled_square',
    spatial_anchors: {
      gps: {
        lat: 53.34552,
        lng: -6.26314,
        alt: 5.8,
        geofence_radius_m: 28,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1590089415225-401ed6f9db8e?auto=format&fit=crop&w=1200&q=80',
  },

  // --- Stop 4: Meeting House Square ---
  {
    id: 'place_tb_meeting_house_square',
    name: 'Meeting House Square',
    city: 'Dublin',
    address: 'Eustace Street & Sycamore Street, Temple Bar, Dublin 2',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'The Quaker Meeting House Courtyard', start_year: 1692 },
    ],
    access_hours: 'Mon-Sun 08:00 - 23:00',
    lighting_sensitivity: 'courtyard_canopy',
    spatial_anchors: {
      gps: {
        lat: 53.34488,
        lng: -6.26558,
        alt: 6.2,
        geofence_radius_m: 28,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
  },

  // --- Stop 5: Sunlight Chambers ---
  {
    id: 'place_tb_sunlight_chambers',
    name: 'Sunlight Chambers (Parliament Street)',
    city: 'Dublin',
    address: 'Parliament Street & Essex Quay, Dublin 2',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Lever Brothers Dublin Headquarters', start_year: 1901 },
    ],
    access_hours: '24/7 (Exterior Architectural Landmark)',
    lighting_sensitivity: 'edwardian_terracotta',
    spatial_anchors: {
      gps: {
        lat: 53.34515,
        lng: -6.26755,
        alt: 6.5,
        geofence_radius_m: 28,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80',
  },

  // --- Stop 6: Dublin Castle & The Dubh Linn Gardens ---
  {
    id: 'place_tb_dublin_castle',
    name: 'Dublin Castle & The Dubh Linn Gardens',
    city: 'Dublin',
    address: 'Dame Street / Castle Street, Dublin 2',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'An Dubh Linn (The Black Pool Viking Anchorage)', start_year: 841 },
    ],
    access_hours: 'Mon-Sun 09:45 - 17:45',
    lighting_sensitivity: 'medieval_stone',
    spatial_anchors: {
      gps: {
        lat: 53.34295,
        lng: -6.26745,
        alt: 11.0,
        geofence_radius_m: 32,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80',
  },
];

export const TEMPLE_BAR_PEOPLE: Person[] = [
  {
    id: 'person_sir_william_temple',
    name: 'Sir William Temple & The Bohemians',
    category_id: 'cat_history',
    disciplines: ['Civic Founders', 'Rebels', 'Cultural Pioneers'],
    portrait_image_url:
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    bio_summary:
      'From Sir William Temple—who reclaimed this tidal sandbar along the Liffey in 1609—to the 1980s artists and musicians who rescued its cobbled lanes from demolition as a bus terminal.',
    trailer_video_url: null,
    external_ids: {
      wikidata: 'Q318193',
    },
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain Worldwide',
      is_publishable: true,
    },
  },
];

export const TEMPLE_BAR_WORKS: Work[] = [
  {
    id: 'work_temple_bar_quarter',
    title: 'Temple Bar Cultural Quarter & Viking Waterfront',
    release_year: 1609,
    medium: 'Urban Heritage & Living Cultural District',
    media_links: [],
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
  },
];

export const TEMPLE_BAR_EVENTS: Event[] = [
  // --- Stop 1: Ha'penny Bridge ---
  {
    id: 'event_tb_hapenny_bridge',
    title: 'The Cast-Iron Arch That Charged Half a Penny',
    place_id: 'place_tb_hapenny_bridge',
    hero_image:
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Step onto the white cast-iron span of the Ha’penny Bridge, built in 1816 to replace seven leaky rowing ferries across the Liffey.',
    story_body:
      'Before May 1816, crossing the River Liffey between Bachelors Walk and Temple Bar meant boarding one of seven dilapidated ferries operated by William Walsh. When city authorities threatened to shut down his boats, Walsh struck a bargain: he built this graceful single-span cast-iron bridge—cast in Shropshire—and collected a half-penny toll from every pedestrian for the next 103 years.\n\nTurnstiles stood at both ends until 1919, when the toll was finally abolished, leaving behind Dublin’s most beloved river crossing.',
    quote:
      '“One half-penny to cross the tide—and a hundred years of Dublin stories beneath its iron ribs.”',
    fuzzy_date: {
      start: '1816',
      end: '1919',
      precision: 'era',
      display: '1816 – 1919',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Built in 1816 to replace seven leaky Liffey ferries, this cast-iron arch charged a half-penny toll until 1919.',
    script_outline:
      'Look out across the Liffey from the 1816 Ha’penny Bridge before stepping through Merchants’ Arch.',
    script_text:
      'Before May 1816, crossing the River Liffey between Bachelors Walk and Temple Bar meant boarding one of seven dilapidated ferries.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Stop 2: Merchants' Arch & Icon Walk ---
  {
    id: 'event_tb_merchants_arch',
    title: "Merchants' Arch & The Open-Air Icon Walk",
    place_id: 'place_tb_merchants_arch',
    hero_image:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Pass directly south off the bridge through the 1821 Georgian archway into the painted laneways of The Icon Walk.',
    story_body:
      'Built in 1821 as the grand riverfront entrance to the Guild of Merchants’ Hall, this vaulted brick archway frames the threshold between the bustling quays and Temple Bar’s medieval street grid.\n\nJust beyond the arch, the narrow alleys of Bedford Row and Aston Place form The Icon Walk—an outdoor community art installation celebrating Irish writers, playwrights, musicians, and rebels on reclaimed brick walls.',
    quote:
      '“Step under the 1821 guild arch and Dublin’s wide Georgian quays suddenly narrow into medieval lanes.”',
    fuzzy_date: {
      start: '1821',
      end: '2011',
      precision: 'era',
      display: '1821 – Present',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Erected in 1821 by the Guild of Merchants, this vaulted archway opens onto the vibrant outdoor portraits of The Icon Walk.',
    script_outline:
      'Walk through the 1821 Merchants’ Arch and spot the colourful cultural portraits along the lane.',
    script_text:
      'Built in 1821 as the grand riverfront entrance to the Guild of Merchants’ Hall, this vaulted brick archway frames the threshold.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Stop 3: Temple Bar Square ---
  {
    id: 'event_tb_square',
    title: 'How Squatting Artists Saved Temple Bar from the Bulldozer',
    place_id: 'place_tb_square',
    hero_image:
      'https://images.unsplash.com/photo-1590089415225-401ed6f9db8e?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Follow Crown Alley west into Temple Bar Square—named for Sir William Temple’s 1609 riverside walkway ("bar").',
    story_body:
      'In 1609, Sir William Temple—Provost of Trinity College Dublin—built a house and landscaped riverside walk ("bar") along this reclaimed sandbank. For two centuries it hummed with printers, tailors, and port warehouses, including the 1742 music hall on nearby Fishamble Street where Handel’s Messiah premiered.\n\nBy the 1970s, state transport company CIÉ bought up the decaying streets to demolish the entire district for a giant central bus depot. While demolition stalled, cheap short-term rents drew painters, record shops, galleries, and theatre troupes—who campaigned until the Irish government scrapped the bus station in 1991 and designated Temple Bar as Dublin’s official Cultural Quarter.',
    quote:
      '“Had the bulldozers arrived on schedule in 1981, these cobbled lanes would be a concrete bus terminal today.”',
    fuzzy_date: {
      start: '1609',
      end: '1991',
      precision: 'era',
      display: '1609 – 1991 (Saved from Demolition)',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Slated to be demolished for a central bus depot in the 1980s, Temple Bar was rescued by the artists and musicians who moved into its empty warehouses.',
    script_outline:
      'Stand in Temple Bar Square where Sir William Temple’s 1609 riverside bar became Dublin’s Cultural Quarter.',
    script_text:
      'In 1609, Sir William Temple built a house and landscaped riverside walk along this reclaimed sandbank.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Stop 4: Meeting House Square ---
  {
    id: 'event_tb_meeting_house_square',
    title: 'Quakers, Cinema & Giant Umbrellas in Meeting House Square',
    place_id: 'place_tb_meeting_house_square',
    hero_image:
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Head west along Curved Street into Meeting House Square, passing Rory Gallagher’s bronze Stratocaster on the corner.',
    story_body:
      'Named after the 1692 Quaker Meeting House that once stood on Sycamore Street, this intimate limestone courtyard was carved out of derelict warehouse yards during Temple Bar’s 1990s regeneration.\n\nSurrounded by the Irish Film Institute, the Gallery of Photography, and the Ark children’s cultural centre, the square features four soaring steel-and-fabric umbrellas that unfold like giant architectural flowers for outdoor film screenings and Saturday food markets.',
    quote:
      '“From 17th-century Quaker silence to open-air cinema beneath folding steel canopies.”',
    fuzzy_date: {
      start: '1692',
      end: '2011',
      precision: 'era',
      display: '1692 – Present',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Carved from derelict yards beside the 1692 Quaker Meeting House, this square hosts open-air cinema beneath four giant retractable umbrellas.',
    script_outline:
      'Step into Meeting House Square, surrounded by the Irish Film Institute and the Gallery of Photography.',
    script_text:
      'Named after the 1692 Quaker Meeting House that once stood on Sycamore Street, this intimate limestone courtyard was carved out in the 1990s.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Stop 5: Sunlight Chambers [HIDDEN GEM] ---
  {
    id: 'event_tb_sunlight_chambers',
    title: 'Sunlight Chambers: The Edwardian Soap-Opera Frieze',
    place_id: 'place_tb_sunlight_chambers',
    hero_image:
      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Walk west to the corner of Parliament Street and Essex Quay—then tilt your head up to spot the brightly coloured terracotta frieze.',
    story_body:
      'Built in 1901 as the Irish headquarters for soap magnate William Lever (Lord Leverhulme, founder of Sunlight Soap and Unilever), Sunlight Chambers is one of Dublin’s most delightful architectural surprises.\n\nWrapping around the red-brick facade is a vivid polychrome terracotta frieze designed by sculptor Conrad Dressler. Its panels tell a playful visual story of human hygiene—from dusty street sweepers and washday tubs to sparkling Sunlight Soap—at the exact western edge of the old Viking town.',
    quote:
      '“Most passersby rush straight past—look up one storey to see Conrad Dressler’s 1901 comic-strip in glazed terracotta.”',
    fuzzy_date: {
      start: '1901',
      end: '1902',
      precision: 'era',
      display: '1901 (Edwardian Polychrome Frieze)',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: true,
    content_status: 'published',
    hook_line:
      'Look up at the 1901 Sunlight Chambers facade to see a vivid glazed-terracotta frieze illustrating the history of soap and cleanliness.',
    script_outline:
      'Tilt your head up at the corner of Parliament Street and Essex Quay to spot the 1901 Sunlight Soap frieze.',
    script_text:
      'Built in 1901 as the Irish headquarters for soap magnate William Lever, Sunlight Chambers features a vivid polychrome terracotta frieze.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Stop 6: Dublin Castle & The Dubh Linn Gardens [HIDDEN GEM] ---
  {
    id: 'event_tb_dublin_castle',
    title: 'An Dubh Linn: Where Viking Longships Named Dublin',
    place_id: 'place_tb_dublin_castle',
    hero_image:
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Stroll south up Parliament Street, cross Dame Street past City Hall, and enter the circular Dubh Linn Gardens behind Dublin Castle.',
    story_body:
      'Beneath your feet on this circular lawn once lay the tidal pool where the River Poddle met the Liffey—known in Old Irish as An Dubh Linn ("The Black Pool"). In 841 AD, Norse Vikings established a fortified longphort beside this sheltered anchorage, giving the modern city its English name: Dublin.\n\nTowering beside the garden stands the 13th-century Record Tower—the sole surviving medieval tower of the Anglo-Norman castle built on King John’s orders in 1204, which served as the seat of British rule in Ireland until its handover to Michael Collins in January 1922.',
    quote:
      '“Stand on the circular grass behind the Record Tower: you are standing directly over the Black Pool that gave Dublin its name.”',
    fuzzy_date: {
      start: '0841',
      end: '1922',
      precision: 'era',
      display: '841 AD – 1922 (Origins of Dublin)',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: true,
    content_status: 'published',
    hook_line:
      'Behind Dublin Castle’s 13th-century Record Tower lies the circular lawn covering An Dubh Linn—the Viking "Black Pool" that named Dublin.',
    script_outline:
      'Enter Dublin Castle’s Dubh Linn Gardens to stand over the 9th-century Viking anchorage that gave Dublin its name.',
    script_text:
      'Beneath your feet on this circular lawn once lay the tidal pool known in Old Irish as An Dubh Linn—The Black Pool.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },
];

export const TEMPLE_BAR_TRAILS: Trail[] = [
  {
    id: 'trail_temple_bar_bohemia',
    title: 'From Viking Lanes to Bohemia: Temple Bar',
    category_id: 'cat_history',
    featured_person_id: 'person_sir_william_temple',
    theme: "Ha'penny Bridge, Saved Laneways, Terracotta Friezes & Viking Origins",
    hero_image_url:
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80',
    estimated_duration_min: 55,
    distance_km: 1.4,
    content_status: 'published',
    wayfinder_theme: 'folklore_wisp',
    narrator_profiles: [
      {
        id: 'narrator_temple_bar_default',
        name: 'The Liffey Chronicler',
        role: 'Urban & Cultural Historian',
      },
    ],
    stops: [
      {
        event_id: 'event_tb_hapenny_bridge',
        sequence_order: 1,
        estimated_stop_duration_min: 8,
      },
      {
        event_id: 'event_tb_merchants_arch',
        sequence_order: 2,
        estimated_stop_duration_min: 8,
      },
      {
        event_id: 'event_tb_square',
        sequence_order: 3,
        estimated_stop_duration_min: 10,
      },
      {
        event_id: 'event_tb_meeting_house_square',
        sequence_order: 4,
        estimated_stop_duration_min: 10,
      },
      {
        event_id: 'event_tb_sunlight_chambers',
        sequence_order: 5,
        estimated_stop_duration_min: 8,
      },
      {
        event_id: 'event_tb_dublin_castle',
        sequence_order: 6,
        estimated_stop_duration_min: 12,
      },
    ],
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
  },
];

export const TEMPLE_BAR_EDGES: GraphEdge[] = [
  {
    id: 'edge_temple_founded_bar',
    from_node_id: 'person_sir_william_temple',
    from_node_type: 'person',
    to_node_id: 'work_temple_bar_quarter',
    to_node_type: 'work',
    relation: 'CREATED',
    connection_weight: 100,
    hook_line:
      'Sir William Temple reclaimed the Liffey sandbar in 1609, setting the stage for Dublin’s Cultural Quarter.',
    rights: { status: 'public_domain', is_publishable: true },
  },
];