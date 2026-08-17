import type { Fixture, Trophy } from '@/types/content'

/** Education, experience and competitions, as recorded in the CV. */
export const fixtures: Fixture[] = [
  {
    years: '2023\n–27',
    title: 'Presidency University, Bengaluru',
    detail:
      'B.Tech, Computer Science Engineering (AI/ML) · CGPA 8.46 / 10.0 · No backlogs. Coursework: DSA, OOP, Operating Systems, DBMS, Data Mining, Cryptography & Network Security, Finance for Engineers.',
    result: { kind: 'live', label: 'IN PLAY' },
  },
  {
    years: '2025',
    title: 'Cardano IBW Hackathon India',
    detail:
      'Seraph — LangChain multi-agent RAG pipeline for document intelligence. Fourth of the national field.',
    result: { kind: 'score', label: '4TH' },
  },
  {
    years: '2024\n–25',
    title: 'Internal University Hackathons',
    detail: 'Presidency University, Bengaluru.',
    result: { kind: 'outline', label: 'FINALIST' },
  },
  {
    years: '2024',
    title: 'Myna Seva Foundation (via AICTE), Bengaluru',
    detail:
      'Web Development Intern — developed and maintained the organisation’s WordPress website, handling deployment and content updates.',
    result: { kind: 'note', label: '1 MONTH' },
  },
]

export const trophies: Trophy[] = [
  {
    kind: 'headline',
    score: '4TH',
    title: 'Cardano IBW Hackathon India',
    detail: '2025 · Seraph — multi-agent document intelligence pipeline',
    highlight: true,
  },
  {
    kind: 'headline',
    score: 'FINALIST',
    title: 'Internal University Hackathons',
    detail: 'Presidency University, Bengaluru',
  },
  {
    kind: 'certs',
    issuer: 'NPTEL',
    items: [
      'Introduction to Large Language Models',
      'Mathematical Foundations for Machine Learning',
      'Social Networks',
    ],
  },
  {
    kind: 'certs',
    issuer: 'SCALER TOPICS',
    items: ['Python Programming'],
  },
]
