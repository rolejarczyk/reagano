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
  xHandle: 'reagano',
  xUrl: 'https://x.com/reagano',
  githubUrl: 'https://github.com/rolejarczyk/reagano',
  location: 'United States',
} as const

export const STORY_CHAPTERS = [
  { id: 'intro', label: 'Intro' },
  { id: 'craft', label: 'Craft' },
  { id: 'ventures', label: 'Ventures' },
  { id: 'work', label: 'Work' },
  { id: 'connect', label: 'Connect' },
] as const

export const VENTURES: VentureItem[] = [
  {
    id: 'obros',
    name: 'Obros Web Design',
    role: 'Co-Founder, Design & Engineering',
    period: 'Active Venture',
    summary:
      'A dedicated web design and brand studio crafting fast, custom websites for founders, organizations, and growing companies.',
    focus: 'Custom frontends, brand identity systems, and conversion-focused web architecture.',
    image: '/images/work-obros.jpg',
    imageAlt: 'Layered dark smoked glass and brushed obsidian architectural plates with warm amber edge light',
    url: '/work#obros-web-design',
    urlLabel: 'View studio work',
  },
  {
    id: 'product-lab',
    name: 'Independent Product Lab',
    role: 'Founder & Product Engineer',
    period: 'Ongoing',
    summary:
      'An incubator for focused software tools, interactive 3D web experiences, and developer-assisted publishing workflows built from scratch.',
    focus: 'Rapid zero-to-one software prototypes, WebGL storytelling, and personal automation.',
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
      'Built the visual identity, studio workflow, and production web stack for Obros Web Design to deliver bespoke sites without bloated templates.',
    outcome:
      'Unified brand direction, custom responsive engineering, and clear client scoping from discovery through launch.',
    image: '/images/work-obros.jpg',
    imageAlt: 'Sculptural dark glass architectural composition representing Obros Web Design',
    url: '/ventures',
    urlLabel: 'Explore the venture',
    featuredInStory: true,
  },
  {
    id: 'reagano-story-engine',
    slug: 'reagano-story-engine',
    title: 'Cinematic 3D Story Portfolio',
    category: 'Interactive',
    year: '2026',
    role: 'Design, 3D WebGL & Architecture',
    summary:
      'Designed reagano.com around a non-scrolling 3D camera stage that cross-fades cleanly through chapters instead of stacking generic marketing sections.',
    outcome:
      'Lightweight Three.js monolith choreography paired with Cloudflare Pages static delivery and full keyboard and gesture navigation.',
    image: '/images/reagan-desk.jpg',
    imageAlt: 'Reagan coding at a dark minimalist desk illuminated by warm lamp light',
    url: '/',
    urlLabel: 'Experience the stage',
    featuredInStory: true,
  },
  {
    id: 'x-build-dispatch',
    slug: 'x-build-dispatch',
    title: 'Personal X Publishing Assistant',
    category: 'Product',
    year: '2026',
    role: 'System Design & Workflow',
    summary:
      'Configured a personal assistant pipeline inside T3 to turn fresh design milestones and launches into sharp, review-ready posts for X.',
    outcome:
      'Every milestone links straight back to a live portfolio showcase so public updates compound into lasting proof of work.',
    image: '/images/work-systems.jpg',
    imageAlt: 'Dark precision-milled mechanical dial and prism representing product workflows',
    url: '/dispatches',
    urlLabel: 'Open dispatches',
    featuredInStory: true,
  },
  {
    id: 'custom-design-systems',
    slug: 'custom-design-systems',
    title: 'Precision Web Engineering',
    category: 'Studio',
    year: '2025',
    role: 'Frontend Architect',
    summary:
      'Performance-first React and Cloudflare deployments engineered for crisp typography, zero layout shift, and expressive micro-interactions.',
    outcome:
      'Sub-second initial paint and modular component libraries ready to scale with startup teams.',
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
    title: 'Rebuilding reagano.com as a non-scrolling 3D story',
    body: 'Most personal sites stack the same vertical blocks. I wanted the homepage to feel like stepping into a short film, where the camera shifts through dark architectural space as each chapter fades in.',
    projectSlug: 'reagano-story-engine',
    projectTitle: 'Cinematic 3D Story Portfolio',
  },
  {
    id: 't3-x-workflow',
    date: 'December 2026',
    title: 'Wiring up a personal build-in-public assistant for X',
    body: 'When a design clicks or a feature finally ships, friction usually kills the update. Now I draft right from my workspace, review the phrasing, and link every post back to a dedicated portfolio page.',
    projectSlug: 'x-build-dispatch',
    projectTitle: 'Personal X Publishing Assistant',
  },
  {
    id: 'obros-craft',
    date: 'November 2026',
    title: 'Why bespoke web craft beats generic templates every time',
    body: 'At Obros Web Design we spend the extra hours on type hierarchy, layout proportion, and load speed because visitors feel the difference in the first three seconds.',
    projectSlug: 'obros-web-design',
    projectTitle: 'Obros Web Design Studio',
  },
]
