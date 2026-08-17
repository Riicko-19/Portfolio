import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/global.css'

/**
 * Start every load at the top.
 *
 * Browsers restore the previous scroll position on reload, which lands you
 * mid-page with the intro playing over it and the pinned scene already part
 * way through — the site is one continuous sequence, so it should always begin
 * at the beginning. A real deep link (#squad) is left alone.
 */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
if (!window.location.hash) window.scrollTo(0, 0)

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root is missing from index.html')

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
