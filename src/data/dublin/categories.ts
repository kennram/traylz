import { Category } from '../../core/graph/types';

export const CATEGORIES: Category[] = [
  {
    id: 'cat_literature',
    slug: 'literature',
    title: 'Literature',
    banner_image_url:
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80',
    sort_order: 1,
    description:
      'Walk the haunted, poetic streets of James Joyce, Bram Stoker, and Oscar Wilde.',
  },
  {
    id: 'cat_music',
    slug: 'music',
    title: 'Music',
    banner_image_url:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    sort_order: 2,
    description:
      'From Phil Lynott and Thin Lizzy to the raw busking pulse of Grafton Street.',
  },
  {
    id: 'cat_film',
    slug: 'film',
    title: 'Film',
    banner_image_url:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
    sort_order: 3,
    description:
      'Cinematic Dublin captured on celluloid, from John Carney’s Once to street dramas.',
  },
  {
    id: 'cat_history',
    slug: 'history',
    title: 'History',
    banner_image_url:
      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80',
    sort_order: 4,
    description:
      'Grand estates, botanical follies, and the families who shaped Dublin’s civic heritage.',
  },
];

export const CATEGORY_BANNER_CONFIG = {
  history: {
    title: 'HISTORY',
    slug: 'history',
    image_url:
      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80',
    fallback_color: '#1E2623',
  },
  music: {
    title: 'MUSIC',
    slug: 'music',
    image_url:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    fallback_color: '#26162E',
  },
  literature: {
    title: 'LITERATURE',
    slug: 'literature',
    image_url:
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80',
    fallback_color: '#2A2018',
  },
  film: {
    title: 'FILM',
    slug: 'film',
    image_url:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
    fallback_color: '#141C2B',
  },
};