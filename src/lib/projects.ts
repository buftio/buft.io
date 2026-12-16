export type Project = {
  id: string
  slug: string
  name: string
  field: string
  role: string
  period: string
  title: string
  action: string
  summary: string
  story: string
  details: string[]
  color: string
  logo?: string
  mark?: string
  url?: string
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
    action: 'Try ordering dessert',
    summary:
      'I led three developers building voice lessons, a picture test and feedback on pronunciation.',
    story:
      'I led full-stack development at Glite, building the Image Test, voice agent pipeline, and speech evaluation, and scaling acquisition tests.',
    details: [
      'Built the Image Test, production voice agent pipeline, and speech evaluation.',
      'Led three developers, ran PostHog funnel experiments, and scaled acquisition tests to hundreds of thousands of users a month.',
    ],
    color: '#c5edb6',
    logo: '/logos/glite.svg',
    url: 'https://glite.ai',
  },
  {
    id: 'quantori',
    slug: 'quantori2024',
    name: 'Quantori',
    field: 'Science × collaboration',
    role: 'Staff software engineer',
    period: '2024–2025',
    title: 'A shared lab',
    action: 'Open the lab',
    summary:
      'I turned a prototype into a workspace that more than 70 researchers used together.',
    story:
      'I worked along the path a medicine takes: a Claude Code–style agent running supercomputers for docking in 2024, a shared workspace for 70+ researchers, preclinical software, and a data platform for AstraZeneca.',
    details: [
      'Built an agent that ran molecular docking jobs on supercomputers in 2024.',
      'Took the shared research workspace from prototype to use by more than 70 researchers.',
    ],
    color: '#98bbf2',
    logo: '/logos/quantori.webp',
    url: 'https://quantori.com',
  },
  {
    id: 'yandex',
    slug: 'yandex2023',
    name: 'Yandex',
    field: 'Hiring × workflow',
    role: 'Senior full-stack engineer',
    period: '2023–2024',
    title: 'The hiring desk',
    action: 'Take a seat',
    summary:
      'I worked on the tools recruiters used to post jobs, find people and make offers.',
    story:
      'I worked on the system recruiters used to manage candidates from application to offer, including vacancy publishing, search filters, and the candidate workflow.',
    details: [
      'Simplified vacancy publishing and candidate workflows.',
      'Worked on search filters for recruiters managing candidates from application to offer.',
    ],
    color: '#ffd45b',
    url: 'https://yandex.com',
  },
  {
    id: 'akts',
    slug: 'akts2022',
    name: 'AKTS',
    field: 'Manufacturing × software',
    role: 'Staff software engineer',
    period: '2022–2023',
    title: 'The cost of a carpet',
    action: 'Weave a rug',
    summary:
      'I replaced a factory’s spreadsheets with software that checked invoices and calculated costs.',
    story:
      'I built the backend and frontend from scratch for AKTS, a carpet factory, turning its daily paperwork into software.',
    details: [
      'Led backend development and shipped the first version in one month.',
      'Replaced hand-checked delivery invoices with automated verification.',
      'Moved factory cost calculations out of manual Excel sheets into software.',
    ],
    color: '#e8a7ca',
  },
  {
    id: 'marketdata',
    slug: 'marketdata2022',
    name: 'MarketData',
    field: 'Commerce × clarity',
    role: 'Technical lead & consultant',
    period: '2022',
    title: 'Inside a marketplace',
    action: 'Explore the port',
    summary:
      'I audited an analytics product and helped the team see where it broke and what to fix first.',
    story:
      'I joined a marketplace analytics team to work out what needed attention and make the next steps practical. Better workflows and shared monitoring gave the team a clearer view of its own product.',
    details: [
      'Audited the product and turned the findings into an engineering roadmap.',
      'Introduced shared monitoring, logging, and development workflows.',
    ],
    color: '#a7d9c2',
  },
  {
    id: 'epam',
    slug: 'epam2021',
    name: 'EPAM',
    field: 'Science × imaging',
    role: 'Software engineer',
    period: '2021–2022',
    title: 'One slide, 30 GB',
    action: 'Look closer',
    summary:
      'I built a map of microscope images so 30+ scientists could zoom in and mark the same spot.',
    story:
      'A single research slide can be 10–30 GB. I built the viewer that let 30+ lab scientists search, compare, and annotate thousands of them together with AI assistance.',
    details: [
      'Made thousands of 10–30 GB microscope images searchable and navigable like a map.',
      'Built a shared annotation workspace used by more than 30 lab scientists.',
    ],
    color: '#70d2d3',
    url: 'https://www.epam.com',
  },
  {
    id: 'sperasoft',
    slug: 'sperasoft2019',
    name: 'Sperasoft',
    field: 'Games × creative tools',
    role: 'Software engineer',
    period: '2019–2021',
    title: 'Building Halo & FIFA',
    action: 'Step onto the pitch',
    summary:
      'I made tools that cut a four-hour art task in half and worked on team management in FIFA 22.',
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
  },
  {
    id: 'kontur',
    slug: 'kontur2017',
    name: 'Kontur',
    field: 'Business × everyday life',
    role: 'Software engineer',
    period: '2017–2019',
    title: 'Starting a business',
    action: 'Make a sale',
    summary:
      'I built one tax payment integration that worked with three major banks.',
    story:
      'I built the plumbing behind everyday business chores: Russia’s first online business registration service, bank tax-payment integrations, and customs logging.',
    details: [
      'Built APIs, client SDKs, and docs that plugged three major banks into one tax-payment integration.',
      'Set up customs service logging so bugs were found twice as fast without blocking QA on developers.',
    ],
    color: '#8eafff',
    logo: '/logos/kontur.svg',
    url: 'https://kontur.ru',
  },
  {
    id: 'lumiprobe',
    slug: 'lumiprobe',
    name: 'Lumiprobe',
    field: 'Open source × chemistry',
    role: 'Contest winner',
    period: 'Project work',
    title: 'Naming molecules',
    action: 'Build a molecule',
    summary:
      'I won an open-source contest with a Python program that turns molecular shorthand into chemical names.',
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
