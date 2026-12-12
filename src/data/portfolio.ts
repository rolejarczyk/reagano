export interface ProjectItem {
  id: string
  slug: string
  title: string
  category: 'Studio' | 'Product' | 'Interactive'
  year: string
  role: string
  summary: string
  outcome: string
  image: string
  imageAlt: string
  url?: string
  urlLabel?: string
  featuredInStory?: boolean
}

export interface VentureItem {
  id: string
  name: string
  role: string
  period: string
  summary: string
  focus: string
  image: string
  imageAlt: string
  url?: string
  urlLabel?: string
}

export interface DispatchItem {
  id: string
  date: string
  title: string
  body: string
  projectSlug?: string
  projectTitle?: string
  xUrl?: string
}

/**
 * Update your X handle, GitHub URL, and direct contact email here.
 * Every link across the story stage, navbar, dispatches, and contact page reads from this config.
 */
export const SITE_CONFIG = {
  name: 'Reagan Olejarczyk',
  wordmark: 'reagano',
  domain: 'reagano.com',
  email: 'rolejarczyk97@gmail.com',
  xHandle: 'rolejarczyk',
  xUrl: 'https://x.com/rolejarczyk',
  githubUrl: 'https://github.com/rolejarczyk/reagano',
  location: 'United States',
} as const

export const STORY_CHAPTERS = [
  { id: 'intro', label: 'Intro' },
  { id: 'work', label: 'Work' },
  { id: 'ventures', label: 'Ventures' },
  { id: 'notes', label: 'Notes' },
  { id: 'connect', label: 'Connect' },
] as const

export const VENTURES: VentureItem[] = [
  {
    id: 'obros',
    name: 'Obros Web Design',
    role: 'Co-Founder, Design & Engineering',
    period: 'Active Venture',
    summary:
      'A web design studio that builds custom sites and brand identities for clients.',
    focus: 'Website design, brand identity, and frontend development.',
    image: '/images/work-obros.jpg',
    imageAlt: 'Layered dark smoked glass and brushed obsidian architectural plates with warm amber edge light',
    url: '/work#obros-web-design',
    urlLabel: 'View studio work',
  },
  {
    id: 'product-lab',
    name: 'Independent Projects',
    role: 'Design & Engineering',
    period: 'Ongoing',
    summary:
      'My personal projects include this portfolio and a T3 workflow for drafting posts.',
    focus: 'Software prototypes, WebGL, and personal automation.',
    image: '/images/work-systems.jpg',
    imageAlt: 'Matte black titanium dial and dark optical prism illuminated by warm studio rim light',
    url: '/dispatches',
    urlLabel: 'Read build dispatches',
  },
]

export const PROJECTS: ProjectItem[] = [
  {
    id: 'obros-web-design',
    slug: 'obros-web-design',
    title: 'Obros Web Design Studio',
    category: 'Studio',
    year: '2025',
    role: 'Co-Founder, Design & Engineering',
    summary:
      'I worked on the visual identity, frontend stack, and client workflow for Obros.',
    outcome:
      'The studio handles project scoping, design, and responsive development.',
    image: '/images/work-obros.jpg',
    imageAlt: 'Sculptural dark glass architectural composition representing Obros Web Design',
    url: '/ventures',
    urlLabel: 'Explore the venture',
    featuredInStory: true,
  },
  {
    id: 'reagano-story-engine',
    slug: 'reagano-story-engine',
    title: 'reagano.com',
    category: 'Interactive',
    year: '2026',
    role: 'Design & Frontend Development',
    summary:
      'I built this portfolio around a series of photographs and short chapters about my work.',
    outcome:
      'The site is a static Next.js export on Cloudflare Pages. Chapters support keyboard and touch navigation.',
    image: '/images/reagan-desk.jpg',
    imageAlt: 'Reagan coding at a dark minimalist desk illuminated by warm lamp light',
    url: '/',
    urlLabel: 'Open the homepage',
    featuredInStory: true,
  },
  {
    id: 'x-build-dispatch',
    slug: 'x-build-dispatch',
    title: 'X Drafting Assistant',
    category: 'Product',
    year: '2026',
    role: 'System Design & Workflow',
    summary:
      'I configured T3 to draft posts for X from project updates I share in my workspace.',
    outcome:
      'I review each draft before publishing and can include a portfolio link when there is a relevant page.',
    image: '/images/work-systems.jpg',
    imageAlt: 'Dark precision-milled mechanical dial and prism representing product workflows',
    url: '/dispatches',
    urlLabel: 'Open dispatches',
    featuredInStory: true,
  },
  {
    id: 'custom-design-systems',
    slug: 'custom-design-systems',
    title: 'Frontend Design Systems',
    category: 'Studio',
    year: '2025',
    role: 'Frontend Architect',
    summary:
      'I build responsive React interfaces with reusable components and deploy sites on Cloudflare.',
    outcome:
      'The component libraries define shared typography and layout patterns.',
    image: '/images/reagan-keys.jpg',
    imageAlt: 'Close-up of hands typing on a dark backlit mechanical keyboard',
    url: '/contact',
    urlLabel: 'Start a conversation',
    featuredInStory: false,
  },
]

export const DISPATCHES: DispatchItem[] = [
  {
    id: 'launch-3d-story',
    date: 'December 2026',
    title: 'Rebuilding the homepage for reagano.com',
    body: 'The homepage uses a shared photograph frame across chapters so the motion connects each part of the story. I added direct ways to get in touch about building together or getting help with a project.',
    projectSlug: 'reagano-story-engine',
    projectTitle: 'reagano.com',
  },
  {
    id: 't3-x-workflow',
    date: 'December 2026',
    title: 'Drafting X posts in T3',
    body: 'I set up T3 to draft a post when I share a launch or a design decision. I review the draft and decide whether to include a screenshot or a project link.',
    projectSlug: 'x-build-dispatch',
    projectTitle: 'X Drafting Assistant',
  },
  {
    id: 'obros-craft',
    date: 'November 2026',
    title: 'What I check before a site goes live',
    body: 'At Obros I check type hierarchy, layout at different screen sizes, and load speed before launch.',
    projectSlug: 'obros-web-design',
    projectTitle: 'Obros Web Design Studio',
  },
]
