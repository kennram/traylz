import { Event, GraphEdge, Person, Place, Trail, Work }
from '../../core/graph/types';

export const MUSIC_PLACES: Place[] = [
  {
    id: 'place_bruxelles',
    name: 'Bruxelles & Phil Lynott Statue',
    city: 'Dublin',
    address: '7-8 Harry Street, Dublin 2, D02 XN93',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'The Zodiac Lounge', start_year: 1968 },
      { alias: 'Bruxelles Rock Sanctuary', start_year: 1973 },
    ],
    access_hours: 'Mon-Sun 11:00 - 02:30',
    lighting_sensitivity: 'streetlamp_dusk',
    spatial_anchors: {
      gps: {
        lat: 53.3409,
        lng: -6.2608,
        alt: 12.1,
        geofence_radius_m: 25,
      },
      vps: {
        arcore_vps_id: 'vps_bruxelles_harry_st',
        reactvision_vps_id: 'rv_lynott_statue_01',
      },
      fallback_image_target: 'targets/lynott_statue.jpg',
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_duke_street',
    name: 'Duke Street (The Bailey & Tavern Crossroads)',
    city: 'Dublin',
    address: 'Duke Street, Dublin 2, D02',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Duke Street Bohemian Quarter', start_year: 1950 },
    ],
    access_hours: '24/7 (Public Street)',
    lighting_sensitivity: 'exterior_cobblestone',
    spatial_anchors: {
      gps: {
        lat: 53.3423,
        lng: -6.2585,
        alt: 11.0,
        geofence_radius_m: 30,
      },
      vps: {
        arcore_vps_id: 'vps_duke_street_crossroads',
        reactvision_vps_id: 'rv_duke_st_01',
      },
      fallback_image_target: 'targets/duke_street_sign.jpg',
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
  },
];

export const MUSIC_PEOPLE: Person[] = [
  {
    id: 'person_lynott',
    name: 'Phil Lynott',
    category_id: 'cat_music',
    disciplines: ['Singer', 'Bassist', 'Songwriter', 'Poet'],
    portrait_image_url:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
    bio_summary:
      'Philip Parris Lynott (1949–1986), the charismatic frontman of Thin Lizzy, fused traditional Irish folklore and working-class Dublin swagger with electric dual-lead guitars.',
    trailer_video_url: null,
    external_ids: {
      wikidata: 'Q298253',
      musicbrainz: '2a17fdb5-562e-4b44-a035-2aa084534e79',
    },
    rights: {
      status: 'placeholder',
      rights_holder: 'Estate of Philip Lynott / Thin Lizzy Touring Ltd',
      attribution_text:
        'Placeholder editorial metadata pending commercial clearance with the estate.',
      is_publishable: false,
    },
  },
];

export const MUSIC_WORKS: Work[] = [
  {
    id: 'work_jailbreak',
    title: 'Jailbreak & The Boys Are Back in Town',
    release_year: 1976,
    medium: 'Studio Album & Single',
    media_links: [
      'https://musicbrainz.org/release-group/c6b245c5-28b9-3736-a36c-9ad752ca8788',
    ],
    rights: {
      status: 'placeholder',
      rights_holder: 'Universal Music Group / Mercury Records',
      attribution_text: 'Placeholder master recording reference.',
      is_publishable: false,
    },
  },
];

