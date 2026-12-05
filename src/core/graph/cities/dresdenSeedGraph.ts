import {
  Event,
  GraphEdge,
  Person,
  Place,
  Trail,
  Work,
} from '../types';

export const DRESDEN_PLACES: Place[] = [
  {
    id: 'place_dresden_black_gate',
    name: 'Albertplatz (Site of the Black Gate)',
    city: 'Dresden',
    address: 'Albertplatz, 01097 Dresden, Germany',
    extant_status: 'plaque_only',
    spatial_anchors: {
      gps: { lat: 51.0632, lng: 13.7466, alt: 115, geofence_radius_m: 30 },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1549144511-f099e773c147?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_dresden_kugelgenhaus',
    name: 'Kügelgenhaus — Museum of Dresden Romanticism',
    city: 'Dresden',
    address: 'Hauptstraße 13, 01097 Dresden, Germany',
    extant_status: 'standing',
    spatial_anchors: {
      gps: { lat: 51.0586, lng: 13.7429, alt: 114, geofence_radius_m: 25 },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_dresden_linkesches_bad',
    name: 'Elbe Riverbank at Linkesches Bad',
    city: 'Dresden',
    address: 'Bautzner Straße / Elbwiesen, 01099 Dresden, Germany',
    extant_status: 'standing',
    spatial_anchors: {
      gps: { lat: 51.0652, lng: 13.7765, alt: 112, geofence_radius_m: 30 },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_dresden_semperoper',
    name: 'Semperoper Dresden (Theaterplatz)',
    city: 'Dresden',
    address: 'Theaterplatz 2, 01067 Dresden, Germany',
    extant_status: 'standing',
    spatial_anchors: {
      gps: { lat: 51.0545, lng: 13.7352, alt: 113, geofence_radius_m: 30 },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'place_dresden_bruhls_terrace',
    name: "Brühl's Terrace (Balcony of Europe)",
    city: 'Dresden',
    address: 'Brühlsche Terrasse, 01067 Dresden, Germany',
    extant_status: 'standing',
    spatial_anchors: {
      gps: { lat: 51.0532, lng: 13.7419, alt: 118, geofence_radius_m: 30 },
    },
    hero_image_url:
      'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80',
  },
];

export const DRESDEN_PEOPLE: Person[] = [
  {
    id: 'person_hoffmann',
    name: 'E.T.A. Hoffmann',
    category_id: 'cat_literature',
    disciplines: ['Romantic Author', 'Composer', 'Kapellmeister'],
    portrait_image_url:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80',
    bio_summary:
      'Ernst Theodor Amadeus Hoffmann (1776–1822) conducted opera in Dresden during the Napoleonic Wars and transformed the city’s Baroque streets into a supernatural realm in The Golden Pot.',
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'person_wagner',
    name: 'Richard Wagner',
    category_id: 'cat_music',
    disciplines: ['Composer', 'Conductor', 'Dramatist'],
    portrait_image_url:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80',
    bio_summary:
      'Serving as Royal Saxon Court Conductor in Dresden from 1843 to 1849, Richard Wagner premiered Tannhäuser and The Flying Dutchman before joining the May Uprising.',
    rights: { status: 'public_domain', is_publishable: true },
  },
];

export const DRESDEN_WORKS: Work[] = [
  {
    id: 'work_golden_pot',
    title: 'The Golden Pot (Der goldne Topf)',
    release_year: 1814,
    medium: 'Romantic Novella',
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'work_tannhauser',
    title: 'Tannhäuser',
    release_year: 1845,
    medium: 'Romantic Opera',
    rights: { status: 'public_domain', is_publishable: true },
  },
];

export const DRESDEN_EVENTS: Event[] = [
  {
    id: 'event_hoffmann_black_gate',
    title: 'Curse at the Black Gate',
    ar_assets: {
    tier_3d_glb: require('@/assets/models/golden_pot.glb'),
    },
    place_id: 'place_dresden_black_gate',
    hero_image:
      'https://images.unsplash.com/photo-1549144511-f099e773c147?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Stand at Albertplatz where student Anselmus overturned an apple-woman’s basket at the Black Gate, launching E.T.A. Hoffmann’s surreal Dresden fairy tale.',
    story_body:
      'At three o’clock on Ascension Day, the clumsy student Anselmus came racing through Dresden’s Black Gate (Schwarzes Tor) right here at Albertplatz—and crashed headlong into an old market woman’s basket of apples and cakes.\n\nAs coins scattered across the cobblestones, the crone hissed a prophecy that echoes through German Romanticism: “Yes, run—run on, Satan’s child! Into the crystal soon to be your prison!” From that instant, ordinary Dresden dissolved into an enchanted parallel world.',
    quote:
      '“Into the crystal soon to be your prison!” — E.T.A. Hoffmann, The Golden Pot (1814)',
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Where student Anselmus overturned an apple basket at the Black Gate, launching Hoffmann’s The Golden Pot.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    },
    content_blocks: [],
  },
  {
    id: 'event_hoffmann_kugelgenhaus',
    title: 'Salons of Dresden Romanticism',
    place_id: 'place_dresden_kugelgenhaus',
    hero_image:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Step down Hauptstraße to the Kügelgenhaus, where Dresden’s painters, poets, and composers gathered by candlelight while cannon fire echoed across the Elbe.',
    story_body:
      'Living just steps away in Dresden Neustadt between 1813 and 1815, E.T.A. Hoffmann wrote The Golden Pot while Napoleon’s artillery bombarded the city. Inside the Kügelgenhaus salons, Romantic artists including Caspar David Friedrich and Carl Maria von Weber debated dreams, music, and the uncanny.\n\nHoffmann infused every candlelit parlor and brass door-knocker of Hauptstraße with secret magic—turning Archivist Lindhorst’s library into a gateway to mythical Atlantis.',
    quote:
      '“Is not the dream itself the threshold where waking reality meets the infinite?” — E.T.A. Hoffmann',
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Candlelit salons of Hauptstraße where Hoffmann dreamed up Archivist Lindhorst’s enchanted library.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    },
    content_blocks: [],
  },
  {
    id: 'event_hoffmann_linkesches_bad',
    title: 'Golden Serpents by the Elbe',
    place_id: 'place_dresden_linkesches_bad',
    hero_image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Walk along the Elbe meadows near Linkesches Bad, where Hoffmann lived and imagined three green-and-gold serpents singing inside an elder tree.',
    story_body:
      'Hoffmann rented a small garden house beside the Linkesches Bad café overlooking the River Elbe. Looking across the water toward Dresden’s Baroque spires at sunset, he wrote the famous elder-tree scene of The Golden Pot.\n\nResting beneath the riverside branches, Anselmus hears crystal bells chiming in the breeze and beholds Serpentina—whose deep blue eyes draw him out of mundane bureaucracy and into the poetic realm of Atlantis.',
    quote:
      '“Between the dark leaves, three little serpents gleamed in green and gold, chiming like crystal bells.” — E.T.A. Hoffmann',
    veracity_tier: 'verified_historical',
    is_hidden_gem: true,
    content_status: 'published',
    hook_line:
      'Beside Linkesches Bad on the Elbe, where Hoffmann’s golden serpents sang inside an elderberry bush.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    },
    content_blocks: [],
  },
  {
    id: 'event_wagner_semperoper',
    title: 'Premieres at the Semperoper',
    place_id: 'place_dresden_semperoper',
    hero_image:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Stand on Theaterplatz before Gottfried Semper’s grand opera house, where Richard Wagner conducted the world premieres of Tannhäuser and The Flying Dutchman.',
    story_body:
      'Appointed Royal Saxon Court Kapellmeister in 1843, Richard Wagner revolutionized European opera right here on Theaterplatz. Rejecting the decorative Italian style of the era, Wagner demanded total dramatic immersion—dimming the house lights and uniting orchestra, myth, and stagecraft.',
    quote:
      '“Music is the inarticulate speech of the heart, which cannot be compressed into words.” — Richard Wagner',
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Theaterplatz, where Richard Wagner premiered Tannhäuser and revolutionized European music drama.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    },
    content_blocks: [],
  },
  {
    id: 'event_wagner_bruhls_terrace',
    title: "Barricades & Symphonies on Brühl's Terrace",
    place_id: 'place_dresden_bruhls_terrace',
    hero_image:
      'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80',
    walking_hook:
      'Pace the elevated stone promenade above the Elbe where Wagner sketched Lohengrin before joining the 1849 Dresden revolutionaries.',
    story_body:
      'Known as the "Balcony of Europe," Brühl’s Terrace offered Wagner sweeping views of the Elbe bridges while he composed Lohengrin. In May 1849, when revolution erupted across Dresden, Wagner climbed the nearby Kreuzkirche tower to watch Prussian troops advance—fleeing into Swiss exile days later.',
    quote:
      '“Joy is not in things; it is in us.” — Richard Wagner',
    veracity_tier: 'verified_historical',
    is_hidden_gem: false,
    content_status: 'published',
    hook_line:
      'Above the Elbe on Brühl’s Terrace, where Wagner composed Lohengrin before the 1849 uprising.',
    narration_tracks: {
      default: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    },
    content_blocks: [],
  },
];

export const DRESDEN_TRAILS: Trail[] = [
  {
    id: 'trail_hoffmann_golden_pot',
    title: "E.T.A. Hoffmann's Golden Pot",
    category_id: 'cat_literature',
    featured_person_id: 'person_hoffmann',
    theme: 'Black Romanticism & Enchanted Dresden',
    hero_image_url:
      'https://images.unsplash.com/photo-1549144511-f099e773c147?auto=format&fit=crop&w=1200&q=80',
    estimated_duration_min: 50,
    distance_km: 2.4,
    content_status: 'published',
    wayfinder_theme: 'fairy_dust',
    stops: [
      { event_id: 'event_hoffmann_black_gate', sequence_order: 1, estimated_stop_duration_min: 15 },
      { event_id: 'event_hoffmann_kugelgenhaus', sequence_order: 2, estimated_stop_duration_min: 15 },
      { event_id: 'event_hoffmann_linkesches_bad', sequence_order: 3, estimated_stop_duration_min: 20 },
    ],
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'trail_wagner_dresden',
    title: 'Richard Wagner & the Semperoper',
    category_id: 'cat_music',
    featured_person_id: 'person_wagner',
    theme: 'Romantic Opera & 1849 Revolution',
    hero_image_url:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    estimated_duration_min: 35,
    distance_km: 0.9,
    content_status: 'published',
    wayfinder_theme: 'sleek_beacon',
    stops: [
      { event_id: 'event_wagner_semperoper', sequence_order: 1, estimated_stop_duration_min: 20 },
      { event_id: 'event_wagner_bruhls_terrace', sequence_order: 2, estimated_stop_duration_min: 15 },
    ],
    rights: { status: 'public_domain', is_publishable: true },
  },
];

export const DRESDEN_EDGES: GraphEdge[] = [
  {
    id: 'edge_crossroads_hoffmann_gate_to_wagner',
    from_node_id: 'event_hoffmann_black_gate',
    from_node_type: 'event',
    to_node_id: 'event_wagner_semperoper',
    to_node_type: 'event',
    relation: 'INFLUENCED_BY',
    connection_weight: 95,
    hook_line: 'Just across the Elbe on Theaterplatz, Hoffmann’s Romanticism inspired Richard Wagner’s Semperoper premieres.',
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'edge_crossroads_hoffmann_to_wagner',
    from_node_id: 'event_hoffmann_kugelgenhaus',
    from_node_type: 'event',
    to_node_id: 'event_wagner_semperoper',
    to_node_type: 'event',
    relation: 'INFLUENCED_BY',
    connection_weight: 96,
    hook_line: 'Cross the Augustus Bridge to the Semperoper, where Hoffmann’s Romanticism inspired Wagner.',
    rights: { status: 'public_domain', is_publishable: true },
  },
];