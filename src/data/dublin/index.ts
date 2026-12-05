import { KnowledgeGraphData } from '../../core/graph/types';
import { CATEGORIES, CATEGORY_BANNER_CONFIG } from './categories';
import {
  LITERATURE_EDGES,
  LITERATURE_EVENTS,
  LITERATURE_PEOPLE,
  LITERATURE_PLACES,
  LITERATURE_TRAILS,
  LITERATURE_WORKS,
} from './literature';
import {
  MUSIC_EDGES,
  MUSIC_EVENTS,
  MUSIC_PEOPLE,
  MUSIC_PLACES,
  MUSIC_TRAILS,
  MUSIC_WORKS,
} from './music';
import {
  FILM_EDGES,
  FILM_EVENTS,
  FILM_PEOPLE,
  FILM_PLACES,
  FILM_TRAILS,
  FILM_WORKS,
} from './film';
import {
  HISTORY_EDGES,
  HISTORY_EVENTS,
  HISTORY_PEOPLE,
  HISTORY_PLACES,
  HISTORY_TRAILS,
  HISTORY_WORKS,
} from './history';
import { DUBLIN_CROSSROADS_EDGES } from './crossroads';

export { CATEGORIES, CATEGORY_BANNER_CONFIG };

export const PLACES = [
  ...LITERATURE_PLACES,
  ...MUSIC_PLACES,
  ...FILM_PLACES,
  ...HISTORY_PLACES,
];
export const PEOPLE = [
  ...LITERATURE_PEOPLE,
  ...MUSIC_PEOPLE,
  ...FILM_PEOPLE,
  ...HISTORY_PEOPLE,
];
export const WORKS = [
  ...LITERATURE_WORKS,
  ...MUSIC_WORKS,
  ...FILM_WORKS,
  ...HISTORY_WORKS,
];
export const EVENTS = [
  ...LITERATURE_EVENTS,
  ...MUSIC_EVENTS,
  ...FILM_EVENTS,
  ...HISTORY_EVENTS,
];
export const TRAILS = [
  ...LITERATURE_TRAILS,
  ...MUSIC_TRAILS,
  ...FILM_TRAILS,
  ...HISTORY_TRAILS,
];
export const EDGES = [
  ...LITERATURE_EDGES,
  ...MUSIC_EDGES,
  ...FILM_EDGES,
  ...HISTORY_EDGES,
  ...DUBLIN_CROSSROADS_EDGES,
];

export const DUBLIN_SEED_GRAPH: KnowledgeGraphData = {
  categories: CATEGORIES,
  places: PLACES,
  people: PEOPLE,
  works: WORKS,
  events: EVENTS,
  trails: TRAILS,
  edges: EDGES,
};