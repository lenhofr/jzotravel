import { AUTHOR } from './author'
import { posts } from './posts'
import { metaFor, urlFor } from './seo'

/**
 * schema.org data for each page: who JZO Travel is, and who wrote a post and
 * when. vite-plugins/prerender.ts puts it in the page's <head>.
 *
 * State only what the site itself says. Relative imports only, as in seo.ts.
 */
const ORGANIZATION = urlFor('/#organization')
const WEBSITE = urlFor('/#website')
const PERSON = urlFor(`/#${AUTHOR.anchor}`)

export function structuredDataFor(route: string): object {
  const url = urlFor(route)
  const graph: object[] = [
    {
      '@type': 'TravelAgency',
      '@id': ORGANIZATION,
      name: 'JZO Travel',
      url: urlFor('/'),
      description: metaFor('/')?.description,
      logo: urlFor('/icon-512.png'),
      image: urlFor('/og-image.png'),
      email: 'Matthew.cuntz@fora.travel',
      areaServed: 'Worldwide',
      founder: { '@id': PERSON },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'Trip planning',
        // The intake form. Not in sameAs, which is for profile pages.
        url: 'https://secure.foratravel.com/intake/dzqwAD2mHi',
        email: 'Matthew.cuntz@fora.travel',
      },
    },
    {
      '@type': 'Person',
      '@id': PERSON,
      name: AUTHOR.name,
      url: PERSON,
      jobTitle: AUTHOR.jobTitle,
      description: AUTHOR.bio,
      worksFor: { '@id': ORGANIZATION },
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE,
      name: 'JZO Travel',
      url: urlFor('/'),
      inLanguage: 'en',
      publisher: { '@id': ORGANIZATION },
    },
  ]

  const post = posts.find(p => `/blog/${p.slug}` === route)
  if (post) {
    graph.push({
      '@type': 'BlogPosting',
      '@id': `${url}#post`,
      headline: post.title,
      description: metaFor(route)?.description,
      image: urlFor(post.image),
      datePublished: post.date,
      dateModified: post.updated ?? post.date,
      // Named here as well as linked: some readers don't follow an @id.
      author: { '@type': 'Person', '@id': PERSON, name: AUTHOR.name, url: PERSON },
      publisher: { '@id': ORGANIZATION },
      isPartOf: { '@id': WEBSITE },
      mainEntityOfPage: url,
      inLanguage: 'en',
    })
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}
