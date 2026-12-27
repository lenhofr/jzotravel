import { posts } from './posts'

/**
 * Title, description and share image for every page, and the list of pages the
 * build prerenders. Read at build time by vite-plugins/prerender.ts and in the
 * browser by components/PageMeta.tsx.
 *
 * Relative imports only: vite.config.ts loads this file through the plugin.
 */
export const SITE_URL = 'https://jzotravel.world'

export interface PageMeta {
  title: string
  description: string
  /** Site-absolute path. Absent: the default share image. */
  image?: string
  imageAlt?: string
}

const HOME: PageMeta = {
  title: 'JZO Travel | Boutique Travel Experiences',
  description:
    'White-glove travel planning crafted around your story. Boutique itineraries, curated stays, and exclusive experiences worldwide.',
}

const BLOG: PageMeta = {
  title: 'Stories from the Road | JZO Travel',
  description:
    'The JZO Travel journal: places, festivals and hidden corners worth planning a trip around, from a boutique travel advisor.',
}

/** Search results cut titles off at about this length, so the site name is added only if it fits. */
const TITLE_MAX = 65

function postTitle(title: string): string {
  const full = `${title} | JZO Travel`
  return full.length <= TITLE_MAX ? full : title
}

/** Every page that exists. Published posts only: drafts never reach `posts`. */
export const routes: string[] = ['/', '/blog', ...posts.map(p => `/blog/${p.slug}`)]

/** "/blog/" and "/blog" are the same page. */
export function routeFor(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/'
}

export function urlFor(route: string): string {
  return SITE_URL + route
}

/** Undefined for a URL that is not a page. */
export function metaFor(route: string): PageMeta | undefined {
  if (route === '/') return HOME
  if (route === '/blog') return BLOG
  const post = posts.find(p => `/blog/${p.slug}` === route)
  if (!post) return undefined
  return {
    title: postTitle(post.title),
    description: post.excerpt.replace(/\s+/g, ' ').trim(),
    image: post.image,
    imageAlt: post.imageAlt,
  }
}
