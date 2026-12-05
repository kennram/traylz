import { Event, GraphEdge, Person, Place, Trail, Work }
from '../../core/graph/types';

export const FILM_PLACES: Place[] = [
  {
    id: 'place_grafton_street',
    name: 'Grafton Street (Busker Concourse)',
    city: 'Dublin',
    address: 'Grafton Street, Dublin 2, D02',
    extant_status: 'standing',
    historical_aliases: [
      { alias: 'Dublin Central Promenade', start_year: 1708 },
    ],
    access_hours: '24/7 (Pedestrian Thoroughfare)',
    lighting_sensitivity: 'high_pedestrian_ambient',
    spatial_anchors: {
      gps: {
        lat: 53.3412,
        lng: -6.2597,
        alt: 12.0,
        geofence_radius_m: 30,
      },
      vps: {
        arcore_vps_id: 'vps_grafton_st_busker',
        reactvision_vps_id: 'rv_grafton_01',
      },
      fallback_image_target: 'targets/grafton_pavement.jpg',
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1469488865564-c2de10f69f96?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_waltons_music',
    name: "Walton's Music Shop",
    city: 'Dublin',
    address: "69-70 South Great George's Street, Dublin 2, D02",
    extant_status: 'plaque_only',
    historical_aliases: [
      {
        alias: 'Waltons Musical Instruments Ltd',
        start_year: 1922,
        end_year: 2013,
      },
      { alias: 'The Once Piano Showroom', start_year: 2006 },
    ],
    access_hours: 'Exterior Historical Plaque / Street View',
    lighting_sensitivity: 'georgian_facade',
    spatial_anchors: {
      gps: {
        lat: 53.3428,
        lng: -6.2652,
        alt: 10.4,
        geofence_radius_m: 25,
      },
      vps: {
        arcore_vps_id: 'vps_waltons_georges_st',
        reactvision_vps_id: 'rv_waltons_01',
      },
      fallback_image_target: 'targets/waltons_plaque.jpg',
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=1200&q=80',
  },
];

export const FILM_PEOPLE: Person[] = [
  {
    id: 'person_hansard',
    name: 'Glen Hansard',
    category_id: 'cat_film',
    disciplines: ['Actor', 'Songwriter', 'Street Performer', 'Busk Pioneer'],
    portrait_image_url:
      'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=800&q=80',
    bio_summary:
      'Academy Award winner and frontman of The Frames, Hansard forged his distinct singing power through teenage busking on Grafton Street before starring in Once.',
    trailer_video_url: null,
    external_ids: {
      wikidata: 'Q726356',
      musicbrainz: 'd48d0879-119c-4dc9-aa3a-592fdbd67a98',
    },
    rights: {
      status: 'placeholder',
      rights_holder: 'Glen Hansard / Summit Entertainment',
      attribution_text:
        'Placeholder editorial metadata pending sync rights confirmation.',
      is_publishable: false,
    },
  },
];

export const FILM_WORKS: Work[] = [
  {
    id: 'work_once',
    title: 'Once (Film & Original Motion Picture Soundtrack)',
    release_year: 2007,
    medium: 'Feature Film / Soundtrack',
    media_links: ['https://www.imdb.com/title/tt0907657/'],
    rights: {
      status: 'placeholder',
      rights_holder: 'Summit Entertainment / BMG Rights Management',
      attribution_text: 'Placeholder motion picture rights reference.',
      is_publishable: false,
    },
  },
];

export const FILM_EVENTS: Event[] = [
  {
    id: 'event_once_grafton',
    title: 'Say It to Me Now — Grafton Street Busking',
    place_id: 'place_grafton_street',
    hero_image:
      'https://images.unsplash.com/photo-1469488865564-c2de10f69f96?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Listen beneath the sodium lights of Grafton Street where raw busking grit and a battered guitar launched an Academy Award sensation.',
    story_body:
      'Under the damp winter drizzle of January 2006, Glen Hansard stood outside the department stores of Grafton Street, his Takamine acoustic guitar worn down to a ragged hole through the wood. Director John Carney concealed camera operators inside a parked delivery van blocks away, utilizing telephoto lenses so passersby would never realize a motion picture was being captured.\n\nHansard unleashed the full force of his voice in "Say It to Me Now", unamplified against the bitter night air. The low-budget indie film Once was made for just €130,000.',
    quote:
      '“Take this sinking boat and point it home, we\'ve still got time... Raise your hopeful voice, you have a choice.” — Glen Hansard & Markéta Irglová, Once',
    fuzzy_date: {
      start: '2006-01',
      end: '2006-02',
      precision: 'month',
      display: 'January 2006 (Guerilla Film Shoot)',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Listen beneath the sodium lights of Grafton Street where raw busking grit and a battered guitar launched an Academy Award sensation.',
    script_outline:
      'Director John Carney filmed the opening sequence of Once with two concealed telephoto lenses so passersby did not realize a movie was being made.',
    script_text:
      'Under the damp winter drizzle of January 2006, Glen Hansard stood outside the department stores of Grafton Street, his Takamine acoustic guitar worn down to a ragged hole through the wood.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    },
    rights: {
      status: 'placeholder',
      rights_holder: 'Summit Entertainment / BMG',
      is_publishable: false,
    },
    content_blocks: [],
  },
  {
    id: 'event_once_waltons',
    title: 'Falling Slowly — The Piano Duet at Walton’s',
    place_id: 'place_waltons_music',
    hero_image:
      'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Trace the footsteps of two strangers into George’s Street, where an impromptu upright piano duet created the Oscar-winning ballad "Falling Slowly".',
    story_body:
      'On South Great George’s Street stood Walton’s Music Shop, an institution that supplied Dublin musicians with bodhráns, tin whistles, and sheet music since 1922. In the defining scene of Once, Markéta Irglová leads Glen Hansard inside during her lunch hour so she can practice on one of the upright pianos displayed in the showroom.\n\nSitting shoulder-to-shoulder on the piano bench, Irglová began playing a delicate chord progression while Hansard softly strummed his acoustic guitar. Their voices intertwined on "Falling Slowly", winning the Academy Award for Best Original Song.',
    quote:
      '“I don\'t know you, but I want you all the more for that... Words fall through me and always fool me, and I can\'t react.” — Glen Hansard & Markéta Irglová, Once',
    fuzzy_date: {
      start: '2006-01',
      end: '2006-02',
      precision: 'month',
      display: '2006 (Filming Once)',
    },
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Trace the footsteps of two strangers into George’s Street, where an impromptu upright piano duet created the Oscar-winning ballad "Falling Slowly".',
    script_outline:
      'The Girl leads the Guy into Walton’s Music Shop during her lunch break, sitting at an upright piano to play the chords that earned them the Oscar.',
    script_text:
      'On South Great George’s Street stood Walton’s Music Shop, an institution that supplied Dublin musicians with bodhráns, tin whistles, and sheet music since 1922.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    },
    rights: {
      status: 'placeholder',
      rights_holder: 'Summit Entertainment / Fox Searchlight',
      is_publishable: false,
    },
    content_blocks: [],
  },
];

export const FILM_TRAILS: Trail[] = [
  {
    id: 'trail_once_film',
    title: 'Once — Dublin Buskers',
    category_id: 'cat_film',
    featured_person_id: 'person_hansard',
    theme: 'Indie Cinema, Street Ballads & Dublin Sound',
    hero_image_url:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
    estimated_duration_min: 40,
    distance_km: 1.0,
    content_status: 'outline',
    wayfinder_theme: 'sleek_beacon',
    narrator_profiles: [
      {
        id: 'narrator_film_default',
        name: 'Dublin Cinema Curator',
        role: 'Film Historian',
      },
    ],
    stops: [
      {
        event_id: 'event_once_grafton',
        sequence_order: 1,
        estimated_stop_duration_min: 20,
      },
      {
        event_id: 'event_once_waltons',
        sequence_order: 2,
        estimated_stop_duration_min: 20,
      },
    ],
    rights: {
      status: 'placeholder',
      rights_holder: 'Summit Entertainment / BMG',
      is_publishable: false,
    },
  },
];

export const FILM_EDGES: GraphEdge[] = [
  {
    id: 'edge_hansard_once',
    from_node_id: 'person_hansard',
    from_node_type: 'person',
    to_node_id: 'work_once',
    to_node_type: 'work',
    relation: 'PERFORMED_AT',
    connection_weight: 100,
    hook_line:
      'Glen Hansard composed and performed Falling Slowly, winning the Oscar.',
    rights: { status: 'placeholder', is_publishable: false },
  },
];