export type Project = {
  id: string
  slug: string
  name: string
  field: string
  role: string
  period: string
  title: string
  summary: string
  story: string
  details: string[]
  color: string
  logo?: string
  mark?: string
  url?: string
  scene:
    | 'conversation'
    | 'research'
    | 'search'
    | 'textile'
    | 'microscope'
    | 'game'
    | 'bank'
    | 'molecule'
    | 'metrics'
}

export const projects: Project[] = [
  {
    id: 'glite',
    slug: 'glite2025',
    name: 'Glite',
    field: 'AI × language',
    role: 'Lead full-stack engineer',
    period: 'From 2025',
    title: 'AI English tutor',
    summary:
      'Voice conversations, the Image Test, and acquisition tests scaled to hundreds of thousands of users a month.',
    story:
      'I led full-stack development at Glite, building the Image Test, voice agent pipeline, and speech evaluation, and scaling acquisition tests.',
    details: [
      'Built the Image Test, production voice agent pipeline, and speech evaluation.',
      'Led three developers, ran PostHog funnel experiments, and scaled acquisition tests to hundreds of thousands of users a month.',
    ],
    color: '#c5edb6',
    logo: '/logos/glite.svg',
    url: 'https://glite.ai',
    scene: 'conversation',
  },
  {
    id: 'quantori',
    slug: 'quantori2024',
    name: 'Quantori',
    field: 'Science × collaboration',
    role: 'Staff software engineer',
    period: '2024–2025',
    title: 'Tools for new medicines',
    summary:
      'A supercomputer docking agent, a research workspace for 70+ researchers, and an AstraZeneca data platform.',
    story:
      'I worked along the path a medicine takes: a Claude Code–style agent running supercomputers for docking in 2024, a shared workspace for 70+ researchers, preclinical software, and a data platform for AstraZeneca.',
    details: [
      'In 2024, built a Claude Code–style agent that ran supercomputers for scientists doing docking.',
      'Took the shared research workspace from prototype to use by more than 70 researchers.',
    ],
    color: '#98bbf2',
    logo: '/logos/quantori.webp',
    url: 'https://quantori.com',
    scene: 'research',
  },
  {
    id: 'yandex',
    slug: 'yandex2023',
    name: 'Yandex',
    field: 'Hiring × workflow',
    role: 'Senior full-stack engineer',
    period: '2023–2024',
    title: 'From application to offer',
    summary:
      'Vacancy publishing, search filters, and candidate workflows for recruiters.',
    story:
      'I worked on the system recruiters used to manage candidates from application to offer, including vacancy publishing, search filters, and the candidate workflow.',
    details: [
      'Simplified vacancy publishing and candidate workflows.',
      'Worked on search filters for recruiters managing candidates from application to offer.',
    ],
    color: '#ffd45b',
    url: 'https://yandex.com',
    scene: 'search',
  },
  {
    id: 'akts',
    slug: 'akts2022',
    name: 'AKTS',
    field: 'Manufacturing × software',
    role: 'Staff software engineer',
    period: '2022–2023',
    title: 'Carpet factory software',
    summary:
      'Full-stack factory app launched in one month to automate invoice checks and replace Excel cost sheets.',
    story:
      'I built the backend and frontend from scratch for AKTS, a carpet factory, turning its daily paperwork into software.',
    details: [
      'Led backend development and shipped the first version in one month.',
      'Replaced hand-checked delivery invoices with automated verification.',
      'Moved factory cost calculations out of manual Excel sheets into software.',
    ],
    color: '#e8a7ca',
    scene: 'textile',
  },
  {
    id: 'marketdata',
    slug: 'marketdata2022',
    name: 'MarketData',
    field: 'Commerce × clarity',
    role: 'Technical lead & consultant',
    period: '2022',
    title: 'Audit to roadmap',
    summary:
      'Product audit, engineering roadmap, and shared monitoring for a marketplace analytics team.',
    story:
      'I joined a marketplace analytics team to work out what needed attention and make the next steps practical. Better workflows and shared monitoring gave the team a clearer view of its own product.',
    details: [
      'Audited the product and turned the findings into an engineering roadmap.',
      'Introduced shared monitoring, logging, and development workflows.',
    ],
    color: '#a7d9c2',
    scene: 'metrics',
  },
  {
    id: 'epam',
    slug: 'epam2021',
    name: 'EPAM',
    field: 'Science × imaging',
    role: 'Software engineer',
    period: '2021–2022',
    title: '30 GB slide viewer',
    summary:
      'Map-like navigation, shared annotation, and AI assistance for 30+ lab scientists.',
    story:
      'A single research slide can be 10–30 GB. I built the viewer that let 30+ lab scientists search, compare, and annotate thousands of them together with AI assistance.',
    details: [
      'Made thousands of 10–30 GB microscope images searchable and navigable like a map.',
      'Built a shared annotation workspace used by more than 30 lab scientists.',
    ],
    color: '#70d2d3',
    url: 'https://www.epam.com',
    scene: 'microscope',
  },
  {
    id: 'sperasoft',
    slug: 'sperasoft2019',
    name: 'Sperasoft',
    field: 'Games × creative tools',
    role: 'Software engineer',
    period: '2019–2021',
    title: 'Built for Halo & FIFA',
    summary:
      'Halo gameplay, Maya tools that cut a 4-hour art task to 2, and team management for FIFA 2022.',
    story:
      'I built gameplay features and editor tools for Halo, plus team management systems and menus for FIFA 2022.',
    details: [
      'Built Halo grenade configuration tools and an in-engine testing framework to keep the editor stable.',
      'Cut a typical artist task from 4 hours to 2 with Maya and Perforce integrations.',
      'Built football team management systems and menus for FIFA 2022 alongside designers and QA.',
    ],
    color: '#ea9c79',
    logo: '/logos/sperasoft.png',
    mark: '/logos/sperasoft-mark.webp',
    url: 'https://sperasoft.com',
    scene: 'game',
  },
  {
    id: 'kontur',
    slug: 'kontur2017',
    name: 'Kontur',
    field: 'Business × everyday life',
    role: 'Software engineer',
    period: '2017–2019',
    title: 'Open a business, pay a tax',
    summary:
      'Online business registration, one tax API for three major banks, and 2× faster customs bug triage.',
    story:
      'I built the plumbing behind everyday business chores: Russia’s first online business registration service, bank tax-payment integrations, and customs logging.',
    details: [
      'Built APIs, client SDKs, and docs that plugged three major banks into one tax-payment integration.',
      'Set up customs service logging so bugs were found twice as fast without blocking QA on developers.',
    ],
    color: '#8eafff',
    logo: '/logos/kontur.svg',
    url: 'https://kontur.ru',
    scene: 'bank',
  },
  {
    id: 'lumiprobe',
    slug: 'lumiprobe',
    name: 'Lumiprobe',
    field: 'Open source × chemistry',
    role: 'Contest winner',
    period: 'Project work',
    title: 'SMILES to IUPAC',
    summary:
      'Python parser that turns molecular shorthand into IUPAC chemical names.',
    story:
      'Molecules have structure. Names have grammar. I worked on the bridge between machine-readable molecular notation and human-readable chemical names, and won an open-source contest along the way.',
    details: [
      'Built a parser for chemical structures and standardized nomenclature.',
      'Published the work so other people could build on it.',
    ],
    color: '#ceaaf6',
    logo: '/logos/lumiprobe.svg',
    mark: '/logos/lumiprobe-mark.svg',
    url: 'https://github.com/buftio/buftinom',
    scene: 'molecule',
  },
]

export const monogram = (project: Project) =>
  project.id === 'yandex'
    ? 'Я'
    : project.id === 'epam'
      ? '<e>'
      : project.name.slice(0, 1)

export const waterLevel = -1.54
export const projectAngle = (index: number) => index * 0.59
export const projectPosition = (index: number): [number, number, number] => [
  Math.sin(projectAngle(index)) * 4.65,
  waterLevel,
  Math.cos(projectAngle(index)) * 4.65,
]
