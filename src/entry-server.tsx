import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App'

/**
 * Build-time counterpart of main.tsx: renders one route to the HTML that goes
 * inside #root. Only vite-plugins/prerender.ts loads this; it never ships to
 * the browser.
 */
export function render(route: string): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={route}>
        <App />
      </StaticRouter>
    </StrictMode>
  )
}