export const MUSIC_EVENTS: Event[] = [
  {
    id: 'event_lynott_bruxelles',
    title: 'The Rocker on Harry Street',
    place_id: 'place_bruxelles',
    hero_image:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Approach Harry Street to stand before the bronze silhouette of Phil Lynott, leaning coolly on his Fender bass outside his beloved rock citadel.',
    story_body:
      'Standing just paces off Grafton Street, the bronze memorial of Philip Parris Lynott leans casually against his mirrored Rickenbacker and Fender bass guitars. Unveiled in 2005 with his mother Philomena in attendance, the statue honors Ireland’s first authentic rock superstar and Thin Lizzy’s charismatic frontman.\n\nDownstairs in the subterranean Zodiac Lounge of Bruxelles, Lynott and his contemporaries Skid Row and Gary Moore found refuge from the conservative Dublin of the 1970s. Over pints and cigarettes, they forged a new musical dialect—infusing traditional Irish mythology, working-class street poetry, and electrifying dual-lead guitar harmonies into international rock anthems.\n\nHarry Street still echoes with the swagger of "The Boys Are Back in Town". Fans from every hemisphere touch the bronze guitar strings and leave plectrums, badges, and fresh yellow roses at Phil’s boots in perpetual tribute.',
    quote:
      '“Tonight there\'s gonna be a jailbreak, somewhere in this town... If the boys wanna fight, you better let \'em.” — Phil Lynott, Thin Lizzy',
    fuzzy_date: {
      start: '1971',
      end: '1986',
      precision: 'era',
      display: '1970s - 1980s Rock Heyday',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Approach Harry Street to stand before the bronze silhouette of Phil Lynott, leaning coolly on his Fender bass outside his beloved rock citadel.',
    script_outline:
      'Bruxelles was the watering hole where Phil Lynott, Skid Row, and Gary Moore held court and forged Irish hard rock.',
    script_text:
      'Standing just paces off Grafton Street, the bronze memorial of Philip Parris Lynott leans casually against his mirrored Rickenbacker and Fender bass guitars.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    },
    rights: {
      status: 'placeholder',
      rights_holder: 'Estate of Philip Lynott',
      is_publishable: false,
    },
    content_blocks: [
      {
        id: 'block_lynott_bruxelles_story',
        type: 'story_card',
        headline: 'Sanctuary of the Black Rose',
        body_text:
          'Standing just paces off Grafton Street, the bronze memorial of Philip Parris Lynott leans casually against his mirrored Rickenbacker and Fender bass guitars.',
        image_url:
          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
        rights: { status: 'placeholder', is_publishable: false },
      },
      {
        id: 'block_lynott_statue_audio',
        type: 'audio_narration',
        audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
        duration_sec: 120,
        transcript:
          'Feel the vibration of the Dublin street. Phil Lynott bridged two worlds: romantic Irish balladry and the thunder of twin Gibson Les Pauls.',
        narrator_name: 'Dublin Rock Archive Curators',
        rights: { status: 'placeholder', is_publishable: false },
      },
    ],
  },
  {
    id: 'event_lynott_duke_street',
    title: 'Midnight Sessions on Duke Street',
    place_id: 'place_duke_street',
    hero_image:
      'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Stand at the cobblestone junction where Dublin’s rebellious rock vanguard drank side by side with bohemian poets and literary ghosts.',
    story_body:
      'Duke Street is Dublin’s great cultural bridge—a narrow cobblestone passage where the high literary world of The Bailey collided head-on with the electric decibels spilling out from Harry Street. During the late 1970s, session musicians emerging from recording studios gathered here under the gas lamps alongside journalists, dramatists, and poets.\n\nPhil Lynott was famously enchanted by Dublin’s literary heritage, viewing his own street lyrics as an extension of the oral balladeer tradition of Brendan Behan and Patrick Kavanagh.',
    quote:
      '“I am just a cowboy, lonesome on the range... But in the streets of Dublin, every stone sings an old refrain.” — Phil Lynott',
    fuzzy_date: {
      start: '1976',
      end: '1982',
      precision: 'decade',
      display: 'Late 1970s',
    },
    veracity_tier: 'oral_history',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Stand at the cobblestone junction where Dublin’s rebellious rock vanguard drank side by side with bohemian poets and literary ghosts.',
    script_outline:
      'Musicians after recording sessions at Trend Studios or rehearsals on Grafton Street slipped into Duke Street taverns.',
    script_text:
      'Duke Street is Dublin’s great cultural bridge—a narrow cobblestone passage where the high literary world of The Bailey collided head-on with the electric decibels spilling out from Harry Street.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    },
    rights: {
      status: 'placeholder',
      rights_holder: 'Estate of Philip Lynott',
      is_publishable: false,
    },
    content_blocks: [],
  },
];

export const MUSIC_TRAILS: Trail[] = [
  {
    id: 'trail_lynott_rock',
    title: 'Phil Lynott & Dublin Rock',
    category_id: 'cat_music',
    featured_person_id: 'person_lynott',
    theme: 'Celtic Rock, The Black Rose & Street Ballads',
    hero_image_url:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    estimated_duration_min: 35,
    distance_km: 0.8,
    content_status: 'outline',
    wayfinder_theme: 'sleek_beacon',
    narrator_profiles: [
      {
        id: 'narrator_lynott_default',
        name: 'The Rock Historian',
        role: 'Music Journalist',
      },
    ],
    stops: [
      {
        event_id: 'event_lynott_bruxelles',
        sequence_order: 1,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_lynott_duke_street',
        sequence_order: 2,
        estimated_stop_duration_min: 15,
      },
    ],
    rights: {
      status: 'placeholder',
      rights_holder: 'Estate of Philip Lynott / Thin Lizzy',
      is_publishable: false,
    },
  },
];

export const MUSIC_EDGES: GraphEdge[] = [
  {
    id: 'edge_lynott_jailbreak',
    from_node_id: 'person_lynott',
    from_node_type: 'person',
    to_node_id: 'work_jailbreak',
    to_node_type: 'work',
    relation: 'PERFORMED_AT',
    connection_weight: 100,
    hook_line:
      'Thin Lizzy’s breakthrough 1976 album featuring The Boys Are Back in Town.',
    rights: { status: 'placeholder', is_publishable: false },
  },
];