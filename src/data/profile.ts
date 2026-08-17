import type { ContactTile, NavLink } from '@/types/content'

export const profile = {
  firstName: 'ABIJITH',
  lastName: 'GOPINATH',
  shortName: 'ABIJITH.G',
  position: 'CAM · No. 19',
  location: 'Bengaluru, IN',
  shirtNumber: '19',
  intro:
    'AI/ML engineer building LangChain multi-agent RAG pipelines, PyTorch deep learning models and reproducible ML workflows on Docker and CI/CD. Twelve agents in one system, 4th in India, and a formation for everything.',
  /** The phrase inside the intro that gets the accent colour. */
  introHighlight: 'LangChain multi-agent RAG pipelines',
  photo: 'https://avatars.githubusercontent.com/u/190440498?v=4',
  // Base-aware so the link still resolves when the site is served from a
  // GitHub Pages sub-path rather than a domain root.
  resume: `${import.meta.env.BASE_URL}resume.pdf`,
  email: 'abijithgopinath53@gmail.com',
  phone: '+919538835339',
  phoneLabel: '9538835339',
  github: 'https://github.com/Riicko-19',
  linkedin: 'https://linkedin.com/in/abijith-g-770303296',
} as const

export const heroStats = [
  { value: '84', label: 'OVERALL', accent: true },
  { value: '8.46', label: 'GPA' },
  { value: '12', label: 'AGENTS' },
] as const

export const navLinks: NavLink[] = [
  { index: '01', label: 'Squad', href: '#squad' },
  { index: '02', label: 'Attributes', href: '#attributes' },
  { index: '03', label: 'Fixtures', href: '#fixtures' },
  { index: '04', label: 'Cabinet', href: '#cabinet' },
  { index: '05', label: 'Contact', href: '#contact' },
]

export const tickerItems = [
  { text: '4TH · CARDANO IBW HACKATHON INDIA', tone: 'ghost' },
  { text: 'LANGCHAIN MULTI-AGENT RAG', tone: 'bright' },
  { text: '85% TOP-1 · 35 CLASSES', tone: 'ghost' },
  { text: 'GRADUATING MAY 2027', tone: 'bright' },
] as const

export const benchLinks = [
  { label: 'abiLang', href: 'https://github.com/Riicko-19/abiLang' },
  { label: 'MIRA_C', href: 'https://github.com/Riicko-19/MIRA_C' },
]

export const offThePitch = {
  paragraphs: [
    'Die-hard football fan, and the reason this site is a squad sheet. Most hours off the keyboard go to eFootball — building a team, reading a shape, working out which single player changes the whole system. Not far off architecting agents.',
    'United, Madrid, Juventus, Liverpool, Chelsea. Beyond that: strategy, geopolitics, and complex real-world systems.',
  ],
  players: [
    'Ronaldo',
    'Neymar',
    'Cantona',
    'Pogba',
    'Griezmann',
    'Hazard',
    'Bale',
    'Marcelo',
    'Cannavaro',
    'Pirlo',
    'Del Piero',
  ],
}

export const contactTiles: ContactTile[] = [
  { label: 'EMAIL', value: 'Send a mail', href: `mailto:${profile.email}`, primary: true },
  { label: 'PHONE', value: profile.phoneLabel, href: `tel:${profile.phone}` },
  { label: 'GITHUB', value: 'Riicko-19 ↗', href: profile.github, external: true },
  { label: 'LINKEDIN', value: 'abijith-g ↗', href: profile.linkedin, external: true },
  { label: 'PDF', value: 'Résumé ↓', href: profile.resume, external: true },
]
