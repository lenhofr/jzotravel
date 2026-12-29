import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App'
import { routeFor } from './data/seo'

const root = document.getElementById('root')!

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// The build renders each page into #root and records which page it is in
// data-route (see vite-plugins/prerender.ts).
if (root.dataset.route === routeFor(window.location.pathname)) {
  hydrateRoot(root, app)
} else {
  // Either `npm run dev`, where #root is empty, or an unknown URL, where
  // CloudFront serves the home page's file. Start clean rather than hydrating
  // one page's HTML as another.
  root.replaceChildren()
  createRoot(root).render(app)
}
