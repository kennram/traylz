import {
  Event,
  GraphEdge,
  Person,
  Place,
  Trail,
  Work,
} from '../types';

export const PRAGUE_PLACES: Place[] = [
  {
    id: 'place_prague_kinsky_palace',
    name: 'Kinsky Palace & Old Town Square',
    city: 'Prague',
    address: 'Staroměstské nám. 606/12, 110 00 Staré Město, Prague',
    extant_status: 'standing',
    spatial_anchors: {
      gps: { lat: 50.0875, lng: 14.4214, alt: 194, geofence_radius_m: 30 },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1541849546-216549ae216d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_prague_golden_lane',
    name: 'Golden Lane No. 22 (Prague Castle)',
    city: 'Prague',
    address: 'Zlatá ulička u Daliborky 22, 119 00 Praha 1',
    extant_status: 'standing',
    spatial_anchors: {
      gps: { lat: 50.0920, lng: 14.4041, alt: 256, geofence_radius_m: 25 },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1519677100203-a0e668c92439?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_prague_rudolfinum',
    name: 'Rudolfinum (Dvořák Hall)',
    city: 'Prague',
    address: 'Alšovo nábř. 79/12, 110 00 Staré Město, Prague',
    extant_status: 'standing',
    spatial_anchors: {
      gps: { lat: 50.0900, lng: 14.4153, alt: 192, geofence_radius_m: 30 },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_prague_estates_theatre',
    name: 'Estates Theatre (Stavovské divadlo)',
    city: 'Prague',
    address: 'Železná, 110 00 Staré Město, Prague',
    extant_status: 'standing',
    spatial_anchors: {
      gps: { lat: 50.0860, lng: 14.4234, alt: 195, geofence_radius_m: 25 },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
  },
];

export const PRAGUE_PEOPLE: Person[] = [
  {
    id: 'person_kafka',
    name: 'Franz Kafka',
    category_id: 'cat_literature',
    disciplines: ['Novelist', 'Short Story Writer'],
    portrait_image_url:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80',
    bio_summary:
      'Franz Kafka (1883–1924) spent almost his entire life within a ten-minute walk of Prague’s Old Town Square, turning its labyrinthine alleys into The Trial and The Metamorphosis.',
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'person_dvorak',
    name: 'Antonín Dvořák',
    category_id: 'cat_music',
    disciplines: ['Composer', 'Conductor'],
    portrait_image_url:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=80',
    bio_summary:
      'Antonín Dvořák (1841–1904) infused Bohemian folk rhythms into symphonic masterpieces and conducted the Czech Philharmonic’s inaugural concert at Prague’s Rudolfinum.',
    rights: { status: 'public_domain', is_publishable: true },
  },
];

export const PRAGUE_WORKS: Work[] = [
  {
    id: 'work_metamorphosis',
    title: 'The Metamorphosis (Die Verwandlung)',
    release_year: 1915,
    medium: 'Novella',
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'work_new_world_symphony',
    title: 'Symphony No. 9 "From the New World"',
    release_year: 1893,
    medium: 'Symphony',
    rights: { status: 'public_domain', is_publishable: true },
  },
];

export const PRAGUE_EVENTS: Event[] = [
  {
    id: 'event_kafka_kinsky',
    title: 'Shadows of Old Town Square',
    place_id: 'place_prague_kinsky_palace',
    hero_image:
      'https://images.unsplash.com/photo-1541849546-216549ae216d?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Stand before the Rococo façade of Kinsky Palace, where Franz Kafka attended grammar school above his father’s haberdashery shop.',
    story_body:
      'Kafka once remarked that Prague "never lets you go—this little mother has claws." Every morning of his youth, he walked across Old Town Square into the German Gymnasium inside Kinsky Palace, while his domineering father Hermann ran a fancy-goods shop on the ground floor.',
    quote:
      '“Prague never lets you go... this little mother has claws.” — Franz Kafka',
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Kinsky Palace on Old Town Square, where Kafka attended school above his father’s shop.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    },
    content_blocks: [],
  },
  {
    id: 'event_kafka_golden_lane',
    title: 'Winter Nights at Golden Lane No. 22',
    place_id: 'place_prague_golden_lane',
    hero_image:
      'https://images.unsplash.com/photo-1519677100203-a0e668c92439?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Climb to Prague Castle’s tiny blue cottage at No. 22 Golden Lane, where Kafka escaped city noise to write A Country Doctor by candlelight.',
    story_body:
      'During the freezing winter of 1916–1917, Franz Kafka’s sister Ottla rented the miniature blue house at No. 22 Golden Lane so Franz could write in absolute silence. Arriving each evening after his insurance office shift, he penned the haunting stories of A Country Doctor.',
    quote:
      '“A book must be the axe for the frozen sea within us.” — Franz Kafka',
    veracity_tier: 'verified_historical',
    is_hidden_gem: true,
    content_status: 'published',
    hook_line:
      'The tiny blue cottage at No. 22 Golden Lane where Kafka wrote through the winter of 1916.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    },
    content_blocks: [],
  },
  {
    id: 'event_dvorak_rudolfinum',
    title: 'Inaugural Baton at the Rudolfinum',
    place_id: 'place_prague_rudolfinum',
    hero_image:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Stand beside the Vltava River at the Neo-Renaissance Rudolfinum, where Antonín Dvořák conducted the Czech Philharmonic’s very first concert in 1896.',
    story_body:
      'On January 4, 1896, Antonín Dvořák stepped onto the podium of the Rudolfinum’s grand auditorium to conduct the newly formed Czech Philharmonic Orchestra in an all-Dvořák program—cementing Prague’s place at the summit of European symphonic music.',
    quote:
      '“I should be glad if something remained of me in the heart of my nation.” — Antonín Dvořák',
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Dvořák Hall at the Rudolfinum, birthplace of the Czech Philharmonic in 1896.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    },
    content_blocks: [],
  },
  {
    id: 'event_dvorak_estates_theatre',
    title: 'Echoes of Don Giovanni at Estates Theatre',
    place_id: 'place_prague_estates_theatre',
    hero_image:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Admire the emerald-and-gold Estates Theatre, where Mozart premiered Don Giovanni in 1787 and Miloš Forman later filmed Amadeus.',
    story_body:
      'Few theatres in Europe remain as unchanged since the 18th century as Prague’s Estates Theatre. Mozart conducted Don Giovanni here in 1787, and nearly two centuries later director Miloš Forman returned to these exact velvet boxes to shoot Oscar-winning scenes for Amadeus.',
    quote:
      '“My Praguers understand me.” — Wolfgang Amadeus Mozart',
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Where Mozart premiered Don Giovanni in 1787 and Miloš Forman filmed Amadeus.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    },
    content_blocks: [],
  },
];

export const PRAGUE_TRAILS: Trail[] = [
  {
    id: 'trail_kafka_prague',
    title: "Franz Kafka's Labyrinth",
    category_id: 'cat_literature',
    featured_person_id: 'person_kafka',
    theme: 'Old Town Alleys & Golden Lane',
    hero_image_url:
      'https://images.unsplash.com/photo-1541849546-216549ae216d?auto=format&fit=crop&w=1200&q=80',
    estimated_duration_min: 45,
    distance_km: 1.8,
    content_status: 'published',
    wayfinder_theme: 'folklore_wisp',
    stops: [
      { event_id: 'event_kafka_kinsky', sequence_order: 1, estimated_stop_duration_min: 20 },
      { event_id: 'event_kafka_golden_lane', sequence_order: 2, estimated_stop_duration_min: 25 },
    ],
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'trail_dvorak_prague',
    title: "Dvořák & Mozart's Prague",
    category_id: 'cat_music',
    featured_person_id: 'person_dvorak',
    theme: 'Bohemian Symphonies & Opera Houses',
    hero_image_url:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    estimated_duration_min: 40,
    distance_km: 1.1,
    content_status: 'published',
    wayfinder_theme: 'sleek_beacon',
    stops: [
      { event_id: 'event_dvorak_rudolfinum', sequence_order: 1, estimated_stop_duration_min: 20 },
      { event_id: 'event_dvorak_estates_theatre', sequence_order: 2, estimated_stop_duration_min: 20 },
    ],
    rights: { status: 'public_domain', is_publishable: true },
  },
];

export const PRAGUE_EDGES: GraphEdge[] = [
  {
    id: 'edge_crossroads_kafka_to_dvorak',
    from_node_id: 'event_kafka_kinsky',
    from_node_type: 'event',
    to_node_id: 'event_dvorak_estates_theatre',
    to_node_type: 'event',
    relation: 'SHARED_LOCATION_WITH',
    connection_weight: 93,
    hook_line: 'Walk two minutes down Železná Street to the Estates Theatre, where Mozart premiered Don Giovanni.',
    rights: { status: 'public_domain', is_publishable: true },
  },
];