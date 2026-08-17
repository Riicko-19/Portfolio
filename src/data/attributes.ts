import type { AttributeGroup } from '@/types/content'

/** Ratings are 0–99 and self-assessed. Anything >= 85 renders in the accent. */
export const ACCENT_RATING_THRESHOLD = 85

/**
 * Departments mirror the skill groupings in Abijith_G_Resume_Master.pdf.
 * The skills are from the CV; the numbers beside them are self-assessed
 * estimates, not something the CV claims.
 */
export const attributeGroups: AttributeGroup[] = [
  {
    index: '01',
    title: 'Languages',
    caption: 'Daily drivers',
    skills: [
      { name: 'Python', rating: 92 },
      { name: 'SQL', rating: 78 },
      { name: 'JavaScript', rating: 76 },
      { name: 'Java', rating: 72 },
    ],
  },
  {
    index: '02',
    title: 'LLM Systems & RAG',
    caption: 'Where I play',
    skills: [
      { name: 'LangChain', rating: 88 },
      { name: 'Multi-Agent Orchestration', rating: 86 },
      { name: 'Retrieval-Augmented Generation', rating: 86 },
      { name: 'Prompt Engineering', rating: 84 },
      { name: 'NLP & Information Retrieval', rating: 82 },
    ],
  },
  {
    index: '03',
    title: 'ML & Deep Learning',
    caption: 'Training ground',
    skills: [
      { name: 'PyTorch', rating: 85 },
      { name: 'Transformers / CNNs', rating: 82 },
      { name: 'Transfer Learning', rating: 80 },
      { name: 'scikit-learn', rating: 76 },
      { name: 'TensorFlow', rating: 72 },
    ],
  },
  {
    index: '04',
    title: 'Data & Backend',
    caption: 'Build-up play',
    skills: [
      { name: 'FastAPI', rating: 82 },
      { name: 'REST APIs', rating: 82 },
      { name: 'pandas / NumPy', rating: 80 },
      { name: 'PostgreSQL', rating: 76 },
      { name: 'Node.js / Express', rating: 72 },
    ],
  },
  {
    index: '05',
    title: 'Cloud & Infrastructure',
    caption: 'Keeps it reproducible',
    skills: [
      { name: 'Git / GitHub', rating: 88 },
      { name: 'Docker', rating: 85 },
      { name: 'CI/CD · GitHub Actions', rating: 82 },
      { name: 'Linux / CLI', rating: 79 },
      { name: 'AWS · EC2 · S3 · IAM', rating: 70 },
    ],
  },
]

export const alsoInTheLocker = [
  'Data Structures & Algorithms',
  'Object-Oriented Programming',
  'Operating Systems',
  'DBMS',
  'Cryptography & Network Security',
  'MongoDB',
  'Vector embeddings',
  'Semantic search',
  'Schema-driven validation',
  'Artifact & config versioning',
  'Logging & monitoring',
  'pytest',
  'Postman',
]
