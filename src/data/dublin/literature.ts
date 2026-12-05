import { Event, GraphEdge, Person, Place, Trail, Work } from '../../core/graph/types';

export const LITERATURE_PLACES: Place[] = [
  // --- James Joyce: Ulysses (7-Stop Bloomsday Odyssey) ---
  {
    id: 'place_eccles_street',
    name: '7 Eccles Street (Site of Bloom’s House)',
    city: 'Dublin',
    address: '7 Eccles Street, Phibsborough, Dublin 7',
    extant_status: 'plaque_only',
    historical_aliases: [
      { alias: 'Residence of Leopold & Molly Bloom', start_year: 1904 },
    ],
    access_hours: '24/7 (Exterior Plaque / Mater Hospital Grounds)',
    lighting_sensitivity: 'georgian_daylight',
    spatial_anchors: {
      gps: {
        lat: 53.3578,
        lng: -6.2636,
        alt: 16.5,
        geofence_radius_m: 30,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_swenys_pharmacy',
    name: "Sweny's Pharmacy",
    city: 'Dublin',
    address: '1 Lincoln Place, Dublin 2, D02 VH29',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'F.W. Sweny & Co. Chemists', start_year: 1853 },
      { alias: "Sweny's Joycean Cultural Centre", start_year: 2009 },
    ],
    access_hours: 'Mon-Sat 10:30 - 17:30',
    lighting_sensitivity: 'vintage_filament',
    spatial_anchors: {
      gps: {
        lat: 53.3425,
        lng: -6.2514,
        alt: 9.8,
        geofence_radius_m: 25,
      },
      vps: {
        arcore_vps_id: 'vps_swenys_lincoln_pl',
        reactvision_vps_id: 'rv_swenys_01',
      },
      fallback_image_target: 'targets/swenys_counter.jpg',
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_davy_byrnes',
    name: 'Davy Byrnes Pub',
    city: 'Dublin',
    address: '21 Duke Street, Dublin 2, D02 R973',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Davy Byrnes Moral Pub', start_year: 1897 },
      { alias: 'The Moral Pub of Ulysses', start_year: 1922 },
    ],
    access_hours: 'Mon-Sun 10:30 - 23:30',
    lighting_sensitivity: 'low_interior',
    spatial_anchors: {
      gps: {
        lat: 53.3422,
        lng: -6.2586,
        alt: 11.2,
        geofence_radius_m: 25,
      },
      vps: {
        arcore_vps_id: 'vps_davy_byrnes_duke_st',
        reactvision_vps_id: 'rv_davy_byrnes_01',
      },
      fallback_image_target: 'targets/davy_byrnes_facade.jpg',
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_national_library',
    name: 'National Library of Ireland',
    city: 'Dublin',
    address: 'Kildare Street, Dublin 2, D02 P638',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'National Library Rotunda & Reading Room', start_year: 1890 },
    ],
    access_hours: 'Mon-Wed 09:30 - 19:45, Thu-Sat 09:30 - 16:45',
    lighting_sensitivity: 'palladian_colonnade',
    spatial_anchors: {
      gps: {
        lat: 53.3410,
        lng: -6.2546,
        alt: 10.6,
        geofence_radius_m: 25,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_ormond_hotel',
    name: 'The Ormond Hotel',
    city: 'Dublin',
    address: '7-11 Upper Ormond Quay, Dublin 7',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Ormond Quay Dining Room & Bar', start_year: 1890 },
    ],
    access_hours: '24/7 (Exterior Liffey Quayside View)',
    lighting_sensitivity: 'riverside_daylight',
    spatial_anchors: {
      gps: {
        lat: 53.3456,
        lng: -6.2683,
        alt: 8.4,
        geofence_radius_m: 30,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1590089415225-401ed6f9db8e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_barney_kiernans',
    name: "Site of Barney Kiernan's Pub",
    city: 'Dublin',
    address: '8-10 Little Britain Street, Dublin 7',
    extant_status: 'plaque_only',
    historical_aliases: [
      { alias: "Bernard Kiernan's Spirit Grocer", start_year: 1885 },
    ],
    access_hours: '24/7 (Public Street)',
    lighting_sensitivity: 'exterior_cobblestone',
    spatial_anchors: {
      gps: {
        lat: 53.3489,
        lng: -6.2719,
        alt: 11.8,
        geofence_radius_m: 25,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_sandymount_strand',
    name: 'Sandymount Strand & Star of the Sea',
    city: 'Dublin',
    address: 'Strand Road, Sandymount, Dublin 4',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Dublin Bay Tidal Flats', start_year: 1800 },
    ],
    access_hours: '24/7 (Coastal Promenade)',
    lighting_sensitivity: 'twilight_coastal',
    spatial_anchors: {
      gps: {
        lat: 53.3309,
        lng: -6.2085,
        alt: 2.1,
        geofence_radius_m: 40,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
  },

  // --- Oscar Wilde ---
  {
    id: 'place_merrion_square',
    name: '1 Merrion Square North (Wilde House)',
    city: 'Dublin',
    address: '1 Merrion Square North, Dublin 2, D02 K302',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Sir William & Speranza Wilde Salon', start_year: 1855 },
    ],
    access_hours: 'Mon-Fri 10:00 - 17:00',
    lighting_sensitivity: 'georgian_daylight',
    spatial_anchors: {
      gps: {
        lat: 53.3408,
        lng: -6.2504,
        alt: 10.1,
        geofence_radius_m: 25,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_trinity_college',
    name: 'Trinity College Dublin (Botany Bay)',
    city: 'Dublin',
    address: 'College Green, Dublin 2',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Trinity Classical Quad', start_year: 1592 },
    ],
    access_hours: 'Mon-Sun 08:00 - 21:00',
    lighting_sensitivity: 'cobblestone_courtyard',
    spatial_anchors: {
      gps: {
        lat: 53.3438,
        lng: -6.2546,
        alt: 10.5,
        geofence_radius_m: 30,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80',
  },

  // --- Bram Stoker: Clontarf & Gothic Dublin ---
  {
    id: 'place_marino_crescent',
    name: '15 Marino Crescent (Bram Stoker Birthplace)',
    city: 'Dublin',
    address: '15 Marino Crescent, Clontarf, Dublin 3, D03 P594',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Stoker Family Georgian Terrace', start_year: 1847 },
    ],
    access_hours: '24/7 (Exterior Heritage Plaque & Crescent Park)',
    lighting_sensitivity: 'georgian_daylight',
    spatial_anchors: {
      gps: {
        lat: 53.3638,
        lng: -6.2289,
        alt: 6.2,
        geofence_radius_m: 25,
      },
      fallback_image_target: 'targets/marino_crescent_plaque.jpg',
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_st_john_clontarf',
    name: 'St. John the Baptist Church, Clontarf',
    city: 'Dublin',
    address: 'Seafield Road West, Clontarf, Dublin 3',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Clontarf Parish Church', start_year: 1842 },
    ],
    access_hours: 'Mon-Sun 09:30 - 17:00 (Churchyard Grounds)',
    lighting_sensitivity: 'coastal_stone',
    spatial_anchors: {
      gps: {
        lat: 53.3627,
        lng: -6.2016,
        alt: 7.5,
        geofence_radius_m: 30,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_casino_marino',
    name: 'The Casino at Marino',
    city: 'Dublin',
    address: 'Cherrymount Crescent, Off Malahide Road, Marino, Dublin 3',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Lord Charlemont’s Garden Temple', start_year: 1775 },
    ],
    access_hours: 'Thu-Sun 10:00 - 17:00 (Parkland Open Daily)',
    lighting_sensitivity: 'neoclassical_stone',
    spatial_anchors: {
      gps: {
        lat: 53.3712,
        lng: -6.2259,
        alt: 18.0,
        geofence_radius_m: 30,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1590089415225-401ed6f9db8e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_clontarf_castle',
    name: 'Clontarf Castle',
    city: 'Dublin',
    address: 'Castle Avenue, Clontarf East, Dublin 3, D03 W5NO',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Knights Templar & Norman Keep', start_year: 1172 },
    ],
    access_hours: 'Mon-Sun 08:00 - 23:00',
    lighting_sensitivity: 'gothic_courtyard',
    spatial_anchors: {
      gps: {
        lat: 53.3649,
        lng: -6.2069,
        alt: 11.4,
        geofence_radius_m: 30,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_dublin_castle',
    name: 'Dublin Castle (Civil Service Wing)',
    city: 'Dublin',
    address: 'Dame Street, Dublin 2',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Petty Sessions Clerk Office', start_year: 1866 },
    ],
    access_hours: 'Mon-Sun 09:45 - 17:45',
    lighting_sensitivity: 'gothic_courtyard',
    spatial_anchors: {
      gps: {
        lat: 53.3429,
        lng: -6.2674,
        alt: 13.0,
        geofence_radius_m: 30,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1590089415225-401ed6f9db8e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_st_michans',
    name: "St. Michan's Church & Crypts",
    city: 'Dublin',
    address: 'Church Street, Arran Quay, Dublin 7',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Viking Parish of St. Michan', start_year: 1095 },
    ],
    access_hours: 'Mon-Sat 10:00 - 16:45',
    lighting_sensitivity: 'subterranean_vault',
    spatial_anchors: {
      gps: {
        lat: 53.3474,
        lng: -6.2753,
        alt: 12.4,
        geofence_radius_m: 25,
      },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
  },
];

export const LITERATURE_PEOPLE: Person[] = [
  {
    id: 'person_joyce',
    name: 'James Joyce',
    category_id: 'cat_literature',
    disciplines: ['Novelist', 'Poet', 'Literary Modernist'],
    portrait_image_url:
      'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80',
    bio_summary:
      'James Augustine Aloysius Joyce (1882–1941) meticulously chronicled Dublin in Ulysses, famously remarking that if the city were destroyed, it could be rebuilt from his words.',
    trailer_video_url: null,
    external_ids: {
      wikidata: 'Q6882',
    },
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain Worldwide',
      attribution_text:
        'Works of James Joyce published prior to 1929 are in the public domain.',
      is_publishable: true,
    },
  },
  {
    id: 'person_wilde',
    name: 'Oscar Wilde',
    category_id: 'cat_literature',
    disciplines: ['Playwright', 'Poet', 'Aesthete'],
    portrait_image_url:
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    bio_summary:
      'Born at 1 Merrion Square, Oscar Wilde (1854–1900) sharpened his dazzling wit in Dublin’s Georgian salons and Trinity College before conquering London with The Importance of Being Earnest.',
    trailer_video_url: null,
    external_ids: {
      wikidata: 'Q30875',
    },
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain Worldwide',
      is_publishable: true,
    },
  },
  {
    id: 'person_stoker',
    name: 'Bram Stoker',
    category_id: 'cat_literature',
    disciplines: ['Gothic Novelist', 'Theatre Manager'],
    portrait_image_url:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80',
    bio_summary:
      'Born at 15 Marino Crescent in Clontarf, Abraham "Bram" Stoker (1847–1912) overcame childhood paralysis to become a Trinity champion athlete, Dublin Castle civil servant, and creator of Dracula.',
    trailer_video_url: null,
    external_ids: {
      wikidata: 'Q36184',
    },
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain Worldwide',
      is_publishable: true,
    },
  },
];

export const LITERATURE_WORKS: Work[] = [
  {
    id: 'work_ulysses',
    title: 'Ulysses',
    release_year: 1922,
    medium: 'Modernist Novel',
    media_links: ['https://www.gutenberg.org/ebooks/4300'],
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      attribution_text: 'James Joyce — Ulysses (1922). Public Domain worldwide.',
      is_publishable: true,
    },
  },
  {
    id: 'work_dorian_gray',
    title: 'The Picture of Dorian Gray',
    release_year: 1890,
    medium: 'Philosophical Novel',
    media_links: ['https://www.gutenberg.org/ebooks/174'],
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
  },
  {
    id: 'work_dracula',
    title: 'Dracula',
    release_year: 1897,
    medium: 'Gothic Horror Novel',
    media_links: ['https://www.gutenberg.org/ebooks/345'],
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
  },
];

export const LITERATURE_EVENTS: Event[] = [
  // --- Ulysses Stop 1: 7 Eccles Street (8:00 AM — Calypso) ---
  {
    id: 'event_joyce_eccles_street',
    title: 'Calypso: The Latchkey & The Kidney (8:00 AM)',
    place_id: 'place_eccles_street',
    hero_image:
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Begin at the threshold of 7 Eccles Street where Leopold Bloom steps into the morning sun without his latchkey—and with a craving for grilled mutton kidneys.',
    story_body:
      'At eight o’clock on the morning of June 16, 1904, Leopold Bloom quietly drew the hall door of 7 Eccles Street shut behind him, leaving his latchkey in his other trousers pocket. While his wife Molly dozed upstairs, Bloom set off down Dorset Street toward Dlugacz’s pork butcher shop.\n\nAlthough the original Georgian house was demolished in the 1960s, its famous front door was rescued and preserved at the James Joyce Centre on North Great George’s Street, while a brass plaque marks the threshold where modern literature’s greatest single-day odyssey began.',
    quote:
      '“Mr Leopold Bloom ate with relish the inner organs of beasts and fowls.” — James Joyce, Ulysses (Episode 4: Calypso)',
    fuzzy_date: {
      start: '1904-06-16',
      end: '1904-06-16',
      precision: 'day',
      display: 'June 16, 1904 — 8:00 AM',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Leopold Bloom steps out of 7 Eccles Street at 8:00 AM without his latchkey, beginning his day-long Dublin odyssey.',
    script_outline:
      'Episode 4 (Calypso): Bloom leaves 7 Eccles Street to buy a pork kidney for breakfast.',
    script_text:
      'At eight o’clock on the morning of June 16, 1904, Leopold Bloom quietly drew the hall door of 7 Eccles Street shut behind him.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    },
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
    content_blocks: [],
    ar_assets: {
      tier_2d_overlay: 'overlays/eccles_street_1904.png',
      tier_3d_glb: null,
      rights_metadata: { status: 'public_domain', is_publishable: true },
    },
  },

  // --- Ulysses Stop 2: Sweny's Pharmacy (10:00 AM — Lotus-Eaters) [HIDDEN GEM] ---
  {
    id: 'event_joyce_swenys',
    title: 'Lotus-Eaters: The Lemon Soap (10:00 AM)',
    place_id: 'place_swenys_pharmacy',
    hero_image:
      'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Follow the faint scent of sweet citrus to Lincoln Place, where a fourpenny bar of lemon soap became world literature’s greatest pocket talisman.',
    story_body:
      'Tucked into Lincoln Place opposite Trinity College, Sweny’s Pharmacy appears frozen in 1853. Leopold Bloom stepped into this Victorian apothecary in Chapter 5 of Ulysses, waiting for the chemist to prepare a skin lotion for his wife Molly. While lingering beside mahogany dispensing drawers and antique poison phials, Bloom impulsively purchased a fourpenny bar of lemon soap.\n\nThat fragrant yellow block traveled in Bloom’s waistcoat pocket all through June 16, 1904. It accompanied him through Glasnevin Cemetery, the newspaper printing offices, and the twilight shores of Sandymount Strand—a tactile anchor grounding his wandering thoughts across the city.\n\nToday, Sweny’s is sustained entirely by devoted volunteers who preserve its handwritten Victorian prescriptions, glass pestles, and gaslight fixtures. Visitors from around the globe gather around the apothecary counter daily for readings of Joyce in multiple languages, while original recipe lemon soap continues to be wrapped in wax paper.',
    quote:
      '“He strolled out of the chemist\'s, carrying the sweet citrus soap in his palm: cool, smooth, fragrant, reminding him of sunny orchards.” — James Joyce, Ulysses',
    fuzzy_date: {
      start: '1904-06-16',
      end: '1904-06-16',
      precision: 'day',
      display: 'June 16, 1904 — 10:00 AM',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: true,
    content_status: 'published',
    hook_line:
      'Follow the faint scent of sweet citrus to Lincoln Place, where a fourpenny bar of lemon soap became world literature’s greatest pocket talisman.',
    script_outline:
      'Bloom visits Sweny’s to collect lotion for Molly. Waiting for the chemist, he impulsively buys a bar of lemon soap that stays in his waistcoat pocket all day.',
    script_text:
      'Tucked into Lincoln Place opposite Trinity College, Sweny’s Pharmacy appears frozen in 1853. Leopold Bloom stepped into this Victorian apothecary in Chapter 5 of Ulysses, waiting for the chemist to prepare a skin lotion for his wife Molly.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
      local_storyteller: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    },
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
    content_blocks: [
      {
        id: 'block_swenys_gem_card',
        type: 'story_card',
        headline: 'Hidden Gem: The Fourpenny Talisman',
        body_text:
          'Tucked into Lincoln Place opposite Trinity College, Sweny’s Pharmacy appears frozen in 1853.',
        image_url:
          'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=1200&q=80',
        rights: { status: 'public_domain', is_publishable: true },
      },
      {
        id: 'block_swenys_soap_artifact',
        type: '3d_artifact',
        glb_url: null,
        scale: 1.0,
        description: 'Victorian Lemon Soap Bar in Original Printed Wax Paper Wrapper',
        fallback_image_url:
          'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=600&q=80',
        rights: { status: 'public_domain', is_publishable: true },
      },
    ],
    ar_assets: {
      tier_2d_overlay: 'overlays/swenys_interior_1904.png',
      tier_3d_glb: null,
      rights_metadata: { status: 'public_domain', is_publishable: true },
    },
  },

  // --- Ulysses Stop 3: Davy Byrnes Pub (1:30 PM — Lestrygonians) ---
  {
    id: 'event_joyce_davy_byrnes',
    title: 'Lestrygonians: Gorgonzola & Burgundy (1:30 PM)',
    place_id: 'place_davy_byrnes',
    hero_image:
      'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Step into the hushed mahogany sanctum on Duke Street where Leopold Bloom savored gorgonzola cheese and burgundy on Bloomsday, 1904.',
    story_body:
      'On the warm summer afternoon of June 16, 1904, Leopold Bloom slipped quietly into Davy Byrnes on Duke Street, seeking shelter from the midday Dublin bustle. James Joyce immortalized the establishment as a "moral pub"—a rare tavern whose keeper stood aloof from drunken squabbles and served honest measures without pretense.\n\nBloom perched at the polished cedar bar, ordering a glass of burgundy and a sandwich of pungent Italian gorgonzola spread with yellow mustard. As the dark wine warmed his palate, Bloom observed the reflection of sunlight through frosted glass panels, noting how the quiet tavern seemed to hold time suspended amidst the clamor of the capital.\n\nOver a century later, Davy Byrnes retains its Edwardian charm, subtle 1940s art-deco wood carvings, and the literary reverie of that singular Thursday. Pilgrims still gather here every Bloomsday to retrace Bloom’s steps and taste the very same communion of cheese and wine.',
    quote:
      '“Mr Bloom ate his stripes of sandwich, relish of disgust pungent to his tongue... Mild fire of wine rekindled his veins.” — James Joyce, Ulysses',
    fuzzy_date: {
      start: '1904-06-16',
      end: '1904-06-16',
      precision: 'day',
      display: 'June 16, 1904 — 1:30 PM',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Step into the hushed mahogany sanctum on Duke Street where Leopold Bloom savored gorgonzola cheese and burgundy on Bloomsday, 1904.',
    script_outline:
      'Leopold Bloom pauses his Dublin ramble in Chapter 8 (Lestrygonians) of Ulysses, ordering a gorgonzola sandwich with mustard and a glass of burgundy at the bar.',
    script_text:
      'On the warm summer afternoon of June 16, 1904, Leopold Bloom slipped quietly into Davy Byrnes on Duke Street, seeking shelter from the midday Dublin bustle.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      historian: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    },
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      attribution_text: 'Ulysses (1922) text is in the public domain.',
      is_publishable: true,
    },
    content_blocks: [
      {
        id: 'block_joyce_davy_story',
        type: 'story_card',
        headline: 'The Moral Pub of Ulysses',
        body_text:
          'On the warm summer afternoon of June 16, 1904, Leopold Bloom slipped quietly into Davy Byrnes on Duke Street, seeking shelter from the midday Dublin bustle.',
        image_url:
          'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
        rights: { status: 'public_domain', is_publishable: true },
      },
      {
        id: 'block_joyce_davy_audio',
        type: 'audio_narration',
        audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        duration_sec: 140,
        transcript:
          'Stand right at the mahogany counter. Notice the subtle art-deco touches installed in 1942, yet beneath them runs the same floor where Leopold Bloom stood on that summer Thursday in 1904.',
        narrator_name: 'Resident Joycean Curators',
        rights: { status: 'public_domain', is_publishable: true },
      },
    ],
    ar_assets: {
      tier_2d_overlay: 'overlays/davy_byrnes_1904.png',
      tier_3d_glb: null,
      rights_metadata: { status: 'public_domain', is_publishable: true },
    },
  },

  // --- Ulysses Stop 4: National Library of Ireland (2:00 PM — Scylla & Charybdis) [HIDDEN GEM] ---
  {
    id: 'event_joyce_national_library',
    title: 'Scylla & Charybdis: Shadows in the Rotunda (2:00 PM)',
    place_id: 'place_national_library',
    hero_image:
      'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Step beneath the Palladian rotunda on Kildare Street where Stephen Dedalus expounds his Hamlet theory while Bloom slips quietly past.',
    story_body:
      'Just minutes after leaving Davy Byrnes, Bloom entered the National Library of Ireland on Kildare Street to consult back issues of the Kilkenny People for a client’s advertisement.\n\nAt that very moment, in the director’s office nearby, young Stephen Dedalus was dazzling Dublin’s literary intelligentsia with his biographical theory of Shakespeare’s Hamlet. Passing like two ships in the afternoon light, Bloom bowed politely as he crossed Stephen’s path at the colonnade.',
    quote:
      '“A dark back went stepfast along the corridor, dodging the doorway.” — James Joyce, Ulysses (Episode 9: Scylla and Charybdis)',
    fuzzy_date: {
      start: '1904-06-16',
      end: '1904-06-16',
      precision: 'day',
      display: 'June 16, 1904 — 2:00 PM',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: true,
    content_status: 'published',
    hook_line:
      'While Stephen Dedalus debates Shakespeare upstairs, Bloom glides past the reading room columns to check old Kilkenny newspapers.',
    script_outline:
      'Episode 9 (Scylla and Charybdis): Bloom and Stephen Dedalus cross paths at the National Library.',
    script_text:
      'Just minutes after leaving Davy Byrnes, Bloom entered the National Library of Ireland on Kildare Street.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    },
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
    content_blocks: [],
  },

  // --- Ulysses Stop 5: The Ormond Hotel (4:00 PM — Sirens) ---
  {
    id: 'event_joyce_ormond_hotel',
    title: 'Sirens: Bronze by Gold at the Ormond (4:00 PM)',
    place_id: 'place_ormond_hotel',
    hero_image:
      'https://images.unsplash.com/photo-1590089415225-401ed6f9db8e?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Stand along Upper Ormond Quay beside the Liffey, where Joyce turned clinking coins, barmaids’ laughter, and operatic tenor notes into verbal music.',
    story_body:
      'At four o’clock, Bloom entered the Ormond Hotel dining room on Upper Ormond Quay with Richie Goulding, ordering liver and bacon while keeping an eye on Blazes Boylan at the bar.\n\nWritten like a musical fugue, Episode 11 ("Sirens") weaves the bronze-and-gold hair of barmaids Lydia Douce and Mina Kennedy with Simon Dedalus’s soaring rendition of "M’appari" from Flotow’s opera Martha.',
    quote:
      '“Bronze by gold heard the hoofirons, steelyringing.” — James Joyce, Ulysses (Episode 11: Sirens)',
    fuzzy_date: {
      start: '1904-06-16',
      end: '1904-06-16',
      precision: 'day',
      display: 'June 16, 1904 — 4:00 PM',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Over liver and bacon, Bloom listens through the open doors as Simon Dedalus sings an operatic aria beside the Liffey.',
    script_outline:
      'Episode 11 (Sirens): Joyce composes the chapter as a musical fugue inside the Ormond Hotel.',
    script_text:
      'At four o’clock, Bloom entered the Ormond Hotel dining room on Upper Ormond Quay with Richie Goulding.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    },
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
    content_blocks: [],
  },

  // --- Ulysses Stop 6: Barney Kiernan's Pub (5:00 PM — Cyclops) ---
  {
    id: 'event_joyce_barney_kiernans',
    title: "Cyclops: Stand-Off at Barney Kiernan's (5:00 PM)",
    place_id: 'place_barney_kiernans',
    hero_image:
      'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Pause on Little Britain Street near the Four Courts, where Bloom stood up to the one-eyed nationalism of "the Citizen" with a plea for universal love.',
    story_body:
      'Waiting at Barney Kiernan’s tavern to help the widowed Mrs. Dignam with her late husband’s insurance policy, Bloom found himself drawn into a heated argument with the belligerent Citizen and his growling mongrel Garryowen.\n\nWhen challenged to define a nation and mocked for his Jewish heritage, Bloom delivered his immortal credo—"Love... I mean the opposite of hatred"—before narrowly dodging a flung biscuit tin aboard Martin Cunningham’s jaunting car.',
    quote:
      '“Force, hatred, history, all that. That’s not life for men and women, insult and hatred.” — James Joyce, Ulysses (Episode 12: Cyclops)',
    fuzzy_date: {
      start: '1904-06-16',
      end: '1904-06-16',
      precision: 'day',
      display: 'June 16, 1904 — 5:00 PM',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Cornered in Barney Kiernan’s snug, Bloom defends love over hatred before escaping in a horse-drawn jaunting car.',
    script_outline:
      'Episode 12 (Cyclops): Bloom confronts the Citizen on Little Britain Street.',
    script_text:
      'Waiting at Barney Kiernan’s tavern to help the widowed Mrs. Dignam with her late husband’s insurance policy, Bloom found himself drawn into a heated argument.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    },
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
    content_blocks: [],
  },

  // --- Ulysses Stop 7: Sandymount Strand (8:00 PM — Nausicaa) [HIDDEN GEM] ---
  {
    id: 'event_joyce_sandymount',
    title: 'Nausicaa: Twilight & Fireworks on the Strand (8:00 PM)',
    place_id: 'place_sandymount_strand',
    hero_image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Look out across the wide tidal flats of Sandymount Strand at dusk, where Roman candles lit the Dublin Bay sky above Gerty MacDowell and Leopold Bloom.',
    story_body:
      'As summer twilight settled over Dublin Bay at eight o’clock, Bloom rested on the rocks near Star of the Sea church while choir voices drifted out onto the strand. Across the sand sat young Gerty MacDowell gazing toward the horizon.\n\nIn a burst of Mirus Bazaar fireworks over the water, Bloom realized his pocket watch had stopped at half past four—and traced a message in the wet sand with a stick before the incoming tide erased it.',
    quote:
      '“And then a rocket sprang and bang shot blind blank and O! then the Roman candle burst.” — James Joyce, Ulysses (Episode 13: Nausicaa)',
    fuzzy_date: {
      start: '1904-06-16',
      end: '1904-06-16',
      precision: 'day',
      display: 'June 16, 1904 — 8:00 PM',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: true,
    content_status: 'published',
    hook_line:
      'As Roman candles burst over Dublin Bay, Bloom rests on the rocks near Star of the Sea church.',
    script_outline:
      'Episode 13 (Nausicaa): Twilight fireworks burst over Sandymount Strand.',
    script_text:
      'As summer twilight settled over Dublin Bay at eight o’clock, Bloom rested on the rocks near Star of the Sea church.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    },
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
    content_blocks: [],
  },

  // --- Oscar Wilde Stop 1: Merrion Square ---
  {
    id: 'event_wilde_merrion',
    title: 'The Salon at 1 Merrion Square',
    place_id: 'place_merrion_square',
    hero_image:
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Stand before the crimson Georgian brick of Merrion Square where young Oscar Wilde absorbed the theatrical brilliance of his parents’ literary salon.',
    story_body:
      'From 1855 until 1876, 1 Merrion Square North was the beating intellectual heart of Dublin. Here, Sir William Wilde—Ireland’s foremost eye and ear surgeon—and Lady Jane "Speranza" Wilde—poet and nationalist—hosted legendary Saturday salons filled with musicians, painters, and scholars.\n\nGrowing up amidst candlelit debates and velvet drapes, young Oscar learned early that conversation was the highest art form. Across the street in Merrion Square Park, his colorful reclining statue gazes forever back toward his childhood bedroom window.',
    quote:
      '“We are all in the gutter, but some of us are looking at the stars.” — Oscar Wilde',
    fuzzy_date: {
      start: '1855',
      end: '1874',
      precision: 'era',
      display: '1855 – 1874 (Wilde Family Residence)',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Stand before the crimson Georgian brick of Merrion Square where young Oscar Wilde absorbed the brilliance of his parents’ salon.',
    script_outline:
      'Lady Jane Wilde hosted Dublin’s liveliest bohemian salon at 1 Merrion Square North, shaping young Oscar’s theatrical wit.',
    script_text:
      'From 1855 until 1876, 1 Merrion Square North was the beating intellectual heart of Dublin.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Oscar Wilde Stop 2: Trinity College ---
  {
    id: 'event_wilde_trinity',
    title: 'Aesthete of Botany Bay Quad',
    place_id: 'place_trinity_college',
    hero_image:
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Step across the granite cobbles of Trinity College where Oscar Wilde decorated his rooms with peacock feathers and won the Berkeley Gold Medal.',
    story_body:
      'Entering Trinity College Dublin in 1871 at age seventeen, Oscar Wilde lived in rooms overlooking the historic Botany Bay square. Rejecting the muddy rugby pitches favored by his peers, Wilde filled his chambers with blue-and-white porcelain, lilies, and peacock feathers, famously declaring he found it harder and harder every day to live up to his blue china.\n\nUnder the mentorship of classical scholar J.P. Mahaffy, Wilde mastered Ancient Greek and won the prestigious Berkeley Gold Medal before departing for Oxford.',
    quote:
      '“To live is the rarest thing in the world. Most people exist, that is all.” — Oscar Wilde',
    fuzzy_date: {
      start: '1871',
      end: '1874',
      precision: 'year',
      display: '1871 – 1874',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Step across the granite cobbles of Trinity College where Oscar Wilde decorated his rooms with peacock feathers.',
    script_outline:
      'At Trinity College, Wilde embraced the Aesthetic Movement and won the Berkeley Gold Medal in Greek.',
    script_text:
      'Entering Trinity College Dublin in 1871 at age seventeen, Oscar Wilde lived in rooms overlooking the historic Botany Bay square.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Bram Stoker Stop 1: 15 Marino Crescent, Clontarf ---
  {
    id: 'event_stoker_birthplace',
    title: 'Tales from the Sickbed at 15 Marino Crescent',
    place_id: 'place_marino_crescent',
    hero_image:
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Stand before the sweeping Georgian curve of Marino Crescent in Clontarf, where a bedridden boy absorbed true tales of cholera, premature burial, and night terrors.',
    story_body:
      'Born at 15 Marino Crescent on November 8, 1847, Abraham "Bram" Stoker spent his first seven years unable to stand or walk due to a mysterious childhood illness. Confined to an upstairs bedroom overlooking the grassy crescent and the salt flats of Clontarf, young Bram relied entirely on his imagination—and the vivid storytelling of his mother, Charlotte Thornley Stoker.\n\nBy candlelight, Charlotte recounted her survival of the catastrophic 1832 cholera outbreak in Sligo, describing victims buried alive in mass graves and rising from the earth in terror. Those bedside stories etched themselves permanently into Bram’s psyche, re-emerging decades later in the blood-chilling chapters of Dracula.',
    quote:
      '“In my babyhood I used, I understand, to be often at the point of death. Certainly till I was about seven years old I never knew what it was to stand upright.” — Bram Stoker, Personal Reminiscences',
    fuzzy_date: {
      start: '1847-11-08',
      end: '1854',
      precision: 'era',
      display: '1847 – 1854 (Birthplace & Childhood)',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'At 15 Marino Crescent, a bedridden young Bram Stoker listened to his mother’s real-life Sligo cholera ghost stories.',
    script_outline:
      'Bram Stoker was born at 15 Marino Crescent in 1847 and spent seven years bedridden listening to his mother’s harrowing tales.',
    script_text:
      'Born at 15 Marino Crescent on November 8, 1847, Abraham "Bram" Stoker spent his first seven years unable to stand or walk due to a mysterious childhood illness.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Bram Stoker Stop 2: St. John the Baptist Church, Clontarf ---
  {
    id: 'event_stoker_st_john',
    title: 'Salt Winds & Bells at St. John the Baptist',
    place_id: 'place_st_john_clontarf',
    hero_image:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Walk along Seafield Road to the granite spire of St. John the Baptist Church, where infant Bram Stoker was christened beside the tides of Dublin Bay.',
    story_body:
      'Built in 1842 just five years before Bram Stoker’s birth, St. John the Baptist Church served as the spiritual anchor of the Stoker family in Clontarf. Here young Bram was baptized in December 1847, and here he later returned to worship once he had miraculously outgrown his childhood paralysis.\n\nOutside in the sea-misted churchyard, weathered limestone headstones and coastal winds blowing off Bull Island gave the young writer an early fascination with mortality, folklore, and the thin veil between the living and the dead.',
    quote:
      '“The sea was rising, and the wind was howling across the bay like a living thing.” — Bram Stoker',
    fuzzy_date: {
      start: '1847-12',
      end: '1864',
      precision: 'era',
      display: '1847 – 1864 (Clontarf Parish)',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Baptized at St. John the Baptist Church in 1847, Stoker grew up surrounded by Clontarf’s sea mists and weathered headstones.',
    script_outline:
      'St. John the Baptist Church on Seafield Road was the Stoker family parish in Clontarf.',
    script_text:
      'Built in 1842 just five years before Bram Stoker’s birth, St. John the Baptist Church served as the spiritual anchor of the Stoker family in Clontarf.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Bram Stoker Stop 3: The Casino at Marino [HIDDEN GEM] ---
  {
    id: 'event_stoker_casino_marino',
    title: 'Secret Tunnels of The Casino at Marino',
    place_id: 'place_casino_marino',
    hero_image:
      'https://images.unsplash.com/photo-1590089415225-401ed6f9db8e?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Discover Clontarf’s greatest architectural illusion—a temple that looks like a single room outside yet conceals sixteen chambers and subterranean tunnels beneath.',
    story_body:
      'A short walk inland from Marino Crescent stands the Casino at Marino, an 18th-century neoclassical jewel box designed for the Earl of Charlemont. Though it appears from the lawn to be a single-storey pavilion, clever optical tricks conceal three full floors, sixteen rooms, hollow stone urns acting as chimneys, and vaulted underground servant tunnels.\n\nFor a boy raised in nearby Marino Crescent, this labyrinth of hidden doors and subterranean corridors was pure architectural alchemy—foreshadowing the secret passages and locked chambers of Castle Dracula.',
    quote:
      '“The castle is on the very edge of a terrible precipice... and there are doors, doors everywhere, all locked and bolted.” — Bram Stoker, Dracula',
    fuzzy_date: {
      start: '1855',
      end: '1865',
      precision: 'era',
      display: '1850s – 1860s (Boyhood Explorations)',
    },
    veracity_tier: 'oral_history',
    is_hidden_gem: true,
    content_status: 'published',
    hook_line:
      'Hidden behind Marino Crescent, this deceptive temple conceals sixteen rooms and underground tunnels that sparked Stoker’s love of secret architecture.',
    script_outline:
      'The Casino at Marino hides 16 rooms and subterranean tunnels inside what looks like a single-room garden pavilion.',
    script_text:
      'A short walk inland from Marino Crescent stands the Casino at Marino, an 18th-century neoclassical jewel box.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Bram Stoker Stop 4: Clontarf Castle ---
  {
    id: 'event_stoker_clontarf_castle',
    title: 'Battlements & Bloodlines at Clontarf Castle',
    place_id: 'place_clontarf_castle',
    hero_image:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Stand before the crenellated tower of Clontarf Castle, where 12th-century Norman stone and legends of Brian Boru’s 1014 battle steeped young Stoker in ancient lore.',
    story_body:
      'Rising from the wooded avenues of Clontarf, Clontarf Castle traces its lineage to 1172, when Hugh de Lacy built a Norman fortress overlooking the historic ground of the 1014 Battle of Clontarf. Rebuilt in dramatic Gothic Revival style in 1837—just a decade before Stoker’s birth—its battlemented tower and stone courtyard were a daily fixture of Bram’s walks through the neighborhood.\n\nSurrounded by tales of Knights Templar, medieval sieges, and aristocratic bloodlines, young Stoker absorbed the Romantic castle imagery that he would later transplant onto the jagged cliffs of Transylvania.',
    quote:
      '“We Szekelys have a right to be proud, for in our veins flows the blood of many brave races who fought as the lion fights, for lordship.” — Bram Stoker, Dracula',
    fuzzy_date: {
      start: '1854',
      end: '1866',
      precision: 'era',
      display: 'Mid-19th Century Clontarf',
    },
    veracity_tier: 'oral_history',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Clontarf Castle’s Norman tower and 1014 battle legends gave young Bram Stoker his earliest blueprint for a Gothic stronghold.',
    script_outline:
      'Rebuilt in Gothic Revival style in 1837, Clontarf Castle stood at the heart of Stoker’s home turf.',
    script_text:
      'Rising from the wooded avenues of Clontarf, Clontarf Castle traces its lineage to 1172.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Bram Stoker Stop 5: Trinity College Dublin [HIDDEN GEM] ---
  {
    id: 'event_stoker_trinity',
    title: 'From Invalid to Athlete at Trinity College',
    place_id: 'place_trinity_college',
    hero_image:
      'https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Cross the granite cobbles of Trinity College where the once-bedridden boy from Clontarf became University Athlete of the Year and President of the "Phil".',
    story_body:
      'Entering Trinity College Dublin in 1864, Bram Stoker underwent a remarkable physical and intellectual transformation. Leaving his childhood frailty behind, the red-bearded six-foot-two Clontarf native became Trinity’s University Athlete, excelling in rowing, rugby, and competitive race-walking.\n\nBy night, Stoker presided over the College Historical Society and the University Philosophical Society—where he boldly championed American poet Walt Whitman and crossed paths with fellow Trinity undergraduates, including young Oscar Wilde.',
    quote:
      '“There is something magnetic in strong vitality; it draws even the shadows toward the light.” — Bram Stoker',
    fuzzy_date: {
      start: '1864',
      end: '1870',
      precision: 'era',
      display: '1864 – 1870 (Trinity College Years)',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: true,
    content_status: 'published',
    hook_line:
      'At Trinity College, the once-bedridden Clontarf boy became University Athlete of the Year and President of the Philosophical Society.',
    script_outline:
      'Bram Stoker studied at Trinity College from 1864 to 1870, becoming a champion athlete and student society president.',
    script_text:
      'Entering Trinity College Dublin in 1864, Bram Stoker underwent a remarkable physical and intellectual transformation.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Bram Stoker Stop 6: Dublin Castle ---
  {
    id: 'event_stoker_castle',
    title: 'The Civil Servant of Dublin Castle',
    place_id: 'place_dublin_castle',
    hero_image:
      'https://images.unsplash.com/photo-1590089415225-401ed6f9db8e?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Enter the shadow of Dublin Castle’s medieval towers, where Bram Stoker spent a decade drafting legal ledgers by day and Gothic tales by night.',
    story_body:
      'Before Dracula haunted the Carpathian Mountains, Bram Stoker spent ten years working inside the sober administrative offices of Dublin Castle as a clerk and Inspector of Petty Sessions. Surrounded by ancient stone battlements, vaulted chambers, and damp winter fog rolling off the River Liffey, Stoker observed the stark contrast between bureaucratic order and ancestral superstition.\n\nAt night, Stoker slipped away to review plays for the Dublin Evening Mail—a passion that led to his lifelong partnership with Victorian stage legend Sir Henry Irving.',
    quote:
      '“Listen to them, the children of the night. What music they make!” — Bram Stoker, Dracula',
    fuzzy_date: {
      start: '1866',
      end: '1878',
      precision: 'era',
      display: '1866 – 1878',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Enter the shadow of Dublin Castle’s towers, where Bram Stoker drafted legal ledgers by day and Gothic tales by night.',
    script_outline:
      'Bram Stoker spent ten years as a civil servant inside Dublin Castle while writing unpaid theatre reviews at night.',
    script_text:
      'Before Dracula haunted the Carpathian Mountains, Bram Stoker spent ten years working inside the sober administrative offices of Dublin Castle.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },

  // --- Bram Stoker Stop 7: St. Michan's Crypts ---
  {
    id: 'event_stoker_michans',
    title: 'Whispers in St. Michan’s Crypts',
    place_id: 'place_st_michans',
    hero_image:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Descend in imagination beneath the limestone vaults of St. Michan’s Church, whose preserved medieval mummies haunted Bram Stoker’s youth.',
    story_body:
      'Founded in 1095, St. Michan’s Church on Church Street conceals subterranean limestone vaults whose dry, methane-free air naturally mummified centuries of Dubliners—including an eight-foot Crusader and medieval nuns. Because the Stoker family worshipped here, young Bram visited the vaults and later drew directly from their eerie stillness when describing Count Dracula’s ancestral tomb.',
    quote:
      '“There are darknesses in life and there are lights, and you are one of the lights, the light of all lights.” — Bram Stoker, Dracula',
    fuzzy_date: {
      start: '1860',
      end: '1897',
      precision: 'era',
      display: 'Late 19th Century',
    },
    veracity_tier: 'oral_history',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Stand beside the limestone vaults of St. Michan’s Church, whose preserved mummies haunted Bram Stoker’s imagination.',
    script_outline:
      'The dry limestone vaults of St. Michan’s preserved medieval bodies that inspired Stoker’s Gothic imagery.',
    script_text:
      'Founded in 1095, St. Michan’s Church on Church Street conceals subterranean limestone vaults whose dry air naturally mummified centuries of Dubliners.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    },
    rights: { status: 'public_domain', is_publishable: true },
    content_blocks: [],
  },
];

export const LITERATURE_TRAILS: Trail[] = [
  {
    id: 'trail_joyce_ulysses',
    title: "James Joyce's Ulysses",
    category_id: 'cat_literature',
    featured_person_id: 'person_joyce',
    theme: 'Modernist Odyssey & Bloomsday Geography',
    hero_image_url:
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80',
    estimated_duration_min: 135,
    distance_km: 6.4,
    content_status: 'published',
    wayfinder_theme: 'folklore_wisp',
    narrator_profiles: [
      {
        id: 'narrator_joyce_default',
        name: 'The Dublin Chronicler',
        role: 'Literary Biographer',
      },
    ],
    stops: [
      {
        event_id: 'event_joyce_eccles_street',
        sequence_order: 1,
        estimated_stop_duration_min: 15,
      },
      {
        event_id: 'event_joyce_swenys',
        sequence_order: 2,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_joyce_davy_byrnes',
        sequence_order: 3,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_joyce_national_library',
        sequence_order: 4,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_joyce_ormond_hotel',
        sequence_order: 5,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_joyce_barney_kiernans',
        sequence_order: 6,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_joyce_sandymount',
        sequence_order: 7,
        estimated_stop_duration_min: 20,
      },
    ],
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
  },
  {
    id: 'trail_wilde_dublin',
    title: "Oscar Wilde's Georgian Wit",
    category_id: 'cat_literature',
    featured_person_id: 'person_wilde',
    theme: 'Aesthetic Salons & Trinity College',
    hero_image_url:
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
    estimated_duration_min: 40,
    distance_km: 1.1,
    content_status: 'published',
    wayfinder_theme: 'fairy_dust',
    narrator_profiles: [
      {
        id: 'narrator_wilde_default',
        name: 'The Dublin Chronicler',
        role: 'Literary Biographer',
      },
    ],
    stops: [
      {
        event_id: 'event_wilde_merrion',
        sequence_order: 1,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_wilde_trinity',
        sequence_order: 2,
        estimated_stop_duration_min: 20,
      },
    ],
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
  },
  {
    id: 'trail_stoker_dracula',
    title: "Bram Stoker's Gothic Dublin",
    category_id: 'cat_literature',
    featured_person_id: 'person_stoker',
    theme: 'Clontarf Roots, Castle Shadows & Ancient Crypts',
    hero_image_url:
      'https://images.unsplash.com/photo-1590089415225-401ed6f9db8e?auto=format&fit=crop&w=1200&q=80',
    estimated_duration_min: 140,
    distance_km: 7.2,
    content_status: 'published',
    wayfinder_theme: 'folklore_wisp',
    narrator_profiles: [
      {
        id: 'narrator_stoker_default',
        name: 'The Dublin Chronicler',
        role: 'Gothic Archivist',
      },
    ],
    stops: [
      {
        event_id: 'event_stoker_birthplace',
        sequence_order: 1,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_stoker_st_john',
        sequence_order: 2,
        estimated_stop_duration_min: 15,
      },
      {
        event_id: 'event_stoker_casino_marino',
        sequence_order: 3,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_stoker_clontarf_castle',
        sequence_order: 4,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_stoker_trinity',
        sequence_order: 5,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_stoker_castle',
        sequence_order: 6,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_stoker_michans',
        sequence_order: 7,
        estimated_stop_duration_min: 25,
      },
    ],
    rights: {
      status: 'public_domain',
      rights_holder: 'Public Domain',
      is_publishable: true,
    },
  },
];

export const LITERATURE_EDGES: GraphEdge[] = [
  {
    id: 'edge_joyce_wrote_ulysses',
    from_node_id: 'person_joyce',
    from_node_type: 'person',
    to_node_id: 'work_ulysses',
    to_node_type: 'work',
    relation: 'WROTE',
    connection_weight: 100,
    hook_line: 'Joyce composed Ulysses between 1914 and 1921 while living in exile.',
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'edge_wilde_wrote_dorian',
    from_node_id: 'person_wilde',
    from_node_type: 'person',
    to_node_id: 'work_dorian_gray',
    to_node_type: 'work',
    relation: 'WROTE',
    connection_weight: 100,
    hook_line: 'Oscar Wilde’s 1890 philosophical novel The Picture of Dorian Gray.',
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'edge_stoker_wrote_dracula',
    from_node_id: 'person_stoker',
    from_node_type: 'person',
    to_node_id: 'work_dracula',
    to_node_type: 'work',
    relation: 'WROTE',
    connection_weight: 100,
    hook_line: 'Bram Stoker’s 1897 Gothic horror classic Dracula.',
    rights: { status: 'public_domain', is_publishable: true },
  },
];