import type { Project } from '@/types/content'

/**
 * The five starters. `angle` places each card around the formation circle.
 *
 * Content tracks Abijith_G_Resume_Master.pdf — keep the two in step.
 */
export const projects: Project[] = [
  {
    id: 'seraph',
    badge: '10 · CAPTAIN',
    panelBadge: '10 · ST · CAPTAIN · 2025',
    name: 'SERAPH',
    role: 'MULTI-AGENT RAG · 4TH IN INDIA',
    angle: -90,
    featured: true,
    summary:
      'LangChain multi-agent RAG pipeline for document intelligence. Unstructured regulation in, structured and source-linked output out.',
    bullets: [
      'Designed a 12-agent Python pipeline using LangChain that converts unstructured regulatory documents into structured, source-linked outputs across international sources',
      'Implemented retrieval-augmented generation over the ingested corpus using vector embeddings and semantic search, retrieving relevant context for downstream LLM analysis',
      'Built the ingestion layer combining web scraping with LLM-driven document classification and metadata extraction',
      'Assigned one processing stage per agent — retrieval, parsing, analysis, output — so every generated record traces back to its originating source document',
      'Delivered end-to-end within the hackathon window and presented to judges, placing 4th nationally',
    ],
    stack: ['PYTHON', 'LANGCHAIN', 'RAG', 'LLM', 'NLP', 'REACT'],
    award: '4TH PLACE · CARDANO IBW HACKATHON INDIA',
    repo: { label: 'VIEW REPO ↗', href: 'https://github.com/Riicko-19/Seraphs', primary: true },
  },
  {
    id: 'forgeml',
    badge: '04 · CB',
    panelBadge: '04 · CB · 2026',
    name: 'FORGEML',
    role: 'MLOPS TOOLKIT · 34 TESTS',
    angle: 126,
    summary:
      'Modular MLOps toolkit for reproducible, versioned ML workflows. Last line of defence — nothing ships unversioned.',
    bullets: [
      'Built a modular toolkit standardising reproducible, versioned ML workflows with packaged artifacts, schema-driven YAML and JSON configuration validation and CLI-driven automation',
      'Implemented artifact and configuration versioning supporting experiment reproducibility and traceable model lineage across runs',
      'Configured a GitHub Actions CI/CD pipeline executing 34 pytest tests on every commit, with all tests passing across merged changes',
    ],
    stack: ['PYTHON', 'DOCKER', 'GITHUB ACTIONS', 'PYTEST', 'YAML / JSON'],
    repo: { label: 'VIEW REPO ↗', href: 'https://github.com/Riicko-19/ForgeML' },
  },
  {
    id: 'isl-vision',
    badge: '07 · RW',
    panelBadge: '07 · RW · 2025',
    name: 'ISL VISION',
    role: 'CNN-TRANSFORMER · 85%',
    angle: 198,
    summary:
      'Hybrid CNN-Transformer classifier for Indian Sign Language. 85% top-1 across 35 classes, on 17,283 images.',
    bullets: [
      'Trained and evaluated a hybrid CNN-Transformer image classifier on a 17,283 image dataset across 35 classes, achieving 85% top-1 test accuracy',
      'Partitioned the dataset into 13,826 training, 1,728 validation and 1,729 test images (80/10/10), applying normalisation, class balancing and augmentation, and benchmarked across model variants',
    ],
    stack: ['PYTHON', 'PYTORCH', 'TRANSFORMERS', 'TRANSFER LEARNING'],
    repo: { label: 'VIEW REPO ↗', href: 'https://github.com/Riicko-19/ISL' },
  },
  {
    id: 'sentinel',
    badge: '06 · CDM',
    panelBadge: '06 · CDM · 2026',
    name: 'SENTINEL',
    role: 'CONTAINERISED EXECUTION',
    angle: 54,
    summary:
      'Containerised execution environment with structured monitoring. The holding midfielder — keeps every run reproducible and traceable.',
    bullets: [
      'Built a Docker-based isolated execution environment with automated workspace provisioning and container lifecycle management for reproducible experimentation',
      'Implemented a monitoring agent emitting structured logs and execution traces for activity and safety reporting, with a pluggable interface for LLM-based trace analysis',
    ],
    stack: ['PYTHON', 'DOCKER', 'LOGGING & MONITORING'],
    repo: { label: 'VIEW REPO ↗', href: 'https://github.com/Riicko-19/Sentinel' },
  },
  {
    id: 'aether',
    badge: '08 · CM',
    panelBadge: '08 · CM · 2026 — PRESENT',
    name: 'AETHER',
    role: 'HYBRID RAG · IN PLAY',
    angle: -18,
    summary:
      'Patient Copilot — a hybrid RAG platform on FastAPI microservices. Collaborative, and still on the park.',
    bullets: [
      'Hybrid retrieval-augmented generation platform built on a FastAPI microservice topology backed by PostgreSQL',
      'Collaborative build, in active development',
    ],
    stack: ['PYTHON', 'FASTAPI', 'POSTGRESQL', 'RAG'],
  },
]
