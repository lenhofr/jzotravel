import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, type Plugin, type ResolvedConfig } from 'vite'
import { posts } from '../src/data/posts'
import { metaFor, routes, urlFor, type PageMeta } from '../src/data/seo'
import { structuredDataFor } from '../src/data/structured-data'

/**
 * Many crawlers (link previews, most AI crawlers) read the raw HTML and never
 * run the app, so without this every URL is an empty page titled as the home
 * page.
 *
 * After the build, writes dist/<route>/index.html for each page and published
 * post: a copy of dist/index.html with that page's tags in the page-meta block
 * and its rendered text inside #root, which src/main.tsx hydrates. Also writes
 * dist/sitemap.xml from the same list.
 *
 * The text comes from a second, server-side build of src/entry-server.tsx,
 * kept out of dist/ because everything there is uploaded. The CloudFront
 * function in terraform/acm.tf serves /blog/<slug> from /blog/<slug>/index.html.
 */

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const BLOCK = /<!-- page-meta -->[\s\S]*?<!-- \/page-meta -->/
const ROOT = '<div id="root"></div>'

function metaTags(meta: PageMeta, route: string): string {
  const url = urlFor(route)
  const image = urlFor(meta.image ?? '/og-image.png')
  const title = escape(meta.title)
  const description = escape(meta.description)
  // "<" escaped, so text in a post can't end the script.
  const jsonLd = JSON.stringify(structuredDataFor(route)).replace(/</g, '\\u003c')
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${route.startsWith('/blog/') ? 'article' : 'website'}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${escape(image)}" />`,
    // Only the default share image has known dimensions.
    ...(meta.image
      ? []
      : [
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
        ]),
    ...(meta.imageAlt ? [`<meta property="og:image:alt" content="${escape(meta.imageAlt)}" />`] : []),
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${escape(image)}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ]
    .map(tag => `    ${tag}`)
    .join('\n')
}

async function loadRenderer(config: ResolvedConfig): Promise<(route: string) => string> {
  // Inside node_modules so the bundle's own imports of react etc. resolve.
  const tempDir = fs.mkdtempSync(path.join(config.root, 'node_modules', '.prerender-'))
  try {
    await build({
      root: config.root,
      configFile: config.configFile,
      mode: config.mode,
      logLevel: 'error',
      build: {
        ssr: 'src/entry-server.tsx',
        outDir: tempDir,
        copyPublicDir: false,
        rollupOptions: { output: { entryFileNames: 'entry-server.mjs' } },
      },
    })
    return (await import(pathToFileURL(path.join(tempDir, 'entry-server.mjs')).href)).render
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true })
  }
}

function sitemap(): string {
  const entries = routes.map(route => {
    const post = posts.find(p => `/blog/${p.slug}` === route)
    return `  <url><loc>${urlFor(route)}</loc>${post ? `<lastmod>${post.updated ?? post.date}</lastmod>` : ''}</url>`
  })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n')
}

export function prerender(): Plugin {
  let config: ResolvedConfig
  return {
    name: 'prerender',
    // Not for the server build that loadRenderer starts, which would recurse.
    apply: (_, env) => env.command === 'build' && !env.isSsrBuild,
    configResolved(resolved) {
      config = resolved
    },
    async closeBundle() {
      const outDir = path.resolve(config.root, config.build.outDir)
      // Read once, before "/" overwrites it with the home page's text.
      const template = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')
      if (!BLOCK.test(template)) throw new Error('prerender: index.html has no page-meta block.')
      if (!template.includes(ROOT)) throw new Error(`prerender: index.html has no ${ROOT}.`)

      const render = await loadRenderer(config)
      for (const route of routes) {
        const meta = metaFor(route)
        const body = render(route)
        // An unmatched route or missing post renders without a heading: fail
        // the build rather than publish an empty page.
        if (!meta || !/<h1[\s>]/.test(body)) {
          throw new Error(`prerender: ${route} did not render a page with a title and an <h1>.`)
        }
        // Replacement functions, because $ sequences in post text (prices, say)
        // have a special meaning in a plain replacement string.
        const html = template
          .replace(BLOCK, () => `<!-- page-meta -->\n${metaTags(meta, route)}\n    <!-- /page-meta -->`)
          .replace(ROOT, () => `<div id="root" data-route="${route}">${body}</div>`)
        const file = path.join(outDir, route, 'index.html')
        fs.mkdirSync(path.dirname(file), { recursive: true })
        fs.writeFileSync(file, html)
      }
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap())
      config.logger.info(`prerender: wrote ${routes.length} pages and sitemap.xml`)
    },
  }
}
