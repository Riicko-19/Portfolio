import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { NotFound } from '@/components/sections/NotFound'
import './styles/global.css'

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root is missing from 404.html')

createRoot(container).render(
  <StrictMode>
    <NotFound />
  </StrictMode>,
)
