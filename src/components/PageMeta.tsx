import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { metaFor, routeFor } from '../data/seo'

/**
 * Keeps the tab title right as a visitor moves between pages. The first page
 * load needs nothing: its HTML already carries its own tags (see
 * vite-plugins/prerender.ts), and crawlers and link previews read only that.
 */
export default function PageMeta() {
  const { pathname } = useLocation()
  useEffect(() => {
    const meta = metaFor(routeFor(pathname))
    if (meta) document.title = meta.title
  }, [pathname])
  return null
}
