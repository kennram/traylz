import { GraphEdge } from '../../core/graph/types';

export const DUBLIN_CROSSROADS_EDGES: GraphEdge[] = [
  {
    id: 'edge_crossroads_joyce_to_wilde',
    from_node_id: 'event_joyce_swenys',
    from_node_type: 'event',
    to_node_id: 'event_wilde_trinity',
    to_node_type: 'event',
    relation: 'SHARED_LOCATION_WITH',
    connection_weight: 94,
    hook_line:
      'Right across Lincoln Place stands Trinity College, where young Oscar Wilde held court.',
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'edge_crossroads_library_to_merrion',
    from_node_id: 'event_joyce_national_library',
    from_node_type: 'event',
    to_node_id: 'event_wilde_merrion',
    to_node_type: 'event',
    relation: 'SHARED_LOCATION_WITH',
    connection_weight: 89,
    hook_line:
      'Walk two blocks east from the National Library to Oscar Wilde’s childhood salon at 1 Merrion Square.',
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'edge_crossroads_kiernans_to_michans',
    from_node_id: 'event_joyce_barney_kiernans',
    from_node_type: 'event',
    to_node_id: 'event_stoker_michans',
    to_node_type: 'event',
    relation: 'SHARED_LOCATION_WITH',
    connection_weight: 92,
    hook_line:
      'Around the corner from Little Britain Street stand the ancient crypts of St. Michan’s that haunted Bram Stoker.',
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'edge_crossroads_wilde_to_stoker',
    from_node_id: 'event_wilde_trinity',
    from_node_type: 'event',
    to_node_id: 'event_stoker_castle',
    to_node_type: 'event',
    relation: 'INFLUENCED_BY',
    connection_weight: 91,
    hook_line:
      'Fellow Trinity alumnus Bram Stoker walked up Dame Street to Dublin Castle.',
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'edge_crossroads_film_to_music',
    from_node_id: 'event_once_grafton',
    from_node_type: 'event',
    to_node_id: 'event_lynott_bruxelles',
    to_node_type: 'event',
    relation: 'INFLUENCED_BY',
    connection_weight: 95,
    hook_line:
      'Just 50m away on Harry St stands the bronze beacon of Dublin rock: Phil Lynott.',
    rights: { status: 'placeholder', is_publishable: false },
  },
  {
    id: 'edge_crossroads_place_grafton_harry',
    from_node_id: 'place_grafton_street',
    from_node_type: 'place',
    to_node_id: 'place_bruxelles',
    to_node_type: 'place',
    relation: 'SHARED_LOCATION_WITH',
    connection_weight: 90,
    hook_line:
      'Harry Street opens right off Grafton Street, linking buskers with rock royalty.',
    rights: { status: 'placeholder', is_publishable: false },
  },
  {
    id: 'edge_crossroads_music_to_lit',
    from_node_id: 'event_lynott_duke_street',
    from_node_type: 'event',
    to_node_id: 'event_joyce_davy_byrnes',
    to_node_type: 'event',
    relation: 'INFLUENCED_BY',
    connection_weight: 92,
    hook_line:
      'Step into Davy Byrnes next door: where Leopold Bloom lunched on June 16, 1904.',
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'edge_crossroads_place_duke_davy',
    from_node_id: 'place_duke_street',
    from_node_type: 'place',
    to_node_id: 'place_davy_byrnes',
    to_node_type: 'place',
    relation: 'SHARED_LOCATION_WITH',
    connection_weight: 96,
    hook_line:
      'Davy Byrnes pub anchors the middle of Duke Street, a stone’s throw from The Bailey.',
    rights: { status: 'public_domain', is_publishable: true },
  },
  {
    id: 'edge_crossroads_stoker_to_wilde_trinity',
    from_node_id: 'event_stoker_trinity',
    from_node_type: 'event',
    to_node_id: 'event_wilde_trinity',
    to_node_type: 'event',
    relation: 'SHARED_LOCATION_WITH',
    connection_weight: 95,
    hook_line:
      'Just across Botany Bay quad, fellow Trinity scholar Oscar Wilde filled his rooms with peacock feathers and blue china.',
    rights: { status: 'public_domain', is_publishable: true },
  },
];